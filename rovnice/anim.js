/* Animované kapitoly. Hlavní stránka předá pomůcky přes window.APP (K = sazba vzorce, T = kousky rovnice, go = přechod na kousek). */
window.ANIM = (() => {
const r = String.raw, $ = i => document.getElementById(i), PI2 = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const num = (x, n = 0) => x.toLocaleString('cs-CZ', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
let cv, c, W = 0, H = 0, cur = null, run = true, clock = 0, last = 0, raf = 0, C = {}, dark = false, capText = '';

/* ---------- barvy podle motivu ---------- */
const FIX = { red: '#e02437', green: '#17a05a', blue: '#2f62ea', white: '#ffffff', black: '#14131a', sun: '#ffc93c', tomato: '#ff7354', pink: '#ffa6c5', sky: '#79b8ff' };
function colors(sec) {
  const p = $('probe'), get = v => { p.style.color = `var(--${v})`; return getComputedStyle(p).color; };
  C = { ...FIX, ink: get('ink'), paper: get('paper'), bg: get(sec) };
  dark = C.ink.match(/\d+/g).slice(0, 3).reduce((a, b) => a + +b, 0) > 380;
}

/* ---------- kreslení ---------- */
function text(s, x, y, size = 15, align = 'center', weight = 600, fill = C.ink) {
  c.font = `${weight} ${size}px "Familjen Grotesk",system-ui,sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(s, x, y);
}
function disc(x, y, rad, fill, label = '', lc = null, size = null) {
  c.beginPath(); c.arc(x, y, Math.max(0, rad), 0, PI2); c.fillStyle = fill; c.fill(); c.lineWidth = 2.5; c.strokeStyle = C.ink; c.stroke();
  if (label) text(label, x, y + 1, size || rad * 1.05, 'center', 700, lc || C.black);
}
/* čára podle druhu částice: w vlna, g pružina, s čárky, f plná se šipkou, b plná s opačnou šipkou, d tečky */
function line(x0, y0, x1, y1, k, o = {}) {
  const l = Math.hypot(x1 - x0, y1 - y0); if (l < 2) return;
  const cs = (x1 - x0) / l, sn = (y1 - y0) / l, at = (a, b) => [x0 + a * cs - b * sn, y0 + a * sn + b * cs], ph = o.phase || 0, amp = o.amp || 7;
  c.save(); c.strokeStyle = o.color || C.ink; c.lineWidth = o.width || 3; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  if (k === 'w' || k === 'g') {
    const n = l / (k === 'w' ? 20 : 13), N = Math.max(8, Math.round(n * 14));
    for (let i = 0; i <= N; i++) {
      const f = i / N, a = f * n * PI2 - ph, env = Math.min(1, f * l / 12, (1 - f) * l / 12);
      const p = k === 'w' ? at(f * l, amp * env * Math.sin(a)) : at(f * l - amp * env * Math.cos(a), amp * env * Math.sin(a));
      i ? c.lineTo(...p) : c.moveTo(...p);
    }
  } else { if (k === 's') { c.setLineDash([11, 9]); c.lineDashOffset = -ph * 3; } if (k === 'd') { c.setLineDash([.1, 9]); c.lineDashOffset = -ph * 3; } c.moveTo(x0, y0); c.lineTo(x1, y1); }
  c.stroke(); c.setLineDash([]);
  if (k === 'f' || k === 'b') { const s = k === 'f' ? 1 : -1, h = l * .55; c.fillStyle = o.color || C.ink; c.beginPath(); c.moveTo(...at(h + 11 * s, 0)); c.lineTo(...at(h - 7 * s, 9)); c.lineTo(...at(h - 7 * s, -9)); c.fill(); }
  c.restore();
}
function burst(x, y, t, col = C.white) { if (t <= 0 || t >= 1) return; c.save(); c.globalAlpha = 1 - t; c.strokeStyle = col; c.lineWidth = 5 * (1 - t) + 1; for (let i = 0; i < 12; i++) { const a = i / 12 * PI2, q = 12 + 46 * ease(t); c.beginPath(); c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); c.lineTo(x + Math.cos(a) * (q + 14 * (1 - t)), y + Math.sin(a) * (q + 14 * (1 - t))); c.stroke(); } c.restore(); }
const cap = s => { if (s !== capText) { capText = s; $('cap').innerHTML = s; } };
const seg = (name, opts, val) => `<div class="var" role="group" aria-label="${name}">${opts.map(([v, l]) => `<button data-a="${name}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${l}</button>`).join('')}</div>`;
const range = (id, label, min, max, step, val) => `<div class="rg"><label for="${id}">${label} <b id="${id}-o"></b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
const act = (a, l) => `<button class="btn" data-a="${a}">${l}</button>`;
const setO = (id, s) => { const e = $(id + '-o'); if (e && e.textContent !== s) e.textContent = s; };

/* ================= 1. POLE ================= */
const pole = {
  id: 'pole', sec: 'sila', chip: 'Vlny', name: 'Částice je vlna v poli',
  tex: r`\underbrace{-\dn\Wa\dn\Wb}_{\text{šíření}}\;\underbrace{-M^2\Wa\Wb}_{\text{hmotnost}}`,
  lead: 'Rovnice nepopisuje kuličky, ale pole, která vyplňují celý prostor. Částice je vlnka v takovém poli. Klepni do plochy a nějakou udělej.',
  more: 'Člen se znakem ∂ nutí vlnku šířit se. Člen s M² nutí pole kmitat na místě, a tím ji brzdí. Posuň hmotnost na nulu a máš světlo: vlnka uteče nejvyšší možnou rychlostí.',
  terms: ['foton-pohyb', 'w-pohyb', 'higgs-pohyb'],
  ok: 'Pohyb plochy se opravdu počítá z rovnice volného pole, bod po bodu. Rychlost v popisku je vzorec k / √(k² + m²).',
  no: 'Prostor je tu plochý, jednotky jsou smyšlené a chybí kvantové jevy.',
  m: .35, NX: 92, NY: 40, idle: 0,
  html() { return range('p-m', 'Hmotnost částice:', 0, 1.2, .05, this.m) + `<div class="btns">${act('packet', 'Poslat částici')}${act('drop', 'Ťuknout doprostřed')}${act('calm', 'Uklidnit')}</div>`; },
  init() { const n = this.NX * this.NY; this.u = new Float32Array(n); this.v = new Float32Array(n); this.acc = 0; this.idle = 0; this.packet(); },
  bump(i0, j0, a = 1.5) { for (let j = 0; j < this.NY; j++) for (let i = 0; i < this.NX; i++) { const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < 60) this.u[j * this.NX + i] += a * Math.exp(-d / 6); } },
  packet() { const k = .75, w = Math.sqrt(k * k + this.m ** 2); for (let j = 0; j < this.NY; j++) for (let i = 0; i < this.NX; i++) { const x = i - 16, y = j - this.NY * .52, g = 1.5 * Math.exp(-(x * x) / 60 - (y * y) / 50), n = j * this.NX + i; this.u[n] += g * Math.cos(k * x); this.v[n] += g * w * Math.sin(k * x); } this.idle = 0; },
  on(a) { this.idle = 0; if (a === 'packet') { this.u.fill(0); this.v.fill(0); this.packet(); } if (a === 'drop') this.bump(this.NX / 2, this.NY / 2, 2.4); if (a === 'calm') { this.u.fill(0); this.v.fill(0); } },
  input(id, v) { if (id === 'p-m') this.m = v; },
  point(t, x, y) {
    if (t === 'up') return; this.idle = 0; let best = 0, bd = 1e9; for (let j = 0; j < this.NY; j++) { const d = Math.abs(this.row(j).y - y); if (d < bd) { bd = d; best = j; } }
    const q = this.row(best), i = Math.round(((x - W / 2) / (2 * q.hw) + .5) * (this.NX - 1)); if (t === 'down') this.bump(i, best, 2); else this.bump(i, best, .22);
  },
  row(j) { const p = j / (this.NY - 1); return { p, y: H * (.2 + .72 * Math.pow(p, 1.3)), hw: W * (.36 + .24 * p) }; },
  step(dt) {
    this.idle += dt; if (this.idle > 9) this.on('packet');
    this.acc = Math.min(this.acc + dt * 34, 3); const { NX, NY, u, v } = this, h = .5, mm = this.m ** 2;
    while (this.acc > h) {
      this.acc -= h;
      for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const n = j * NX + i; v[n] += h * (u[n - 1] + u[n + 1] + u[n - NX] + u[n + NX] - 4 * u[n] - mm * u[n]); }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, e = Math.min(i, NX - 1 - i, j, NY - 1 - j), d = e < 7 ? 1 - .03 * (7 - e) : .9992; v[n] *= d; u[n] = (u[n] + h * v[n]) * (e < 7 ? d : 1); }
    }
  },
  draw() {
    const { NX, NY, u } = this;
    for (let j = 0; j < NY; j++) {
      const q = this.row(j), A = H * .085 * (.5 + .7 * q.p), X = i => W / 2 + (i / (NX - 1) - .5) * 2 * q.hw, Y = i => q.y - clamp(u[j * NX + i], -2.6, 2.6) * A;
      const path = () => { c.beginPath(); c.moveTo(X(0), Y(0)); for (let i = 1; i < NX; i++) c.lineTo(X(i), Y(i)); };
      path(); c.lineTo(X(NX - 1), q.y + 40); c.lineTo(X(0), q.y + 40); c.closePath(); c.fillStyle = C.bg; c.fill();
      path(); c.lineTo(X(NX - 1), q.y); c.lineTo(X(0), q.y); c.closePath(); c.fillStyle = dark ? C.sun : C.white; c.globalAlpha = .85; c.fill(); c.globalAlpha = 1;
      path(); c.strokeStyle = C.ink; c.lineWidth = .7 + 1.3 * q.p; c.stroke();
    }
    const sp = .75 / Math.sqrt(.75 ** 2 + this.m ** 2) * 100;
    setO('p-m', this.m === 0 ? 'nulová' : num(this.m, 2));
    cap(this.m === 0 ? '<b>Jako foton.</b> Vlnka letí rychlostí světla.' : `<b>Hmotná částice.</b> Vyslaná vlnka letí asi ${num(sp)} % rychlosti světla a pole za ní dál kmitá.`);
  }
};

/* ================= 2. SETKÁNÍ ================= */
const LEG = { // [vstupuje: jméno, znak, náboj ve třetinách], [vystupuje], druh čáry, barva
  A: [['foton', 'γ', 0], ['foton', 'γ', 0], 'w', 'sun'], Z: [['boson Z', 'Z', 0], ['boson Z', 'Z', 0], 'w', 'sun'], H: [['Higgs', 'H', 0], ['Higgs', 'H', 0], 's', 'sky'],
  Wp: [['W⁺', 'W⁺', 3], ['W⁻', 'W⁻', -3], 'w', 'sun'], Wm: [['W⁻', 'W⁻', -3], ['W⁺', 'W⁺', 3], 'w', 'sun'],
  e: [['elektron', 'e⁻', -3], ['pozitron', 'e⁺', 3], 'f', 'white'], eb: [['pozitron', 'e⁺', 3], ['elektron', 'e⁻', -3], 'b', 'white'],
  n: [['neutrino', 'ν', 0], ['antineutrino', 'ν̄', 0], 'f', 'white'], nb: [['antineutrino', 'ν̄', 0], ['neutrino', 'ν', 0], 'b', 'white'],
  d: [['kvark d', 'd', -1], ['antikvark d', 'd̄', 1], 'f', 'tomato'], ub: [['antikvark u', 'ū', -2], ['kvark u', 'u', 2], 'b', 'tomato']
};
const VERT = { A: ['Foton a elektron', ['A', 'eb', 'e'], r`igs_w\Am\,(-\eb\gm e)`, 'foton-hmota'], W: ['W a kvarky', ['Wp', 'ub', 'd'], r`\tfrac{ig}{2\sqrt2}\Wa\,\ub\gm(1+\gf)C\,d`, 'w-plus'], L: ['W a elektron', ['Wm', 'eb', 'n'], r`\tfrac{ig}{2\sqrt2}\Wb\,\eb\,U^{lep\dagger}\gm(1+\gf)\nu`, 'w-minus'], H: ['Higgs a elektron', ['H', 'eb', 'e'], r`-\tfrac g2\tfrac{m_e}M H\,\eb e`, 'higgs-leptony'] };
const frac = n => { const a = Math.abs(n), w = Math.floor(a / 3); return (n < 0 ? '−' : '') + (a ? (w || '') + ['', '⅓', '⅔'][a % 3] : '0'); };
const setkani = {
  id: 'setkani', sec: 'hmota', chip: 'Setkání', name: 'Jeden kousek rovnice, šest dějů',
  get tex() { return VERT[this.k][2]; }, get terms() { return [VERT[this.k][3], 'z-hmota']; },
  lead: 'Každý člen se třemi písmeny je místo, kde se potkají tři částice. Svislá čára je „teď“ a jede zleva doprava, z minulosti do budoucnosti.',
  more: 'Otoč nákres prstem. Rovnice se nezmění, ale děj ano: z jednoho členu dostaneš vyzáření světla, jeho pohlcení, zánik páru i jeho vznik. Čára, která míří proti času, je antičástice.',
  ok: 'Jména částic i náboje se počítají z polohy čar. Součet nábojů před setkáním a po něm musí vyjít stejně.',
  no: 'Tři volné částice samy většinou nesplní zachování energie. V přírodě se proto taková setkání skládají do větších dějů, jako je rozpad neutronu.',
  k: 'A', a: 200, t: 0,
  html() { return seg('vert', Object.entries(VERT).map(([k, v]) => [k, v[0]]), this.k) + range('s-a', 'Natočení nákresu:', 0, 359, 1, this.a) + `<div class="btns">${act('next', 'Další děj')}</div>`; },
  init() { this.t = 0; this.to = null; },
  on(a, v) { if (a === 'vert') { this.k = v; this.t = 0; return true; } if (a === 'next') { this.to = (Math.round((this.a - 20) / 60) + 1) * 60 + 20; } },
  input(id, v) { if (id === 's-a') { this.a = v; this.to = null; } },
  point(t, x, y) { const an = Math.atan2(y - H * .45, x - W / 2) * 180 / Math.PI; if (t === 'down') this.g = an - this.a; else if (t === 'move') { this.to = null; this.a = ((an - this.g) % 360 + 360) % 360; $('s-a').value = this.a; } },
  step(dt) { this.t = (this.t + dt / 4.2) % 1; if (this.to !== null) { const d = this.to - this.a; if (Math.abs(d) < .6) { this.a = ((this.to % 360) + 360) % 360; this.to = null; this.t = 0; } else this.a += d * Math.min(1, dt * 6); $('s-a').value = (this.a % 360 + 360) % 360; } },
  draw() {
    const cx = W / 2, cy = H * .45, R = Math.min(W * .36, H * .34), v = VERT[this.k][1], X = cx + mix(-1.18, 1.18, clamp(this.t / .9, 0, 1)) * R;
    const legs = v.map((p, i) => { const an = (this.a + i * 120) * Math.PI / 180; return { p: LEG[p], x: Math.cos(an), y: Math.sin(an) }; });
    const paint = al => { c.globalAlpha = al; legs.forEach(l => line(cx, cy, cx + l.x * R, cy + l.y * R, { f: 'b', b: 'f' }[l.p[2]] || l.p[2], { width: 4 })); c.globalAlpha = 1; };
    c.fillStyle = C.ink; c.globalAlpha = .07; c.fillRect(0, 0, X, H); c.globalAlpha = 1;
    paint(.22); c.save(); c.beginPath(); c.rect(0, 0, X, H); c.clip(); paint(1); disc(cx, cy, 9, C.ink); c.restore();
    c.strokeStyle = C.ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, H - 34); c.stroke();
    text('teď', clamp(X, 24, W - 24), H - 20, 15); if (X > 110) text('minulost', 14, H - 20, 14, 'left', 500); if (X < W - 120) text('budoucnost', W - 14, H - 20, 14, 'right', 500);
    burst(cx, cy, (X - cx) / (R * .75), dark ? C.sun : C.white);
    const IN = [], OUT = [];
    legs.forEach(l => {
      const out = l.x > 0, q = l.p[out ? 1 : 0]; (out ? OUT : IN).push(q);
      const f = Math.abs(l.x) < .04 ? 2 : (X - cx) / (R * l.x), ex = cx + l.x * (R + 6), ey = cy + l.y * (R + 6);
      text(q[1], ex + l.x * 20, ey + l.y * 20, 22, 'center', 700);
      if (f >= 0 && f <= 1.02) disc(cx + l.x * R * f, cy + l.y * R * f, 17, C[l.p[3]], q[1], C.black, 17);
    });
    const nm = a => a.map(q => q[0]).join(' + ') || 'nic', s = a => a.reduce((m, q) => m + q[2], 0);
    setO('s-a', Math.round((this.a % 360 + 360) % 360) + '°');
    cap(`<b>${nm(IN)} → ${nm(OUT)}</b><br>Náboj před: ${frac(s(IN))}, po: ${frac(s(OUT))} ${s(IN) === s(OUT) ? '✓' : '✗'}`);
  }
};

/* ================= 3. KVARKY NA GUMĚ ================= */
const COL = ['red', 'green', 'blue'], CZC = ['červená', 'zelená', 'modrá'];
const kvarky = {
  id: 'kvarky', sec: 'gluon', chip: 'Kvarky', name: 'Proč kvark nevytáhneš ven',
  tex: r`\ha ig_s\lambda^a_{ij}\,\bar q_i\gm q_j\,g^a_\mu`,
  lead: 'Uvnitř protonu jsou tři kvarky spojené gluony. Chytni jeden a táhni ho pryč.',
  more: 'Gluony působí samy na sebe, a proto se pole mezi kvarky stáhne do trubice, která je pořád stejně silná. Čím je delší, tím víc energie v ní je. Nakonec se energie vyplatí na nový pár kvarku a antikvarku a trubice praskne. Osamělý kvark nikdy nezískáš.',
  terms: ['gluon-kvark', 'gluon-tri', 'gluon-ctyri'],
  ok: 'Energie trubice odpovídá přibližně 0,9 GeV na femtometr, což je hodnota známá z měření i počítačových výpočtů. Barvy kvarků i s letícím gluonem se vždy složí do bílé.',
  no: 'Skutečný proton je plný dalších gluonů a párů kvarků. Místo prasknutí je tu nastavené asi na 1,3 femtometru.',
  html() { return `<div class="btns">${act('pull', 'Vytáhnout za mě')}${act('again', 'Začít znovu')}</div>`; },
  init() { this.q = [0, 1, 2].map(i => ({ f: 'uud'[i], col: i, a: i * PI2 / 3 - 1.1, x: 0, y: 0, vx: 0, vy: 0 })); this.S = 0; this.gl = null; this.wait = 1; this.drag = -1; this.mes = null; this.auto = 0; this.idle = 0; this.fl = 9; this.res = ''; },
  on(a) { if (a === 'again') { this.init(); this.place(); } if (a === 'pull') { if (this.mes) { this.init(); this.place(); } this.auto = .001; this.idle = 0; } },
  geo() { return { cx: W * (W > 560 ? .4 : .36), cy: H * .5, S: Math.min(W * .34, H * .36) }; },
  place() { const g = this.geo(); this.S = g.S; this.q.forEach(q => { q.x = g.cx + Math.cos(q.a) * g.S * .5; q.y = g.cy + Math.sin(q.a) * g.S * .5; q.vx = q.vy = 0; }); },
  point(t, x, y) {
    this.idle = 0;
    if (t === 'down') { this.auto = 0; let b = -1, d = 48; this.q.forEach((q, i) => { const e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; b = i; } }); this.drag = b; this.px = x; this.py = y; }
    if (t === 'move') { this.px = x; this.py = y; } if (t === 'up') { this.drag = -1; if (this.mes) this.mes.free = true; }
  },
  step(dt) {
    const g = this.geo(); if (Math.abs(this.S - g.S) > .5) this.place();
    this.idle += dt; this.fl += dt; if (this.idle > 7 && !this.mes && !this.auto) this.auto = .001; if (this.mes && this.idle > 8) { this.on('again'); }
    if (this.auto) { this.auto += dt; const s = this.q[1]; if (this.auto < 3.2 && !this.mes) { this.drag = 1; const k = ease(this.auto / 3); this.px = g.cx + g.S * mix(.4, 1.75, k); this.py = g.cy - g.S * .35 * k; } else { this.auto = 0; this.drag = -1; if (this.mes) this.mes.free = true; } }
    this.q.forEach((q, i) => {
      q.a += dt * .7; const wob = Math.sin(clock * 3 + i * 2) * .06, tx = g.cx + Math.cos(q.a) * g.S * (.46 + wob), ty = g.cy + Math.sin(q.a) * g.S * (.46 + wob);
      if (i === this.drag) { q.x += (this.px - q.x) * Math.min(1, dt * 14); q.y += (this.py - q.y) * Math.min(1, dt * 14); q.vx = q.vy = 0; }
      else { q.vx += (tx - q.x) * 60 * dt; q.vy += (ty - q.y) * 60 * dt; const f = Math.exp(-6 * dt); q.vx *= f; q.vy *= f; q.x += q.vx * dt; q.y += q.vy * dt; }
    });
    if (this.drag >= 0 && !this.mes) {
      const q = this.q[this.drag], L = Math.hypot(q.x - g.cx, q.y - g.cy) / g.S;
      if (L > 1.3) { if (this.gl) { this.q[this.gl.b].col = this.gl.ca; this.gl = null; this.wait = .7; } const mx = mix(g.cx, q.x, .55), my = mix(g.cy, q.y, .55); this.mes = { f: q.f, col: q.col, x: q.x, y: q.y, bx: mx, by: my, free: false }; this.fl = 0; this.fx = mx; this.fy = my; this.q[this.drag] = { f: 'd', col: q.col, a: q.a, x: mx, y: my, vx: 0, vy: 0 }; this.drag = -1; this.gl = null; this.idle = 0; this.res = q.f === 'u' ? 'Neutron a pion π⁺' : 'Proton a pion π⁰'; }
    }
    if (this.mes) { const m = this.mes; if (!m.free) { m.x += (this.px - m.x) * Math.min(1, dt * 10); m.y += (this.py - m.y) * Math.min(1, dt * 10); } else { m.x = Math.min(m.x + dt * 16, W - 44); } const a = clock * 1.6; m.bx += (m.x + Math.cos(a) * 38 - m.bx) * Math.min(1, dt * 7); m.by += (m.y + Math.sin(a) * 38 - m.by) * Math.min(1, dt * 7); }
    this.wait -= dt; if (this.gl) { this.gl.t += dt * 1.7; if (this.gl.t >= 1) { this.q[this.gl.b].col = this.gl.ca; this.gl = null; this.wait = .7; } }
    else if (this.wait < 0) { const a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3; this.gl = { a, b, t: 0, ca: this.q[a].col, cb: this.q[b].col }; this.q[a].col = this.q[b].col; }
  },
  tube(x0, y0, x1, y1) { c.save(); c.lineCap = 'round'; c.strokeStyle = C.ink; c.lineWidth = 27; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = dark ? '#a8412a' : '#ffd9cf'; c.lineWidth = 22; c.stroke(); c.restore(); line(x0, y0, x1, y1, 'g', { phase: clock * 5, width: 2, amp: 6 }); },
  draw() {
    const g = this.geo(); let far = 0; this.q.forEach(q => far = Math.max(far, Math.hypot(q.x - g.cx, q.y - g.cy) / g.S));
    c.beginPath(); c.arc(g.cx, g.cy, g.S * .84, 0, PI2); c.fillStyle = C.ink; c.globalAlpha = .1; c.fill(); c.globalAlpha = 1;
    this.q.forEach(q => this.tube(g.cx, g.cy, q.x, q.y)); disc(g.cx, g.cy, 7, C.ink);
    if (this.mes) { const m = this.mes; this.tube(m.x, m.y, m.bx, m.by); disc(m.bx, m.by, 20, C.white, 'd̄', C.black); c.beginPath(); c.arc(m.bx, m.by, 14.5, 0, PI2); c.strokeStyle = C[COL[m.col]]; c.lineWidth = 6; c.stroke(); disc(m.x, m.y, 21, C[COL[m.col]], m.f, C.white, 22); }
    this.q.forEach((q, i) => disc(q.x, q.y, i === this.drag ? 27 : 23, C[COL[q.col]], q.f, C.white, 24));
    if (this.gl) { const a = this.q[this.gl.a], b = this.q[this.gl.b], t = ease(this.gl.t), x = mix(a.x, b.x, t), y = mix(a.y, b.y, t) - Math.sin(t * Math.PI) * 26; c.save(); c.beginPath(); c.arc(x, y, 9, Math.PI / 2, Math.PI * 1.5); c.fillStyle = C[COL[this.gl.ca]]; c.fill(); c.beginPath(); c.arc(x, y, 9, -Math.PI / 2, Math.PI / 2); c.fillStyle = C[COL[this.gl.cb]]; c.fill(); c.beginPath(); c.arc(x, y, 9, 0, PI2); c.lineWidth = 2.5; c.strokeStyle = C.white; c.stroke(); c.restore(); }
    burst(this.fx, this.fy, this.fl / .9, C.white);
    if (this.mes) cap(`<b>Prasklo: ${this.res}.</b><br>Z energie vznikl nový pár, volný kvark nikde.`);
    else cap(this.drag >= 0 ? `<b>Trubice ${num(far, 2)} femtometru,</b> energie v ní asi ${num(far * .9, 2)} GeV.` : '<b>Proton: u + u + d.</b><br>Gluony mezi kvarky přenášejí barvu.');
  }
};

/* ================= 4. HIGGS ================= */
const RUN = [['foton', 0, 'sun'], ['elektron', .000511, 'white'], ['boson W', 80.37, 'pink'], ['kvark top', 172.57, 'tomato']];
const higgs = {
  id: 'higgs', sec: 'higgs', chip: 'Higgs', name: 'Jak pole rozdává hmotnost',
  tex: r`-\tfrac18g^2\alpha_h\bigl(H^2+\tfrac{4M}gH+\dots\bigr)^2`,
  lead: 'Tvar klobouku je energie Higgsova pole. Vrchol je nula pole, údolí je místo, kde je energie nejmenší. Pošli kuličku z vrcholu a sleduj závod dole.',
  more: 'Dokud je pole nulové, letí všechny částice rychlostí světla. Jak kulička sjede do údolí, pole dostane hodnotu 246 GeV a částice ztěžknou, každá jinak. Foton se na pole neváže a zůstane nejrychlejší.',
  terms: ['phi-ww', 'higgs-kvarky', 'phi-pohyb', 'higgs-pohyb'],
  ok: 'Tvar klobouku je přesně čtverec z řádků 7 až 10. Rychlosti jsou spočítané z hmotnosti a společné energie 200 GeV.',
  no: 'Ukazují se jen dvě ze čtyř částí pole. Brzdění kuličky je zjednodušené. Skutečné pole kleslo do údolí v prvním zlomku vteřiny po velkém třesku.',
  html() { return `<div class="btns">${act('top', 'Pustit z vrcholu')}${act('kickH', 'Cvrnknout napříč (H)')}${act('kickF', 'Cvrnknout dokola (φ)')}</div><p class="note">Napříč údolím je to do kopce, a proto má částice H hmotnost. Dokola je rovina, pole φ samo hmotnost nemá.</p>`; },
  init() { this.x = .012; this.y = .02; this.vx = this.vy = 0; this.cam = .5; this.tilt = .46; this.pos = RUN.map((_, i) => 0); this.hold = 1.2; this.mode = 'top'; this.tr = []; },
  on(a) { this.tr = []; if (a === 'top') { this.x = .012 * (Math.random() < .5 ? -1 : 1); this.y = .02; this.vx = this.vy = 0; this.hold = .9; this.mode = 'top'; } else { let rr = Math.hypot(this.x, this.y); if (rr < .5) { this.x = 1; this.y = 0; rr = 1; } const ux = this.x / rr, uy = this.y / rr; this.x = ux; this.y = uy; if (a === 'kickH') { this.vx = ux * .55; this.vy = uy * .55; } else { this.vx = -uy * .7; this.vy = ux * .7; } this.mode = a; } },
  point(t, x, y) { if (t === 'down') { this.gx = x; this.gc = this.cam; } if (t === 'move') this.cam = this.gc + (x - this.gx) * .01; },
  step(dt) {
    this.cam += dt * .12; if (this.hold > 0) { this.hold -= dt; } else {
      const n = 4, h = dt / n; for (let i = 0; i < n; i++) { const r2 = this.x ** 2 + this.y ** 2, F = -3.2 * (r2 - 1); this.vx += F * this.x * h; this.vy += F * this.y * h; const fr = Math.exp(-({ kickF: .12, kickH: .3 }[this.mode] || 1.5) * h); this.vx *= fr; this.vy *= fr; this.x += this.vx * h; this.y += this.vy * h; }
      this.tr.push([this.x, this.y]); if (this.tr.length > 70) this.tr.shift();
    }
    this.pos = this.pos.map((p, i) => (p + dt * .3 * this.speed(i)) % 1);
  },
  speed(i) { const m = RUN[i][1] * Math.hypot(this.x, this.y); return Math.sqrt(Math.max(.02, 1 - (m / 200) ** 2)); },
  draw() {
    const lane = clamp(H * .085, 24, 38), base = H - lane * 4 - 10, s = Math.min(W * .36, base * .74), cx = W / 2, cy = base * .58, zs = Math.min(base * .46, s * .95), V = q => (q * q - 1) ** 2;
    const P = (x, y, z) => { const a = Math.cos(this.cam), b = Math.sin(this.cam), X = x * a - y * b, D = x * b + y * a; return [cx + X * s, cy + D * s * this.tilt - z * zs + zs * .3, D]; };
    const Q = [], NR = 10, NA = 32, RM = 1.24;
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const r0 = i / NR * RM, r1 = (i + 1) / NR * RM, a0 = j / NA * PI2, a1 = (j + 1) / NA * PI2, p = [[r0, a0], [r1, a0], [r1, a1], [r0, a1]].map(([q, a]) => P(q * Math.cos(a), q * Math.sin(a), V(q))); Q.push({ p, d: (p[0][2] + p[2][2]) / 2, v: V((r0 + r1) / 2) }); }
    Q.sort((a, b) => a.d - b.d);
    const rr = Math.hypot(this.x, this.y), B = P(this.x, this.y, V(rr)); let done = false; const lo = dark ? [38, 92, 176] : [44, 108, 214], hi = dark ? [150, 200, 255] : [226, 240, 255];
    const ball = () => { done = true; if (this.tr.length > 2) { c.beginPath(); this.tr.forEach((q, i) => { const p = P(q[0], q[1], V(Math.hypot(...q))); i ? c.lineTo(p[0], p[1] - 3) : c.moveTo(p[0], p[1] - 3); }); c.strokeStyle = C.tomato; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); } c.beginPath(); c.ellipse(B[0] + 5, B[1] + 2, 12, 5, 0, 0, PI2); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); disc(B[0], B[1] - 11, 12, C.tomato); };
    c.lineWidth = .8; c.lineJoin = 'round';
    for (const q of Q) { if (!done && q.d > B[2] + .12) { ball(); c.lineWidth = .8; } const t = clamp(Math.sqrt(q.v), 0, 1); c.beginPath(); q.p.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = `rgb(${lo.map((x, i) => Math.round(mix(x, hi[i], t))).join()})`; c.fill(); c.strokeStyle = 'rgba(10,20,50,.45)'; c.stroke(); }
    if (!done) ball();
    const pill = (q, x, y) => { c.font = '600 14px "Familjen Grotesk",system-ui,sans-serif'; const w = c.measureText(q).width + 18; c.fillStyle = C.black; c.beginPath(); c.roundRect(x - w / 2, y - 13, w, 26, 13); c.fill(); text(q, x, y, 14, 'center', 600, C.white); };
    const p0 = P(0, 0, 1); if (rr > .25 || this.mode !== 'top') pill('vrchol: pole 0', p0[0], Math.max(16, p0[1] - 22)); pill('údolí: pole 246 GeV', cx, Math.min(base - 16, cy + s * this.tilt + zs * .3 + 4)); if (B[2] > 0) disc(B[0], B[1] - 11, 12, C.tomato);
    const x0 = 84, x1 = W - 74; c.fillStyle = C.ink; c.globalAlpha = .12; c.fillRect(0, base, W, H - base); c.globalAlpha = 1;
    RUN.forEach((q, i) => { const y = base + 5 + lane * (i + .5), x = mix(x0, x1, this.pos[i]); text(q[0], 12, y, 14, 'left'); c.strokeStyle = C.ink; c.globalAlpha = .35; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.globalAlpha = 1; disc(x, y, lane * .33, C[q[2]]); const sp = this.speed(i) * 100; text((sp > 99.9 ? '100' : num(sp)) + ' %', W - 12, y, 14, 'right'); });
    cap(`<b>Hodnota pole ${num(rr * 246)} GeV.</b><br>` + (rr < .15 ? 'Všechno letí rychlostí světla.' : `Hmotnost: top ${num(rr * 172.57)} GeV, W ${num(rr * 80.37)} GeV.`));
  }
};

/* ================= 5. ROZPAD NEUTRONU ================= */
const STEP = [[0, 'Neutron: u + d + d.', 'Náboj 0. Volný neutron vydrží v průměru asi čtvrt hodiny.'], [.2, 'Jeden kvark d se mění na u.', 'Vzniká W⁻. Náboj: −⅓ = +⅔ − 1.'], [.46, 'W⁻ se rozpadá.', 'Elektron a antineutrino: −1 = −1 + 0.'], [.7, 'Zůstal proton.', 'Celkem 0 = +1 − 1 + 0. Tomu se říká záření beta.']];
const rozpad = {
  id: 'rozpad', sec: 'hmota', chip: 'Rozpad', name: 'Rozpad neutronu krok za krokem',
  tex: r`\Wa\,\ub\gm(1+\gf)C\,d\;\;\longrightarrow\;\;\Wb\,\eb\,U^{lep\dagger}\gm(1+\gf)\nu`,
  lead: 'Dva kousky rovnice za sebou udělají radioaktivitu beta. První promění kvark, druhý rozdělí boson W na elektron a antineutrino.',
  more: 'Posouvej časem tam a zpátky a hlídej součet nábojů. V každém okamžiku musí vyjít nula, protože nulu měl neutron na začátku.',
  terms: ['w-plus', 'w-minus', 'hmota-pohyb'],
  ok: 'Pořadí dějů i náboje odpovídají řádkům 22 a 23 rovnice.',
  no: 'Boson W je asi 85krát těžší než celý neutron. Vznikne jen jako kratičké zakolísání pole a nedoletí ani na velikost jádra. Tady je natažený, aby byl vidět.',
  t: 0,
  html() { return range('r-t', 'Čas v ději:', 0, 1, .005, this.t) + `<div class="var">${STEP.map((s, i) => `<button data-a="goto" data-v="${s[0] + .03}">${i + 1}. ${['neutron', 'proměna', 'rozpad W', 'proton'][i]}</button>`).join('')}</div>`; },
  init() { this.t = 0; this.rest = 0; },
  on(a, v) { if (a === 'goto') { this.t = +v; this.rest = 0; } }, input(id, v) { this.t = v; this.rest = 2.5; },
  step(dt) { if (this.rest > 0) { this.rest -= dt; return; } this.t += dt / 11; if (this.t > 1) { this.t = 1; this.rest = 2.5; this.loop = true; } else if (this.loop) { this.loop = false; this.t = 0; } const e = $('r-t'); if (e) e.value = this.t; },
  draw() {
    const t = this.t, R = Math.min(W * .2, H * .25), bx = W * .27, by = H * .55, a = i => i * PI2 / 3 + clock * .5, qp = i => [bx + Math.cos(a(i)) * R * .52 + Math.sin(clock * 5 + i) * 2, by + Math.sin(a(i)) * R * .52 + Math.cos(clock * 4 + i * 2) * 2];
    const born = .24, split = .5; c.beginPath(); c.arc(bx, by, R * (1 + .012 * Math.sin(clock * 3)), 0, PI2); c.fillStyle = dark ? '#8d2c5a' : '#ffd3e2'; c.fill(); c.lineWidth = 3; c.strokeStyle = C.ink; c.stroke();
    const ps = [0, 1, 2].map(qp); ps.forEach((p, i) => { const n = ps[(i + 1) % 3]; line(...p, ...n, 'g', { phase: clock * 4, width: 1.8, amp: 5 }); });
    ps.forEach((p, i) => { const ch = i === 2, f = ch && t > born ? 'u' : 'udd'[i]; disc(...p, 21 + (ch ? 7 * Math.exp(-(((t - born) / .05) ** 2)) : 0), C[f === 'u' ? 'sun' : 'sky'], f, C.black, 22); });
    text(t > born ? 'proton  +1' : 'neutron  0', bx, by + R + 22, 17);
    if (!this.s0 || t < born) this.s0 = ps[2];
    const wx = W * .62, wy = H * .4, k = ease((t - born) / (split - born)), sx = this.s0[0], sy = this.s0[1];
    if (t > born && t < split + .1) { const hx = mix(sx, wx, k), hy = mix(sy, wy, k); c.globalAlpha = clamp(1 - (t - split) / .1, 0, 1); line(sx, sy, hx, hy, 'w', { phase: clock * 8, width: 4, amp: 8 }); if (t < split) disc(hx, hy, 24, C.white, 'W⁻', C.black, 18); c.globalAlpha = 1; }
    burst(sx, sy, (t - born) / .12, dark ? C.sun : C.white); burst(wx, wy, (t - split) / .14, dark ? C.sun : C.white);
    if (t > split) { const k2 = ease((t - split) / .4), ex = mix(wx, W - 38, k2), e1 = mix(wy, H * .17, k2), e2 = mix(wy, H * .74, k2); line(wx, wy, ex, e1, 'f', { width: 3 }); line(wx, wy, ex, e2, 'b', { width: 3 }); disc(ex, e1, 21, C.sun, 'e⁻', C.black, 19); disc(ex, e2, 21, C.white, 'ν̄', C.black, 21); if (k2 > .7) { text('elektron  −1', W - 14, e1 - 34, 15, 'right'); text('antineutrino  0', W - 14, e2 + 34, 15, 'right'); } }
    const s = STEP.filter(q => t >= q[0]).pop(); setO('r-t', Math.round(t * 100) + ' %'); cap(`<b>${s[1]}</b><br>${s[2]}`);
  }
};

/* ================= 6. NEUTRINA ================= */
const FL = [['elektronové', 'νₑ', 'sun'], ['mionové', 'ν_μ', 'sky'], ['tauonové', 'ν_τ', 'tomato']];
const UM = (() => { const s = [.307, .022, .55].map(Math.sqrt), k = [.307, .022, .55].map(x => Math.sqrt(1 - x)), [a, b, d] = s, [A, B, D] = k; return [[A * B, a * B, b], [-a * D - A * d * b, A * D - a * d * b, d * B], [a * d - A * D * b, -A * d - a * D * b, D * B]]; })();
const prob = (from, L, E) => [0, 1, 2].map(to => { let re = 0, im = 0;[0, 7.5e-5, 2.5e-3].forEach((dm, i) => { const f = 2 * 1.267 * dm * L / E, u = UM[from][i] * UM[to][i]; re += u * Math.cos(f); im -= u * Math.sin(f); }); return re * re + im * im; });
const neutrina = {
  id: 'neutrina', sec: 'hmota', chip: 'Neutrina', name: 'Neutrino cestou mění druh',
  tex: r`m^\la_\nu\,\nb\nu\quad\text{a}\quad\Wa\,\nb\gm(1+\gf)U^{lep}e`,
  lead: 'Neutrina jsou tři druhy. Tabulka U v rovnici říká, že se jejich hmotnosti a druhy nekryjí. Když neutrino letí, pravděpodobnosti se přelévají z jednoho druhu do druhého.',
  more: 'Barevné pásy ukazují, s jakou šancí najdeš po dané vzdálenosti který druh. Kdyby neutrina hmotnost neměla, pásy by zůstaly rovné. Právě tohle přelévání dokázalo, že ji mají.',
  terms: ['hmota-pohyb', 'w-plus', 'majorana'],
  ok: 'Pásy jsou spočítané ze skutečných naměřených rozdílů hmotností a úhlů míchání (zaokrouhlených). Japonský pokus T2K posílá neutrina na vzdálenost 295 km při energii asi 0,6 GeV. Nastav si to.',
  no: 'Počítá se let prázdným prostorem. Vliv hmoty Země a možný rozdíl mezi neutriny a antineutriny jsou vynechané.',
  from: 1, E: .6, x: 0,
  html() { return seg('from', [[1, 'Start: mionové'], [0, 'Start: elektronové']], this.from) + range('n-e', 'Energie neutrina:', .3, 4, .1, this.E); },
  init() { this.x = 0; this.hold = 0; }, on(a, v) { if (a === 'from') { this.from = +v; this.x = 0; return true; } }, input(id, v) { this.E = v; },
  point(t, x) { if (t !== 'up') { this.x = clamp((x - 16) / (W - 32), 0, 1); this.hold = 4; } },
  step(dt) { if (this.hold > 0) { this.hold -= dt; return; } this.x += dt / 14; if (this.x > 1) this.x = 0; },
  draw() {
    const LM = 1500, x0 = 16, x1 = W - 16, w = x1 - x0, y0 = H * .4, y1 = H - 44, N = Math.min(240, Math.round(w / 2)), pts = []; for (let i = 0; i <= N; i++) pts.push(prob(this.from, i / N * LM, this.E));
    const order = this.from === 1 ? [1, 2, 0] : [0, 1, 2]; let lo = pts.map(() => 0);
    order.forEach(f => { const up = lo.map((v, i) => v + pts[i][f]); c.beginPath(); up.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](x0 + i / N * w, y1 - v * (y1 - y0))); for (let i = N; i >= 0; i--) c.lineTo(x0 + i / N * w, y1 - lo[i] * (y1 - y0)); c.closePath(); c.fillStyle = C[FL[f][2]]; c.fill(); c.lineWidth = 2; c.strokeStyle = C.black; c.stroke();
      let bi = 0, bt = 0; for (let i = Math.round(N * .16); i < N * .84; i++) { const th = Math.min(...[-6, 0, 6].map(k => pts[clamp(i + Math.round(k * N / 90), 0, N)][f])); if (th > bt) { bt = th; bi = i; } } if (bt * (y1 - y0) > 22) text(FL[f][0], x0 + bi / N * w, y1 - (lo[bi] + pts[bi][f] / 2) * (y1 - y0), 15, 'center', 700, C.black); lo = up; });
    [0, 500, 1000, 1500].forEach(k => text(k ? num(k) + ' km' : 'start', clamp(x0 + k / LM * w, k ? 60 : 16, W - 16), y1 + 20, 14, k === 0 ? 'left' : k === LM ? 'right' : 'center'));
    const X = x0 + this.x * w, L = this.x * LM, p = prob(this.from, L, this.E), cy = H * .2, R = Math.min(H * .13, 52), bx = clamp(X, R + 8, W - R - 8);
    c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(X, cy + R); c.lineTo(X, y1); c.stroke(); line(0, cy, bx - R, cy, 'f', { width: 2 });
    let a = -Math.PI / 2; order.forEach(f => { const b = a + p[f] * PI2; c.beginPath(); c.moveTo(bx, cy); c.arc(bx, cy, R, a, b); c.closePath(); c.fillStyle = C[FL[f][2]]; c.fill(); a = b; }); c.beginPath(); c.arc(bx, cy, R, 0, PI2); c.lineWidth = 3; c.stroke(); disc(bx, cy, R * .42, C.white, 'ν', C.black, R * .5);
    setO('n-e', num(this.E, 1) + ' GeV'); cap(`<b>Po ${num(L)} km:</b> ` + order.map(f => `${FL[f][0]} ${num(p[f] * 100)} %`).join(', '));
  }
};

/* ================= 7. DUCHOVÉ ================= */
const MODE = { g: ['Gluon', [['napříč, nahoru a dolů', 'up', 1], ['napříč, do stran', 'side', 1], ['podél směru letu', 'long', 0], ['v čase', 'time', 0]], '4 − 2 = 2', 'Dvě skutečná, stejně jako u světla.'], W: ['Boson W', [['napříč, nahoru a dolů', 'up', 1], ['napříč, do stran', 'side', 1], ['podél směru letu', 'long', 1], ['v čase', 'time', 0], ['spolknuté pole φ', 'phi', 0]], '4 + 1 − 2 = 3', 'Tři skutečná, to třetí díky poli φ.'] };
const duchove = {
  id: 'duchove', sec: 'duch', chip: 'Duchové', name: 'Duchové odečtou, co je navíc',
  tex: r`\bar G^a\partial^2G^a+g_sf^{abc}\dm\bar G^aG^bg^c_\mu`,
  lead: 'Zápis gluonu má čtyři složky, ale skutečný gluon kmitá jen dvěma způsoby. Dva jsou navíc, jen kvůli tomu, jak je rovnice napsaná.',
  more: 'Proto má rovnice celý oddíl duchů. Každý duch se započítá se záporným znaménkem a přebytečné kmitání přesně vyruší. Nikdo ho nikdy nenaměří, je to účetní oprava.',
  terms: ['duch-gluon', 'duch-pohyb', 'duch-phi'],
  ok: 'Počty kmitání a duchů odpovídají skutečné teorii: gluon 4 − 2 = 2, boson W 4 + 1 − 2 = 3.',
  no: 'Vlnky jsou symbolické. Ve skutečnosti se ruší příspěvky ve výpočtu pravděpodobnosti, ne vlny v prostoru.',
  k: 'g', t: 0,
  html() { return seg('mode', [['g', 'Gluon'], ['W', 'Boson W']], this.k) + range('d-t', 'Duchové v akci:', 0, 1, .01, this.t); },
  init() { this.t = 0; this.rest = 1.2; }, on(a, v) { if (a === 'mode') { this.k = v; this.t = 0; this.rest = .8; return true; } }, input(id, v) { this.t = v; this.rest = 4; },
  step(dt) { if (this.rest > 0) { this.rest -= dt; return; } if (this.t >= 1) { this.t = 0; this.rest = 1.2; } else { this.t = Math.min(1, this.t + dt / 5); if (this.t === 1) this.rest = 4; } const e = $('d-t'); if (e) e.value = this.t; },
  wave(kind, y, h, x0, x1, amt) {
    const n = Math.floor((x1 - x0) / 11), ph = clock * 4; c.lineWidth = 3; c.strokeStyle = C.ink; c.fillStyle = C.ink; c.lineJoin = 'round';
    if (kind === 'up' || kind === 'phi') { c.beginPath(); for (let x = x0; x <= x1; x += 3) c.lineTo(x, y + Math.sin((x - x0) / 17 - ph) * h * amt); if (kind === 'phi') c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]); }
    else for (let i = 0; i <= n; i++) { const x = x0 + i * 11, s = Math.sin(i * .65 - ph); if (kind === 'side') { c.beginPath(); c.arc(x, y, 1.5 + (s + 1) * h * .19 * amt, 0, PI2); c.fill(); } if (kind === 'long') { c.beginPath(); c.moveTo(x + s * 7 * amt, y - h * .8); c.lineTo(x + s * 7 * amt, y + h * .8); c.stroke(); } if (kind === 'time') { const q = Math.sin(-ph * .8) * h * amt; c.beginPath(); c.moveTo(x, y + q); c.lineTo(Math.min(x + 6, x1), y + q); c.stroke(); } }
  },
  draw() {
    const M = MODE[this.k], n = M[1].length, top = 12, rh = (H - top - 58) / n, x0 = 16, x1 = W - 16, t = this.t; let gi = 0;
    M[1].forEach((m, i) => {
      const y = top + rh * (i + .5) + 9, h = Math.min(rh * .2, 24), real = m[2], hit = ease((t - .35 - gi * .18) / .25), al = real ? 1 : 1 - .88 * hit;
      if (real) { c.fillStyle = dark ? '#5a4a12' : C.sun; c.globalAlpha = ease((t - .8) / .15); c.beginPath(); c.roundRect(6, top + rh * i + 2, W - 12, rh - 4, 10); c.fill(); c.globalAlpha = 1; }
      c.globalAlpha = Math.max(al, real ? 1 : .55); text(m[0], x0, top + rh * i + 14, 14, 'left'); c.globalAlpha = al; this.wave(m[1], y + 5, h, x0, x1, 1 - (real ? 0 : hit)); c.globalAlpha = 1;
      if (!real) { const k = ease((t - .08 - gi * .18) / .3), gx = mix(W + 50, W * .5, k); if (k > 0 && hit < 1) { c.globalAlpha = 1 - hit * .9; const s = Math.min(rh * .36, 30), gy = y + 2 + Math.sin(clock * 3 + i) * 3; c.beginPath(); c.arc(gx, gy, s, Math.PI, 0); const b = gy + s; c.lineTo(gx + s, b); for (let q = 0; q < 4; q++) c.quadraticCurveTo(gx + s - s * .5 * (q + .5), b + (q % 2 ? 9 : -9) + Math.sin(clock * 6) * 2, gx + s - s * .5 * (q + 1), b); c.closePath(); c.fillStyle = C.white; c.fill(); c.setLineDash([.1, 6]); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = C.black; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; c.fillStyle = C.black;[-1, 1].forEach(e => { c.beginPath(); c.arc(gx + e * s * .35, gy - s * .15, s * .13, 0, PI2); c.fill(); }); text('−1', gx, gy + s * .42, s * .6, 'center', 700, C.black); c.globalAlpha = 1; } gi++; }
    });
    text(t > .85 ? M[2] : this.k === 'g' ? '4 způsoby kmitání' : '4 + 1 způsobů kmitání', W / 2, H - 26, clamp(W * .06, 22, 34), 'center', 700);
    setO('d-t', Math.round(t * 100) + ' %'); cap(t < .15 ? `<b>${M[0]} tak, jak je zapsaný.</b><br>Dva řádky jsou navíc.` : t < .85 ? '<b>Přicházejí dva duchové.</b><br>Každý vyruší jeden přebytečný způsob.' : `<b>Zbylo jen skutečné kmitání.</b><br>${M[3]}`);
  }
};

/* ---------- ovládání kapitol ---------- */
const LIST = [pole, setkani, kvarky, higgs, rozpad, neutrina, duchove];
const ICON = { pause: '<path d="M6 4v14M16 4v14"/>', play: '<path d="M6 4l12 7-12 7z" fill="currentColor"/>' };
function playBtn() { $('play').innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round">${run ? ICON.pause : ICON.play}</svg>`; $('play').setAttribute('aria-label', run ? 'Pozastavit animaci' : 'Spustit animaci'); }
function tell() {
  const s = cur, i = LIST.indexOf(s), A = window.APP, n = LIST[i + 1], p = LIST[i - 1];
  $('tell').innerHTML = `<h2>${s.name}</h2><p class="lead">${s.lead}</p><div id="ctl">${s.html()}</div><div class="tex scroll" tabindex="0" aria-label="Kousek rovnice">${A.K(s.tex)}</div><p>${s.more}</p>
<div><h3>Najdi to v rovnici</h3><div class="var">${s.terms.map(id => { const t = A.T.find(q => q.id === id); return `<button data-term="${id}">${t.n} (ř. ${t.a})</button>`; }).join('')}</div></div>
<div class="truth"><div><h3>Co je spočítané</h3><p>${s.ok}</p></div><div><h3>Co je zjednodušené</h3><p>${s.no}</p></div></div>
<div class="btns">${p ? `<button class="btn lite" data-go="anim-${p.id}">Zpět</button>` : ''}${n ? `<button class="btn" data-go="anim-${n.id}">Další: ${n.name}</button>` : '<button class="btn" data-go="rovnice">Teď si projdi celou rovnici</button>'}</div>`;
}
function frame(now) {
  raf = 0; const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now;
  if (cur && W && H) { if (run) { clock += dt; cur.step(dt); } const d = Math.min(2, devicePixelRatio || 1); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); cur.draw(); }
  if (cur && !document.hidden && !$('animace').hidden) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function size() { const b = cv.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width || !b.height) return; if (Math.abs(b.width - W) < .5 && Math.abs(b.height - H) < .5) return; W = b.width; H = b.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
function show(id) {
  const s = LIST.find(q => q.id === id) || LIST[0], fresh = s !== cur; cur = s;
  $('animace').style.setProperty('--c', `var(--${s.sec})`); colors(s.sec); size();
  if (fresh) { capText = ''; s.init(); if (s.place) s.place(); tell(); $('tell').scrollTop = 0; cv.setAttribute('aria-label', 'Animace: ' + s.name); if (!run) for (let i = 0; i < 30; i++) { clock += .03; s.step(.03); } }
  wake();
}
function boot() {
  cv = $('cv'); c = cv.getContext('2d'); run = !matchMedia('(prefers-reduced-motion:reduce)').matches; playBtn();
  const pt = (t, e) => { const b = cv.getBoundingClientRect(); if (cur.point) { cur.point(t, e.clientX - b.left, e.clientY - b.top); if (t !== 'up' && e.cancelable) e.preventDefault(); } };
  let down = false;
  cv.addEventListener('pointerdown', e => { down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { } pt('down', e); if (!run) { run = true; playBtn(); } });
  cv.addEventListener('pointermove', e => { if (down) pt('move', e); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (down) { down = false; pt('up', e); } });
  $('play').addEventListener('click', () => { run = !run; playBtn(); });
  $('tell').addEventListener('click', e => { const b = e.target.closest('[data-a]'), t = e.target.closest('[data-term]'); if (t) return window.APP.go(t.dataset.term); if (!b) return; if (!run) { run = true; playBtn(); } if (cur.on(b.dataset.a, b.dataset.v)) { const y = $('tell').scrollTop, a = b.dataset.a, v = b.dataset.v; tell(); $('tell').scrollTop = y; $('tell').querySelector(`[data-a="${a}"][data-v="${v}"]`)?.focus({ preventScroll: true }); } });
  $('tell').addEventListener('input', e => { if (e.target.type === 'range') cur.input(e.target.id, +e.target.value); });
  const ro = new ResizeObserver(() => { size(); }); ro.observe(cv.parentElement);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  const recolor = () => { if (cur) colors(cur.sec); }; matchMedia('(prefers-color-scheme:dark)').addEventListener('change', recolor);
  const mo = new MutationObserver(recolor); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
return { LIST, boot, show, prob, LEG, VERT, setVert: k => { setkani.k = k; if (cur === setkani) cur = null; }, vertFor: id => Object.keys(VERT).find(k => VERT[k][3] === id), sceneFor: id => LIST.find(s => s !== setkani && s.terms.includes(id)) || (Object.values(VERT).some(v => v[3] === id) ? setkani : undefined) };
})();
