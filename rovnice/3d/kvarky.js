/* Kapitola Kvarky: proton, výměna barev, trubice a její prasknutí. 1 jednotka = 1 femtometr. */
{
const E = window.E3, { gl, clamp, mix, ss, num, add, norm, cross, TAU } = E, r = String.raw;
const COL = [[.88, .13, .2], [.09, .62, .34], [.18, .38, .93]], BREAK = 1.3, SIG = .9, DIR = norm([.86, .3, .42]), Q = .115;
const len = a => Math.hypot(...a), lerp = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), rnd = (a, b) => a + Math.random() * (b - a), ball3 = R => { let p; do p = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]; while (len(p) > 1); return p.map(x => x * R); };
let q = [], mes = [], g = null, wait = 1, pull = null, auto = 0, sparks = [], sea = [], flash = 0, fp = [0, 0, 0], pair = 0, P = {}, beat = 0, turn = 0;
const J = [0, 0, 0];
const reset = () => { q = [0, 1, 2].map(i => ({ f: 'uud'[i], col: i, a: i * TAU / 3 + 1, p: [0, 0, 0], v: [0, 0, 0] })); q.forEach((k, i) => k.p = home(i)); mes = []; g = null; wait = .6; pull = null; auto = 0; sparks = []; flash = 0; pair = 0; };
const home = i => { const k = q[i], R = .45 + .03 * Math.sin(E.clock * 2.3 + i * 2), t = .55 + .25 * Math.sin(turn * .3), c = Math.cos(k.a) * R, s = Math.sin(k.a) * R; return [c, s * Math.sin(t), s * Math.cos(t)]; };
const L = i => len(q[i].p), longest = () => Math.max(...q.map((_, i) => L(i)));
const settle = () => { if (g) { q[g.b].col = g.ca; g = null; wait = .8; } };
const snap = i => { settle(); const k = q[i], d = norm(k.p), l = len(k.p), at = d.map(x => x * l * .52); mes.push({ f: k.f, col: k.col, c: d.map(x => x * l * .78), d, sep: l * .46, a: 0, v: .75, ax: norm(cross(d, [.2, 1, .3])) }); q[i] = { f: 'd', col: k.col, a: k.a, p: at.map(x => x * .96), v: d.map(x => -1.2 * x) }; fp = at; flash = 1; pair = 1; pull = null; auto = 0; for (let n = 0; n < 46; n++) sparks.push({ p: [...at], v: ball3(1.9), t: rnd(.5, 1.1), l: 1.1, c: n % 3 }); E.buzz([60, 40, 25]); E.hit(760, 52, .7, .4, 'triangle'); E.hit(170, 36, .9, .7); };
const swap = () => { const a = Math.random() * 3 | 0, b = (a + 1 + (Math.random() * 2 | 0)) % 3; if (a === pull || b === pull) return; g = { a, b, t: 0, ca: q[a].col, cb: q[b].col }; q[a].col = q[b].col; };
const ups = () => q.filter(k => k.f === 'u').length, NAME = ['částice Δ⁻', 'neutron', 'proton', 'částice Δ⁺⁺'], chB = () => ups() * 2 / 3 - (3 - ups()) / 3, chM = m => m.f === 'u' ? 1 : 0;
const pions = () => { const p = mes.filter(m => m.f === 'u').length, z = mes.length - p, o = []; if (p) o.push((p > 1 ? p + '× ' : '') + 'pion π⁺'); if (z) o.push((z > 1 ? z + '× ' : '') + 'pion π⁰'); return o.join(', '); };
const qm = m => { const e1 = m.d, e2 = m.ax, w = e1.map((x, i) => x * Math.cos(m.a) + e2[i] * Math.sin(m.a)); return [add(m.c, w, m.sep / 2), add(m.c, w, -m.sep / 2)]; };
E.scenes.splice(1, 0, {
  id: 'kvarky', sec: 'gluon', chip: 'Kvarky', title: 'Proč kvark nevytáhneš ven', calmStep: 0, hint: 'Chytni kvark a táhni', alt: 'Trojrozměrný proton se třemi kvarky spojenými svítícími trubicemi',
  freeText: 'Chytni kvark a táhni ho ven. Můžeš to zkoušet pořád dokola, pokaždé vznikne další pion. Tažením vedle otáčíš pohled.',
  pieces: [['qg', r`\tfrac12ig_s\lambda^a_{ij}(\bar q_i\gamma^\mu q_j)g^a_\mu`, 'kvark a gluon'], ['g3', r`-g_sf^{abc}\partial_\mu g^a_\nu g^b_\mu g^c_\nu`, 'tři gluony'], ['g4', r`-\tfrac14g_s^2f^{abc}f^{ade}g^b_\mu g^c_\nu g^d_\mu g^e_\nu`, 'čtyři gluony'], ['np', r`-\bar d_j(\gamma\partial+m_d)d_j`, 'nový pár kvarků']],
  acts: [['pull', 'Vytáhnout za mě'], ['new', 'Nový proton']],
  ok: ['Trubice má energii asi 0,9 GeV na každý femtometr a její síla s délkou neslábne. Odpovídá to tíze asi 15 tun.', 'Náboj se sčítá ze skutečných zlomků ⅔ a −⅓. Před prasknutím i po něm vyjde +1.', 'Barvy kvarků i s letícím gluonem se vždy složí do bílé.', 'Neutron, piony i částice Δ⁻ jsou skutečné kombinace kvarků.'],
  no: ['Skutečný proton je plný dalších gluonů a krátce žijících párů. Záblesky je jen naznačují.', 'Kvarky nejsou barevné kuličky. Barva je název pro druh náboje silné síly.', 'Místo prasknutí je nastavené na 1,3 femtometru. Ve skutečnosti rozhoduje náhoda.', 'Zvuk je jen pro pocit, nic se z něj neměří.'],
  story: [
    { d: 7.5, h: 'Proton zblízka', t: 'Uvnitř jsou tři kvarky: dva u a jeden d. Drží je gluony, částice silné síly. Mezi nimi to vře krátkými záblesky.', f: 'qg', cam: t => ({ az: .4 + t * .1, el: .3, w: mix(2.6, 1.02, ss(0, 5, t)) }), go: reset },
    { d: 9, h: 'Kvarky si mění barvy', t: 'Kvark vyšle gluon a změní barvu, druhý ho pohltí a změní ji taky. Všechny barvy dohromady dají pořád bílou.', f: 'qg', cam: t => ({ az: 1.2 + t * .09, el: .42, w: .92 }), go() { if (mes.length) reset(); pull = null; auto = 0; }, ts: () => .6 },
    { d: 9, h: 'Pole se stáhne do trubice', t: 'Gluony působí i samy na sebe. Pole mezi kvarky proto netvoří oblak, ale trubici. Drží, jako by na ní viselo 15 tun, a s délkou neslábne.', f: 'g3', cam: t => ({ az: 1.95 + t * .03, el: .3, w: mix(1, 1.35, ss(1, 6, t)), x: DIR[0] * .35 * ss(1, 7, t), y: DIR[1] * .35 * ss(1, 7, t), z: DIR[2] * .35 * ss(1, 7, t) }), go() { reset(); settle(); pull = 1; auto = 1; } },
    { d: 8.5, h: 'Trubice praská', t: 'Zpomaleně: energie v trubici už stačí na nový pár, kvark a antikvark. Trubice praskne a z jedné částice jsou dvě.', f: 'np', cam: t => ({ az: 2.2 + t * .04, el: .28, w: mix(1.25, 1.5, ss(3, 8, t)), x: DIR[0] * .55, y: DIR[1] * .55, z: DIR[2] * .55 }), go() { if (mes.length || pull !== 1) { reset(); pull = 1; } auto = 2; q[1].p = DIR.map(x => x * 1.1); }, ts: t => mix(.45, .9, ss(4.5, 7, t)) },
    { d: 9, h: 'Osamělý kvark nezískáš', t: 'Zbyl neutron a pion. Každý z nich je zase bílý a náboj sedí: 1 = 0 + 1. Volný kvark ještě nikdo nikdy neviděl.', f: null, cam: t => ({ az: 2.5 + t * .05, el: .4, w: 1.75, x: DIR[0] * .6, y: DIR[1] * .6, z: DIR[2] * .6 }), go() { if (!mes.length) { reset(); q[1].p = DIR.map(x => x * 1.32); snap(1); flash = 0; sparks = []; } } }],
  reset, free() { pull = null; auto = 0; Object.assign(E.goal, { x: 0, y: 0, z: 0, el: .35, w: 1.62, az: E.cam.az }); if (mes.length) mes.forEach(m => m.v = Math.max(m.v, .3)); },
  act(a) { if (a === 'new') reset(); if (a === 'pull') { if (mes.length > 4) reset(); settle(); pull = q.findIndex(k => k.f === 'u'); if (pull < 0) pull = 0; auto = 3; beat = 0; q[pull].d = norm(add(q[pull].p, E.ax.s, .6)); q[pull].t0 = E.clock; } },
  down(x, y) { let b = -1, d = 46; q.forEach((k, i) => { const p = E.project(k.p), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; b = i; } }); if (b < 0) return false; if (mes.length > 5) mes.shift(); settle(); pull = b; auto = 0; this.move(x, y); E.buzz(8); return true; },
  move(x, y) { if (pull === null) return; const d = E.ray(x, y), k = -E.dot(E.eye, E.ax.f) / E.dot(d, E.ax.f); q[pull].to = add(E.eye, d, k); },
  up() { if (pull !== null) q[pull].to = null; pull = null; },
  sim(dt, T) {
    turn += T; q.forEach((k, i) => { k.a += T * .8; });
    if (auto && pull !== null) { const k = q[pull]; if (auto === 1) k.to = DIR.map(x => x * mix(.46, 1.12, ss(.8, 8, E.st))); if (auto === 2) k.to = DIR.map(x => x * mix(1.1, 1.38, ss(.4, 3.2, E.st))); if (auto === 3) { k.to = k.d.map(x => x * mix(.46, 1.42, ss(0, 2.8, E.clock - k.t0))); } }
    q.forEach((k, i) => { if (i === pull && k.to) { const a = 1 - Math.exp(-dt * 12); k.p = lerp(k.p, k.to, a); k.v = [0, 0, 0]; } else { const h = home(i), f = Math.exp(-5 * T); k.v = k.v.map((x, j) => (x + (h[j] - k.p[j]) * 48 * T) * f); k.p = add(k.p, k.v, T); } });
    if (pull !== null && L(pull) > BREAK) snap(pull);
    const l = longest(); if (pull !== null && l > .65) { beat -= dt; if (beat < 0) { beat = mix(.5, .07, clamp((l - .65) / .6)); E.buzz(Math.round(mix(5, 16, clamp((l - .65) / .6)))); } }
    if (g) { g.t += T * 1.5; if (g.t >= 1) { q[g.b].col = g.ca; E.hit([330, 392, 494][g.ca], [330, 392, 494][g.ca] * .98, .16, .35, 'triangle'); g = null; wait = E.mode === 'story' && E.step === 1 ? .35 : .8; } } else if ((wait -= T) < 0) { swap(); wait = .3; }
    mes.forEach((m, i) => { const far = 1.45 + i * .1; m.v = Math.max(0, m.v - T * .35); if (len(m.c) < far) m.c = add(m.c, m.d, T * Math.max(.05, m.v)); m.sep += (.3 - m.sep) * (1 - Math.exp(-T * 5)); m.a += T * 2; });
    for (let i = 0; i < mes.length; i++) for (let j = 0; j < i; j++) { const d = add(mes[i].c, mes[j].c, -1), s = len(d) || .01; if (s < .8) { const k = (.8 - s) * T * 2.5 / s; mes[i].c = add(mes[i].c, d, k); mes[j].c = add(mes[j].c, d, -k); } }
    flash = Math.max(0, flash - T * 1.6); pair = Math.max(0, pair - T * .35); sparks.forEach(s => { s.p = add(s.p, s.v, T); s.v = s.v.map(x => x * Math.exp(-1.8 * T)); s.t -= T; }); sparks = sparks.filter(s => s.t > 0);
    while (sea.length < 30) sea.push({ p: ball3(.72), t: rnd(0, 1), k: rnd(.7, 1.8), c: Math.random() * 3 | 0 }); sea.forEach(s => { s.t += T * s.k; if (s.t > 1) Object.assign(s, { p: ball3(.72), t: 0, k: rnd(.7, 1.8), c: Math.random() * 3 | 0 }); });
  },
  voices: (E, o) => ({ t: E.voice(o, 'triangle'), n: E.noise(o, 2) }),
  hear(w) { const l = longest(), k = pull !== null ? clamp((l - .5) / .8) : 0; E.to(w.t.f, 70 + 240 * k * k); E.to(w.t.g, .3 * k); E.to(w.n.f, 300 + 1500 * k); E.to(w.n.g, .22 * k ** 3); },
  hud() {
    const l = longest(), b = Math.round(chB()), t = b + mes.reduce((a, m) => a + chM(m), 0), n = NAME[ups()];
    return { val: mes.length ? n[0].toUpperCase() + n.slice(1) + ' + ' + pions() : 'Proton', lit: { qg: g ? Math.max(1 - g.t * 2.2, g.t * 2.2 - 1.2, .25) : .1, g3: clamp((l - .4) / .5), g4: clamp((l - .55) / .75) * .9, np: pair * 1.6 },
      cells: [['', 'délka trubice', num(l, 2) + ' fm', 'praskne kolem 1,3'], ['', 'energie v ní', num(l * SIG, 2) + ' GeV', '0,9 na femtometr'], ['', 'náboj celku', (t > 0 ? '+' : '') + num(t), mes.length ? `${num(b)} + ${num(t - b)}, sedí` : '⅔ + ⅔ − ⅓'], ['', 'volné kvarky', '0', 'vždycky']] };
  },
  gl(E) {
    P.tube = E.prog(`layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec3 uA,uB,uU,uV;uniform float uR,uTime;out vec3 vN;out vec3 vP;out float vT;void main(){vec3 n=cos(a.y)*uU+sin(a.y)*uV;float l=distance(uA,uB),w=1.+.09*sin(a.x*l*16.-uTime*5.);vN=n;vT=a.x*l;vP=mix(uA,uB,a.x)+n*uR*w;gl_Position=uVP*vec4(vP,1.);}`,
      `in vec3 vN;in vec3 vP;in float vT;uniform vec3 uEye,uSky;uniform float uTime,uHot,uDark;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float f=max(dot(N,V),0.),fr=pow(1.-f,2.);float b=.5+.5*sin(vT*38.-uTime*9.);vec3 c=mix(vec3(1.,.86,.72),vec3(1.,.95,.45),uHot);c=mix(c,vec3(1.),b*.35);c+=env(reflect(-V,N),uSky)*fr*.4+pow(max(dot(N,normalize(L+V)),0.),60.);o=vec4(c,clamp(.26+.5*fr+.16*b+uHot*.22,0.,.95));}`);
    P.shell = E.prog(`layout(location=0)in vec3 a;uniform mat4 uVP;uniform vec4 uS;uniform float uTime;out vec3 vN;out vec3 vP;void main(){vec3 n=a;float w=1.+.018*sin(a.x*7.+uTime*1.7)+.018*sin(a.y*8.-uTime*1.3+a.z*5.);vN=n;vP=uS.xyz+a*uS.w*w;gl_Position=uVP*vec4(vP,1.);}`,
      `in vec3 vN;in vec3 vP;uniform vec3 uEye,uSky;uniform float uA,uDark;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float f=abs(dot(N,V)),fr=pow(1.-f,2.4);vec3 c=mix(uSky,vec3(1.,.95,.88),.55+.35*fr)+pow(max(dot(N,normalize(L+V)),0.),70.)*.8;o=vec4(c,uA*(.10+.62*fr+pow(max(dot(N,normalize(L+V)),0.),70.)*.6));}`);
    const v = [], A = 26, C = 18; for (let i = 0; i <= A; i++) for (let j = 0; j <= C; j++) v.push(i / A, j / C * TAU); P.mesh = E.mesh(v, 2, E.gridIdx(A, C));
  },
  rope(a, b, hot) { const d = add(b, a, -1), l = len(d); if (l < .05) return; const w = norm(d), U = norm(cross(w, Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), V = cross(w, U), n = Math.min(150, 24 + (l * 95 | 0)), pts = []; for (let i = 0; i <= n; i++) { const t = i / n, h = t * l * 52 - E.clock * 5, R = .036 * Math.min(1, t * 8, (1 - t) * 8); pts.push(add(add(add(a, d, t), U, Math.cos(h) * R), V, Math.sin(h) * R)); } E.ribbon(pts, .0085, .95, mix(0, 1, hot) > .5 ? [.75, .16, .05] : [.42, .1, .06]); const u = E.use(P.tube); gl.uniform3fv(u.uA, a); gl.uniform3fv(u.uB, b); gl.uniform3fv(u.uU, U); gl.uniform3fv(u.uV, V); gl.uniform1f(u.uR, .064); gl.uniform1f(u.uHot, hot); E.drawMesh(P.mesh); },
  draw() {
    E.floor(-.05, -1.15, -.03, 1.9, .24);
    const letter = (p, s, c, col = [1, 1, 1, 1]) => E.sprite(E.toward(p, s * 1.06), s * 2.5, E.glyph(c), col), quark = (p, k, big = 1) => E.sphere(p, Q * big, COL[k], 0, null, 1), balls = [];
    q.forEach((k, i) => { quark(k.p, k.col, i === pull ? 1.12 : 1); balls.push([k.p, Q * (i === pull ? 1.12 : 1), k.f]); }); E.sphere(J, .045, [1, .9, .8], .3);
    mes.forEach(m => { const [a, b] = qm(m); quark(a, m.col, .95); E.sphere(b, Q * .95, [1, 1, 1], 0, COL[m.col], 1); balls.push([a, Q * .95, m.f], [b, Q * .95, 'd̄', [.08, .075, .1, 1]]); });
    let gp = null; if (g) { const a = q[g.a].p, b = q[g.b].p, t = ss(0, 1, g.t), up = norm(add(add(a, b), [0, .4, 0])); gp = add(lerp(a, b, t), up, Math.sin(t * Math.PI) * .2); E.sphere(gp, .05, COL[g.ca], .15, COL[g.cb]); }
    gl.depthMask(false);
    E.blend(1); sea.forEach(s => { const a = Math.sin(s.t * Math.PI) ** 2; E.sprite(s.p, .05 + .07 * a, -1, [...lerp(COL[s.c], [1, .95, .8], .5), a]); E.sprite(s.p, .028, -1, [1, 1, 1, a]); }); E.blend(0);
    q.forEach(k => { const l = len(k.p); this.rope(J, add(k.p, norm(k.p), -Q * .7), clamp((l - .5) / .75)); }); mes.forEach(m => { const [a, b] = qm(m); this.rope(a, b, clamp((m.sep - .35) * 3)); });
    if (g) { const a = q[g.a].p, b = q[g.b].p, up = norm(add(add(a, b), [0, .4, 0])), pts = []; for (let i = 0; i <= 40; i++) { const f = i / 40, t = ss(0, 1, Math.max(0, g.t - .3 * (1 - f))), h = f * 26, R = .022 * f; pts.push(add(add(add(lerp(a, b, t), up, Math.sin(t * Math.PI) * .2), E.ax.u, Math.sin(h) * R), E.ax.s, Math.cos(h) * R)); } E.ribbon(pts, .008, f => f, [1, 1, 1]); }
    const sh = (c, R, al) => { const u = E.use(P.shell); gl.uniform4f(u.uS, ...c, R); gl.uniform1f(u.uA, al); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); E.drawMesh(E.sph); gl.cullFace(gl.BACK); E.drawMesh(E.sph); gl.disable(gl.CULL_FACE); };
    balls.forEach(b => letter(b[0], b[1], b[2], b[3])); mes.forEach(m => sh(m.c, .36, clamp(1 - (m.sep - .3) * 3))); sh(J, .84, clamp(1.25 - (longest() - .5)));
    E.blend(1); sparks.forEach(s => E.sprite(s.p, .07 * clamp(s.t * 2), -1, [1, .85, .5, clamp(s.t * 1.6)])); if (flash > 0) { E.sprite(fp, .3 + (1 - flash) * 1.3, -1, [1, .9, .6, flash]); E.sprite(fp, .25, -1, [1, 1, 1, flash]); } if (gp) E.sprite(gp, .22, -1, [1, 1, 1, .4]); E.blend(0); gl.depthMask(true);
  },
  test: { get q() { return q; }, get mes() { return mes; }, L, longest, chB, chM, g: () => g, reset }
});
}
