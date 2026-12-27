/* Pokus Objev Higgsův boson: srážky, čtyři leptony, hmotnost spočítaná ze stop a graf. Osa x je směr svazku. */
{
const E = window.E3, { gl, clamp, mix, ss, num, add, TAU } = E, r = String.raw;
const LO = 70, BW = 5, NB = 28, SIG = .075, RES = .018, WB = [10, 11], C0 = [0, .4, 0], RC = .43, RM = .62, X1 = .8;
const rnd = (a, b) => a + Math.random() * (b - a), gs = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());
const dir = () => { const c = rnd(-1, 1), s = Math.sqrt(1 - c * c), p = rnd(0, TAU); return [c, s * Math.cos(p), s * Math.sin(p)]; };
const boost = (v, b) => { const b2 = E.dot(b, b), g = 1 / Math.sqrt(1 - b2), p = v.slice(1), bp = E.dot(b, p), k = b2 > 1e-12 ? (g - 1) / b2 * bp + g * v[0] : 0; return [g * (v[0] + bp), ...p.map((x, i) => x + b[i] * k)]; };
const two = (M, a, b) => { const p = Math.sqrt(Math.max(0, (M * M - (a + b) ** 2) * (M * M - (a - b) ** 2))) / (2 * M), d = dir(); return [[Math.hypot(a, p), ...d.map(x => x * p)], [Math.hypot(b, p), ...d.map(x => -x * p)]]; };
const inv = l => { const s = l.reduce((a, v) => a.map((x, i) => x + v[i]), [0, 0, 0, 0]); return Math.sqrt(Math.max(0, s[0] ** 2 - s[1] ** 2 - s[2] ** 2 - s[3] ** 2)); };
/* hmotnost srážky bez Higgse: rozpady jednoho Z, plynulé pozadí a dvojice Z nad 182 GeV */
const back = () => { const x = Math.random(); if (x < .14) return 91.2 + 1.3 * gs(); if (x < .56) return rnd(100, 182); let m; do m = 182 - Math.log(1 - Math.random()) * 28; while (m > 209); return m; };
function event(h = Math.random() < SIG) {
  const M = h ? 125.2 : back(); let a, b; if (M > 184) { a = b = Math.min(91.2, M / 2 - .3); } else if (M > 106) { a = Math.min(91.2 + 1.2 * gs(), M - 14); b = rnd(12, Math.max(12.5, Math.min(M - a - .5, 62))); } else { a = rnd(.5, .78) * M; b = rnd(5, Math.max(5.5, M - a - 1)); }
  const B = [rnd(-.3, .3), .1 * gs(), .1 * gs()].map(x => clamp(x, -.35, .35)), t = []; two(M, a, b).forEach((z, i) => { const kind = Math.random() < .5 ? 0 : 1; two([a, b][i], 0, 0).forEach((v, j) => t.push({ kind, q: j ? -1 : 1, p: boost(boost(v, z.slice(1).map(x => x / z[0])), B) })); });
  const exact = inv(t.map(l => l.p)); t.forEach(l => { const k = 1 + RES * gs(); l.m = l.p.map(x => x * k); l.path = path(l); }); return { h, M, exact, m: inv(t.map(l => l.m)), t };
}
function path(l) {
  const [, px, py, pz] = l.p, pT = Math.hypot(py, pz) || .1, f = Math.atan2(pz, py), R = Math.max(.3, pT * .05) * l.q, lim = l.kind ? RM : RC, o = []; for (let i = 0; i <= 26; i++) { const s = i / 26 * 1.3, a = s / R, y = R * Math.sin(a), z = R * (1 - Math.cos(a)), x = px / pT * s; o.push(add(C0, [x, y * Math.cos(f) - z * Math.sin(f), y * Math.sin(f) + z * Math.cos(f)])); if (Math.hypot(y, z) >= lim || Math.abs(x) >= X1 + (l.kind ? .22 : 0)) break; } return o;
}
let hist = [], pop = [], n = 0, ev = null, et = 0, queue = 0, gap = 0, rate = .05, found = 0, flash = 0, exp = null, P = {}, slowEv = false;
const clear = () => { hist = Array(NB).fill(0); pop = Array(NB).fill(0); n = 0; ev = null; queue = 0; found = 0; flash = 0; }; clear();
const put = e => { ev = e; n++; const i = Math.floor((e.m - LO) / BW); if (i >= 0 && i < NB) { hist[i]++; pop[i] = 1; } if (!found && n > 60 && sigma() >= 5) { found = n; flash = 1; E.buzz([60, 50, 60, 50, 120]); [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => E.hit(f, f, .3, .5, 'triangle'), k * 110)); } };
const single = h => { queue = 0; slowEv = true; ev = event(h); et = -.75; }, many = (k, t) => { slowEv = false; queue = k; rate = t / k; gap = 0; if (ev && et < 0) put(ev); };
const seen = () => hist[WB[0]] + hist[WB[1]], want = () => n * (1 - SIG) * (exp[WB[0]] + exp[WB[1]]), sigma = () => { const b = want(); return b > 0 ? (seen() - b) / Math.sqrt(b) : 0; };
const curve = () => { exp = Array(NB).fill(0); const k = 60000; for (let i = 0; i < k; i++) { const m = back(), q = Math.floor((m + m * .0095 * gs() - LO) / BW); if (q >= 0 && q < NB) exp[q] += 1 / k; } }; curve();
const gx = i => -1.18 + (i + .5) / NB * 2.36, GY = -1.02, GZ = .5, col = k => k ? [1, .42, .3] : [1, .79, .24];
E.scenes.push({
  id: 'objev', sec: 'higgs', title: 'Objev Higgsův boson', calmStep: 2, vf: 1.12, hint: '', alt: 'Trojrozměrný detektor se stopami částic a pod ním sloupcový graf hmotností',
  freeText: 'Srážej, dokud jistota nepřesáhne 5 sigma. Pak začni znovu a uvidíš, že objev přijde pokaždé jindy.',
  pieces: [['tt', r`-\tfrac g2\tfrac{m_u}MH\,\bar uu`, 'Higgs vznikne přes top'], ['hz', r`-\tfrac12g\tfrac M{c_w^2}Z^0_\mu Z^0_\mu H`, 'rozpadne se na dva Z'], ['zl', r`\tfrac{ig}{4c_w}Z^0_\mu\,\bar e\gamma^\mu(4s_w^2-1-\gamma^5)e`, 'Z na dva leptony']],
  acts: [['one', 'Jedna srážka'], ['fifty', '50 srážek'], ['new', 'Začít znovu']],
  ok: ['Hmotnost se v každé srážce opravdu počítá ze čtyř stop: sečte se energie a hybnost a z nich vyjde hmotnost původní částice, m² = E² − p².', 'Detektor měří energii s chybou asi 2 %. Proto není špička u 125 GeV ostrá.', 'Jistota je počet srážek navíc oproti očekávání, vydělený odmocninou z očekávání. Fyzici říkají objev od 5 sigma.', 'Rozpad na dva bosony Z a čtyři leptony byl jednou z cest, jak Higgse v roce 2012 našli.'],
  no: ['Vidíš jen předem vybrané srážky. Ve skutečnosti připadá jeden takový Higgs zhruba na deset bilionů srážek.', 'Higgsů je tu proti pozadí nastaveno víc než doopravdy, aby ti objev netrval roky.', 'Tvar pozadí je zjednodušený, zakřivení stop v magnetu je zesílené a detektor má jen tři vrstvy.', 'Skutečná měření používají složitější statistiku než jeden vzorec.'],
  story: [
    { d: 8, h: 'Srážka dvou protonů', t: 'V urychlovači LHC proti sobě letí protony skoro rychlostí světla. Detektor kolem místa srážky zachytí, co z ní vyletí.', f: 'tt', cam: s => ({ az: 1.25 + s * .04, el: .24, w: 1.15, y: .3 }), go() { clear(); single(true); }, ts: () => .55 },
    { d: 9, h: 'Čtyři stopy', t: 'Občas z místa vyletí čtyři elektrony nebo miony. Mohly vzniknout z Higgse, který se rozpadl na dva bosony Z.', f: 'hz', cam: s => ({ az: 1.6 + s * .05, el: .3, w: .98, y: .4 }), go() { clear(); single(true); }, ts: () => .42 },
    { d: 9, h: 'Zvaž, co už neexistuje', t: 'Z energie a směru čtyř stop spočítáš hmotnost částice, která se dávno rozpadla. Každá srážka přidá jeden dílek do grafu.', f: 'zl', cam: s => ({ az: 1.5 + s * .015, el: .14, w: 1.32 }), go() { clear(); single(true); this.again = 0; }, ts: () => .8, ev(s) { if (s > 3 && this.again === 0) { this.again = 1; single(false); } if (s > 5.8 && this.again === 1) { this.again = 2; single(false); } } },
    { d: 9.5, h: 'Jedna srážka nic nedokáže', t: 'Stejné stopy vznikají i bez Higgse. Černá čára ukazuje, kolik jich čekáme bez něj. Rozhodnou až stovky srážek.', f: null, cam: s => ({ az: 1.6 - s * .01, el: .12, w: 1.3 }), go() { clear(); many(70, 8); } },
    { d: 11, h: 'Hrbolek u 125 GeV', t: 'Tady jich přibývá víc, než by mělo. Když jistota přesáhne 5 sigma, je to objev. Přesně tak to fyzici oznámili 4. července 2012.', f: 'hz', cam: s => ({ az: 1.55 - s * .01, el: .12, w: 1.3 }), go() { if (n < 40) { clear(); for (let i = 0; i < 70; i++) put(event()); } many(330, 9); } }],
  reset() { clear(); }, free() { queue = 0; Object.assign(E.goal, { x: 0, y: 0, z: 0, az: 1.57, el: .14, w: 1.3 }); }, drift: 0,
  act(a) { if (a === 'one') single(); if (a === 'fifty') many(50, 2.6); if (a === 'new') clear(); }, down: () => false, move() { }, up() { },
  sim(dt, T) {
    if (E.mode === 'story') this.story[E.step].ev?.(E.st); const was = et; et += T; if (slowEv && was < 0 && et >= 0) { put(ev); E.hit(240, 60, .5, .35, 'triangle'); E.buzz(20); }
    if (queue > 0) { gap -= dt; let k = 0; while (queue > 0 && gap < 0) { put(event()); queue--; gap += rate; k++; } if (k) { et = .25; if (Math.random() < .5) E.hit(180 + ev.m * 2.4, 180 + ev.m * 2.4, .06, .08); } }
    pop = pop.map(x => Math.max(0, x - dt * 2.4)); flash = Math.max(0, flash - dt * .5);
  },
  hud() {
    const s = sigma(), b = want(), on = ev && et > 0 && slowEv ? clamp(1.4 - et * .5) : 0; return { val: found ? `Objev! ${num(Math.max(5, s), 1)} σ` : n ? 'Srážek: ' + num(n) : 'Detektor', lit: { tt: et < 0 && ev ? .8 : 0, hz: ev && ev.h ? Math.max(on, .15) : 0, zl: on },
      cells: [['', 'hmotnost', ev && et >= 0 ? num(ev.m, 1) + ' GeV' : '–', 'poslední, ze čtyř stop'], ['', 'u 125 GeV', num(seen()), 'srážek v grafu'], ['', 'bez Higgse', num(b, 1), 'tolik bys čekal'], ['', 'jistota', n < 30 ? 'málo dat' : num(Math.max(0, s), 1) + ' σ', 'objev je od 5']] };
  },
  gl(E) { },
  draw() {
    const ink = E.ink(), white = [.95, .97, 1]; E.floor(0, -1.12, .2, 1.9, .16);
    // graf
    const top = Math.max(9, ...hist, ...(n ? exp.map(x => x * n) : [0])), H = x => x / top * .74; hist.forEach((v, i) => { const w = WB.includes(i), h = Math.max(.004, H(v)); E.box([gx(i), GY + h / 2, GZ], [.033, h / 2, .05], w ? mixc([1, .72, .16], [1, 1, 1], pop[i] * .6) : mixc(E.dark ? [.5, .68, .95] : [.2, .4, .85], [1, 1, 1], pop[i] * .6)); }); E.box([0, GY - .012, GZ], [1.22, .01, .08], ink);
    // detektor
    gl.depthMask(false); const ring = (x, R, w, a) => { const p = []; for (let i = 0; i <= 56; i++) { const q = i / 56 * TAU; p.push(add(C0, [x, Math.cos(q) * R, Math.sin(q) * R])); } E.ribbon(p, w, a, white); };
    E.pipe(add(C0, [-X1, 0, 0]), add(C0, [X1, 0, 0]), .2, white, { alpha: .07 }); E.pipe(add(C0, [-X1, 0, 0]), add(C0, [X1, 0, 0]), RC, white, { alpha: .1 }); E.pipe(add(C0, [-X1 - .2, 0, 0]), add(C0, [X1 + .2, 0, 0]), RM, white, { alpha: .07 });
    [-X1, 0, X1].forEach(x => { ring(x, RC, .008, .8); ring(x, .2, .004, .5); }); [-X1 - .2, X1 + .2].forEach(x => ring(x, RM, .009, .75)); E.ribbon([add(C0, [-1.7, 0, 0]), C0, add(C0, [1.7, 0, 0])], .004, .45, ink);
    if (n > 8) { const p = exp.map((x, i) => [gx(i), GY + H(x * n * (1 - SIG)), GZ + .06]); E.ribbon(p, .009, .95, ink); }
    // stopy
    if (ev && et > 0) ev.t.forEach(l => { const k = clamp((et - .02) / .42), m = Math.max(2, Math.ceil(k * l.path.length)), p = l.path.slice(0, m), e = p[p.length - 1]; E.ribbon(p, .016, 1, col(l.kind)); if (k >= 1) { gl.depthMask(true); if (l.kind) E.sphere(e, .035, col(1)); else { const q = l.path[l.path.length - 2], d = E.norm(add(e, q, -1)); E.pipe(e, add(e, d, .05 + Math.min(.2, l.p[0] * .0026)), .03, col(0)); } gl.depthMask(false); } });
    gl.depthMask(true); if (ev && et < 0) [-1, 1].forEach(s => E.sphere(add(C0, [s * (.02 - et * 2.1), 0, 0]), .06, [1, .36, .28])); gl.depthMask(false);
    E.blend(1); if (ev && et >= 0 && et < .5) E.sprite(C0, .25 + et * 1.5, -1, [1, .92, .7, 1 - et * 2]); if (flash > 0) { E.sprite([gx(10.5), GY + .4, GZ], 1.2, -1, [1, .8, .3, flash]); } E.blend(0); gl.depthMask(true);
    [[80, ''], [91, '91'], [125, '125'], [160, '160'], [200, '200']].forEach(([m, t]) => t && E.label(t, [-1.18 + (m - LO) / (NB * BW) * 2.36, GY - .02, GZ], 15)); if (slowEv && ev && et > .5 && E.step < 2 && E.mode === 'story') { E.label('žluté stopy: elektrony', add(C0, [0, -RM - .1, 0]), 6); E.label('červené stopy: miony', add(C0, [0, -RM - .1, 0]), 24); }
  },
  test: { event, inv, sigma, many, put, clear, get n() { return n; }, get exp() { return exp; }, get hist() { return hist; } }
});
function mixc(a, b, k) { return a.map((x, i) => mix(x, b[i], k)); }
}
