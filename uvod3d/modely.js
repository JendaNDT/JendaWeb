// Stavebnice: tvary, materiály s odlesky, terén a rostliny.
import { THREE, dress, shore } from './svet.js';
const { clamp, smoothstep, lerp } = THREE.MathUtils;
export { clamp, smoothstep, lerp };
export const ease = k => k * k * (3 - 2 * k), V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// Materiály patří vždy k jednomu ostrovu, protože v nich je odraz jeho oblohy.
let env = null, cache = new Map(), list = [];
export function begin(e, l) { env = e; cache = new Map(); list = l; }
export function mat(o = {}, d = {}) {
  const own = Object.values(o).some(v => v?.isTexture), k = own ? '' : JSON.stringify([o, d]); if (own || !cache.has(k)) {
    const { phys, ...r } = o, m = new THREE[phys ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ roughness:.85, metalness:0, envMap:env.map, envMapIntensity:env.k, ...r }); m.userData.ownK = 'envMapIntensity' in r; list.push(m); dress(m, d); if (own) return m; cache.set(k, m);
  } return cache.get(k);
}
export const matte = () => mat({ vertexColors:true, roughness:.92 }, { grain:.16 }), satin = () => mat({ vertexColors:true, roughness:.5 }), gloss = () => mat({ vertexColors:true, roughness:.2, metalness:.05 }, { rim:.6 }), flat = () => mat({ vertexColors:true, roughness:.8, flatShading:true });
export const lit = (color, k = 3) => new THREE.MeshBasicMaterial({ color:new THREE.Color(color).multiplyScalar(k) });

const glowTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.18, 'rgba(255,255,255,.5)'); q.addColorStop(.5, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
export function glow(color, size, x = 0, y = 0, z = 0, k = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowTex, color:new THREE.Color(color).multiplyScalar(k), blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor, depthWrite:false, transparent:true, fog:false }));
  s.scale.setScalar(size); s.position.set(x, y, z); s.renderOrder = 3; return s;
}
export function canvasTex(w, h, draw, srgb = true) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const x = new THREE.CanvasTexture(cv); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; }

// Kvádr se zaoblenými hranami.
export function rbox(w, h, d, r = .08) {
  r = Math.min(r, w / 2, h / 2, d / 2); const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], map = (v, q) => { const a = Math.abs(v), s = Math.sign(v); return a > .45 ? s * H[q] : a > .25 ? s * (H[q] - r * .3) : s * (H[q] - r); }, a = V(0, 0, 0), b = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { a.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2)); b.set(clamp(a.x, r - H[0], H[0] - r), clamp(a.y, r - H[1], H[1] - r), clamp(a.z, r - H[2], H[2] - r)); a.sub(b); if (a.lengthSq() < 1e-9) a.set(n.getX(i), n.getY(i), n.getZ(i)); a.normalize(); n.setXYZ(i, a.x, a.y, a.z); p.setXYZ(i, b.x + a.x * r, b.y + a.y * r, b.z + a.z * r); }
  return g;
}
export const sph = (r, q = 24) => new THREE.SphereGeometry(r, q, Math.round(q * .7)), cyl = (a, b, h, q = 20, open = false) => new THREE.CylinderGeometry(a, b, h, q, 1, open), cone = (r, h, q = 20) => new THREE.ConeGeometry(r, h, q), torus = (r, t, q = 24, a = 6.2832) => new THREE.TorusGeometry(r, t, 10, q, a);
export const tube = (pts, r, seg = 40, closed = false, q = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), closed, 'catmullrom', .5), seg, r, q, closed);
export const lathe = (pts, q = 28) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), q);

// Kit slepí mnoho tvarů s různými barvami do jednoho objektu, aby se kreslily najednou.
const E = new THREE.Euler(), Q = new THREE.Quaternion(), Mx = new THREE.Matrix4(), Nm = new THREE.Matrix3(), Tr = V(0, 0, 0), Sc = V(0, 0, 0), kc = new THREE.Color(), ka = new THREE.Color(), kb = new THREE.Color();
export class Kit {
  constructor() { this.n = 0; this.k = 0; this.b = new Float32Array(9 * 1024); this.i = new Uint32Array(4096); } // n bodů (poloha, normála, barva) a k odkazů na ně
  add(geo, color, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, sz = 1, to, hard, paint, split } = {}) {
    if (geo.index && (hard || split)) geo = geo.toNonIndexed(); if (hard) geo.computeVertexNormals();
    const P = geo.attributes.position, p = P.array, n = geo.attributes.normal.array, ix = geo.index?.array, N = P.count, M = ix ? ix.length : N, A = ka.set(color); let lo = 0, hi = 1; if (to) { kb.set(to); geo.computeBoundingBox(); lo = geo.boundingBox.min.y; hi = geo.boundingBox.max.y; }
    Mx.compose(Tr.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Sc.set(sx * s, sy * s, sz * s)); Nm.getNormalMatrix(Mx); const m = Mx.elements, q = Nm.elements;
    if ((this.n + N) * 9 > this.b.length) { const b = new Float32Array(Math.max((this.n + N) * 9, this.b.length * 2)); b.set(this.b.subarray(0, this.n * 9)); this.b = b; } if (this.k + M > this.i.length) { const b = new Uint32Array(Math.max(this.k + M, this.i.length * 2)); b.set(this.i.subarray(0, this.k)); this.i = b; }
    for (let i = 0, k = this.k, o = this.n, b = this.i; i < M; i++) b[k++] = o + (ix ? ix[i] : i); const b = this.b;
    for (let i = 0, v = 0, o = this.n * 9; i < N; i++, v += 3, o += 9) { const X = p[v], Y = p[v + 1], Z = p[v + 2], a = n[v], c = n[v + 1], d = n[v + 2]; kc.copy(A); if (to) kc.lerp(kb, (Y - lo) / (hi - lo || 1)); if (split && i >= split[0]) kc.copy(split[1]); if (paint) paint(kc, X, Y, Z);
      b[o] = m[0] * X + m[4] * Y + m[8] * Z + m[12]; b[o + 1] = m[1] * X + m[5] * Y + m[9] * Z + m[13]; b[o + 2] = m[2] * X + m[6] * Y + m[10] * Z + m[14]; const e = q[0] * a + q[3] * c + q[6] * d, f = q[1] * a + q[4] * c + q[7] * d, g = q[2] * a + q[5] * c + q[8] * d, l = Math.sqrt(e * e + f * f + g * g) || 1; b[o + 3] = e / l; b[o + 4] = f / l; b[o + 5] = g / l; b[o + 6] = kc.r; b[o + 7] = kc.g; b[o + 8] = kc.b; }
    this.n += N; this.k += M; return this;
  }
  geo() { const g = new THREE.BufferGeometry(), N = this.n, b = this.b; ['position', 'normal', 'color'].forEach((k, j) => { const a = new Float32Array(N * 3); for (let i = 0, o = j * 3, p = 0; i < N; i++, o += 9) { a[p++] = b[o]; a[p++] = b[o + 1]; a[p++] = b[o + 2]; } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); }); g.setIndex(new THREE.BufferAttribute(N < 65536 ? Uint16Array.from(this.i.subarray(0, this.k)) : this.i.slice(0, this.k), 1)); return g; }
  mesh(m, cast = true) { const o = new THREE.Mesh(this.geo(), m); o.castShadow = cast; o.receiveShadow = true; return o; }
}
export const kit = () => new Kit();
export const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
export const group = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };
export function many(geo, m, list, { cast = true, colors } = {}) {
  const o = new THREE.InstancedMesh(geo, m, list.length), d = new THREE.Object3D(), k = new THREE.Color(); list.forEach((e, i) => { d.position.set(e[0], e[1], e[2]); d.rotation.set(e[5] || 0, e[4] || 0, e[6] || 0); d.scale.setScalar(e[3] ?? 1); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (colors) o.setColorAt(i, k.set(colors(i, e))); }); o.castShadow = cast; o.receiveShadow = true; return o;
}

// Terén: rovina uprostřed, mírně skloněná k divákovi, kolem pláž podle křivky pobřeží.
export function land({ r, seed, h = 2, tilt = .2, plat = .74, grass = ['#6fae4a', '#3f8a45'], sand = '#e3c48d', wet = '#a07c52', rough = .16 }) {
  const rnd = rand(seed + 3), S = 112, R = 46, tt = Math.tan(tilt), pos = [], col = [], idx = [], G1 = new THREE.Color(grass[0]), G2 = new THREE.Color(grass[1]), SA = new THREE.Color(sand), WE = new THREE.Color(wet), k = new THREE.Color();
  const bump = (x, z) => Math.sin(x * .9 + seed) * Math.cos(z * .8 + seed * 1.3) * .5 + Math.sin(x * 2.1 - z * 1.7 + seed) * .25;
  const height = (x, z) => { const l = Math.hypot(x, z), q = l / (r * shore(Math.atan2(z, x), seed)), top = h - z * tt, beach = (1 - q) * r * .3 - Math.max(0, q - 1) * 2, m = ease(1 - smoothstep(q, plat, .97)); return lerp(beach, top, m) + bump(x, z) * rough * smoothstep(q, plat - .12, plat + .1) * (1 - smoothstep(q, .9, 1.02)); };
  for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) { const a = j / S * 6.28318, e = r * shore(a, seed) * 1.32 * Math.pow(i / R, .85), x = Math.cos(a) * e, z = Math.sin(a) * e, q = e / (r * shore(a, seed)), y = height(x, z); pos.push(x, y, z);
    const gr = 1 - smoothstep(q + bump(x * 1.7, z * 1.7) * .045, .8, .87); k.copy(WE).lerp(SA, smoothstep(y, .12, .55)).lerp(G1.clone().lerp(G2, clamp(.5 + bump(x * .7, z * .7) * .9 + (rnd() - .5) * .2, 0, 1)), gr); col.push(k.r, k.g, k.b); }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = mesh(g, mat({ vertexColors:true, roughness:.95 }, { grain:.3 })); m.userData.height = height; return m;
}
// Drobnosti (tráva, květiny): nekreslí se do odrazu v moři a neklepe se na ně. thin = při nižší kvalitě se část vynechá.
export const lawns = []; let density = 1;
export function fine(o, thin = false) { o.layers.set(1); if (thin) { o.userData.full = o.count; o.count = Math.round(o.count * density); lawns.push(o); } return o; }
export function setDensity(k) { density = k; for (const o of lawns) o.count = Math.round(o.userData.full * k); }
const blade = (() => { const p = [], n = [], c = []; for (let i = 0; i < 5; i++) { const a = i * 2.51, w = .035, l = .3 + (i % 3) * .07, dx = Math.cos(a) * w, dz = Math.sin(a) * w, ox = Math.cos(a * 1.7) * .07, oz = Math.sin(a * 1.7) * .07, bx = Math.cos(a + 1.2) * .1, bz = Math.sin(a + 1.2) * .1; p.push(ox - dx, 0, oz - dz, ox + dx, 0, oz + dz, ox + bx, l, oz + bz); n.push(0, 1, .25, 0, 1, .25, 0, 1, .25); c.push(.62, .68, .55, .62, .68, .55, 1.12, 1.12, .95); } const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return g; })();
export function meadow(l, n, r, ok, cols, seed, size = 1) { const q = rand(seed), a = [], H = l.userData.height; for (let i = 0; i < n * 6 && a.length < n; i++) { const w = q() * 6.28, e = Math.sqrt(q()) * r, x = Math.cos(w) * e, z = Math.sin(w) * e; if (ok(x, z)) a.push([x, H(x, z) - .02, z, size * (.7 + q() * .8), q() * 6.28]); } const o = fine(many(blade, mat({ vertexColors:true, roughness:.9, side:THREE.DoubleSide }, { sway:.55, rim:.5, keep:1 }), a, { cast:false, colors:i => cols[i % cols.length] })); return o; }
export function rocks(l, list, color = '#8d8f98', seed = 9) { const q = rand(seed), g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, s = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!s.has(k)) s.set(k, .78 + q() * .36); const e = s.get(k); p.setXYZ(i, p.getX(i) * e, p.getY(i) * e * .72, p.getZ(i) * e); } g.computeVertexNormals(); const H = l.userData.height; return many(g, mat({ color, roughness:.9, flatShading:true }, { grain:.22 }), list.map(([x, z, k]) => [x, H(x, z) + k * .18, z, k, q() * 6, q(), 0])); }

// Stromy: listnáč z chomáčů, jehličnan z převislých pater.
const leafy = (() => { const k = kit(), q = rand(31); k.add(tube([[0, 0, 0], [.05, .6, 0], [-.04, 1.2, .03]], .11, 10), '#5a3c28', 0, 0, 0, { to:'#7a5236' }); for (const [x, y, z, r] of [[0, 1.85, 0, .72], [.5, 1.55, .15, .5], [-.48, 1.6, .1, .52], [.08, 1.5, .5, .48], [-.05, 1.6, -.5, .5], [.2, 2.3, -.05, .45]]) { const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const e = 1 + .09 * Math.sin(p.getX(i) * 13 + y * 9) * Math.cos(p.getZ(i) * 12) + .05 * Math.sin(p.getY(i) * 17); p.setXYZ(i, p.getX(i) * e, p.getY(i) * e, p.getZ(i) * e); } k.add(g, '#4a4a4a', x, y, z, { to:'#ffffff', hard:0 }); } return k.geo(); })();
const pine = (() => { const k = kit(); k.add(cyl(.07, .13, .7, 9), '#6b4a33', 0, .3, 0); for (let i = 0; i < 5; i++) { const s = 1 - i * .17, g = new THREE.ConeGeometry(.82 * s, .82, 26, 3), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), l = Math.hypot(p.getX(j), p.getZ(j)), e = 1 + .13 * Math.sin(a * 9 + i * 2) * (l > .1); p.setX(j, p.getX(j) * e); p.setZ(j, p.getZ(j) * e); p.setY(j, p.getY(j) - l * l * .28); } g.computeVertexNormals(); k.add(g, '#4c4c4c', 0, .92 + i * .4, 0, { to:'#fafafa', ry:i }); } return k.geo(); })();
export const trees = (l, kind, list, cols, y0) => { const H = l?.userData.height; return many(kind === 'pine' ? pine : leafy, mat({ vertexColors:true, roughness:.86 }, { sway:.012, grain:.2 }), list.map(([x, z, s], i) => [x, y0 ?? H(x, z) - .06, z, s, i * 1.9]), { colors:i => cols[i % cols.length] }); };

// Data z Blenderu (tools/ostrovy): poloha, normála a barva v rozdílech sousedních bodů. Stínění koutů se rovnou vynásobí do barvy.
const LIN = Float32Array.from({ length:256 }, (_, i) => new THREE.Color().setRGB(i / 255, 0, 0, THREE.SRGBColorSpace).r), raw = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export function unpack(d) {
  const n = d.n, P = new Int16Array(raw(d.p)), M = new Int8Array(raw(d.m)), C = new Int8Array(raw(d.c)), I = d.w ? new Int32Array(raw(d.i)) : new Int16Array(raw(d.i)), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), rgb = new Float32Array(n * 3), ao = new Uint8Array(n);
  for (let k = 0; k < 3; k++) for (let i = 0, a = 0, b = 0; i < n; i++) { a = a + P[k * n + i] & 65535; b = b + M[k * n + i] & 255; pos[i * 3 + k] = d.o[k] + a * d.s; nor[i * 3 + k] = (b > 127 ? b - 256 : b) / 127; }
  for (let i = 0, a = 0; i < n; i++) ao[i] = a = a + C[3 * n + i] & 255; const low = [.2, .23, .33]; for (let k = 0; k < 3; k++) for (let i = 0, a = 0; i < n; i++) { a = a + C[k * n + i] & 255; rgb[i * 3 + k] = LIN[a] * (low[k] + (1 - low[k]) * ao[i] / 255); }
  const ix = n < 65536 ? new Uint16Array(I.length) : new Uint32Array(I.length); for (let i = 0, a = 0; i < I.length; i++) ix[i] = a += I[i];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
// Rozmístění: řádky [x, y, z, velikost, otočení, sedmá hodnota podle druhu, stínění].
export const spots = d => { const a = new Uint16Array(raw(d.d)), c = d.lo.length; return Array.from({ length:d.n }, (_, i) => d.lo.map((lo, k) => lo + a[k * d.n + i] / 65535 * (d.hi[k] - lo))); };
// Kus z dat, louka kusů se stejným měřítkem a kvádry s vlastními rozměry a sklonem. shade = barva ztmavená podle stínění místa.
const geoOf = d => d.isBufferGeometry ? d : unpack(d);
export const part = (d, m, o) => Object.assign(mesh(geoOf(d), m), o), shade = (k, a = 1) => new THREE.Color(k).multiplyScalar(.25 + .75 * a);
export function field(d, at, m, tint, o) { const list = spots(at); return many(geoOf(d), m, list.map(e => e.slice(0, 6)), { colors:i => tint(list[i], i), ...o }); }
export function place(d, at, m, tint, { cast = true } = {}) { // řádky [x, y, z, šířka, výška, hloubka, sklon, natočení, náklon, odstín, stínění]
  const list = spots(at), o = new THREE.InstancedMesh(geoOf(d), m, list.length), q = new THREE.Object3D(); q.rotation.order = 'YXZ'; list.forEach((e, i) => { q.position.set(e[0], e[1], e[2]); q.scale.set(e[3], e[4], e[5]); q.rotation.set(e[6], e[7], e[8]); q.updateMatrix(); o.setMatrixAt(i, q.matrix); o.setColorAt(i, tint(e[9], e[10])); }); o.castShadow = cast; o.receiveShadow = true; return o;
}

// Společná příroda (uvod3d/data/zaklad.js): každý tvar se rozbalí jednou a používají ho všechny ostrovy.
let base = null; const shapes = new Map(); export const setBase = d => { base = d; }, hasBase = () => !!base, shape = k => { if (!shapes.has(k)) shapes.set(k, unpack(base[k])); return shapes.get(k); };
export const heightOf = (h, tilt) => { const k = Math.tan(tilt); return (x, z) => h - z * k; }; // výška louky, stejně počítá tools/ostrovy/priroda.py
export const blend = (a, b) => { const A = new THREE.Color(a), B = new THREE.Color(b); return (t, ao = 1) => A.clone().lerp(B, t).multiplyScalar(.25 + .75 * ao); };
// Terén, předměty a příroda jednoho ostrova. Barvy jdou změnit podle nálady místa.
export function* nature(g, D, { ground = 1.6, stuff = {}, glowUp = .05, feel = {}, rock = '#ffffff', pine = ['#ffffff', '#e3efdc', '#d4ecdf'], oak = ['#ffffff', '#eef6d8', '#dcefdc'], leaf = ['#3b8446', '#b3dc72'], bush = '#ffffff', grass = ['#74bd55', '#a9d766'], petals = ['#ffffff', '#ffffff', '#ffffff'], block = ['#b9ab99', '#f0e6d3'], wood = ['#d8c4b0', '#ffffff'], sway = 1 } = {}) {
  const n = D.n || {}, two = { vertexColors:true, side:THREE.DoubleSide }; g.add(part(D.land, mat({ vertexColors:true, roughness:.95 }, { grain:.2, bump:ground }), { castShadow:false })); // terén by na svahy vrhal čárkovaný stín sám na sebe
  if (D.stuff) { yield; g.add(part(D.stuff, mat({ vertexColors:true, roughness:.62, ...stuff }, { rim:.7, self:glowUp, ...feel }))); }
  for (const k of ['rock0', 'rock1']) if (n[k]) { yield; g.add(field(shape(k), n[k], mat({ vertexColors:true, roughness:.93, shadowSide:THREE.FrontSide }, { grain:.3, bump:3.4 }), () => rock)); }
  for (const [k, pal] of [['pine', pine], ['oak', oak], ['palm', oak]]) if (n[k]) { yield; g.add(field(shape(k), n[k], mat({ ...two, roughness:.84 }, { sway:.005 * sway, rim:.6 }), (e, i) => pal[i % pal.length])); }
  if (n.bush) { yield; g.add(place(shape('bush'), n.bush, mat({ vertexColors:true, roughness:.95 }, { grain:.3 }), () => new THREE.Color(bush))); }
  if (n.leaf) { yield; g.add(fine(place(shape('leaf'), n.leaf, mat({ ...two, roughness:.82 }, { sway:.004, rim:.5 }), blend(...leaf), { cast:false }))); }
  if (n.tuft) { yield; const a = new THREE.Color(grass[0]), b = new THREE.Color(grass[1]); g.add(fine(field(shape('tuft'), n.tuft, mat({ ...two, roughness:.9 }, { sway:.5, rim:.4, keep:1 }), e => shade(a, e[6]).lerp(shade(b, e[6]), clamp(e[5], 0, 1)), { cast:false }), true)); }
  for (const i of [0, 1, 2]) if (n['flower' + i]) { yield; g.add(fine(field(shape('flower' + i), n['flower' + i], mat({ ...two, roughness:.7 }, { sway:.22, rim:.5, self:.12 }), e => shade(petals[i], e[6]), { cast:false }))); }
  if (n.host) { yield; g.add(field(shape('host'), n.host, mat({ ...two, roughness:.82 }, { sway:.01, rim:.5 }), e => shade('#ffffff', e[6]), { cast:false })); }
  if (n.block) { yield; g.add(place(shape('block'), n.block, mat({ vertexColors:true, roughness:.94 }, { grain:.24, bump:2.2, rim:.7 }), blend(...block))); }
  for (const k of ['crate', 'barrel']) if (n[k]) { yield; g.add(place(shape(k), n[k], mat({ vertexColors:true, roughness:.8 }, { grain:.16 }), blend(...wood))); }
}
