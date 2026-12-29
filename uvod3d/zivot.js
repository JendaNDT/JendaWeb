// Racci a delfíni. Tvary jsou z Blenderu (zvirata.js), pohyb křídel a těla počítá grafika, aby byl plynulý.
import { THREE } from './svet.js';
import { smoke } from './efekty.js';
import { clamp, smoothstep, lerp, V, mat, mesh, group } from './modely.js';
import { ZVIRATA } from './zvirata.js';
const TAU = Math.PI * 2, PI = Math.PI;
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const LINEAR = Float32Array.from({ length:256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r);
function shape(d) {
  const g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Int16Array(bytes(d.p)), 3, true), pos = new Float32Array(p.count * 3), col = new Uint8Array(bytes(d.c)), rgb = new Float32Array(col.length);
  const q = p.array; for (let i = 0; i < pos.length; i++) { pos[i] = Math.max(q[i] / 32767, -1) * d.s; rgb[i] = LINEAR[col[i]]; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(d.n)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(d.i)), 1)); return g;
}
// Přidá do materiálu ohyb: nejdřív normály, pak polohy.
function bend(m, key, head, normal, position, uniforms) {
  const base = m.onBeforeCompile, id = m.customProgramCacheKey; m.customProgramCacheKey = () => id() + key;
  m.onBeforeCompile = s => { base(s); Object.assign(s.uniforms, uniforms); s.vertexShader = head + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + normal).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + position); }; return m;
}

// Křídlo se ohýbá v rameni (uF.x) a v zápěstí (uF.y), při zdvihu se ruka stáhne dozadu (uF.z).
const WING = 'uniform vec3 uF;mat2 rt(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}\n', AT = 'float wx=position.x-.07,wb=smoothstep(.36,.6,wx),wr=smoothstep(-.06,.06,wx),wa=uF.x*wr+uF.y*wb;';
export function* ptaci() { // po krocích jako ostrovy
  const g = new THREE.Group(), body = shape(ZVIRATA.trup); yield; const wing = shape(ZVIRATA.kridlo); yield; const bm = mat({ name:'racek', vertexColors:true, roughness:.72 }, { rim:.5, self:.06 });
  const B = Array.from({ length:7 }, (_, i) => {
    const uF = { value:V(.2, -.3, 0) }, wm = bend(mat({ name:'kridlo' + i, vertexColors:true, roughness:.78 }, { rim:.4, self:.06 }), 'w', WING, AT + 'objectNormal.xy=rt(wa)*objectNormal.xy;', 'vec2 wq1=rt(uF.x*wr)*vec2(wx,position.y-.03),wq2=rt(uF.x)*vec2(.48,0.)+rt(uF.x+uF.y)*vec2(wx-.48,position.y-.03);transformed.xy=vec2(.07,.03)+mix(wq1,wq2,wb);transformed.z-=uF.z*max(0.,wx-.4);', { uF });
    const r = mesh(wing, wm, 0, 0, 0, false), l = mesh(wing, wm, 0, 0, 0, false); l.scale.x = -1; r.frustumCulled = l.frustumCulled = false; const o = group(mesh(body, bm, 0, 0, 0, false), r, l); o.rotation.order = 'YXZ'; o.scale.setScalar(.94 + (i * 5 % 4) * .07); g.add(o);
    return { o, uF, a:i * .9, R:9 + (i * 37 % 7) * 1.6, h:8 + i % 3 * 1.8, s:.15 + (i % 4) * .028, f:i * 1.7, k:0 };
  });
  return { g, uF0:B[0].uF, tick(t, dt = 0) { B.forEach((b, i) => {
    // Racek většinu času plachtí a jen občas několikrát mávne.
    const want = smoothstep(Math.sin(t * (.42 + i * .03) + i * 2.1), .1, .55); b.k += (want - b.k) * (1 - Math.exp(-dt * 2.4)); b.f += dt * (6.4 + i % 3 * .7) * lerp(.25, 1, b.k); const beat = Math.sin(b.f), up = Math.max(0, Math.cos(b.f)), soft = Math.sin(t * .9 + i) * .04;
    b.uF.value.set(lerp(.2 + soft, .1 + beat * .58, b.k), lerp(-.32 - soft, .06 - up * .72 + Math.max(0, -Math.cos(b.f)) * .1, b.k), lerp(.06, up * .42, b.k));
    const a = b.a + t * b.s, turn = .3 + Math.sin(t * .37 + i * 1.9) * .16; b.o.position.set(Math.cos(a) * b.R, b.h + Math.sin(t * .7 + i) * .8 - beat * .07 * b.k, Math.sin(a) * b.R * .7); b.o.rotation.set(Math.cos(t * .7 + i) * -.07, Math.atan2(-Math.sin(a), Math.cos(a) * .7), turn);
  }); } };
}

// Delfíni skáčou po třech. Tělo se ve vzduchu prohne po oblouku a ocas dokmitá.
const spray = (x, z, p) => { for (let i = 0; i < 22 * p; i++) { const a = Math.random() * TAU, s = (1 + Math.random() * 2.6) * p; smoke.emit(x + Math.cos(a) * .5, .15, z + Math.sin(a) * .5, Math.cos(a) * s, 2.4 + Math.random() * 4.6 * p, Math.sin(a) * s, '#fff6ec', .15 + Math.random() * .26, .6 + Math.random() * .55, { grav:12, drag:.4, grow:.7, a:.75 }); } };
export function* delfini() {
  const g = new THREE.Group(), geo = shape(ZVIRATA.delfin); yield; const pod = Array.from({ length:3 }, (_, i) => {
    const uB = { value:new THREE.Vector2() }, m = bend(mat({ name:'delfin' + i, phys:1, vertexColors:true, roughness:.3, clearcoat:.9, clearcoatRoughness:.12 }, { rim:.7 }), 'd', 'uniform vec2 uB;\n', 'float dt0=max(0.,-position.x-.2),ds=-2.*uB.x*position.x-2.*uB.y*dt0;objectNormal=normalize(vec3(objectNormal.x-ds*objectNormal.y,objectNormal.y,objectNormal.z));', 'transformed.y+=uB.y*dt0*dt0-uB.x*position.x*position.x;', { uB }), o = mesh(geo, m); o.frustumCulled = false; o.visible = false; o.rotation.order = 'YXZ'; o.scale.setScalar([1.15, 1, .84][i]); g.add(o); return { o, uB, d:i * .42, x:[0, -1.9, 1.7][i], z:[0, 2.1, 3.4][i], in:0, out:0 };
  }); let C = 99, P = V(0, 0, 0), dir = 1, ry = 0, hops = 1; const D = 1.75, L = 10;
  return { g, pod, busy:() => C < D * hops + 1.05, go(x, z, yaw, s, n = 1) { P.set(x, 0, z); ry = yaw; dir = s; hops = n; C = 0; pod.forEach(q => { q.in = q.out = 0; q.n = -1; }); }, tick(t, dt) { C += dt; pod.forEach((q, i) => {
    // S místem kolem skočí dvakrát za sebou, mezi skoky se na chvíli ztratí pod hladinou.
    const all = (C - q.d) / D, on = all > 0 && all < hops, n = Math.floor(all), s = all - n; if (q.o.visible !== on) q.o.visible = on; if (!on) return; if (q.n !== n) { q.n = n; q.in = q.out = 0; }
    const a = (all - hops / 2) * L * dir, cx = Math.cos(ry), sx = Math.sin(ry), X = P.x + cx * (a + q.x) + sx * q.z, Z = P.z - sx * (a + q.x) + cx * q.z, y = -1.6 + Math.sin(s * PI) * 4.2;
    q.o.position.set(X, y, Z); q.o.rotation.set(Math.sin(s * 5 + i) * .22, ry + (dir < 0 ? PI : 0), Math.atan2(Math.cos(s * PI) * PI * 4.2, L)); q.uB.value.set(.02 + Math.sin(s * PI) * .085, Math.sin(C * 11 + i * 2) * .07 * (1 - s * .4)); if (!q.in && y > -.2) { q.in = 1; spray(X, Z, .85); } if (q.in && !q.out && s > .5 && y < .5) { q.out = 1; spray(X, Z, 1.25); }
  }); } };
}
