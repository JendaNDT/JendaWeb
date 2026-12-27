/* Kapitola Higgs */
{
const E = window.E3, { gl, clamp, mix, ss, num, norm, TAU } = E, r = String.raw;
const AMP = .82, RM = 1.3, RB = .075, V = q => AMP * (q * q - 1) ** 2, dV = q => AMP * 4 * q * (q * q - 1), TH = .9, HZ = 2.4, TY = .02;
const RUN = [['foton', 0, [1, .79, .24], 'γ', '#ffc93c'], ['elektron', .000511, [1, 1, 1], 'e', '#ffffff'], ['boson W', 80.37, [1, .65, .77], 'W', '#ffa6c5'], ['kvark top', 172.57, [.09, .63, .35], 't', '#17a05a']];
const speed = (m, q) => Math.sqrt(Math.max(.02, 1 - (m * q / 200) ** 2)), trackR = i => 1.42 + i * .14, beadSize = (m, q) => .058 + .05 * Math.cbrt(clamp(m * q / 172.57, 0, 1.3));
const B = { x: 0, z: 0, vx: 0, vz: 0, hold: true, fr: 1.4 }, rad = () => Math.hypot(B.x, B.z), th = () => Math.atan2(B.z, B.x);
let trail = [], tw = 0, angs = RUN.map(() => 1.2), landed = false, sign = 0, g = null, change = 0, vr = 0, va = 0, P = {};
const put = (q, a = TH) => { B.x = q * Math.cos(a); B.z = q * Math.sin(a); B.vx = B.vz = 0; trail = []; };
const kick = (h) => { if (rad() < .4) put(1); const q = rad(), x = B.x / q, z = B.z / q; B.x = x; B.z = z; B.vx = h ? x * .5 : -z * .75; B.vz = h ? z * .5 : x * .75; B.fr = h ? .1 : .05; B.hold = false; };
const drop = () => { put(.045); B.hold = false; B.fr = 1.4; landed = false; }, near = (d = .06) => { if (Math.abs(rad() - 1) > d) put(1); B.hold = false; landed = true; };
function surface(px, py) {
  const e = E.eye, d = E.ray(px, py); let last = 0; for (let t = 1; t < 16; t += .04) { const x = e[0] + d[0] * t, z = e[2] + d[2] * t, q = Math.hypot(x, z); if (q < 1.22 && e[1] + d[1] * t < V(q)) { let a = last, b = t; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; e[1] + d[1] * m < V(Math.hypot(e[0] + d[0] * m, e[2] + d[2] * m)) ? b = m : a = m; } return [e[0] + d[0] * b, e[2] + d[2] * b]; } last = t; }
  if (d[1] < -.01) { const t = (.1 - e[1]) / d[1], x = e[0] + d[0] * t, z = e[2] + d[2] * t, q = Math.hypot(x, z), k = Math.min(q, 1.18) / q; return [x * k, z * k]; } return null;
}
E.scenes.push({
  id: 'higgs', sec: 'higgs', chip: 'Higgs', title: 'Jak pole rozdává hmotnost', calmStep: 3, hint: 'Chytni kuličku a pusť ji', alt: 'Trojrozměrný klobouk Higgsova pole s kuličkou a čtyři částice, které kolem něj krouží',
  freeText: 'Chytni kuličku, vytáhni ji kam chceš a pusť. Tažením vedle otáčíš pohled. Sleduj, který kousek rovnice se rozsvítí.',
  pieces: [['tvar', r`-\tfrac18g^2\alpha_h\bigl(H^2+\tfrac{4M}gH\bigr)^2`, 'tvar klobouku'], ['mh', r`-2M^2\alpha_hH^2`, 'hmotnost Higgse'], ['fi', r`-\tfrac12\partial\phi^0\partial\phi^0`, 'pohyb φ'], ['mw', r`-\tfrac14g^2\,W^+W^-\bigl(H+\tfrac{2M}g\bigr)^2`, 'hmotnost W'], ['mt', r`-m_u\bigl(1+\tfrac{g}{2M}H\bigr)\bar uu`, 'hmotnost kvarku top']],
  acts: [['drop', 'Pustit z vrcholu'], ['h', 'Ťuknout napříč'], ['f', 'Ťuknout dokola']],
  ok: ['Tvar klobouku je přesně výraz z řádků 7, 9 a 10. Údaj „Pole“ je klidových 246 GeV plus H.', 'Hmotnosti rostou přímo úměrně poli. Kousky pro W a kvark top jsou jen jinak seskupené členy rovnice.', 'Rychlosti vycházejí z hmotnosti a společné energie 200 GeV.', 'Výška tónu odpovídá hmotnosti. Kvark top zní nejvýš, foton mlčí a elektron je příliš hluboko na to, abys ho slyšel.'],
  no: ['Pole má čtyři části, tady vidíš dvě.', 'Kulička má umělé tření, aby se ustálila. Zpomalení je jen kvůli tobě.', 'Skutečný pád pole se odehrál v prvním zlomku vteřiny po velkém třesku a v celém vesmíru najednou.', 'Částice nekrouží kolem klobouku. Dráha je tu, abys mohl rychlosti porovnat.'],
  story: [
    { d: 6.5, h: 'Pole je nulové', t: 'Kulička ukazuje hodnotu Higgsova pole. Na vrcholu je nula a všechny částice kolem letí rychlostí světla.', cam: t => ({ az: .2 + t * .05, el: .42, w: 1.92, y: .15 }), go() { put(0); B.hold = true; landed = false; } },
    { d: 6.5, h: 'Vrchol je vratký', t: 'Tvar klobouku určuje tenhle kousek rovnice. Stačí nepatrné zakolísání a pole se nahoře neudrží.', f: 'tvar', cam: t => ({ az: .75 + t * .06, el: .2, w: .62, y: .74 }), go() { put(0); B.hold = true; landed = false; } },
    { d: 9, h: 'Pole padá do údolí', t: 'Zpomaleně: jak pole roste, částice ztěžknou a zpomalí. Každá jinak, podle toho, jak silně se na pole váže.', f: 'mt', cam: t => { const w = mix(1.15, 1.92, ss(4.5, 8.5, t)), k = clamp(1.6 - w) * .7; return { az: TH + 2.1 - t * .07, el: mix(.3, .42, ss(3, 8, t)), w, y: mix(.45, .12, ss(1, 7, t)), x: B.x * k, z: B.z * k }; }, go: drop, ts: t => mix(.62, 1, ss(6, 7.5, t)) },
    { d: 8.5, h: 'Údolí: 246 gigaelektronvoltů', t: 'Tuhle hodnotu má pole všude kolem tebe. Foton se na něj neváže a letí naplno dál. Kvark top je nejtěžší, a proto nejpomalejší.', f: 'mw', cam: t => ({ az: TH + 1.45 - t * .05, el: .5, w: 1.92, y: .08 }), go() { near(); } },
    { d: 9, h: 'Napříč údolím: Higgsův boson', t: 'Když do pole ťukneš, zakmitá. Napříč je to na obě strany do kopce, a proto má tohle kmitání hmotnost. Našli ho v roce 2012.', f: 'mh', cam: () => ({ az: th() + Math.PI / 2 + .35, el: .3, w: 1.12, y: .1 }), go() { near(); kick(1); } },
    { d: 9, h: 'Dokola: pole φ', t: 'Dokola je rovina, nic kuličku nebrzdí. Tenhle pohyb sám hmotnost nemá. Bosony W a Z si ho vzaly, a tak ztěžkly.', f: 'fi', cam: t => ({ az: .9 + t * .04, el: .82, w: 1.42, y: .05 }), go() { near(.3); kick(0); } }],
  reset() { put(0); B.hold = true; angs = RUN.map(() => 1.2); g = null; change = 0; },
  free() { B.hold = false; B.fr = .35; if (rad() < .3) put(1); Object.assign(E.goal, { el: .5, w: 1.92, x: 0, y: .08, z: 0, az: E.cam.az }); },
  act(a) { a === 'drop' ? drop() : kick(a === 'h'); },
  down(x, y) { const p = E.project([B.x, V(rad()) + RB, B.z]); if (Math.hypot(p[0] - x, p[1] - y) > 44) return false; g = { t: performance.now() }; B.hold = false; B.vx = B.vz = 0; trail = []; E.buzz(8); return true; },
  move(x, y) { const s = surface(x, y); if (!s) return; const n = performance.now(), d = Math.max(.008, (n - g.t) / 1000); B.vx = mix(B.vx, clamp((s[0] - B.x) / d, -1.6, 1.6), .4); B.vz = mix(B.vz, clamp((s[1] - B.z) / d, -1.6, 1.6), .4); B.x = s[0]; B.z = s[1]; g.t = n; },
  up() { if (performance.now() - g.t > 90) B.vx = B.vz = 0; B.fr = .35; landed = rad() > .9; g = null; },
  sim(dt, T) {
    if (g) { } else if (B.hold) { if (E.mode === 'story' && E.step === 1) { const a = .022 * ss(1, 5, E.st); B.x = a * Math.sin(E.st * 5) + .01 * ss(4, 6.5, E.st); B.z = a * Math.cos(E.st * 4.1); } }
    else { const n = 5, h = T / n; for (let i = 0; i < n; i++) { const F = -3.2 * (B.x ** 2 + B.z ** 2 - 1), f = Math.exp(-B.fr * h); B.vx = (B.vx + F * B.x * h) * f; B.vz = (B.vz + F * B.z * h) * f; B.x += B.vx * h; B.z += B.vz * h; } const q = rad(); if (q > 1.24) { const u = 1.24 / q; B.x *= u; B.z *= u; B.vx *= .5; B.vz *= .5; } }
    tw -= dt; if (tw < 0 && !B.hold) { tw = .022; trail.push([B.x, B.z]); if (trail.length > 85) trail.shift(); }
    const q = rad(); vr = q > .001 ? (B.x * B.vx + B.z * B.vz) / q : 0; va = q > .001 ? (B.x * B.vz - B.z * B.vx) / q : 0;
    if (!landed && !B.hold && q > .97) { landed = true; E.buzz(45); E.hit(130, 42, .9, .5); } if (!B.hold && q > .85) { const s = Math.sign(vr); if (s !== sign && Math.abs(q - 1) > .05) E.buzz(12); sign = s; }
    angs = angs.map((a, i) => a + T * 1.15 * speed(RUN[i][1], q)); change = Math.max(change * .985, clamp(Math.abs(vr) * 1.6));
  },
  voices: (E, o) => ({ t: E.voice(o, 'triangle'), w: E.voice(o, 'sine'), h: E.voice(o, 'sine'), n: E.noise(o) }),
  hear(v) { const q = rad(), s = Math.hypot(vr, va); E.to(v.t.f, Math.max(20, HZ * 172.57 * q)); E.to(v.t.g, .16 * change * clamp(q)); E.to(v.w.f, Math.max(20, HZ * 80.37 * q)); E.to(v.w.g, .3 * change * clamp(q)); E.to(v.h.f, HZ * 125.2); E.to(v.h.g, .5 * clamp(Math.abs(q - 1) * 4) * ss(.7, .85, q)); E.to(v.n.f, 240 + 900 * s); E.to(v.n.g, .28 * clamp(s) ** 1.5); },
  hud() { const q = rad(); return { val: 'Pole ' + num(q * 246) + ' GeV', lit: { tvar: Math.max(V(q) / AMP, Math.abs(dV(q)) / 1.3), mw: clamp(q) ** 2, mt: q, mh: q > .6 ? Math.abs(q - 1) / .13 : 0, fi: Math.abs(va) / .55 }, cells: RUN.map((p, i) => { const s = speed(p[1], q) * 100, m = p[1] * q; return [p[4], p[0], (s > 99.95 ? '100' : num(s)) + ' %', i === 0 ? 'bez hmotnosti' : i === 1 ? num(m, 4) + ' GeV' : num(m) + ' GeV']; }) }; },
  gl(E) {
    P.hat = E.prog(`layout(location=0)in vec2 a;uniform mat4 uVP;out vec3 vP;out vec3 vN;out vec2 vG;
void main(){float r=a.x,c=cos(a.y),s=sin(a.y),k=r*r-1.;vP=vec3(r*c,${AMP}*k*k,r*s);float d=${(AMP * 4).toFixed(4)}*r*k;vN=vec3(-d*c,1.,-d*s);vG=a;gl_Position=uVP*vec4(vP,1.);}`,
      `in vec3 vP;in vec3 vN;in vec2 vG;uniform vec3 uEye,uBall,uSky;uniform float uDark,uVal;out vec4 o;${E.ENV}
float hh(vec2 p){float k=dot(p,p)-1.;return ${AMP}*k*k;}
void main(){vec3 N=normalize(vN),E=normalize(uEye-vP);float side=dot(N,E)<0.?-1.:1.;N*=side;float t=sqrt(clamp(vP.y/${AMP},0.,1.));
vec3 lo=mix(vec3(.10,.34,.88),vec3(.05,.22,.62),uDark),hi=mix(vec3(.93,.97,1.),vec3(.62,.79,1.),uDark),b=mix(lo,hi,smoothstep(0.,.95,t));
float sh=1.;for(int i=1;i<14;i++){float s=float(i)*.085;vec3 p=vP+vec3(0.,.012,0.)+L*s;if(length(p.xz)<1.25)sh=min(sh,.5+9.*(p.y-hh(p.xz))/s*.5);}sh=clamp(sh,0.,1.);
vec3 db=uBall-vP;float dl=length(db),tb=dot(db,L),bs=length(db-L*tb);sh*=1.-.85*smoothstep(${(RB * 1.35).toFixed(3)},${(RB * .55).toFixed(3)},bs)*step(0.,tb);
float ao=1.-.55*exp(-dl*dl/${(RB * RB * 1.7).toFixed(4)}),df=max(dot(N,L),0.);vec3 c=b*(mix(.5,.36,uDark)+.68*df*sh)*ao;
float g1=vG.x*10.,g2=vG.y*${(18 / Math.PI).toFixed(4)},l1=1.-smoothstep(.0,1.3,abs(fract(g1-.5)-.5)/fwidth(g1)),l2=(1.-smoothstep(.0,1.3,abs(fract(g2-.5)-.5)/fwidth(g2)))*smoothstep(.08,.3,vG.x);c=mix(c,c*.62,max(l1,l2)*.55);
float vr=abs(vG.x-1.);c=mix(c,vec3(1.,.80,.25),uVal*(1.-smoothstep(.010,.018,vr)));c+=vec3(1.,.7,.2)*uVal*.22*exp(-vr*vr*260.);
vec3 R=reflect(-E,N);float fr=.06+.94*pow(1.-max(dot(N,E),0.),4.5);c+=env(R,uSky)*fr*.62*ao;c+=vec3(1.)*pow(max(dot(N,normalize(L+E)),0.),110.)*.7*sh;
c+=vec3(1.,.36,.22)*max(dot(N,db/dl),0.)*.5/(1.+30.*dl*dl);if(side<0.)c*=.62;o=vec4(c,1.-smoothstep(1.14,${RM.toFixed(2)},vG.x));}`);
    const v = [], A = 84, C = 160; for (let i = 0; i <= A; i++) for (let j = 0; j <= C; j++) v.push(i / A * RM, j / C * TAU); P.mesh = E.mesh(v, 2, E.gridIdx(A, C));
  },
  draw() {
    const q = rad(), y = V(q), nl = Math.hypot(dV(q), 1), n = q ? [-dV(q) * B.x / q / nl, 1 / nl, -dV(q) * B.z / q / nl] : [0, 1, 0], bp = [B.x + n[0] * RB, y + n[1] * RB, B.z + n[2] * RB];
    E.floor(-.05, -.06, -.04, 2.6, .32); gl.depthMask(false);
    RUN.forEach((p, i) => { const R = trackR(i), a = []; for (let j = 0; j <= 80; j++) { const t = j / 80 * TAU, c = Math.cos(t), s = Math.sin(t); a.push((R - .005) * c, TY, (R - .005) * s, .32, (R + .005) * c, TY, (R + .005) * s, .32); } E.strip(a, E.ink()); });
    RUN.forEach((p, i) => { const R = trackR(i), sp = speed(p[1], q), a = [], len = 1.5 * sp ** 2, w = beadSize(p[1], q) * .62; for (let j = 0; j <= 40; j++) { const f = j / 40, t = angs[i] - len * (1 - f), c = Math.cos(t), s = Math.sin(t), W = w * f; a.push((R - W) * c, TY + .004, (R - W) * s, .85 * f * f, (R + W) * c, TY + .004, (R + W) * s, .85 * f * f); } E.strip(a, p[2]); });
    gl.depthMask(true); const at = i => { const R = trackR(i), z = beadSize(RUN[i][1], q); return [Math.cos(angs[i]) * R, TY + z, Math.sin(angs[i]) * R, z]; };
    RUN.forEach((p, i) => { const a = at(i); E.sphere(a, a[3], p[2], i ? 0 : .55, null, 1); });
    const u = E.use(P.hat); gl.uniform3fv(u.uBall, bp); gl.uniform1f(u.uVal, ss(.35, 1, q)); E.drawMesh(P.mesh);
    if (trail.length > 2) { gl.depthMask(false); const a = [], m = trail.length; trail.forEach((t, i) => { const o = trail[Math.min(i + 1, m - 1)], p = trail[Math.max(i - 1, 0)], dx = o[0] - p[0], dz = o[1] - p[1], l = Math.hypot(dx, dz) || 1, w = .022 * i / m, al = .95 * (i / m) ** 1.5, X = -dz / l * w, Z = dx / l * w; a.push(t[0] - X, V(Math.hypot(t[0] - X, t[1] - Z)) + .012, t[1] - Z, al, t[0] + X, V(Math.hypot(t[0] + X, t[1] + Z)) + .012, t[1] + Z, al); }); E.strip(a, [1, .42, .28]); gl.depthMask(true); }
    E.sphere(bp, RB, [1, .36, .24]); gl.depthMask(false);
    RUN.forEach((p, i) => { const a = at(i), c = a.slice(0, 3); if (!i) { E.blend(1); E.sprite(c, a[3] * 9, -1, [1, .72, .2, E.dark ? .5 : .28]); E.blend(0); } E.sprite(E.toward(c, a[3] * 1.05), a[3] * 2.6, E.glyph(p[3]), i === 3 ? [1, 1, 1, 1] : [.08, .075, .1, 1]); });
    E.blend(1); E.sprite(E.toward(bp, RB * 1.1), .55, -1, [1, .4, .2, .16 + .22 * clamp(Math.hypot(B.vx, B.vz))]); E.blend(0); gl.depthMask(true);
  },
  test: { B, rad, V }
});
}
