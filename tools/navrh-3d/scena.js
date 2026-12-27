// Kamera řízená posouváním, kvalita podle výkonu, ovládání a zkušební zvuk.
import { THREE, U, beat, key, accent, makeWorld, setDay } from './svet.js';
import { makePost, sparks, smoke } from './efekty.js';
import { begin, mesh, glow } from './modely.js';
import * as O from './ostrovy.js';
const $ = id => document.getElementById(id), root = document.documentElement, cv = $('more'), { clamp, lerp, smoothstep } = THREE.MathUtils, calmQ = matchMedia('(prefers-reduced-motion: reduce)'), tallQ = matchMedia('(max-aspect-ratio:19/20)'), test = new URLSearchParams(location.search).get('test');
const R = new THREE.WebGLRenderer({ canvas:cv, antialias:false, powerPreference:'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 1, .5, 1200), W = makeWorld(R), post = makePost(R); scene.add(W.group, sparks.o, smoke.o); scene.fog = W.fog;

// Zastávky: střed, půlšířka a půlvýška záběru, směr a výška pohledu.
const S = [
  { id:'uvod', make:O.napis, at:[0, 0, 0], look:[0, 2.4, 0], hw:15.4, hh:3.6, az:0, el:3.2, wide:1 },
  { id:'hudba', make:O.lode, at:[0, 0, -64], look:[.2, 5, -65], hw:10.6, hh:6.6, az:5, el:4 },
  { id:'bomberman', make:O.bomba, at:[9, 0, -128], look:[9, 2.6, -128], hw:9, hh:5.8, az:-22, el:15, r:9.4, seed:11 },
  { id:'skoda', make:O.trat, at:[-9, 0, -192], look:[-9, 2.6, -192], hw:9.7, hh:5.6, az:19, el:15, r:10.2, seed:23 },
  { id:'sesit', make:O.sesit, at:[9, 0, -256], look:[9, 5.6, -256], hw:8.2, hh:6.6, az:-15, el:5, r:8.7, seed:37 },
  { id:'rovnice', make:O.higgs, at:[-9, 0, -320], look:[-9, 4.2, -320], hw:8.3, hh:5.4, az:14, el:17, r:7.2, seed:53 },
  { id:'ostrov', make:O.oblaka, at:[9, 0, -384], look:[9, 7.8, -384], hw:9, hh:8, az:-15, el:5 },
  { id:'paperlings', make:O.papir, at:[-9, 0, -448], look:[-9, 4.4, -448], hw:8.9, hh:5.8, az:13, el:9, r:9, seed:97 },
  { id:'vse' },
].map(s => Object.assign(s, { pos:new THREE.Vector3(), q:new THREE.Quaternion(), pv:new THREE.Vector3(), off:[0, 0], sec:$(s.id) }));
let nIsle = 0; const slotB = { uvod:0, hudba:5 }, boxed = [];
function build(i) {
  const s = S[i]; if (!s.make || s.root) return; begin(W.envFor(i)); s.root = new THREE.Group(); s.root.position.set(...s.at); s.o = s.make(s.root.position); s.root.add(s.o.g); s.root.updateMatrixWorld(true); scene.add(s.root);
  if (s.r) (s.foam = W.isles[nIsle++]).set(s.at[0], s.at[2], s.r, s.seed); if (s.o.foam) boxed.push([slotB[s.id], s]); if (calmQ.matches) s.o.intro = 0;
}

// Stupně kvality: když zařízení nestíhá, ubírá se po jednom, plynulost má přednost.
const small = matchMedia('(pointer:coarse)').matches, LV = [ // mp = nejvíc milionů bodů: 8,3 je plné 4K, 3,7 je 2K, 2,1 je Full HD
  { dpr:2, mp:8.4, refl:.5, sh:4096, ms:4, bloom:1 }, { dpr:1.5, mp:5.2, refl:.5, sh:2048, ms:4, bloom:1 }, { dpr:1.25, mp:3.7, refl:.4, sh:2048, ms:2, bloom:1 }, { dpr:1, mp:2.1, refl:.34, sh:1024, ms:2, bloom:1 }, { dpr:.85, mp:1.3, refl:0, sh:1024, ms:0, bloom:1 }, { dpr:.7, mp:.8, refl:0, sh:512, ms:0, bloom:0 }];
let lv = test ? clamp(+test, 0, LV.length - 1) : small ? 1 : 0, w = 1, h = 1, tall = false, marks = [];
const L = new THREE.Object3D(), flip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), measure = () => { const vh = innerHeight; marks = S.map(s => s.sec.offsetTop + (s.sec.offsetHeight - vh) * (tall ? 1 : .5)); };
function layout() {
  const q = LV[lv]; w = cv.clientWidth; h = cv.clientHeight; const dpr = Math.min(devicePixelRatio || 1, q.dpr, Math.sqrt(q.mp * 1e6 / (w * h))); tall = tallQ.matches; cam.aspect = w / h; cam.fov = tall ? 46 : 42; R.setPixelRatio(dpr); R.setSize(w, h, false);
  const W2 = Math.round(w * dpr), H2 = Math.round(h * dpr); post.resize(W2, H2, W2 * H2 > 5e6 ? Math.min(2, q.ms) : q.ms, q.bloom); W.resize(q.refl && Math.round(W2 * q.refl), Math.round(H2 * q.refl)); const sh = H2 < 1300 ? Math.min(2048, q.sh) : q.sh; if (key.shadow.mapSize.x !== sh) { key.shadow.mapSize.set(sh, sh); key.shadow.map?.dispose(); key.shadow.map = null; } sparks.m.uniforms.h.value = smoke.m.uniforms.h.value = H2 * 1.2;
  const tv = Math.tan(cam.fov / 2 * Math.PI / 180), th = tv * cam.aspect, aim = (s, ...to) => { L.position.copy(s.pos); L.lookAt(...to); s.q.copy(L.quaternion).multiply(flip); };
  S.forEach((s, i) => {
    if (!s.make) { s.pos.set(tall ? 26 : 38, tall ? 44 : 32, tall ? -520 : -508); s.pv.set(-3, 0, tall ? -372 : -392); aim(s, s.pv.x, 0, s.pv.z); s.off = tall ? [0, .27] : [.19, .07]; return; }
    const d = Math.max(s.hw / (th * (tall ? .95 : s.wide ? .8 : .53)), s.hh / (tv * (tall ? .5 : .76))), el = (tall ? s.wide ? 7.6 : Math.min(s.el, 13) : s.el) * Math.PI / 180, az = s.az * Math.PI / 180;
    s.pv.set(...s.look); s.pos.set(s.look[0] + Math.sin(az) * Math.cos(el) * d, s.look[1] + Math.sin(el) * d, s.look[2] + Math.cos(az) * Math.cos(el) * d); aim(s, ...s.look); s.off = tall ? [0, s.wide ? .12 : .215] : s.wide ? [0, .07] : [i % 2 ? .21 : -.21, 0];
  });
  if (S[0].o) S[0].o.g.scale.y = tall ? 1.45 : 1; measure();
}
const want = () => { const y = scrollY; let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++; const k = clamp((y - marks[i]) / (marks[i + 1] - marks[i]), 0, 1), e = clamp((k - .08) / .84, 0, 1); return i + e * e * e * (e * (e * 6 - 15) + 10); };

let u = 0, t = 0, last = 0, still = calmQ.matches, px = 0, py = 0, mx = 0, my = 0, slow = 16, n = 0, dirty = 1, intro = calmQ.matches || scrollY > 40 ? 1 : 0, orb = 0, orbT = 0, drag = null, cur = -1;
const a3 = new THREE.Vector3(), eu = new THREE.Euler(), yq = new THREE.Quaternion(), pv = new THREE.Vector3(), foc = new THREE.Vector3(), birds = { o:null };
function draw(raw) {
  const goal = want(), dt = still ? 0 : Math.min(raw, .05); t += dt; U.t.value = t; u = calmQ.matches || test ? goal : u + (goal - u) * (1 - Math.exp(-raw * 3.6)); dirty = 0;
  beat.value += (level() - beat.value) * .2; U.amp.value = .27 + beat.value * .95; if (intro < 1) intro = Math.min(1, intro + dt / 3.4);
  const i = Math.min(S.length - 2, Math.floor(u)), k = u - i, A = S[i], B = S[i + 1], arc = Math.sin(k * Math.PI), end = i === S.length - 2, f = still ? 0 : 1;
  cam.position.lerpVectors(A.pos, B.pos, k); cam.position.y += arc * (end ? 24 : 4.6); if (A.r) cam.position.x -= Math.sign(A.at[0]) * arc * 11; cam.quaternion.slerpQuaternions(A.q, B.q, k); pv.lerpVectors(A.pv, B.pv, k);
  if (intro < 1) { const e = 1 - Math.pow(1 - intro, 3); a3.set(0, 9, 15).multiplyScalar(1 - e); cam.position.add(a3); cam.quaternion.premultiply(yq.setFromAxisAngle(a3.set(1, 0, 0), -.16 * (1 - e))); }
  orbT *= drag ? 1 : Math.exp(-raw * 1.1); orb += (orbT - orb) * (1 - Math.exp(-raw * 7)); mx += (px - mx) * .05; my += (py - my) * .05; const yaw = orb - mx * .1 * f + Math.sin(t * .17) * .025 * f;
  yq.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, yaw * (end ? .3 : 1)); cam.position.sub(pv).applyQuaternion(yq).add(pv); cam.quaternion.premultiply(yq); const sk = S.reduce((m, s, j) => Math.max(m, Math.abs(j - u) < .5 && s.o?.shake || 0), 0) * f;
  a3.set(Math.sin(t * 47) * sk * .22, (-my * .8 + Math.sin(t * .27) * .2) * f + Math.sin(t * 61) * sk * .22, 0).applyQuaternion(cam.quaternion); cam.position.add(a3); cam.position.y = Math.max(1.5, cam.position.y);
  cam.setViewOffset(w, h, -lerp(A.off[0], B.off[0], k) * w, lerp(A.off[1], B.off[1], k) * h, w, h); cam.updateMatrixWorld();
  const near = Math.min(S.length - 2, Math.round(u)), N = S[near], all = u > S.length - 2.3; foc.set(N.at[0], 2, N.at[2]); eu.setFromQuaternion(cam.quaternion, 'YXZ'); setDay(u, end ? 0 : eu.y, foc, tall && u < 1 ? lerp(.62, 1, u) : 1); W.follow(cam);
  S[1].o?.sail(clamp(1 - u, 0, 1)); S.forEach((s, j) => { if (!s.o) return; const v = all ? j > 0 : Math.abs(j - u) < 1.3; if (s.root.visible !== v) s.root.visible = v; if (s.foam) s.foam.z = v ? s.r : .001; if (v && (Math.abs(j - u) < 1.05 || all)) s.o.tick(t, dt); });
  for (const [b, s] of boxed) s.o.foam.forEach((q, j) => W.boxes[b + j].set(s.at[0] + q[0], q[4] && s.root.visible ? s.at[2] + q[1] : 9999, q[2], q[3]));
  if (N.o) { const [x, y, z, c, p] = N.o.light(), fade = 1 - smoothstep(Math.abs(u - near), .2, .5); accent.position.set(N.at[0] + x, y, N.at[2] + z); accent.color.set(c); accent.intensity = p * fade; }
  if (birds.o) { const day = u < 1.6 || u > 6.3; birds.o.g.visible = day; if (day) { a3.set(0, 0, -30).applyQuaternion(cam.quaternion).add(cam.position); birds.o.g.position.set(a3.x, 1, a3.z); birds.o.tick(t); } }
  sparks.tick(dt); smoke.tick(dt); W.reflect(scene, cam); R.shadowMap.needsUpdate = true; post.render(scene, cam, t);
  if (near !== cur && Math.abs(u - Math.round(u)) < .4) { cur = near; const c = Math.round(u); document.querySelectorAll('#trasa button').forEach((b, j) => b.toggleAttribute('aria-current', j === c)); }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.min((now - last) / 1000, .1); last = now; if (still && Math.abs(want() - u) < .0005 && !dirty && !drag && Math.abs(orb) < .002) return; draw(raw);
  if (!still && document.visibilityState === 'visible' && S.at(-2).o) { slow = slow * .94 + raw * 1000 * .06; if (++n > (slow > 45 ? 28 : 90) && slow > 24 && lv < LV.length - 1) { lv = Math.min(LV.length - 1, lv + (slow > 60 ? 2 : 1)); n = 0; slow = 16; layout(); } }
}

const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } if (drag && e.pointerId === drag.id) { drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); orbT = clamp(drag.o - (e.clientX - drag.x) / w * 2.2, -1.1, 1.1); dirty = 1; } }, { passive:true });
cv.addEventListener('pointerdown', e => { drag = { id:e.pointerId, x:e.clientX, y:e.clientY, o:orb, m:0 }; }); let moved = 0; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (drag) { moved = drag.m; drag = null; } });
cv.addEventListener('click', e => {
  if (moved > 9) return; const s = S[Math.round(u)]; if (!s?.o || still) return; v2.set(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2); ray.setFromCamera(v2, cam); const hit = ray.intersectObject(s.root, true).find(q => q.object.visible && !q.object.isPoints); if (hit) s.o.tap(hit.object);
});
const go = i => scrollTo({ top:marks[i], behavior:calmQ.matches ? 'auto' : 'smooth' });
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const i = S.findIndex(s => '#' + s.id === a.getAttribute('href')); if (i < 0) return; e.preventDefault(); go(i); }));
document.querySelectorAll('#trasa button').forEach((b, i) => b.addEventListener('click', () => go(i)));

// Zkušební zvuk vzniká přímo v prohlížeči, žádná nahrávka.
let ac, an, buf, master;
function level() { if (!an) return 0; an.getByteFrequencyData(buf); let s = 0; for (let i = 1; i < 26; i++) s += buf[i]; return clamp(s / 25 / 255 * 1.25 - .18, 0, 1); }
function music() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .72; buf = new Uint8Array(an.frequencyBinCount);
  const len = ac.sampleRate * 3.2, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } const rev = ac.createConvolver(), wet = ac.createGain(), lp = ac.createBiquadFilter(); rev.buffer = ir; wet.gain.value = .5; lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(master); lp.connect(rev).connect(wet).connect(master); master.connect(an).connect(ac.destination);
  const note = (f, at, d, vol, type, det = 0) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; o.detune.value = det; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + (d > 2 ? 1.5 : .015)); g.gain.exponentialRampToValueAtTime(.0006, at + d); o.connect(g).connect(lp); o.start(at); o.stop(at + d + .1); };
  const ch = [[110, 164.8, 220, 329.6], [87.3, 130.8, 220, 261.6], [130.8, 196, 246.9, 329.6], [98, 146.8, 196, 293.7]], sc = [440, 523.3, 587.3, 659.3, 784, 880, 1046.5]; let bar = 0, at = ac.currentTime + .1, m = 3;
  const plan = () => { while (at < ac.currentTime + 2) { const c = ch[bar++ % 4]; c.forEach(f => { note(f, at, 5.6, .035, 'sawtooth', -6); note(f, at, 5.6, .05, 'triangle', 6); }); for (let i = 0; i < 8; i++) { if (i % 4 === 0) note(c[0] / 2, at + i * .5, .8, .36, 'sine'); if (Math.random() < .62) { m = clamp(m + (Math.random() * 5 | 0) - 2, 0, 6); note(sc[m], at + i * .5, 1.6, .07, 'triangle'); note(sc[m] * 2, at + i * .5, .7, .02, 'sine'); } } at += 4; } }; plan(); setInterval(plan, 700);
}
const press = (b, on, l) => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', l); b.title = l; };
$('zvuk').onclick = async e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; try { if (!ac) music(); await ac.resume(); } catch { b.disabled = true; return; } master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(master.gain.value, ac.currentTime); master.gain.linearRampToValueAtTime(on ? .8 : 0, ac.currentTime + .8); press(b, on, on ? 'Vypnout zvuk' : 'Zapnout zvuk'); };
const setStill = v => { still = v; dirty = 1; press($('pohyb'), v, v ? 'Spustit pohyb' : 'Zastavit pohyb'); };
$('pohyb').onclick = () => setStill(!still); calmQ.addEventListener('change', e => setStill(e.matches));
let rw = 0, rh = 0, rd = 0; const resize = () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && devicePixelRatio === rd) return; rw = innerWidth; rh = innerHeight; rd = devicePixelRatio; layout(); dirty = 1; };
addEventListener('resize', resize); new ResizeObserver(() => { measure(); dirty = 1; }).observe(document.querySelector('main')); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('ready'); });

resize(); u = want(); setStill(still); const first = clamp(Math.round(u), 0, S.length - 2), order = [first, ...S.keys()].filter((v, i, a) => S[v].make && a.indexOf(v) === i).sort((a, b) => Math.abs(a - first) - Math.abs(b - first));
const pause = () => new Promise(r => setTimeout(r, test ? 0 : 30));
(async () => {
  build(order[0]); layout(); if (test) { for (const i of order) build(i); begin(W.envFor(1)); birds.o = O.ptaci(); scene.add(birds.o.g); layout(); intro = 1; S[0].o.intro = 0; window.__t = { S, R, get marks() { return marks; }, step(k) { for (let i = 0; i < k; i++) { t += .04; U.t.value = t; S.forEach((s, j) => s.o && Math.abs(j - want()) < 1 && s.o.tick(t, .04)); sparks.tick(.04); smoke.tick(.04); } }, draw, calls:() => R.info.render.calls }; R.info.autoReset = false; root.classList.add('ready'); return; }
  // Všechno se připraví předem, ať let potom necuká. Průběh je vidět dole.
  const say = k => { $('stav').textContent = `Stavím souostroví… ${Math.round(k * 100)} %`; root.style.setProperty('--hotovo', k); }; say(.05); setDay(u, 0, foc);
  for (const [j, i] of order.entries()) { if (j) { await pause(); build(i); } try { await R.compileAsync(S[i].root, cam, scene); } catch {} say((j + 1) / (order.length + 1)); } begin(W.envFor(1)); birds.o = O.ptaci(); scene.add(birds.o.g); layout();
  S.forEach(s => { if (s.root) s.root.visible = true; }); await pause(); W.reflect(scene, cam); R.shadowMap.needsUpdate = true; post.render(scene, cam, 0); say(1); await pause(); requestAnimationFrame(x => { last = x; frame(x); root.classList.add('ready'); });
})();
