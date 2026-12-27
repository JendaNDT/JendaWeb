// player-contact.jsx — Audio player, shortcuts overlay, contact form, footer
const { useState: __useS_pc, useEffect: __useE_pc, useRef: __useR_pc, useMemo: __useM_pc } = React;

function AudioPlayer({ track, playlist, isPlaying, setIsPlaying, onPrev, onNext, getNext, onClose, initialPosition, restoring, shuffle, setShuffle, repeat, setRepeat, onShare, lang, expanded, setExpanded }) {
  const audioRef = __useR_pc(null);
  const audioCtxRef = __useR_pc(null);
  const analyserRef = __useR_pc(null);
  const sourceRef = __useR_pc(null);
  // Když přejdeme na další skladbu přímo v 'ended' události (auto-přechod při
  // zhasnuté obrazovce), uložíme sem její id → efekt na změnu skladby pak
  // znovu nenastavuje src/load (jinak by restartoval to, co už hraje).
  const primedTrackIdRef = __useR_pc(null);
  // Přednačtení další skladby do skrytého <audio> → přechod nemá síťovou pauzu.
  const prefetchRef = __useR_pc(null);   // skryté audio, jen nahřívá HTTP cache (nehraje)
  const nextTrackRef = __useR_pc(null);  // „zamčená" další skladba — prefetch i přechod použijí TÚŽ (i u shuffle)
  // Mobil/iOS: přehrávej přímo z <audio> (ne přes Web Audio), ať hudba běží i při
  // zhasnuté obrazovce. iOS uspí AudioContext při zamčení → jinak by se zvuk zastavil.
  const isMobile = __useM_pc(() => {
    try {
      const ua = navigator.userAgent || '';
      const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      return iOS || /Android/.test(ua) || (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
    } catch { return false; }
  }, []);
  const [fft, setFft] = __useS_pc(null);
  const [currentTime, setCurrentTime] = __useS_pc(initialPosition || 0);
  const [duration, setDuration] = __useS_pc(0);
  const [vol, setVol] = __useS_pc(() => {
    try { const v = parseFloat(localStorage.getItem(VOL_STORAGE_KEY)); return isFinite(v) ? v : 0.8; }
    catch { return 0.8; }
  });
  const [muted, setMuted] = __useS_pc(false);
  const [hovBar, setHovBar] = __useS_pc(null);
  const collapsePlayer = React.useCallback(() => setExpanded(false), [setExpanded]);
  const [compact, setCompact] = __useS_pc(true);
  const [speed, setSpeed] = __useS_pc(() => {
    try { const v = parseFloat(localStorage.getItem('jw_speed')); return [0.75,1,1.25,1.5,2].includes(v) ? v : 1; }
    catch { return 1; }
  });
  const [sleepMins, setSleepMins] = __useS_pc(0);
  const [sleepRemaining, setSleepRemaining] = __useS_pc(0);
  const [showSleepMenu, setShowSleepMenu] = __useS_pc(false);
  const [vizMode, setVizMode] = __useS_pc(() => {
    try { const v = localStorage.getItem('jw_viz'); return ['bars','radial','mirror'].includes(v) ? v : 'bars'; }
    catch { return 'bars'; }
  });
  const [showAnalyzer, setShowAnalyzer] = __useS_pc(false);
  const [showLyrics, setShowLyrics] = __useS_pc(false);
  const [loopA, setLoopA] = __useS_pc(null);
  const [loopB, setLoopB] = __useS_pc(null);
  const sleepTimerRef = __useR_pc(null);
  const restoredRef = __useR_pc(false);
  const albums = window.ALBUMS || [];
  const album = albums.find(a => a.id === track?.album);

  const [liked, setLiked] = __useS_pc(() => track ? window.isItemLiked(window.LIKES_TRACKS_KEY, track.id) : false);
  const [likeCount, setLikeCount] = __useS_pc(() => track ? (track.likes || 0) : 0);

  __useE_pc(() => {
    if (!track) return;
    setLiked(window.isItemLiked(window.LIKES_TRACKS_KEY, track.id));
    setLikeCount(track.likes || 0);
  }, [track?.id]);

  __useE_pc(() => {
    const handleSync = (e) => {
      if (track && e.detail && e.detail.trackId === track.id) {
        setLiked(e.detail.liked);
        setLikeCount(e.detail.likes);
      }
    };
    window.addEventListener('jw-track-like-toggled', handleSync);
    return () => window.removeEventListener('jw-track-like-toggled', handleSync);
  }, [track?.id]);

  const handleLike = (e) => {
    if (!track) return;
    e.stopPropagation();
    const nextLiked = window.toggleLikedItem(window.LIKES_TRACKS_KEY, track.id);
    setLiked(nextLiked);
    setLikeCount(prev => Math.max(0, prev + (nextLiked ? 1 : -1)));
    window.apiToggleLike('track', track.id, nextLiked);
    const globalTrack = (window.TRACKS_DATA || []).find(t => t.id === track.id);
    if (globalTrack) {
      globalTrack.likes = Math.max(0, (globalTrack.likes || 0) + (nextLiked ? 1 : -1));
    }
    try { window.dispatchEvent(new CustomEvent('jw-track-like-toggled', { detail: { trackId: track.id, liked: nextLiked, likes: globalTrack?.likes || 0 } })); } catch (err) {}
  };

  const bars = __useM_pc(() => seededBars(track?.id || 1), [track?.id]);
  const progress = duration > 0 ? currentTime / duration : 0;

  __useE_pc(() => {
    audioRef.current = new Audio();
    audioRef.current.crossOrigin = 'anonymous';
    audioRef.current.volume = vol;
    return () => {
      try { if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; } } catch (e) {}
      try { if (prefetchRef.current) { prefetchRef.current.pause(); prefetchRef.current.removeAttribute('src'); prefetchRef.current.load(); prefetchRef.current = null; } } catch (e) {}
      try { if (sourceRef.current) sourceRef.current.disconnect(); } catch (e) {}
      try { if (analyserRef.current) analyserRef.current.disconnect(); } catch (e) {}
      try { if (audioCtxRef.current) audioCtxRef.current.close(); } catch (e) {}
      if (window.__jwAnalyser === analyserRef.current) window.__jwAnalyser = null;
      audioCtxRef.current = null; analyserRef.current = null; sourceRef.current = null;
    };
  }, []);

  // Web Audio FFT setup (lazy — only on first play; MediaElementSource can only be created once)
  const setupAudioContext = () => {
    if (audioCtxRef.current || !audioRef.current || isMobile) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      const source = ctx.createMediaElementSource(audioRef.current);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      sourceRef.current = source;
      analyserRef.current = analyser;
      window.__jwAnalyser = analyser; // sdílené pro hero vizuál (audio-reaktivita)
    } catch { /* CORS or unsupported — fall back to seededBars */ }
  };

  // FFT animation loop while playing
  __useE_pc(() => {
    if (!isPlaying || isMobile) { setFft(null); return; }
    setupAudioContext();
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    const N = 72;
    let frameId;
    const out = new Uint8Array(N);
    const loop = () => {
      const an = analyserRef.current;
      if (an) {
        const bin = new Uint8Array(an.frequencyBinCount);
        an.getByteFrequencyData(bin);
        // Skip top frequencies (mostly noise), log-ish bucket
        const usable = Math.floor(bin.length * 0.85);
        const step = usable / N;
        for (let i = 0; i < N; i++) {
          const start = Math.floor(i * step);
          const end = Math.floor((i + 1) * step);
          let sum = 0, c = 0;
          for (let j = start; j < end; j++) { sum += bin[j]; c++; }
          out[i] = c ? sum / c : 0;
        }
        setFft(new Uint8Array(out));
      }
      frameId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  __useE_pc(() => {
    const a = audioRef.current; if (!a || !track) return;
    restoredRef.current = false;
    setCurrentTime(initialPosition || 0);
    // Auto-přechod při zhasnuté obrazovce: tuhle skladbu jsme už nastartovali
    // přímo v 'ended' handleru (na stejném <audio>), takže src znovu NEnastavuj
    // ani nevolej load() — jinak by se přehrávání restartovalo/zaseklo.
    // Čas i délku doženou audio události (timeupdate/loadedmetadata).
    if (primedTrackIdRef.current === track.id) {
      primedTrackIdRef.current = null;
      return;
    }
    setDuration(0);
    if (track.audioUrl) { a.src = track.audioUrl; a.load(); }
    else { a.removeAttribute('src'); }
  }, [track?.id]);

  __useE_pc(() => {
    const a = audioRef.current; if (!a) return;
    if (isPlaying && track?.audioUrl) a.play().catch(() => setIsPlaying(false));
    else a.pause();
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'; } catch {}
    }
  }, [isPlaying, track?.audioUrl, setIsPlaying]);

  __useE_pc(() => {
    const a = audioRef.current; if (!a) return;
    const onTime  = () => {
      setCurrentTime(a.currentTime);
      if ('mediaSession' in navigator && a.duration && isFinite(a.duration)) {
        try { navigator.mediaSession.setPositionState({ duration: a.duration, position: Math.min(a.currentTime, a.duration), playbackRate: a.playbackRate || 1 }); } catch {}
      }
    };
    const onMeta  = () => {
      setDuration(a.duration || 0);
      if (!restoredRef.current && initialPosition && a.duration > initialPosition) {
        try { a.currentTime = initialPosition; } catch {}
        restoredRef.current = true;
      }
    };
    const onEnded = () => {
      if (repeat === 'one') {
        try { a.currentTime = 0; a.play().catch(() => {}); } catch {}
        return;
      }
      // Přechod na další skladbu "na jeden zátah" přímo tady v 'ended' události,
      // na stejném <audio> prvku → projde i při zamčené obrazovce (telefon nás
      // v tomhle okamžiku nechá jednat). React stav (UI, zámková obrazovka) pak
      // doženeme hned přes onNext(next), aby ukazoval správnou skladbu.
      // Použij přednačtenou skladbu (nextTrackRef) → je už nahřátá v cache =
      // přechod bez síťové pauzy; a shoduje se s tím, co prefetch stáhl.
      const next = nextTrackRef.current || ((typeof getNext === 'function') ? getNext() : null);
      if (next && next.audioUrl) {
        primedTrackIdRef.current = next.id;
        try { a.src = next.audioUrl; a.play().catch(() => {}); } catch {}
      }
      onNext(next || undefined);
    };
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('ended', onEnded);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('ended', onEnded);
    };
  }, [initialPosition, onNext, getNext, repeat]);

  // Přednačtení další skladby: nahřeje HTTP cache přes skryté (nehrající) <audio>,
  // aby přechod po dohrání neměl síťovou pauzu. Další skladbu „zamkneme" do
  // nextTrackRef, ať prefetch i samotný přechod sáhnou po TÉŽE (klíčové u shuffle —
  // jinak by prefetch stáhl jinou náhodnou skladbu, než na kterou se pak přepne).
  __useE_pc(() => {
    if (!track || repeat === 'one') { nextTrackRef.current = null; return; }
    const next = (typeof getNext === 'function') ? getNext() : null;
    nextTrackRef.current = next;
    if (next && next.audioUrl) {
      try {
        let p = prefetchRef.current;
        if (!p) { p = prefetchRef.current = new Audio(); p.crossOrigin = 'anonymous'; p.preload = 'auto'; p.muted = true; }
        if (p.getAttribute('src') !== next.audioUrl) { p.src = next.audioUrl; p.load(); }
      } catch {}
    }
  }, [track?.id, getNext, repeat]);

  __useE_pc(() => {
    const a = audioRef.current; if (!a) return;
    a.volume = muted ? 0 : vol;
    try { localStorage.setItem(VOL_STORAGE_KEY, String(vol)); } catch {}
  }, [vol, muted]);

  // Speed: update playbackRate + persist
  __useE_pc(() => {
    const a = audioRef.current; if (!a) return;
    a.playbackRate = speed;
    try { localStorage.setItem('jw_speed', String(speed)); } catch {}
  }, [speed]);

  // Sleep timer countdown
  __useE_pc(() => {
    if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
    if (sleepMins <= 0) { setSleepRemaining(0); return; }
    setSleepRemaining(sleepMins * 60);
    sleepTimerRef.current = setInterval(() => {
      setSleepRemaining(r => {
        if (r <= 1) {
          clearInterval(sleepTimerRef.current);
          setIsPlaying(false);
          setSleepMins(0);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(sleepTimerRef.current);
  }, [sleepMins, setIsPlaying]);

  // Listening stats — increment counter on track change while playing
  __useE_pc(() => {
    if (!track || !isPlaying) return;
    try {
      const raw = localStorage.getItem('jw_plays');
      const m = raw ? JSON.parse(raw) : {};
      m[track.id] = (m[track.id] || 0) + 1;
      localStorage.setItem('jw_plays', JSON.stringify(m));
    } catch {}
    // Globální počítadlo (Supabase) — jednou na skladbu za návštěvu
    try {
      const seen = window.__jwCounted || (window.__jwCounted = new Set());
      if (!seen.has(track.id)) {
        seen.add(track.id);
        track.plays = (track.plays || 0) + 1; // immediately update the visible play count
        const sb = window.__jwSupa;
        if (sb) {
          fetch(sb.url + '/rest/v1/rpc/increment_play', {
            method: 'POST',
            headers: { apikey: sb.key, authorization: 'Bearer ' + sb.key, 'content-type': 'application/json' },
            body: JSON.stringify({ track_id: track.id }),
            keepalive: true,
          }).catch(() => {});
        }
      }
    } catch {}
  }, [track?.id, isPlaying]);

  __useE_pc(() => {
    if (!track) return;
    const save = () => {
      try {
        localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify({
          trackId: track.id,
          position: audioRef.current?.currentTime || 0,
        }));
      } catch {}
    };
    save();
    const id = isPlaying ? setInterval(save, 5000) : null;
    return () => { if (id) clearInterval(id); save(); };
  }, [track?.id, isPlaying]);

  __useE_pc(() => {
    if (!('mediaSession' in navigator) || !track) return;
    try {
      const artUrl = album && album.cover_url ? album.cover_url : '';
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: track.title,
        artist: 'Jenda',
        album: album?.title || '',
        artwork: artUrl ? [{ src: artUrl, sizes: '512x512' }] : [],
      });
      navigator.mediaSession.setActionHandler('play',          () => setIsPlaying(true));
      navigator.mediaSession.setActionHandler('pause',         () => setIsPlaying(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => onPrev());
      navigator.mediaSession.setActionHandler('nexttrack',     () => onNext());
      try {
        navigator.mediaSession.setActionHandler('seekto', (d) => {
          const a = audioRef.current; if (!a) return;
          if (d.seekTime != null) { try { a.currentTime = d.seekTime; } catch {} }
        });
      } catch {}
    } catch {}
  }, [track?.id, album?.id, setIsPlaying, onPrev, onNext]);

  __useE_pc(() => {
    try { localStorage.setItem('jw_viz', vizMode); } catch {}
  }, [vizMode]);

  // A/B loop enforcement
  __useE_pc(() => {
    const a = audioRef.current; if (!a) return;
    if (loopA != null && loopB != null && currentTime > loopB) {
      try { a.currentTime = loopA; } catch {}
    }
  }, [currentTime, loopA, loopB]);

  // Reset A/B loop on track change
  __useE_pc(() => { setLoopA(null); setLoopB(null); }, [track?.id]);

  __useE_pc(() => {
    const onKey = (e) => {
      if (e.defaultPrevented) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.code === 'Space' && t?.closest?.('button, a[href], summary, [role="button"]')) return;
      // Modal interactions must not also trigger the player behind them.
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not([data-player-dialog])')) return;
      const a = audioRef.current;
      if (e.code === 'Space')           { e.preventDefault(); setIsPlaying(p => !p); }
      else if (e.key === 'ArrowRight')  { if (e.shiftKey && a) a.currentTime = Math.min((a.duration||0), a.currentTime + 5); else onNext(); }
      else if (e.key === 'ArrowLeft')   { if (e.shiftKey && a) a.currentTime = Math.max(0, a.currentTime - 5); else onPrev(); }
      else if (e.key.toLowerCase() === 'm') setMuted(m => !m);
      else if (e.key === 'Escape' && !expanded) onClose();
      else if (e.key === 'e' || e.key === 'E') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        setExpanded(x => !x);
      }
      else if (e.key === 'a' || e.key === 'A') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        setLoopA(currentTime);
      }
      else if (e.key === 'b' || e.key === 'B') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (currentTime > (loopA ?? 0)) setLoopB(currentTime);
      }
      else if (e.key === 'z' || e.key === 'Z') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        setLoopA(null); setLoopB(null);
      }
      else if (e.key === 'v' || e.key === 'V') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        setVizMode(v => ({ bars:'radial', radial:'mirror', mirror:'bars' })[v] || 'bars');
      }
      else if (e.key === 'd' || e.key === 'D') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        setShowAnalyzer(x => !x);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setIsPlaying, onNext, onPrev, onClose, expanded, currentTime, loopA]);

  const seekFromEvent = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const a = audioRef.current;
    if (a && a.duration) a.currentTime = p * a.duration;
    else setCurrentTime(p * (duration || 0));
  };
  const seekTo = (sec) => {
    if (!isFinite(sec)) return;
    const a = audioRef.current;
    const max = Number.isFinite(a?.duration) ? a.duration : duration;
    const s = Math.max(0, Math.min(max || 0, sec));
    if (a) { try { a.currentTime = s; } catch (e) {} }
    setCurrentTime(s);
  };

  const isDraggingRef = __useR_pc(false);

  const handlePointerDown = (e) => {
    e.currentTarget.focus({ preventScroll:true });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    isDraggingRef.current = true;
    seekFromEvent(e);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    seekFromEvent(e);
  };

  const handlePointerUp = (e) => {
    isDraggingRef.current = false;
  };

  return (
    <>
    <div className={`player-grid${compact ? ' player-compact' : ''}`} style={{
      position:'fixed', bottom:0, left:0, right:0, zIndex:200,
      background:'color-mix(in srgb, var(--bg) 92%, transparent)', backdropFilter:'blur(28px)',
      borderTop:'1px solid var(--border)',
      padding:'10px 28px',
      display:'grid', gridTemplateColumns:'1fr auto 1fr', alignItems:'center', gap:20,
      animation:'slideUp 0.35s ease',
    }}>
      <div className="player-meta" style={{ display:'flex', alignItems:'center', gap:14, minWidth:0 }}>
        <div className="player-info" onClick={() => setExpanded(true)} style={{ display:'flex', alignItems:'center', gap:12, minWidth:0, cursor:'pointer' }} role="button" tabIndex={0} aria-label={`${track ? `${track.title} - ${album?.title || ''}. ` : ''}${playerLabel(lang, 'expand')} (E)`} title={playerLabel(lang, 'expand')}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setExpanded(true); } }}>
          <div className={restoring ? 'shimmer-fx' : ''} style={{ position:'relative', width:42, height:42, borderRadius:8, flexShrink:0, overflow:'hidden', backgroundImage: track ? `url("${trackArt(track, album)}")` : '', backgroundSize:'cover', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {isPlaying && <EqBars color="#fff" />}
          </div>
          <div style={{ minWidth:0 }}>
            <div style={{ fontSize:14, fontWeight:600, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{track?.title}</div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>{album?.title || ''}</div>
          </div>
        </div>
        {track && (
          <button onClick={handleLike} style={{
            background: 'none', border: 'none',
            color: liked ? 'var(--a1)' : 'var(--muted)',
            opacity: liked ? 1 : 0.6,
            display: 'flex', alignItems: 'center', gap: 4,
            cursor: 'pointer', padding: '6px 8px', borderRadius: 8,
            fontSize: 13, transition: 'all 0.15s', outline: 'none', flexShrink: 0
          }} aria-label={`${playerLabel(lang, 'like')}: ${track.title}`} aria-pressed={liked} title={playerLabel(lang, 'like')}
             onMouseEnter={(e) => { if (!liked) e.currentTarget.style.color = 'var(--text)'; }}
             onMouseLeave={(e) => { if (!liked) e.currentTarget.style.color = 'var(--muted)'; }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" style={{ transition: 'transform 0.15s', transform: liked ? 'scale(1.2)' : 'none' }}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            {likeCount > 0 && <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{likeCount}</span>}
          </button>
        )}
      </div>

      <div className="player-controls" style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
        <div className="player-transport" style={{ display:'flex', alignItems:'center', gap:14 }}>
          <button className="player-mute-mobile" onClick={() => setMuted(m => !m)} aria-label={playerLabel(lang, muted ? 'unmute' : 'mute')} aria-pressed={muted} style={{ color: muted ? 'var(--a1)' : 'var(--muted)', padding:6 }}>
            <VolIco />
          </button>
          <button onClick={() => setShuffle(s => !s)} aria-label={playerLabel(lang, 'shuffle')} aria-pressed={shuffle} title={playerLabel(lang, 'shuffle')} style={{ color: shuffle ? 'var(--a1)' : 'var(--muted)', display:'flex', padding:6 }}><ShuffleIco /></button>
          <button onClick={onPrev} aria-label={playerLabel(lang, 'previous')} title={`${playerLabel(lang, 'previous')} (←)`} style={{ color:'var(--muted)', display:'flex', padding:6, transition:'color 0.15s' }} onMouseEnter={e=>e.currentTarget.style.color='var(--text)'} onMouseLeave={e=>e.currentTarget.style.color='var(--muted)'}><PrevIco /></button>
          <button data-player-action="play" onClick={() => setIsPlaying(p => !p)} aria-label={`${playerLabel(lang, isPlaying ? 'pause' : 'play')}: ${track?.title || ''}`} title={`${playerLabel(lang, isPlaying ? 'pause' : 'play')} (Space)`} style={{
            width:48, height:48, borderRadius:'50%', background:'var(--a1)', color:'#fff',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 0 20px var(--glow)', transition:'transform 0.1s',
          }} onMouseEnter={e=>e.currentTarget.style.transform='scale(1.08)'} onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
            {isPlaying ? <PauseIco /> : <PlayIco />}
          </button>
          <button onClick={onNext} aria-label={playerLabel(lang, 'next')} title={`${playerLabel(lang, 'next')} (→)`} style={{ color:'var(--muted)', display:'flex', padding:6, transition:'color 0.15s' }} onMouseEnter={e=>e.currentTarget.style.color='var(--text)'} onMouseLeave={e=>e.currentTarget.style.color='var(--muted)'}><NextIco /></button>
          <button onClick={() => setRepeat(r => r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')} aria-label={playerLabel(lang, 'repeat_' + repeat)} title={playerLabel(lang, 'repeat_' + repeat)} style={{ color: repeat !== 'off' ? 'var(--a1)' : 'var(--muted)', display:'flex', padding:6 }}>
            {repeat === 'one' ? <RepeatOneIco /> : <RepeatIco />}
          </button>
          <button className="player-mute-mobile" data-player-action="close" onClick={onClose} aria-label={playerLabel(lang, 'close')} style={{ color:'var(--muted)', padding:6 }}>
            <CloseIco />
          </button>
          <button className="player-more-mobile" onClick={() => setCompact(v => !v)}
            aria-expanded={!compact} aria-label={lang === 'cs' ? 'Další ovládání přehrávače' : 'More player controls'}
            title={lang === 'cs' ? 'Další ovládání' : 'More controls'}>
            <span aria-hidden="true">{compact ? '⋯' : '⌄'}</span>
          </button>
        </div>
        <div className="player-wave" style={{ display:'flex', alignItems:'center', gap:10, width:380 }}>
          <span style={{ fontSize:11, color:'var(--muted)', minWidth:34, textAlign:'right', fontVariantNumeric:'tabular-nums' }}>{fmtTime(currentTime)}</span>
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={e => {
              if (isDraggingRef.current) {
                seekFromEvent(e);
              } else {
                const r=e.currentTarget.getBoundingClientRect();
                setHovBar(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)));
              }
            }}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => { if (!isDraggingRef.current) setHovBar(null); }}
            {...seekSliderProps(currentTime, duration, seekTo, lang)}
            style={{ flex:1, height:28, display:'flex', alignItems:'center', justifyContent:'space-between', gap:1, cursor:'pointer', position:'relative', touchAction:'none' }}
          >
            {bars.map((h, i) => {
              const p = (i + 0.5) / bars.length;
              const played = p <= progress;
              const hovered = hovBar != null && p <= hovBar && p > progress;
              const liveH = fft && fft[i] ? Math.max(0.12, (fft[i] / 255) * 1.15) : h;
              return (
                <span key={i} style={{
                  flex:1, height:`${Math.min(1, liveH)*100}%`, minHeight:2, borderRadius:1.5,
                  background: played ? 'var(--a1)' : hovered ? 'color-mix(in srgb, var(--a1) 50%, var(--muted))' : 'color-mix(in srgb, var(--text) 18%, transparent)',
                  transition: fft ? 'none' : 'background 0.08s',
                }} />
              );
            })}
          </div>
          <span style={{ fontSize:11, color:'var(--muted)', minWidth:34, fontVariantNumeric:'tabular-nums' }}>{fmtTime(duration || parseDur(track?.duration))}</span>
        </div>
      </div>

      <div className="player-right" style={{ display:'flex', alignItems:'center', gap:8, justifyContent:'flex-end', position:'relative' }}>
        <button onClick={() => setSpeed(s => ({ 0.75:1, 1:1.25, 1.25:1.5, 1.5:2, 2:0.75 })[s] || 1)}
          aria-label={`Speed ${speed}×`} title={`Playback speed ${speed}×`} style={{
            color: speed === 1 ? 'var(--muted)' : 'var(--a1)',
            display:'flex', padding:'4px 8px', borderRadius:6,
            fontSize:11, fontWeight:700, fontVariantNumeric:'tabular-nums',
          }}>{speed}×</button>
        <button onClick={() => setShowSleepMenu(v => !v)}
          aria-label="Sleep timer" title="Sleep timer" style={{
            color: sleepMins > 0 ? 'var(--a1)' : 'var(--muted)',
            display:'flex', padding:'4px 6px', alignItems:'center', gap:5, fontSize:11, fontWeight:600, fontVariantNumeric:'tabular-nums',
          }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
          {sleepRemaining > 0 && <span>{Math.floor(sleepRemaining/60)}:{String(sleepRemaining%60).padStart(2,'0')}</span>}
        </button>
        {showSleepMenu && (
          <div onMouseLeave={() => setShowSleepMenu(false)} style={{
            position:'absolute', bottom:'calc(100% + 6px)', right:60,
            background:'var(--bg2)', border:'1px solid var(--border)',
            borderRadius:10, padding:6, minWidth:140,
            boxShadow:'0 14px 40px rgba(0,0,0,0.5)', zIndex:5,
          }}>
            {[0, 15, 30, 45, 60].map(m => (
              <button key={m} onClick={() => { setSleepMins(m); setShowSleepMenu(false); }} style={{
                width:'100%', textAlign:'left', padding:'8px 12px', borderRadius:6,
                fontSize:13, color: sleepMins === m ? 'var(--a1)' : 'var(--text)',
                background: sleepMins === m ? 'color-mix(in srgb, var(--a1) 12%, transparent)' : 'transparent',
                transition:'background 0.1s',
              }}>
                {m === 0 ? 'Off' : `${m} min`}
              </button>
            ))}
          </div>
        )}
        {onShare && (
          <button onClick={(e) => onShare && onShare(e.shiftKey)} aria-label="Share" title="Share (Shift+click for timestamp)"
            onContextMenu={(e) => { e.preventDefault(); onShare && onShare(true); }}
            style={{ color:'var(--muted)', display:'flex', padding:6, transition:'color 0.15s' }}
            onMouseEnter={e=>e.currentTarget.style.color='var(--a1)'}
            onMouseLeave={e=>e.currentTarget.style.color='var(--muted)'}><ShareIco /></button>
        )}
        <button onClick={() => setMuted(m => !m)} aria-label={playerLabel(lang, muted ? 'unmute' : 'mute')} aria-pressed={muted} title={`${playerLabel(lang, muted ? 'unmute' : 'mute')} (M)`} style={{ color: muted ? 'var(--a1)' : 'var(--muted)', display:'flex', padding:4 }}>
          {muted ? <MuteIco /> : <VolIco />}
        </button>
        <input id="player-volume" name="volume" type="range" min="0" max="1" step="0.01" value={muted ? 0 : vol} onChange={e => { setVol(+e.target.value); setMuted(false); }} style={{ width:80 }} aria-label={playerLabel(lang, 'volume')} />
        <button onClick={onClose} aria-label={playerLabel(lang, 'close')} title={playerLabel(lang, 'close')} style={{ color:'var(--muted)', display:'flex', padding:6, marginLeft:8, transition:'color 0.15s' }} onMouseEnter={e=>e.currentTarget.style.color='var(--text)'} onMouseLeave={e=>e.currentTarget.style.color='var(--muted)'}><CloseIco /></button>
      </div>
    </div>

    {expanded && (
      <ExpandMode
        track={track} album={album}
        liked={liked} likeCount={likeCount} onLike={handleLike}
        currentTime={currentTime} duration={duration} progress={progress}
        bars={bars} fft={fft}
        seekFromEvent={seekFromEvent} onSeekTo={seekTo}
        hovBar={hovBar} setHovBar={setHovBar}
        isPlaying={isPlaying} setIsPlaying={setIsPlaying}
        onPrev={onPrev} onNext={onNext}
        onClose={collapsePlayer}
        shuffle={shuffle} setShuffle={setShuffle}
        repeat={repeat} setRepeat={setRepeat}
        vol={vol} setVol={setVol} muted={muted} setMuted={setMuted}
        onShare={onShare}
        lang={lang || 'cs'}
        vizMode={vizMode} setVizMode={setVizMode}
        showAnalyzer={showAnalyzer} setShowAnalyzer={setShowAnalyzer}
        showLyrics={showLyrics} setShowLyrics={setShowLyrics}
        loopA={loopA} loopB={loopB}
        setLoopA={setLoopA} setLoopB={setLoopB}
        analyser={analyserRef.current}
        handlePointerDown={handlePointerDown}
        handlePointerMove={handlePointerMove}
        handlePointerUp={handlePointerUp}
        isDraggingRef={isDraggingRef}
      />
    )}
    </>
  );
}

function ShortcutsOverlay({ lang, onClose }) {
  const rows = [
    { keys:['⌘','K'],           lbl: tx(lang,'shortcuts_search') },
    { keys:['Space'],          lbl: tx(lang,'shortcuts_play') },
    { keys:['←'],               lbl: tx(lang,'shortcuts_prev') },
    { keys:['→'],               lbl: tx(lang,'shortcuts_next') },
    { keys:['Shift','← / →'],   lbl: tx(lang,'shortcuts_seek') },
    { keys:['M'],               lbl: tx(lang,'shortcuts_mute') },
    { keys:['E'],               lbl: tx(lang,'shortcuts_expand') },
    { keys:['Q'],               lbl: tx(lang,'shortcuts_queue') },
    { keys:['V'],               lbl: tx(lang,'shortcuts_viz') },
    { keys:['D'],               lbl: tx(lang,'shortcuts_analyzer') },
    { keys:['A'],               lbl: tx(lang,'shortcuts_loop_a') },
    { keys:['B'],               lbl: tx(lang,'shortcuts_loop_b') },
    { keys:['Z'],               lbl: tx(lang,'shortcuts_loop_clear') },
    { keys:['L'],               lbl: tx(lang,'shortcuts_lang') },
    { keys:['Esc'],             lbl: tx(lang,'shortcuts_close') },
    { keys:['?'],               lbl: tx(lang,'shortcuts_help') },
  ];
  return (
    <div role="dialog" aria-modal="true" aria-label={tx(lang,'shortcuts_title')}
      onClick={onClose}
      style={{
        position:'fixed', inset:0, zIndex:300,
        background:'color-mix(in srgb, var(--bg) 60%, rgba(0,0,0,0.6))', backdropFilter:'blur(8px)',
        display:'flex', alignItems:'center', justifyContent:'center', padding:20,
        animation:'overlayIn 0.18s ease',
      }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'var(--bg2)', border:'1px solid var(--border)',
        borderRadius:'var(--r)', padding:'28px 30px',
        width:'100%', maxWidth:420, maxHeight:'85vh', overflowY:'auto',
        boxShadow:'0 30px 80px rgba(0,0,0,0.6)',
        animation:'overlayPop 0.22s ease',
      }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:20, letterSpacing:'-0.02em' }}>
            {tx(lang,'shortcuts_title')}
          </div>
          <button onClick={onClose} aria-label="Close" style={{ color:'var(--muted)', padding:6 }}><CloseIco /></button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {rows.map((r, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:14 }}>
              <span style={{ fontSize:14, color:'var(--text)' }}>{r.lbl}</span>
              <span style={{ display:'flex', gap:5 }}>
                {r.keys.map((k, j) => <kbd key={j}>{k}</kbd>)}
              </span>
            </div>
          ))}
        </div>
        <p style={{ marginTop:20, fontSize:12, color:'var(--muted)', opacity:0.7, textAlign:'center' }}>
          {tx(lang,'shortcuts_hint')} <kbd>?</kbd> {tx(lang,'shortcuts_hint2')}
        </p>
      </div>
    </div>
  );
}

function ContactForm({ lang }) {
  const [name, setName] = __useS_pc('');
  const [email, setEmail] = __useS_pc('');
  const [msg, setMsg] = __useS_pc('');
  const [touched, setTouched] = __useS_pc({ name:false, email:false, msg:false });
  const [status, setStatus] = __useS_pc('idle');
  const submitting = __useR_pc(false);
  const statusRef = __useR_pc(null);
  const endpoint = window.CONTACT_ENDPOINT;
  const mailto = window.CONTACT_EMAIL;
  const en = lang === 'en';
  const statusText = {
    invalid: en ? 'Please correct the marked fields.' : 'Oprav prosím označená pole.',
    sending: tx(lang, 'contact_sending'),
    ok: tx(lang, 'contact_ok'),
    err: en ? 'The message was not sent. Your text is still here; please try again.' : 'Zprávu se nepodařilo odeslat. Text zůstal vyplněný, zkus to prosím znovu.',
    handoff: en ? 'Continue in your email app and send the message there. This page cannot confirm sending.' : 'Pokračuj v e-mailové aplikaci a zprávu odešli tam. Tato stránka nemůže potvrdit odeslání.',
    unavailable: en ? 'The contact form is temporarily unavailable. Please use the contact links below.' : 'Kontaktní formulář je dočasně nedostupný. Použij prosím kontaktní odkazy níže.',
  }[status] || '';
  __useE_pc(() => {
    if (status === 'ok') statusRef.current?.focus();
  }, [status]);

  const errors = {
    name:  name.trim().length === 0 ? tx(lang,'err_name') : null,
    email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ? null : tx(lang,'err_email'),
    msg:   msg.trim().length < 4   ? tx(lang,'err_msg')  : null,
  };
  const hasError = Object.values(errors).some(Boolean);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current || status === 'ok') return;
    setTouched({ name:true, email:true, msg:true });
    if (hasError) {
      setStatus('invalid');
      const first = ['name', 'email', 'msg'].find(key => errors[key]);
      e.currentTarget.querySelector('#cf-' + first)?.focus();
      return;
    }
    if (!endpoint) {
      if (!mailto || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mailto) || /@example\.(com|org|net)$/i.test(mailto)) {
        setStatus('unavailable');
        return;
      }
      const subject = encodeURIComponent(`Zpráva od ${name}`);
      const body = encodeURIComponent(`${msg}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${mailto}?subject=${subject}&body=${body}`;
      setStatus('handoff');
      return;
    }
    submitting.current = true;
    setStatus('sending');
    try {
      const res = await fetch(endpoint, {
        method:'POST',
        headers:{ 'Accept':'application/json', 'Content-Type':'application/json' },
        body: JSON.stringify({ name, email, message: msg }),
      });
      if (res.ok) { setStatus('ok'); setName(''); setEmail(''); setMsg(''); }
      else { setStatus('err'); }
    } catch { setStatus('err'); }
    finally { submitting.current = false; }
  };

  return (
    <div>
      <div id="cf-status" ref={statusRef} role="status" aria-live="polite" aria-atomic="true" tabIndex={-1}
        className={`contact-status${['invalid', 'err', 'unavailable'].includes(status) ? ' contact-status-error' : ''}`}>
        {statusText}
      </div>
      {status !== 'ok' && <form onSubmit={onSubmit} noValidate aria-busy={status === 'sending'} aria-describedby="cf-status"  style={{ display:'flex', flexDirection:'column', gap:14, textAlign:'left' }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <div>
          <div className={`field${touched.name && errors.name ? ' err' : ''}`}>
            <input id="cf-name" name="name" type="text" autoComplete="name" placeholder=" " value={name}
              onChange={e=>setName(e.target.value)} onBlur={() => setTouched(t => ({ ...t, name:true }))}
              disabled={status === 'sending'} required aria-describedby="cf-name-error" aria-invalid={!!(touched.name && errors.name)} />
            <label htmlFor="cf-name">{tx(lang,'contact_name')}</label>
          </div>
          <div id="cf-name-error" className="field-err" aria-live="polite">{touched.name && errors.name}</div>
        </div>
        <div>
          <div className={`field${touched.email && errors.email ? ' err' : ''}`}>
            <input id="cf-email" name="email" type="email" autoComplete="email" placeholder=" " value={email}
              onChange={e=>setEmail(e.target.value)} onBlur={() => setTouched(t => ({ ...t, email:true }))}
              disabled={status === 'sending'} required aria-describedby="cf-email-error" aria-invalid={!!(touched.email && errors.email)} />
            <label htmlFor="cf-email">{tx(lang,'contact_email_lbl')}</label>
          </div>
          <div id="cf-email-error" className="field-err" aria-live="polite">{touched.email && errors.email}</div>
        </div>
      </div>
      <div>
        <div className={`field${touched.msg && errors.msg ? ' err' : ''}`}>
          <textarea id="cf-msg" name="message" placeholder=" " value={msg} rows={5}
            onChange={e=>setMsg(e.target.value)} onBlur={() => setTouched(t => ({ ...t, msg:true }))}
            disabled={status === 'sending'} required aria-describedby="cf-msg-error" aria-invalid={!!(touched.msg && errors.msg)} />
          <label htmlFor="cf-msg">{tx(lang,'contact_msg')}</label>
        </div>
        <div id="cf-msg-error" className="field-err" aria-live="polite">{touched.msg && errors.msg}</div>
      </div>
      <button type="submit" disabled={status==='sending'} style={{
        padding:'13px 30px', borderRadius:50, marginTop:8,
        background: status==='sending' ? 'var(--border)' : 'var(--a1)',
        color: status==='sending' ? 'var(--muted)' : 'var(--bg)', fontWeight:600, fontSize:15, fontFamily:'inherit',
        border:'1px solid var(--a1)', cursor: status==='sending' ? 'wait' : 'pointer',
        boxShadow:'var(--shadow-glow)', transition:'all 0.2s', alignSelf:'flex-start',
      }}>
        {status==='sending' ? tx(lang,'contact_sending') : tx(lang,'contact_send')}
      </button>
    </form>}
    </div>
  );
}

function ContactSection({ lang }) {
  const [ref, vis] = useInView();
  const socials = window.SOCIALS || [];
  return (
    <section id="contact" style={{ padding:'110px 24px', background:'transparent' }}>
      <div ref={ref} className={`sea-panel fade-up${vis?' in-view':''}`} style={{ maxWidth:660, margin:'0 auto', textAlign:'center' }}>
        <div style={{ textAlign:'left', paddingBottom:48, marginBottom:64, borderBottom:'1px solid var(--border)' }}>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, marginBottom:18 }}>{tx(lang,'about_title')}</h2>
          <p style={{ fontSize:18, lineHeight:1.8, color:'var(--muted)' }}>{tx(lang,'about_text')}</p>
        </div>
        <SectionLabel color="a1" num="04">{tx(lang,'contact_title')}</SectionLabel>
        <p style={{ color:'var(--muted)', fontSize:18, lineHeight:1.65, marginBottom:36 }}>
          {tx(lang,'contact_desc')}
        </p>

        <ContactForm lang={lang} />

        {(window.CONTACT_EMAIL && window.CONTACT_EMAIL !== 'jenda@example.com') && (<React.Fragment>
        <div style={{ display:'flex', alignItems:'center', gap:14, margin:'32px 0 24px', color:'var(--muted)', fontSize:12, letterSpacing:'0.14em', textTransform:'uppercase', opacity:0.6 }}>
          <div style={{ flex:1, height:1, background:'var(--border)' }} />
          {tx(lang,'contact_or')}
          <div style={{ flex:1, height:1, background:'var(--border)' }} />
        </div>

        <a href={`mailto:${window.CONTACT_EMAIL}`} style={{
          fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:17,
          color:'var(--a2)', borderBottom:'1px dashed color-mix(in srgb, var(--a2) 50%, transparent)',
        }}>
          {window.CONTACT_EMAIL}
        </a>
        </React.Fragment>)}

        {/* Donation widget */}
        <div style={{ marginTop:28 }}>
          <DonationButton lang={lang} />
        </div>

        <div style={{ marginTop:54 }}>
          <p style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.14em', marginBottom:22, opacity:0.7 }}>
            {tx(lang,'contact_follow')}
          </p>
          <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
            {socials.map(s => (
              <a key={s.id} href={s.url} title={s.label} aria-label={s.label} style={{
                width:48, height:48, borderRadius:12,
                background:'var(--card)', border:'1px solid var(--border)',
                display:'flex', alignItems:'center', justifyContent:'center',
                color:'var(--muted)', transition:'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--a1)'; e.currentTarget.style.color='var(--a1)'; e.currentTarget.style.background='color-mix(in srgb, var(--a1) 10%, transparent)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; e.currentTarget.style.background='var(--card)'; }}>
                <SocialIco id={s.id} size={21} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer({ lang }) {
  return (
    <footer style={{ padding:'28px 24px', textAlign:'center', borderTop:'1px solid var(--border)', color:'var(--muted)', fontSize:13 }}>
      © 2026 Jenda &nbsp;·&nbsp; <span style={{ opacity:0.6 }}>{tx(lang,'footer')}</span>
    </footer>
  );
}

Object.assign(window, { AudioPlayer, ShortcutsOverlay, ContactForm, ContactSection, Footer });
