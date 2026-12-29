// 3D svět celé stránky: kamera letí podle posouvání nad mořem od nápisu přes lodě a ostrovy k majáku.
// Načítá se až po zobrazení stránky (viz SeaWorld v nav-hero.jsx). Plátno žije mimo React,
// takže překreslení obsahu po načtení databáze svět nespustí znovu.
import { THREE, U, beat, key, accent, shine, makeWorld, setDay } from './svet.js';
import { makePost, sparks, smoke } from './efekty.js';
import { begin, setDensity, setBase, hasBase } from './modely.js';
import * as O from './ostrovy.js';
import * as Q from './ostrovy2.js';
import { ptaci, delfini } from './zivot.js';
import { governor, gpuTimer, panel } from './vykon.js';
const { clamp, lerp, smoothstep } = THREE.MathUtils, UP = THREE.Object3D.DEFAULT_UP, tallQ = matchMedia('(max-aspect-ratio:19/20)'), root = document.documentElement;

// Zastávky. id odpovídá data-stop v HTML; chybí-li na stránce, let ji vynechá. Ostrovy se střídají vlevo a vpravo.
// day = místo na denní dráze ve svet.js, up = výška, na kterou kamera míří, hw a hh = půlšířka a půlvýška záběru,
// az a el = směr a výška pohledu, r a seed = velikost a tvar pobřeží, side = kde zůstane místo pro text,
// swing = o kolik se kamera pootočí při čtení dlouhého oddílu, need = soubor s modelem z Blenderu (uvod3d/data).
const ISLES = [
  { id:'zivy-sesit', make:O.sesit, need:'sesit', day:2, up:5.6, hw:8.2, hh:6.6, az:-15, el:5, r:8.7, seed:37 },
  { id:'shadowling', make:Q.zahrada, need:'shadowling', day:2.5, up:5, hw:8.9, hh:7, az:13, el:8, r:9.2, seed:257 },
  { id:'bomberman', make:O.bomba, need:'bomba', day:2.85, up:2.6, hw:9, hh:5.8, az:-22, el:15, r:9.4, seed:11 },
  { id:'skoda-racer', make:O.trat, need:'trat', day:3.2, up:2.6, hw:9.7, hh:5.6, az:19, el:15, r:10.2, seed:23 },
  { id:'engitab', make:Q.dilna, need:'dilna', day:3.6, up:3.6, hw:8.4, hh:6, az:-15, el:10, r:9, seed:179 },
  { id:'vandrak', make:Q.tabor, need:'tabor', day:4, up:3.8, hw:8.8, hh:6.4, az:14, el:10, r:9.4, seed:163 },
  { id:'georeminder', make:Q.mestecko, need:'mestecko', day:4.5, up:3.4, hw:8.6, hh:6, az:-18, el:19, r:9.2, seed:191 },
  { id:'rovnice-standardniho-modelu', make:O.higgs, need:'higgs', day:5, up:4.2, hw:8.3, hh:5.4, az:14, el:17, r:7.2, seed:53 },
  { id:'ostrov-v-oblacich', make:O.oblaka, need:'oblaka', day:5.7, up:7.8, hw:9, hh:8, az:-15, el:5 },
  { id:'rt-asistent', make:Q.rentgen, need:'rentgen', day:6, up:4.6, hw:8.6, hh:6.8, az:14, el:10, r:9, seed:211 },
  { id:'nekourim', make:Q.plice, need:'plice', day:6.35, up:4.8, hw:8.6, hh:6.8, az:-14, el:7, r:9, seed:239 },
  { id:'ballista', make:Q.strelnice, need:'balista', day:6.65, up:3.4, hw:9, hh:6.2, az:12, el:13, r:9.6, seed:223 },
  { id:'paperlings', make:O.papir, need:'papir', day:7, up:4.4, hw:8.9, hh:5.8, az:-13, el:9, r:9, seed:97 },
  { id:'rocker', make:Q.podium, need:'podium', day:7.3, up:5.2, hw:8.6, hh:7.6, az:16, el:8, r:9, seed:131 },
].map((s, i) => { const side = i % 2 ? 1 : -1, x = -9 * side, z = -128 - 64 * i; return { ...s, side, at:[x, 0, z], look:[x, s.up, z] }; }), END = ISLES.at(-1).at[2];
const STOPS = [
  { id:'uvod', make:O.napis, day:0, at:[0, 0, 0] },
  { id:'hudba', make:O.lode, day:1, at:[0, 0, -64], look:[.2, 5, -65], hw:10.6, hh:6.6, az:5, el:4, side:1 },
  ...ISLES,
  { id:'vse', all:1, day:8, swing:.62 },
  { id:'kontakt', make:O.majak, need:'majak', day:9, at:[0, 0, END - 142], look:[0, 6.4, END - 142], hw:9, hh:8, az:-14, el:6, side:1, swing:.3, r:7.4, seed:71 },
];
// Stupně kvality; mp = nejvíc milionů bodů: 8,3 je plné 4K, 3,7 je 2K, 2,1 je Full HD.
const LV = [{ dpr:2, mp:8.4, refl:.5, sh:4096, ms:4, bloom:1 }, { dpr:1.5, mp:5.2, refl:.5, sh:2048, ms:4, bloom:1 }, { dpr:1.25, mp:3.7, refl:.4, sh:2048, ms:2, bloom:1 }, { dpr:1, mp:2.1, refl:.34, sh:1024, ms:2, bloom:1 }, { dpr:.9, mp:1.3, refl:0, sh:1024, ms:2, bloom:1 }, { dpr:.8, mp:.9, refl:0, sh:512, ms:2, bloom:0 }];

// Telefon má malou, ale jemnou obrazovku a slabší grafiku: odrazy a ostřejší obraz dostane, jen když stíhá.
const PH = [{ dpr:2, mp:2.4, refl:.4, sh:2048, ms:4, bloom:1 }, { dpr:1.5, mp:1.5, refl:.34, sh:1024, ms:2, bloom:1 }, { dpr:1.25, mp:1, refl:0, sh:1024, ms:2, bloom:1 }, { dpr:1, mp:.7, refl:0, sh:1024, ms:2, bloom:0 }, { dpr:.85, mp:.5, refl:0, sh:512, ms:0, bloom:0 }, { dpr:.7, mp:.36, refl:0, sh:512, ms:0, bloom:0 }];

function create(fail) {
  const cv = document.createElement('canvas'), query = new URLSearchParams(location.search), test = query.get('uvodtest'), touch = matchMedia('(pointer:coarse)').matches, LQ = touch && test === null ? PH : LV, asked = test ?? query.get('kvalita'); cv.className = 'sea-canvas'; cv.setAttribute('aria-hidden', 'true');
  const R = new THREE.WebGLRenderer({ canvas:cv, antialias:false, powerPreference:'high-performance' }); if (!R.capabilities.isWebGL2) throw new Error('WebGL 2'); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; R.debug.checkShaderErrors = test !== null; // kontrola chyb čeká na překlad, na webu zbytečně
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .5, 1200), W = makeWorld(R), post = makePost(R); scene.add(W.group, sparks.o, smoke.o); scene.fog = W.fog; cam.layers.enable(1); // vrstva 1 = tráva a květiny, zrcadlová kamera pro odraz ji nevidí
  const S = STOPS.map(s => Object.assign(s, { env:[], mats:[], tone:-1, pos:new THREE.Vector3(), q:new THREE.Quaternion(), pv:new THREE.Vector3(), off:[0, 0], p:0, a:0, b:0 })), hero = S[0], ships = S[1], birds = { day:1, env:[], mats:[], tone:-1 }; let leap = 2;
  const isLight = () => root.dataset.mode === 'light' ? 1 : 0; let light = isLight();
  let V = [], host = null, opt = {}, w = 1, h = 1, tall = false, live = false, dead = false, paused = false, held = false, built = false, cover = 0, todo = false, both = 2, turn = 0, work = '', note = '', swap = false, born = 0, full = 0;
  // Začíná se na střední kvalitě. Dál rozhoduje, jak rychle zařízení opravdu kreslí (vykon.js).
  const gov = governor({ count:LQ.length, start:2, kind:touch ? 'dotyk' : 'mys', fixed:asked === null ? null : clamp(+asked || 0, 0, LQ.length - 1) }), gpu = gpuTimer(R.getContext());
  let u = 0, t = 0, T = 0, last = 0, tickN = 0, dirty = 1, search = null, intro = false, px = 0, py = 0, mx = 0, my = 0, orb = 0, orbT = 0, lift = 0, shown = '', drag = null, moved = 0, raf = 0, cur = '';

  // Grafické programy se musí chystat pro stejný cíl, do jakého se pak kreslí. Pro plátno by vznikla jiná varianta
  // a ta správná by se překládala až ve chvíli, kdy ostrov připluje. To obraz viditelně zasekne.
  // Část zařízení (Mac, některé telefony) má navíc vlastní podobu pro každé vyhlazení. Proto má warm stejné vyhlazení jako
  // obraz (samples, viz fit) a flat je bez vyhlazení jako odraz v moři.
  const warm = new THREE.WebGLRenderTarget(8, 8, { type:THREE.HalfFloatType, samples:LQ[gov.lv].ms }), flat = new THREE.WebGLRenderTarget(8, 8, { type:THREE.HalfFloatType }), into = (f, to = warm) => { const keep = R.getRenderTarget(); R.setRenderTarget(to); f(); R.setRenderTarget(keep); };
  const smooth = () => { const q = LQ[gov.lv], dpr = Math.min(devicePixelRatio || 1, q.dpr, Math.sqrt(q.mp * 1e6 / (w * h))), ms = w * h * dpr * dpr > 5e6 ? Math.min(2, q.ms) : q.ms; if (warm.samples !== ms) { warm.dispose(); warm.samples = ms; } return [dpr, ms]; };
  // Všechny druhy stínů (jeden kus, víc kusů, víc barevných kusů × strana) se překládají předem. three.js si je jinak žádá podle pořadí kreslení, klidně až za letu.
  const deep = new THREE.Group(), cube = new THREE.BoxGeometry(1, 1, 1); for (const side of [THREE.BackSide, THREE.DoubleSide, THREE.FrontSide]) { const m = new THREE.MeshDepthMaterial({ depthPacking:THREE.RGBADepthPacking, side }), i = new THREE.InstancedMesh(cube, m, 1), c = new THREE.InstancedMesh(cube, m, 1); c.setColorAt(0, new THREE.Color()); deep.add(new THREE.Mesh(cube, m), i, c); }
  const pause = ms => new Promise(r => setTimeout(r, ms)), after = () => new Promise(r => requestAnimationFrame(() => setTimeout(r))), compiled = async () => { while (!dead && !R.info.programs.every(p => p.isReady())) await pause(12); };
  // Jedno drobné nakreslení předem nahraje tvary a obrázky do grafiky. Na obrazovce není vidět.
  function preview(top, part, shadows = true) { // bez top zahřeje moře a oblohu
    const back = [], set = (o, k, v) => { if (o[k] !== v) { back.push([o, k, o[k]]); o[k] = v; } }; scene.children.forEach(o => set(o, 'visible', o === W.group || o === top)); set(W.sea, 'visible', !top); set(W.dome, 'visible', !top); if (part) { part.parent.children.forEach(o => set(o, 'visible', o === part)); part.traverse(o => { set(o, 'visible', true); set(o, 'frustumCulled', false); }); }
    if (shadows && top) { R.shadowMap.needsUpdate = true; both = Math.max(both, 1); } into(() => R.render(scene, cam)); if (top && LQ[gov.lv].refl) into(() => R.render(scene, cam), flat); for (const [o, k, v] of back.reverse()) o[k] = v;
  }
  function* steps(s) {
    const l = light > .5 ? 1 : 0; begin(s.env[l] ||= W.envFor(s.day, l), s.mats); s.tone = l; yield; const g = new THREE.Group(); g.position.set(...s.at); const o = yield* s.make(g.position, s.data); g.add(o.g); g.updateMatrixWorld(true); g.visible = false; s.root = g; scene.add(g);
    if (s === ships) o.covers(opt.albums || []); if (s === hero) o.intro = 0; else if (s !== ships) o.tick(0, 0); return o; // první krok nastaví i barvy, podle kterých se vybírá program
  }
  const put = (s, o) => { s.o = o; s.rise = 1; s.root.visible = true; dirty = 1; both = 2; };
  function build(s) { if (!s.make || s.o) return; const t0 = performance.now(), it = steps(s); let r; do r = it.next(); while (!r.done); put(s, r.value); s.ms = Math.round(performance.now() - t0); } // najednou, jen ve zkušebním režimu
  // Práce rozdělená na malé kousky. Mezi nimi se vždy nakreslí snímek, takže se let ani posouvání nezasekne.
  async function slices(it, room) { for (let t0 = performance.now(), r; ;) { r = it.next(); if (r.done) return r.value; if (performance.now() - t0 > room()) { await (live && !document.hidden ? after() : pause(0)); if (dead) return null; t0 = performance.now(); } } }
  const load = function* (top, parts) { for (const c of parts) { into(() => R.compile(c, cam, scene)); yield; } }, touchUp = function* (top, parts) { for (const c of parts) { preview(top, c); yield; } };
  // Lepší kvalita: nejdřív se po kouscích zahřeje všechno postavené, teprve pak se přepne.
  function* again() { preview(null); yield; for (const s of V) if (s.o) for (const c of [...s.o.g.children]) { preview(s.root, c, false); yield; } if (birds.o) for (const o of [birds.o, birds.air, birds.pod]) for (const c of [...o.g.children]) { preview(o.g, c, false); yield; } }
  async function better() { swap = true; smooth(); await slices(again(), () => 3); swap = false; todo = true; }
  // Počká, až grafika opravdu dokreslí.
  const drawn = async () => { const gl = R.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (let i = 0; s && i < 120 && !dead && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED; i++) await pause(8); if (s) gl.deleteSync(s); };
  const fetchFor = async s => { if (!s.need || s.data) return true; try { const [own, all] = await Promise.all([OSTROV(s.need), hasBase() ? null : OSTROV('zaklad')]); if (all) setBase(all.DATA); s.data = own.DATA; return true; } catch (e) { console.warn('[3D] ostrov ' + s.id, e); s.lost = true; return false; } }; // bez dat ostrov chybí, stránka jede dál
  async function raise(s) {
    work = s.id; if (!await fetchFor(s) || dead) return; const near = () => Math.abs(V.indexOf(s) - want()) < 1.2, room = () => !live ? 14 : near() ? 8 : 4, o = await slices(steps(s), room); if (!o) return; const parts = [...o.g.children];
    await slices(load(s.root, parts), room); await compiled(); if (dead) return; await slices(touchUp(s.root, parts), room); if (dead) return; put(s, o); if (live && !paused && near()) s.rise = 0; work = '';
  }
  // Odlesky v materiálech patří ke konkrétní obloze, při změně režimu se vymění.
  const tone = (s, l) => { if (s.tone === l) return; s.tone = l; const e = s.env[l] ||= W.envFor(s.day, l); s.mats.forEach(m => { m.envMap = e.map; if (!m.userData.ownK) m.envMapIntensity = e.k; }); };

  // Kde na stránce která zastávka začíná (a) a končí (b).
  function measure() {
    const vh = innerHeight, y = scrollY, at = V.map(s => { const r = document.querySelector(`[data-stop="${s.id}"]`).getBoundingClientRect(); return [r.top + y, r.height]; });
    V.forEach((s, i) => { const [top, H] = at[i]; if (s === hero) { s.a = 0; s.b = vh * .04; } else if (s.swing) { s.a = top; s.b = Math.max(top + 1, top + H - vh); } else s.a = s.b = top + (H - vh) * (tall ? 1 : .5); });
    const end = root.scrollHeight - vh, z = V.at(-1); if (z && z.swing) { z.b = Math.max(z.a + 1, end); }
  }
  const find = () => { const f = S.filter(s => document.querySelector(`[data-stop="${s.id}"]`)); if (f.length !== V.length || f.some((s, i) => s !== V[i])) V = f; };
  // Rozlišení, stíny a odrazy podle stupně kvality.
  function fit() {
    const q = LQ[gov.lv], [dpr, ms] = smooth(); R.setPixelRatio(dpr); R.setSize(w, h, false); both = 2; setDensity((touch ? [1, .75, .55, .45, .35, .3] : [1, 1, .8, .6, .45, .35])[gov.lv]); gpu.clear();
    const W2 = Math.round(w * dpr), H2 = Math.round(h * dpr); post.resize(W2, H2, ms, q.bloom); W.resize(q.refl && Math.round(W2 * q.refl), Math.round(H2 * q.refl)); const sh = H2 < 1300 ? Math.min(2048, q.sh) : q.sh; if (key.shadow.mapSize.x !== sh) { key.shadow.mapSize.set(sh, sh); key.shadow.map?.dispose(); key.shadow.map = null; } sparks.m.uniforms.h.value = smoke.m.uniforms.h.value = H2 * 1.2;
  }
  function layout() {
    if (!host) return; w = host.clientWidth || 1; h = host.clientHeight || 1; tall = tallQ.matches; cam.aspect = w / h; cam.fov = tall ? 46 : 42; fit();
    const L = new THREE.Object3D(), flip = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI), rad = Math.PI / 180, tv = Math.tan(cam.fov / 2 * rad), th = tv * cam.aspect, aim = (s, x, y, z) => { L.position.copy(s.pos); L.lookAt(x, y, z); s.q.copy(L.quaternion).multiply(flip); };
    S.forEach(s => {
      if (s === hero) { const el = (tall ? 7.6 : 3.4) * rad, d = Math.max(15.4 / (th * (tall ? .95 : .61)), 4.2 / (tv * .5)), y = tall ? 3 : 2.4; s.pv.set(0, y, 0); s.pos.set(0, y + Math.sin(el) * d, Math.cos(el) * d); aim(s, 0, y, 0); s.off = [0, tall ? .125 : .1]; s.dist = d; return; }
      if (s.all) { s.pv.set(0, 3, END + 64); s.pos.set(tall ? 62 : 55, tall ? 44 : 27, END + 64 + (tall ? 92 : 55)); aim(s, s.pv.x, 0, s.pv.z); s.off = [0, tall ? .16 : .1]; return; }
      const d = Math.max(s.hw / (th * (tall ? .95 : .53)), s.hh / (tv * (tall ? .5 : .76))), el = (tall ? Math.min(s.el, 13) : s.el) * rad, az = s.az * rad;
      s.pv.set(...s.look); s.pos.set(s.look[0] + Math.sin(az) * Math.cos(el) * d, s.look[1] + Math.sin(el) * d, s.look[2] + Math.cos(az) * Math.cos(el) * d); aim(s, ...s.look); s.off = tall ? [0, s.id === 'kontakt' ? .1 : .18] : [s.side * .21, 0];
    });
    if (hero.o) hero.o.g.scale.y = tall ? 1.45 : 1; if (ships.o) ships.o.g.userData.far = tall ? 90 : 46; ships.o?.dock(tall ? (hero.dist + 66) * th * .56 : clamp((hero.dist + 16) * th * .77, 19, 46), tall ? -66 : -16); measure(); dirty = 1;
  }
  const want = () => { const y = scrollY; for (let i = 0; i < V.length; i++) { const s = V[i]; s.goal = clamp((y - s.a) / (s.b - s.a || 1), 0, 1); } for (let i = V.length - 1; i >= 0; i--) if (y >= V[i].a || !i) { const s = V[i], x = V[i + 1]; if (!x || y <= s.b) return i; const e = clamp(((y - s.b) / (x.a - s.b) - .08) / .84, 0, 1); return i + e * e * e * (e * (e * 6 - 15) + 10); } return 0; };

  let buf = null; function level() { // skutečná hudba z přehrávače; na mobilu analyzér není, proto jen klidný tep
    const an = window.__jwAnalyser; if (an) { if (!buf || buf.length !== an.frequencyBinCount) buf = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(buf); let s = 0; for (let i = 1; i < 26; i++) s += buf[i]; return clamp(s / 25 / 255 * 1.25 - .18, 0, 1); }
    return root.classList.contains('is-playing') ? .26 + .16 * Math.sin(t * 2.1) + .1 * Math.sin(t * 5.3) : 0;
  }
  const a3 = new THREE.Vector3(), eu = new THREE.Euler(), yq = new THREE.Quaternion(), pv = new THREE.Vector3(), foc = new THREE.Vector3();
  function draw(raw) {
    const goal = want(), dt = paused ? 0 : Math.min(raw, .05), f = paused ? 0 : 1; t += dt; T += dt; U.t.value = t; dirty = 0; u = test ? goal : u + (goal - u) * (1 - Math.exp(-raw * 4.6)); if (Math.abs(goal - u) < 1e-4) u = goal;
    beat.value += (level() - beat.value) * .2; U.amp.value = .27 + beat.value * .95; const lg = isLight(); light += (lg - light) * (1 - Math.exp(-raw * 2.2)); if (Math.abs(lg - light) < .002 || test) light = lg; const en = light > .5 ? 1 : 0;
    const i = clamp(Math.floor(u), 0, V.length - 2), k = clamp(u - i, 0, 1), A = V[i], B = V[i + 1], arc = Math.sin(k * Math.PI), e = V.findIndex(s => s.all), nearE = 1 - clamp(Math.abs(u - e), 0, 1); V.forEach(s => { s.p = test ? s.goal : s.p + (s.goal - s.p) * (1 - Math.exp(-raw * 3)); });
    // Dlouhý přeskok přes několik zastávek jde horem, ne skrz ostrovy.
    lift += (Math.min(36, Math.max(0, Math.abs(goal - u) - 1.1) * 11) - lift) * (1 - Math.exp(-raw * 5));
    cam.position.lerpVectors(A.pos, B.pos, k); cam.position.y += arc * (B.all || A.all ? 5 : 4.6) + lift; if (A.r) cam.position.x -= Math.sign(A.at[0]) * arc * 11; cam.quaternion.slerpQuaternions(A.q, B.q, k); pv.lerpVectors(A.pv, B.pv, k);
    const ie = intro ? 1 - Math.pow(1 - clamp(T / 3.4, 0, 1), 3) : 1; if (ie < 1) { cam.position.y += (1 - ie) * 5; cam.position.z += (1 - ie) * 9; cam.quaternion.premultiply(yq.setFromAxisAngle(a3.set(1, 0, 0), -.09 * (1 - ie))); }
    orbT *= drag ? 1 : Math.exp(-raw * 1.1); orb += (orbT - orb) * (1 - Math.exp(-raw * 7)); mx += (px - mx) * .05; my += (py - my) * .05; const sw = s => (s.swing || 0) * (s.p - .5) * (s.all ? 1 : s.p), yaw = (orb - mx * .09 * f + Math.sin(t * .17) * .022 * f) * (1 - nearE * .7) + lerp(sw(A), sw(B), k);
    yq.setFromAxisAngle(UP, yaw); cam.position.sub(pv).applyQuaternion(yq).add(pv); cam.quaternion.premultiply(yq); const sk = V.reduce((m, s, j) => Math.max(m, Math.abs(j - u) < .5 && s.o?.shake || 0), 0) * f;
    a3.set(Math.sin(t * 47) * sk * .22, (-my * .7 + Math.sin(t * .27) * .18) * f + Math.sin(t * 61) * sk * .22, 0).applyQuaternion(cam.quaternion); cam.position.add(a3); cam.position.y = Math.max(1.5, cam.position.y); cam.setViewOffset(w, h, -lerp(A.off[0], B.off[0], k) * w, lerp(A.off[1], B.off[1], k) * h, w, h); cam.updateMatrixWorld();
    const near = V[clamp(Math.round(u), 0, V.length - 1)], all = nearE > .28, seen = (s, j) => all && j > 1 && j > e - 6 || Math.abs(j - u) < 1.3 || s === ships && u < 1.5; let n = 0;
    V.forEach((s, j) => { if (!s.o) return; const v = seen(s, j); if (s.root.visible !== v) s.root.visible = v; if (!v) return; tone(s, en); let e = 1; if (s.rise < 1) { s.rise = paused ? 1 : Math.min(1, s.rise + dt / 1.2); e = 1 - (1 - s.rise) ** 3; s.root.position.y = (e - 1) * 13; } if (s.r && n < W.isles.length) W.isles[n++].set(s.at[0], s.at[2], s.r * (.35 + .65 * e), s.seed); }); // ostrov, který se dostavěl až před očima, se vynoří z moře
    while (n < W.isles.length) W.isles[n++].set(0, 9999, .001, 0); // pěna u břehů jen tam, kde je co vidět
    if (birds.o) tone(birds, en); const at = near.at || [cam.position.x, 0, cam.position.z]; foc.set(at[0], 2, at[2]); eu.setFromQuaternion(cam.quaternion, 'YXZ'); const day = s => s.day + (s.all ? s.p * .8 : 0);
    setDay(lerp(day(A), day(B), k), light * light * (3 - 2 * light), foc, { yaw:eu.y, low:tall ? lerp(.62, 1, clamp(u, 0, 1)) : 1, far:smoothstep(nearE, .05, .8) }); W.follow(cam);
    ships.o?.sail(clamp(u / Math.max(1, V.indexOf(ships)), 0, 1), intro ? 1 - Math.pow(1 - clamp((T - 1) / 8, 0, 1), 2.4) : 1); V.forEach((s, j) => { if (s.o && s.root.visible && (Math.abs(j - u) < 1.05 || all || s === ships)) s.o.tick(t, dt); });
    [[near.o?.foam && near !== ships ? near : hero, 0], [ships, 5]].forEach(([s, b]) => s.o?.foam.forEach((q, j) => W.boxes[b + j].set(s.at[0] + q[0], q[4] && s.root.visible ? s.at[2] + q[1] : 9999, q[2], q[3]))); // místa 0 až 4 má nápis, dál na cestě kůly a loďky blízkého ostrova
    if (near.o) { const [x, y, z, c, p] = near.o.light(); accent.position.set(near.at[0] + x, y, near.at[2] + z); accent.color.set(c); accent.intensity = p * (1 - smoothstep(Math.abs(u - V.indexOf(near)), .2, .5)) * lerp(1, .45, light); } else accent.intensity = 0;
    if (birds.o) { const day = light > .5 || near === hero || near === ships || near.day > 6; birds.o.g.visible = day; if (day) { a3.set(0, 0, -30).applyQuaternion(cam.quaternion).add(cam.position); birds.o.g.position.set(a3.x, near.all ? 12 : 1, a3.z); birds.o.tick(t, dt); } }
    const out = clamp(u, 0, 1).toFixed(2); if (out !== shown) opt.hero?.style.setProperty('--sea-u', shown = out); // texty úvodu zmizí dřív, než kamera dopluje k lodím
    if (birds.pod) { birds.air.near(cam.position.z); birds.air.tick(t); birds.pod.tick(t, dt); if ((leap -= dt) < 0 && !birds.pod.busy()) { const r = (search ||= hunt()).next(); if (r.done) { search = null; leap = r.value ? 5 + Math.random() * 4 : .6; } } }
    if (opt.labels && ships.o) { const on0 = u < .14 && live, top = on0 ? opt.hero.getBoundingClientRect().top : 0; ships.o.boats.forEach((b, j) => { const lb = opt.labels[j]; if (!lb) return; const on = on0 && b.on && (!intro || T > 5 + j); if (on) { b.o.getWorldPosition(a3); a3.y = tall ? 11.4 : -.5; a3.z += 1.5; a3.project(cam); lb.style.transform = `translate(-50%,${tall ? '-100%' : '0'}) translate(${((a3.x + 1) / 2 * w).toFixed(1)}px,${((1 - a3.y) / 2 * h - top).toFixed(1)}px)`; } lb.classList.toggle('is-on', !!on); }); }
    sparks.tick(dt); smoke.tick(dt);
    // Stíny a odraz se střídají, každý se počítá v každém druhém snímku. Rozdíl není vidět, práce ubude asi třetina.
    const all2 = test !== null || paused || both > 0; if (both > 0) both--; turn ^= 1; if (all2 || turn) W.reflect(scene, cam); if (all2 || !turn) R.shadowMap.needsUpdate = true; post.render(scene, cam, t, shine);
    if (near.id !== cur && Math.abs(goal - u) < .5) { cur = near.id; opt.onStop?.(cur); }
  }

  function kill(why) { if (dead) return; dead = true; live = false; cancelAnimationFrame(raf); raf = 0; ro.disconnect(); host = null; cv.remove(); fail(why); setTimeout(() => { try { R.dispose(); R.forceContextLoss(); } catch {} }, built ? 0 : 5000); } // rozdělaný překlad materiálů musí nejdřív doběhnout
  const busy = () => { if (tickN % 12 === 0) { cover = 0; document.querySelectorAll('.sea-panel').forEach(q => { const r = q.getBoundingClientRect(); cover += Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) / innerHeight * Math.min(1, r.width / innerWidth); }); } return cover; };
  const idle = () => paused && !dirty && !drag && Math.abs(orb) < .002 && Math.abs(isLight() - light) < .002 && Math.abs(want() - u) < 5e-4 && V.every(s => Math.abs(s.p - s.goal) < .002);
  function frame(now) {
    raf = 0; if (dead || !host || held || document.hidden) return; raf = requestAnimationFrame(frame); tickN++; const c = busy(), skip = c > .9 ? 3 : c > .55 ? 2 : 1; if (skip > 1 && tickN % skip) return; // za textem stačí méně snímků, šetří to baterii
    const ms = last ? now - last : 0, raw = Math.min((ms || 16) / 1000, .1); last = now; if (idle()) { gov.rest(); return; }
    if (todo) { todo = false; fit(); gov.rest(); note = 'změna kvality'; } gpu.begin(); draw(raw); gpu.end(); if (!ms || paused || skip > 1) return; // změna kvality vždy před kreslením, jinak by plátno probliklo
    meter?.frame(ms, cur, note || (swap ? 'přidání kvality' : work && 'stavba ' + work)); note = ''; if (swap) return;
    const was = gov.lv, r = gov.frame(ms, { ready:built, calm:!drag && Math.abs(want() - u) < .01, gpu:gpu.ms }); if (r === 'konec') return kill('pomalé'); if (r) { if (gov.lv < was) better(); else todo = true; }
  }
  const wake = () => { if (!raf && !dead && live && host && !held && !document.hidden && !test) { last = 0; gov.rest(); raf = requestAnimationFrame(frame); } };
  const ro = new ResizeObserver(() => { if (!host) return; if (host.clientWidth !== w || host.clientHeight !== h) layout(); else measure(); dirty = 1; wake(); }); document.addEventListener('visibilitychange', wake); new MutationObserver(() => { dirty = 1; wake(); }).observe(root, { attributes:true, attributeFilter:['data-mode'] });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); kill('ztráta grafiky'); });

  // Plátno leží pod stránkou, klepnutí a tažení proto chytají průhledné části označené data-sea.
  const free = e => host && live && e.target.closest?.('[data-sea]') && !e.target.closest('a,button,.sea-card'), ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let hov = 0, hand = '';
  const hitAt = e => { v2.set(e.clientX / w * 2 - 1, 1 - e.clientY / h * 2); ray.setFromCamera(v2, cam); const s = V.filter(s => s.o && s.root.visible && Math.abs(V.indexOf(s) - u) < .75 || s === ships && s.o && u < .5); return ray.intersectObjects(s.map(q => q.root), true).find(q => { let o = q.object; if (o.isPoints || o.isSprite || o.material?.isShaderMaterial) return false; while (o) { if (!o.visible) return false; o = o.parent; } return true; })?.object; };
  const owner = o => { while (o.parent && o.parent !== scene) o = o.parent; return V.find(s => s.root === o); };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } if (drag && e.pointerId === drag.id) { drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); orbT = clamp(drag.o - (e.clientX - drag.x) / w * 2, -1, 1); dirty = 1; }
    if (e.pointerType === 'mouse' && !drag && e.timeStamp - hov > 100 && Math.abs(want() - u) < .03) { hov = e.timeStamp; const c = free(e) ? hitAt(e) ? 'pointer' : 'grab' : ''; if (c !== hand) { hand = c; root.style.setProperty('--sea-cursor', c || 'auto'); } }
  }, { passive:true });
  addEventListener('pointerdown', e => { moved = 0; if (free(e)) drag = { id:e.pointerId, x:e.clientX, y:e.clientY, o:orb, m:0 }; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (drag) { moved = drag.m; drag = null; } });
  addEventListener('click', e => { if (moved > 9 || !free(e)) return; const o = hitAt(e), s = o && owner(o); if (!s) return; if (!paused) s.o.tap(o); if (s === ships && o.userData.boat !== undefined) opt.onBoat?.(o.userData.boat); });

  // Racci, balony nad trasou a delfíni, kteří občas vyskočí tam, kde zrovna není ostrov.
  function* life(l) {
    begin(birds.env[l] = W.envFor(1, l), birds.mats); birds.tone = l; yield; const a = yield* ptaci(); yield; const b = yield* Q.balony([[-40, 22, -118, 1.7], [44, 27, -300, 1.9], [-46, 24, -500, 1.8], [42, 21, -700, 1.6], [-44, 28, -900, 2], [40, 23, END - 190, 1.7]]); yield; return [a, b, yield* delfini()];
  }
  const flock = f => { [birds.o, birds.air, birds.pod] = f; f.forEach(o => { o.g.visible = true; scene.add(o.g); }); dirty = 1; };
  // Delfíni skáčou asi po pěti až devíti sekundách, bez volné vody to za chvilku zkusí znovu.
  // Hledá volnou vodu, na kterou je vidět: ne za ostrovem, ne pod kartou a celou na obrazovce. Bližší místo má přednost.
  function* hunt() {
    let cx, cz, yaw0; const here = () => { eu.setFromQuaternion(cam.quaternion, 'YXZ'); yaw0 = eu.y; cx = cam.position.x; cz = cam.position.z; }, seen = (x, z) => { a3.set(x, 2, z).project(cam); return a3.z < 1 && Math.abs(a3.x) < .93 && a3.y > -.86 && a3.y < .74; }, free = () => !document.elementFromPoint((a3.x + 1) / 2 * innerWidth, (1 - a3.y) / 2 * h)?.closest('.sea-card,.sea-copy,.sea-panel,.sea-boat,.sea-tools,.player-grid');
    const open = (x, z) => V.every(s => { if (!s.at) return true; const r = s === hero ? 18 : s === ships ? 12 : (s.r || 7) + 2.5, dx = s.at[0] - cx, dz = s.at[2] - cz, px = x - cx, pz = z - cz, D = Math.hypot(px, pz), k = clamp((dx * px + dz * pz) / D, 0, D + 3); return Math.hypot(dx - px / D * k, dz - pz / D * k) > r; }), ok = (x, z) => seen(x, z) && open(x, z) && free(), dry = (x, z) => V.some(s => s.at && Math.hypot(x - s.at[0], z - s.at[2]) < (s === hero ? 16 : s.r || 9) + 2.5); let best = null; here();
    for (let i = 0; i < 70; i++) {
      if (i % 5 === 4) { yield; here(); } // pět míst na snímek stačí
      // náhodný bod obrazovky promítnutý na hladinu
      a3.set(Math.random() * 1.8 - .9, Math.random() * 1.5 - .84, .5).unproject(cam).sub(cam.position); if (a3.y > -.002) continue; a3.multiplyScalar((2 - cam.position.y) / a3.y); const d = Math.hypot(a3.x, a3.z), x = cx + a3.x, z = cz + a3.z; if (d < (tall ? 22 : 15) || d > 105 || best && best.d < d || !ok(x, z)) continue;
      const yaw = yaw0 + (Math.random() - .5) * .7, c = Math.cos(yaw) * 5, s = Math.sin(yaw) * 5; if (dry(x + c, z - s) || dry(x - c, z + s)) continue; const A = ok(x + c, z - s), B = ok(x - c, z + s); if (A && B || (A || B) && u > .5) best = { d, x, z, yaw, hops:A && B && !dry(x + c * 2, z - s * 2) && !dry(x - c * 2, z + s * 2) ? 2 : 1 }; // jeden konec skoku smí zmizet za ostrovem nebo za kartou, v úvodu ne, tam by plaval pod textem
    }
    if (!best || !ok(best.x, best.z)) return false; birds.pod.go(best.x, best.z, best.yaw, Math.random() > .5 ? 1 : -1, best.hops); return true;
  }
  const jump = () => { const it = hunt(); let r; do r = it.next(); while (!r.done); return r.value; };

  // Nejdřív se postaví to, co je vidět. Zbytek přibývá od nejbližšího.
  let working = false;
  async function rest() {
    if (working) return; working = true; built = false; while (intro && T < 2 && want() < .25 && !dead) await pause(120); if (dead) return;
    if (!birds.o) { work = 'zvířata'; const l = light > .5 ? 1 : 0, f = await slices(life(l), () => 4); if (!f) return; const parts = f.flatMap(o => o.g.children); f.forEach(o => { o.g.visible = false; scene.add(o.g); }); await slices(load(null, parts), () => 4); await compiled(); if (dead) return; await slices((function* () { for (const o of f) for (const c of [...o.g.children]) { preview(o.g, c); yield; } })(), () => 4); if (dead) return; flock(f); work = ''; }
    const next = () => { const y = want(); return V.filter(q => q.make && !q.o && !q.lost).sort((a, b) => Math.abs(V.indexOf(a) - y) - Math.abs(V.indexOf(b) - y))[0]; }; for (let s; (s = next());) { try { await raise(s); } catch (e) { console.warn('[3D] ostrov ' + s.id, e); s.lost = true; work = ''; if (s.root) s.root.visible = false; } // vadný ostrov se vynechá, let pokračuje
      if (dead) return; await pause(Math.abs(V.indexOf(s) - want()) < 2 ? 0 : 60); }
    built = true; working = false; full ||= performance.now(); gov.rest();
  }
  // Ukazatel výkonu: adresa s ?vykon, případně &kvalita=0 až 5 kvalitu zamkne.
  const meter = query.has('vykon') ? panel(() => { const x = R.getContext(), i = x.getExtension('WEBGL_debug_renderer_info'); return { lv:gov.lv, count:LQ.length, fixed:asked !== null, cap:gov.cap, size:`${cv.width} × ${cv.height}`, gpu:gpu.ms, done:V.filter(s => s.o).length, all:V.filter(s => s.make).length, live:born, full, card:String(x.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : x.RENDERER)) }; }) : null;
  const api = {
    get live() { return live; }, get dead() { return dead; },
    attach(el, o) { opt = o; if (dead) return; if (live) note = 'nová data'; ro.disconnect(); host = el; host.prepend(cv); find(); ships.o?.covers(o.albums); shown = ''; ro.observe(host); const m = document.querySelector('main'); if (m) ro.observe(m); layout(); cur = ''; if (live && V.some(s => s.make && !s.o && !s.lost)) rest(); wake(); },
    detach(el) { if (host === el) { ro.disconnect(); host = null; } },
    pause(v) { paused = v; dirty = 1; wake(); }, hold(v) { held = v; dirty = 1; wake(); },
    async start() {
      light = isLight(); const y = u = want();
      if (test !== null) { await Promise.all(V.map(fetchFor)); for (const s of V) if (!s.lost) build(s); const it = life(light); let r; do r = it.next(); while (!r.done); flock(r.value); built = true; hero.o.intro = 0; layout(); live = true; draw(.001); return; }
      into(() => { R.compile(scene, cam); const f = scene.fog; scene.fog = null; R.compile(deep, cam, scene); scene.fog = f; W.prepare(); }); post.prepare(into); layout(); // obloha, moře a efekty se překládají už během stavby, stíny bez mlhy
      for (const s of V.filter(s => s.make).sort((a, b) => Math.abs(V.indexOf(a) - y) - Math.abs(V.indexOf(b) - y)).slice(0, 2)) { await raise(s); if (dead) return; } layout(); await compiled(); if (dead) return;
      intro = !paused && u < .2; if (intro) hero.o.intro = 1;
      // Zkouška naprázdno: první úplné snímky bývají nejpomalejší, proto se nakreslí dřív, než je scéna vidět.
      const keep = paused; paused = false; preview(null); for (let i = 0; i < 4; i++) { draw(.001); await drawn(); if (dead) return; } T = 0; draw(.001); paused = keep; live = true; born = performance.now(); dirty = 1; wake(); rest();
    },
  };
  if (test !== null) { R.info.autoReset = false; window.__uvod = { birds, jump, S, R, cam, draw, api, get V() { return V; }, get u() { return u; }, step(k) { for (let i = 0; i < k; i++) { t += .04; T += .04; U.t.value = t; V.forEach((s, j) => s.o && Math.abs(j - want()) < 1.1 && s.o.tick(t, .04)); sparks.tick(.04); smoke.tick(.04); } }, set intro(v) { intro = v; hero.o.intro = +v; T = 0; }, hide(v) { V.forEach(s => { if (s.o) s.o.g.visible = !v; }); birds.o.g.visible = birds.air.g.visible = !v; if (v) { hero.o.foam.forEach(q => { q[2] = q[3] = -3; }); ships.o.foam.forEach(q => { q[2] = q[3] = -3; }); } } }; }
  return api;
}

let one = null;
export async function mount(host, opt) { // opt: { albums, labels, hero, onBoat, onStop, onLive, onFail, paused }
  if (!one) { one = create(why => one.fail?.(why)); one.pause(!!opt.paused); one.fail = opt.onFail; one.attach(host, opt); one.ready = one.start(); } else { one.fail = opt.onFail; one.attach(host, opt); }
  await one.ready; if (one.live) opt.onLive(); return one;
}
