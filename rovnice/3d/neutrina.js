/* Kapitola Neutrina: skutečný výpočet proměn druhů podél letu (tři druhy, zaokrouhlené naměřené hodnoty). */
{
const E = window.E3, { gl, clamp, mix, ss, num, add, TAU } = E, r = String.raw, prob = window.ANIM.prob;
const C = [[1, .79, .24], [.36, .62, 1], [1, .42, .3]], HEX = ['#ffc93c', '#79b8ff', '#ff7354'], NAME = ['elektronové', 'mionové', 'tauonové'], LM = 1500, EN = .6, W = 1.45, xk = L => mix(-W, W, L / LM), NP = 200;
const U1 = (() => { const s = [.307, .022, .55].map(Math.sqrt), c = [.307, .022, .55].map(x => Math.sqrt(1 - x)), [a, b, d] = s, [A, B, D] = c; return [[A * B, a * B, b], [-a * D - A * d * b, A * D - a * d * b, d * B], [a * d - A * D * b, -A * d - a * D * b, D * B]]; })();
let from = 1, L = 0, det = 295, tab = [], shots = [], wall = [], left = 0, gap = 0, m = 'let', ring = 0;
const table = () => { tab = []; for (let i = 0; i <= NP; i++) tab.push(prob(from, i / NP * LM, EN)); }; table();
const start = (f) => { from = f; table(); L = 0; wall = []; shots = []; left = 0; }, send = n => { wall = []; shots = []; left = n; gap = 0; }, pick = p => { const x = Math.random(); return x < p[0] ? 0 : x < p[0] + p[1] ? 1 : 2; };
const count = f => wall.filter(x => x === f).length, WAVE = [[1, 1, 1], [.62, .5, .98], [.16, .14, .24]], DM = [0, 7.5e-5, 2.5e-3];
E.scenes.push({
  id: 'neutrina', sec: 'hmota', title: 'Neutrino cestou mění druh', calmStep: 1, vf: 1, hint: '', alt: 'Trojrozměrná dráha neutrina ze tří barevných pramenů, které se střídavě zesilují a slábnou',
  freeText: 'Posuň detektor, kam chceš, a pošli do něj sto neutrin. Porovnej, co zachytil, se šancemi podle vzorce.',
  pieces: [['m', r`-\bar\nu^\lambda(\gamma\partial+m^\lambda_\nu)\nu^\lambda`, 'hmotnost neutrin'], ['U', r`\tfrac{ig}{2\sqrt2}W^+_\mu\bar\nu^\lambda\gamma^\mu(1+\gamma^5)U^{lep}_{\lambda\kappa}e^\kappa`, 'míchání druhů'], ['R', r`-\tfrac14\bar\nu_\lambda M^R_{\lambda\kappa}(1-\gamma_5)\hat\nu_\kappa`, 'zatím nepotvrzeno']],
  slider: { label: 'Vzdálenost detektoru', min: 0, max: LM, step: 5, get: () => det, set: x => { det = x; wall = []; shots = []; left = 0; }, text: x => num(x) + ' km' },
  acts: [['send', 'Poslat 100 neutrin'], ['from', 'Jiný druh na startu']],
  ok: ['Šance se počítají ze skutečného vzorce pro tři druhy neutrin a ze zaokrouhlených naměřených hodnot. Součet je vždy 100 %.', 'Energie 0,6 GeV a vzdálenost 295 km odpovídají japonskému pokusu T2K.', 'Detektor losuje každé neutrino zvlášť podle těchto šancí, výsledek proto trochu kolísá jako v opravdovém měření.', 'Vlny v části „Proč se mění“ se rozcházejí přesně podle rozdílů hmotností.'],
  no: ['Počítá se let prázdným prostorem. Vliv hmoty Země a možný rozdíl mezi neutriny a antineutriny jsou vynechané.', 'Skutečný detektor zachytí jen nepatrný zlomek neutrin a tauonová při téhle energii nepozná.', 'Délka samotných vln je smyšlená, ve skutečnosti jsou nesmírně kratší.', 'Člen M^R je rozšíření, které zatím žádný pokus nepotvrdil.'.replace('M^R', 'M<sup>R</sup>')],
  story: [
    { d: 8, h: 'Tři druhy neutrin', t: 'Neutrina jsou elektronová, mionová a tauonová. Skoro s ničím nereagují, každou vteřinu jich tvým tělem proletí biliony.', f: null, cam: s => ({ az: 1.4 + s * .04, el: .5, w: 1 }), go() { start(1); m = 'tri'; } },
    { d: 10, h: 'Barvy se přelévají', t: 'Vyletí mionové neutrino. Barvy ukazují, s jakou šancí bys na tom místě našel který druh. Po 300 kilometrech je skoro celé tauonové.', f: 'U', cam: s => ({ az: .78 + s * .035, el: .42, w: mix(1.05, 1.42, ss(1, 6, s)), x: mix(-.5, 0, ss(1, 6, s)) }), go() { start(1); m = 'let'; } },
    { d: 10, h: 'Proč se mění', t: 'Každý druh je směs tří vln s nepatrně různou hmotností. Cestou se rozcházejí, a tak se mění i směs. Kolik které vlny obsahuje, říká tabulka U.', f: 'U', cam: s => ({ az: 1.75 - s * .03, el: .2, w: 1.6 }), go() { start(1); m = 'vlny'; } },
    { d: 9.5, h: 'Důkaz, že hmotnost mají', t: 'Bez hmotnosti by vlny běžely stejně a barva by se nezměnila, jako u dolní dráhy. Pokusy proměnu potvrdily a v roce 2015 za to byla Nobelova cena.', f: 'm', cam: s => ({ az: 1.2 + s * .02, el: .3, w: 1.6 }), go() { start(1); m = 'dve'; } },
    { d: 10, h: 'Detektor vybere jen jedno', t: 'Zachycené neutrino je vždycky jen jednoho druhu. Kterého, rozhodne náhoda podle těchto šancí. Až po stovkách se ukáže, že vzorec platí.', f: 'U', cam: s => ({ az: 1.3 + s * .02, el: .3, w: 1.6, y: .15 }), go() { start(1); det = 295; m = 'det'; send(100); } }],
  reset() { start(1); det = 295; m = 'tri'; }, free() { m = 'det'; if (wall.length < 100 && !left && !shots.length) send(100); Object.assign(E.goal, { x: 0, y: .15, z: 0, az: 1.35, el: .3, w: 1.6 }); }, drift: .015,
  act(a) { if (a === 'from') start((from + 1) % 3); send(100); }, down: () => false, move() { }, up() { },
  sim(dt, T) {
    L += T * 210; if (L > LM) L = 0; ring = Math.max(0, ring - T * 2.5);
    if (m === 'det') { gap -= T; while (left > 0 && gap < 0) { left--; gap += .045; shots.push({ x: -W, y: (Math.random() - .5) * .1, z: (Math.random() - .5) * .1, f: -1, t: 0 }); } const X = xk(det); shots.forEach(s => { s.x += T * 2; if (s.f < 0 && s.x >= X) { s.f = pick(prob(from, det, EN)); s.x = X; s.i = wall.length; wall.push(s.f); ring = 1; if (s.i % 4 === 0) E.hit([523, 392, 330][s.f], [523, 392, 330][s.f], .1, .12); if (s.i % 12 === 0) E.buzz(6); } if (s.f >= 0) s.t += T * 2.2; }); shots = shots.filter(s => s.t < 1); }
  },
  hud() {
    const D = m === 'det', p = m === 'tri' ? null : prob(from, D ? det : L, EN), n = wall.length, pc = x => num(x * 100) + ' %';
    return { val: D ? (n ? `Zachyceno ${n} ze 100` : 'Detektor') : p ? num(L) + ' km' : 'Tři druhy', lit: { m: m === 'dve' ? 1 : m === 'vlny' ? .7 : .15, U: m === 'tri' ? .1 : m === 'let' || D ? .85 : 1, R: 0 },
      cells: [...[0, 1, 2].map(f => [HEX[f], NAME[f], D ? num(count(f)) : p ? pc(p[f]) : 'ν', D ? 'vzorec ' + num(p[f] * 100, 1) + ' %' : 'šance']), D ? ['', 'vzorec čeká', p.map(x => num(x * 100)).join(':'), 'na stovku'] : ['', 'energie', '0,6 GeV', 'jako v T2K']] };
  },
  gl() { },
  braid(y, P, al = 1, R = .15) { [0, 1, 2].forEach(f => { const pts = []; for (let i = 0; i <= NP; i++) { const q = i / NP, a = q * 9 + f * TAU / 3 + E.clock * .5; pts.push([mix(-W, W, q), y + Math.cos(a) * R, Math.sin(a) * R]); } E.ribbon(pts, q => .005 + .088 * P(Math.min(NP, Math.round(q * NP)))[f], al, C[f]); }); },
  draw() {
    E.floor(0, -1, 0, 2.1, .16); const nu = (p, R, q) => { E.pie(p, R, q, C); }, ink = [.08, .075, .1, 1], g = (p, R) => E.sprite(E.toward(p, R * 1.06), R * 2.1, E.glyph('ν'), ink);
    if (m === 'tri') { [0, 1, 2].forEach(f => { const a = E.clock * .5 + f * TAU / 3, p = [Math.cos(a) * .6, .05 * Math.sin(E.clock * 2 + f), Math.sin(a) * .6]; nu(p, .19, [0, 1, 2].map(x => +(x === f))); gl.depthMask(false); g(p, .19); gl.depthMask(true); E.label(NAME[f], add(p, [0, -.3, 0]), 0, .35 + .65 * ss(-.35, .1, E.dot(p, E.eye) / Math.hypot(...E.eye))); }); return; }
    const p = prob(from, L, EN), X = xk(L), dark = E.ink();
    if (m === 'let' || m === 'dve') { const y = m === 'dve' ? .42 : 0, Z = m === 'dve' ? .17 : .2; nu([X, y, 0], Z, p); if (m === 'dve') nu([X, -.52, 0], Z, prob(from, 0, EN)); gl.depthMask(false); g([X, y, 0], Z); if (m === 'dve') { g([X, -.52, 0], Z); this.braid(-.52, () => tab[0]); E.label('kdyby hmotnost neměla', [0, -.2, 0], 0); E.label('ve skutečnosti', [0, .74, 0], 0); } this.braid(y, i => tab[i]); gl.depthMask(true); [0, 500, 1000, 1500].forEach(k => E.label(k ? num(k) + ' km' : 'start', [xk(k), m === 'dve' ? -.9 : -.42, 0])); }
    if (m === 'vlny') { gl.depthMask(false); [0, 1, 2].forEach(i => { const a = U1[from][i], pts = [], y0 = .56 - i * .4; for (let j = 0; j <= NP; j++) { const x = j / NP, ph = 2 * 1.267 * DM[i] * x * LM / EN; pts.push([mix(-W, W, x), y0 + a * .2 * Math.cos(x * 62 - ph - E.clock * 4), 0]); } E.ribbon(pts, .013, 1, WAVE[i]); E.label((i + 1) + '. vlna', [-W, y0 + .19, 0], 0); }); gl.depthMask(true); const y = -.72; nu([X, y, 0], .13, p); gl.depthMask(false); g([X, y, 0], .13); E.ribbon([[X, y + .13, 0], [X, 0, 0], [X, .78, 0]], .005, .65, dark); gl.depthMask(true); E.label('směs', [X, y, 0], 34); }
    if (m === 'det') {
      const D = xk(det); gl.depthMask(false); this.braid(0, i => tab[i], .5); gl.depthMask(true); const N = 40, c = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU; c.push([D, Math.cos(a) * .36, Math.sin(a) * .36]); } for (const w of [.36, .33]) { const q = c.map(v => [D, v[1] * w / .36, v[2] * w / .36]); E.ribbon(q, w === .36 ? .018 + .016 * ring : .006, w === .36 ? 1 : .5, w === .36 ? dark : [1, .9, .6]); }
      const spot = i => [(i % 20 - 9.5) * .118, 1.05 - (i / 20 | 0) * .118, -.3]; shots.forEach(s => { if (s.f < 0) { const k = clamp((s.x + W) / (2 * W)); E.pie([s.x, s.y, s.z], .05, tab[Math.round(k * NP)], C, 1); } else { const t = ss(0, 1, s.t), q = spot(s.i); E.pie([mix(s.x, q[0], t), mix(s.y, q[1], t), mix(s.z, q[2], t)], .05, [0, 1, 2].map(x => +(x === s.f)), C, 1); } }); const fly = new Set(shots.filter(s => s.f >= 0).map(s => s.i)); wall.forEach((f, i) => { if (!fly.has(i)) E.pie(spot(i), .05, [0, 1, 2].map(x => +(x === f)), C, 1); });
      if (det > 350) E.label('start', [-W, -.4, 0]); E.label('detektor, ' + num(det) + ' km', [D, -.5, 0]);
    }
  },
  test: { prob: (d) => prob(from, d, EN), send, get wall() { return wall; }, set det(x) { det = x; }, U1 }
});
}
