// Kamera řízená posouváním, vykreslování, klepání a zkušební zvuk.
import { THREE, U, beat, makeWorld, setDay } from './svet.js';
import * as O from './ostrovy.js';
const $ = id => document.getElementById(id), cv = $('more'), clamp = THREE.MathUtils.clamp, calmQ = matchMedia('(prefers-reduced-motion: reduce)'), tallQ = matchMedia('(max-aspect-ratio:19/20)');
const R = new THREE.WebGLRenderer({ canvas:cv, antialias:true, powerPreference:'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .5, 900), W = makeWorld();
scene.add(W.group); scene.fog = W.fog;

// Zastávky: střed, půlšířka a půlvýška toho, co se má vejít, směr a výška pohledu, náklon ostrova.
const S = [
  { id:'uvod', make:O.napis, at:[0, 2.2, 0], hw:15.6, hh:3.4, az:0, el:3, wide:1 },
  { id:'hudba', make:O.lode, at:[0, 4.6, -64], hw:10.6, hh:6, az:4, el:4 },
  { id:'bomberman', make:O.bomba, at:[9, 2.2, -128], hw:9.2, hh:5.6, az:-20, el:13, tilt:.24, r:9 },
  { id:'skoda', make:O.trat, at:[-9, 2.2, -192], hw:9.6, hh:5.2, az:18, el:13, tilt:.27, r:9.8 },
  { id:'sesit', make:O.sesit, at:[9, 5.2, -256], hw:8.4, hh:6.4, az:-13, el:6, tilt:.05, r:8.3 },
  { id:'rovnice', make:O.higgs, at:[-9, 4, -320], hw:8, hh:5.4, az:14, el:15, tilt:.2, r:7.2 },
  { id:'ostrov', make:O.oblaka, at:[9, 7.6, -384], hw:9, hh:7.6, az:-14, el:5, tilt:.1 },
  { id:'paperlings', make:O.papir, at:[-9, 4, -448], hw:8.8, hh:5.6, az:12, el:9, tilt:.1, r:8.7 },
  { id:'vse' },
].map((s, i) => {
  s.pos = new THREE.Vector3(); s.q = new THREE.Quaternion(); s.off = [0, 0]; s.el0 = $(s.id); if (!s.make) return s;
  s.o = s.make(); s.root = new THREE.Group(); s.root.position.set(s.at[0], s.r ? s.tilt * 4.2 : 0, s.at[2]); s.root.rotation.x = s.tilt || 0; s.root.add(s.o.g); scene.add(s.root); if (s.r) W.isles[i - 2].set(s.at[0], s.at[2] - s.tilt * 5, s.r - s.tilt * 2); s.root.updateMatrixWorld(true); return s;
});
const L = new THREE.Object3D(); let w = 1, h = 1, tall = false, dpr = Math.min(devicePixelRatio || 1, 1.75), marks = [];
function layout() {
  w = cv.clientWidth; h = cv.clientHeight; tall = tallQ.matches; cam.aspect = w / h; R.setPixelRatio(dpr); R.setSize(w, h, false);
  const tv = Math.tan(cam.fov / 2 * Math.PI / 180), th = tv * cam.aspect;
  S.forEach((s, i) => {
    if (!s.make) { s.pos.set(34, tall ? 46 : 34, tall ? -512 : -500); L.position.copy(s.pos); L.lookAt(-3, 0, tall ? -372 : -384); s.q.copy(L.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)); s.off = tall ? [0, .27] : [.2, .1]; return; }
    const d = Math.max(s.hw / (th * (tall ? .93 : s.wide ? .8 : .54)), s.hh / (tv * (tall ? .5 : .74))), el = (tall ? Math.min(s.el, 11) : s.el) * Math.PI / 180, az = s.az * Math.PI / 180;
    s.pos.set(s.at[0] + Math.sin(az) * Math.cos(el) * d, s.at[1] + Math.sin(el) * d, s.at[2] + Math.cos(az) * Math.cos(el) * d); L.position.copy(s.pos); L.lookAt(...s.at); s.q.copy(L.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI));
    s.off = tall ? [0, s.wide ? .1 : .21] : s.wide ? [0, .06] : [i % 2 ? .21 : -.21, 0];
  });
  S[0].o.g.scale.y = tall ? 1.45 : 1; const vh = innerHeight; marks = S.map(s => s.el0.offsetTop + (s.el0.offsetHeight - vh) * (tall ? 1 : .5));
}
const want = () => { const y = scrollY; let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++; const k = clamp((y - marks[i]) / (marks[i + 1] - marks[i]), 0, 1), e = clamp((k - .1) / .8, 0, 1); return i + e * e * (3 - 2 * e); };

let u = 0, t = 0, last = 0, still = calmQ.matches, px = 0, py = 0, mx = 0, my = 0, slow = 0, n = 0, dirty = 1;
const a3 = new THREE.Vector3(), eu = new THREE.Euler();
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.min((now - last) / 1000, .1), goal = want(); last = now; if (still && Math.abs(goal - u) < .0005 && !dirty) return;
  const dt = still ? 0 : Math.min(raw, .05); t += dt; U.t.value = t; u = calmQ.matches ? goal : u + (goal - u) * (1 - Math.exp(-raw * 4.2)); dirty = 0;
  const lv = level(); beat.value += (lv - beat.value) * .2; U.amp.value = .3 + beat.value * .95;
  const i = Math.min(S.length - 2, Math.floor(u)), k = u - i, A = S[i], B = S[i + 1], arc = Math.sin(k * Math.PI);
  cam.position.lerpVectors(A.pos, B.pos, k); cam.position.y += arc * (i === S.length - 2 ? 26 : 5.5); if (A.r) cam.position.x -= Math.sign(A.at[0]) * arc * 11;
  cam.quaternion.slerpQuaternions(A.q, B.q, k); mx += (px - mx) * .05; my += (py - my) * .05; const f = still ? 0 : 1;
  a3.set((mx * 1.5 + Math.sin(t * .21) * .4) * f, (-my * .7 + Math.sin(t * .27) * .22) * f, 0).applyQuaternion(cam.quaternion); cam.position.add(a3); cam.position.y = Math.max(1.6, cam.position.y);
  cam.setViewOffset(w, h, -(A.off[0] + (B.off[0] - A.off[0]) * k) * w, (A.off[1] + (B.off[1] - A.off[1]) * k) * h, w, h);
  eu.setFromQuaternion(cam.quaternion, 'YXZ'); setDay(u, eu.y); W.follow(cam); const all = u > S.length - 2.35;
  S[1].o.sail(clamp(1 - u, 0, 1)); S.forEach((s, j) => { if (!s.make) return; s.root.visible = all ? j > 0 : Math.abs(j - u) < 1.25; if (s.root.visible && (Math.abs(j - u) < 1 || all)) s.o.tick(t, dt, s.root.position); });
  R.render(scene, cam);
  // Když telefon nestíhá, ubere se rozlišení, ne plynulost.
  if (!still && document.visibilityState === 'visible' && now > 3000) { slow = slow * .95 + raw * 1000 * .05; if (++n > 70 && slow > 26 && dpr > .75) { dpr = Math.max(.75, dpr * .8); n = 0; slow = 16; layout(); } }
}

const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let down = null;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { passive:true });
cv.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
cv.addEventListener('click', e => {
  if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; const s = S[Math.round(u)]; if (!s?.o || still) return;
  v2.set(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2); ray.setFromCamera(v2, cam); const hit = ray.intersectObject(s.root, true)[0]; if (hit) s.o.tap(hit.object);
});
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const i = S.findIndex(s => '#' + s.id === a.getAttribute('href')); if (i < 0) return; e.preventDefault(); scrollTo({ top:marks[i], behavior:calmQ.matches ? 'auto' : 'smooth' }); }));

// Zkušební zvuk vzniká přímo v prohlížeči, žádná nahrávka.
let ac, an, buf, master, timer;
function level() { if (!an) return 0; an.getByteFrequencyData(buf); let s = 0; for (let i = 1; i < 26; i++) s += buf[i]; return clamp(s / 25 / 255 * 1.25 - .18, 0, 1); }
function music() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0; an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .72; buf = new Uint8Array(an.frequencyBinCount);
  const echo = ac.createDelay(1), fb = ac.createGain(); echo.delayTime.value = .42; fb.gain.value = .42; echo.connect(fb).connect(echo); echo.connect(master); master.connect(an).connect(ac.destination);
  const note = (f, at, len, vol, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + (len > 2 ? 1.4 : .02)); g.gain.exponentialRampToValueAtTime(.0008, at + len); o.connect(g); g.connect(master); if (len < 3) g.connect(echo); o.start(at); o.stop(at + len + .1); };
  const ch = [[110, 164.8, 220], [87.3, 130.8, 220], [130.8, 196, 246.9], [98, 146.8, 196]], sc = [440, 523.3, 587.3, 659.3, 784, 880]; let bar = 0, at = ac.currentTime + .1;
  const plan = () => { while (at < ac.currentTime + 2) { const c = ch[bar++ % 4]; c.forEach(f => note(f, at, 5.4, .075, 'triangle')); for (let i = 0; i < 8; i++) { if (i % 4 === 0) note(c[0] / 2, at + i * .5, .7, .34, 'sine'); if (Math.random() < .6) note(sc[Math.random() * 6 | 0], at + i * .5, 1.3, .05, 'sine'); } at += 4; } }; plan(); timer = setInterval(plan, 700);
}
$('zvuk').onclick = async e => { const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true'; try { if (!ac) music(); await ac.resume(); } catch { b.textContent = 'Zvuk tu nejde'; return; } master.gain.linearRampToValueAtTime(on ? .8 : 0, ac.currentTime + .6); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Vypnout zvuk' : 'Zapnout zvuk'; };
const setStill = v => { still = v; dirty = 1; $('pohyb').setAttribute('aria-pressed', v); $('pohyb').textContent = v ? 'Spustit pohyb' : 'Zastavit pohyb'; };
$('pohyb').onclick = () => setStill(!still); calmQ.addEventListener('change', e => setStill(e.matches));
let rw = 0, rh = 0; const resize = () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 130) return; rw = innerWidth; rh = innerHeight; layout(); dirty = 1; };
addEventListener('resize', resize); new ResizeObserver(() => { const vh = innerHeight; marks = S.map(s => s.el0.offsetTop + (s.el0.offsetHeight - vh) * (tall ? 1 : .5)); dirty = 1; }).observe(document.querySelector('main'));
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.remove('ready'); });
resize(); u = want(); setStill(still); requestAnimationFrame(x => { last = x; frame(x); document.documentElement.classList.add('ready'); });
if (new URLSearchParams(location.search).has('test')) window.__t = { S, get u() { return u; }, set u(v) { u = v; }, R, cam, get marks() { return marks; }, step(k) { for (let i = 0; i < k; i++) { t += .04; S.forEach(s => s.o && s.o.tick(t, .04, s.root.position)); } } };
