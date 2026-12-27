/* Kapitola Rozpad: celý děj je funkcí jednoho času t od 0 do 1. */
{
const E = window.E3, { gl, clamp, mix, ss, num, add, norm } = E, r = String.raw;
const COL = [[.88, .13, .2], [.09, .62, .34], [.18, .38, .93]], Q = .1, BORN = .26, SPLIT = .56, WP = [.5, .32, .12], PINK = [1, .5, .68], SUN = [1, .79, .24], WHITE = [.97, .97, 1];
let t = 0, run = false, spin = 0, was = 0, sparks = [], fl = [0, 0], src = [-.4, 0, 0];
const lerp = (a, b, k) => a.map((x, i) => mix(x, b[i], k)), at = i => [ss(BORN, 1, t) * -.12 - .62, -.06, 0];
const quark = i => { const q = i * 2.0944 + spin * .55, R = .33 + .02 * Math.sin(E.clock * 2.4 + i * 2), c = at(); return [c[0] + Math.cos(q) * R, c[1] + Math.sin(q) * R * .75, Math.sin(q) * R * .66]; };
const E1 = [1.55, .82, .5], N1 = [1.5, -.42, -.55], k2 = () => ss(SPLIT, 1.02, t);
const burst = (p, n, c) => { for (let i = 0; i < n; i++) { const q = norm([Math.random() - .5, Math.random() - .5, Math.random() - .5]), s = .5 + Math.random(); sparks.push({ p: [...p], v: q.map(x => x * s), t: .4 + Math.random() * .6, c }); } };
const span = (a, b, d) => s => mix(a, b, clamp(s / d));
E.scenes.push({
  id: 'rozpad', sec: 'hmota', title: 'Rozpad neutronu krok za krokem', calmStep: 0, vf: .72, hint: '', alt: 'Trojrozměrný neutron, ze kterého vyletí boson W a rozpadne se na elektron a antineutrino',
  freeText: 'Posuvníkem jezdíš časem tam a zpátky. V každém okamžiku sečti náboje, musí vyjít nula. Tažením ve scéně otáčíš pohled.',
  pieces: [['wq', r`\tfrac{ig}{2\sqrt2}W^+_\mu\,\bar u\gamma^\mu(1+\gamma^5)C\,d`, 'kvark d se mění na u'], ['wm', r`-M^2W^+_\mu W^-_\mu`, 'hmotnost W'], ['wl', r`\tfrac{ig}{2\sqrt2}W^-_\mu\,\bar e\,U^\dagger\gamma^\mu(1+\gamma^5)\nu`, 'W na elektron a antineutrino']],
  slider: { label: 'Čas v ději', min: 0, max: 1, step: .005, get: () => t, set: x => { t = x; run = false; }, text: x => num(x * 100) + ' %' },
  acts: [['play', 'Pustit rozpad'], ['back', 'Na začátek']],
  ok: ['Pořadí dějů a náboje odpovídají řádkům 22 a 23 rovnice.', 'Hmotnosti: neutron 939,6 MeV, proton 938,3 MeV, elektron 0,5 MeV. Zbylých 0,8 MeV si odnesou částice jako pohyb.', 'Volný neutron vydrží v průměru asi 880 vteřin, tedy necelou čtvrthodinu.', 'Kvark si při proměně nechá svou barvu, protože boson W silnou sílu necítí.'],
  no: ['Boson W je asi 85krát těžší než celý neutron. Vznikne jen jako kratičké zakolísání pole a nedoletí ani na velikost jádra. Tady je natažený, aby byl vidět.', 'Právě kvůli té velké hmotnosti je rozpad tak vzácný a pomalý.', 'Směry, kterými částice odletí, jsou pokaždé jiné. Tady je jeden příklad.'],
  story: [
    { d: 7.5, h: 'Neutron zblízka', t: 'Neutron je skoro jako proton, jen má dva kvarky d a jeden u. Když je sám, vydrží v průměru necelou čtvrthodinu.', f: null, cam: s => ({ az: 1.25 + s * .05, el: .28, w: mix(1.5, .82, ss(0, 4, s)), x: -.62 }), go() { t = 0; }, tl: span(0, .2, 7.5) },
    { d: 9, h: 'Kvark se promění', t: 'Kvark d se změní na u a uvolní boson W⁻. Změnit druh částice umí jen slabá síla.', f: 'wq', cam: s => ({ az: 1.4 + s * .03, el: .24, w: mix(.85, 1.15, ss(2, 8, s)), x: mix(-.55, -.1, ss(2, 8, s)), y: .08 }), go() { t = .2; }, tl: span(.2, .5, 9) },
    { d: 9, h: 'Boson W se rozpadne', t: 'W⁻ hned zmizí a zbude po něm elektron a antineutrino. Záporný náboj převezme elektron.', f: 'wl', cam: s => ({ az: 1.6 + s * .02, el: .22, w: mix(1.25, 1.6, ss(1, 7, s)), x: mix(.05, .2, ss(1, 7, s)), y: .12 }), go() { t = .5; }, tl: span(.5, .85, 9) },
    { d: 8.5, h: 'Zůstal proton', t: 'Náboj sedí: 0 = 1 − 1 + 0. Rychlému elektronu se říká záření beta. Antineutrino proletí skoro vším, klidně i celou Zemí.', f: null, cam: s => ({ az: 1.75 - s * .02, el: .26, w: 1.72, x: .2, y: .1 }), go() { t = .85; }, tl: span(.85, 1, 5) },
    { d: 9, h: 'Kam se poděla hmotnost', t: 'Neutron je o kousek těžší než proton a elektron dohromady. Rozdíl 0,8 MeV se změnil v pohyb. Proto se neutron rozpadnout může a volný proton ne.', f: 'wm', cam: s => ({ az: 1.6 - s * .02, el: .3, w: 1.72, x: .2, y: .1 }), go() { t = 1; }, tl: () => 1 }],
  reset() { t = 0; run = false; sparks = []; fl = [0, 0]; was = 0; },
  free() { Object.assign(E.goal, { x: .2, y: .1, z: 0, az: 1.55, el: .28, w: 1.72 }); t = 0; run = true; }, drift: .015,
  act(a) { t = 0; run = a === 'play'; E.slider(); }, down: () => false, move() { }, up() { },
  sim(dt, T) {
    spin += T; if (E.mode === 'story') t = this.story[E.step].tl(E.st); else if (run) { t = Math.min(1, t + dt / 9); if (t === 1) run = false; E.slider(); }
    if (was < BORN && t >= BORN) { src = quark(2); fl[0] = 1; burst(src, 26, SUN); E.hit(300, 520, .3, .4, 'triangle'); E.buzz(30); } if (t < BORN) src = quark(2);
    if (was < SPLIT && t >= SPLIT) { fl[1] = 1; burst(WP, 40, [1, .8, .6]); E.hit(700, 90, .5, .45, 'triangle'); E.buzz([35, 25, 20]); } was = t;
    fl = fl.map(x => Math.max(0, x - T * 1.4)); sparks.forEach(s => { s.p = add(s.p, s.v, T); s.v = s.v.map(x => x * Math.exp(-2 * T)); s.t -= T; }); sparks = sparks.filter(s => s.t > 0);
  },
  voices: (E, o) => ({ w: E.voice(o, 'sine'), n: E.noise(o) }), hear(v) { const on = t > BORN && t < SPLIT ? 1 : 0; E.to(v.w.f, 440 + 60 * Math.sin(E.clock * 9)); E.to(v.w.g, .12 * on); E.to(v.n.f, 900); E.to(v.n.g, .06 * on); },
  hud() {
    const b = t >= BORN, s = t >= SPLIT, last = E.mode === 'story' && E.step === 4, no = '–';
    return { val: last ? 'Hmotnosti v MeV' : 'Součet náboje 0 ✓', lit: { wq: Math.max(fl[0], b && t < BORN + .14 ? .8 : 0), wm: b && !s ? .75 : last ? .6 : 0, wl: Math.max(fl[1], s && t < SPLIT + .16 ? .8 : 0) },
      cells: last ? [['', 'neutron', '939,6', 'na začátku'], ['', 'proton', '938,3', 'zůstal'], ['', 'elektron', '0,5', 'vznikl'], ['', 'pohyb', '0,8', 'zbytek']] : [['', b ? 'proton' : 'neutron', b ? '+1' : '0', b ? 'u + u + d' : 'u + d + d'], ['#ffa6c5', 'boson W⁻', b && !s ? '−1' : no, 'jen na okamžik'], ['#ffc93c', 'elektron', s ? '−1' : no, 'záření beta'], ['#ffffff', 'antineutrino', s ? '0' : no, 'skoro neviditelné']] };
  },
  gl() { },
  draw() {
    const c = at(), q = [0, 1, 2].map(quark), b = t >= BORN, F = 'udd'; E.floor(.2, -1, 0, 2, .24); const J = c, txt = [];
    q.forEach((p, i) => { const pop = i === 2 ? .035 * fl[0] : 0; E.sphere(p, Q + pop, COL[i], i === 2 ? .3 * fl[0] : 0, null, 1); txt.push([p, Q + pop, i === 2 && b ? 'u' : F[i], [1, 1, 1, 1]]); }); E.sphere(J, .035, [1, .9, .85], .3);
    if (b && t < SPLIT + .1) { const k = ss(BORN, SPLIT, t), al = clamp(1 - (t - SPLIT) / .1), h = lerp(src, WP, k); gl.depthMask(al > .99); E.pipe(src, h, .026, PINK, { wave: [.05, 30, E.clock * 9], alpha: al }); gl.depthMask(true); if (t < SPLIT) { const R = .17 * ss(BORN, BORN + .05, t) * (1 + .05 * Math.sin(E.clock * 14)); E.sphere(h, R, PINK, 0, null, 1); txt.push([h, R, 'W⁻', [.08, .075, .1, 1]]); E.label('boson W⁻', add(h, [0, R + .1, 0])); } }
    if (t >= SPLIT) { const k = k2(), e = lerp(WP, E1, k), n = lerp(WP, N1, k); E.pipe(WP, e, .016, SUN); E.pipe(WP, n, .016, WHITE, { clip: [0, 0, 9, 0] }); E.sphere(e, .1, SUN, 0, null, 1); E.sphere(n, .085, WHITE, 0, null, 1); txt.push([e, .1, 'e⁻', [.08, .075, .1, 1]], [n, .085, 'ν̄', [.08, .075, .1, 1]]); if (k > .12) { E.label('elektron', add(e, [0, .2, 0])); E.label('antineutrino', add(n, [0, -.2, 0])); } }
    gl.depthMask(false); q.forEach(p => { const d = add(p, J, -1); E.rope(J, add(p, norm(d), -Q * .7), 0); }); txt.forEach(([p, R, s, k]) => E.sprite(E.toward(p, R * 1.06), R * 2.5, E.glyph(s), k)); E.shell(c, .62, 1);
    E.blend(1); sparks.forEach(s => E.sprite(s.p, .065 * clamp(s.t * 2.5), -1, [...s.c, clamp(s.t * 1.8)])); if (fl[0] > 0) E.sprite(src, .5, -1, [1, .85, .5, fl[0] * .8]); if (fl[1] > 0) E.sprite(WP, .35 + .9 * (1 - fl[1]), -1, [1, .85, .7, fl[1]]); E.blend(0); gl.depthMask(true);
    E.label(b ? 'proton' : 'neutron', add(c, [0, -.72, 0]), 4);
  },
  test: { get t() { return t; }, set: x => { t = x; } }
});
}
