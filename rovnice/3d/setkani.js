/* Kapitola Setkání: jeden člen rovnice jako nákres v čase. Čas běží podél osy x. */
{
const E = window.E3, { gl, clamp, mix, ss, add, norm } = E, r = String.raw, A = window.ANIM;
const KEYS = ['A', 'W', 'L', 'H'], NAMES = { A: 'Foton a elektron', W: 'W a kvarky', L: 'W a elektron', H: 'Higgs a elektron' }, R = 1.02;
const COL = { sun: [1, .79, .24], white: [.97, .97, 1], tomato: [1, .42, .3], sky: [.36, .62, 1] }, INK = [.1, .09, .13];
let k = 'A', a = 320, to = 320, t = 0, hit = false, sparks = [], flash = 0, g = null, turns = 0;
const legs = () => A.VERT[k][1].map((p, i) => { const q = (a + i * 120) * Math.PI / 180, L = A.LEG[p]; return { p, L, x: Math.cos(q), y: -Math.sin(q), out: Math.cos(q) > 0 }; });
const near = (x, b) => { let d = (b - x) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return x + d; };
const set = (K, A0) => { k = K; to = near(a, A0); t = 0; hit = false; }, X = () => mix(-1.22, 1.22, clamp(t / .92));
const sum = q => q.reduce((s, l) => s + l.L[l.out ? 1 : 0][2], 0), frac = n => { const v = Math.abs(n), w = Math.floor(v / 3); return (n < 0 ? '−' : n > 0 ? '+' : '') + (v ? (w || '') + ['', '⅓', '⅔'][v % 3] : '0'); };
E.scenes.push({
  id: 'setkani', sec: 'hmota', title: 'Jeden kousek rovnice, šest dějů', calmStep: 0, vf: 1.02, hint: 'Otoč nákres prstem', alt: 'Trojrozměrný nákres setkání tří částic, kterým projíždí skleněná deska znázorňující přítomnost',
  freeText: 'Otoč nákres prstem jako volant. Rovnice zůstává stejná, ale děj se změní. Náboj před a po musí vždycky vyjít stejně.',
  pieces: [['A', r`-igs_wA_\mu\,\bar e\gamma^\mu e`, 'foton a elektron'], ['H', r`-\tfrac g2\tfrac{m_e}MH\,\bar ee`, 'Higgs a elektron'], ['W', r`\tfrac{ig}{2\sqrt2}W^+_\mu\,\bar u\gamma^\mu(1+\gamma^5)C\,d`, 'W a kvarky'], ['L', r`\tfrac{ig}{2\sqrt2}W^-_\mu\,\bar e\,U^\dagger\gamma^\mu(1+\gamma^5)\nu`, 'W, elektron a neutrino']],
  acts: [['next', 'Další děj'], ['swap', 'Jiné částice']],
  ok: ['Druhy částic i náboje se počítají z toho, kterým směrem v čase čára míří.', 'Z jednoho členu se třemi částicemi vyjde vždy právě šest dějů. Zkontroloval jsem všech 24 pro čtyři kousky rovnice, náboj sedí u každého.', 'Čára, která míří proti času, opravdu znamená antičástici.'],
  no: ['Tři volné částice samy většinou nesplní zachování energie. V přírodě se taková setkání skládají do větších dějů, třeba do rozpadu neutronu.', 'Dráhy nejsou skutečné cesty prostorem. Nákres říká jen, kdo se s kým potká.', 'Tvar vlnovek a barvy jsou domluvené značky.'],
  story: [
    { d: 8.5, h: 'Setkání tří částic', t: 'Každý kousek se třemi písmeny je místo, kde se potkají tři částice. Skleněná deska je okamžik „teď“ a jede z minulosti do budoucnosti.', f: null, cam: s => ({ az: 2.3 - s * .02, el: .3, w: 1.5, y: .1 }), go() { set('A', 320); } },
    { d: 8, h: 'Elektron vyzáří světlo', t: 'Vlevo přiletí elektron, vpravo odletí elektron a foton. Takhle vzniká světlo.', f: 'A', cam: s => ({ az: 2.16 - s * .02, el: .2, w: 1.36, y: .1 }), go() { set('A', 320); } },
    { d: 8.5, h: 'Pootočíš a děj se změní', t: 'Rovnice zůstala stejná, jen se nákres pootočil. Teď elektron foton pohltí. Takhle světlo zachytí tvoje oko.', f: 'A', cam: s => ({ az: 2 + s * .015, el: .22, w: 1.42, y: .14 }), go() { set('A', 260); } },
    { d: 8.5, h: 'Hmota ze světla', t: 'Ještě kousek a z fotonu vznikne elektron a pozitron. Čára, která míří proti času, je antičástice.', f: 'A', cam: s => ({ az: 2.12 - s * .015, el: .22, w: 1.36, y: .1 }), go() { set('A', 200); } },
    { d: 8.5, h: 'Stejný vzor, jiná písmena', t: 'Vyměň částice a máš slabou sílu: kvark d se změní na kvark u a vyletí boson W⁻. Náboj před a po zase sedí.', f: 'W', cam: s => ({ az: 2.02 + s * .015, el: .22, w: 1.38, y: .1 }), go() { set('W', 320); } }],
  reset() { k = 'A'; a = to = 320; t = 0; sparks = []; flash = 0; g = null; hit = false; },
  free() { Object.assign(E.goal, { x: 0, y: .12, z: 0, az: 2.05, el: .22, w: 1.42 }); }, drift: 0,
  act(c) { if (c === 'next') set(k, 60 * (Math.round((to - 20) / 60) - 1) + 20); else { k = KEYS[(KEYS.indexOf(k) + 1) % 4]; t = 0; hit = false; } },
  ang(x, y) { const c = E.project([0, 0, 0]); return Math.atan2(y - c[1], x - c[0]) * 180 / Math.PI; },
  down(x, y) { g = this.ang(x, y) - a; return true; }, move(x, y) { const n = near(a, this.ang(x, y) - g); if (Math.floor(n / 60) !== Math.floor(a / 60)) E.buzz(10); a = to = n; g = this.ang(x, y) - a; }, up() { g = null; },
  sim(dt, T) {
    a += (to - a) * (1 - Math.exp(-dt * 3.2)); t += T / 3.9; if (t >= 1) { t = 0; hit = false; }
    if (!hit && X() > 0) { hit = true; flash = 1; for (let i = 0; i < 34; i++) { const q = Math.random() * 6.283, s = .4 + Math.random() * 1.1; sparks.push({ p: [0, 0, 0], v: [Math.random() * .9, Math.cos(q) * s, Math.sin(q) * s], t: .4 + Math.random() * .5 }); } E.hit(620, 300, .25, .3, 'triangle'); E.buzz(12); }
    flash = Math.max(0, flash - T * 1.7); sparks.forEach(s => { s.p = add(s.p, s.v, T); s.v = s.v.map(v => v * Math.exp(-2.4 * T)); s.t -= T; }); sparks = sparks.filter(s => s.t > 0);
  },
  hud() {
    const L = legs(), i = L.filter(l => !l.out), o = L.filter(l => l.out), n = q => q.map(l => l.L[l.out ? 1 : 0][0]).join(' + ') || 'nic', x = sum(i), y = sum(o), h = ((Math.round((320 - a) / 60) % 6) + 6) % 6 + 1;
    return { val: n(i) + ' → ' + n(o), lit: { [k]: .75 + .5 * flash }, cells: [['', 'náboj před', frac(x), ''], ['', 'náboj po', frac(y), ''], ['', 'souhlasí', x === y ? 'ano ✓' : 'ne', ''], ['', 'děj', h + ' ze 6', '']] };
  },
  gl() { },
  draw() {
    const L = legs(), x = X(), O = [0, 0, 0]; E.floor(0, -1.25, 0, 1.9, .26);
    const leg = (l, pass) => { const kind = l.L[2], b = [l.x * R, l.y * R, 0], c = COL[l.L[3]], clip = [x, pass, kind === 's' ? 6.5 : 0, .3]; if (kind === 'w') E.pipe(O, b, .024, c, { wave: [.052, 33, 0], clip }); else E.pipe(O, b, .024, kind === 's' ? c : l.L[3] === 'white' ? (E.dark ? [.95, .95, 1] : INK) : c, { clip });
      if (kind === 'f' || kind === 'b') { const u = [l.x, l.y, 0], out = kind === 'b' ? 1 : -1, m = .54, p = u.map(v => v * (m - .07 * out)), q = u.map(v => v * (m + .09 * out)); E.pipe(p, q, .062, l.L[3] === 'white' ? (E.dark ? [.95, .95, 1] : INK) : c, { tap: 1, clip: [x, pass, 0, .3] }); } };
    L.forEach(l => leg(l, 1)); if (x > 0) E.sphere(O, .055, E.ink()); gl.depthMask(false); L.forEach(l => leg(l, 2)); gl.depthMask(true);
    const balls = []; L.forEach(l => { const f = x / (R * l.x); if (f < 0 || f > 1.03 || Math.abs(l.x) < .05) return; const p = [l.x * R * f, l.y * R * f, 0], q = l.L[l.out ? 1 : 0]; E.sphere(p, .105, COL[l.L[3]], 0, null, 1); balls.push([p, q[1]]); });
    gl.depthMask(false); balls.forEach(([p, s]) => E.sprite(E.toward(p, .112), .25, E.glyph(s), l4(s))); E.pane(x, 0, 1.12, .62);
    E.blend(1); sparks.forEach(s => E.sprite(s.p, .06 * clamp(s.t * 3), -1, [1, .85, .5, clamp(s.t * 2)])); if (flash > 0) E.sprite(O, .3 + (1 - flash) * .7, -1, [1, .9, .65, flash]); E.blend(0); gl.depthMask(true);
    E.label('teď', [x, -1, 0], 0); E.label('minulost', [-1.12, -1.12, .62], 12, ss(-.95, -.6, x)); E.label('budoucnost', [1.12, -1.12, .62], 12, 1 - ss(.35, .75, x));
    L.forEach(l => { const q = l.L[l.out ? 1 : 0]; E.label(q[0], [l.x * (R + .13), l.y * (R + .13), 0], 0, .95); });
  },
  test: { legs, sum, set, get a() { return a; } }
});
const l4 = () => [.08, .075, .1, 1];
}
