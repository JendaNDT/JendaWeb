// Hlídání plynulosti: podle skutečné doby snímků ubírá nebo přidává kvalitu a pamatuje si, co zařízení zvládne.
// Stupeň 0 je nejhezčí, poslední nejlevnější. Rozhoduje prostřední snímek z dvaceti, takže jedno zaseknutí nic nezmění.
const KEY = 'jw_sea_kvalita', DAYS = 3 * 864e5, SLOW = 21, FAST = 17.6;
export const memory = { load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} } };

export function governor({ count, start, store = memory, kind = '', fixed = null, now = Date.now }) {
  const old = store.load(), ok = old && old.kind === kind && Number.isInteger(old.lv) && old.lv >= 0 && old.lv < count, fresh = ok && now() - old.t < DAYS;
  // top = nejlepší stupeň, na který se ještě smí přidat; stupně nad ním už byly pomalé
  let lv = fixed ?? (ok ? old.lv : start), top = fresh ? old.top : 0, win = [], bad = 0, good = 0, lost = 0, cap = false, first = null, drops = 0;
  const go = n => { lv = n; win = []; bad = good = 0; store.save({ kind, lv, top, t:now() }); return 'změna'; };
  return {
    get lv() { return lv; }, get top() { return top; }, get cap() { return cap; },
    rest() { win = []; bad = good = 0; },
    // ms = doba snímku, ready = všechno je postavené, calm = stránka stojí, gpu = změřená práce grafiky v ms (0 = neví se)
    frame(ms, { ready = true, calm = true, gpu = 0 } = {}) {
      if (fixed !== null) return ''; win.push(ms); if (win.length < 20) return ''; win.sort((a, b) => a - b); const mid = win[10], worst = win[17]; win = [];
      if (mid > (cap ? 42 : SLOW)) {
        good = 0; if (++bad < 2 && mid < 40) return ''; bad = 0;
        // Šetřič baterie drží telefon na 30 snímcích za sekundu. Ubírání tam nepomáhá, kvalita se proto vrátí.
        if (first && drops > 1 && mid > 31 && mid < 35.5 && mid / first.mid > .92) { cap = true; top = first.top; return go(first.lv); }
        if (lv === count - 1) return ready && mid > 50 && ++lost > 2 ? 'konec' : '';
        first ||= { lv, mid, top }; drops++; if (ready) top = Math.max(top, lv + 1); return go(Math.min(count - 1, lv + (mid > 60 ? 3 : mid > 36 ? 2 : 1)));
      }
      if (gpu > mid * .9) gpu = 0; // plynulé snímky a přitom vytížená grafika: měření nesedí, lepší kvalita se zkusí opatrně
      bad = lost = 0; if (mid > (cap ? 35.5 : FAST) || worst > (cap ? 42 : 25) || !ready || !calm || lv <= top || gpu > 6.5) { good = 0; return ''; }
      return ++good < (gpu ? 4 : 12) ? '' : go(lv - 1);
    },
  };
}

// Kolik milisekund pracuje na snímku grafická karta. Umí to jen některé prohlížeče, jinak zůstane 0.
export function gpuTimer(gl) {
  // Na čipech Apple měření počítá i čekání, takže vychází nesmysl.
  const i = gl.getExtension('WEBGL_debug_renderer_info'), apple = /apple|metal/i.test(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), x = apple ? null : gl.getExtension('EXT_disjoint_timer_query_webgl2'); let q = null, open = false, ms = 0, n = 0;
  return { get ms() { return ms; }, clear() { ms = 0; },
    begin() { if (!x || q || ++n % 7) return; q = gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT, q); open = true; },
    end() { if (open) { gl.endQuery(x.TIME_ELAPSED_EXT); open = false; return; } if (!q || !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return; const v = gl.getParameter(x.GPU_DISJOINT_EXT) ? 0 : gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; if (v > 0 && v < 1000) ms = ms ? ms * .8 + v * .2 : v; gl.deleteQuery(q); q = null; } };
}

// Ukazatel výkonu na adrese s ?vykon. Nic nikam neposílá, jen píše na obrazovku.
export function panel(read) {
  const box = document.createElement('div'), pre = document.createElement('pre'), copy = document.createElement('button'), F = [], H = []; let lines = '', count = 0, t0 = 0;
  box.style.cssText = 'position:fixed;z-index:9999;left:8px;top:112px;max-width:min(340px,calc(100vw - 16px));padding:10px 12px;border-radius:12px;background:rgba(6,12,20,.88);color:#f4efe4;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;pointer-events:none'; pre.style.cssText = 'margin:0;white-space:pre-wrap;font:inherit'; copy.style.cssText = 'margin-top:8px;padding:7px 12px;border:0;border-radius:8px;background:#ffb347;color:#1a1208;font:600 13px system-ui;pointer-events:auto'; copy.textContent = 'Zkopírovat';
  copy.onclick = () => navigator.clipboard?.writeText(lines).then(() => { copy.textContent = 'Zkopírováno'; setTimeout(() => { copy.textContent = 'Zkopírovat'; }, 1500); }).catch(() => {}); box.append(pre, copy); document.body.append(box);
  const n1 = v => v.toFixed(1).replace('.', ','), show = () => {
    const s = read(), sum = F.reduce((a, b) => a + b, 0), sorted = [...F].sort((a, b) => a - b), at = k => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * k))] || 0;
    lines = [`Snímků za sekundu: ${F.length ? Math.round(1000 * F.length / sum) : '–'}  (nejhorší chvíle ${F.length ? Math.round(1000 / at(.98)) : '–'})`, `Snímek: běžně ${n1(at(.5))} ms, grafika ${s.gpu ? n1(s.gpu) + ' ms' : 'nejde změřit'}`,
      `Zaseknutí nad 50 ms: ${count}${H.length ? '\n' + H.slice().sort((a, b) => b[0] - a[0]).slice(0, 4).map(h => `  ${Math.round(h[0])} ms · ${h[1]}${h[2] ? ' · ' + h[2] : ''}`).join('\n') : ''}`,
      `Kvalita: ${s.lv + 1}. ze ${s.count}${s.fixed ? ' (napevno)' : ''}${s.cap ? ', strop 30 snímků' : ''}, ${s.size}`, `Ostrovy hotové: ${s.done} z ${s.all}`, `Scéna za ${n1(s.live / 1000)} s${s.full ? `, vše za ${n1(s.full / 1000)} s` : ''}`, `Obrazovka: ${innerWidth} × ${innerHeight}, měřítko ${+devicePixelRatio.toFixed(2)}`, `Grafika: ${s.card}`].join('\n'); if (pre.textContent !== lines) pre.textContent = lines;
  };
  return { frame(ms, stop, work) { F.push(ms); let sum = F.reduce((a, b) => a + b, 0); while (sum > 5000 && F.length > 1) sum -= F.shift(); if (ms > 50) { count++; H.push([ms, stop, work]); if (H.length > 60) H.shift(); } const t = performance.now(); if (t - t0 > 500) { t0 = t; show(); } } };
}
