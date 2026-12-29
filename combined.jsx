
// ==========================================
// FILE: tweaks-panel.jsx
// ==========================================
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
// Exports (to window): useTweaks, TweaksPanel, TweakSection, TweakRow, TweakSlider,
//   TweakToggle, TweakRadio, TweakSelect, TweakText, TweakNumber, TweakColor, TweakButton.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "palette": ["#D97757", "#29261b", "#f6f4ef"],
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        options={['#D97757', '#2A6FDB', '#1F8A5B', '#7A5AE0']}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakColor  label="Palette" value={t.palette}
//                        options={[['#D97757', '#29261b', '#f6f4ef'],
//                                  ['#475569', '#0f172a', '#f1f5f9']]}
//                        onChange={(v) => setTweak('palette', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// TweakRadio is the segmented control for 2–3 short options (auto-falls-back to
// TweakSelect past ~16/~10 chars per label); reach for TweakSelect directly when
// options are many or long. For color tweaks always curate 3-4 options rather than
// a free picker; an option can also be a whole 2–5 color palette (the stored value
// is the array). The Tweak* controls are a floor, not a ceiling — build custom
// controls inside the panel if a tweak calls for UI they don't cover.
/* END USAGE */
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    transform:scale(var(--dc-inv-zoom,1));transform-origin:bottom right;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;box-sizing:border-box;width:100%;min-width:0;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;box-sizing:border-box;min-width:0;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}

  .twk-chips{display:flex;gap:6px}
  .twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;
    padding:0;border:0;border-radius:6px;overflow:hidden;cursor:default;
    box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
    transition:transform .12s cubic-bezier(.3,.7,.4,1),box-shadow .12s}
  .twk-chip:hover{transform:translateY(-1px);
    box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
  .twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),
    0 2px 6px rgba(0,0,0,.15)}
  .twk-chip>span{position:absolute;top:0;bottom:0;right:0;width:34%;
    display:flex;flex-direction:column;box-shadow:-1px 0 0 rgba(0,0,0,.1)}
  .twk-chip>span>i{flex:1;box-shadow:0 -1px 0 rgba(0,0,0,.1)}
  .twk-chip>span>i:first-child{box-shadow:none}
  .twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;
    filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null
      ? keyOrEdits : { [keyOrEdits]: val };
    setValues((prev) => ({ ...prev, ...edits }));
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
    // Same-window signal so in-page listeners (deck-stage rail thumbnails)
    // can react — the parent message only reaches the host, not peers.
    window.dispatchEvent(new CustomEvent('tweakchange', { detail: edits }));
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({ title = 'Tweaks', children }) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  const offsetRef = React.useRef({ x: 16, y: 16 });
  const PAD = 16;

  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y)),
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);

  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);

  React.useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);
      else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
  };

  const onDragStart = (e) => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = (ev) => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy),
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  if (!open) return null;
  return (
    <>
      <style>{__TWEAKS_STYLE}</style>
      <div ref={dragRef} className="twk-panel" data-omelette-chrome=""
           style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}>
        <div className="twk-hd" onMouseDown={onDragStart}>
          <b>{title}</b>
          <button className="twk-x" aria-label="Close tweaks"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={dismiss}>✕</button>
        </div>
        <div className="twk-body">
          {children}
        </div>
      </div>
    </>
  );
}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({ label, children }) {
  return (
    <>
      <div className="twk-sect">{label}</div>
      {children}
    </>
  );
}

function TweakRow({ label, value, children, inline = false }) {
  return (
    <div className={inline ? 'twk-row twk-row-h' : 'twk-row'}>
      <div className="twk-lbl">
        <span>{label}</span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({ label, value, min = 0, max = 100, step = 1, unit = '', onChange }) {
  return (
    <TweakRow label={label} value={`${value}${unit}`}>
      <input type="range" className="twk-slider" min={min} max={max} step={step}
             value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </TweakRow>
  );
}

function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <button type="button" className="twk-toggle" data-on={value ? '1' : '0'}
              role="switch" aria-checked={!!value}
              onClick={() => onChange(!value)}><i /></button>
    </div>
  );
}

function TweakRadio({ label, value, options, onChange }) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  // Segments wrap mid-word once per-segment width runs out. The track is
  // ~248px (280 panel − 28 body pad − 4 seg pad), each button loses 12px
  // to its own padding, and 11.5px system-ui averages ~6.3px/char — so 2
  // options fit ~16 chars each, 3 fit ~10. Past that (or >3 options), fall
  // back to a dropdown rather than wrap.
  const labelLen = (o) => String(typeof o === 'object' ? o.label : o).length;
  const maxLen = options.reduce((m, o) => Math.max(m, labelLen(o)), 0);
  const fitsAsSegments = maxLen <= ({ 2: 16, 3: 10 }[options.length] ?? 0);
  if (!fitsAsSegments) {
    // <select> emits strings — map back to the original option value so the
    // fallback stays type-preserving (numbers, booleans) like the segment path.
    const resolve = (s) => {
      const m = options.find((o) => String(typeof o === 'object' ? o.value : o) === s);
      return m === undefined ? s : typeof m === 'object' ? m.value : m;
    };
    return <TweakSelect label={label} value={value} options={options}
                        onChange={(s) => onChange(resolve(s))} />;
  }
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
  const idx = Math.max(0, opts.findIndex((o) => o.value === value));
  const n = opts.length;

  const segAt = (clientX) => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor(((clientX - r.left - 2) / inner) * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };

  const onPointerDown = (e) => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = (ev) => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <TweakRow label={label}>
      <div ref={trackRef} role="radiogroup" onPointerDown={onPointerDown}
           className={dragging ? 'twk-seg dragging' : 'twk-seg'}>
        <div className="twk-seg-thumb"
             style={{ left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
                      width: `calc((100% - 4px) / ${n})` }} />
        {opts.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={o.value === value}>
            {o.label}
          </button>
        ))}
      </div>
    </TweakRow>
  );
}

function TweakSelect({ label, value, options, onChange }) {
  return (
    <TweakRow label={label}>
      <select className="twk-field" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const v = typeof o === 'object' ? o.value : o;
          const l = typeof o === 'object' ? o.label : o;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    </TweakRow>
  );
}

function TweakText({ label, value, placeholder, onChange }) {
  return (
    <TweakRow label={label}>
      <input className="twk-field" type="text" value={value} placeholder={placeholder}
             onChange={(e) => onChange(e.target.value)} />
    </TweakRow>
  );
}

function TweakNumber({ label, value, min, max, step = 1, unit = '', onChange }) {
  const clamp = (n) => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({ x: 0, val: 0 });
  const onScrubStart = (e) => {
    e.preventDefault();
    startRef.current = { x: e.clientX, val: value };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = (ev) => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div className="twk-num">
      <span className="twk-num-lbl" onPointerDown={onScrubStart}>{label}</span>
      <input type="number" value={value} min={min} max={max} step={step}
             onChange={(e) => onChange(clamp(Number(e.target.value)))} />
      {unit && <span className="twk-num-unit">{unit}</span>}
    </div>
  );
}

// Relative-luminance contrast pick — checkmarks drawn over a swatch need to
// read on both #111 and #fafafa without per-option configuration. Hex input
// only (#rgb / #rrggbb); named or rgb()/hsl() colors fall through to "light".
function __twkIsLight(hex) {
  const h = String(hex).replace('#', '');
  const x = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.padEnd(6, '0');
  const n = parseInt(x.slice(0, 6), 16);
  if (Number.isNaN(n)) return true;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return r * 299 + g * 587 + b * 114 > 148000;
}

const __TwkCheck = ({ light }) => (
  <svg viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3 7.2 5.8 10 11 4.2" fill="none" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round"
          stroke={light ? 'rgba(0,0,0,.78)' : '#fff'} />
  </svg>
);

// TweakColor — curated color/palette picker. Each option is either a single
// hex string or an array of 1-5 hex strings; the card adapts — a lone color
// renders solid, a palette renders colors[0] as the hero (left ~2/3) with the
// rest stacked in a sharp column on the right. onChange emits the
// option in the shape it was passed (string stays string, array stays array).
// Without options it falls back to the native color input for back-compat.
function TweakColor({ label, value, options, onChange }) {
  if (!options || !options.length) {
    return (
      <div className="twk-row twk-row-h">
        <div className="twk-lbl"><span>{label}</span></div>
        <input type="color" className="twk-swatch" value={value}
               onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  // Native <input type=color> emits lowercase hex per the HTML spec, so
  // compare case-insensitively. String() guards JSON.stringify(undefined),
  // which returns the primitive undefined (no .toLowerCase).
  const key = (o) => String(JSON.stringify(o)).toLowerCase();
  const cur = key(value);
  return (
    <TweakRow label={label}>
      <div className="twk-chips" role="radiogroup">
        {options.map((o, i) => {
          const colors = Array.isArray(o) ? o : [o];
          const [hero, ...rest] = colors;
          const sup = rest.slice(0, 4);
          const on = key(o) === cur;
          return (
            <button key={i} type="button" className="twk-chip" role="radio"
                    aria-checked={on} data-on={on ? '1' : '0'}
                    aria-label={colors.join(', ')} title={colors.join(' · ')}
                    style={{ background: hero }}
                    onClick={() => onChange(o)}>
              {sup.length > 0 && (
                <span>
                  {sup.map((c, j) => <i key={j} style={{ background: c }} />)}
                </span>
              )}
              {on && <__TwkCheck light={__twkIsLight(hero)} />}
            </button>
          );
        })}
      </div>
    </TweakRow>
  );
}

function TweakButton({ label, onClick, secondary = false }) {
  return (
    <button type="button" className={secondary ? 'twk-btn secondary' : 'twk-btn'}
            onClick={onClick}>{label}</button>
  );
}

Object.assign(window, {
  useTweaks, TweaksPanel, TweakSection, TweakRow,
  TweakSlider, TweakToggle, TweakRadio, TweakSelect,
  TweakText, TweakNumber, TweakColor, TweakButton,
});

// ==========================================
// FILE: shared.jsx
// ==========================================
// shared.jsx — themes, hooks, icons, helpers, base components
// Loaded BEFORE sections; all exports are attached to window so other Babel scripts can use them.
const { useState, useEffect, useRef, useCallback, useMemo } = React;

// ── Themes ─────────────────────────────────────────────────────────────
const THEMES = {
  ember:  { bg:'#0a0f17', bg2:'#131b26', a1:'#f97316', a2:'#fbbf24', glow:'rgba(249,115,22,0.25)' },
  velvet: { bg:'#0e0508', bg2:'#180a0f', a1:'#e11d48', a2:'#f59e0b', glow:'rgba(225,29,72,0.22)' },
  desert: { bg:'#0c0905', bg2:'#150e07', a1:'#d97706', a2:'#f97316', glow:'rgba(217,119,6,0.25)' },
};

function applyTheme(key, mode) {
  const th = THEMES[key] || THEMES.ember;
  const r = document.documentElement;
  r.style.setProperty('--a1',   th.a1);
  r.style.setProperty('--a2',   th.a2);
  r.style.setProperty('--glow', th.glow);
  r.style.setProperty('--brand-a1', th.a1);
  r.style.setProperty('--brand-a2', th.a2);
  if (mode === 'light') {
    const accents = {
      ember: ['#c2410c', '#b45309'],
      velvet: ['#b3193c', '#92560b'],
      desert: ['#945509', '#ae4214'],
    }[key] || ['#c2410c', '#b45309'];
    r.style.setProperty('--a1', accents[0]);
    r.style.setProperty('--a2', accents[1]);
    r.style.removeProperty('--bg');
    r.style.removeProperty('--bg2');
  } else {
    r.style.setProperty('--bg',  th.bg);
    r.style.setProperty('--bg2', th.bg2);
  }
}

function resolveMode(modePref) {
  if (modePref === 'light' || modePref === 'dark') return modePref;
  try { return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; }
  catch { return 'dark'; }
}

function applyMode(modePref) {
  const actual = resolveMode(modePref);
  document.documentElement.dataset.mode = actual;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', actual === 'light' ? '#fbf7f2' : '#0a0f17');
  return actual;
}

const tx = (lang, key) => {
  const custom = window.STRINGS?.[lang]?.[key];
  if (custom !== undefined && custom !== null) return custom;
  const fallbacks = {
    cs: {
      about_title: 'O mně',
      about_text: 'Jsem Jenda a rád tvořím s AI. Vyvíjím aplikace pro počítače, telefony i web a experimentuji s vlastní hudbou. Tady sdílím, co z toho vzniká.',
      apps_live_title: 'Spustitelné aplikace & PWA',
      apps_studies_title: 'Případové studie & Koncepty',
      apps_read_study: 'Číst studii'
    },
    en: {
      about_title: 'About me',
      about_text: 'I’m Jenda, and I enjoy creating with AI. I build apps for computers, phones and the web, and experiment with my own music. This is where I share what I make.',
      apps_live_title: 'Runnable Apps & PWAs',
      apps_studies_title: 'Case Studies & Concepts',
      apps_read_study: 'Read study'
    }
  };
  return fallbacks[lang]?.[key] ?? key;
};
const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Player controls share names and keyboard behavior in every visualizer mode.
function playerLabel(lang, key) {
  const labels = {
    play:['Přehrát','Play'], pause:['Pozastavit','Pause'], previous:['Předchozí skladba','Previous track'],
    next:['Další skladba','Next track'], seek:['Pozice ve skladbě','Track position'],
    volume:['Hlasitost','Volume'], mute:['Ztlumit','Mute'], unmute:['Zapnout zvuk','Unmute'],
    shuffle:['Náhodné pořadí','Shuffle'], expand:['Rozbalit přehrávač','Expand player'],
    collapse:['Sbalit přehrávač','Collapse player'], close:['Zavřít přehrávač','Close player'],
    like:['Líbí se mi','Like'], download:['Stáhnout','Download'],
    repeat_off:['Opakování vypnuto','Repeat off'], repeat_all:['Opakovat seznam','Repeat all'], repeat_one:['Opakovat skladbu','Repeat track'],
  };
  return labels[key]?.[lang === 'cs' ? 0 : 1] || key;
}

function seekSliderProps(currentTime, duration, onSeek, lang) {
  const total = Number.isFinite(duration) ? Math.max(0, duration) : 0;
  const position = Math.max(0, Math.min(total, Number.isFinite(currentTime) ? currentTime : 0));
  return {
    role:'slider', tabIndex:total > 0 ? 0 : -1, 'aria-disabled':total === 0,
    'aria-label':playerLabel(lang, 'seek'), 'aria-orientation':'horizontal',
    'aria-valuemin':0, 'aria-valuemax':total, 'aria-valuenow':position,
    'aria-valuetext':`${fmtTime(position)} ${lang === 'cs' ? 'z' : 'of'} ${fmtTime(total)}`,
    onKeyDown(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const targets = { ArrowLeft:position - 5, ArrowDown:position - 5, ArrowRight:position + 5, ArrowUp:position + 5,
        Home:0, End:total, PageDown:position - total / 10, PageUp:position + total / 10 };
      if (!(e.key in targets)) return;
      e.preventDefault(); e.stopPropagation();
      if (total > 0) onSeek(Math.max(0, Math.min(total, targets[e.key])));
    },
  };
}

const preferredScrollBehavior = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior:preferredScrollBehavior(), block:'start' });
}

// Presentation uses the same availability rules for cards, filters and counters.
const isLiveApp = app => !!(app.link && app.link.trim() && app.link.trim() !== '#');
function downloadParts(link) {
  if (typeof link !== 'string' || !link.startsWith('[')) return null;
  try {
    const parts = JSON.parse(link);
    return Array.isArray(parts) && parts.length > 0 && parts.every(url =>
      typeof url === 'string' && /^\/binaries\/[^?#\\]+\.part\d+$/.test(url)) ? parts : null;
  } catch { return null; }
}
async function downloadChunkedFile(link, expectedBytes, onProgress = () => {}) {
  const parts = downloadParts(link);
  if (!parts) throw new Error('Invalid download');
  const blobs = [];
  for (const url of parts) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Download unavailable');
    blobs.push(await response.blob());
    onProgress(Math.round(blobs.length / parts.length * 100));
  }
  const blob = new Blob(blobs, { type:'application/octet-stream' });
  if (Number.isSafeInteger(expectedBytes) && blob.size !== expectedBytes) throw new Error('Incomplete download');
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = decodeURIComponent(parts[0].split('/').pop()).replace(/^\d+_/, '').replace(/\.part\d+$/, '');
  document.body.appendChild(anchor);
  try { anchor.click(); } finally {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  }
}
const appDownloads = app => Array.isArray(app.downloads) ? app.downloads.filter(d =>
  d && typeof d.url === 'string' && (/^(?:\/[^/]|https:\/\/)/.test(d.url) || downloadParts(d.url))) : [];
const isDownloadLink = link => typeof link === 'string' &&
  (link.includes('/storage/v1/object/public/binaries/') || link.startsWith('[') || /\.(apk|zip|dmg|exe|tar\.gz|ipa|pkg)(?:[?#].*)?$/i.test(link));
const appHasDownloads = app => app.platform !== 'PWA' && isLiveApp(app) &&
  (isDownloadLink(app.link) || appDownloads(app).some(d => isDownloadLink(d.url)));
const apiRecordDownload = async (app, url) => {
  const supa = window.__jwSupa;
  if (!supa || !appHasDownloads(app)) return null;
  try {
    // Fire once per activation. Do not retry an ambiguous response or delay the file.
    const response = await fetch(`${supa.url}/rest/v1/rpc/record_app_download`, {
      method:'POST', keepalive:true,
      headers:{ apikey:supa.key, Authorization:`Bearer ${supa.key}`, 'Content-Type':'application/json' },
      body:JSON.stringify({ p_app_id:app.id, p_download_url:url }),
    });
    if (!response.ok) return null;
    const count = await response.json();
    if (!Number.isSafeInteger(count) || count < 0) return null;
    const current = (window.APPS_DATA || []).find(a => a.id === app.id);
    if (current) current.download_count = count;
    window.dispatchEvent(new CustomEvent('jw-download-count-updated', { detail:{ id:app.id, count } }));
    return count;
  } catch { return null; }
};
const isPlayableTrack = track => !!(track.audioUrl && track.audioUrl.trim() && track.audioUrl.trim() !== '#');
const publishedAlbums = () => (window.ALBUMS || []).filter(album =>
  (window.TRACKS_DATA || []).some(track => track.album === album.id && isPlayableTrack(track)));
const appCopy = (app, lang) => {
  const text = String((lang === 'cs' ? app.cs : app.en) || app.cs || app.en || '').trim();
  const parts = text.split(/\n\s*\n|\s+(?=(?:Verze|Version) \d)/).filter(Boolean);
  return { intro: parts[0] || '', details: parts.slice(1).join('\n\n') };
};
// Stálý klíč aplikace podle čísla řádku v databázi. Přejmenování v administraci ho nezmění, takže
// ostrov, filtr, náhled i starý odkaz zůstanou. Novou vydanou aplikaci sem přidej; bez záznamu platí název.
const APP_KEYS = {
  24:'vandrak', 25:'nekourim', 26:'ballista', 27:'engitab', 28:'rt-asistent', 30:'georeminder', 31:'bomberman',
  32:'rocker', 34:'paperlings', 35:'skoda-racer', 36:'ostrov-v-oblacich',
  37:'rovnice-standardniho-modelu', 38:'zivy-sesit', 39:'shadowling',
};
const appKey = app => APP_KEYS[app.id] || slugify(app.name);
// Odkaz #app=… najde aplikaci podle čísla, dnešního názvu i podle původního názvu.
const findApp = (apps, ref) => apps.find(a => String(a.id) === ref) || apps.find(a => slugify(a.name) === ref) || apps.find(a => appKey(a) === ref);

// První v katalogu, pak pořadí z administrace, na úplný konec lastAppSlugs. Stejně začíná a končí i let (SEA_ISLES).
const featuredAppSlugs = ['zivy-sesit', 'shadowling', 'bomberman', 'skoda-racer'], lastAppSlugs = ['rocker'];
const isBrowserApp = app => app.platform === 'PWA' || app.platform === 'Web';
const platformLabel = (app, lang) => app.platform === 'PWA' ? (lang === 'cs' ? 'Webová aplikace' : 'Web app')
  : app.platform === 'Web' ? (lang === 'cs' ? 'Webová hra' : 'Browser game') : app.platform;
// Catalog filters. Add every newly published app here; tests/catalog.cjs checks it.
const APP_CATEGORIES = {
  games: ['bomberman', 'skoda-racer', 'shadowling', 'ostrov-v-oblacich', 'paperlings'],
  learning: ['zivy-sesit', 'rovnice-standardniho-modelu'],
  tools: ['georeminder', 'engitab', 'rt-asistent', 'rocker', 'vandrak', 'ballista', 'nekourim', 'keepmind'],
};
const appMatchesFilter = (app, filter) => filter === 'all' || (filter === 'browser' ? isBrowserApp(app)
  : !!APP_CATEGORIES[filter]?.includes(appKey(app)));


// ── Storage keys ────────────────────────────────────────────────────────
const PLAYER_STORAGE_KEY = 'jw_player_state';
const VOL_STORAGE_KEY    = 'jw_player_volume';
const LIKES_TRACKS_KEY   = 'jw_liked_tracks';
const LIKES_APPS_KEY     = 'jw_liked_apps';

const getLikedItems = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { return []; }
};

const isItemLiked = (key, id) => getLikedItems(key).includes(id);

const toggleLikedItem = (key, id) => {
  try {
    const list = getLikedItems(key);
    const idx = list.indexOf(id);
    const isLike = idx === -1;
    let next;
    if (isLike) next = list.concat(id);
    else next = list.filter(x => x !== id);
    localStorage.setItem(key, JSON.stringify(next));
    return isLike;
  } catch (e) { return false; }
};

const apiToggleLike = async (type, id, isLike) => {
  const supa = window.__jwSupa;
  if (!supa) return;
  const functionName = type === 'track' ? 'toggle_track_like' : 'toggle_app_like';
  const argName = type === 'track' ? 'track_id' : 'app_id';
  try {
    await fetch(`${supa.url}/rest/v1/rpc/${functionName}`, {
      method: 'POST',
      headers: {
        'apikey': supa.key,
        'Authorization': `Bearer ${supa.key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ [argName]: id, is_like: isLike })
    });
  } catch (e) {
    console.error('[jw] Like failed:', e);
  }
};

// ── useInView ───────────────────────────────────────────────────────────
function useInView() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { rootMargin:'0px 0px -8% 0px' }); // ne podíl výšky: dlouhý oddíl by se na nízké obrazovce nikdy neukázal
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

// ── Icons ───────────────────────────────────────────────────────────────
const PlayIco  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>;
const PauseIco = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>;
const NextIco  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>;
const PrevIco  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>;
const DlIco    = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>;
const CloseIco = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>;
const VolIco   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>;
const MuteIco  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0021 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.17v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>;
const ShuffleIco    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>;
const RepeatIco     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>;
const RepeatOneIco  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 014-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 01-4 4H3"/><path d="M11 10h1v4" strokeWidth="2.2"/></svg>;
const ShareIco      = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>;
const SearchIco     = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>;
const SunIco   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>;
const MoonIco  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>;
const AutoIco  = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18" fill="currentColor"/></svg>;

function SocialIco({ id, size = 22 }) {
  const svgProps = { width: size, height: size, viewBox: "0 0 24 24", fill: "currentColor" };
  if (id === 'github')
    return <svg {...svgProps}><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>;
  if (id === 'youtube')
    return <svg {...svgProps}><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>;
  if (id === 'soundcloud')
    return <svg {...svgProps} viewBox="0 0 32 32"><path d="M0 20.25c0 2.07 1.564 3.75 3.5 3.75.26 0 .516-.03.76-.083L4.27 24H28.5C30.43 24 32 22.43 32 20.5c0-1.77-1.328-3.228-3.047-3.46A8.499 8.499 0 0022 10a8.48 8.48 0 00-5.86 2.34A5.5 5.5 0 0011 11a5.49 5.49 0 00-4.898 3.013A4.003 4.003 0 000 17.75v2.5z"/></svg>;
  if (id === 'instagram')
    return <svg {...svgProps}><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>;
  if (id === 'facebook')
    return <svg {...svgProps}><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.099 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.931-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.099 24 12.073z"/></svg>;
  if (id === 'bandcamp')
    return <svg {...svgProps}><path d="M0 18.75l7.437-13.5H24l-7.438 13.5z"/></svg>;
  return <span style={{ fontSize: size * 0.55, fontWeight: 700 }}>{id[0].toUpperCase()}</span>;
}

// Now-playing equalizer
function EqBars({ color = 'var(--a1)', delays = [0, 0.18, 0.36] }) {
  return (
    <div className="eq-bars" style={{ display:'flex', alignItems:'flex-end', gap:2, height:15 }}>
      {delays.map((d, i) => <span key={i} style={{ background:color, animationDelay:`${d}s` }} />)}
    </div>
  );
}

// Deterministic pseudo-random bar heights from a track id
function seededBars(seed, n = 72) {
  let s = (seed * 9301 + 49297) >>> 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280;
    const env = 0.55 + 0.45 * Math.abs(Math.sin(i / n * Math.PI * 2.4 + seed * 0.3));
    out.push(Math.max(0.18, Math.min(1, r * 0.9 * env + 0.18)));
  }
  return out;
}

const fmtTime = (s) => {
  if (!isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60), x = Math.floor(s % 60);
  return `${m}:${x < 10 ? '0' : ''}${x}`;
};

// Smaller WebP copies made by tools/obrazky/zmensi.py. Unknown addresses (new
// releases, CMS uploads) stay as they are, so nothing breaks before a copy exists.
// webp:start
const WEBP_IMAGES = new Set([
  '/artwork/celtic-code-v1.png',
  '/artwork/relax-v1.png',
  '/icons/ballista.png',
  '/icons/bomberman-2.0.5.png',
  '/icons/engitab.png',
  '/icons/georeminder-ci196.png',
  '/icons/shadowling.png',
  '/icons/skoda-racer.png',
  '/icons/vandrak.png',
  '/icons/zivy-sesit.png',
  '/paperlings/game.png',
  '/paperlings/icon.png',
  '/screenshots/bomberman-2.1.1/battle.png',
  '/screenshots/bomberman-2.2.0/achievement-progress-cs.png',
  '/screenshots/bomberman-2.2.0/map-vote.png',
  '/screenshots/bomberman-2.2.0/team-battle.png',
  '/screenshots/bomberman-2.3.0/save-overwrite-cs.png',
  '/screenshots/lost-signal-web.1/mission-01.png',
  '/screenshots/rocker/metronome-desktop-v1.jpg',
  '/screenshots/rovnice-web.2/higgs.jpg',
  '/screenshots/rovnice-web.2/telefon.jpg',
  '/screenshots/rovnice-web.2/vlny.jpg',
  '/screenshots/rovnice-web.3/objev.jpg',
  '/screenshots/rovnice-web.3/rozbor.jpg',
  '/screenshots/shadowling-0.8/jeskyne.jpg',
  '/screenshots/shadowling-0.8/kamaradi.jpg',
  '/screenshots/shadowling-0.8/reka.jpg',
  '/screenshots/shadowling-0.8/titul.jpg',
  '/screenshots/shadowling-0.8/vez.jpg',
  '/screenshots/shadowling-0.8/zahrada.jpg',
  '/screenshots/showcase/ballista-dark-v1.png',
  '/screenshots/showcase/engitab-dark-v1.png',
  '/screenshots/showcase/georeminder-dark-v1.png',
  '/screenshots/showcase/nekourim-dark-v1.png',
  '/screenshots/showcase/rt-asistent-v1.jpg',
  '/screenshots/showcase/vandrak-dark-v1.png',
  '/screenshots/zivy-sesit-0.26/cerpadlo.jpg',
  '/screenshots/zivy-sesit-0.26/cesta.jpg',
  '/screenshots/zivy-sesit-0.26/led.jpg',
  '/screenshots/zivy-sesit-0.26/mapa.jpg',
  '/screenshots/zivy-sesit-0.26/prvky.jpg',
  '/screenshots/zivy-sesit-0.26/stroj.jpg',
  '/screenshots/zivy-sesit-0.26/vitr.jpg',
]);
// webp:end
const webImage = src => WEBP_IMAGES.has(src) ? src.replace(/\.(?:png|jpe?g)$/, '.webp') : src;

// Local artwork is shared by the catalog, hero, track list and player.
// An explicit CMS cover remains authoritative for future releases.
function albumCover(album) {
  if (!album) return '';
  if (album.cover_url) return album.cover_url;
  const covers = {
    relax: '/artwork/relax-v1.png',
    'celtic-code': '/artwork/celtic-code-v1.png',
    celtic: '/artwork/celtic-code-v1.png', // id v databázi, drží i po přejmenování alba
  };
  return webImage(covers[album.id] || covers[slugify(album.title)] || '');
}

// Procedural fallback for albums that have no artwork yet.
function albumArt(album) {
  if (!album) return '';
  if (albumCover(album)) return albumCover(album);
  let h = 0;
  for (let i = 0; i < album.id.length; i++) h = ((h << 5) - h + album.id.charCodeAt(i)) | 0;
  const seed = Math.abs(h);
  const sid = (seed * 9301 + 49297) >>> 0;
  const rand = (n) => {
    let s = (sid + n * 1117) >>> 0;
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const g1 = album.g1, g2 = album.g2;
  const blobs = [
    { x: Math.floor(rand(1)*100),  y: Math.floor(rand(2)*100),  r: 55+Math.floor(rand(3)*35),  c: g1,        o: 0.95 },
    { x: Math.floor(rand(4)*100),  y: Math.floor(rand(5)*100),  r: 42+Math.floor(rand(6)*35),  c: g2,        o: 0.82 },
    { x: Math.floor(rand(7)*100),  y: Math.floor(rand(8)*100),  r: 30+Math.floor(rand(9)*30),  c: g1,        o: 0.4 },
    { x: Math.floor(rand(10)*100), y: Math.floor(rand(11)*100), r: 28+Math.floor(rand(12)*30), c: '#ffffff', o: 0.18 },
    { x: Math.floor(rand(13)*100), y: Math.floor(rand(14)*100), r: 22+Math.floor(rand(15)*22), c: '#000000', o: 0.25 },
  ];
  const shapeKind = Math.floor(rand(16) * 3);
  let shape = '';
  if (shapeKind === 0) {
    shape = `<circle cx='${20+Math.floor(rand(17)*60)}%' cy='${20+Math.floor(rand(18)*60)}%' r='18%' fill='none' stroke='#ffffff' stroke-opacity='0.12' stroke-width='0.7'/>`;
  } else if (shapeKind === 1) {
    shape = `<line x1='10%' y1='${40+Math.floor(rand(17)*20)}%' x2='90%' y2='${40+Math.floor(rand(18)*20)}%' stroke='#ffffff' stroke-opacity='0.1' stroke-width='0.6'/>`;
  } else {
    shape = `<rect x='${15+Math.floor(rand(17)*30)}%' y='${15+Math.floor(rand(18)*30)}%' width='40%' height='40%' fill='none' stroke='#ffffff' stroke-opacity='0.08' stroke-width='0.6' transform='rotate(${Math.floor(rand(19)*45)} 128 128)'/>`;
  }
  const defs = blobs.map((b, i) => `<radialGradient id='ab${i}' cx='${b.x}%' cy='${b.y}%' r='${b.r}%'><stop offset='0' stop-color='${b.c}' stop-opacity='${b.o}'/><stop offset='1' stop-color='${b.c}' stop-opacity='0'/></radialGradient>`).join('');
  const noiseFilter = `<filter id='abn'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0'/></filter>`;
  const layers = blobs.map((_, i) => `<rect width='256' height='256' fill='url(#ab${i})'/>`).join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256'><defs>${defs}${noiseFilter}</defs><rect width='256' height='256' fill='${g1}'/>${layers}${shape}<rect width='256' height='256' filter='url(#abn)'/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Parse LRC-style timed lyrics → [{t: seconds, text}] sorted by time, or null if no timestamps.
function parseLRC(text) {
  if (!text || typeof text !== 'string') return null;
  const re = /\[(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
  const out = [];
  text.split('\n').forEach((line) => {
    re.lastIndex = 0; const stamps = []; let m, lastEnd = 0;
    while ((m = re.exec(line)) !== null) {
      const frac = m[3] != null ? parseInt(m[3], 10) / Math.pow(10, m[3].length) : 0;
      stamps.push(parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + frac);
      lastEnd = re.lastIndex;
    }
    if (stamps.length) { const txt = line.slice(lastEnd).trim(); stamps.forEach((t) => out.push({ t, text: txt })); }
  });
  if (!out.length) return null;
  out.sort((a, b) => a.t - b.t);
  return out;
}

// Deterministic procedural artwork for a track. Returns a data: URI SVG.
function trackArt(track, album) {
  if (track && typeof track === 'object' && track.cover) return track.cover;
  const release = album || (window.ALBUMS || []).find(a => a.id === track?.album);
  if (albumCover(release)) return albumCover(release);
  const seed = (track && typeof track === 'object') ? track.id : track;
  const sid = (Number(seed) || 1) * 9301 + 49297;
  const rand = (n) => {
    let s = (sid + n * 1009) >>> 0;
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const g1 = album?.g1 || '#555';
  const g2 = album?.g2 || '#333';
  const accent = album?.g1 ? album.g2 : '#ffffff';
  const blobs = [
    { x: Math.floor(rand(1)*100), y: Math.floor(rand(2)*100), r: 38+Math.floor(rand(3)*42), c: g1,     o: 0.95 },
    { x: Math.floor(rand(4)*100), y: Math.floor(rand(5)*100), r: 30+Math.floor(rand(6)*40), c: g2,     o: 0.78 },
    { x: Math.floor(rand(7)*100), y: Math.floor(rand(8)*100), r: 22+Math.floor(rand(9)*30), c: accent, o: 0.35 },
    { x: Math.floor(rand(10)*100), y: Math.floor(rand(11)*100), r: 18+Math.floor(rand(12)*28), c: '#ffffff', o: 0.18 },
  ];
  const angle = Math.floor(rand(13) * 360);
  const defs = blobs.map((b, i) => `<radialGradient id='b${i}' cx='${b.x}%' cy='${b.y}%' r='${b.r}%'><stop offset='0' stop-color='${b.c}' stop-opacity='${b.o}'/><stop offset='1' stop-color='${b.c}' stop-opacity='0'/></radialGradient>`).join('');
  const layers = blobs.map((_, i) => `<rect width='64' height='64' fill='url(%23b${i})'/>`).join('').replace(/%23/g, '#');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs>${defs}</defs><rect width='64' height='64' fill='${g1}' transform='rotate(${angle} 32 32)'/>${layers}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function moveSurfaceLight(e) {
  if (e.pointerType === 'touch' || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  const surface = e.currentTarget, rect = surface.getBoundingClientRect();
  surface.style.setProperty('--spot-x', `${e.clientX-rect.left}px`);
  surface.style.setProperty('--spot-y', `${e.clientY-rect.top}px`);
  surface.style.setProperty('--tilt-x', ((e.clientX-rect.left)/rect.width*2-1).toFixed(3));
  surface.style.setProperty('--tilt-y', ((e.clientY-rect.top)/rect.height*2-1).toFixed(3));
}

function parseDur(s) {
  if (!s) return 0;
  const [m, x] = s.split(':').map(Number);
  return (m || 0) * 60 + (x || 0);
}

// Shared button
function Btn({ href, children, primary, outline, onClick, small }) {
  const [hov, setHov] = useState(false);
  const base = {
    display:'inline-flex', alignItems:'center', gap:7,
    padding: small ? '8px 18px' : '13px 30px',
    borderRadius:50, fontWeight:600,
    fontSize: small ? 13 : 15,
    transition:'all 0.2s', cursor:'pointer',
  };
  const style = primary
    ? { ...base, background:'var(--a1)', color:'var(--bg)', border:'1px solid var(--a1)', boxShadow: hov ? '0 8px 40px var(--glow)' : '0 0 24px var(--glow)', transform: hov ? 'translateY(-2px)' : 'none' }
    : outline
    ? { ...base, background:'transparent', color: hov ? 'var(--a2)' : 'var(--text)', border:`1px solid ${hov ? 'var(--a2)' : 'var(--border)'}`, transform: hov ? 'translateY(-2px)' : 'none' }
    : { ...base, background: hov ? 'var(--card)' : 'transparent', color:'var(--muted)', border:'1px solid var(--border)' };
  if (href) return <a href={href} style={style} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>{children}</a>;
  return <button style={style} onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>{children}</button>;
}

function SectionLabel({ children, color = 'a1', num }) {
  return (
    <div style={{ marginBottom:14 }}>
      {num && (
        <div style={{
          fontFamily:'ui-monospace, SF Mono, Consolas, monospace',
          fontSize:11, fontWeight:600, color:'var(--muted)',
          letterSpacing:'0.18em', textTransform:'uppercase',
          marginBottom:10, opacity:0.65,
        }}>
          {num} — {typeof children === 'string' ? children : ''}
        </div>
      )}
      <h2 style={{
        fontFamily:"'Syne',sans-serif",
        fontSize:'clamp(36px, 5.5vw, 58px)',
        fontWeight:800, letterSpacing:'-0.04em', lineHeight:1,
      }}>
        {children}<span style={{ color:`var(--${color})` }}>.</span>
      </h2>
    </div>
  );
}

function SubLabel({ children }) {
  return (
    <p style={{ fontSize:11, fontWeight:700, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--muted)', marginBottom:18, opacity:0.75 }}>
      {children}
    </p>
  );
}

// Animated number counter (when visible)
function useCountUp(target, duration = 1400) {
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);
  const elRef = useRef(null);
  const rafRef = useRef(0);
  useEffect(() => {
    const el = elRef.current; if (!el) return;
    let obs = null;
    const startAnim = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
        setVal(target * eased);
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    };
    const r = el.getBoundingClientRect();
    if (r.top < (window.innerHeight || 0) && r.bottom > 0) {
      startAnim();
    } else {
      obs = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        startAnim();
        if (obs) obs.disconnect();
      }, { threshold: 0.15 });
      obs.observe(el);
    }
    return () => { if (obs) obs.disconnect(); cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);
  return [elRef, val];
}

// Decorative divider between sections
function SectionDivider() {
  return (
    <div aria-hidden style={{ height:1, margin:'0 auto', maxWidth:1100, background:'linear-gradient(90deg, transparent, var(--border), transparent)' }} />
  );
}

Object.assign(window, {
  THEMES, applyTheme, resolveMode, applyMode, tx, preferredScrollBehavior, scrollToSection,
  isLiveApp, isPlayableTrack, publishedAlbums, appCopy, featuredAppSlugs,
  APP_CATEGORIES, appMatchesFilter, isBrowserApp, platformLabel,
  PLAYER_STORAGE_KEY, VOL_STORAGE_KEY,
  LIKES_TRACKS_KEY, LIKES_APPS_KEY,
  getLikedItems, isItemLiked, toggleLikedItem, apiToggleLike,
  useInView,
  PlayIco, PauseIco, NextIco, PrevIco, DlIco, CloseIco, VolIco, MuteIco,
  ShuffleIco, RepeatIco, RepeatOneIco, ShareIco, SearchIco,
  SunIco, MoonIco, AutoIco, SocialIco,
  EqBars, seededBars, fmtTime, parseDur, trackArt, albumArt, webImage, parseLRC,
  Btn, SectionLabel, SubLabel, SectionDivider, useCountUp,
});

// ==========================================
// FILE: gallery.jsx
// ==========================================
// Fullscreen app screenshots with keyboard, swipe, pinch and bounded panning.
function ScreenshotGallery({ images, originals = images, captions = [], initialIndex, title, lang, onClose }) {
  const [index, setIndex] = React.useState(initialIndex);
  const [view, setView] = React.useState({ scale:1, x:0, y:0 });
  const [interacting, setInteracting] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const dialog = React.useRef(null), stage = React.useRef(null), picture = React.useRef(null);
  const points = React.useRef(new Map()), gesture = React.useRef(null), viewRef = React.useRef(view);
  const actions = React.useRef(null);
  const cs = lang === 'cs';
  const constrain = React.useCallback(next => {
    const scale = Math.max(1, Math.min(4, next.scale));
    const xMax = Math.max(0, ((picture.current?.offsetWidth || 0) * scale - (stage.current?.clientWidth || 0)) / 2);
    const yMax = Math.max(0, ((picture.current?.offsetHeight || 0) * scale - (stage.current?.clientHeight || 0)) / 2);
    const bounded = { scale, x:Math.max(-xMax, Math.min(xMax, next.x)), y:Math.max(-yMax, Math.min(yMax, next.y)) };
    viewRef.current = bounded; setView(bounded);
  }, []);
  const go = delta => {
    if (images.length < 2) return;
    setIndex(i => (i + delta + images.length) % images.length);
    setFailed(false); constrain({ scale:1, x:0, y:0 });
  };
  const zoom = scale => constrain({ ...viewRef.current, scale });
  actions.current = { go, zoom };

  React.useEffect(() => {
    const previous = document.activeElement;
    dialog.current?.focus({ preventScroll:true });
    const onKey = e => {
      // Consume keys before player/global shortcuts behind the gallery see them.
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); actions.current.go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); actions.current.go(-1); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); actions.current.zoom(viewRef.current.scale + .5); }
      else if (e.key === '-') { e.preventDefault(); actions.current.zoom(viewRef.current.scale - .5); }
      else if (e.key === '0') { e.preventDefault(); actions.current.zoom(1); }
      else if (e.key === 'Tab') {
        const controls = [...dialog.current.querySelectorAll('button:not(:disabled), a[href]')];
        const first = controls[0], last = controls[controls.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
          e.preventDefault(); last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    const resize = () => constrain({ scale:1, x:0, y:0 });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', resize);
      previous?.isConnected && previous.focus({ preventScroll:true });
    };
  }, [onClose, constrain]);
  React.useEffect(() => {
    for (const delta of [-1, 1]) { const img = new Image(); img.src = images[(index + delta + images.length) % images.length]; }
  }, [index, images]);

  const begin = () => {
    const p = [...points.current.values()];
    if (!p.length) { gesture.current = null; return; }
    gesture.current = { start:p[0], view:{ ...viewRef.current }, multi:p.length > 1,
      distance:p.length > 1 ? Math.hypot(p[1].x-p[0].x, p[1].y-p[0].y) : 0,
      center:p.length > 1 ? { x:(p[0].x+p[1].x)/2, y:(p[0].y+p[1].y)/2 } : p[0] };
  };
  const down = e => {
    if (e.button !== 0 && e.pointerType !== 'touch') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    points.current.set(e.pointerId, { x:e.clientX, y:e.clientY });
    setInteracting(true); begin();
  };
  const move = e => {
    if (!points.current.has(e.pointerId) || !gesture.current) return;
    points.current.set(e.pointerId, { x:e.clientX, y:e.clientY });
    const p = [...points.current.values()], g = gesture.current;
    if (p.length > 1 && g.distance > 0) {
      const scale = Math.max(1, Math.min(4, g.view.scale * Math.hypot(p[1].x-p[0].x, p[1].y-p[0].y) / g.distance));
      const rect = stage.current.getBoundingClientRect();
      const anchor = { x:g.center.x-rect.left-rect.width/2, y:g.center.y-rect.top-rect.height/2 }, ratio = scale/g.view.scale;
      constrain({ scale, x:g.view.x*ratio + anchor.x*(1-ratio) + (p[0].x+p[1].x)/2-g.center.x,
        y:g.view.y*ratio + anchor.y*(1-ratio) + (p[0].y+p[1].y)/2-g.center.y });
    } else if (g.view.scale > 1) constrain({ ...g.view, x:g.view.x+p[0].x-g.start.x, y:g.view.y+p[0].y-g.start.y });
  };
  const up = e => {
    const g = gesture.current;
    if (!points.current.has(e.pointerId)) return;
    if (e.type === 'pointerup' && points.current.size === 1 && g && !g.multi && g.view.scale === 1) {
      const dx=e.clientX-g.start.x, dy=e.clientY-g.start.y;
      if (Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.25) go(dx<0 ? 1 : -1);
    }
    points.current.delete(e.pointerId);
    e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId);
    if (!points.current.size) { setInteracting(false); gesture.current=null; }
    else { begin(); gesture.current.multi=true; }
  };

  return ReactDOM.createPortal(
    <div ref={dialog} className="screenshot-gallery" role="dialog" aria-modal="true" aria-labelledby="gallery-title" tabIndex={-1} data-gallery-dialog>
      <header className="gallery-toolbar">
        <div className="gallery-heading"><span>{cs ? 'UKÁZKY APLIKACE' : 'APP SCREENSHOTS'}</span><h2 id="gallery-title">{title}</h2></div>
        <div className="gallery-zoom">
          <button type="button" disabled={view.scale<=1} onClick={() => zoom(view.scale-.5)} aria-label={cs ? 'Oddálit' : 'Zoom out'}>−</button>
          <button type="button" onClick={() => zoom(1)} aria-label={cs ? 'Obnovit velikost' : 'Reset zoom'}>{Math.round(view.scale*100)} %</button>
          <button type="button" disabled={view.scale>=4} onClick={() => zoom(view.scale+.5)} aria-label={cs ? 'Přiblížit' : 'Zoom in'}>+</button>
        </div>
        <button type="button" className="gallery-close" onClick={onClose} aria-label={cs ? 'Zavřít galerii' : 'Close gallery'}>×</button>
      </header>
      <div className="gallery-viewer">
        <div ref={stage} className={`gallery-stage${interacting ? ' is-interacting' : ''}${view.scale>1 ? ' is-zoomed' : ''}`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
          onDoubleClick={() => zoom(viewRef.current.scale>1 ? 1 : 2)}>
          {failed ? <p>{cs ? 'Náhled se nepodařilo načíst.' : 'The screenshot could not be loaded.'}</p>
            : <img key={index} ref={picture} src={images[index]} alt={captions[index] || `${title} — ${cs ? 'ukázka' : 'screenshot'} ${index+1}`}
              draggable={false} onError={() => setFailed(true)} style={{ transform:`translate(${view.x}px, ${view.y}px) scale(${view.scale})` }} />}
        </div>
        {images.length>1 && <>
          <button type="button" className="gallery-arrow gallery-prev" onClick={() => go(-1)} aria-label={cs ? 'Předchozí ukázka' : 'Previous screenshot'}>‹</button>
          <button type="button" className="gallery-arrow gallery-next" onClick={() => go(1)} aria-label={cs ? 'Další ukázka' : 'Next screenshot'}>›</button>
        </>}
      </div>
      <footer className="gallery-footer">
        {captions[index] && <p className="gallery-description" aria-live="polite" aria-atomic="true">{captions[index]}</p>}
        <div className="gallery-caption"><span aria-live="polite" aria-atomic="true">{index+1} / {images.length}</span><span className="gallery-hint">{cs ? 'Přejetím listuj · Přibliž tlačítkem nebo dvěma prsty' : 'Swipe to browse · Zoom with buttons or two fingers'}</span><a href={originals[index]} target="_blank" rel="noopener">{cs ? 'Originál ↗' : 'Original ↗'}</a></div>
        {images.length>1 && <div className="gallery-thumbnails">
          {images.map((src,i) => <button type="button" key={src+i} aria-label={`${cs ? 'Ukázka' : 'Screenshot'} ${i+1}`} aria-current={i===index ? 'true' : undefined}
            onClick={() => { setIndex(i); setFailed(false); constrain({ scale:1,x:0,y:0 }); }}><img src={src} alt="" loading="lazy" /></button>)}
        </div>}
      </footer>
    </div>, document.body
  );
}

// ==========================================
// FILE: nav-hero.jsx
// ==========================================
// nav-hero.jsx — Top navigation + hero section
// Depends on shared.jsx (window globals).
const { useState: __useState_nh, useEffect: __useEffect_nh, useRef: __useRef_nh } = React;

// BackgroundFX — generativní "souhvězdí" částic přes CELOU stránku (fixní vrstva
// nad mesh-bg, pod obsahem). Samo jemně plyne; když hraje hudba, reaguje na ni
// přes sdílený analyser (window.__jwAnalyser z přehrávače): basy nafouknou/rozzáří
// částice a „nadechnou" celé pole, výšky přidají rychlost a propojení, nárazy
// vyšlou prstenec. Respektuje prefers-reduced-motion, pauzuje mimo obrazovku
// i na skryté kartě, ladí barvy dle motivu webu.
function BackgroundFX() {
  const ref = __useRef_nh(null);
  const [active, setActive] = __useState_nh(false);

  __useEffect_nh(() => {
    // Delay particles initialization to allow the page to mount and settle first
    const handle = setTimeout(() => setActive(true), 250);
    return () => clearTimeout(handle);
  }, []);

  __useEffect_nh(() => {
    if (!active) return;
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, particles = [], raf = null, running = false, t = 0, frame = 0;
    const col = { a1:[249,115,22], a2:[251,191,36], dark:true };
    // reaktivní stav: obálky (rychlý náběh / pomalé doznívání), spektrum, beat, prstence
    const env = { bass:0, level:0, surge:0, flash:0, treble:0 };
    let binEnv = new Float32Array(128), bassHist = [], beatCool = 0, rings = [];

    function parseColor(str, fb) {
      str = (str || '').trim();
      let m = str.match(/^#([0-9a-fA-F]{6})$/);
      if (m) { const n = parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255]; }
      m = str.match(/rgba?\(([^)]+)\)/);
      if (m) { const p = m[1].split(',').map(s=>parseFloat(s)); return [p[0]||0,p[1]||0,p[2]||0]; }
      return fb;
    }
    function sampleTheme() {
      try {
        const cs = getComputedStyle(document.documentElement);
        col.a1 = parseColor(cs.getPropertyValue('--a1'), [249,115,22]);
        col.a2 = parseColor(cs.getPropertyValue('--a2'), [251,191,36]);
        const bg = parseColor(cs.getPropertyValue('--bg'), [0,0,0]);
        col.dark = (0.2126*bg[0] + 0.7152*bg[1] + 0.0722*bg[2]) / 255 < 0.5;
      } catch (e) {}
    }
    function mk() {
      return { x:Math.random()*W, y:Math.random()*H, r:0.6+Math.random()*1.5,
        vx:(Math.random()-0.5)*0.16, vy:-(0.05+Math.random()*0.2),
        ph:Math.random()*Math.PI*2, warm:Math.random(),
        bin: 2 + Math.floor(Math.random()*86),   // „svoje" frekvenční pásmo
        react: 0.7 + Math.random()*0.7,           // jak silně reaguje
        depth: Math.random(),                     // hloubka 0=daleko … 1=blízko (paralaxa)
        _x:0, _y:0 };
    }
    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(W*dpr));
      canvas.height = Math.max(1, Math.floor(H*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      // hustota dle plochy viewportu (canvas je fixní = velikost okna)
      const target = Math.round(Math.min(120, Math.max(45, (W*H)/16000)));
      if (particles.length !== target) {
        if (target < particles.length) particles.length = target;
        else while (particles.length < target) particles.push(mk());
      }
    }
    function audioLevels() {
      const an = window.__jwAnalyser; if (!an) return null;
      try {
        const n = an.frequencyBinCount;
        const bins = new Uint8Array(n);
        an.getByteFrequencyData(bins);
        const avg = (a,b) => { a=Math.min(a,n); b=Math.min(b,n); let s=0; for (let i=a;i<b;i++) s+=bins[i]; return s/Math.max(1,(b-a)*255); };
        const bass = avg(1,7), lowmid = avg(7,18), mid = avg(18,42), treble = avg(42,96);
        if (bass+lowmid+mid+treble < 0.02) return null; // ticho / pauza → generativní režim
        const level = bass*0.5 + lowmid*0.25 + mid*0.15 + treble*0.10;
        return { bass, lowmid, mid, treble, level, bins };
      } catch (e) { return null; }
    }
    function draw() {
      t += 0.016; frame++;
      if (frame % 45 === 0) sampleTheme();
      ctx.clearRect(0,0,W,H);
      const a = audioLevels();
      const playing = !!a;
      const treble = a ? a.treble : 0;

      // --- obálky: rychlý náběh, pomalé doznívání = úderná reakce na beat ---
      if (playing) {
        const bins = a.bins;
        for (let i=0;i<binEnv.length;i++) {
          const v = i < bins.length ? bins[i]/255 : 0;
          binEnv[i] = v > binEnv[i] ? v : binEnv[i]*0.92;
        }
        env.bass  = a.bass  > env.bass  ? a.bass  : env.bass*0.90;
        env.level = a.level > env.level ? a.level : env.level*0.92;
        // detekce beatu: aktuální basy výrazně nad krátkodobým průměrem
        bassHist.push(a.bass); if (bassHist.length > 43) bassHist.shift();
        let m=0; for (const b of bassHist) m+=b; m/=bassHist.length;
        beatCool--;
        if (a.bass > 0.11 && a.bass > m*1.38 && beatCool <= 0) {
          env.flash = 1; env.surge = 1; beatCool = 7;
          rings.push({ r: Math.min(W,H)*0.05, a: 0.9, w: 1 + a.bass*2 });
        }
      } else {
        for (let i=0;i<binEnv.length;i++) binEnv[i] *= 0.90;
        env.bass *= 0.90; env.level *= 0.90;
      }
      env.flash *= 0.90; env.surge *= 0.90;
      env.treble += (treble - env.treble) * 0.15;  // dolnopropust na výšky → klidnější, ne tak roztřesené

      const idle = 0; // jemné dýchání v klidu
      const drive = Math.max(env.bass, idle);
      const lvl   = Math.max(env.level, idle);
      const cx = W/2, cy = H*0.5;
      const scroll = window.scrollY || window.pageYOffset || 0; // paralaxa: posun pozadí dle scrollu
      const bloom = drive*0.13;                       // basy „nadechnou" celé pole
      const speedM = (playing ? 1 : 0.08) + env.surge*1.8 + env.treble*0.5;  // beat mírně zrychlí pohyb
      const linkDist = (playing ? 116 : 96) + lvl*64;

      // Keep the orange/gold hue when particles overlap instead of bleaching it.
      ctx.globalCompositeOperation = 'source-over';
      const colorGain = col.dark ? 1.18 : 1.08;

      // expandující prstence vyslané na beat
      for (let i=rings.length-1;i>=0;i--) {
        const rg = rings[i];
        rg.r += 7 + env.level*10; rg.a *= 0.93;
        if (rg.a < 0.03) { rings.splice(i,1); continue; }
        ctx.strokeStyle = `rgba(${col.a1[0]},${col.a1[1]},${col.a1[2]},${rg.a*0.22*colorGain})`;
        ctx.lineWidth = rg.w;
        ctx.beginPath(); ctx.arc(cx, cy, rg.r, 0, Math.PI*2); ctx.stroke();
      }

      // částice — každá svítí/roste podle „své" frekvence
      for (const p of particles) {
        p.x += p.vx*speedM; p.y += p.vy*speedM; p.ph += 0.018 + env.treble*0.05;
        if (p.y < -12) { p.y = H+12; p.x = Math.random()*W; }
        if (p.x < -12) p.x = W+12; else if (p.x > W+12) p.x = -12;
        const be = binEnv[p.bin] * p.react;          // 0..~1 dle spektra
        const pf = 0.02 + p.depth*0.10;              // hloubka → rychlost paralaxy
        const py = ((p.y - scroll*pf) % H + H) % H;  // posun dle scrollu, zabalený do výšky
        const dx = p.x + (p.x-cx)*bloom, dy = py + (py-cy)*bloom;
        p._x = dx; p._y = dy;
        const sizeD = 0.6 + p.depth*0.55, alphaD = 0.62 + p.depth*0.38; // blízké větší/jasnější
        const rr = Math.max(0.3, p.r*sizeD*(1 + drive*0.6 + be*2.1 + env.flash*0.6) + Math.sin(p.ph)*0.3);
        const c = p.warm < 0.5 ? col.a1 : col.a2;
        const al = Math.min(0.9, ((col.dark ? 0.055 : 0.08) + (be*0.6 + env.flash*0.22)*colorGain) * alphaD);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${al})`;
        ctx.arc(dx, dy, rr, 0, Math.PI*2); ctx.fill();
      }

      // propojení — jas roste s hlasitostí a problikne na beat
      for (let i=0;i<particles.length;i++) {
        for (let j=i+1;j<particles.length;j++) {
          const A = particles[i], B = particles[j];
          const dx = A._x-B._x, dy = A._y-B._y, d = Math.hypot(dx,dy);
          if (d < linkDist) {
            const linkGain = col.dark ? 1.3 : 1.15;
            const o = (1 - d/linkDist) * (col.dark ? 0.10 : 0.14) * (0.10 + (lvl*1.4 + env.flash*0.5)*colorGain*linkGain);
            ctx.strokeStyle = `rgba(${col.a1[0]},${col.a1[1]},${col.a1[2]},${Math.min(0.5,o)})`;
            ctx.lineWidth = 1 + Math.min(0.12, lvl*0.3);
            ctx.beginPath(); ctx.moveTo(A._x,A._y); ctx.lineTo(B._x,B._y); ctx.stroke();
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      if (running) raf = requestAnimationFrame(draw);
    }
    function start() { if (!running) { running = true; raf = requestAnimationFrame(draw); } }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

    sampleTheme(); resize();
    const ro = ('ResizeObserver' in window) ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas); else window.addEventListener('resize', resize);

    let io = null, onVis = null;
    if (reduce) { draw(); } // jediný statický snímek
    else {
      io = ('IntersectionObserver' in window) ? new IntersectionObserver(es => {
        if (es[0].isIntersecting) start(); else stop();
      }, { threshold:0.01 }) : null;
      if (io) io.observe(canvas); else start();
      onVis = () => { if (document.hidden) stop(); else start(); };
      document.addEventListener('visibilitychange', onVis);
      start();
    }
    return () => {
      stop();
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      if (io) io.disconnect();
      if (onVis) document.removeEventListener('visibilitychange', onVis);
    };
  }, [active]);
  return <canvas ref={ref} aria-hidden="true" style={{
    position:'fixed', inset:0, width:'100%', height:'100%', zIndex:-1, pointerEvents:'none',
  }} />;
}

function Nav({ lang, setLang, mode, setMode }) {
  const [scrolled, setScrolled] = __useState_nh(false);
  const [clear, setClear] = __useState_nh(false); // nad volnou 3D scénou je lišta průhledná
  const [active, setActive]     = __useState_nh('hero');

  // Skrytý vstup do administrace: 5× rychle kliknout na logo (do 1,2 s) → /admin
  const logoTaps  = __useRef_nh(0);
  const logoTimer = __useRef_nh(null);
  const onLogoTap = () => {
    logoTaps.current += 1;
    if (logoTimer.current) clearTimeout(logoTimer.current);
    logoTimer.current = setTimeout(() => { logoTaps.current = 0; }, 1200);
    if (logoTaps.current >= 5) {
      logoTaps.current = 0;
      clearTimeout(logoTimer.current);
      window.location.href = 'admin.html';
    }
  };

  __useEffect_nh(() => {
    // POZOR: pořadí musí odpovídat pořadí sekcí na stránce shora dolů (Aplikace → Hudba → Kontakt)
    const ids = ['apps', 'music', 'contact'];
    const fn = () => {
      setScrolled(window.scrollY > 50);
      const edge = window.innerWidth <= 640 ? 100 : 66;
      setClear(document.documentElement.classList.contains('sea-live') && ![...document.querySelectorAll('.sea-panel,.sea-card,footer')].some(el => {
        const r = el.getBoundingClientRect(); return r.top < edge && r.bottom > 0 && (!el.matches('.sea-card') || +getComputedStyle(el).opacity > 0.25); // karta, která se už rozplynula, se nepočítá
      }));
      const y = window.scrollY + window.innerHeight * 0.35;
      let cur = 'hero';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = id;
      }
      // Let nad ostrovy patří k aplikacím, i když je jejich katalog až pod ním.
      const isles = document.getElementById('ostrovy');
      if (cur === 'hero' && isles && isles.offsetTop <= y) cur = 'apps';
      const lighthouse = document.getElementById('majak');
      if (lighthouse && lighthouse.offsetTop <= y) cur = 'contact';
      setActive(cur);
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { fn(); ticking = false; });
    };
    // Defer the initial check to avoid forced reflow during React mount
    const handle = setTimeout(fn, 150);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(handle);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const s = {
    nav: {
      position:'fixed', top:0, left:0, right:0, zIndex:100,
      height:64, padding:'0 32px',
      display:'flex', alignItems:'center', justifyContent:'space-between',
      background: scrolled ? 'color-mix(in srgb, var(--bg) 88%, transparent)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
      transition:'all 0.3s ease',
    },
    logo: {
      fontFamily:"'Syne', sans-serif", fontWeight:800, fontSize:20,
      letterSpacing:'-0.04em',
      WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
    },
    link: { fontSize:15, fontWeight:500, color:'var(--muted)', transition:'color 0.2s', padding:'4px 0' },
    langBtn: (active) => ({
      padding:'4px 11px', borderRadius:6, fontSize:13, fontWeight:700, letterSpacing:'0.04em',
      background: active ? 'var(--brand-a1)' : 'transparent',
      color: active ? '#17110b' : 'var(--muted)',
      border:`1px solid ${active ? 'var(--brand-a1)' : 'var(--border)'}`,
      transition:'all 0.2s',
    }),
  };

  const links = [
    { href:'#apps',    lbl: tx(lang, 'nav_apps') },
    { href:'#music',   lbl: tx(lang, 'nav_music') },
    { href:'#contact', lbl: tx(lang, 'nav_contact') },
  ];

  return (
    <nav className={`site-nav${scrolled ? ' is-scrolled' : ''}${clear ? ' is-clear' : ''}`} aria-label={lang === 'cs' ? 'Hlavní navigace' : 'Main navigation'} style={s.nav}>
      <a href="#hero" className="brand-motion" style={s.logo} onClick={onLogoTap}>jenda.cool</a>
      <div className="nav-desktop" style={{ display:'flex', gap:36, alignItems:'center' }}>
        {links.map(l => {
          const on = active === l.href.slice(1);
          return (
            <a key={l.href} href={l.href} className="nav-link"
               style={{ ...s.link, color: on ? 'var(--a1)' : 'var(--muted)' }}
               onMouseEnter={e => e.currentTarget.style.color='var(--text)'}
               onMouseLeave={e => e.currentTarget.style.color = on ? 'var(--a1)' : 'var(--muted)'}>
              {l.lbl}
            </a>
          );
        })}
      </div>
      <div className="nav-settings" style={{ display:'flex', gap:6, alignItems:'center' }}>
        <button
          onClick={() => setMode(mode === 'auto' ? 'light' : mode === 'light' ? 'dark' : 'auto')}
          title={tx(lang,'mode_'+mode)}
          aria-label={`Mode: ${tx(lang,'mode_'+mode)}`}
          style={{
            width:32, height:32, borderRadius:6,
            display:'flex', alignItems:'center', justifyContent:'center',
            color:'var(--muted)', border:'1px solid var(--border)',
            transition:'all 0.2s', marginRight:4,
          }}
          onMouseEnter={e => { e.currentTarget.style.color='var(--a1)'; e.currentTarget.style.borderColor='var(--a1)'; }}
          onMouseLeave={e => { e.currentTarget.style.color='var(--muted)'; e.currentTarget.style.borderColor='var(--border)'; }}
        >
          {mode === 'light' ? <SunIco /> : mode === 'dark' ? <MoonIco /> : <AutoIco />}
        </button>
        <button style={s.langBtn(lang === 'cs')} onClick={() => setLang('cs')}>CZ</button>
        <button style={s.langBtn(lang === 'en')} onClick={() => setLang('en')}>EN</button>
      </div>
    </nav>
  );
}

// ── 3D svět stránky (uvod3d/) ────────────────────────────────────────────
// Když ho zařízení neumí, nestíhá, šetří data nebo má omezený pohyb, zůstane v úvodu
// obrázek moře s nadpisem a pod ním katalog bez letu.
const SEA_PAUSE_KEY = 'jw_sea_paused', SEA_OFF_KEY = 'jw_sea_off';
function seaPossible() {
  try {
    if (!document.querySelector('meta[name="jw-uvod3d"]')?.content || window.__jwSeaDead || sessionStorage.getItem(SEA_OFF_KEY)) return false;
    if (navigator.connection?.saveData || navigator.deviceMemory <= 2) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (/[?&]uvodtest=/.test(location.search)) return true;
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat:true });
    if (!gl) return false;
    // Bez grafické karty by scénu počítal procesor a stránka by se sekala.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const card = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card);
  } catch { return false; }
}
// Modul se stahuje až po načtení stránky a jen jednou.
function loadSea() {
  if (window.__jwSea) return window.__jwSea;
  const url = document.querySelector('meta[name="jw-uvod3d"]').content;
  window.__jwSea = new Promise(done => {
    const idle = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(done, { timeout:1500 });
    if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once:true });
  }).then(() => import(url));
  return window.__jwSea;
}

// Zastávky letu: aplikace, co na jejím ostrově vyzkoušet a v jakém pořadí se míjejí.
const SEA_ISLES = [
  ['zivy-sesit', 'Klepni na sešit a pusť kuličku.', 'Tap the notebook to release the ball.'],
  ['shadowling', 'Klepni a přepni den a noc.', 'Tap to switch between day and night.'],
  ['bomberman', 'Klepni na bombu.', 'Tap the bomb.'],
  ['skoda-racer', 'Klepni na trať a motokáry dostanou turbo.', 'Tap the track to give the karts a boost.'],
  ['engitab', 'Klepni a roztoč ozubená kola.', 'Tap to spin up the gears.'],
  ['vandrak', 'Klepni a přilož do ohně.', 'Tap to feed the campfire.'],
  ['georeminder', 'Klepni na špendlík a přijde upozornění.', 'Tap the pin to get a reminder.'],
  ['rovnice-standardniho-modelu', 'Klepni a vystřel kuličku na vrchol.', 'Tap to launch the ball to the top.'],
  ['ostrov-v-oblacich', 'Klepni a věže vypálí salvu.', 'Tap and the towers will fire.'],
  ['rt-asistent', 'Klepni a spusť snímkování svaru.', 'Tap to X-ray the weld.'],
  ['nekourim', 'Klepni a strom se zhluboka nadechne.', 'Tap and the tree takes a deep breath.'],
  ['ballista', 'Klepni a balista vystřelí na terč.', 'Tap to fire at the target.'],
  ['paperlings', 'Klepni a postavičky vyskočí.', 'Tap to make the characters jump.'],
  ['rocker', 'Klepni a kytara zahraje.', 'Tap to strike a chord.'],
];
const seaIsles = () => {
  const apps = (window.APPS_DATA || []).filter(isLiveApp);
  // Strana karty patří k ostrovu (viz side v let.js), i když jiná aplikace z katalogu zmizí.
  return SEA_ISLES.map(([slug, cs, en], i) => ({ slug, cs, en, right:i % 2 === 0, app:apps.find(a => appKey(a) === slug) })).filter(s => s.app);
};

function SeaWorld({ lang, hold, onFail }) {
  const cs = lang === 'cs';
  const stage = __useRef_nh(null), sea = __useRef_nh(null);
  const [live, setLive] = __useState_nh(false);
  const [stop, setStop] = __useState_nh('uvod');
  const [paused, setPaused] = __useState_nh(() => { try { return localStorage.getItem(SEA_PAUSE_KEY) === '1'; } catch { return false; } });

  __useEffect_nh(() => {
    const el = stage.current; let gone = false;
    const live = on => { document.documentElement.classList.toggle('sea-live', on); setLive(on); };
    const failed = why => {
      if (gone) return;
      live(false); window.__jwSeaDead = true;
      if (why === 'pomalé') { try { sessionStorage.setItem(SEA_OFF_KEY, '1'); } catch {} }
      onFail();
    };
    loadSea().then(m => gone ? null : m.mount(el, {
      albums:publishedAlbums().slice(0, 2).map(a => albumArt(a)), paused,
      hero:document.getElementById('hero'), labels:[...document.querySelectorAll('.sea-boat')],
      onBoat:i => document.querySelectorAll('.sea-boat')[i]?.click(), onStop:id => { if (!gone) setStop(id); },
      onLive:() => { if (!gone) live(true); }, onFail:failed,
    })).then(api => { sea.current = api; if (gone) api?.detach(el); else if (api?.dead) failed(); }).catch(e => { console.warn('[3D]', e); failed(); });
    return () => { gone = true; sea.current?.detach(el); };
  }, []);
  __useEffect_nh(() => { sea.current?.hold(!!hold); }, [hold, live]);

  const togglePause = () => {
    const next = !paused; setPaused(next); sea.current?.pause(next);
    try { localStorage.setItem(SEA_PAUSE_KEY, next ? '1' : '0'); } catch {}
  };
  const label = paused ? (cs ? 'Spustit pohyb scény' : 'Resume the scene') : (cs ? 'Zastavit pohyb scény' : 'Pause the scene');
  const dots = [['uvod', cs ? 'Úvod' : 'Intro', '#hero'], ['hudba', tx(lang, 'nav_music'), '#hudba'],
    ...seaIsles().map(s => [s.slug, s.app.name, '#ostrov-' + s.slug]),
    ['vse', cs ? 'Všechny aplikace' : 'All apps', '#apps'], ['kontakt', tx(lang, 'nav_contact'), '#majak']];
  return (
    <React.Fragment>
      <div className="sea-stage is-world" ref={stage} aria-hidden="true" />
      {live && <div className="sea-tools">
        <nav className="sea-dots" aria-label={cs ? 'Zastávky letu' : 'Flight stops'}>
          {dots.map(([id, name, href]) => <a key={id} href={href} aria-label={name} data-name={name} aria-current={stop === id ? 'true' : undefined} />)}
        </nav>
        <button type="button" className="sea-pause" aria-pressed={paused} onClick={togglePause} aria-label={label} title={label}>
          {paused ? <PlayIco /> : <PauseIco />}
        </button>
      </div>}
    </React.Fragment>
  );
}

// Popisek a ikona tlačítka lodi podle toho, jestli její album právě hraje.
const boatLabel = (lang, album, on) => `${on ? playerLabel(lang, 'pause') : tx(lang, 'music_play_album')}: ${album.title}`;

function Hero({ lang, sea, onPlay, onBoat, boatPlaying }) {
  const cs = lang === 'cs';
  const albums = publishedAlbums().slice(0, 2);
  const playFeatured = () => {
    const tracks = (window.TRACKS_DATA || []).filter(isPlayableTrack);
    const featured = tracks[0];
    if (featured && onPlay) onPlay(featured, tracks);
    scrollToSection(sea ? 'hudba' : 'tracks'); // ve 3D k lodím, celý seznam skladeb je až dole
  };
  return (
    <section id="hero" className="sea-hero" data-sea data-stop="uvod">
      {!sea && <div className="sea-stage" aria-hidden="true" />}
      <h1 className="sea-name">Jenda</h1>
      {sea && albums.map(album => (
        <button key={album.id} type="button" className="sea-boat"
          aria-label={boatLabel(lang, album, boatPlaying === album.id)} onClick={() => onBoat(album)}>
          {boatPlaying === album.id ? <PauseIco /> : <PlayIco />}{album.title}
        </button>
      ))}
      <div className="sea-copy">
        <p className="sea-tag">{tx(lang, 'hero_tag')}</p>
        <p className="sea-desc">{tx(lang, 'hero_desc')}</p>
        <div className="sea-actions">
          <Btn primary onClick={playFeatured}>{tx(lang, 'cta_music')}</Btn>
          <Btn href={sea && seaIsles().length ? '#ostrovy' : '#apps'} outline>{tx(lang, 'cta_apps')}</Btn>
        </div>
        <div className="sea-stats">
          {[
            (() => {
              const count = (window.APPS_DATA || []).filter(isLiveApp).length;
              const lbl = cs
                ? (count >= 1 && count <= 4 ? 'aplikace' : 'aplikací')
                : (count === 1 ? 'app' : 'apps');
              return { num: count, lbl, href: '#apps' };
            })(),
            { num:(window.TRACKS_DATA||[]).filter(isPlayableTrack).length, lbl: tx(lang,'stat_tracks'), href:'#tracks' },
            { num:publishedAlbums().length, lbl: cs ? (publishedAlbums().length === 1 ? 'album' : publishedAlbums().length >= 2 && publishedAlbums().length <= 4 ? 'alba' : 'alb') : tx(lang,'stat_albums'), href:'#music' },
          ].map(({ num, lbl, href }) => {
            const [r, v] = useCountUp(num);
            return <a key={href} ref={r} href={href}><strong>{Math.round(v)}</strong> {lbl}</a>;
          })}
        </div>
      </div>
    </section>
  );
}

// Karta u lodí: první pohled na hudbu. Alba a skladby jsou až dole pod katalogem aplikací.
function SeaMusic({ lang, onBoat, boatPlaying }) {
  const cs = lang === 'cs';
  return (
    <section id="hudba" className="sea-isle" data-sea data-stop="hudba" aria-labelledby="sea-music-title">
      <div className="sea-card">
        <h2 id="sea-music-title">{cs ? 'Hudba na vlnách' : 'Music on the waves'}</h2>
        <p>{cs ? 'Každá loď veze jedno album. Pusť si ho a moře se rozhýbe s hudbou.' : 'Each boat carries an album. Play one and the sea will move with the music.'}</p>
        <div className="sea-links">
          {publishedAlbums().slice(0, 2).map(album => (
            <button key={album.id} type="button" className="sea-btn" aria-label={boatLabel(lang, album, boatPlaying === album.id)}
              onClick={() => onBoat(album)}>{boatPlaying === album.id ? <PauseIco /> : <PlayIco />}{album.title}</button>
          ))}
          <a href="#music">{cs ? 'Všechny skladby' : 'All tracks'}</a>
        </div>
      </div>
    </section>
  );
}

// Let nad ostrovy: každý patří jedné aplikaci a otevírá její podrobnosti.
function SeaFlight({ lang, onOpen }) {
  const cs = lang === 'cs', isles = seaIsles();
  if (!isles.length) return null;
  return (
    <div id="ostrovy">
      {isles.map(({ slug, app, right, cs:hintCs, en:hintEn }) => (
        <section key={slug} id={'ostrov-' + slug} className={`sea-isle${right ? ' is-right' : ''}`} data-sea data-stop={slug} aria-labelledby={'sea-' + slug} style={{ '--app':app.color || 'var(--a1)' }}>
          <div className="sea-card">
            <div className="sea-app">
              {app.icon_url ? <img src={webImage(app.icon_url)} alt="" width="56" height="56" loading="lazy" />
                : <b className="app-letter" aria-hidden="true">{app.name[0]}</b>}
              <div><h2 id={'sea-' + slug}>{app.name}</h2><span>{platformLabel(app, lang)}</span></div>
            </div>
            <p className="sea-intro">{appCopy(app, lang).intro}</p>
            <p className="sea-hint">{cs ? hintCs : hintEn}</p>
            <div className="sea-links">
              <a className="sea-btn" href={'#app=' + slug} onClick={e => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault(); onOpen(app, e.currentTarget);
              }}>{cs ? 'Prohlédnout aplikaci' : 'Explore the app'}</a>
              <a href="#apps">{cs ? 'Přeskočit na katalog' : 'Skip to the catalog'}</a>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

Object.assign(window, { Nav, Hero, BackgroundFX, SeaWorld, SeaMusic, SeaFlight, seaPossible });

// ==========================================
// FILE: apps-music.jsx
// ==========================================
// apps-music.jsx — Apps + Music sections
const { useState: __useS, useEffect: __useE, useLayoutEffect: __useL, useMemo: __useM, useCallback: __useC, useRef: __useR } = React;

const APP_VISUALS = {
  shadowling: { src:'/screenshots/shadowling-0.8/zahrada.jpg', kind:'landscape', cs:'Přepni den a noc a najdi cestu.', en:'Switch day and night to find the way.' },
  'zivy-sesit': { src:'/screenshots/zivy-sesit-0.26/stroj.jpg', kind:'landscape', cs:'Nakresli to a pusť to.', en:'Draw it and set it going.' },
  'rovnice-standardniho-modelu': { src:'/screenshots/rovnice-web.2/higgs.jpg', kind:'desktop', cs:'Celý vesmír v jedné rovnici.', en:'The whole universe in one equation.' },
  paperlings: { src:'/paperlings/game.png', kind:'landscape', cs:'Proveď papírové postavičky domů.', en:'Guide the paper characters home.' },
  'ostrov-v-oblacich': { src:'/screenshots/tower-defense-web.3/ostrov.jpg', kind:'desktop', cs:'Postav věže a ubraň létající ostrov.', en:'Build towers and defend the flying island.' },
  'lost-signal': { src:'/screenshots/lost-signal-web.1/mission-01.png', kind:'desktop', cs:'Tři hrdinové uvnitř rozbitého ovladače.', en:'Three heroes inside a broken remote.' },
  rocker: { src:'/screenshots/rocker/metronome-desktop-v1.jpg', kind:'desktop', cs:'Metronom pro tvoje cvičení.', en:'A metronome for your practice.' },
  bomberman: { src:'/screenshots/bomberman-2.1.1/battle.png', kind:'desktop', cs:'Bomby, bludiště a společná hra v LAN.', en:'Bombs, mazes and LAN multiplayer.' },
  georeminder: { src:'/screenshots/showcase/georeminder-dark-v1.png', kind:'phone', cs:'Připomínka na správném místě.', en:'A reminder in the right place.' },
  engitab: { src:'/screenshots/showcase/engitab-dark-v1.png', kind:'phone', cs:'Celá dílna v kapse.', en:'Your workshop, in your pocket.' },
  nekourim: { src:'/screenshots/showcase/nekourim-dark-v1.png', kind:'phone', cs:'Každý den bez cigarety se počítá.', en:'Every smoke-free day counts.' },
  ballista: { src:'/screenshots/showcase/ballista-dark-v1.png', kind:'phone', cs:'Nástroje pro sportovní střelbu.', en:'Tools for sport shooting.' },
  vandrak: { src:'/screenshots/showcase/vandrak-dark-v1.png', kind:'phone', cs:'Výbava na každou výpravu.', en:'Tools for every outdoor trip.' },
  'rt-asistent': { src:'/screenshots/showcase/rt-asistent-v1.jpg', kind:'desktop', cs:'Radiografické výpočty přehledně.', en:'Radiography calculations, clearly.' },
};

const APPS_PREVIEW_COUNT = 6;

// Captions follow the image URL, including when a catalog changes its order.
const APP_SCREENSHOT_CAPTIONS = {
  '/screenshots/shadowling-0.8/titul.jpg': { cs:'Titulní obrazovka: Shadowling, kamarádi a věž za zahradou.', en:'The title screen: Shadowling, his friends and the tower behind the garden.' },
  '/screenshots/shadowling-0.8/zahrada.jpg': { cs:'Noc ve Ztracených zahradách: fialové stíny jsou teď pevné a dá se po nich přejít.', en:'Night in the Lost Gardens: the purple shadows are solid now and you can cross them.' },
  '/screenshots/shadowling-0.8/jeskyne.jpg': { cs:'Jeskyně ve dne. Lucerník hlídá cestu, ve tmě usne.', en:'The caves by day. The lantern creature guards the way and falls asleep in the dark.' },
  '/screenshots/shadowling-0.8/reka.jpg': { cs:'Řeky: loďka z listí, háčky a lampy u zátoky.', en:'The rivers: a boat made of leaves, hooks and lamps by the bay.' },
  '/screenshots/shadowling-0.8/vez.jpg': { cs:'Věž v horách, Jádro úsvitu a sluneční sova.', en:'The tower in the mountains, the Dawn Core and the sun owl.' },
  '/screenshots/shadowling-0.8/kamaradi.jpg': { cs:'Album s dvaceti zachráněnými kamarády.', en:'The album of twenty rescued friends.' },
  '/screenshots/zivy-sesit-0.26/mapa.jpg': { cs:'Mapa se všemi devíti třídami a volným kreslením.', en:'The map with all nine grades and free drawing.' },
  '/screenshots/zivy-sesit-0.26/stroj.jpg': { cs:'Kladivo strčí do kuličky, ta sepne vypínač a žárovka se rozsvítí.', en:'A hammer hits the ball, the ball closes the switch and the bulb lights up.' },
  '/screenshots/zivy-sesit-0.26/vitr.jpg': { cs:'Ventilátor roztočí větrník a ten rozsvítí žárovku.', en:'A fan spins the windmill and the windmill lights the bulb.' },
  '/screenshots/zivy-sesit-0.26/cerpadlo.jpg': { cs:'Světlo na solárním článku pohání čerpadlo.', en:'Light on a solar cell powers the pump.' },
  '/screenshots/zivy-sesit-0.26/led.jpg': { cs:'Led nad svíčkou taje a mění se ve vodu.', en:'Ice above a candle melts into water.' },
  '/screenshots/zivy-sesit-0.26/cesta.jpg': { cs:'Prkna přibitá hřebíky dovedou kuličku přes hvězdy do koše.', en:'Planks held by nails lead the ball past the stars into the basket.' },
  '/screenshots/zivy-sesit-0.26/prvky.jpg': { cs:'Editor úloh: 46 prvků, ze kterých jde poskládat vlastní pokus.', en:'The task editor: 46 elements to build your own experiment from.' },
  '/screenshots/rovnice-web.1/higgs.jpg': { cs:'Kulička sjíždí do údolí Higgsova pole a částice dole ztěžknou.', en:'A ball rolls into the valley of the Higgs field and the particles below gain mass.' },
  '/screenshots/rovnice-web.1/vlny.jpg': { cs:'Částice jako vlna v poli, hmotnost nastavíš posuvníkem.', en:'A particle as a wave in a field, with a slider for its mass.' },
  '/screenshots/rovnice-web.2/higgs.jpg': { cs:'Higgsovo pole ve 3D: v údolí mají částice hmotnost a letí různě rychle.', en:'The Higgs field in 3D: in the valley, particles have mass and move at different speeds.' },
  '/screenshots/rovnice-web.2/vlny.jpg': { cs:'Závod fotonu s hmotnou částicí, spočítaný přímo z rovnice pole.', en:'A photon races a massive particle, computed directly from the field equation.' },
  '/screenshots/rovnice-web.2/telefon.jpg': { cs:'Na telefonu: trubice mezi kvarky praskla a vznikl neutron a pion.', en:'On a phone: the tube between quarks snapped into a neutron and a pion.' },
  '/screenshots/rovnice-web.3/objev.jpg': { cs:'Pokus: hrbolek u 125 GeV v grafu z vlastních srážek je Higgsův boson.', en:'An experiment: the bump at 125 GeV in your own collision data is the Higgs boson.' },
  '/screenshots/rovnice-web.3/rozbor.jpg': { cs:'Kousek rovnice rozebraný po jednotlivých symbolech.', en:'A piece of the equation taken apart symbol by symbol.' },
  '/screenshots/rovnice-web.1/rovnice.jpg': { cs:'Celá rovnice po kouscích, na každý jde klepnout.', en:'The whole equation in pieces you can tap.' },
  '/screenshots/rovnice-web.1/telefon.jpg': { cs:'Na telefonu: kvark z protonu samotný nevytáhneš.', en:'On a phone: a quark never comes out of the proton alone.' },
  '/paperlings/game.png': { cs:'Origami postavičky v první misi Paperlings.', en:'Origami characters in the first Paperlings mission.' },
  '/screenshots/lost-signal-web.1/mission-01.png': { cs:'Bram, Rhea a K-9 v první misi webové hry.', en:'Bram, Rhea and K-9 in the first mission of the browser game.' },
  '/screenshots/tower-defense-web.1/ostrov.jpg': { cs:'Létající ostrov se čtyřmi biomy, řekou a vodopádem.', en:'The floating island with four biomes, a river and a waterfall.' },
  '/screenshots/tower-defense-web.1/stavba.jpg': { cs:'Věž vyrůstá ze země i s prachem a měkkým stínem.', en:'A tower growing out of the ground with dust and a soft shadow.' },
  '/screenshots/tower-defense-web.1/telefon.jpg': { cs:'Telefon na šířku: označené pole a potvrzení stavby.', en:'Phone in landscape: the chosen cell and the build confirmation.' },
  '/screenshots/tower-defense-web.2/ostrov.jpg': { cs:'Velká mapa se dvěma branami, mosty přes řeku a minimapou vlevo nahoře.', en:'A large map with two gates, bridges over the river and a minimap at the top left.' },
  '/screenshots/tower-defense-web.2/kopce.jpg': { cs:'Kopce a vrcholy při stavbě: věž na nich dosáhne dál.', en:'Hills and summits while building: a tower on them reaches farther.' },
  '/screenshots/tower-defense-web.2/stanice.jpg': { cs:'Prostředí Vesmírná stanice na mapě Rozcestí.', en:'The Space Station environment on the Fork map.' },
  '/screenshots/tower-defense-web.2/telefon.jpg': { cs:'Telefon na šířku s minimapou a tlačítky na dosah palců.', en:'Phone in landscape with the minimap and thumb-reach buttons.' },
  '/screenshots/tower-defense-web.3/ostrov.jpg': { cs:'Velká mapa se dvěma branami, mosty přes řeku a minimapou vlevo nahoře.', en:'A large map with two gates, bridges over the river and a minimap at the top left.' },
  '/screenshots/tower-defense-web.3/shora.jpg': { cs:'Pohled shora s trvalou mřížkou polí (klávesa V a G).', en:'The top-down view with the build grid always on (keys V and G).' },
  '/screenshots/tower-defense-web.3/mrizka.jpg': { cs:'Výraznější mřížka: zlatá pole kopců a náhled věže s dosahem.', en:'A clearer grid: golden hill cells and a tower preview with its range.' },
  '/screenshots/tower-defense-web.3/stanice.jpg': { cs:'Pohled shora ve Vesmírné stanici na mapě Tři brány.', en:'The top-down view in the Space Station on the Three Gates map.' },
  '/screenshots/tower-defense-web.3/telefon.jpg': { cs:'Telefon na šířku: pohled shora a mřížka přímo v horní liště.', en:'Phone in landscape: top-down view and grid right in the top bar.' },
};

function AppReleaseStage({ app, lang }) {
  return app.release_stage === 'alpha' ? <span className="app-release-stage">{lang === 'cs' ? 'Alfa verze' : 'Alpha version'}</span> : null;
}

// Formátovače se vytvoří jednou. Vyrábět je znovu pro každou aplikaci brzdilo překreslení katalogu.
const countFormat = { cs:new Intl.NumberFormat('cs-CZ'), en:new Intl.NumberFormat('en-US') }, countDate = { cs:new Intl.DateTimeFormat('cs-CZ'), en:new Intl.DateTimeFormat('en-GB') };
function AppDownloadCount({ app, lang }) {
  const [count, setCount] = __useS(app.download_count ?? null);
  __useE(() => { setCount(app.download_count ?? null); }, [app.id, app.download_count]);
  __useE(() => {
    const update = e => { if (e.detail.id === app.id) setCount(e.detail.count); };
    window.addEventListener('jw-download-count-updated', update);
    return () => window.removeEventListener('jw-download-count-updated', update);
  }, [app.id]);
  if (!appHasDownloads(app)) return null;
  const label = lang === 'cs' ? 'Zahájená stažení' : 'Downloads started';
  const number = Number.isSafeInteger(count) && count >= 0 ? countFormat[lang === 'cs' ? 'cs' : 'en'].format(count) : '—';
  const date = app.download_count_started_at ? countDate[lang === 'cs' ? 'cs' : 'en'].format(new Date(app.download_count_started_at)) : null;
  const explanation = lang === 'cs' ? 'Počet zahájení stažení souborů, ne dokončených stažení ani instalací.' : 'File download starts, not completed downloads or installations.';
  return <div className="app-download-count" title={explanation + (date ? (lang === 'cs' ? ' Měříme od ' : ' Counted since ') + date : '')}>
    <DlIco /><span>{label}: <strong>{number}</strong></span>
  </div>;
}

function AppDownloads({ app, lang }) {
  const busy = __useR(false);
  const [progress, setProgress] = __useS(null);
  const [error, setError] = __useS(false);
  const downloads = appDownloads(app);
  const primary = downloads.filter(d => d.primary);
  const extra = downloads.filter(d => !d.primary);
  const startChunked = async d => {
    if (busy.current) return;
    busy.current = true;
    setError(false); setProgress(0);
    void apiRecordDownload(app, d.url);
    try { await downloadChunkedFile(d.url, d.bytes, setProgress); }
    catch { setError(true); }
    finally { busy.current = false; setProgress(null); }
  };
  const downloadControl = (d, main) => {
    const chunked = !!downloadParts(d.url);
    const Tag = chunked ? 'button' : 'a';
    const props = chunked
      ? { type:'button', disabled:progress !== null, onClick:() => startChunked(d) }
      : { href:d.url, download:true, onClick:() => { void apiRecordDownload(app, d.url); } };
    return <Tag key={d.url} {...props} className={main ? 'app-download-button' : undefined}>
      {main ? <><span><DlIco />{lang === 'cs' ? d.label_cs : d.label_en}</span>
        <small>{lang === 'cs' ? d.note_cs : d.note_en}</small></>
        : (lang === 'cs' ? d.label_cs : d.label_en)}
    </Tag>;
  };
  if (!primary.length) return null;
  return <div className="app-downloads">
    {primary[0].version && <div className="app-download-version">{lang === 'cs' ? 'Verze ' : 'Version '}{primary[0].version}</div>}
    <div className="app-download-primary">
      {primary.map(d => downloadControl(d, true))}
    </div>
    {extra.length > 0 && <div className="app-download-extra">
      <span>{lang === 'cs' ? 'Další balíčky:' : 'Other packages:'}</span>
      {extra.map(d => downloadControl(d, false))}
    </div>}
    <div role="status" aria-live="polite">
      {progress !== null && (lang === 'cs' ? `Stahuji… ${progress} %` : `Downloading… ${progress}%`)}
      {error && (lang === 'cs' ? 'Stažení se nepodařilo. Zkus to prosím znovu.' : 'Download failed. Please try again.')}
    </div>
  </div>;
}

function AppCard({ app, lang, mode = 'live', onOpen }) {
  const visual = mode === 'live' ? (APP_VISUALS[appKey(app)] || {
    src: app.screenshots?.[0] || app.icon_url,
    kind: app.screenshots?.[0] ? 'phone' : 'icon',
    cs: app.name, en: app.name,
  }) : null;
  return (
    <article className={`app-card app-sheen ${visual ? 'app-showcase' : 'app-study'}`}
       style={{ '--app-accent': app.color }} onPointerMove={moveSurfaceLight}>
    <a href={'#app=' + slugify(app.name)} className="app-card-overview"
       onClick={e => {
         if (!onOpen || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
         e.preventDefault();
         onOpen(app, e.currentTarget.closest('.app-card'));
       }}>
      {visual && <div className={`app-stage app-stage-${visual.kind}`}>
        <span className="app-stage-caption">{lang === 'cs' ? visual.cs : visual.en}</span>
        {visual.src ? <img src={webImage(visual.src)} alt={visual.kind === 'icon' ? '' : (lang === 'cs' ? `Ukázka aplikace ${app.name}` : `${app.name} screenshot`)}
          loading="lazy" decoding="async" width={visual.kind === 'icon' ? 192 : visual.kind === 'phone' ? 1080 : 1920} height={visual.kind === 'phone' ? 1920 : visual.kind === 'icon' ? 192 : 1080} />
          : <span className="app-stage-letter" aria-hidden="true">{app.name[0]}</span>}
      </div>}
      <div className="app-card-body">
        <div className="app-card-heading">
          {app.icon_url ? <img className="app-icon" src={webImage(app.icon_url)} alt="" width="40" height="40" loading="lazy" />
            : <span className="app-icon app-letter" aria-hidden="true">{app.name[0]}</span>}
          <div><h3>{app.name}</h3><span className="app-platform">{platformLabel(app, lang)}</span> <AppReleaseStage app={app} lang={lang} /></div>
        </div>
        <p>{appCopy(app, lang).intro}</p>
        <AppDownloadCount app={app} lang={lang} />
        <div className="app-card-action"><span>{lang === 'cs' ? 'Prohlédnout aplikaci' : 'Explore the app'}</span><span aria-hidden="true">↗</span></div>
      </div>
    </a>
    </article>
  );
}

function AppGrid({ items, mode = 'live', lang, onOpen }) {
  const gridRef = __useR(null);
  const previous = __useR(null);
  const order = items.map(app => app.id).join(',');

  __useL(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const nodes = [...grid.children];
    const positions = new Map(nodes.map(node => [node.dataset.appKey, {
      x: node.offsetLeft, y: node.offsetTop,
    }]));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations = [];
    if (previous.current && !motion.matches) {
      nodes.forEach((node, index) => {
        if (!node.animate) return;
        const before = previous.current.get(node.dataset.appKey);
        const after = positions.get(node.dataset.appKey);
        const dx = before ? before.x - after.x : 0;
        const dy = before ? before.y - after.y : 0;
        if (before && !dx && !dy) return;
        // Nearby cards travel to their new slot; distant ones enter gently.
        const nearby = before && Math.hypot(dx, dy) < 650;
        animations.push(node.animate([
          { transform: nearby ? `translate(${dx}px, ${dy}px)` : 'translateY(18px) scale(.985)', opacity: nearby ? 1 : 0 },
          { transform: 'none', opacity: 1 },
        ], { duration: 360, delay: nearby ? 0 : Math.min(index * 25, 100), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
      });
    }
    previous.current = positions;
    const cancelMotion = () => { if (motion.matches) animations.forEach(a => a.cancel()); };
    motion.addEventListener?.('change', cancelMotion);
    // Update stored geometry after responsive layout changes, without animating resize.
    const resize = new ResizeObserver(() => {
      previous.current = new Map(nodes.map(node => [node.dataset.appKey, { x:node.offsetLeft, y:node.offsetTop }]));
    });
    resize.observe(grid);
    return () => {
      animations.forEach(a => a.cancel());
      motion.removeEventListener?.('change', cancelMotion);
      resize.disconnect();
    };
  }, [order, mode]);

  return <div ref={gridRef} className="apps-grid">
    {items.map(app => <div className="app-slot" data-app-key={app.id} key={app.id}>
      <AppCard app={app} lang={lang} mode={mode} onOpen={onOpen} />
    </div>)}
  </div>;
}

function AppsSection({ lang, onOpen }) {
  const [filter, setFilter] = __useS('all');
  const [query, setQuery] = __useS('');
  const [showStudies, setShowStudies] = __useS(false);
  const [showAll, setShowAll] = __useS(false);
  const [ref, vis] = useInView();
  const apps = window.APPS_DATA || [];
  const live = apps.filter(isLiveApp);
  const studies = apps.filter(a => !isLiveApp(a));
  const q = query.trim().toLocaleLowerCase();
  const matches = a => (!q || [a.name, a.cs, a.en, a.platform, platformLabel(a, lang)].some(t => String(t || '').toLocaleLowerCase().includes(q)))
    && appMatchesFilter(a, filter);
  const matchingLive = live.filter(matches);
  const matchingStudies = studies.filter(matches);
  const featured = featuredAppSlugs.map(slug => matchingLive.find(a => appKey(a) === slug)).filter(Boolean);
  const otherLive = matchingLive.filter(a => !featured.includes(a));
  const isLast = a => lastAppSlugs.includes(appKey(a));
  const orderedLive = [...featured, ...otherLive.filter(a => !isLast(a)), ...otherLive.filter(isLast)];
  // The full catalog starts short; a filter or a search always shows every match.
  const canCollapse = filter === 'all' && !q && orderedLive.length > APPS_PREVIEW_COUNT;
  const visibleLive = canCollapse && !showAll ? orderedLive.slice(0, APPS_PREVIEW_COUNT) : orderedLive;
  const toggleAll = () => {
    if (showAll) scrollToSection('apps');
    setShowAll(!showAll);
  };
  const pills = [
    { key: 'all', label: lang === 'cs' ? 'Vše' : 'All', count: live.length },
    ...[['games', 'Hry', 'Games'], ['learning', 'Učení', 'Learning'], ['tools', 'Nástroje', 'Tools'], ['browser', 'Hned v prohlížeči', 'In your browser']]
      .map(([key, cs, en]) => ({ key, label: lang === 'cs' ? cs : en, count: live.filter(a => appMatchesFilter(a, key)).length })),
  ];
  const cards = (items, mode = 'live') => <AppGrid items={items} mode={mode} lang={lang} onOpen={onOpen} />;

  return (
    <section id="apps" className="studio-section">
      <div ref={ref} className={`sea-panel fade-up${vis?' in-view':''}`} style={{ maxWidth:1200, margin:'0 auto' }}>
        <SectionLabel color="a1" num="01">{tx(lang,'apps_title')}</SectionLabel>
        <p style={{ color:'var(--muted)', fontSize:16, marginBottom:28 }}>
          {lang === 'cs' ? `${live.length} aplikací k vyzkoušení · Android, Windows, macOS a web` : `${live.length} apps to try · Android, Windows, macOS and web`}
        </p>
        <div className="apps-tools">
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {pills.map(p => (
              <button key={p.key} className="catalog-pill" aria-pressed={filter === p.key}
                onClick={() => setFilter(p.key)}>
                {p.label} <span style={{ opacity:0.7 }}>{p.count}</span>
              </button>
            ))}
          </div>
          <input id="apps-search-input" name="search" type="search" autoComplete="off"
            value={query} onChange={e => { setQuery(e.target.value); if (e.target.value.trim()) setShowStudies(true); }}
            placeholder={tx(lang,'apps_search')} aria-label={tx(lang,'apps_search')}
            className="catalog-search" />
        </div>

        {orderedLive.length > 0 ? cards(visibleLive) : (
          <p role="status" className="catalog-empty">
            {lang === 'cs' ? 'Tomuto hledání neodpovídá žádná dostupná aplikace.' : 'No available apps match your search.'}
          </p>
        )}

        {canCollapse && <button className="catalog-more" aria-expanded={showAll} onClick={toggleAll}>
          {showAll ? (lang === 'cs' ? 'Zobrazit méně' : 'Show fewer')
            : (lang === 'cs' ? `Zobrazit všechny aplikace (${orderedLive.length})` : `Show all apps (${orderedLive.length})`)}
        </button>}

        {matchingStudies.length > 0 && (
          <div className="catalog-disclosure">
            <button className="studies-toggle" aria-expanded={showStudies} aria-controls="app-studies"
              onClick={() => setShowStudies(v => !v)}>
              {lang === 'cs' ? 'Studie a koncepty' : 'Studies and concepts'} ({matchingStudies.length})
              <span aria-hidden="true">{showStudies ? ' −' : ' +'}</span>
            </button>
            <div id="app-studies" hidden={!showStudies}>
                <p style={{ color:'var(--muted)', margin:'0 0 20px', lineHeight:1.6 }}>
                  {lang === 'cs' ? 'Návrhy a případové studie. Tyto projekty zde zatím nejsou ke spuštění ani ke stažení.'
                    : 'Designs and case studies. These projects are not currently available to launch or download here.'}
                </p>
                {cards(matchingStudies, 'study')}
              </div>
          </div>
        )}
      </div>
    </section>
  );
}

function AppDetailModal({ app, lang, onClose, onShare }) {
  const isPWA = app.platform === 'PWA';
  const isWebGame = app.platform === 'Web' && typeof app.link === 'string' && app.link.startsWith('/') && app.link.endsWith('/');
  const hasDownloadChoices = appDownloads(app).some(d => d.primary);
  const copy = appCopy(app, lang);
  const screenshots = [...(app.screenshots || [])];
  const visual = APP_VISUALS[appKey(app)];
  if (!screenshots.length && visual) screenshots.push(visual.src);
  const screenshotCaptions = screenshots.map(src => APP_SCREENSHOT_CAPTIONS[src]?.[lang] || '');
  const caseStudyUrl = window.CASE_STUDIES?.[app.id] || app.case_study_url;
  const isDownload = isDownloadLink(app.link);
  
  const [liked, setLiked] = __useS(() => window.isItemLiked(window.LIKES_APPS_KEY, app.id));
  const [likeCount, setLikeCount] = __useS(app.likes || 0);
  const [downloading, setDownloading] = __useS(false);
  const [galleryIndex, setGalleryIndex] = __useS(null);
  const closeGallery = __useC(() => setGalleryIndex(null), []);
  const dialogRef = __useR(null);
  // The shared transition replaces entrance animations for this entire mount.
  const [sharedEntry] = __useS(() => document.documentElement.classList.contains('app-detail-transition'));

  const handleLike = (e) => {
    e.stopPropagation();
    const nextLiked = window.toggleLikedItem(window.LIKES_APPS_KEY, app.id);
    setLiked(nextLiked);
    setLikeCount(prev => Math.max(0, prev + (nextLiked ? 1 : -1)));
    window.apiToggleLike('app', app.id, nextLiked);
    const globalApp = (window.APPS_DATA || []).find(a => a.id === app.id);
    if (globalApp) {
      globalApp.likes = Math.max(0, (globalApp.likes || 0) + (nextLiked ? 1 : -1));
    }
  };

  __useE(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.focus({ preventScroll:true });
    const handleEsc = (e) => {
      if (e.defaultPrevented || document.querySelector('[data-gallery-dialog]')) return;
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab') return;
      const controls = [...(dialogRef.current?.querySelectorAll('button, a[href], summary, [tabindex="0"]') || [])]
        .filter(el => !el.disabled && el.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (!first) { e.preventDefault(); return; }
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => { window.removeEventListener('keydown', handleEsc); if (previousFocus?.isConnected) previousFocus.focus({ preventScroll:true }); };
  }, [onClose]);

  __useE(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleLaunch = async (e) => {
    e.stopPropagation();
    if (isDownload) {
      if (downloading) return;
      let urls = [];
      if (app.link.startsWith('[') && app.link.endsWith(']')) {
        try {
          urls = JSON.parse(app.link);
        } catch (err) {
          urls = [app.link];
        }
      } else {
        urls = [app.link];
      }

      void apiRecordDownload(app, app.link);
      if (urls.length > 1) {
        setDownloading(true);
        try {
          const blobs = [];
          for (const url of urls) {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Chyba při stahování části: ${res.statusText}`);
            blobs.push(await res.blob());
          }
          const combinedBlob = new Blob(blobs, { type: 'application/octet-stream' });
          const blobUrl = URL.createObjectURL(combinedBlob);
          const a = document.createElement('a');
          a.href = blobUrl;
          let originalName = urls[0].split('/').pop();
          originalName = originalName.replace(/^\d+_/g, '');
          originalName = originalName.replace(/\.part\d+/g, '');
          
          a.download = originalName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
        } catch (err) {
          alert('Stažení aplikace selhalo: ' + err.message);
        } finally {
          setDownloading(false);
        }
      } else {
        const a = document.createElement('a');
        a.href = urls[0];
        a.download = '';
        a.target = '_blank';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } else {
      window.open(isWebGame && lang === 'en' ? app.link + '?lang=en' : app.link, '_blank', 'noopener');
    }
  };

  return (
    <><div className="modal-backdrop" inert={galleryIndex !== null ? '' : undefined} aria-hidden={galleryIndex !== null ? true : undefined} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(5, 3, 2, 0.75)', backdropFilter: 'blur(15px)', WebkitBackdropFilter: 'blur(15px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      animation: sharedEntry ? 'none' : 'jwFade 0.2s ease-out'
    }}>
      <div ref={dialogRef} tabIndex={-1} className="app-detail panel-sheen" onPointerMove={moveSurfaceLight} role="dialog" aria-modal="true" aria-labelledby="app-detail-title" style={{
        background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20,
        width: '100%', maxWidth: 760, maxHeight: '90vh', overflow: 'hidden',
        position: 'relative', boxShadow: `0 20px 60px ${app.color}15`,
        animation: sharedEntry ? 'none' : 'overlayPop 0.25s var(--ease-out)'
      }}>
        <div className="app-detail-scroll" style={{ maxHeight:'calc(90vh - 2px)', overflowY:'auto', display:'flex', flexDirection:'column', gap:20, padding:24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 14 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', minWidth:0 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14, flexShrink: 0,
              background: `linear-gradient(135deg, ${app.color}28, ${app.color}50)`,
              border: `1px solid ${app.color}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 22, color: app.color,
              overflow: 'hidden'
            }}>
              {app.icon_url ? (
                <img src={webImage(app.icon_url)} alt={app.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                app.name[0]
              )}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 id="app-detail-title" style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 20, margin: 0, color: 'var(--text)', overflowWrap:'anywhere' }}>{app.name}</h2>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 20,
                  textTransform: 'uppercase', letterSpacing: '0.06em',
                  background: isPWA ? 'color-mix(in srgb, var(--a1) 14%, transparent)' : 'rgba(34,197,94,0.15)',
                  color: isPWA ? 'var(--a1)' : '#4ade80',
                  border: `1px solid ${isPWA ? 'color-mix(in srgb, var(--a1) 35%, transparent)' : 'rgba(34,197,94,0.3)'}`,
                }}>{platformLabel(app, lang)}</span>
                <AppReleaseStage app={app} lang={lang} />
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                {!isLiveApp(app) ? (lang === 'cs' ? 'Studie / koncept' : 'Study / concept') : isBrowserApp(app) ? (lang === 'cs' ? 'Spustíš přímo v prohlížeči' : 'Runs right in your browser') : (lang === 'cs' ? `Aplikace pro ${app.platform}` : `${app.platform} app`)}
              </div>
            </div>
          </div>
          <button onClick={onClose} aria-label={lang === 'cs' ? 'Zavřít' : 'Close'} style={{
            background: 'none', border: 'none', color: 'var(--muted)', fontSize: 20, flexShrink:0,
            cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'color 0.2s', outline: 'none'
          }} onMouseEnter={(e) => e.target.style.color = 'var(--text)'} onMouseLeave={(e) => e.target.style.color = 'var(--muted)'}>✕</button>
        </div>

        <p style={{ fontSize:16, color:'var(--text)', lineHeight:1.65, margin:0 }}>{copy.intro}</p>

        <div style={{
          display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10,
          borderTop: '1px solid var(--border)', paddingTop: 18
        }}>
          {hasDownloadChoices && <AppDownloads app={app} lang={lang} />}
          {!hasDownloadChoices && app.link && app.link !== '#' && (
            <button onClick={handleLaunch} disabled={downloading} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '11px 22px', borderRadius: 10, flex: '1 0 160px',
              background: app.color, color: '#fff', border: 'none',
              fontSize: 14, fontWeight: 700, transition: 'transform 0.2s, filter 0.2s',
              cursor: downloading ? 'wait' : 'pointer', opacity: downloading ? 0.7 : 1,
              boxShadow: `0 4px 14px ${app.color}40`, outline: 'none'
            }} onMouseEnter={(e) => e.target.style.filter = 'brightness(1.1)'} onMouseLeave={(e) => e.target.style.filter = ''}>
              <DlIco />
              {downloading ? (lang === 'cs' ? 'Stahuji…' : 'Downloading…') : (isWebGame ? (lang === 'cs' ? 'Hrát v prohlížeči' : 'Play in browser') : (isPWA ? tx(lang, 'apps_open') : tx(lang, 'apps_dl')))}
            </button>
          )}

          {caseStudyUrl && (
            <button onClick={(e) => { e.stopPropagation(); window.location.href = caseStudyUrl; }} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              padding: '11px 20px', borderRadius: 10, flex: app.link && app.link !== '#' ? '0 1 auto' : '1 0 160px',
              background: 'transparent', color: 'var(--text)',
              border: '1px solid var(--border)',
              fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
              cursor: 'pointer', outline: 'none'
            }} onMouseEnter={(e) => { e.target.style.background = 'rgba(255,255,255,0.05)'; }} onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}>
              {tx(lang, 'apps_read_study')} →
            </button>
          )}

          <button onClick={handleLike} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '0 16px', height: 44, borderRadius: 10,
            background: liked ? 'color-mix(in srgb, var(--a1) 14%, transparent)' : 'transparent',
            color: liked ? 'var(--a1)' : 'var(--muted)',
            border: `1px solid ${liked ? 'var(--a1)' : 'var(--border)'}`,
            fontSize: 14, fontWeight: 600, transition: 'all 0.2s', cursor: 'pointer', outline: 'none'
          }} aria-label={lang === 'cs' ? 'Líbí se mi' : 'Like'} title={lang === 'cs' ? 'Líbí se mi' : 'Like'}
             onMouseEnter={(e) => {
               if (!liked) {
                 e.currentTarget.style.color = 'var(--text)';
                 e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
               }
             }}
             onMouseLeave={(e) => {
               if (!liked) {
                 e.currentTarget.style.color = 'var(--muted)';
                 e.currentTarget.style.background = 'transparent';
               }
             }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s', transform: liked ? 'scale(1.15)' : 'none' }}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <span>{likeCount}</span>
          </button>

          <button onClick={(e) => { e.stopPropagation(); onShare(); }} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 44, height: 44, borderRadius: 10,
            background: 'transparent', color: 'var(--muted)',
            border: '1px solid var(--border)',
            fontSize: 16, transition: 'all 0.2s', cursor: 'pointer', outline: 'none'
          }} aria-label={lang === 'cs' ? 'Sdílet aplikaci' : 'Share app'} title={lang === 'cs' ? 'Sdílet aplikaci' : 'Share app'}
             onMouseEnter={(e) => { e.target.style.color = 'var(--text)'; e.target.style.background = 'rgba(255,255,255,0.05)'; }}
             onMouseLeave={(e) => { e.target.style.color = 'var(--muted)'; e.target.style.background = 'transparent'; }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/>
            </svg>
          </button>
        </div>
        {screenshots && screenshots.length > 0 && (
          <div style={{ position: 'relative', width: '100%' }}>
            <div className="ss-carousel" aria-label={lang === 'cs' ? 'Ukázky aplikace' : 'App screenshots'} tabIndex={0} style={{
              display: 'flex', gap: 12, overflowX: 'auto',
              scrollSnapType: 'x mandatory', webkitOverflowScrolling: 'touch',
              borderRadius: 14, padding: '4px 0',
              scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent'
            }}>
              {screenshots.map((src, idx) => (
                <button type="button" key={idx} onClick={() => setGalleryIndex(idx)} className="app-gallery-slide"
                  aria-label={`${lang === 'cs' ? 'Zvětšit ukázku' : 'Enlarge screenshot'} ${idx + 1}${screenshotCaptions[idx] ? ': ' + screenshotCaptions[idx] : ''}`} style={{
                  scrollSnapAlign: 'center', flex: '0 0 100%',
                  display: 'flex', flexDirection:'column', justifyContent: 'center', alignItems: 'center',
                  background: '#070504', borderRadius: 10, overflow: 'hidden',
                  border: '1px solid var(--border)', height: 'clamp(240px, 48vh, 420px)'
                }}>
                  <img src={webImage(src)} alt={screenshotCaptions[idx] || `${app.name} — ${lang === 'cs' ? 'ukázka' : 'screenshot'} ${idx + 1}`} loading="lazy" style={{
                    width: '100%', height: '100%', minHeight:0, flex:1, objectFit: 'contain'
                  }} />
                  {screenshotCaptions[idx] && <span className="app-screenshot-caption">{screenshotCaptions[idx]}</span>}
                </button>
              ))}
            </div>
            {screenshots.length > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 8 }}>
                {screenshots.map((_, idx) => (
                  <span key={idx} style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: app.color, opacity: 0.4
                  }} />
                ))}
              </div>
            )}
          </div>
        )}

        {copy.details && (
          <details className="app-install-details">
            <summary>{lang === 'cs' ? 'Instalace, požadavky a novinky' : 'Installation, requirements and updates'}</summary>
            <p style={{ fontSize:15, lineHeight:1.7, whiteSpace:'pre-line', marginTop:16 }}>{copy.details}</p>
          </details>
        )}
        </div>
      </div>
    </div>
    {galleryIndex !== null && <ScreenshotGallery images={screenshots.map(webImage)} originals={screenshots} captions={screenshotCaptions} initialIndex={galleryIndex} title={app.name} lang={lang} onClose={closeGallery} />}</>
  );
}

function AlbumCard({ album, lang, onPlay, onOpenAlbum, onFilter, selected, nowPlaying }) {
  const tracks = (window.TRACKS_DATA || []).filter(t => t.album === album.id && isPlayableTrack(t));
  return (
    <article className={`album-card${selected ? ' album-selected' : ''}${nowPlaying ? ' album-playing' : ''}`} onPointerMove={moveSurfaceLight}>
      <button className="album-cover-button" onClick={e => tracks.length && (onOpenAlbum ? onOpenAlbum(album, e.currentTarget) : onPlay(tracks[0], tracks))}
        aria-label={`${tx(lang,'music_play_album')}: ${album.title}`}>
        <img src={albumArt(album)} alt="" width="1024" height="1024" loading="lazy" decoding="async" />
        <span className="album-cover-mark" aria-hidden="true">J / {album.year}</span>
        <span className="album-play"><PlayIco /></span>
        {nowPlaying && <span className="album-now">{lang === 'cs' ? 'Právě hraje' : 'Now playing'} <EqBars /></span>}
      </button>
      <div className="album-info">
        <div className="album-heading"><h3>{album.title}</h3><span>{tracks.length} {lang === 'cs' ? (tracks.length === 1 ? 'skladba' : tracks.length < 5 ? 'skladby' : 'skladeb') : (tracks.length === 1 ? 'track' : 'tracks')}</span></div>
        <p className="album-genre">{album.genre}</p>
        <p className="album-description">{(lang === 'cs' ? album.cs : album.en) || (lang === 'cs' ? 'Na chvíli vypni okolní svět.' : 'Let the outside world fade away.')}</p>
        {onFilter && <button className="album-tracks-link" onClick={() => onFilter(album.id)}>{tx(lang,'music_tracks')} <span aria-hidden="true">↗</span></button>}
      </div>
    </article>
  );
}

function TrackRow({ track, album, idx, active, playing, onPlay, onToggle, lang }) {
  const [hov, setHov] = __useS(false);
  const [liked, setLiked] = __useS(() => window.isItemLiked(window.LIKES_TRACKS_KEY, track.id));
  const [likeCount, setLikeCount] = __useS(track.likes || 0);

  __useE(() => {
    setLiked(window.isItemLiked(window.LIKES_TRACKS_KEY, track.id));
    setLikeCount(track.likes || 0);
  }, [track.id, track.likes]);

  __useE(() => {
    const handleSync = (e) => {
      if (e.detail && e.detail.trackId === track.id) {
        setLiked(e.detail.liked);
        setLikeCount(e.detail.likes);
      }
    };
    window.addEventListener('jw-track-like-toggled', handleSync);
    return () => window.removeEventListener('jw-track-like-toggled', handleSync);
  }, [track.id]);

  const handleLike = (e) => {
    e.stopPropagation();
    const nextLiked = window.toggleLikedItem(window.LIKES_TRACKS_KEY, track.id);
    setLiked(nextLiked);
    setLikeCount(prev => Math.max(0, prev + (nextLiked ? 1 : -1)));
    window.apiToggleLike('track', track.id, nextLiked);
    const globalTrack = (window.TRACKS_DATA || []).find(t => t.id === track.id);
    if (globalTrack) {
      globalTrack.likes = Math.max(0, (globalTrack.likes || 0) + (nextLiked ? 1 : -1));
    }
    try { window.dispatchEvent(new CustomEvent('jw-track-like-toggled', { detail: { trackId: track.id, liked: nextLiked, likes: globalTrack?.likes || 0 } })); } catch (e) {}
  };

  const playLabel = `${playerLabel(lang, active && playing ? 'pause' : 'play')}: ${track.title}`;
  return (
    <div className="track-row" data-active={active || undefined}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}>
      <button type="button" className="track-play" aria-label={playLabel}
        onClick={() => active ? onToggle() : onPlay(track)}>
        <span className="track-number" aria-hidden="true">
          {active && playing ? <EqBars /> : (hov || active) ? <PlayIco /> : idx + 1}
        </span>
        <span className="track-art" aria-hidden="true" style={{ backgroundImage:`url("${trackArt(track, album)}")` }} />
        <span className="track-copy">
          <span className="track-title">{track.title}</span>
          <span className="track-album">{album?.title || ''}</span>
        </span>
      </button>
      <div className="track-actions">
        <span className="track-plays" title={lang === 'cs' ? `${track.plays || 0}× přehráno` : `${track.plays || 0} plays`}>
          {track.plays > 0 && <><span aria-hidden="true">▶ </span>{track.plays >= 1000 ? (track.plays/1000).toFixed(1).replace('.0','')+'k' : track.plays}</>}
        </span>
        <button type="button" className="track-action" onClick={handleLike}
          aria-label={`${playerLabel(lang, 'like')}: ${track.title}`} aria-pressed={liked}
          style={{ color:liked ? 'var(--a1)' : 'var(--muted)' }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          {likeCount > 0 && <span>{likeCount}</span>}
        </button>
        {track.downloadUrl && <a className="track-action" href={track.downloadUrl}
          aria-label={`${playerLabel(lang, 'download')}: ${track.title}`}><DlIco /></a>}
        <span className="track-duration">{track.duration}</span>
      </div>
    </div>
  );
}

function MusicSection({ lang, onPlay, onToggle, onOpenAlbum, currentTrack, playing }) {
  const [ref, vis] = useInView();
  const [tracksRef, tracksVis] = useInView();
  const [albumFilter, setAlbumFilter] = __useS('all');
  const albums = publishedAlbums();
  const tracks = (window.TRACKS_DATA || []).filter(isPlayableTrack);
  const albumMap = __useM(() => Object.fromEntries(albums.map(a => [a.id, a])), [albums]);
  const filteredTracks = __useM(
    () => albumFilter === 'all' ? tracks : tracks.filter(t => t.album === albumFilter),
    [albumFilter, tracks]
  );

  const filterByAlbum = __useC((id) => {
    setAlbumFilter(id);
    setTimeout(() => {
      scrollToSection('tracks');
    }, 50);
  }, []);

  return (
    <section id="music" className="studio-section">
      <div className="sea-panel" style={{ maxWidth:1200, margin:'0 auto' }}>
        <div ref={ref} className={`fade-up${vis?' in-view':''}`}>
          <SectionLabel color="a2" num="02">{tx(lang,'music_title')}</SectionLabel>
          <p style={{ color:'var(--muted)', fontSize:16, marginBottom:32 }}>
            {tx(lang,'music_sub')}
          </p>

          {albums.length > 0 && <SubLabel>{tx(lang,'music_albums')}</SubLabel>}
          <div className="albums-grid">
            {albums.map(a => (
              <AlbumCard key={a.id} album={a} lang={lang} onPlay={onPlay} onOpenAlbum={onOpenAlbum} onFilter={filterByAlbum} selected={albumFilter === a.id} nowPlaying={!!(playing && currentTrack && currentTrack.album === a.id)} />
            ))}
          </div>
        </div>

        <div id="tracks" className="studio-track-list panel-sheen" onPointerMove={moveSurfaceLight}>
          <div ref={tracksRef} className={`fade-up${tracksVis?' in-view':''}`}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18, gap:12, flexWrap:'wrap' }}>
              <SubLabel>{tx(lang,'music_tracks')}</SubLabel>
              <span style={{ fontSize:12, color:'var(--muted)', opacity:0.6 }}>
                {filteredTracks.length} {lang === 'cs' ? (filteredTracks.length === 1 ? 'skladba' : filteredTracks.length >= 2 && filteredTracks.length < 5 ? 'skladby' : 'skladeb') : (filteredTracks.length === 1 ? 'track' : 'tracks')}
              </span>
            </div>

            <div style={{ display:'flex', gap:8, marginBottom:18, flexWrap:'wrap' }}>
              <button onClick={() => setAlbumFilter('all')} style={{
                padding:'6px 14px', borderRadius:50, fontSize:12, fontWeight:600,
                background: albumFilter === 'all' ? 'var(--a1)' : 'transparent',
                color: albumFilter === 'all' ? 'var(--bg)' : 'var(--muted)',
                border: `1px solid ${albumFilter === 'all' ? 'var(--a1)' : 'var(--border)'}`,
                transition:'all 0.2s',
              }}>
                {tx(lang,'music_filter_all')}
              </button>
              {albums.map(a => {
                const on = albumFilter === a.id;
                return (
                  <button key={a.id} onClick={() => setAlbumFilter(a.id)} style={{
                    padding:'6px 14px', borderRadius:50, fontSize:12, fontWeight:600,
                    background: on ? 'var(--a1)' : 'transparent',
                    color: on ? 'var(--bg)' : 'var(--muted)',
                    border: `1px solid ${on ? 'transparent' : 'var(--border)'}`,
                    transition:'all 0.2s',
                  }}>
                    {a.title}
                  </button>
                );
              })}
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:3 }}>
              {tracks.length === 0 && <p style={{ color:'var(--muted)', lineHeight:1.6 }}>{lang === 'cs' ? 'Skladby teď nejsou dostupné. Zkus se sem vrátit s připojením k internetu.' : 'Tracks are currently unavailable. Please return with an internet connection.'}</p>}
              {filteredTracks.map((tr, i) => (
                <TrackRow key={tr.id} lang={lang} onToggle={onToggle} track={tr} album={albumMap[tr.album]} idx={i} active={currentTrack?.id === tr.id} playing={playing} onPlay={(t) => onPlay(t, filteredTracks)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { AppCard, AppsSection, AlbumCard, TrackRow, MusicSection });

// ==========================================
// FILE: player-contact.jsx
// ==========================================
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

// ==========================================
// FILE: player-expand.jsx
// ==========================================
// player-expand.jsx — Full-screen "now playing" view with viz modes, lyrics & analyzer
const { useState: __useS_xp, useEffect: __useE_xp, useRef: __useR_xp } = React;

// GeoViz — morfující geometrický útvar (tečky + spoje) za obsahem celoobrazovkového
// přehrávače. Desktop: reaguje na reálné spektrum (sdílený AnalyserNode). Mobil (bez
// analyseru): plynule žije přes čas (rotace + jemné dýchání), bez falešných beatů.
// Barvy bere z motivu webu (--a1/--a2). Respektuje prefers-reduced-motion.
function GeoViz({ analyser, isPlaying }) {
  const ref = __useR_xp(null);
  const playingRef = __useR_xp(isPlaying);
  playingRef.current = isPlaying;

  __useE_xp(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const N = 16, LAYERS = 4, TOT = N * LAYERS;
    const col = { a1:[249,115,22], a2:[251,191,36] };
    const env = { bass:0, level:0, surge:0, flash:0, treble:0 };
    const binEnv = new Float32Array(TOT);
    const seed = new Float32Array(TOT);
    const nodeBin = new Int16Array(TOT);
    for (let i=0;i<TOT;i++){ seed[i]=Math.random()*Math.PI*2; nodeBin[i]=2+Math.floor((i/TOT)*92); }
    const center = { cx:0, cy:0, R:60 };
    let raf=null, running=false, t=0, frame=0, W=0, H=0, bassHist=[], beatCool=0, rings=[];

    function parseColor(str, fb){
      str=(str||'').trim();
      let m=str.match(/^#([0-9a-fA-F]{6})$/);
      if(m){ const n=parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255]; }
      m=str.match(/rgba?\(([^)]+)\)/);
      if(m){ const p=m[1].split(',').map(s=>parseFloat(s)); return [p[0]||0,p[1]||0,p[2]||0]; }
      return fb;
    }
    function sampleTheme(){
      try{ const cs=getComputedStyle(document.documentElement);
        col.a1=parseColor(cs.getPropertyValue('--a1'),[249,115,22]);
        col.a2=parseColor(cs.getPropertyValue('--a2'),[251,191,36]);
      }catch(e){}
    }
    function measure(){
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(W*dpr));
      canvas.height = Math.max(1, Math.floor(H*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      let cx=W/2, cy=H*0.42, R=Math.min(W,H)*0.20;
      try{ const el=document.getElementById('jw-expand-cover');
        if(el){ const r=el.getBoundingClientRect(); if(r.width>0){ cx=r.left+r.width/2; cy=r.top+r.height/2; R=r.width/2; } }
      }catch(e){}
      center.cx=cx; center.cy=cy; center.R=R;
    }
    function levels(){
      const an = analyser || window.__jwAnalyser; if(!an) return null;
      try{
        const n=an.frequencyBinCount, bins=new Uint8Array(n);
        an.getByteFrequencyData(bins);
        const avg=(a,b)=>{ a=Math.min(a,n); b=Math.min(b,n); let s=0; for(let i=a;i<b;i++) s+=bins[i]; return s/Math.max(1,(b-a)*255); };
        const bass=avg(1,7), lowmid=avg(7,18), mid=avg(18,42), treble=avg(42,96);
        if(bass+lowmid+mid+treble < 0.02) return null;
        return { bass, treble, level: bass*0.5+lowmid*0.25+mid*0.15+treble*0.10, bins };
      }catch(e){ return null; }
    }
    function draw(){
      t+=0.016; frame++;
      if(frame%45===0) sampleTheme();
      if(frame%20===0) measure();
      ctx.clearRect(0,0,W,H);
      const playing = !!playingRef.current;
      const a = playing ? levels() : null;
      const real = !!a;

      if(real){
        const bins=a.bins;
        for(let i=0;i<TOT;i++){ const v = nodeBin[i]<bins.length ? bins[nodeBin[i]]/255 : 0; binEnv[i] = v>binEnv[i] ? v : binEnv[i]*0.90; }
        env.bass  = a.bass  > env.bass  ? a.bass  : env.bass*0.90;
        env.level = a.level > env.level ? a.level : env.level*0.92;
        env.treble += (a.treble - env.treble) * 0.15;
        bassHist.push(a.bass); if(bassHist.length>43) bassHist.shift();
        let mavg=0; for(let i=0;i<bassHist.length;i++) mavg+=bassHist[i]; mavg/=bassHist.length;
        beatCool--;
        if(a.bass>0.11 && a.bass>mavg*1.38 && beatCool<=0){ env.flash=1; env.surge=1; beatCool=7; rings.push({ r:center.R*0.95, a:0.9, w:1+a.bass*2 }); }
      } else {
        for(let i=0;i<TOT;i++) binEnv[i]*=0.92;
        env.bass*=0.92; env.level*=0.92; env.treble*=0.92;
      }
      env.flash*=0.90; env.surge*=0.90;

      const synth = (!real && playing) ? 1 : 0;          // mobil/bez FFT: plynulý život, ne falešné beaty
      const breath = 0.10*(0.5+0.5*Math.sin(t*0.6));      // klidové dýchání
      const motion = synth ? (0.28 + 0.12*Math.sin(t*0.9)) : breath;
      const drive = Math.max(env.bass, motion);
      const lvl   = Math.max(env.level, motion*1.1);

      const cx=center.cx, cy=center.cy, R=center.R;
      ctx.globalCompositeOperation = 'lighter';

      for(let i=rings.length-1;i>=0;i--){ const rg=rings[i]; rg.r+=6+env.level*10; rg.a*=0.93; if(rg.a<0.03){ rings.splice(i,1); continue; }
        ctx.strokeStyle=`rgba(${col.a1[0]},${col.a1[1]},${col.a1[2]},${rg.a*0.22})`; ctx.lineWidth=rg.w; ctx.beginPath(); ctx.arc(cx,cy,rg.r,0,Math.PI*2); ctx.stroke(); }

      const m = 4 + 2*Math.sin(t*0.16);                   // symetrie morfuje mezi ~3 a ~6 cípy
      const ring0 = R*1.10, gap = Math.max(W,H)*0.085;     // 1. vrstva těsně za obalem, další roztažené přes obrazovku
      const baseRs = [ring0, ring0+gap, ring0+gap*2, ring0+gap*3];
      const rotDir = [1,-1,1,-1];
      const speed = 0.10 + env.treble*0.25 + synth*0.05;
      const pts = [];
      for(let l=0;l<LAYERS;l++){
        pts[l]=[];
        const rot = t*speed*rotDir[l] + l*0.4;
        const amp = 0.12 + env.bass*0.10 + synth*0.03 + (real?0:breath*0.3);
        for(let i=0;i<N;i++){
          const idx=l*N+i;
          const th = i/N*Math.PI*2 + rot;
          const lobe = 1 + amp*Math.sin(m*th + t*0.5 + l*1.3);
          const be = binEnv[idx];
          const r = baseRs[l]*lobe*(1+env.surge*0.08)*(1+be*0.18);
          pts[l][i] = { x:cx+Math.cos(th)*r, y:cy+Math.sin(th)*r, be };
        }
      }
      ctx.lineWidth=1;
      for(let l=0;l<LAYERS;l++){ for(let i=0;i<N;i++){
        const A=pts[l][i], B=pts[l][(i+1)%N];
        const o=0.05+lvl*0.16+env.flash*0.22;
        ctx.strokeStyle=`rgba(${col.a1[0]},${col.a1[1]},${col.a1[2]},${Math.min(0.5,o)})`;
        ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke();
        if(l<LAYERS-1){ const C=pts[l+1][i]; const o2=0.035+lvl*0.11+env.flash*0.16;
          ctx.strokeStyle=`rgba(${col.a2[0]},${col.a2[1]},${col.a2[2]},${Math.min(0.4,o2)})`;
          ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(C.x,C.y); ctx.stroke(); }
      }}
      for(let l=0;l<LAYERS;l++){ for(let i=0;i<N;i++){
        const p=pts[l][i]; const c=(i%2===0)?col.a1:col.a2;
        const rr=1.4+drive*1.6+p.be*2.2+env.flash*0.8;
        const al=Math.min(0.95, 0.16+drive*0.42+p.be*0.6+env.flash*0.22);
        ctx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${al})`;
        ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(0.6,rr),0,Math.PI*2); ctx.fill();
      }}
      ctx.globalCompositeOperation='source-over';
      if(running) raf=requestAnimationFrame(draw);
    }
    function start(){ if(!running){ running=true; raf=requestAnimationFrame(draw); } }
    function stop(){ running=false; if(raf) cancelAnimationFrame(raf); raf=null; }

    sampleTheme(); measure();
    const onResize=()=>measure();
    window.addEventListener('resize', onResize);
    const onVis=()=>{ if(document.hidden) stop(); else start(); };
    document.addEventListener('visibilitychange', onVis);
    if(reduce){ draw(); } else start();
    return ()=>{ stop(); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); };
  }, [analyser]);

  return <canvas ref={ref} aria-hidden="true" style={{ position:'absolute', inset:0, width:'100%', height:'100%', zIndex:0, pointerEvents:'none' }} />;
}

function ExpandMode({
  track, album,
  liked, likeCount, onLike,
  currentTime, duration, progress, bars, fft, seekFromEvent, onSeekTo, hovBar, setHovBar,
  isPlaying, setIsPlaying, onPrev, onNext, onClose,
  shuffle, setShuffle, repeat, setRepeat,
  vol, setVol, muted, setMuted,
  onShare, lang,
  vizMode, setVizMode,
  showAnalyzer, setShowAnalyzer,
  showLyrics, setShowLyrics,
  loopA, loopB, setLoopA, setLoopB,
  analyser,
  handlePointerDown, handlePointerMove, handlePointerUp, isDraggingRef,
}) {
  const dialogRef = __useR_xp(null);
  // Remember the entry path for this mount: removing the transition class must
  // not restart expandIn after the snapshot hands over to the live player.
  const [sharedEntry] = __useS_xp(() => document.documentElement.classList.contains('app-detail-transition'));
  __useE_xp(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.focus({ preventScroll:true });
    return () => { if (previousFocus?.isConnected) previousFocus.focus({ preventScroll:true }); };
  }, []);
  __useE_xp(() => {
    const onKey = (e) => {
      if (e.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not([data-player-dialog])')) return;
      if (e.key === 'Tab') {
        const controls = [...(dialogRef.current?.querySelectorAll('button, a[href], input, [tabindex="0"]') || [])]
          .filter(el => !el.disabled && el.getClientRects().length);
        const first = controls[0], last = controls[controls.length - 1];
        if (!first) { e.preventDefault(); return; }
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      }
      if (e.key !== 'Escape' && e.target?.closest?.('input, textarea, select, [role="slider"]')) return;
      if (e.key === 'Escape' || (e.key === 'ArrowDown' && !e.shiftKey && !showLyrics)) { e.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose, showLyrics]);

  const lyricsBoxRef = __useR_xp(null);
  const activeLineRef = __useR_xp(null);
  const lyricsText = (track && track.lyrics) ? (lang === 'cs' ? track.lyrics.cs : track.lyrics.en) : '';
  const synced = parseLRC(lyricsText);
  let activeIdx = -1;
  if (synced) { for (let i = 0; i < synced.length; i++) { if (synced[i].t <= currentTime + 0.15) activeIdx = i; else break; } }
  __useE_xp(() => {
    if (synced && showLyrics && lyricsBoxRef.current && activeLineRef.current) {
      const box = lyricsBoxRef.current, el = activeLineRef.current;
      box.scrollTo({ top: Math.max(0, el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2), behavior: preferredScrollBehavior() });
    }
  }, [activeIdx, showLyrics]);

  if (!track) return null;
  const art = trackArt(track, album);
  const hasLyrics = !!track.lyrics;

  // Render waveform based on vizMode
  const renderViz = () => {
    if (vizMode === 'radial') return renderRadial();
    if (vizMode === 'mirror') return renderMirror();
    return renderBars();
  };

  const barColor = (p, played, hovered) =>
    played ? '#fff' : hovered ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.22)';

  const renderBars = () => (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={e => {
        if (isDraggingRef?.current) {
          handlePointerMove(e);
        } else {
          const r=e.currentTarget.getBoundingClientRect();
          setHovBar?.(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)));
        }
      }}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => { if (!isDraggingRef?.current) setHovBar?.(null); }}
      {...seekSliderProps(currentTime, duration, onSeekTo, lang)}
      style={{
        height:54, display:'flex', alignItems:'center', justifyContent:'space-between',
        gap:1, cursor:'pointer', position:'relative', touchAction:'none',
      }}>
      {bars.map((h, i) => {
        const p = (i + 0.5) / bars.length;
        const played = p <= progress;
        const hovered = hovBar != null && p <= hovBar && p > progress;
        const liveH = fft && fft[i] ? Math.max(0.12, (fft[i] / 255) * 1.15) : h;
        return (
          <span key={i} style={{
            flex:1, height:`${Math.min(1, liveH)*100}%`, minHeight:3, borderRadius:1.5,
            background: barColor(p, played, hovered),
            transition: fft ? 'none' : 'background 0.08s',
          }} />
        );
      })}
    </div>
  );

  const renderMirror = () => (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      {...seekSliderProps(currentTime, duration, onSeekTo, lang)}
      style={{ height:72, position:'relative', cursor:'pointer', touchAction:'none' }}>
      {/* Top half */}
      <div style={{ position:'absolute', top:0, left:0, right:0, height:'50%', display:'flex', alignItems:'flex-end', gap:1 }}>
        {bars.map((h, i) => {
          const p = (i + 0.5) / bars.length;
          const played = p <= progress;
          const liveH = fft && fft[i] ? Math.max(0.12, (fft[i] / 255) * 1.15) : h;
          return <span key={i} style={{ flex:1, height:`${Math.min(1, liveH)*100}%`, minHeight:3, borderRadius:'1.5px 1.5px 0 0', background: barColor(p, played, false) }} />;
        })}
      </div>
      {/* Bottom half (mirrored) */}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, height:'50%', display:'flex', alignItems:'flex-start', gap:1 }}>
        {bars.map((h, i) => {
          const p = (i + 0.5) / bars.length;
          const played = p <= progress;
          const liveH = fft && fft[i] ? Math.max(0.12, (fft[i] / 255) * 1.15) : h;
          return <span key={i} style={{ flex:1, height:`${Math.min(1, liveH * 0.7)*100}%`, minHeight:2, borderRadius:'0 0 1.5px 1.5px', background: barColor(p, played, false), opacity:0.5 }} />;
        })}
      </div>
      <div style={{ position:'absolute', top:'50%', left:0, right:0, height:1, background:'rgba(255,255,255,0.18)', transform:'translateY(-50%)' }} />
    </div>
  );

  const renderRadial = () => {
    const N = bars.length;
    const size = 200;
    const cx = size/2, cy = size/2;
    const inner = 36, maxOuter = 90;
    return (
      <div {...seekSliderProps(currentTime, duration, onSeekTo, lang)} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} style={{ display:'flex', justifyContent:'center', height:size, position:'relative', touchAction:'none' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow:'visible' }}>
          {bars.map((h, i) => {
            const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
            const p = (i + 0.5) / N;
            const played = p <= progress;
            const liveH = fft && fft[i] ? Math.max(0.12, (fft[i] / 255) * 1.15) : h;
            const len = inner + Math.min(1, liveH) * (maxOuter - inner);
            const x1 = cx + Math.cos(angle) * inner;
            const y1 = cy + Math.sin(angle) * inner;
            const x2 = cx + Math.cos(angle) * len;
            const y2 = cy + Math.sin(angle) * len;
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={played ? '#fff' : 'rgba(255,255,255,0.3)'}
                strokeWidth="2.5" strokeLinecap="round"
              />
            );
          })}
          <circle cx={cx} cy={cy} r="2" fill="#fff" />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
          <div style={{ fontSize:11, color:'rgba(255,255,255,0.7)', fontVariantNumeric:'tabular-nums', letterSpacing:'0.06em' }}>
            {fmtTime(currentTime)}
          </div>
        </div>
      </div>
    );
  };

  const topBtn = (props, children) => (
    <button {...props} style={{
      width:40, height:40, borderRadius:'50%',
      display:'flex', alignItems:'center', justifyContent:'center',
      background:'rgba(0,0,0,0.35)', color:'#fff',
      backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.15)',
      ...props.style,
    }}>{children}</button>
  );

  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" data-player-dialog aria-label={track.title}
      style={{
        position:'fixed', inset:0, zIndex:350,
        background:'#000',
        animation:sharedEntry ? 'none' : 'expandIn 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)',
        overflow:'hidden',
      }}>
      {/* Blurred art background */}
      <div aria-hidden style={{
        position:'absolute', inset:0,
        backgroundImage:`url("${art}")`,
        backgroundSize:'cover', backgroundPosition:'center',
        filter:'blur(110px) brightness(0.45) saturate(1.5)',
        transform:'scale(1.35)',
      }} />
      <div aria-hidden style={{
        position:'absolute', inset:0,
        background:'linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0.55))',
      }} />

      {/* Geometrická audio-reaktivní vizualizace — za obsahem, nad rozmazaným pozadím */}
      <GeoViz analyser={analyser} isPlaying={isPlaying} />

      {/* Top bar */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, zIndex:2,
        display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'22px 28px',
      }}>
        <button onClick={onClose} aria-label={playerLabel(lang, 'collapse')} title="Collapse (Esc)" style={{
          display:'flex', alignItems:'center', gap:8,
          padding:'10px 16px', borderRadius:50,
          background:'rgba(0,0,0,0.35)', color:'#fff',
          backdropFilter:'blur(20px)', border:'1px solid rgba(255,255,255,0.15)',
          fontSize:13, fontWeight:500,
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 14l5 5 5-5"/></svg>
          {lang === 'cs' ? 'Sbalit' : 'Collapse'}
        </button>
        <div style={{
          fontSize:11, fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase',
          color:'rgba(255,255,255,0.7)',
        }}>
          {lang === 'cs' ? '♪ Přehrávám' : '♪ Now Playing'}
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {topBtn({
            onClick: () => setVizMode(v => ({ bars:'radial', radial:'mirror', mirror:'bars' })[v] || 'bars'),
            'aria-label': `Visualizer (V)`, title: `Visualizer: ${vizMode} (V)`,
            style: { color: vizMode === 'bars' ? '#fff' : 'var(--a2)' },
          }, <span style={{ fontSize:11, fontWeight:700, fontFamily:'ui-monospace,monospace' }}>V</span>)}
          {hasLyrics && topBtn({
            onClick: () => setShowLyrics(s => !s),
            'aria-label': 'Lyrics', title: 'Lyrics',
            style: { color: showLyrics ? 'var(--a2)' : '#fff' },
          }, <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="18" y2="18"/></svg>)}
          {topBtn({
            onClick: () => setShowAnalyzer(s => !s),
            'aria-label': 'Audio analyzer (D)', title: 'Audio analyzer (D)',
            style: { color: showAnalyzer ? 'var(--a2)' : '#fff' },
          }, <span style={{ fontSize:11, fontWeight:700, fontFamily:'ui-monospace,monospace' }}>D</span>)}
          {onShare && topBtn({
            onClick: (e) => onShare(e.shiftKey),
            'aria-label': 'Share', title: 'Share (Shift+click for timestamp)',
          }, <ShareIco />)}
        </div>
      </div>

      {/* Audio analyzer overlay */}
      {showAnalyzer && (
        <AnalyzerOverlay analyser={analyser} fft={fft} currentTime={currentTime} duration={duration} speed={1} />
      )}

      {/* Centered content */}
      <div style={{
        position:'relative', zIndex:1, height:'100%',
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        padding:'80px 24px 40px', gap:24,
        transform: showLyrics ? 'translateY(-15%)' : 'none',
        transition:'transform 0.4s ease',
      }}>
        {/* Cover */}
        <div id="jw-expand-cover" className={isPlaying ? 'vinyl-spin' : ''} style={{
          width:'min(48vh, 320px)', aspectRatio:'1 / 1',
          borderRadius:'50%', overflow:'hidden',
          backgroundImage:`url("${art}")`, backgroundSize:'cover',
          boxShadow:'0 30px 90px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08), inset 0 0 0 4px rgba(0,0,0,0.35)',
          position:'relative',
        }}>
          {/* Vinyl center hole */}
          <div style={{
            position:'absolute', top:'50%', left:'50%',
            transform:'translate(-50%, -50%)',
            width:'14%', height:'14%', borderRadius:'50%',
            background:'rgba(0,0,0,0.55)',
            boxShadow:'inset 0 0 0 1px rgba(255,255,255,0.12)',
          }} />
        </div>

        {/* Title block */}
        <div style={{ textAlign:'center', color:'#fff', maxWidth:'min(700px, 92vw)' }}>
          <h2 style={{
            fontFamily:"'Syne',sans-serif",
            fontSize:'clamp(28px, 5vw, 46px)',
            fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.05,
            marginBottom:8, textWrap:'balance',
          }}>{track.title}</h2>
          <div style={{ fontSize:'clamp(14px, 2vw, 17px)', color:'rgba(255,255,255,0.72)', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
            <span>{album?.title}{album?.year && ` · ${album.year}`}</span>
            <button onClick={onLike} style={{
              background: 'none', border: 'none',
              color: liked ? 'var(--a1)' : 'rgba(255,255,255,0.6)',
              display: 'flex', alignItems: 'center', gap: 4,
              cursor: 'pointer', padding: '4px 8px', borderRadius: 8,
              fontSize: 13, transition: 'all 0.15s', outline: 'none'
            }} aria-label={`${playerLabel(lang, 'like')}: ${track.title}`} aria-pressed={liked} title={playerLabel(lang, 'like')}
               onMouseEnter={(e) => { if (!liked) e.currentTarget.style.color = '#fff'; }}
               onMouseLeave={(e) => { if (!liked) e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" style={{ transition: 'transform 0.15s', transform: liked ? 'scale(1.2)' : 'none' }}>
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              {likeCount > 0 && <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{likeCount}</span>}
            </button>
          </div>
        </div>

        {/* Waveform */}
        <div style={{ width:'min(680px, 92vw)', position:'relative' }}>
          {renderViz()}
          {/* A/B markers on waveform (only in bars mode) */}
          {vizMode === 'bars' && (loopA != null || loopB != null) && duration > 0 && (
            <div style={{ position:'absolute', inset:0, pointerEvents:'none' }}>
              {loopA != null && (
                <div style={{ position:'absolute', left:`${(loopA/duration)*100}%`, top:0, bottom:0, width:2, background:'var(--a2)', boxShadow:'0 0 8px var(--a2)' }}>
                  <span style={{ position:'absolute', top:-18, left:-8, fontSize:10, fontWeight:700, color:'var(--a2)', fontFamily:'ui-monospace,monospace' }}>A</span>
                </div>
              )}
              {loopB != null && (
                <div style={{ position:'absolute', left:`${(loopB/duration)*100}%`, top:0, bottom:0, width:2, background:'var(--a2)', boxShadow:'0 0 8px var(--a2)' }}>
                  <span style={{ position:'absolute', top:-18, left:-8, fontSize:10, fontWeight:700, color:'var(--a2)', fontFamily:'ui-monospace,monospace' }}>B</span>
                </div>
              )}
            </div>
          )}
          <div style={{
            display:'flex', justifyContent:'space-between',
            fontSize:12, color:'rgba(255,255,255,0.7)',
            fontVariantNumeric:'tabular-nums', marginTop:6,
          }}>
            <span>{fmtTime(currentTime)}</span>
            <span style={{ display:'flex', alignItems:'center', gap:10 }}>
              {(loopA != null || loopB != null) && (
                <span style={{ fontSize:10, color:'var(--a2)', fontWeight:700, fontFamily:'ui-monospace,monospace' }}>
                  A-B {loopA != null && loopB != null ? '🔁' : '·'}
                  <button onClick={() => { setLoopA(null); setLoopB(null); }} style={{ marginLeft:6, color:'var(--muted)', fontSize:10 }}>×</button>
                </span>
              )}
              <span>{fmtTime(duration || parseDur(track?.duration))}</span>
            </span>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display:'flex', alignItems:'center', gap:28 }}>
          <button onClick={() => setShuffle(s => !s)} aria-label={playerLabel(lang, 'shuffle')} aria-pressed={shuffle} title={playerLabel(lang, 'shuffle')}
            style={{ color: shuffle ? 'var(--a2)' : 'rgba(255,255,255,0.5)', display:'flex', padding:8 }}>
            <ShuffleIco />
          </button>
          <button onClick={onPrev} aria-label={playerLabel(lang, 'previous')} title={`${playerLabel(lang, 'previous')} (←)`}
            style={{ color:'rgba(255,255,255,0.85)', display:'flex', padding:8 }}>
            <PrevIco />
          </button>
          <button onClick={() => setIsPlaying(p => !p)} aria-label={`${playerLabel(lang, isPlaying ? 'pause' : 'play')}: ${track.title}`} title={playerLabel(lang, isPlaying ? 'pause' : 'play')}
            style={{
              width:72, height:72, borderRadius:'50%',
              background:'#fff', color:'#000',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 8px 40px rgba(255,255,255,0.25)', transition:'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform='scale(1.06)'}
            onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}>
            <div style={{ transform: isPlaying ? 'none' : 'translateX(2px)' }}>
              {isPlaying ? (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              )}
            </div>
          </button>
          <button onClick={onNext} aria-label={playerLabel(lang, 'next')} title={`${playerLabel(lang, 'next')} (→)`}
            style={{ color:'rgba(255,255,255,0.85)', display:'flex', padding:8 }}>
            <NextIco />
          </button>
          <button onClick={() => setRepeat(r => r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')}
            aria-label={playerLabel(lang, 'repeat_' + repeat)} title={playerLabel(lang, 'repeat_' + repeat)}
            style={{ color: repeat !== 'off' ? 'var(--a2)' : 'rgba(255,255,255,0.5)', display:'flex', padding:8 }}>
            {repeat === 'one' ? <RepeatOneIco /> : <RepeatIco />}
          </button>
        </div>

        {/* Volume */}
        <div style={{ display:'flex', alignItems:'center', gap:12, width:'min(280px, 80vw)', color:'rgba(255,255,255,0.7)' }}>
          <button onClick={() => setMuted(m => !m)} aria-label={playerLabel(lang, muted ? 'unmute' : 'mute')} aria-pressed={muted} style={{ color: muted ? 'var(--a2)' : 'inherit', display:'flex' }}>
            {muted ? <MuteIco /> : <VolIco />}
          </button>
          <input id="expanded-player-volume" name="volume" type="range" min="0" max="1" step="0.01" value={muted ? 0 : vol}
            onChange={e => { setVol(+e.target.value); setMuted(false); }}
            style={{ flex:1 }} aria-label={playerLabel(lang, 'volume')} />
        </div>
      </div>

      {/* Lyrics panel — slide-up from bottom */}
      {showLyrics && hasLyrics && (
        <div style={{
          position:'absolute', left:0, right:0, bottom:0,
          height:'48vh', zIndex:3,
          background:'rgba(8,5,3,0.92)', backdropFilter:'blur(20px)',
          borderTop:'1px solid rgba(255,255,255,0.1)',
          animation:'drawerIn 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
          display:'flex', flexDirection:'column',
        }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'18px 28px', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.16em', textTransform:'uppercase', color:'rgba(255,255,255,0.8)' }}>
              {lang === 'cs' ? 'Text skladby' : 'Lyrics'}
            </div>
            <button onClick={() => setShowLyrics(false)} aria-label="Close lyrics" style={{ color:'rgba(255,255,255,0.5)', padding:6 }}>
              <CloseIco />
            </button>
          </div>
          <div ref={lyricsBoxRef} style={{
            flex:1, overflowY:'auto', padding:'24px 32px',
            fontSize:16, lineHeight:1.85, color:'rgba(255,255,255,0.88)',
            fontFamily:"'Syne',sans-serif", fontWeight:500,
            textAlign:'center', textWrap:'pretty',
          }}>
            {synced ? synced.map((l, i) => (
              <div key={i} ref={i === activeIdx ? activeLineRef : null}
                onClick={() => onSeekTo && onSeekTo(l.t)}
                title={lang === 'cs' ? 'Skočit sem' : 'Jump here'}
                style={{
                  padding:'7px 4px', cursor:'pointer',
                  transition:'color 0.25s ease, font-size 0.25s ease, text-shadow 0.25s ease',
                  fontSize: i === activeIdx ? 20 : 16,
                  fontWeight: i === activeIdx ? 800 : 500,
                  color: i === activeIdx ? '#fff' : (i < activeIdx ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.55)'),
                  textShadow: i === activeIdx ? '0 0 26px rgba(249,115,22,0.5)' : 'none',
                }}>
                {l.text || '♪'}
              </div>
            )) : <div style={{ whiteSpace:'pre-line' }}>{lang === 'cs' ? track.lyrics.cs : track.lyrics.en}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// Audio analyzer overlay — monospace stats from AnalyserNode
function AnalyzerOverlay({ analyser, fft, currentTime, duration, speed }) {
  const [stats, setStats] = __useS_xp({ peakHz: 0, peakBin: 0, rms: 0, range: 0 });

  __useE_xp(() => {
    if (!analyser) return;
    let frameId;
    const loop = () => {
      try {
        const buf = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(buf);
        let max = 0, maxBin = 0, sum = 0, sqSum = 0;
        const sampleRate = analyser.context?.sampleRate || 48000;
        const binHz = sampleRate / 2 / buf.length;
        for (let i = 0; i < buf.length; i++) {
          const v = buf[i];
          if (v > max) { max = v; maxBin = i; }
          sum += v; sqSum += v * v;
        }
        const rms = Math.sqrt(sqSum / buf.length);
        const range = max - (sum / buf.length);
        setStats({ peakHz: Math.round(maxBin * binHz), peakBin: maxBin, rms: Math.round(rms), range: Math.round(range) });
      } catch {}
      frameId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(frameId);
  }, [analyser]);

  return (
    <div style={{
      position:'absolute', top:90, left:28, zIndex:4,
      padding:'12px 14px',
      background:'rgba(0,0,0,0.55)', backdropFilter:'blur(20px)',
      border:'1px solid rgba(255,255,255,0.15)', borderRadius:8,
      fontFamily:'ui-monospace, SF Mono, Consolas, monospace',
      fontSize:11, color:'rgba(255,255,255,0.85)',
      display:'grid', gridTemplateColumns:'auto auto', gap:'4px 14px',
      letterSpacing:'0.02em', lineHeight:1.3,
      animation:'overlayPop 0.2s ease',
    }}>
      <span style={{ opacity:0.6 }}>peak.hz</span><span style={{ color:'var(--a2)' }}>{stats.peakHz}</span>
      <span style={{ opacity:0.6 }}>peak.bin</span><span>{stats.peakBin}</span>
      <span style={{ opacity:0.6 }}>rms</span><span>{stats.rms}</span>
      <span style={{ opacity:0.6 }}>range</span><span>{stats.range}</span>
      <span style={{ opacity:0.6 }}>time</span><span>{fmtTime(currentTime)} / {fmtTime(duration)}</span>
      <span style={{ opacity:0.6 }}>fft.n</span><span>{analyser?.frequencyBinCount || '—'}</span>
    </div>
  );
}

Object.assign(window, { ExpandMode, AnalyzerOverlay, GeoViz });

// ==========================================
// FILE: queue.jsx
// ==========================================
// queue.jsx — Queue drawer (Q to open) showing upcoming tracks
const { useState: __useS_q, useEffect: __useE_q } = React;

function QueueDrawer({ playlist, currentTrack, history, onPlay, onClose, lang }) {
  __useE_q(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const albums = window.ALBUMS || [];
  const albumMap = Object.fromEntries(albums.map(a => [a.id, a]));
  const currentIdx = playlist.findIndex(t => t.id === currentTrack?.id);
  const upcoming = currentIdx >= 0 ? playlist.slice(currentIdx + 1) : [];
  const past = history.slice(-5).reverse(); // last 5 played

  const renderRow = (t, kind) => {
    const al = albumMap[t.album];
    return (
      <button key={`${kind}-${t.id}`} onClick={() => onPlay(t)} style={{
        width:'100%', display:'flex', alignItems:'center', gap:12,
        padding:'10px 14px', borderRadius:8, textAlign:'left',
        background: kind === 'current' ? 'color-mix(in srgb, var(--a1) 16%, transparent)' : 'transparent',
        border: kind === 'current' ? '1px solid color-mix(in srgb, var(--a1) 40%, transparent)' : '1px solid transparent',
        opacity: kind === 'past' ? 0.55 : 1,
        transition:'all 0.12s', cursor:'pointer', marginBottom:2,
      }}
      onMouseEnter={e => { if (kind !== 'current') e.currentTarget.style.background = 'var(--card)'; }}
      onMouseLeave={e => { if (kind !== 'current') e.currentTarget.style.background = 'transparent'; }}>
        <div style={{ width:32, height:32, borderRadius:6, flexShrink:0, backgroundImage:`url("${trackArt(t, al)}")`, backgroundSize:'cover' }} />
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:600, color: kind === 'current' ? 'var(--a1)' : 'var(--text)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{t.title}</div>
          <div style={{ fontSize:11, color:'var(--muted)' }}>{al?.title || ''}</div>
        </div>
        <span style={{ fontSize:11, color:'var(--muted)', flexShrink:0, fontVariantNumeric:'tabular-nums' }}>{t.duration}</span>
      </button>
    );
  };

  const sectionLbl = (text) => (
    <p style={{
      fontSize:10, fontWeight:700, letterSpacing:'0.16em', textTransform:'uppercase',
      color:'var(--muted)', opacity:0.7, margin:'18px 6px 8px',
    }}>{text}</p>
  );

  return (
    <div onClick={onClose} role="dialog" aria-modal="true" aria-label="Queue"
      style={{
        position:'fixed', inset:0, zIndex:380,
        background:'color-mix(in srgb, var(--bg) 60%, rgba(0,0,0,0.5))',
        backdropFilter:'blur(8px)',
        display:'flex', justifyContent:'flex-end',
        animation:'overlayIn 0.18s ease',
      }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'var(--bg2)', borderLeft:'1px solid var(--border)',
        width:'100%', maxWidth:380,
        height:'100%',
        display:'flex', flexDirection:'column',
        animation:'drawerIn 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)',
        boxShadow:'-20px 0 60px rgba(0,0,0,0.5)',
      }}>
        {/* Header */}
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'20px 24px', borderBottom:'1px solid var(--border)',
        }}>
          <div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:18, letterSpacing:'-0.02em' }}>
              {lang === 'cs' ? 'Fronta' : 'Queue'}
            </div>
            <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>
              {playlist.length} {lang === 'cs' ? 'skladeb' : 'tracks'}
            </div>
          </div>
          <button onClick={onClose} aria-label="Close" style={{ color:'var(--muted)', padding:6 }}><CloseIco /></button>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflowY:'auto', padding:'10px 16px' }}>
          {currentTrack && (
            <>
              {sectionLbl(lang === 'cs' ? 'Přehrává se' : 'Now playing')}
              {renderRow(currentTrack, 'current')}
            </>
          )}
          {upcoming.length > 0 && (
            <>
              {sectionLbl(lang === 'cs' ? 'Další v řadě' : 'Up next')}
              {upcoming.map(t => renderRow(t, 'upcoming'))}
            </>
          )}
          {past.length > 0 && (
            <>
              {sectionLbl(lang === 'cs' ? 'Nedávno přehráno' : 'Recently played')}
              {past.map(t => renderRow(t, 'past'))}
            </>
          )}
          {!currentTrack && upcoming.length === 0 && past.length === 0 && (
            <div style={{ padding:'60px 20px', textAlign:'center', color:'var(--muted)', fontSize:13 }}>
              {lang === 'cs' ? 'Žádná fronta. Vyber skladbu pro přehrání.' : 'Empty queue. Pick a track to start.'}
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div style={{
          padding:'12px 20px', borderTop:'1px solid var(--border)',
          fontSize:11, color:'var(--muted)', opacity:0.6,
          display:'flex', gap:14, alignItems:'center',
        }}>
          <span style={{ display:'flex', gap:6, alignItems:'center' }}><kbd>Q</kbd> {lang === 'cs' ? 'fronta' : 'queue'}</span>
          <span style={{ display:'flex', gap:6, alignItems:'center' }}><kbd>Esc</kbd> {lang === 'cs' ? 'zavřít' : 'close'}</span>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { QueueDrawer });

// ==========================================
// FILE: extras.jsx
// ==========================================
// extras.jsx — Newsletter, public stats, comparison playground, donation widget
const { useState: __useS_ex, useEffect: __useE_ex, useMemo: __useM_ex } = React;

// ── Newsletter ──────────────────────────────────────────────────────────
function newsletterFormEndpoint(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['buttondown.com', 'buttondown.email'].includes(url.hostname) ||
        !/^\/api\/emails\/embed-subscribe\/[^/]+\/?$/.test(url.pathname) || url.username || url.password) return '';
    url.hostname = 'buttondown.com';
    return url.href;
  } catch { return ''; }
}

function NewsletterSection({ lang }) {
  const [ref, vis] = useInView();
  const [email, setEmail] = __useS_ex('');
  const [status, setStatus] = __useS_ex('idle'); // idle | invalid | offline | handoff
  const endpoint = newsletterFormEndpoint(window.NEWSLETTER_ENDPOINT);
  const cs = lang === 'cs';

  const onSubmit = (e) => {
    if (!endpoint || status === 'handoff') { e.preventDefault(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      e.preventDefault(); setStatus('invalid'); e.currentTarget.elements.email.focus(); return;
    }
    if (navigator.onLine === false) { e.preventDefault(); setStatus('offline'); return; }
    setEmail(email.trim());
    setStatus('handoff');
    // Buttondown requires a native form POST: its response handles errors,
    // CAPTCHA and double opt-in. Never infer acceptance from a popup or fetch.
  };

  return (
    <section style={{ padding:'80px 24px', background:'transparent' }}>
      <div ref={ref} className={`sea-panel panel-sheen fade-up${vis?' in-view':''}`} onPointerMove={moveSurfaceLight} style={{
        maxWidth:680, margin:'0 auto',
        padding:'44px 36px',
        border:'1px solid var(--border)',
        borderRadius:'var(--r)',
        background:'color-mix(in srgb, var(--a1) 4%, var(--card))',
        textAlign:'center',
        position:'relative', overflow:'hidden',
      }}>
        <div aria-hidden style={{
          position:'absolute', top:'-30%', right:'-10%', width:280, height:280,
          borderRadius:'50%',
          background:'radial-gradient(circle, var(--a1), transparent 70%)',
          opacity:0.12, filter:'blur(50px)', pointerEvents:'none',
        }} />

        <div style={{
          display:'inline-flex', alignItems:'center', gap:7,
          fontSize:11, fontWeight:700, letterSpacing:'0.16em', textTransform:'uppercase',
          color:'var(--a1)', marginBottom:16, position:'relative',
        }}>
          ⌁ {tx(lang,'newsletter_title')}
        </div>
        <p style={{ color:'var(--muted)', fontSize:16, marginBottom:22, position:'relative' }}>
          {tx(lang,'newsletter_desc')}
        </p>

        {!endpoint ? (
          <p role="status" style={{ color:'var(--muted)', fontSize:14 }}>
            {cs ? 'Odběr novinek je dočasně nedostupný. Zkus to prosím později.' : 'Newsletter signup is temporarily unavailable. Please try again later.'}
          </p>
        ) : (
          <form action={endpoint} method="post" target="_blank" rel="noopener" noValidate onSubmit={onSubmit} style={{
            display:'flex', gap:8, maxWidth:420, margin:'0 auto',
            flexWrap:'wrap', position:'relative',
          }}>
            <input
              id="nl-email"
              name="email"
              type="email" required
              autoComplete="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setStatus('idle'); }}
              placeholder={tx(lang,'newsletter_email')}
              aria-label={cs ? 'E-mail pro odběr novinek' : 'Email for the newsletter'}
              aria-invalid={status === 'invalid'} aria-describedby="nl-help nl-status"
              style={{
                flex:'1 1 220px', minWidth:0, padding:'12px 16px',
                background:'var(--card)',
                border:`1px solid ${status==='invalid' ? 'var(--a1)' : 'var(--border)'}`,
                borderRadius:50,
                color:'var(--text)', fontFamily:'inherit', fontSize:14,
                outline:'none', transition:'border-color 0.2s',
              }}
            />
            <input type="hidden" name="embed" value="1" />
            <button type="submit" disabled={status === 'handoff'} style={{
              padding:'12px 26px', borderRadius:50,
              background:'var(--a1)', color:'var(--bg)',
              fontWeight:600, fontSize:14, fontFamily:'inherit',
              border:'1px solid var(--a1)', cursor: status === 'handoff' ? 'default' : 'pointer',
              boxShadow:'0 0 20px var(--glow)',
              transition:'transform 0.15s',
            }}>
              {status === 'handoff' ? (cs ? 'Předáno k ověření' : 'Continue in new tab') : tx(lang,'newsletter_sub')}
            </button>
            <p id="nl-help" style={{ flexBasis:'100%', color:'var(--muted)', fontSize:13, lineHeight:1.6, marginTop:8 }}>
              {cs ? 'Přihlášení dokončíš u Buttondownu v novém okně. Odběr je potřeba potvrdit e-mailem.' : 'Complete signup with Buttondown in a new tab. Email confirmation is required.'}
            </p>
            <p id="nl-status" role="status" aria-live="polite" aria-atomic="true" style={{ flexBasis:'100%', color:'var(--text)', fontSize:14, lineHeight:1.6 }}>
              {status === 'invalid' && (cs ? 'Zadej platnou e-mailovou adresu.' : 'Enter a valid email address.')}
              {status === 'offline' && (cs ? 'Jsi offline. Připoj se k internetu a zkus to znovu.' : 'You are offline. Reconnect and try again.')}
              {status === 'handoff' && (cs ? 'Ověř výsledek v novém okně — tento web zatím přijetí odběru nepotvrzuje. Pokud se okno neotevřelo nebo nastala chyba, zkus to znovu.' : 'Check the result in the new tab — signup is not confirmed here. If the tab did not open or an error occurred, try again.')}
            </p>
            {status === 'handoff' && <button type="button" onClick={() => setStatus('idle')} style={{ margin:'0 auto', padding:'10px 16px', color:'var(--a1)', textDecoration:'underline' }}>
              {cs ? 'Zkusit znovu' : 'Try again'}
            </button>}
          </form>
        )}
      </div>
    </section>
  );
}

// ── Public stats / build log ────────────────────────────────────────────
function StatsSection({ lang }) {
  const [ref, vis] = useInView();
  const s = window.PUBLIC_STATS || {};
  const log = window.BUILD_LOG || [];

  const albumsCount = publishedAlbums().length;
  const appsCount = (window.APPS_DATA || []).filter(isLiveApp).length;
  const tracksCount = (window.TRACKS_DATA || []).filter(isPlayableTrack).length;
  const studiesCount = Object.keys(window.CASE_STUDIES || {}).length;

  return (
    <section style={{ padding:'90px 24px', background:'transparent' }}>
      <div ref={ref} className={`sea-panel fade-up${vis?' in-view':''}`} style={{ maxWidth:1100, margin:'0 auto' }}>
        <SubLabel>{tx(lang,'stats_title')}</SubLabel>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(140px, 1fr))', gap:14, marginBottom:42 }}>
          {[
            { num: albumsCount,  lbl: tx(lang,'stats_albums') },
            { num: appsCount,    lbl: tx(lang,'stats_apps') },
            { num: tracksCount,  lbl: tx(lang,'stats_tracks') },
            { num: studiesCount, lbl: tx(lang,'stats_studies') },
          ].map((m, i) => {
            const [r, v] = useCountUp(m.num || 0);
            return (
              <div key={i} ref={r} className="panel-sheen" onPointerMove={moveSurfaceLight} style={{
                padding:'24px 22px',
                background:'var(--card)',
                border:'1px solid var(--border)',
                borderRadius:'var(--r)',
                boxShadow:'var(--shadow-1)',
              }}>
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:38, fontWeight:800, color:'var(--a1)', lineHeight:1, marginBottom:8, letterSpacing:'-0.02em', fontVariantNumeric:'tabular-nums' }}>
                  {Math.round(v)}
                </div>
                <div style={{ fontSize:12, color:'var(--muted)', letterSpacing:'0.04em' }}>{m.lbl}</div>
              </div>
            );
          })}
        </div>

        <p style={{ fontSize:11, fontWeight:700, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--muted)', marginBottom:14, opacity:0.7 }}>
          {tx(lang,'stats_recent')}
        </p>
        <div className="panel-sheen" onPointerMove={moveSurfaceLight} style={{
          background:'var(--card)',
          border:'1px solid var(--border)',
          borderRadius:'var(--r)',
          padding:'4px 0',
        }}>
          {log.map((e, i) => (
            <div key={i} style={{
              display:'flex', alignItems:'baseline', gap:18,
              padding:'12px 22px',
              borderBottom: i < log.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <span style={{
                fontFamily:'ui-monospace, SF Mono, Consolas, monospace',
                fontSize:12, color:'var(--a1)',
                minWidth:70, fontVariantNumeric:'tabular-nums',
              }}>{e.date}</span>
              <span style={{ fontSize:14, color:'var(--text)', flex:1, lineHeight:1.5 }}>
                {lang === 'cs' ? e.cs : e.en}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Comparison playground ───────────────────────────────────────────────
function ComparisonSection({ lang }) {
  const [ref, vis] = useInView();
  const cfg = window.COMPARISON || { apps:[], rows:[], data:{} };
  const apps = __useM_ex(() => {
    const all = window.APPS_DATA || [];
    return cfg.apps.map(id => all.find(a => a.id === id)).filter(a => a && isLiveApp(a));
  }, []);

  if (!apps.length) return null;

  const renderCell = (val) => {
    if (val === true)  return <span style={{ color:'#4ade80', fontWeight:700 }}>✓</span>;
    if (val === false) return <span style={{ color:'var(--muted)', opacity:0.5 }}>—</span>;
    if (val && typeof val === 'object' && (val.cs || val.en)) return <span style={{ color:'var(--text)' }}>{lang==='cs'?val.cs:val.en}</span>;
    return <span style={{ color:'var(--text)' }}>{val}</span>;
  };

  return (
    <section style={{ padding:'90px 24px', background:'transparent' }}>
      <div ref={ref} className={`sea-panel fade-up${vis?' in-view':''}`} style={{ maxWidth:1000, margin:'0 auto' }}>
        <SectionLabel color="a2" num="03">{tx(lang,'compare_title')}</SectionLabel>
        <p style={{ color:'var(--muted)', fontSize:16, marginBottom:36 }}>
          {lang === 'cs' ? 'Porovnej dostupné aplikace' : 'Compare available apps'}
        </p>

        <div className="panel-sheen" onPointerMove={moveSurfaceLight} style={{ overflow:'hidden', border:'1px solid var(--border)', borderRadius:'var(--r)', background:'var(--card)' }}>
          <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:520 }}>
            <thead>
              <tr>
                <th style={{ padding:'18px 20px', textAlign:'left', fontSize:11, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--muted)', opacity:0.7, borderBottom:'1px solid var(--border)' }}>
                  {/* spacer */}
                </th>
                {apps.map(a => (
                  <th key={a.id} style={{ padding:'16px 20px', textAlign:'left', borderBottom:'1px solid var(--border)', verticalAlign:'top' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{
                        width:32, height:32, borderRadius:8, flexShrink:0,
                        background:`linear-gradient(135deg, ${a.color}28, ${a.color}50)`,
                        border:`1px solid ${a.color}40`,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:13, color:a.color,
                      }}>{a.name[0]}</div>
                      <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, color:'var(--text)' }}>{a.name}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cfg.rows.map((r, ri) => (
                <tr key={r.key}>
                  <th scope="row" style={{
                    padding:'14px 20px', fontSize:13, color:'var(--muted)',
                    borderBottom: ri < cfg.rows.length - 1 ? '1px solid var(--border)' : 'none',
                    width:'30%',
                    textAlign:'left', fontWeight:'normal',
                  }}>{lang === 'cs' ? r.cs : r.en}</th>
                  {apps.map(a => (
                    <td key={a.id} style={{
                      padding:'14px 20px', fontSize:14,
                      borderBottom: ri < cfg.rows.length - 1 ? '1px solid var(--border)' : 'none',
                    }}>
                      {renderCell(cfg.data[a.id]?.[r.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Donation widget (inline button) ────────────────────────────────────
function DonationButton({ lang }) {
  const u = window.KOFI_USERNAME;
  if (!u) {
    // Placeholder card when no Ko-fi configured yet
    return (
      <div style={{
        display:'inline-flex', alignItems:'center', gap:10,
        padding:'10px 20px', borderRadius:50,
        border:'1px dashed var(--border)', color:'var(--muted)',
        fontSize:13, opacity:0.6,
      }}>
        ☕ {tx(lang,'donate_label')} <span style={{ fontSize:10, fontFamily:'ui-monospace,monospace', opacity:0.7 }}>(soon)</span>
      </div>
    );
  }
  return (
    <a href={`https://ko-fi.com/${u}`} target="_blank" rel="noopener noreferrer" style={{
      display:'inline-flex', alignItems:'center', gap:10,
      padding:'12px 24px', borderRadius:50,
      background:'#29abe0', color:'#fff',
      fontWeight:600, fontSize:14, fontFamily:'inherit',
      boxShadow:'0 4px 20px rgba(41,171,224,0.3)',
      transition:'transform 0.2s',
    }}
    onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
    onMouseLeave={e => e.currentTarget.style.transform='none'}>
      ☕ {tx(lang,'donate_label')}
    </a>
  );
}

Object.assign(window, { NewsletterSection, StatsSection, ComparisonSection, DonationButton });

// ==========================================
// FILE: search.jsx
// ==========================================
// search.jsx — Global Cmd+K search overlay across apps, albums, tracks, case studies
const { useState: __useS_sr, useEffect: __useE_sr, useRef: __useR_sr, useMemo: __useM_sr } = React;

function SearchOverlay({ lang, onClose, onPlay }) {
  const [query, setQuery] = __useS_sr('');
  const [activeIdx, setActiveIdx] = __useS_sr(0);
  const inputRef = __useR_sr(null);

  __useE_sr(() => { inputRef.current?.focus(); }, []);

  // Build index once per overlay open
  const index = __useM_sr(() => {
    const apps = (window.APPS_DATA || []).map(a => ({
      type: 'app',
      id: `app-${a.id}`,
      title: a.name,
      sub: lang === 'cs' ? a.cs : a.en,
      tag: a.platform,
      color: a.color,
      hay: `${a.name} ${a.cs} ${a.en} ${a.platform}`.toLowerCase(),
      action: () => {
        window.location.hash = `app=${slugify(a.name)}`;
      },
    }));
    const albums = publishedAlbums().map(al => ({
      type: 'album',
      id: `album-${al.id}`,
      title: al.title,
      sub: al.genre,
      tag: `${(window.TRACKS_DATA || []).filter(t => t.album === al.id && isPlayableTrack(t)).length} ${lang === 'cs' ? 'skladeb' : 'tracks'} · ${al.year}`,
      hay: `${al.title} ${al.genre} ${al.cs} ${al.en}`.toLowerCase(),
      g1: al.g1, g2: al.g2,
      action: () => { window.location.hash = `album=${al.id}`; },
    }));
    const tracks = (window.TRACKS_DATA || []).filter(isPlayableTrack).map(t => {
      const al = (window.ALBUMS || []).find(a => a.id === t.album);
      return {
        type: 'track',
        id: `track-${t.id}`,
        title: t.title,
        sub: al?.title || '',
        tag: t.duration,
        hay: `${t.title} ${al?.title || ''} ${al?.genre || ''}`.toLowerCase(),
        g1: al?.g1, g2: al?.g2,
        action: () => {
          if (onPlay) onPlay(t, (window.TRACKS_DATA || []).filter(isPlayableTrack));
          history.replaceState(null, '', `#track=${t.id}`);
        },
      };
    });
    const cs = Object.entries(window.CASE_STUDIES || {}).map(([appId, url]) => {
      const a = (window.APPS_DATA || []).find(x => x.id === Number(appId));
      if (!a) return null;
      return {
        type: 'case-study',
        id: `cs-${appId}`,
        title: a.name,
        sub: tx(lang, 'cs_label'),
        tag: '★',
        color: a.color,
        hay: `${a.name} case study ${a.cs} ${a.en}`.toLowerCase(),
        action: () => { window.location.href = url; },
      };
    }).filter(Boolean);
    return [...apps, ...cs, ...albums, ...tracks];
  }, [lang]);

  const results = __useM_sr(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 10);
    const matches = index.filter(item => item.hay.includes(q));
    // Score by: prefix match in title > substring in title > else
    matches.sort((a, b) => {
      const at = a.title.toLowerCase();
      const bt = b.title.toLowerCase();
      const ap = at.startsWith(q) ? 0 : at.includes(q) ? 1 : 2;
      const bp = bt.startsWith(q) ? 0 : bt.includes(q) ? 1 : 2;
      return ap - bp;
    });
    return matches.slice(0, 12);
  }, [query, index]);

  __useE_sr(() => { setActiveIdx(0); }, [query]);

  __useE_sr(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(results.length - 1, i + 1)); }
      else if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx(i => Math.max(0, i - 1)); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const r = results[activeIdx];
        if (r) { r.action(); onClose(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [results, activeIdx, onClose]);

  const typeLabel = {
    app: lang === 'cs' ? 'Aplikace' : 'App',
    album: lang === 'cs' ? 'Album' : 'Album',
    track: lang === 'cs' ? 'Skladba' : 'Track',
    'case-study': lang === 'cs' ? 'Koncept' : 'Concept',
  };
  const typeColor = {
    app: 'var(--a1)',
    album: 'var(--a2)',
    track: 'var(--a1)',
    'case-study': 'var(--a2)',
  };

  return (
    <div onClick={onClose} role="dialog" aria-modal="true" aria-label="Search"
      style={{
        position:'fixed', inset:0, zIndex:400,
        background:'color-mix(in srgb, var(--bg) 60%, rgba(0,0,0,0.6))', backdropFilter:'blur(10px)',
        display:'flex', alignItems:'flex-start', justifyContent:'center', paddingTop:'15vh',
        animation:'overlayIn 0.16s ease',
      }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'var(--bg2)', border:'1px solid var(--border)',
        borderRadius:'var(--r)',
        width:'100%', maxWidth:560, margin:'0 20px',
        boxShadow:'0 30px 80px rgba(0,0,0,0.6)',
        animation:'overlayPop 0.2s ease',
        overflow:'hidden', display:'flex', flexDirection:'column',
      }}>
        {/* Input row */}
        <div style={{
          display:'flex', alignItems:'center', gap:12,
          padding:'18px 22px', borderBottom:'1px solid var(--border)',
        }}>
          <SearchIco />
          <input
            ref={inputRef}
            id="search-input"
            name="search"
            type="text"
            autoComplete="off"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={lang === 'cs' ? 'Hledat aplikace, alba, skladby…' : 'Search apps, albums, tracks…'}
            aria-label="Search"
            style={{
              flex:1, border:'none', outline:'none', background:'transparent',
              color:'var(--text)', fontSize:16, fontFamily:'inherit',
            }}
          />
          <kbd>Esc</kbd>
        </div>

        {/* Results */}
        <div style={{ overflowY:'auto', maxHeight:'min(60vh, 480px)', padding:'8px' }}>
          {results.length === 0 ? (
            <div style={{ padding:'40px 20px', textAlign:'center', color:'var(--muted)', fontSize:14 }}>
              {lang === 'cs' ? 'Nic nenalezeno.' : 'No results.'}
            </div>
          ) : results.map((r, i) => (
            <button key={r.id}
              onClick={() => { r.action(); onClose(); }}
              onMouseEnter={() => setActiveIdx(i)}
              style={{
                width:'100%', display:'flex', alignItems:'center', gap:12,
                padding:'10px 14px', borderRadius:8, textAlign:'left',
                background: i === activeIdx ? 'color-mix(in srgb, var(--a1) 12%, transparent)' : 'transparent',
                border:`1px solid ${i === activeIdx ? 'color-mix(in srgb, var(--a1) 30%, transparent)' : 'transparent'}`,
                transition:'all 0.1s', marginBottom:2,
              }}>
              {/* Avatar */}
              <div style={{
                width:34, height:34, borderRadius:7, flexShrink:0,
                background: r.type === 'track'
                  ? `url("${(window.trackArt || (()=>'')) (Number((r.id||'').split('-')[1]) || 1, {g1:r.g1, g2:r.g2})}") center/cover`
                  : r.g1 ? `linear-gradient(135deg, ${r.g1}, ${r.g2})`
                  : r.color ? `linear-gradient(135deg, ${r.color}28, ${r.color}50)`
                  : 'var(--card)',
                border: r.color ? `1px solid ${r.color}40` : '1px solid var(--border)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:13,
                color: r.color || 'var(--muted)',
              }}>{r.type === 'track' ? '' : r.title[0]}</div>
              {/* Title + sub */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:14, fontWeight:600, color:'var(--text)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{r.title}</div>
                <div style={{ fontSize:12, color:'var(--muted)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{r.sub}</div>
              </div>
              {/* Type pill */}
              <span style={{
                fontSize:10, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase',
                padding:'3px 8px', borderRadius:20,
                background: `color-mix(in srgb, ${typeColor[r.type]} 12%, transparent)`,
                color: typeColor[r.type],
                border: `1px solid color-mix(in srgb, ${typeColor[r.type]} 30%, transparent)`,
                flexShrink:0,
              }}>{typeLabel[r.type]}</span>
              {r.tag && r.type === 'track' && (
                <span style={{ fontSize:11, color:'var(--muted)', flexShrink:0, fontVariantNumeric:'tabular-nums' }}>{r.tag}</span>
              )}
            </button>
          ))}
        </div>

        {/* Hint footer */}
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'10px 16px', borderTop:'1px solid var(--border)',
          fontSize:11, color:'var(--muted)', opacity:0.7,
        }}>
          <div style={{ display:'flex', gap:14, alignItems:'center' }}>
            <span style={{ display:'flex', gap:5, alignItems:'center' }}><kbd>↑↓</kbd> navigate</span>
            <span style={{ display:'flex', gap:5, alignItems:'center' }}><kbd>↵</kbd> open</span>
          </div>
          <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { SearchOverlay });

// ==========================================
// FILE: app.jsx
// ==========================================
// app.jsx — App root. Wires sections + global state.
// Depends on shared.jsx, nav-hero.jsx, apps-music.jsx, player-contact.jsx (window globals).
const { useState: __useS_app, useEffect: __useE_app, useCallback: __useC_app, useMemo: __useM_app, useRef: __useR_app } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{ theme:'ember', mode:'auto' }/*EDITMODE-END*/;

// Výzva k instalaci PWA. Chrome/Android/desktop přes zachycený `beforeinstallprompt`
// (stashnutý early v index.html do window.__jwBIP); iOS Safari dostane manuální hint
// (tam beforeinstallprompt neexistuje). Skryje se, když appka už běží standalone,
// a po zavření se 14 dní neukáže.
function InstallPrompt({ lang, hasPlayer }) {
  const [show, setShow] = __useS_app(false);
  const [ios, setIos]   = __useS_app(false);

  __useE_app(() => {
    let standalone = false;
    try { standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; } catch {}
    if (standalone) return;
    try {
      const d = localStorage.getItem('jw_install_dismissed');
      if (d && Date.now() - Number(d) < 1209600000) return; // 14 dní
    } catch {}

    const ua = navigator.userAgent || '';
    const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /safari/i.test(ua) && !/(crios|fxios|edgios|chrome|android)/i.test(ua);
    if (isIOS && isSafari) {
      const t = setTimeout(() => setIos(true), 2500);
      return () => clearTimeout(t);
    }

    if (window.__jwBIP) setShow(true);
    const onBip  = () => setShow(true);
    const onInst = () => { setShow(false); setIos(false); };
    window.addEventListener('jw-bip', onBip);
    window.addEventListener('jw-appinstalled', onInst);
    window.addEventListener('appinstalled', onInst);
    return () => {
      window.removeEventListener('jw-bip', onBip);
      window.removeEventListener('jw-appinstalled', onInst);
      window.removeEventListener('appinstalled', onInst);
    };
  }, []);

  const dismiss = () => {
    setShow(false); setIos(false);
    try { localStorage.setItem('jw_install_dismissed', String(Date.now())); } catch {}
  };
  const install = async () => {
    const e = window.__jwBIP;
    if (!e) { setShow(false); return; }
    try { e.prompt(); await e.userChoice; } catch {}
    window.__jwBIP = null; setShow(false);
  };

  if (!show && !ios) return null;
  const en = lang === 'en';
  const card = {
    position:'fixed', bottom: hasPlayer ? 150 : 24, left:'50%', transform:'translateX(-50%)',
    zIndex:240, width:'min(440px, calc(100vw - 28px))',
    display:'flex', alignItems:'center', gap:13, padding:'12px 14px',
    background:'color-mix(in srgb, var(--bg) 90%, transparent)',
    backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)',
    border:'1px solid var(--border)', borderRadius:18,
    boxShadow:'0 14px 50px rgba(0,0,0,0.5)', animation:'overlayPop 0.25s ease',
  };
  return (
    <div role="region" aria-label={en ? 'Install app' : 'Instalace aplikace'} style={card}>
      <img src="/icons/icon-192.png" alt="" width="46" height="46" style={{ borderRadius:11, flexShrink:0 }} />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontWeight:700, fontSize:15, color:'var(--text)', letterSpacing:'-0.01em' }}>
          {en ? 'Install the app' : 'Nainstaluj si appku'}
        </div>
        {ios ? (
          <div style={{ fontSize:12.5, color:'var(--muted)', display:'flex', alignItems:'center', gap:5, flexWrap:'wrap', marginTop:2 }}>
            <span>{en ? 'Tap' : 'Ťukni na'}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--a1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>
            </svg>
            <span>{en ? 'and “Add to Home Screen”.' : 'a zvol „Přidat na plochu".'}</span>
          </div>
        ) : (
          <div style={{ fontSize:12.5, color:'var(--muted)', marginTop:2 }}>
            {en ? 'Home-screen access, works offline.' : 'Přístup z plochy, funguje i offline.'}
          </div>
        )}
      </div>
      {!ios && (
        <button onClick={install} style={{ padding:'9px 16px', background:'var(--a1)', color:'var(--bg)', border:'none', borderRadius:50, fontWeight:700, fontSize:13.5, cursor:'pointer', whiteSpace:'nowrap', flexShrink:0 }}>
          {en ? 'Install' : 'Instalovat'}
        </button>
      )}
      <button onClick={dismiss} aria-label={en ? 'Dismiss' : 'Zavřít'} style={{ background:'none', border:'none', color:'var(--muted)', fontSize:18, lineHeight:1, cursor:'pointer', padding:'2px 4px', flexShrink:0, alignSelf:'flex-start' }}>✕</button>
    </div>
  );
}

function App() {
  const [tw, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [lang, setLang] = __useS_app(() => {
    try {
      const saved = localStorage.getItem('jw_lang');
      if (saved === 'cs' || saved === 'en') return saved;
    } catch {}
    try {
      return navigator.language?.toLowerCase().startsWith('cs') ? 'cs' : 'en';
    } catch { return 'cs'; }
  });
  const [playerTrack, setPlayerTrack] = __useS_app(null);
  const [playlist, setPlaylist] = __useS_app([]);
  const [playing, setPlaying] = __useS_app(false);
  const [initialPos, setInitialPos] = __useS_app(0);
  const [restoring, setRestoring] = __useS_app(false);
  const [selectedApp, setSelectedApp] = __useS_app(null);
  const appOriginRef = __useR_app(null);
  const appTransitionRef = __useR_app(null);
  const [playerExpanded, setPlayerExpanded] = __useS_app(false);
  const albumOriginRef = __useR_app(null);
  const [showShortcuts, setShowShortcuts] = __useS_app(false);
  const [showSearch, setShowSearch] = __useS_app(false);
  const [shuffle, setShuffle] = __useS_app(() => {
    try { return localStorage.getItem('jw_shuffle') === '1'; } catch { return false; }
  });
  const [repeat, setRepeat] = __useS_app(() => {
    try { const v = localStorage.getItem('jw_repeat'); return (v === 'all' || v === 'one') ? v : 'off'; } catch { return 'off'; }
  });
  const [toast, setToast] = __useS_app(null);
  const [showQueue, setShowQueue] = __useS_app(false);
  const historyRef = __useR_app([]);
  // 3D svět: o tom, jestli běží, se rozhoduje hned při prvním vykreslení, aby stránka neposkočila.
  const [sea, setSea] = __useS_app(seaPossible);
  const seaAnchorRef = __useR_app(null);
  React.useLayoutEffect(() => {
    document.documentElement.classList.toggle('sea3d', sea);
    const a = seaAnchorRef.current; seaAnchorRef.current = null;
    if (a) window.scrollBy({ top:a.el.getBoundingClientRect().top - a.top, behavior:'instant' });
  }, [sea]);
  __useE_app(() => { document.documentElement.classList.toggle('has-player', !!playerTrack); document.documentElement.classList.toggle('is-playing', !!playerTrack && playing); }, [!!playerTrack, playing]); // is-playing rozhýbe moře tam, kde není k dispozici rozbor zvuku
  // Selže-li 3D během prohlížení, let zmizí a čtenář zůstane u stejného oddílu.
  const leaveSea = __useC_app(() => {
    const above = id => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.6;
    const id = above('contact') ? 'contact' : above('music') ? 'music' : above('apps') || above('ostrovy') ? 'apps' : '';
    const el = document.getElementById(id);
    seaAnchorRef.current = el ? { el, top:above(id) ? el.getBoundingClientRect().top : 82 } : null;
    setSea(false);
  }, []);

  __useE_app(() => { try { localStorage.setItem('jw_shuffle', shuffle ? '1' : '0'); } catch {} }, [shuffle]);
  __useE_app(() => { try { localStorage.setItem('jw_repeat', repeat); } catch {} }, [repeat]);

  // Theme + mode (sync to localStorage so case-study pages can read it)
  __useE_app(() => {
    applyMode(tw.mode);
    applyTheme(tw.theme, resolveMode(tw.mode));
    try { localStorage.setItem('jw_mode', tw.mode || 'auto'); } catch {}
  }, [tw.theme, tw.mode]);

  // Live-react to OS scheme changes when mode is 'auto'
  __useE_app(() => {
    if (tw.mode !== 'auto') return;
    let mql;
    try {
      mql = window.matchMedia('(prefers-color-scheme: light)');
      const fn = () => { applyMode('auto'); applyTheme(tw.theme, resolveMode('auto')); };
      mql.addEventListener?.('change', fn);
      return () => mql.removeEventListener?.('change', fn);
    } catch {}
  }, [tw.mode, tw.theme]);

  // Persist language + sync <html lang>
  __useE_app(() => {
    try { localStorage.setItem('jw_lang', lang); } catch {}
    document.documentElement.lang = lang;
  }, [lang]);

  // Restore last-played track (paused) on mount
  __useE_app(() => {
    try {
      const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      const tracks = (window.TRACKS_DATA || []).filter(isPlayableTrack);
      const t = tracks.find(x => x.id === s.trackId);
      if (t) {
        setPlayerTrack(t);
        setPlaylist(tracks);
        setInitialPos(s.position || 0);
        setRestoring(true);
        setTimeout(() => setRestoring(false), 2800);
      }
    } catch {}
  }, []);

  // Global '?' to toggle shortcuts overlay; 'L' to toggle language; Cmd/Ctrl+K to open search
  __useE_app(() => {
    const onKey = (e) => {
      // Cmd+K / Ctrl+K is intercepted globally (works even in inputs)
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault(); setShowSearch(s => !s); return;
      }
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === '?' || (e.key === '/' && e.shiftKey)) { e.preventDefault(); setShowShortcuts(s => !s); }
      else if (e.key === 'Escape' && showShortcuts) setShowShortcuts(false);
      else if (e.key === 'l' || e.key === 'L') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        setLang(l => l === 'cs' ? 'en' : 'cs');
      }
      else if (e.key === 'q' || e.key === 'Q') {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (playlist.length || playerTrack) setShowQueue(s => !s);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showShortcuts, playlist, playerTrack]);

  const handlePlay = __useC_app((track, pl) => {
    if (playerTrack) historyRef.current = [...historyRef.current, playerTrack].slice(-30);
    setPlayerTrack(track); setPlaylist(pl || []); setPlaying(true); setInitialPos(0);
  }, [playerTrack]);

  const currentIdx = __useM_app(() => playlist.findIndex(t => t.id === playerTrack?.id), [playerTrack, playlist]);
  // Čistě spočítá další skladbu (bez vedlejších efektů). Sdílené mezi tlačítkem
  // „další", zámkovou obrazovkou a automatickým přechodem v přehrávači, ať se
  // všichni shodnou na téže skladbě (důležité hlavně u shuffle).
  const pickNextTrack = __useC_app(() => {
    if (!playlist.length) return null;
    if (shuffle && playlist.length > 1) {
      let next; do { next = Math.floor(Math.random() * playlist.length); } while (next === currentIdx);
      return playlist[next];
    }
    if (currentIdx >= 0 && currentIdx < playlist.length - 1) return playlist[currentIdx + 1];
    if (repeat === 'all') return playlist[0];
    return null;
  }, [currentIdx, playlist, shuffle, repeat]);
  const handleNext = __useC_app((explicit) => {
    // `explicit` = skladbu už vybral přehrávač (auto-přechod) → použij ji, ať se
    // UI shoduje s tím, co reálně začalo hrát. Jinak vyber standardně.
    const t = (explicit && explicit.id != null) ? explicit : pickNextTrack();
    if (!t) return;
    if (playerTrack) historyRef.current = [...historyRef.current, playerTrack].slice(-30);
    setPlayerTrack(t); setPlaying(true); setInitialPos(0);
  }, [pickNextTrack, playerTrack]);
  const handlePrev = __useC_app(() => {
    if (!playlist.length) return;
    // First try going back in history (especially important in shuffle mode)
    if (historyRef.current.length > 0) {
      const prev = historyRef.current[historyRef.current.length - 1];
      historyRef.current = historyRef.current.slice(0, -1);
      setPlayerTrack(prev); setPlaying(true); setInitialPos(0);
      return;
    }
    if (currentIdx > 0) { setPlayerTrack(playlist[currentIdx - 1]); setPlaying(true); setInitialPos(0); }
  }, [currentIdx, playlist]);

  // Handle URL hash for sharing: #track=<id> / #album=<id> / &t=<seconds> / #app=<slug>
  __useE_app(() => {
    const applyHash = () => {
      appTransitionRef.current?.skipTransition();
      appOriginRef.current = null;
      const h = window.location.hash || '';
      const trackMatch = h.match(/track=(\d+)/);
      const albumMatch = h.match(/album=([\w-]+)/);
      const tMatch = h.match(/t=(\d+(?:\.\d+)?)/);
      const appMatch = h.match(/app=([\w-]+)/);
      const startAt = tMatch ? parseFloat(tMatch[1]) : 0;
      const tracks = (window.TRACKS_DATA || []).filter(isPlayableTrack);
      const apps = window.APPS_DATA || [];
      
      if (appMatch) {
        const a = findApp(apps, appMatch[1]);
        if (a) {
          setSelectedApp(a);
        } else {
          setSelectedApp(null);
        }
      } else {
        setSelectedApp(null);
      }

      if (trackMatch) {
        const t = tracks.find(x => x.id === Number(trackMatch[1]));
        if (t) { setPlayerTrack(t); setPlaylist(tracks); setPlaying(false); setInitialPos(startAt); }
      } else if (albumMatch) {
        const filtered = tracks.filter(t => t.album === albumMatch[1]);
        if (filtered.length) { setPlayerTrack(filtered[0]); setPlaylist(filtered); setPlaying(false); setInitialPos(startAt); }
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const handleShare = __useC_app(async (withTime) => {
    if (!playerTrack) return;
    const audio = document.querySelector('audio') || null;
    const t = withTime && audio ? Math.floor(audio.currentTime) : 0;
    const url = `${location.origin}${location.pathname}#track=${playerTrack.id}${t > 1 ? `&t=${t}` : ''}`;
    const album = (window.ALBUMS || []).find(a => a.id === playerTrack.album);
    const shareData = { title: playerTrack.title, text: `${playerTrack.title} — ${album?.title || ''}${t > 1 ? ` @ ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}` : ''}`, url };
    try {
      if (navigator.share) { await navigator.share(shareData); }
      else { await navigator.clipboard.writeText(url); setToast(withTime ? 'Link with timestamp copied' : 'Link copied'); setTimeout(() => setToast(null), 2200); }
    } catch {}
  }, [playerTrack]);

  const handleShareApp = __useC_app(async (app) => {
    const url = `${location.origin}${location.pathname}#app=${slugify(app.name)}`;
    const shareData = {
      title: app.name,
      text: lang === 'cs' ? app.cs : app.en,
      url
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(url);
        setToast(lang === 'cs' ? 'Odkaz zkopírován do schránky' : 'Link copied to clipboard');
        setTimeout(() => setToast(null), 2200);
      }
    } catch (e) {}
  }, [lang]);

  const handleClose = __useC_app(() => {
    setPlayerTrack(null); setPlaying(false);
    setPlayerExpanded(false); albumOriginRef.current = null;
    try { localStorage.removeItem(PLAYER_STORAGE_KEY); } catch {}
    if (location.hash.match(/track=|album=/)) history.replaceState(null, '', location.pathname);
  }, []);
  const transitionAppModal = __useC_app((card, update, opening, name = 'app-detail-panel', afterCommit) => {
    const commit = () => { ReactDOM.flushSync(update); afterCommit?.(); };
    if (appTransitionRef.current) {
      appTransitionRef.current.skipTransition();
      commit();
      return;
    }
    const rect = card?.isConnected ? card.getBoundingClientRect() : null;
    const visible = rect && rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight;
    if (!visible || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      commit();
      return;
    }
    const root = document.documentElement;
    root.classList.add('app-detail-transition');
    if (opening) card.style.viewTransitionName = name;
    const transition = document.startViewTransition(() => {
      if (opening) card.style.viewTransitionName = '';
      commit();
      if (!opening && card.isConnected) card.style.viewTransitionName = name;
    });
    appTransitionRef.current = transition;
    // A skipped visual transition must never prevent the modal state update.
    transition.ready.catch(() => {});
    const finish = () => {
      card.style.viewTransitionName = '';
      root.classList.remove('app-detail-transition');
      if (appTransitionRef.current === transition) appTransitionRef.current = null;
    };
    transition.finished.then(finish, finish);
  }, []);

  const handleOpenAppModal = __useC_app((app, card) => {
    appOriginRef.current = { card, hash:location.hash, x:window.scrollX, y:window.scrollY };
    card.focus({ preventScroll:true });
    transitionAppModal(card, () => {
      setSelectedApp(app);
      history.pushState(null, '', `#app=${slugify(app.name)}`);
    }, true);
  }, [transitionAppModal]);

  const handleCloseAppModal = __useC_app(() => {
    const origin = appOriginRef.current;
    transitionAppModal(origin?.card, () => {
      setSelectedApp(null);
      if (location.hash.match(/app=/)) history.replaceState(null, '', location.pathname + location.search + (origin?.hash || ''));
      appOriginRef.current = null;
    }, false, 'app-detail-panel', () => {
      if (origin) window.scrollTo({ left:origin.x, top:origin.y, behavior:'instant' });
    });
  }, [transitionAppModal]);

  const handleOpenAlbum = __useC_app((album, card) => {
    const tracks = (window.TRACKS_DATA || []).filter(t => t.album === album.id && isPlayableTrack(t));
    if (!tracks.length) return;
    albumOriginRef.current = { card, x:window.scrollX, y:window.scrollY };
    card.focus({ preventScroll:true });
    // Start audio from the original user gesture, independently of the visual transition.
    if (playerTrack?.album === album.id) { setPlaylist(tracks); setPlaying(true); }
    else handlePlay(tracks[0], tracks);
    transitionAppModal(card, () => setPlayerExpanded(true), true, 'album-player-cover');
  }, [playerTrack, handlePlay, transitionAppModal]);

  // Loď pustí album jen ve spodní liště, aby moře zůstalo vidět. Další klepnutí hudbu pozastaví nebo zase pustí.
  const handleBoat = __useC_app(album => {
    const tracks = (window.TRACKS_DATA || []).filter(t => t.album === album.id && isPlayableTrack(t));
    if (!tracks.length) return;
    if (playerTrack?.album === album.id) setPlaying(p => !p); else handlePlay(tracks[0], tracks);
  }, [playerTrack, handlePlay]);
  const boatPlaying = playing ? playerTrack?.album : null;

  const handlePlayerExpanded = __useC_app(value => {
    const next = typeof value === 'function' ? value(playerExpanded) : value;
    if (next) { albumOriginRef.current = null; setPlayerExpanded(true); return; }
    const origin = albumOriginRef.current;
    transitionAppModal(origin?.card, () => {
      setPlayerExpanded(false);
      albumOriginRef.current = null;
    }, false, 'album-player-cover', () => {
      if (origin) {
        window.scrollTo({ left:origin.x, top:origin.y, behavior:'instant' });
        if (origin.card.isConnected) origin.card.focus({ preventScroll:true });
      }
    });
  }, [playerExpanded, transitionAppModal]);

  __useE_app(() => () => {
    appTransitionRef.current?.skipTransition();
  }, []);

  return (
    <div style={{ minHeight:'100vh', paddingBottom: playerTrack ? 130 : 0, position:'relative', animation:'jwFade 0.25s ease' }}>
      {sea ? <SeaWorld lang={lang} onFail={leaveSea} hold={!!(selectedApp || playerExpanded || showSearch || showShortcuts)} /> : <BackgroundFX />}
      <Nav lang={lang} setLang={setLang} mode={tw.mode || 'auto'} setMode={(v) => setTweak('mode', v)} />
      <main>
        <Hero lang={lang} sea={sea} onPlay={handlePlay} onBoat={handleBoat} boatPlaying={boatPlaying} />
        {/* data-stop = zastávky kamery 3D světa, bez něj jsou obaly prázdné a stránka vypadá jako dřív. */}
        {sea && <SeaMusic lang={lang} onBoat={handleBoat} boatPlaying={boatPlaying} />}
        {sea && <SeaFlight lang={lang} onOpen={handleOpenAppModal} />}
        <div data-stop="vse">
          <AppsSection lang={lang} onOpen={handleOpenAppModal} />
          <MusicSection lang={lang} onPlay={handlePlay} onToggle={() => setPlaying(p => !p)} onOpenAlbum={handleOpenAlbum} currentTrack={playerTrack} playing={playing} />
          <ComparisonSection lang={lang} />
          <StatsSection lang={lang} />
          <NewsletterSection lang={lang} />
        </div>
        <div data-stop="kontakt">
          {sea && <div id="majak" className="sea-window" data-sea />}
          <ContactSection lang={lang} />
        </div>
      </main>
      <Footer lang={lang} />

      {playerTrack && (
        <AudioPlayer
          track={playerTrack} playlist={playlist}
          isPlaying={playing} setIsPlaying={setPlaying}
          onPrev={handlePrev} onNext={handleNext} getNext={pickNextTrack}
          onClose={handleClose}
          initialPosition={initialPos}
          restoring={restoring}
          shuffle={shuffle} setShuffle={setShuffle}
          repeat={repeat} setRepeat={setRepeat}
          onShare={handleShare}
          lang={lang}
          expanded={playerExpanded} setExpanded={handlePlayerExpanded}
        />
      )}

      {toast && (
        <div role="status" aria-live="polite" style={{
          position:'fixed', bottom: playerTrack ? 145 : 32, left:'50%', transform:'translateX(-50%)',
          zIndex:250, padding:'10px 18px',
          background:'color-mix(in srgb, var(--bg) 92%, transparent)',
          backdropFilter:'blur(20px)',
          border:'1px solid var(--border)',
          borderRadius:50, fontSize:13, color:'var(--text)', fontWeight:500,
          boxShadow:'0 10px 40px rgba(0,0,0,0.4)',
          animation:'overlayPop 0.2s ease',
        }}>{toast}</div>
      )}

      <button className="kbd-hint" aria-label="Klávesové zkratky" title="Klávesové zkratky (?)"
        style={{ bottom: playerTrack ? 145 : 24 }} onClick={() => setShowShortcuts(true)}>?</button>

      <InstallPrompt lang={lang} hasPlayer={!!playerTrack} />

      {selectedApp && (
        <AppDetailModal
          app={selectedApp}
          lang={lang}
          onClose={handleCloseAppModal}
          onShare={() => handleShareApp(selectedApp)}
        />
      )}

      {showShortcuts && <ShortcutsOverlay lang={lang} onClose={() => setShowShortcuts(false)} />}
      {showSearch    && <SearchOverlay    lang={lang} onClose={() => setShowSearch(false)} onPlay={handlePlay} />}
      {showQueue     && <QueueDrawer      lang={lang} onClose={() => setShowQueue(false)} playlist={playlist} currentTrack={playerTrack} history={historyRef.current} onPlay={(t) => { handlePlay(t, playlist); setShowQueue(false); }} />}

      <TweaksPanel>
        <TweakSection label="Vzhled" />
        <TweakRadio label="Režim" value={tw.mode || 'auto'}
          options={['auto','light','dark']}
          onChange={v => setTweak('mode', v)} />
        <TweakRadio label="Téma" value={tw.theme}
          options={['ember','velvet','desert']}
          onChange={v => setTweak('theme', v)} />
      </TweaksPanel>
    </div>
  );
}

// Root wrapper — když supabase-data.js načte čerstvý obsah ze sítě, přerenderuje
// celý strom (změna `key`), takže komponenty znovu přečtou aktualizované window globály.
function Root() {
  const [v, setV] = __useS_app(() => window.__jwContentVersion || 0);
  __useE_app(() => {
    window.__jwAppReady?.();
    const onUpd = () => setV(window.__jwContentVersion || 0);
    window.addEventListener('jw-data-updated', onUpd);
    // Pojistka: data mohla dorazit mezi prvním renderem a připojením listeneru.
    if ((window.__jwContentVersion || 0) !== v) setV(window.__jwContentVersion || 0);
    return () => window.removeEventListener('jw-data-updated', onUpd);
  }, []);
  return <App key={v} />;
}

class StartupBoundary extends React.Component {
  constructor(props) { super(props); this.state = {failed:false}; }
  static getDerivedStateFromError() { return {failed:true}; }
  componentDidCatch(error) { console.error('[App]', error); window.__jwBootFailed?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}
ReactDOM.createRoot(document.getElementById('root')).render(<StartupBoundary><Root /></StartupBoundary>);
