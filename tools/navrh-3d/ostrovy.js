// Nápis, lodě a šest ostrovů. Každý vrací { g, tick(t, dt), tap(objekt) }.
import { THREE, wave, mat, freshMat, glowMat, box, ball, cyl, cone, group, tube, canvasTex, glow, rand, island, tree } from './svet.js';
import { GLYFY } from './pismo.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, ease = k => k * k * (3 - 2 * k);
const mirror = o => { const m = o.clone(); m.scale.y *= -1; return m; };

export function napis() {
  const g = new THREE.Group(), K = 5.4, total = Object.values(GLYFY).reduce((s, q) => s + q.w, 0), letters = []; let x = -total / 2;
  const front = freshMat({ vertexColors:true, emissive:'#ff5210', emissiveIntensity:.26 });
  for (const ch of 'Jenda') {
    const path = new THREE.ShapePath();
    for (const [o, ...a] of GLYFY[ch].d) o === 'M' ? path.moveTo(...a) : o === 'L' ? path.lineTo(...a) : o === 'Q' ? path.quadraticCurveTo(...a) : 0;
    const geo = new THREE.ExtrudeGeometry(path.toShapes(false), { depth:.3, bevelEnabled:true, bevelThickness:.022, bevelSize:.014, bevelSegments:3, curveSegments:9 });
    const p = geo.attributes.position, col = [], a = new THREE.Color('#e23a06'), b = new THREE.Color('#ffd98a'), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { k.lerpColors(a, b, clamp((p.getY(i) + .02) / .7, 0, 1) ** 1.25); if (p.getZ(i) < .29) k.multiplyScalar(.5); col.push(k.r, k.g, k.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.translate(-GLYFY[ch].w / 2, 0, -.15); geo.scale(K, K, K);
    const m = new THREE.Mesh(geo, front), r = new THREE.Mesh(geo, front); x += GLYFY[ch].w / 2; m.position.x = r.position.x = x * K; x += GLYFY[ch].w / 2;
    m.userData.i = letters.length; g.add(m, r); letters.push({ m, r, v:0, y:0, spin:0 });
  }
  const sun = glow('#ffb060', 46, 0, 3, -30); sun.material.opacity = .28; g.add(sun);
  return { g, letters, tick(t, dt) {
    letters.forEach((q, i) => {
      q.v += (-q.y * 26 - q.v * 2.4) * dt; q.y += q.v * dt; q.spin *= Math.exp(-dt * 1.6);
      const w = wave(q.m.position.x, 0), y = w * .55 + .12 + q.y, rx = Math.sin(t * .8 + i) * .02, rz = Math.sin(t * .7 + i * 1.7) * .025;
      q.m.position.y = y; q.m.rotation.set(rx, Math.sin(t * .5 + i) * .05 + q.spin, rz); q.r.position.y = -y; q.r.scale.y = -1; q.r.rotation.set(-rx, q.m.rotation.y, -rz);
    });
  }, tap(o) { const i = o?.userData.i ?? 2; letters.forEach((q, j) => setTimeout(() => { q.v += 7.5 / (1 + Math.abs(i - j)); if (i === j) q.spin = 6.28; }, Math.abs(i - j) * 90)); } };
}

export function lode() {
  const g = new THREE.Group(), boats = [];
  const make = (img, x, z, s, hull) => {
    const b = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-3.4, 1.15); sh.quadraticCurveTo(-3, -.5, -1.4, -.75); sh.lineTo(1.6, -.75); sh.quadraticCurveTo(3.5, -.3, 4.3, 1.5); sh.quadraticCurveTo(0, .65, -3.4, 1.15);
    const h = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth:1.5, bevelEnabled:true, bevelThickness:.35, bevelSize:.18, bevelSegments:3, curveSegments:10 }), mat(hull)); h.position.z = -.75;
    const tex = new THREE.TextureLoader().load(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const sail = new THREE.PlaneGeometry(6.4, 6.4, 12, 12), p = sail.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .75 * (1 - (p.getX(i) / 3.2) ** 2) * (1 - (p.getY(i) / 3.9) ** 2));
    const sm = new THREE.Mesh(sail, new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide, color:'#f4f0ec' })); sm.position.set(.2, 5.1, .5);
    b.add(h, cyl(.11, .16, 9, '#5a3a26', .2, 4.6, 0), cyl(.08, .08, 7, '#5a3a26', .2, 8.35, .45).rotateZ(Math.PI / 2), cyl(.08, .08, 7, '#5a3a26', .2, 1.85, .45).rotateZ(Math.PI / 2), sm, cone(.3, 1.1, '#f97316', .75, 9, 0, 4).rotateZ(-Math.PI / 2), ball(.2, glowMat('#ffd98a'), 4.1, 2, 0), glow('#ffb050', 2.6, 4.1, 2, 0));
    b.rotation.order = 'YXZ'; b.scale.setScalar(s); const r = new THREE.Group(); r.add(b.clone()); r.scale.y = -1; r.children[0].position.set(0, 0, 0); r.children[0].children.forEach(q => { if (q.isSprite) q.visible = false; });
    g.add(b, r); boats.push({ b, r, x, z, k:0 });
  };
  make('img/relax.webp', -5.4, 0, 1, '#a8482a'); make('img/celtic.webp', 5.2, -3.2, 1.06, '#2f6b5c');
  return { g, tick(t, dt, world) {
    boats.forEach((q, i) => { q.k *= Math.exp(-dt * .9); const y = wave(q.x, world.z + q.z) * .9, rz = Math.sin(t * .75 + i * 2) * .045 + q.k * .22 * Math.sin(t * 5), rx = Math.sin(t * .6 + i) * .03, x = q.x + Math.sin(t * .16 + i * 3) * .5;
      q.b.position.set(x, y + .1, q.z); q.b.rotation.set(rx, i ? -.16 : .14, rz); q.r.position.set(x, -y - .1, q.z); q.r.children[0].rotation.copy(q.b.rotation); });
  }, sail(k) { g.position.x = 74 * k * k; }, tap() { boats.forEach(q => q.k = 1); } };
}

export function bomba() {
  const g = new THREE.Group(), s = 1.52, at = i => (i - 3) * s, base = island(8.3, '#4f9a57', '#c9a36a', 11), Y = 1.3; g.add(base);
  const inst = (geo, m, list) => { const q = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D(); list.forEach((e, i) => { o.position.set(...e); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); g.add(q); return q; };
  const A = [], B = [], pil = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { ((i + j) % 2 ? A : B).push([at(i), Y + .1, at(j)]); if (i % 2 && j % 2) pil.push([at(i), Y + .75, at(j)]); }
  const tile = new THREE.BoxGeometry(s, .2, s); inst(tile, mat('#6fbf6a'), A); inst(tile, mat('#5fae5e'), B); inst(new THREE.BoxGeometry(1.24, 1.3, 1.24), mat('#8f9ab0'), pil);
  const crates = [[4, 1], [4, 6], [6, 4], [1, 4], [2, 6], [0, 2], [6, 2], [1, 0], [0, 6], [5, 0]].map(([i, j]) => { const q = group(box(1.22, 1.16, 1.22, '#c07a3e', 0, .58, 0), box(1.3, .18, 1.3, '#8a4f26', 0, .2, 0), box(1.3, .18, 1.3, '#8a4f26', 0, .98, 0)); q.position.set(at(i), Y + .2, at(j)); q.userData = { i, j, hit:(i === 4 || j === 4), v:V(0, 0, 0), h:q.position.clone() }; g.add(q); return q; });
  const bomb = group(ball(1.02, mat('#1c2233', { flatShading:false }), 0, 1, 0, 28), cyl(.3, .34, .36, '#5b657e', 0, 2.02, 0), tube([[0, 2.1, 0], [.1, 2.6, 0], [.55, 2.85, .05], [.85, 2.65, .1]], .07, '#e8d3a2'), ball(.13, glowMat('#dfe8ff'), -.4, 1.52, .72, 10)); bomb.position.set(at(4), Y + .2, at(4));
  const sp = ball(.14, glowMat('#fff2b0'), .85, 2.65, .1, 8), spark = glow('#ffb030', 2.6, .85, 2.65, .1); bomb.add(sp, spark); g.add(bomb);
  const hero = group(cyl(.34, .44, .7, '#3b82f6', 0, .45, 0), ball(.5, mat('#f6f2ea', { flatShading:false }), 0, 1.15, 0), box(.62, .3, .3, '#ffd2ac', 0, 1.14, .36), box(.08, .17, .04, '#1c2233', -.13, 1.14, .53), box(.08, .17, .04, '#1c2233', .13, 1.14, .53), cyl(.04, .04, .4, '#f6f2ea', 0, 1.75, 0), ball(.15, mat('#f472b6', { flatShading:false }), 0, 2, 0, 10)); g.add(hero);
  const flame = [], fm = glowMat('#ffb020', { transparent:true, blending:THREE.AdditiveBlending, depthWrite:false }), fc = glowMat('#fff3c0', { transparent:true });
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let n = 1; n < 4; n++) { if (Math.abs(4 + dx * n - 3) > 3 || Math.abs(4 + dz * n - 3) > 3) continue; const f = group(new THREE.Mesh(new THREE.IcosahedronGeometry(.85, 0), fm), new THREE.Mesh(new THREE.IcosahedronGeometry(.48, 0), fc)); f.position.set(at(4) + dx * n * s, Y + 1, at(4) + dz * n * s); f.userData.n = n; f.visible = false; g.add(f); flame.push(f); }
  const flash = glow('#ffa030', 1, at(4), Y + 1.4, at(4)); g.add(flash);
  let T = 0;
  return { g, tick(t, dt) {
    T += dt; const F = 4.2, b = T - F, on = b > 0 && b < .95; bomb.visible = T < F;
    const u = clamp(T / F, 0, 1), pul = 1 + .07 * Math.sin(T * (6 + u * u * 26)); bomb.scale.set(pul, 2 - pul, pul); spark.material.rotation = t * 5; spark.scale.setScalar(2 + Math.random() * 1.2);
    flash.scale.setScalar(on ? 30 * (1 - b / .95) + 1 : .01);
    flame.forEach(f => { const k = b * 7 - f.userData.n * .55; f.visible = on && k > 0; const z = Math.min(1, k) * Math.min(1, (.95 - b) * 5); f.scale.setScalar(Math.max(.01, z * (1 + .18 * Math.sin(t * 40 + f.userData.n)))); f.rotation.set(t * 6, t * 4, 0); });
    crates.forEach(q => { const d = q.userData; if (!d.hit) return; if (on && !d.fly) { d.fly = 1; d.v.set((d.i - 4) * 3.2, 11, (d.j - 4) * 3.2); } if (d.fly) { d.v.y -= 22 * dt; q.position.addScaledVector(d.v, dt); q.rotation.x += dt * 6; q.rotation.z += dt * 5; } });
    if (T > F + 2.4) { T = 0; crates.forEach(q => { q.userData.fly = 0; q.position.copy(q.userData.h); q.rotation.set(0, 0, 0); }); }
    const run = (t * .32) % 2, k = run < 1 ? run : 2 - run; hero.position.set(at(0) + 6 * s * ease(k) * .99, Y + .2 + Math.abs(Math.sin(t * 9)) * .1, at(5) + s * .0 + s); hero.rotation.y = run < 1 ? 1.1 : -1.1; hero.rotation.z = Math.sin(t * 9) * .07;
  }, tap() { if (T < 4.1) T = 4.1; } };
}

export function trat() {
  const g = new THREE.Group(), Y = 1.42; g.add(island(9, '#3f8a5a', '#b98f62', 23));
  const cv = new THREE.CatmullRomCurve3([[-6.6, 0, 1], [-5, 0, -3.8], [-.6, .9, -4.6], [2.2, 1.5, -1.8], [5.2, .5, -3.9], [6.8, 0, .4], [4.4, 0, 4.4], [.6, 0, 2.2], [-3, 0, 4.8]].map(p => V(...p)), true, 'catmullrom', .6);
  const N = 170, strip = (a, b, dy, m) => { const pos = []; for (let i = 0; i < N; i++) { const q = [i, i + 1].flatMap(k => { const p = cv.getPointAt((k % N) / N), d = cv.getTangentAt((k % N) / N), n = V(-d.z, 0, d.x).normalize(); return [a, b].map(w => [p.x + n.x * w, p.y + Y + dy, p.z + n.z * w]); }); pos.push(...q[0], ...q[1], ...q[2], ...q[1], ...q[3], ...q[2]); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.computeVertexNormals(); return new THREE.Mesh(o, m); };
  const two = { side:THREE.DoubleSide }; g.add(strip(-1.2, 1.2, 0, mat('#3a4056', two)), strip(-1.4, -1.16, .05, mat('#f3efe6', two)), strip(1.16, 1.4, .05, mat('#e0413a', two)), strip(-1.4, -1.38, -.5, mat('#5a4634', two)));
  for (let i = 0; i < 26; i++) { const p = cv.getPointAt(i / 26), d = cv.getTangentAt(i / 26); const q = box(.12, .03, .8, glowMat('#fbbf24'), p.x, p.y + Y + .03, p.z); q.rotation.y = Math.atan2(d.x, d.z); g.add(q); }
  for (let i = 0; i < 9; i++) { const p = cv.getPointAt(.23 + i * .025); if (p.y > .25) g.add(cyl(.16, .2, p.y + .4, '#8f9ab0', p.x, Y + p.y / 2 - .2, p.z, 6)); }
  const p0 = cv.getPointAt(.86), d0 = cv.getTangentAt(.86), chk = canvasTex(128, 32, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111827' : '#fff'; c.fillRect(i * 8, j * 8, 8, 8); } });
  const gate = group(cyl(.13, .13, 3, '#f3efe6', -1.7, 1.5, 0), cyl(.13, .13, 3, '#f3efe6', 1.7, 1.5, 0), new THREE.Mesh(new THREE.BoxGeometry(3.7, .8, .14), new THREE.MeshBasicMaterial({ map:chk }))); gate.children[2].position.y = 2.9; gate.position.set(p0.x, p0.y + Y, p0.z); gate.rotation.y = Math.atan2(d0.x, d0.z); g.add(gate);
  [[-1.9, .3, 1], [-3, -.7, .8], [-7.4, -2.4, .9], [7.6, 3, .8], [2.6, .6, .7], [-.6, 7, 1], [7.2, -3.4, 1], [-6.6, 5, .9], [-2.8, -7, 1], [3.8, 7, .8]].forEach(([x, z, s]) => g.add(tree(x, 1.25, z, s)));
  const karts = ['#ef4444', '#22c55e', '#38bdf8', '#fbbf24'].map((c, i) => {
    const w = [[-.52, .5], [.52, .5], [-.52, -.55], [.52, -.55]].map(([x, z]) => cyl(.25, .25, .24, '#161b28', x, .25, z, 10).rotateZ(Math.PI / 2));
    const k = group(box(.78, .28, 1.5, c, 0, .4, 0), box(.5, .16, .5, c, 0, .4, .95), box(.7, .5, .14, '#1f2937', 0, .74, -.5), box(.95, .08, .3, c, 0, .98, -.78), ball(.27, mat(['#f3efe6', '#1f2937', '#f97316', '#e11d48'][i], { flatShading:false }), 0, 1.05, -.12, 14), box(.36, .13, .1, '#0b1020', 0, 1.07, .14), ...w), f = glow('#ff8a20', 1, 0, .45, -1.2), l = glow('#fff1c0', 1.1, 0, .45, 1.3); k.scale.setScalar(1.12); k.add(f, l); g.add(k); return { k, f, s:i * .055, sp:.075 + i * .0022, off:(i % 2 ? .45 : -.45) };
  });
  let turbo = 0; const X = V(0, 0, 0);
  return { g, tick(t, dt) { turbo = Math.max(0, turbo - dt); karts.forEach((q, i) => { const tb = turbo > 0 ? 2.5 : 1; q.s = (q.s + q.sp * dt * tb) % 1; const p = cv.getPointAt(q.s), d = cv.getTangentAt(q.s), o = q.off + Math.sin(t * .9 + i * 2) * .22; q.k.position.set(p.x - d.z * o, p.y + Y + .02, p.z + d.x * o); q.k.lookAt(X.copy(q.k.position).add(d).applyMatrix4(q.k.parent.matrixWorld)); q.f.scale.setScalar(turbo > 0 ? 2.4 + Math.random() * 1.4 : .5 + Math.random() * .25); }); }, tap() { turbo = 2.2; } };
}

export function sesit() {
  const g = new THREE.Group(); g.add(island(7.6, '#3d7a63', '#8f8f78', 37));
  const page = canvasTex(1024, 768, (c, w, h) => {
    c.fillStyle = '#fbf4e2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9c8dc'; c.lineWidth = 2; for (let i = 0; i < w; i += 40) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 0; i < h; i += 40) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    c.strokeStyle = '#e88a80'; c.lineWidth = 4; c.beginPath(); c.moveTo(92, 0); c.lineTo(92, h); c.stroke();
    const star = (x, y, r, col) => { c.strokeStyle = col; c.lineWidth = 7; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .8; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); };
    star(560, 120, 40, '#e8a020'); star(690, 420, 28, '#e8a020'); star(250, 470, 30, '#e8a020'); c.strokeStyle = '#5fa36a'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 60; i++) c.lineTo(130 + i * 14, 716 + Math.sin(i * .9) * 9); c.stroke();
  });
  const W = 11.4, H = 8.5, book = new THREE.Group(), face = new THREE.Mesh(new THREE.BoxGeometry(W, H, .22), [0, 0, 0, 0, 1, 0].map(i => i ? freshMat({ map:page, emissive:'#fff2d8', emissiveMap:page, emissiveIntensity:.32 }) : mat('#e4d6b8'))); book.add(box(W + .5, H + .5, .2, '#c2492c', .1, -.05, -.24), face);
  for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.3, .06, 6, 16), mat('#c4ccd8')); r.position.set(-W / 2, H / 2 - .8 - i * .86, 0); r.rotation.x = Math.PI / 2; book.add(r); }
  const ink = '#2b3a67', L = (p, r = .09, m = ink) => tube(p.map(q => [q[0], q[1], .2]), r, m), path = [[-4, 3], [-2.4, 2.3], [-.4, 1.35], [.5, 1.05], [.9, .4], [1, -.35], [.2, -.75], [-1.6, -1.25], [-3.2, -1.95], [-3.5, -2.5], [-2.9, -2.95], [-1, -3.05], [1.55, -3.05]];
  book.add(L([[-4.4, 2.82], [-2.4, 1.98], [-.4, 1.02], [.35, .74]]), L([[1.45, .7], [1.5, -.2], [1.42, -.7]]), L([[.75, -.98], [-1.6, -1.58], [-2.85, -2.05]]), L([[-3.95, -1.9], [-3.95, -2.9], [-3.3, -3.36], [-1, -3.4], [2.1, -3.4]]));
  const sw = group(box(.28, 1, .3, '#e0533a', 0, .5, 0)); sw.position.set(2.05, -3.35, .3); book.add(sw, L([[2.3, -3.3], [3.4, -3.2], [4.2, -2.4], [4.1, -1.1], [3.55, -.2]], .06, '#e08a2a'));
  const bm = freshMat({ color:'#fff6d0', emissive:'#ffcf40', emissiveIntensity:0 }), bulb = ball(.85, bm, 3.5, 1.15, .45, 24), bg = glow('#ffd860', .01, 3.5, 1.15, 1); bg.material.depthTest = false; bg.material.opacity = .8; book.add(bulb, cyl(.36, .42, .62, '#8f9ab0', 3.5, .22, .45), bg);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, r = L([[3.5 + Math.cos(a) * 1.2, 1.15 + Math.sin(a) * 1.2], [3.5 + Math.cos(a) * 1.6, 1.15 + Math.sin(a) * 1.6]], .07, '#f0a020'); r.userData.ray = 1; book.add(r); }
  const bl = ball(.36, mat('#f97316', { flatShading:false }), 0, 0, .45, 20); book.add(bl); book.position.set(0, 6.1, -.6); book.rotation.x = -.1; g.add(book);
  const pen = group(cyl(.34, .34, 7, '#f5b82e', 0, 3.5, 0, 6), cone(.34, .9, '#f2d9ac', 0, -.45, 0, 6).rotateX(Math.PI), cone(.13, .34, '#2b3a67', 0, -.76, .002, 6).rotateX(Math.PI), cyl(.36, .36, .45, '#c4ccd8', 0, 7.1, 0, 6), cyl(.35, .35, .5, '#e88a80', 0, 7.5, 0, 6)); pen.position.set(6.1, 2.2, 1.6); pen.rotation.set(-.14, 0, .2); g.add(pen);
  [[-6, 2.6, .9], [-5.2, 4, .7], [4, 5.2, .7], [-2.6, 5.8, .6]].forEach(([x, z, s]) => g.add(tree(x, 1.25, z, s, '#256b56')));
  const cr = new THREE.CatmullRomCurve3(path.map(p => V(p[0], p[1], .45)), false, 'catmullrom', .3); let T = 0;
  return { g, tick(t, dt) { T += dt; if (T > 7) T = 0; const k = clamp((T - .5) / 2.9, 0, 1), s = Math.pow(k, 1.45); cr.getPointAt(s, bl.position); bl.rotation.z = -s * 40; const on = clamp((T - 3.35) * 5, 0, 1) * clamp((7 - T) * 3, 0, 1); sw.rotation.z = -on * .55; bm.emissiveIntensity = on * 1.5; bg.scale.setScalar(.01 + on * (7.5 + Math.sin(t * 9) * .3)); book.children.forEach(q => { if (q.userData.ray) q.visible = on > .5; }); }, tap() { T = .4; } };
}

export function higgs() {
  const g = new THREE.Group(); g.add(island(6.6, '#27406e', '#54638c', 53, .9));
  const R = 3.7, E = 4.85, pot = r => 2.9 * ((r / R) ** 2 - 1) ** 2, slope = r => 2.9 * 4 * r / (R * R) * ((r / R) ** 2 - 1), pr = Array.from({ length:40 }, (_, i) => { const r = Math.max(.001, i / 39 * E); return new THREE.Vector2(r, pot(r)); });
  const hat = new THREE.Group(), lg = new THREE.LatheGeometry(pr, 72), col = [], a = new THREE.Color('#1746c8'), b = new THREE.Color('#eaf6ff'), k = new THREE.Color(), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { k.lerpColors(a, b, clamp(p.getY(i) / 2.9, 0, 1)); col.push(k.r, k.g, k.b); } lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  hat.add(new THREE.Mesh(lg, freshMat({ vertexColors:true, side:THREE.DoubleSide, emissive:'#1c4fc0', emissiveIntensity:.22 })));
  const line = glowMat('#cfe6ff', { transparent:true, opacity:.55 }); for (const r of [.8, 1.6, 2.4, 3.1, 3.7, 4.3, 4.83]) { const q = new THREE.Mesh(new THREE.TorusGeometry(r, .022, 4, 80), line); q.rotation.x = Math.PI / 2; q.position.y = pot(r) + .03; hat.add(q); }
  hat.position.y = 2.6; g.add(hat, cyl(.5, 1.5, 1.6, '#54638c', 0, 1.7, 0, 9));
  const bl = ball(.42, freshMat({ color:'#ff9a3c', emissive:'#ff6a10', emissiveIntensity:.9 }), 0, 0, 0, 22), gl = glow('#ff8a30', 3.6); hat.add(bl, gl);
  const trail = Array.from({ length:16 }, (_, i) => { const q = glow('#ff9a40', .9 * (1 - i / 16)); q.material.opacity = .5 * (1 - i / 16); hat.add(q); return q; }), hist = [];
  const orb = ['#7dd3fc', '#f9a8d4', '#bef264'].map((c, i) => { const q = group(ball(.2, glowMat(c), 0, 0, 0, 12), glow(c, 1.5)); g.add(q); return q; });
  let x = .15, z = .1, vx = 0, vz = 0, calm = 0;
  return { g, tick(t, dt) { const h = Math.min(dt, .04) / 4; for (let i = 0; i < 4; i++) { const r = Math.hypot(x, z) || .001, f = -slope(r) * 1.7; vx += (f * x / r - vx * .16) * h; vz += (f * z / r - vz * .16) * h; x += vx * h; z += vz * h; } const r = Math.hypot(x, z); if (r > 4.7) { x *= 4.7 / r; z *= 4.7 / r; vx *= -.4; vz *= -.4; }
    calm = Math.hypot(vx, vz) < .35 && Math.abs(r - R) < .3 ? calm + dt : 0; if (calm > 2.5) this.tap(); bl.position.set(x, pot(r) + .42, z); gl.position.copy(bl.position); hist.unshift(bl.position.clone()); hist.length = Math.min(hist.length, 34); trail.forEach((q, i) => { const s = hist[i * 2 + 1]; if (s) q.position.copy(s); });
    orb.forEach((q, i) => { const w = t * (.7 - i * .13) + i * 2.1; q.position.set(Math.cos(w) * (6.6 + i * .5), 5 + Math.sin(w * 1.3 + i) * 1.6, Math.sin(w) * (6.2 + i * .4)); }); }, tap() { calm = 0; const w = Math.random() * 6.28; x = Math.cos(w) * .12; z = Math.sin(w) * .12; vx = Math.cos(w) * 1.6 + Math.sin(w) * 1.1; vz = Math.sin(w) * 1.6 - Math.cos(w) * 1.1; } };
}

export function oblaka() {
  const g = new THREE.Group(), isl = new THREE.Group(), base = island(6, '#79bb55', '#b98a5e', 71, 1); isl.add(base);
  const rock = new THREE.ConeGeometry(6.6, 6.4, 13, 4), p = rock.attributes.position, rnd = rand(5); for (let i = 0; i < p.count; i++) if (p.getY(i) < 3) { p.setX(i, p.getX(i) * (.86 + rnd() * .34)); p.setZ(i, p.getZ(i) * (.86 + rnd() * .34)); } const rk = new THREE.Mesh(rock.toNonIndexed(), mat('#8a6248')); rk.rotation.x = Math.PI; rk.position.y = -3.4; isl.add(rk);
  isl.add(tube([[-5.4, 1.02, 2.2], [-2.6, 1.02, 3], [-.6, 1.02, 1], [1.4, 1.02, .2], [3, 1.02, 2.2], [3.6, 1.02, 3.4]], .5, '#e2c48c').translateY(0)); isl.children.at(-1).scale.y = .12; isl.children.at(-1).position.y = .95;
  const tower = (x, z, roof, s) => { const q = group(cyl(.72, .92, 2.5, '#e6e0d4', 0, 1.25, 0, 9), cyl(1, .86, .45, '#b9b2a4', 0, 2.7, 0, 9), cone(1.1, 1.6, roof, 0, 3.7, 0, 9), box(.3, .52, .1, glowMat('#ffd86a'), 0, 1.6, .84), ball(.2, glowMat('#fff2b8'), 0, 4.65, 0, 10), glow('#ffd070', 1.8, 0, 4.65, 0)); q.position.set(x, 1, z); q.scale.setScalar(s); isl.add(q); return q; };
  const T1 = tower(-2.4, -1, '#7c5cfc', 1.12), T2 = tower(2.2, -2.2, '#e0533a', .95), heart = group(new THREE.Mesh(new THREE.OctahedronGeometry(.62, 0), freshMat({ color:'#ff4d6d', emissive:'#ff2850', emissiveIntensity:.8, flatShading:true })), glow('#ff5a78', 3)); heart.position.set(3.7, 2.3, 3.2); isl.add(heart);
  [[-4.2, -2.6, 1], [-4.6, .4, .8], [.2, -4, 1.05], [4.6, -.4, .8], [-1.4, -4, .8], [.6, 4, .75], [-3.4, 4.2, .7]].forEach(([x, z, s]) => isl.add(tree(x, .95, z, s, '#3f9150')));
  const ft = canvasTex(64, 128, (c, w, h) => { for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.2 + Math.random() * .7})`; c.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 14 + Math.random() * 40); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 9), new THREE.MeshBasicMaterial({ map:ft, color:'#d8f2ff', transparent:true, side:THREE.DoubleSide, depthWrite:false })); fall.position.set(-1.6, -3.5, 6.35); fall.renderOrder = 2; isl.add(fall, box(1.5, .1, 2.2, '#8fd8f5', -1.6, 1, 5.3)); isl.position.y = 7; g.add(isl);
  const cl = [], cm = freshMat({ color:'#fff4ee', emissive:'#c890a0', emissiveIntensity:.25 }); for (const [x, y, z, s] of [[-7.4, 3.6, 2.5, 1.2], [7.6, 5.2, -1, 1.35], [4.8, 1.4, 5.2, .95], [-5.6, 9.8, -4.6, 1]]) { const q = group(ball(1.1, cm, 0, 0, 0, 12), ball(.8, cm, 1.15, -.15, .1, 10), ball(.75, cm, -1.1, -.2, 0, 10), ball(.6, cm, .3, .55, -.2, 10)); q.scale.set(s, s * .78, s); q.position.set(x, y, z); g.add(q); cl.push(q); }
  const wing = s => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .5, 0, 0, -.6, s * 1.9, .1, -.5], 3)); o.computeVertexNormals(); return new THREE.Mesh(o, mat('#5b8a3a', { side:THREE.DoubleSide })); };
  const wl = wing(-1), wr = wing(1), dr = group(ball(.5, '#7fb84a', 0, 0, 0, 8), ball(.34, '#7fb84a', 0, .16, .68, 8), cone(.24, 1.3, '#7fb84a', 0, 0, -.95, 6).rotateX(-Math.PI / 2), ball(.07, glowMat('#fff'), .17, .3, .92, 6), ball(.07, glowMat('#fff'), -.17, .3, .92, 6), wl, wr); g.add(dr);
  const shots = Array.from({ length:6 }, (_, i) => { const q = group(ball(.17, glowMat('#fff'), 0, 0, 0, 8), glow(i % 2 ? '#ff9050' : '#b09aff', 2.2)); q.visible = false; g.add(q); return { q, k:9, from:V(0, 0, 0) }; }), boom = glow('#ffd080', .01); g.add(boom); let next = 1, bk = 0, hit = 0;
  const fire = (s, tw) => { s.k = 0; tw.getWorldPosition(s.from); g.worldToLocal(s.from); s.from.y += 4.6; s.q.visible = true; };
  return { g, tick(t, dt) { isl.position.y = 7 + Math.sin(t * .6) * .35; ft.offset.y = t * .9; heart.rotation.y = t * 1.4; heart.position.y = 2.4 + Math.sin(t * 2) * .16; cl.forEach((q, i) => q.position.x += Math.sin(t * .25 + i * 2) * .0045);
    hit *= Math.exp(-dt * 3); const w = t * .62; dr.position.set(Math.cos(w) * 7.4, 12.6 + Math.sin(t * 1.3) * .8 + hit, Math.sin(w) * 5.2); dr.rotation.set(0, -w, hit * 1.4); wl.rotation.z = -Math.sin(t * 9) * .6; wr.rotation.z = Math.sin(t * 9) * .6;
    next -= dt; if (next < 0) { next = 1.7; const s = shots.find(q => q.k > 1); if (s) fire(s, Math.random() < .5 ? T1 : T2); } shots.forEach(s => { if (s.k > 1) return; s.k += dt * 1.5; if (s.k >= 1) { s.q.visible = false; bk = 1; hit = 1; boom.position.copy(dr.position); return; } s.q.position.lerpVectors(s.from, dr.position, s.k); s.q.position.y += Math.sin(s.k * 3.14) * 1.2; }); bk *= Math.exp(-dt * 6); boom.scale.setScalar(.01 + bk * 6); }, tap() { shots.forEach((s, i) => { if (s.k > 1) setTimeout(() => fire(s, i % 2 ? T1 : T2), i * 90); }); } };
}

export function papir() {
  const g = new THREE.Group(); g.add(island(8, '#e9d7a8', '#cfa878', 97, 1));
  const layer = (pts, z, d, c) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth:d, bevelEnabled:false }), mat(c)); m.position.z = z; g.add(m); return m; };
  layer([[-7.4, 0], [-7, 3], [-5.2, 6], [-3.6, 4], [-1.6, 7.4], [.6, 4.4], [2.4, 6.4], [4.6, 3.6], [6.4, 4.8], [7.3, 0]], -4.6, .3, '#a9c4d6'); layer([[-7, 0], [-6.6, 2.2], [-3.8, 3.4], [-1, 2.4], [2, 3.6], [5, 2.4], [6.8, 3], [7, 0]], -3.2, .4, '#8fb58a');
  layer([[-6.6, 0], [-6.6, 3.7], [-2.3, 3.7], [-1.9, 3.2], [-1.9, 0]], -1.6, 3, '#c98a55'); layer([[2, 0], [2, 2.4], [6.8, 2.4], [6.9, 0]], -1.6, 3, '#c98a55'); layer([[-6.7, 3.7], [-6.7, 4], [-2.2, 4], [-2.2, 3.7]], -1.7, 3.2, '#7fae62'); layer([[1.9, 2.4], [1.9, 2.7], [6.9, 2.7], [6.9, 2.4]], -1.7, 3.2, '#7fae62');
  for (let i = 0; i < 9; i++) { const k = i / 8, q = box(.58, .16, 1.7, i % 2 ? '#f3e3bd' : '#e6cf9c', -2 + k * 4, 3.86 - k * 1.28 - Math.sin(k * 3.14) * .3, -.1); q.rotation.z = -.3 + (k - .5) * .5; g.add(q); }
  const door = group(box(1.7, 2.1, .9, '#f6efe0', 0, 1.05, 0), cone(1.5, 1.2, '#e0533a', 0, 2.65, 0, 4).rotateY(Math.PI / 4), box(.8, 1.35, .06, '#3b2a20', 0, .68, .48), box(.62, 1.1, .05, glowMat('#ffd98a'), 0, .6, .52)); door.position.set(5.7, 2.7, -.6); g.add(door);
  const hatch = group(box(1.8, .16, 1.4, '#6b4630', 0, 0, 0), box(.14, 1.6, .14, '#6b4630', -.8, .8, 0), box(.14, 1.6, .14, '#6b4630', .8, .8, 0), box(2, .16, 1.2, '#e0a83a', 0, 1.6, 0)); hatch.position.set(-5.9, 4.06, -.4); g.add(hatch);
  const tri = (pts, c) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); o.computeVertexNormals(); return new THREE.Mesh(o, mat(c, { side:THREE.DoubleSide })); };
  const cs = [['#f97316', '#c2410c'], ['#38bdf8', '#0369a1'], ['#f472b6', '#be185d'], ['#a3e635', '#4d7c0f'], ['#fbbf24', '#b45309'], ['#c084fc', '#7e22ce']];
  const men = cs.map(([a, b], i) => { const l1 = box(.14, .5, .16, b, -.13, .22, 0), l2 = box(.14, .5, .16, b, .13, .22, 0), q = group(tri([[-.42, .42, 0], [.42, .42, 0], [0, 1.35, .24], [-.42, .42, 0], [0, 1.35, .24], [0, .55, -.3], [.42, .42, 0], [0, .55, -.3], [0, 1.35, .24]], a), box(.42, .4, .36, '#fdf4e0', 0, 1.42, 0), tri([[-.4, 1.58, .26], [.4, 1.58, .26], [0, 2.2, 0], [.4, 1.58, .26], [.4, 1.58, -.26], [0, 2.2, 0], [.4, 1.58, -.26], [-.4, 1.58, -.26], [0, 2.2, 0], [-.4, 1.58, -.26], [-.4, 1.58, .26], [0, 2.2, 0]], b), box(.05, .1, .02, '#2b2018', .1, 1.45, .19), box(.05, .1, .02, '#2b2018', -.06, 1.45, .19), l1, l2); q.rotation.y = .75; g.add(q); return { q, l1, l2, s:i * .15, y:0, v:0 }; });
  [[-5.6, 3.4, .8], [.2, 4.6, .8], [5.8, 4.2, .7], [-2.4, 5.6, .7]].forEach(([x, z, s]) => g.add(tree(x, .95, z, s, '#7fae62')));
  const walk = k => { const x = -5.8 + k * 11.2, m = clamp((x + 2.1) / 4.1, 0, 1); return [x, m <= 0 ? 4 : m >= 1 ? 2.72 : 3.98 - m * 1.28 - Math.sin(m * 3.14) * .28]; };
  return { g, tick(t, dt) { men.forEach((m, i) => { m.s = (m.s + dt * .048) % 1; m.v -= 26 * dt; m.y = Math.max(0, m.y + m.v * dt); if (!m.y) m.v = 0; const [x, y] = walk(m.s); m.q.position.set(x, y + m.y, .2); const w = Math.sin(t * 8 + i); m.l1.rotation.x = w * .6; m.l2.rotation.x = -w * .6; m.q.rotation.z = w * .05; m.q.scale.setScalar(clamp(Math.min(m.s, 1 - m.s) * 26, .01, 1) * 1.12); }); }, tap() { men.forEach((m, i) => setTimeout(() => { m.v = 9.5; m.y = .01; }, i * 80)); } };
}
