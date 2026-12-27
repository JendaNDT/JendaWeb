/* Kapitola Duchové: počítání skutečných a přebytečných způsobů kmitání. */
{
const E = window.E3, { gl, clamp, mix, ss, add, TAU } = E, r = String.raw;
const LANE = { g: [['napříč, nahoru a dolů', 'y', 1], ['napříč, do stran', 'z', 1], ['podél letu', 'x', 0], ['v čase', 't', 0]], W: [['napříč, nahoru a dolů', 'y', 1], ['napříč, do stran', 'z', 1], ['podél letu', 'x', 1], ['v čase', 't', 0], ['spolknuté pole φ', 'p', 0]] };
const BLUE = [.2, .42, .95], GOLD = [1, .72, .12], GREY = [.55, .53, .62], X0 = -1.25, X1 = 1.25;
let k = 'g', t = 0, glow = 0, rest = 0, said = 0;
const ys = i => { const n = LANE[k].length, h = n > 4 ? .37 : .46; return ((n - 1) / 2 - i) * h; }, hit = i => ss(.45 + i * .2, .7 + i * .2, t), come = i => ss(.02 + i * .2, .42 + i * .2, t);
E.scenes.push({
  id: 'duchove', sec: 'duch', title: 'Duchové odečtou, co je navíc', calmStep: 0, vf: .85, hint: '', alt: 'Trojrozměrné způsoby kmitání gluonu a dva průsvitní duchové, kteří ruší ty přebytečné',
  freeText: 'Posuvníkem duchy přivoláš nebo zaženeš. Přepni na boson W a spočítej si, proč mu zbudou tři způsoby.',
  pieces: [['g', r`-\tfrac12\partial_\nu g^a_\mu\partial_\nu g^a_\mu`, 'gluon'], ['G', r`\bar G^a\partial^2G^a`, 'duchové gluonu'], ['Gg', r`g_sf^{abc}\partial_\mu\bar G^aG^bg^c_\mu`, 'duch a gluon'], ['X', r`\bar X^+(\partial^2-M^2)X^+`, 'duch bosonu W']],
  slider: { label: 'Duchové v akci', min: 0, max: 1, step: .01, get: () => t, set: x => { t = x; rest = 9; }, text: x => Math.round(x * 100) + ' %' },
  acts: [['g', 'Gluon'], ['W', 'Boson W'], ['go', 'Přivolat duchy']],
  ok: ['Počty odpovídají skutečné teorii: gluon 4 − 2 = 2, boson W 4 + 1 − 2 = 3.', 'Dva skutečné způsoby kmitání má i světlo. Znáš je jako polarizaci, díky ní fungují polarizační brýle.', 'Ke každému duchovi patří antiduch, proto jsou dva.'],
  no: ['Vlny a duchové jsou symbolické. Ve skutečnosti se ruší čísla ve výpočtu pravděpodobnosti, ne vlny v prostoru.', 'Kmitání „v čase“ se nakreslit nedá, pulzování celé dráhy ho jen připomíná.', 'Dvojice, která se vyruší, závisí na způsobu zápisu rovnice. Výsledný počet je ale vždycky stejný.', 'Duchové opravdu nevypadají takhle.'],
  story: [
    { d: 8, h: 'Gluon na papíře', t: 'Pole gluonu má v rovnici čtyři složky. Mohlo by proto kmitat čtyřmi způsoby.', f: 'g', cam: s => ({ az: 1.1 + s * .04, el: .5, w: 1.5 }), go() { k = 'g'; t = 0; glow = 0; } },
    { d: 9, h: 'Skutečné jsou jen dva', t: 'Opravdový gluon kmitá jen napříč, stejně jako světlo. Kmitání podél letu a v čase se objeví ve výpočtu, ale ne v přírodě.', f: 'g', cam: s => ({ az: 1.3 + s * .02, el: .5, w: 1.42 }), go() { k = 'g'; t = 0; glow = 1; } },
    { d: 9.5, h: 'Přicházejí duchové', t: 'Do rovnice se proto přidají dva duchové. Každý se počítá se záporným znaménkem a jeden přebytečný způsob vyruší.', f: 'G', cam: s => ({ az: 1.45 - s * .02, el: .38, w: 1.45, y: -.05 }), go() { k = 'g'; t = 0; glow = 1; }, tl: s => clamp((s - .8) / 7.6) },
    { d: 8, h: 'Čtyři minus dva jsou dva', t: 'Zbylo jen to, co se opravdu děje. Duchy nikdo nikdy nenaměří, je to účetní oprava rovnice.', f: 'Gg', cam: s => ({ az: 1.3 + s * .02, el: .5, w: 1.42, y: .12 }), go() { k = 'g'; t = 1; glow = 1; } },
    { d: 10, h: 'Boson W má navíc φ', t: 'Hmotný boson W spolkl pole φ, má tedy pět způsobů. Duchové dva odečtou a zbudou tři. Proto má W jeden způsob navíc.', f: 'X', cam: s => ({ az: 1.45 - s * .02, el: .42, w: 1.5 }), go() { k = 'W'; t = 0; glow = 1; }, tl: s => clamp((s - 2) / 6.5) }],
  reset() { k = 'g'; t = 0; glow = 0; rest = 0; said = 0; }, free() { glow = 1; rest = 0; t = 0; Object.assign(E.goal, { x: 0, y: 0, z: 0, az: 1.35, el: .45, w: 1.48 }); }, drift: .02,
  act(a) { if (a !== 'go') k = a; t = 0; rest = 0; E.slider(); }, down: () => false, move() { }, up() { },
  sim(dt, T) { const s = this.story[E.step]; if (E.mode === 'story') { if (s.tl) t = s.tl(E.st); } else if (rest > 0) rest -= dt; else if (t < 1) { t = Math.min(1, t + dt / 7); E.slider(); } const n = (hit(0) > .5) + (hit(1) > .5); if (n > said) { E.hit(420, 140, .3, .5); E.buzz(22); } said = n; },
  voices: (E, o) => ({ a: E.voice(o, 'sine') }), hear(v) { const c = Math.max(come(0) * (1 - hit(0)), come(1) * (1 - hit(1))); E.to(v.a.f, 330 + 50 * Math.sin(E.clock * 5)); E.to(v.a.g, .1 * c); },
  hud() { const n = LANE[k].length, h = hit(0) + hit(1), W = k === 'W'; return { val: W ? 'Boson W' : 'Gluon', lit: { g: W ? .1 : .7, G: W ? 0 : clamp(come(0) + come(1)), Gg: W ? 0 : h * .5, X: W ? clamp(.3 + come(0)) : 0 }, cells: [['', 'v zápisu', W ? '4 + 1' : '4', W ? 'pátý je φ' : 'složky pole'], ['', 'duchové', Math.round(h) ? '−' + Math.round(h) : '0', 'odečítají'], ['', 'zbývá', String(n - Math.round(h)), 'způsoby kmitání'], ['', 've skutečnosti', W ? '3' : '2', n - Math.round(h) === (W ? 3 : 2) ? 'sedí ✓' : 'ještě nesedí']] }; },
  gl() { },
  draw() {
    E.floor(0, -1.2, 0, 2, .22); const L = LANE[k], bad = L.map((l, i) => l[2] ? -1 : i).filter(i => i >= 0), ph = E.clock * 3.4;
    L.forEach(([n, kind, real], i) => {
      const y = ys(i), b = bad.indexOf(i), h = b < 0 ? 0 : hit(b), al = 1 - h, c = real ? mix3(BLUE, GOLD, glow * .0) : mix3(BLUE, GREY, glow), A = .105 * (1 - .9 * h), col = E.dark ? c.map(x => x * .75 + .25) : c;
      E.label(n, [X0, y + .17, 0], 0, b < 0 ? 1 : 1 - .75 * h); if (al < .03) return; gl.depthMask(al > .98);
      if (kind === 'y' || kind === 'z' || kind === 'p') E.pipe([X0, y, 0], [X1, y, 0], .021, col, { wave: [A, 13, ph], up: kind === 'z' ? [0, 0, 1] : [0, 1, 0], alpha: al, clip: kind === 'p' ? [0, 0, 8, 0] : [0, 0, 0, 0] });
      else for (let j = 0; j <= 24; j++) { const x = mix(X0, X1, j / 24), s = Math.sin(j * .8 - ph), R = kind === 'x' ? .075 : .045 + .04 * (1 + Math.sin(ph * .8)) * (1 - h), X = kind === 'x' ? x + s * .036 * (1 - h) : x; E.pipe([X - .006, y, 0], [X + .006, y, 0], R, col, { alpha: al, low: 1 }); }
      gl.depthMask(true); if (glow && real) { E.blend(1); gl.depthMask(false); for (let j = 0; j < 7; j++) E.sprite([mix(X0, X1, (j + .5) / 7), y, 0], .3, -1, [...GOLD, E.dark ? .17 : .1]); gl.depthMask(true); E.blend(0); }
    });
    bad.forEach((i, b) => { const c = come(b), h = hit(b); if (c <= 0 || h >= 1) return; const s = .19 * (1 + .25 * h), p = [mix(2.4, .15 - b * .3, c), ys(i) + .08 + .03 * Math.sin(E.clock * 2.6 + b * 2) + h * .12, mix(.9, .26, c)], al = 1 - h, f = E.toward(p, 0); gl.depthMask(false); E.boo(p, s, al * .95); const fx = E.ax.s, fu = [0, 1, 0], ey = q => E.toward(add(add(p, fx, q * s * .34), fu, s * .32), s * .98); [-1, 1].forEach(q => E.sprite(ey(q), s * .66, -1, [.05, .05, .09, al * 1])); [-1, 1].forEach(q => E.sprite(ey(q), s * .56, -1, [.05, .05, .09, al])); E.sprite(E.toward(add(p, fu, -s * .35), s * 1.02), s * 1.5, E.glyph('−1'), [.08, .075, .12, al]); if (h > 0) { E.blend(1); E.sprite(p, .3 + h * .8, -1, [1, .95, .8, .8 * Math.sin(h * Math.PI)]); E.blend(0); } gl.depthMask(true); });
  },
  test: { get t() { return t; }, set: x => { t = x; rest = 99; }, mode: x => { k = x; } }
});
function mix3(a, b, k) { return a.map((x, i) => mix(x, b[i], k)); }
}
