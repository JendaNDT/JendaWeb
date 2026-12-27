/* Kapitola Vlny: skutečný výpočet volného pole (Kleinova-Gordonova rovnice) na mřížce. */
{
const E = window.E3, { gl, clamp, mix, ss, num } = E, r = String.raw;
const N = 160, SZ = 2, CELL = 2 * SZ / (N - 1), HS = .27, K = .45, RATE = 34, WALL = 3.4, HZ = 700;
const u = new Float32Array(N * N), v = new Float32Array(N * N), mm = new Float32Array(N * N), damp = new Float32Array(N * N), dc = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = Math.hypot(i - (N - 1) / 2, j - (N - 1) / 2) / (N / 2); damp[j * N + i] = q > .8 ? 2.2 * ((q - .8) / .2) ** 2 : 0; }
let m = 0, lanes = null, grab = false, last = null, tick = 0, done = {}, P = {}, en = { s: 0, h: 0, A: [0, 0, 0], B: [0, 0, 0] }, mark = [null, null];
const mass = (a, b = a) => { m = a; lanes = a === b ? null : [a, b]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = j - (N - 1) / 2; mm[j * N + i] = lanes && Math.abs(d) < 2 ? WALL : (d < 0 ? a : b) ** 2; } };
const still = () => { u.fill(0); v.fill(0); mark = [null, null]; };
const vg = q => K / Math.hypot(K, q), HALF = (N - 1) / 2;
const poke = (ci, cj, a, s = 3.4) => { const R = Math.ceil(s * 3.2); for (let j = Math.max(1, cj - R | 0); j < Math.min(N - 1, cj + R); j++) for (let i = Math.max(1, ci - R | 0); i < Math.min(N - 1, ci + R); i++) u[j * N + i] += a * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (2 * s * s)); };
const packet = (cj, q, sz = 10) => { const w = Math.hypot(K, q), g = vg(q), sx = 9, ci = 26; for (let j = 1; j < N - 1; j++) { if (lanes && (j < HALF) !== (cj < HALF)) continue; for (let i = 1; i < N - 1; i++) { const x = i - ci, e = 1.15 * Math.exp(-x * x / (2 * sx * sx) - (j - cj) ** 2 / (2 * sz * sz)); if (e < .002) continue; const n = j * N + i; u[n] += e * Math.cos(K * x); v[n] += e * (w * Math.sin(K * x) + g * x / (sx * sx) * Math.cos(K * x)); } } };
const once = (k, t, f) => { if (E.st >= t && !done[k]) { done[k] = 1; f(); } };
const drop = () => { poke(HALF, HALF, -3.4, 3.8); E.hit(520, 210, .3, .3); E.buzz(14); };
const race = () => { still(); packet(HALF - 30, lanes[0]); packet(HALF + 30, lanes[1]); };
const rest = () => { still(); poke(HALF, HALF - 36, 1.5, 14); poke(HALF, HALF + 36, 1.5, 14); if (lanes) for (let i = 0; i < N; i++) for (let j = HALF - 2 | 0; j < HALF + 3; j++) u[j * N + i] = 0; };
E.scenes.unshift({
  id: 'vlny', sec: 'sila', chip: 'Vlny', title: 'Částice je vlna v poli', calmStep: 1, minEl: .15, vf: .95, drift: .03, hint: 'Ťukni do pole nebo po něm přejeď', alt: 'Trojrozměrná hladina pole, po které běží vlny',
  freeText: 'Ťukni do pole nebo po něm přejeď prstem. Posuvníkem mu přidáš hmotnost. Sleduj, jak se energie přelévá mezi kousky rovnice.',
  pieces: [['fo', r`-\tfrac12\partial_\mu A_\nu\partial_\mu A_\nu`, 'světlo'], ['sir', r`-\partial_\nu W^+_\mu\partial_\nu W^-_\mu`, 'šíření'], ['hm', r`-M^2W^+_\mu W^-_\mu`, 'hmotnost']],
  acts: [['packet', 'Poslat částici'], ['drop', 'Ťuknout'], ['calm', 'Uklidnit'], ['turn', 'Otočit']],
  slider: { label: 'Hmotnost', min: 0, max: .9, step: .05, get: () => m, set: x => mass(x), text: x => x === 0 ? 'nulová, jako foton' : num(x, 2) },
  ok: ['Hladina se opravdu počítá: 25 600 bodů se řídí rovnicí volného pole, tedy kousky s ∂ a M².', 'Rychlost vlny je vzorec k / √(k² + m²). Kuličky v závodě sledují místo, kde má vlna nejvíc energie.', 'Podíl energie se měří přímo z hladiny.', 'Výška tónu odpovídá tomu, jak rychle pole v klidu kmitá, a to určuje hmotnost.'],
  no: ['Skutečný prostor má tři rozměry, tady je z něj plocha.', 'Výška hladiny je hodnota pole, nic se doopravdy nezvedá.', 'Jednotky jsou smyšlené a chybí kvantové jevy, třeba to, že energie přichází po celých dávkách.', 'Přepážka uprostřed závodu je přidaná, aby se obě pole neovlivňovala.'],
  story: [
    { d: 6.5, h: 'Prázdný prostor není prázdný', t: 'Vyplňuje ho pole. Tady vidíš jeho plochý výřez, zatím v klidu. Každá částice je jen jeho rozvlnění.', cam: t => ({ az: .5 + t * .06, el: .55, w: 1.75, y: 0 }), go() { mass(0); still(); done = {}; }, ev() { once('a', 4.6, () => poke(HALF - 18, HALF + 14, -.7, 3)); } },
    { d: 9, h: 'Vlna běží rychlostí světla', t: 'Kousek s ∂ říká: když se pole někde vychýlí, strhne i sousední místa. Kruh se rozběhne a za ním je zase skoro klid.', f: 'sir', cam: t => ({ az: .9 + t * .05, el: .62, w: mix(1.05, 1.55, ss(1, 5, t)), y: 0 }), go() { mass(0); still(); done = {}; }, ev() { once('a', .7, drop); once('b', 4.9, drop); }, ts: () => .75 },
    { d: 10, h: 'Hmotnost ji brzdí', t: 'Kousek s M² táhne pole zpátky k nule. Po stejném ťuknutí proto střed dál kmitá a vlna se loudá.', f: 'hm', cam: t => ({ az: 1.35 + t * .05, el: .55, w: mix(1.05, 1.5, ss(2, 7, t)), y: 0 }), go() { mass(.55); still(); done = {}; }, ev() { once('a', .7, drop); }, ts: () => .8 },
    { d: 10.5, h: 'Závod: foton a hmotná částice', t: 'Vlevo foton, vpravo částice s hmotností. Kuličky jsou jen značky, skutečné částice jsou vlny pod nimi.', f: null, cam: t => ({ az: Math.PI + .12 - t * .03, el: .62, w: 1.5, y: .05 }), go() { mass(0, .6); still(); done = {}; }, ev() { once('a', .5, race); once('b', 5.6, race); }, ts: () => .72 },
    { d: 10.5, h: 'Těžší kmitá rychleji', t: 'Teď obě částice stojí na místě. I v klidu jejich pole kmitá, a čím víc hmotnosti, tím rychleji. Se zvukem uslyšíš dva tóny.', f: 'hm', cam: t => ({ az: Math.PI - .25 + t * .05, el: .42, w: 1.45, y: .05 }), go() { mass(.3, .9); still(); done = {}; }, ev() { once('a', .4, rest); once('b', 5.4, rest); }, ts: () => .6 }],
  reset() { mass(0); still(); done = {}; grab = false; },
  free() { if (lanes) { mass(.35); still(); } Object.assign(E.goal, { x: 0, y: 0, z: 0, el: .6, w: 1.55, az: E.cam.az }); setTimeout(() => { if (E.mode === 'free' && E.S.id === 'vlny' && !this.used) packet(HALF, m, 13); }, 500); },
  act(a) { if (a === 'packet') { still(); packet(HALF, m, 13); } if (a === 'drop') drop(); if (a === 'calm') still(); if (a === 'turn') E.goal.az += Math.PI / 3; },
  hit(x, y) { const d = E.ray(x, y); if (d[1] > -.02) return null; const t = -E.eye[1] / d[1], X = E.eye[0] + d[0] * t, Z = E.eye[2] + d[2] * t; return Math.hypot(X, Z) < SZ * .9 ? [(X / SZ + 1) / 2 * (N - 1), (Z / SZ + 1) / 2 * (N - 1)] : null; },
  down(x, y) { const p = this.hit(x, y); if (!p) return false; grab = true; last = p; if (E.mode === 'story') { mass(lanes ? .35 : m); still(); } poke(...p, -2.2); E.hit(520, 210, .25, .25); E.buzz(8); return true; },
  move(x, y) { const p = this.hit(x, y); if (!p) return; const d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d > 2) { poke(...p, -.7, 3); last = p; } }, up() { grab = false; },
  sim(dt, T) {
    if (E.mode === 'story') E.S.story[E.step].ev?.(); const D = T * RATE; if (D <= 0) return; const n = Math.ceil(D / .5), h = D / n;
    for (let s = 0; s < n; s++) {
      for (let j = 1; j < N - 1; j++) for (let i = 1, a = j * N + 1; i < N - 1; i++, a++) v[a] = (v[a] + h * (u[a - 1] + u[a + 1] + u[a - N] + u[a + N] - (4 + mm[a]) * u[a])) * (1 - h * Math.min(1, damp[a]));
      for (let a = N; a < N * N - N; a++) u[a] += h * v[a];
    }
    if (++tick % 2) return; let Es = 0, Eh = 0; const A = [0, 0, 0], B = [0, 0, 0];
    for (let j = 1; j < N - 1; j++) for (let i = 1, a = j * N + 1; i < N - 1; i++, a++) { if (damp[a] > .5) continue; const x = u[a + 1] - u[a], z = u[a + N] - u[a], e = v[a] * v[a] + x * x + z * z, q = mm[a] === Math.fround(WALL) ? 0 : mm[a] * u[a] * u[a], k = j < HALF ? A : B; Es += e; Eh += q; k[0] += e + q; k[1] += (e + q) * i; k[2] += (e + q) * j; }
    en = { s: Es, h: Eh, A, B }; if (lanes && E.mode === 'story' && E.step === 3) [A, B].forEach((k, i) => { const o = mark[i]; if (k[0] < 6) { if (o) o[2] *= .9; return; } const p = [k[1] / k[0], k[2] / k[0]]; mark[i] = o && Math.abs(o[0] - p[0]) < 12 ? [mix(o[0], p[0], .35), mix(o[1], p[1], .2), mix(o[2], clamp(k[0] / 60), .15)] : [p[0], p[1], 0]; }); else mark = [null, null];
  },
  voices: (E, o) => ({ a: E.voice(o, 'sine'), b: E.voice(o, 'sine'), n: E.noise(o, .8) }),
  hear(w) { const amp = k => clamp(Math.sqrt(k / 160)), M = lanes || [m, m]; E.to(w.a.f, Math.max(20, HZ * M[0])); E.to(w.b.f, Math.max(20, HZ * M[1])); E.to(w.a.g, M[0] ? .3 * amp(en.A[0]) * (lanes ? 1 : .6) : 0, .1); E.to(w.b.g, M[1] ? .22 * amp(en.B[0]) * (lanes ? 1 : 0) : 0, .1); E.to(w.n.f, 420); E.to(w.n.g, .1 * amp(en.s * .4), .1); },
  hud() {
    const t = en.s + en.h, on = clamp(t / 25), ps = t > .5 ? en.s / t : 0, ph = t > .5 ? en.h / t : 0, M = lanes || [m, m], pc = x => num(x * 100) + ' %', el = t ? (M[0] === 0 ? en.A[0] : 0) + (M[1] === 0 ? en.B[0] : 0) : 0;
    return { val: lanes ? (E.step === 3 ? 'Závod' : 'Dvě hmotnosti') : m ? 'Hmotnost ' + num(m, 2) : 'Bez hmotnosti', lit: { sir: on * clamp((en.s - (M[0] === 0 ? en.A[0] : 0) - (!lanes && m === 0 ? en.B[0] : 0)) / Math.max(1, t) * 1.7 + (E.mode === 'story' && E.step === 1 ? 1 : 0)), hm: on * clamp(ph * 2.4), fo: on * clamp(el / Math.max(1, t) * 2.2) },
      cells: [...(lanes ? [['#ffffff', E.step === 3 ? 'vlevo' : 'vlevo', E.step === 3 ? pc(vg(M[0])) : 'kmitá 1×', E.step === 3 ? 'rychlosti světla' : 'hmotnost 0,30'], ['#ff7354', 'vpravo', E.step === 3 ? pc(vg(M[1])) : 'kmitá 3×', E.step === 3 ? 'rychlosti světla' : 'hmotnost 0,90']] : [['', 'rychlost vlny', pc(vg(m)), 'rychlosti světla'], ['', 'kmitání v klidu', m ? num(m / .3, 1) + '×' : 'žádné', 'čím těžší, tím rychleji']]), ['', 'v šíření', pc(ps), 'podíl energie'], ['', 'v hmotnosti', pc(ph), 'podíl energie']] };
  },
  gl(E) {
    P.sea = E.prog(`layout(location=0)in vec2 a;uniform mat4 uVP;uniform sampler2D uH;out vec3 vP;out vec3 vN;out vec2 vG;out float vH;
float h(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),ivec2(${N - 1})),0).r;}
void main(){ivec2 p=ivec2(a);float c=h(p);vH=c;vec2 g=vec2(h(p+ivec2(1,0))-h(p-ivec2(1,0)),h(p+ivec2(0,1))-h(p-ivec2(0,1)))*${(HS / (2 * CELL)).toFixed(4)};vec2 q=a/${(N - 1).toFixed(1)}*2.-1.;vG=q;vP=vec3(q.x*${SZ.toFixed(1)},c*${HS},q.y*${SZ.toFixed(1)});vN=vec3(-g.x,1.,-g.y);gl_Position=uVP*vec4(vP,1.);}`,
      `in vec3 vP;in vec3 vN;in vec2 vG;in float vH;uniform vec3 uEye,uSky;uniform float uDark;uniform vec3 uM;out vec4 o;${E.ENV}
void main(){float rr=length(vG);if(rr>.97)discard;vec3 N=normalize(vN),V=normalize(uEye-vP);float m=vG.y<0.?uM.x:uM.y,t=clamp(vH*.42+.5,0.,1.);
vec3 A=mix(vec3(.90,.42,.02),vec3(.72,.15,.10),smoothstep(0.,.8,m)),B=mix(vec3(.98,.60,.07),vec3(.95,.36,.20),smoothstep(0.,.8,m)),C=vec3(1.,.97,.86);
vec3 b=mix(mix(A*.72,B,smoothstep(.05,.5,t)),C,smoothstep(.52,.95,t));b*=mix(1.,.8,uDark);
float df=max(dot(N,L),0.);vec3 c=b*(mix(.46,.32,uDark)+.6*df+.34*pow(max(dot(N,V),0.),.6))*(1.-.3*smoothstep(.5,.0,t));
vec2 g=vG*20.;vec2 l=1.-smoothstep(vec2(0.),vec2(1.3),abs(fract(g-.5)-.5)/fwidth(g));c=mix(c,c*.6,max(l.x,l.y)*.5);
if(uM.z>.5)c=mix(c,vec3(.08,.07,.1),1.-smoothstep(.006,.011,abs(vG.y)));
vec3 R=reflect(-V,N);float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.5);c+=env(R,uSky)*fr*.6;c+=vec3(1.)*pow(max(dot(N,normalize(L+V)),0.),130.)*.8;
c+=vec3(1.,.93,.7)*pow(max(dot(N,normalize(L+V)),0.),14.)*.10;o=vec4(c,1.-smoothstep(.84,.96,rr));}`);
    const a = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) a.push(j, i); P.mesh = E.mesh(a, 2, E.gridIdx(N - 1, N - 1));
    P.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, N, N, 0, gl.RED, gl.FLOAT, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); gl.activeTexture(gl.TEXTURE0);
  },
  draw() {
    E.floor(-.08, -.34, -.06, 2.7, .42); const q = E.use(P.sea); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, P.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RED, gl.FLOAT, u); gl.uniform1i(q.uH, 1); gl.activeTexture(gl.TEXTURE0); const M = lanes || [m, m]; gl.uniform3f(q.uM, M[0], M[1], lanes ? 1 : 0); E.drawMesh(P.mesh);
    mark.forEach((k, i) => { if (!k || k[2] < .04) return; const X = (k[0] / (N - 1) * 2 - 1) * SZ, Z = (k[1] / (N - 1) * 2 - 1) * SZ, y = .5 + .02 * Math.sin(E.clock * 3 + i), s = .085 * clamp(k[2] * 2), c = [X, y, Z]; gl.depthMask(false); E.ribbon([[X, .06, Z], [X, .2, Z], [X, y - s, Z]], .006, .6, E.ink()); gl.depthMask(true); E.sphere(c, s, i ? [1, .45, .33] : [1, 1, 1], i ? 0 : .3, null, 1); gl.depthMask(false); E.sprite(E.toward(c, s * 1.05), s * 2.3, E.glyph(i ? 'm' : 'γ'), [.08, .075, .1, 1]); gl.depthMask(true); });
  },
  test: { u, v, en: () => en, mass, still, packet, HALF, vg, RATE, lanes: () => lanes, mark: () => mark }
});
}
