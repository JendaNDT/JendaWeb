// 3D úvod hlavní stránky: moře, vynořující se nápis a lodě s obaly alb.
// Načítá se až po zobrazení stránky (viz Hero v nav-hero.jsx). Plátno žije mimo React,
// takže překreslení obsahu po načtení databáze scénu nespustí znovu.
import * as THREE from '/vendor/three-0.160.1.module.min.js';
const { clamp, lerp, smoothstep } = THREE.MathUtils, PI = Math.PI, TAU = PI * 2, C = h => new THREE.Color(h), V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), ease = k => k * k * (3 - 2 * k);
const calmQ = matchMedia('(prefers-reduced-motion: reduce)'), tallQ = matchMedia('(max-aspect-ratio:19/20)');

// ── Denní doba: večer pro tmavý režim, ráno pro světlý; druhá položka platí po odscrollování ──
const U = { t:{ value:0 }, amp:{ value:.28 } };
const wave = (x, z) => U.amp.value * (Math.sin(x * .22 + U.t.value * .9) + .6 * Math.sin(z * .31 - U.t.value * 1.1 + x * .1) + .4 * Math.sin((x + z) * .17 + U.t.value * .6));
const DAY = [
  { top:'#0a1f30', mid:'#6e3a50', hor:'#f06a22', deep:'#06303c', sun:'#ffb765', disc:'#ffc766', sunI:1, el:7, key:'#ffc48e', keyI:3.8, fill:'#ffe0c4', fillI:1.7 },
  { top:'#081626', mid:'#5c2c4c', hor:'#e8502a', deep:'#052632', sun:'#ff8f48', disc:'#ffab58', sunI:1, el:3.4, key:'#ffb488', keyI:3.6, fill:'#ffd8c8', fillI:1.6 },
  { top:'#2f7fc6', mid:'#92c6e8', hor:'#ffdba6', deep:'#0b6480', sun:'#ffe6b0', disc:'#fff4cc', sunI:.9, el:8.6, key:'#fff0d6', keyI:3.7, fill:'#f4ecff', fillI:2 },
  { top:'#2a78c2', mid:'#8cc4ea', hor:'#ffe6bc', deep:'#0d6e88', sun:'#fff0c8', disc:'#fff8dc', sunI:.95, el:12, key:'#fff4e0', keyI:3.8, fill:'#f0f0ff', fillI:2 },
].map(d => { for (const k of ['top', 'mid', 'hor', 'deep', 'sun', 'disc', 'key', 'fill']) d[k] = C(d[k]); return d; });
const P = { top:{ value:C('#000') }, mid:{ value:C('#000') }, hor:{ value:C('#000') }, deep:{ value:C('#000') }, sunC:{ value:C('#000') }, disc:{ value:C('#000') }, sunD:{ value:V(0, 1, 0) }, sunI:{ value:1 }, beat:{ value:0 }, nt:{ value:null }, wt:{ value:null }, env:{ value:0 } }, RIM = { value:C('#000') };
const key = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight(), fog = new THREE.Fog('#000', 90, 340), ca = C('#000'), cb = C('#000');
function setDay(light, s, low) {
  const mix = (out, k) => out.copy(ca.lerpColors(DAY[0][k], DAY[1][k], s)).lerp(cb.lerpColors(DAY[2][k], DAY[3][k], s), light), n = k => lerp(lerp(DAY[0][k], DAY[1][k], s), lerp(DAY[2][k], DAY[3][k], s), light);
  mix(P.top.value, 'top'); mix(P.mid.value, 'mid'); mix(P.hor.value, 'hor'); mix(P.deep.value, 'deep'); mix(P.sunC.value, 'sun'); mix(P.disc.value, 'disc'); mix(key.color, 'key'); mix(fill.color, 'fill');
  const el = n('el') * low * PI / 180; P.sunD.value.set(0, Math.sin(el), -Math.cos(el)); P.sunI.value = n('sunI'); key.intensity = n('keyI'); fill.intensity = n('fillI'); fog.color.copy(P.hor.value).lerp(P.mid.value, .3); RIM.value.copy(P.hor.value).multiplyScalar(.4);
}

// ── Textury spočítané při startu: šum pro mraky a pěnu, normály pro vlnky ──
function textures() {
  const N = 256, r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), lat = q => { const g = new Float32Array(q * q).map(() => r()); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, h = y - Y, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h), at = (i, j) => g[(j % q) * q + i % q]; return (at(X, Y) * (1 - a) + at(X + 1, Y) * a) * (1 - b) + (at(X, Y + 1) * (1 - a) + at(X + 1, Y + 1) * a) * b; }; };
  const o = [4, 8, 16, 32, 64].map(q => [q, lat(q)]), d = new Uint8Array(N * N * 4), w = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = (i, m) => o[i][1](x / N * o[i][0], y / N * o[i][0]) * m, p = (y * N + x) * 4; d[p] = 255 * (v(0, .5) + v(1, .26) + v(2, .14) + v(3, .1)); d[p + 1] = 255 * (v(2, .5) + v(3, .3) + v(4, .2)); d[p + 3] = 255; }
  const W = Array.from({ length:40 }, () => { const k = 2 + Math.pow(r(), 1.7) * 25, a = r() * TAU, i = Math.round(Math.cos(a) * k), j = Math.round(Math.sin(a) * k), l = Math.hypot(i, j) || 1; return [i, j, 1.06 / Math.pow(l, .95), r() * TAU]; });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let gx = 0, gy = 0, h = 0; for (const [i, j, a, f] of W) { const q = (i * x + j * y) / N * TAU + f, s = Math.cos(q) * a; gx += s * i; gy += s * j; h += Math.sin(q) * a; } const p = (y * N + x) * 4; w[p] = 127.5 + gx * 9; w[p + 1] = 127.5 + gy * 9; w[p + 2] = 127.5 + h * 38; w[p + 3] = 255; }
  return [d, w].map(q => { const x = new THREE.DataTexture(q, N, N); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.generateMipmaps = true; x.anisotropy = 8; x.needsUpdate = true; return x; });
}

// ── Obloha a moře ──
const SKY = `uniform vec3 top,mid,hor,sunC,sunD,deep;uniform float sunI,beat,t;uniform sampler2D nt;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 k=mix(hor,mid,smoothstep(0.,.21,h));k=mix(k,top,smoothstep(.1,.6,h));float s=max(dot(d,sunD),0.);return k+sunC*sunI*(.16*pow(s,6.)+(.3+beat*.5)*pow(s,70.));}`;
function makeWorld(R) {
  [P.nt.value, P.wt.value] = textures();
  const dm = new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, uniforms:{ ...P, t:U.t }, vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform float env;uniform vec3 disc;${SKY}
float cl(vec2 q){return texture2D(nt,q*.11+t*.0011).r*.55+texture2D(nt,q*.27-t*.0017).r*.3+texture2D(nt,q*.8+t*.002).g*.15;}
void main(){vec3 v=normalize(d);float below=smoothstep(0.,-.12,v.y);v.y=abs(v.y);vec3 k=sky(v);vec2 q=v.xz/(v.y+.13)*vec2(.62,1.25);float n=cl(q),mask=smoothstep(.015,.09,v.y)*smoothstep(.95,.3,v.y);
float de=smoothstep(.47,.72,n)*mask,lit=clamp((n-cl(q+normalize(sunD.xz+1e-4)*.16))*5.+.5,0.,1.),to=pow(max(dot(v,sunD),0.),4.);vec3 cc=mix(mix(top,mid,.55),hor*1.15+sunC*sunI*.35,lit*.75+to*.25)+sunC*sunI*to*.5*(1.-de);
k+=mix(disc,vec3(1.,.8,.45),.35)*3.4*smoothstep(.99735,.9977,dot(v,sunD))*smoothstep(-.001,.001,d.y);k=mix(k,cc,de*.78);k=mix(k,mix(deep,k,.3),below*env);gl_FragColor=vec4(k,1.);}` });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 32), dm); dome.renderOrder = -2; dome.frustumCulled = false;
  const S = 128, ring = 78, pos = [], idx = []; for (let i = 0; i <= ring; i++) { const r = 2.2 * (Math.pow(1.076, i) - 1); for (let j = 0; j < S; j++) { const a = j / S * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let i = 0; i < ring; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const boxes = Array.from({ length:7 }, () => new THREE.Vector4(0, 9999, 1, 1)), refM = new THREE.Matrix4(), su = { ...P, t:U.t, amp:U.amp, boxes:{ value:boxes }, refl:{ value:null }, refOn:{ value:0 }, refM:{ value:refM } };
  const sea = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side:THREE.DoubleSide, uniforms:su, vertexShader:`uniform float t,amp;varying vec3 w;varying vec3 g;
void main(){vec4 p=modelMatrix*vec4(position,1.);float a=p.x*.22+t*.9,b=p.z*.31-t*1.1+p.x*.1,e=(p.x+p.z)*.17+t*.6,h=sin(a)+.6*sin(b)+.4*sin(e);p.y+=amp*h;g=vec3(amp*vec2(.22*cos(a)+.06*cos(b)+.068*cos(e),.186*cos(b)+.068*cos(e)),h);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform vec4 boxes[7];uniform float amp,refOn;uniform sampler2D wt,refl;uniform mat4 refM;varying vec3 w;varying vec3 g;${SKY}
vec3 W(vec2 p){return texture2D(wt,p).xyz*2.-1.;}
void main(){vec3 e=cameraPosition-w;float d=length(e);vec3 V=e/d;vec2 p=w.xz;vec3 a=W(p*vec2(.014,.031)+t*vec2(.006,.009)),b=W(p*vec2(.043,.076)+t*vec2(-.013,.011)),f=W(p*.163+t*vec2(.026,-.021)),q4=W(p*.41-t*vec2(.04,.05));
float nr=1./(1.+d*.02);vec2 n=a.xy*.42+b.xy*.46+f.xy*.46*(.35+nr)+q4.xy*.34*nr;float k=.34*(.8+amp)/(1.+d*.0045);vec3 N=normalize(vec3(-g.x-n.x*k,1.,-g.y-n.y*k)),Q=reflect(-V,N);Q.y=abs(Q.y)+.004;Q=normalize(Q);
float F=.03+.97*pow(1.-max(dot(N,V),0.),4.6);vec3 ref=sky(Q);
if(refOn>.5){vec4 rc=refM*vec4(w.x,0.,w.z,1.);vec2 uv=rc.xy/rc.w,o=vec2(N.x*.075,N.z*.13)/(1.+d*.006);vec4 r=vec4(0.);for(int i=0;i<4;i++){float fi=float(i)-1.5;r+=texture2D(refl,clamp(uv+o*(1.+fi*.22)+vec2(0.,fi*.0045),.002,.998));}r*=.25;ref=ref*(1.-r.a)+r.rgb;}
float crest=clamp(g.z*.28+a.z*.3+.35,0.,1.);vec3 body=mix(deep*.55,deep*1.5+vec3(0.,.035,.04),crest);body+=sunC*sunI*.09*crest*pow(max(dot(-V,sunD),0.),3.);
float fo=0.,lace=texture2D(nt,p*.19+n*.05+t*.004).g*.6+texture2D(nt,p*.55-n*.03-t*.006).g*.4;
for(int i=0;i<7;i++){vec2 c=abs(p-boxes[i].xy)-boxes[i].zw;float x=length(max(c,0.))+min(max(c.x,c.y),0.);if(x<2.4)fo=max(fo,smoothstep(1.,.0,abs(x-.1))*1.05+.5*smoothstep(2.4,.3,x)*pow(.5+.5*sin(x*3.4-t*1.6),3.));}
fo=smoothstep(.5,1.05,fo*(.1+lace*1.65));fo=max(fo,smoothstep(.74,.92,lace*.7+crest*.42)*.32*nr*step(.33,amp+beat));vec3 col=mix(body,ref,clamp(F,0.,1.));
float s=max(dot(Q,sunD),0.),fr=smoothstep(8.,190.,d);col+=sunC*sunI*(pow(s,mix(1500.,150.,fr))*mix(26.,3.6,fr)+.22*pow(s,26.));col=mix(col,mix(hor*.9,vec3(1.),.5)*(.55+.45*max(top.b,hor.r)),fo*.86);
col=mix(col,sky(normalize(vec3(-V.x,.012,-V.z))),smoothstep(90.,340.,d));gl_FragColor=vec4(col,1.);}` })); sea.frustumCulled = false;
  // Odrazy: scéna se nakreslí zrcadlově do menšího obrázku a voda si z něj bere barvu.
  const vc = new THREE.PerspectiveCamera(), bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), look = V(0, 0, 0), up = V(0, 0, 0), pl = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(), black = C('#000'); let rt = null;
  const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(), cube = new THREE.WebGLCubeRenderTarget(128, { type:THREE.HalfFloatType, generateMipmaps:false }), cc = new THREE.CubeCamera(.1, 100, cube); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), dm));
  return { dome, sea, boxes,
    envFor(light) { setDay(light, 0, 1); P.env.value = 1; cc.update(R, es); P.env.value = 0; return pm.fromCubemap(cube.texture).texture; },
    resize(w, h) { rt?.dispose(); rt = w ? new THREE.WebGLRenderTarget(w, h, { type:THREE.HalfFloatType }) : null; su.refl.value = rt?.texture || null; su.refOn.value = rt ? 1 : 0; },
    reflect(scene, cam) {
      if (!rt) return; vc.position.set(cam.position.x, -cam.position.y, cam.position.z); look.set(0, 0, -1).applyQuaternion(cam.quaternion).add(cam.position); look.y *= -1; up.copy(UP).applyQuaternion(cam.quaternion); vc.up.set(up.x, -up.y, up.z); vc.lookAt(look); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert(); vc.projectionMatrix.copy(cam.projectionMatrix); refM.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
      pl.normal.copy(UP); pl.constant = .04; pl.applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const m = vc.projectionMatrix.elements; qv.set((Math.sign(cp.x) + m[8]) / m[0], (Math.sign(cp.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); cp.multiplyScalar(2 / cp.dot(qv)); m[2] = cp.x; m[6] = cp.y; m[10] = cp.z + 1; m[14] = cp.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
      sea.visible = dome.visible = false; R.setRenderTarget(rt); R.setClearColor(black, 0); R.clear(); R.render(scene, vc); R.setRenderTarget(null); sea.visible = dome.visible = true;
    } };
}

// ── Záře a závěrečné ladění barev ──
function makePost(R) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(tri), sc = new THREE.Scene(); q.frustumCulled = false; sc.add(q);
  const mk = (f, u, o = {}) => new THREE.ShaderMaterial({ uniforms:{ s:{ value:null }, px:{ value:new THREE.Vector2() }, ...u }, depthTest:false, depthWrite:false, vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader:'uniform sampler2D s;uniform vec2 px;varying vec2 v;' + f, ...o });
  const dn = pre => mk(`vec3 lim(vec3 c){${pre}}void main(){vec3 c=lim(texture2D(s,v).rgb)*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=lim(texture2D(s,v+o*px).rgb);}gl_FragColor=vec4(c/8.,1.);}`), down0 = dn('c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(1.15,2.8,l);'), down = dn('return c;');
  const up = mk('void main(){vec3 c=texture2D(s,v+vec2(-2.,0.)*px).rgb+texture2D(s,v+vec2(2.,0.)*px).rgb+texture2D(s,v+vec2(0.,2.)*px).rgb+texture2D(s,v+vec2(0.,-2.)*px).rgb;c+=2.*(texture2D(s,v+vec2(-1.,1.)*px).rgb+texture2D(s,v+vec2(1.,1.)*px).rgb+texture2D(s,v+vec2(1.,-1.)*px).rgb+texture2D(s,v+vec2(-1.,-1.)*px).rgb);gl_FragColor=vec4(c/12.,1.);}', {}, { blending:THREE.AdditiveBlending, transparent:true });
  const fin = mk(`uniform sampler2D b;uniform float k,t,asp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}vec3 tone(vec3 c){float p=max(c.r,max(c.g,c.b));if(p<.74)return c;float d=.26,n=1.-d*d/(p+d-.74);c*=n/p;return mix(c,vec3(n),1.-1./(.12*(p-n)+1.));}
void main(){vec3 c=texture2D(s,v).rgb+texture2D(b,v).rgb*k;vec2 q=(v-.5)*vec2(min(asp,1.3),1.1);c*=1.-.3*smoothstep(.32,.95,length(q));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.04);c=max(c-.006,0.);c=pow(c,vec3(1.07))*1.05;c=tone(c);
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(v*917.+t)-.5)*.014,1.);}`, { b:{ value:null }, k:{ value:0 }, t:{ value:0 }, asp:{ value:1 } });
  let main, mips = []; const run = (m, src, dst) => { q.material = m; m.uniforms.s.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); R.setRenderTarget(dst); R.render(sc, cam); };
  return {
    resize(w, h, ms, bl) { main?.dispose(); mips.forEach(m => m.dispose()); main = new THREE.WebGLRenderTarget(w, h, { type:THREE.HalfFloatType, samples:ms }); mips = []; let a = w, b = h; for (let i = 0, n = Math.max(5, Math.round(Math.log2(Math.min(w, h * 1.6)) - 3.4)); i < (bl ? n : 0); i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); mips.push(new THREE.WebGLRenderTarget(a, b, { type:THREE.HalfFloatType, depthBuffer:false })); } fin.uniforms.asp.value = w / h; },
    render(scene, camera, t) { R.setRenderTarget(main); R.clear(); R.render(scene, camera); R.autoClear = false; if (mips.length) { run(down0, main, mips[0]); for (let i = 1; i < mips.length; i++) run(down, mips[i - 1], mips[i]); for (let i = mips.length - 1; i > 0; i--) run(up, mips[i], mips[i - 1]); } fin.uniforms.b.value = mips[0]?.texture || null; fin.uniforms.k.value = mips.length ? .69 / mips.length : 0; fin.uniforms.t.value = t % 10; run(fin, main, null); R.autoClear = true; } };
}

// ── Kapky a pěna ──
function makeDrops(n = 220) {
  const g = new THREE.BufferGeometry(), A = new Float32Array(n * 3), O = new Float32Array(n), Z = new Float32Array(n), L = Array.from({ length:n }, () => ({ k:1 })); let at = 0, live = 0;
  g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setAttribute('op', new THREE.BufferAttribute(O, 1)); g.setAttribute('siz', new THREE.BufferAttribute(Z, 1));
  const m = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ h:{ value:800 } }, vertexShader:'attribute float op,siz;varying float k;uniform float h;void main(){k=op;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(siz*h/-p.z,h*.4);}', fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(1.,.92,.85,k*smoothstep(1.,.25,d));}' }), o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4;
  const emit = (x, y, z, vx, vy, vz, size, len, grav, a) => { Object.assign(L[at], { x, y, z, vx, vy, vz, size, len, grav, a, k:0 }); at = (at + 1) % n; live = 1; };
  return { o, m, emit, splash(x, z, p) { for (let i = 0; i < 26 * p; i++) { const a = Math.random() * TAU, s = (1.4 + Math.random() * 3.4) * p; emit(x + Math.cos(a) * .9, .1, z + Math.sin(a) * .6, Math.cos(a) * s, 3 + Math.random() * 6 * p, Math.sin(a) * s, .16 + Math.random() * .3, .7 + Math.random() * .6, 13, .75); } },
    tick(dt) { if (!live) return; live = 0; for (let i = 0; i < n; i++) { const q = L[i]; if (q.k >= 1) { Z[i] = 0; continue; } live = 1; q.k += dt / q.len; q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; A[i * 3] = q.x; A[i * 3 + 1] = q.y; A[i * 3 + 2] = q.z; O[i] = q.a * Math.max(0, 1 - q.k) * Math.min(1, q.k * 12); Z[i] = q.size * (1 + q.k * .6); } for (const k of ['position', 'op', 'siz']) g.attributes[k].needsUpdate = true; } };
}

// ── Materiály a stavebnice tvarů ──
const mats = [];
function mat(o = {}, { rim = 1, self = 0 } = {}) {
  const { phys, env = 1, ...r } = o, m = new THREE[phys ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial']({ roughness:.85, ...r }); m.envMapIntensity = env * .9; mats.push(m); m.customProgramCacheKey = () => `u${rim}|${self}`;
  m.onBeforeCompile = s => { s.uniforms.uRim = RIM; s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight+=uRim*(.2+diffuseColor.rgb)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*${rim.toFixed(2)}+diffuseColor.rgb*${self.toFixed(2)};\n#include <opaque_fragment>`); };
  return m;
}
const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const sph = (r, q = 24) => new THREE.SphereGeometry(r, q, Math.round(q * .7)), cyl = (a, b, h, q = 14) => new THREE.CylinderGeometry(a, b, h, q), tube = (pts, r, seg = 40, q = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .5), seg, r, q);
function rbox(w, h, d, r) {
  const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], map = (v, q) => { const a = Math.abs(v), s = Math.sign(v); return a > .45 ? s * H[q] : a > .25 ? s * (H[q] - r * .3) : s * (H[q] - r); }, a = V(0, 0, 0), b = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { a.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2)); b.set(clamp(a.x, r - H[0], H[0] - r), clamp(a.y, r - H[1], H[1] - r), clamp(a.z, r - H[2], H[2] - r)); a.sub(b); if (a.lengthSq() < 1e-9) a.set(n.getX(i), n.getY(i), n.getZ(i)); a.normalize(); n.setXYZ(i, a.x, a.y, a.z); p.setXYZ(i, b.x + a.x * r, b.y + a.y * r, b.z + a.z * r); } return g;
}
class Kit { // slepí víc tvarů do jednoho objektu, ať se kreslí najednou
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, color, x = 0, y = 0, z = 0, { rx = 0, rz = 0, sz = 1, to, paint } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, A = C(color), B = to && C(to), k = C('#000'), M = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), V(1, 1, sz)), N = new THREE.Matrix3().getNormalMatrix(M), a = V(0, 0, 0); let lo = 0, hi = 1; if (B) { g.computeBoundingBox(); lo = g.boundingBox.min.y; hi = g.boundingBox.max.y; }
    for (let i = 0; i < p.count; i++) { k.copy(A); if (B) k.lerp(B, (p.getY(i) - lo) / (hi - lo || 1)); paint?.(k, p.getZ(i)); a.fromBufferAttribute(p, i).applyMatrix4(M); this.p.push(a.x, a.y, a.z); a.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); this.n.push(a.x, a.y, a.z); this.c.push(k.r, k.g, k.b); } return this;
  }
  mesh(m, cast) { const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); return mesh(g, m, 0, 0, 0, cast); }
}
const glowTex = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.2, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };

// ── Nápis (obrysy písma Syne ExtraBold, licence OFL) ──
const GLYPHS = {"J":{"w":1.004,"d":[["M",0.684,0.329],["L",0.684,0.64],["L",0.934,0.64],["L",0.934,0.299],["Q",0.934,0.242,0.9085,0.1875],["Q",0.883,0.133,0.8285,0.088],["Q",0.774,0.043,0.6885,0.0165],["Q",0.603,-0.01,0.484,-0.01],["Q",0.401,-0.01,0.3205,0.0055],["Q",0.24,0.021,0.175,0.056],["Q",0.11,0.091,0.071,0.1495],["Q",0.032,0.208,0.031,0.294],["L",0.271,0.294],["Q",0.285,0.232,0.3355,0.206],["Q",0.386,0.18,0.484,0.18],["Q",0.567,0.18,0.61,0.199],["Q",0.653,0.218,0.6685,0.252],["Q",0.684,0.286,0.684,0.329],["Z"]]},"e":{"w":0.994,"d":[["M",0.721,0.176],["L",0.957,0.176],["Q",0.948,0.118,0.8995,0.075],["Q",0.851,0.032,0.7585,0.0085],["Q",0.666,-0.015,0.523,-0.015],["Q",0.372,-0.015,0.2625,0.009],["Q",0.153,0.033,0.094,0.09],["Q",0.035,0.147,0.035,0.244],["Q",0.035,0.34,0.0925,0.3975],["Q",0.15,0.455,0.259,0.48],["Q",0.368,0.505,0.523,0.505],["Q",0.675,0.505,0.772,0.478],["Q",0.869,0.451,0.915,0.3905],["Q",0.961,0.33,0.959,0.227],["L",0.279,0.227],["Q",0.284,0.201,0.3075,0.179],["Q",0.331,0.157,0.3805,0.1435],["Q",0.43,0.13,0.513,0.13],["Q",0.599,0.13,0.6545,0.142],["Q",0.71,0.154,0.721,0.176],["Z"],["M",0.513,0.36],["Q",0.407,0.36,0.3515,0.337],["Q",0.296,0.314,0.286,0.291],["L",0.726,0.291],["Q",0.719,0.317,0.67,0.3385],["Q",0.621,0.36,0.513,0.36],["Z"]]},"n":{"w":0.998,"d":[["M",0.045,0.49],["L",0.285,0.49],["L",0.285,0.0],["L",0.045,0.0],["Z"],["M",0.645,0.505],["Q",0.704,0.505,0.759,0.4925],["Q",0.814,0.48,0.8575,0.45],["Q",0.901,0.42,0.927,0.368],["Q",0.953,0.316,0.953,0.237],["L",0.953,0.0],["L",0.713,0.0],["L",0.713,0.207],["Q",0.713,0.282,0.674,0.3135],["Q",0.635,0.345,0.533,0.345],["Q",0.479,0.345,0.4285,0.333],["Q",0.378,0.321,0.338,0.3045],["Q",0.298,0.288,0.275,0.272],["L",0.273,0.31],["Q",0.277,0.328,0.3005,0.3605],["Q",0.324,0.393,0.369,0.426],["Q",0.414,0.459,0.4825,0.482],["Q",0.551,0.505,0.645,0.505],["Z"]]},"d":{"w":1.098,"d":[["M",0.408,-0.014],["Q",0.3,-0.014,0.216,0.0165],["Q",0.132,0.047,0.0835,0.105],["Q",0.035,0.163,0.035,0.245],["Q",0.035,0.331,0.0835,0.389],["Q",0.132,0.447,0.216,0.476],["Q",0.3,0.505,0.408,0.505],["Q",0.498,0.505,0.57,0.4865],["Q",0.642,0.468,0.693,0.4335],["Q",0.744,0.399,0.771,0.351],["Q",0.798,0.303,0.798,0.245],["Q",0.798,0.187,0.771,0.1395],["Q",0.744,0.092,0.693,0.0575],["Q",0.642,0.023,0.57,0.0045],["Q",0.498,-0.014,0.408,-0.014],["Z"],["M",0.498,0.138],["Q",0.574,0.138,0.6375,0.1475],["Q",0.701,0.157,0.7395,0.18],["Q",0.778,0.203,0.778,0.245],["Q",0.778,0.288,0.7395,0.311],["Q",0.701,0.334,0.6375,0.343],["Q",0.574,0.352,0.498,0.352],["Q",0.396,0.352,0.34,0.3255],["Q",0.284,0.299,0.284,0.245],["Q",0.284,0.21,0.309,0.186],["Q",0.334,0.162,0.382,0.15],["Q",0.43,0.138,0.498,0.138],["Z"],["M",0.778,0.69],["L",1.018,0.69],["L",1.018,0.0],["L",0.792,0.0],["Q",0.788,0.023,0.783,0.0745],["Q",0.778,0.126,0.778,0.19],["Z"]]},"a":{"w":1.063,"d":[["M",0.408,-0.014],["Q",0.3,-0.014,0.216,0.0165],["Q",0.132,0.047,0.0835,0.105],["Q",0.035,0.163,0.035,0.245],["Q",0.035,0.331,0.0835,0.389],["Q",0.132,0.447,0.216,0.476],["Q",0.3,0.505,0.408,0.505],["Q",0.528,0.505,0.6155,0.4725],["Q",0.703,0.44,0.7505,0.3815],["Q",0.798,0.323,0.798,0.245],["Q",0.798,0.187,0.771,0.1395],["Q",0.744,0.092,0.693,0.0575],["Q",0.642,0.023,0.57,0.0045],["Q",0.498,-0.014,0.408,-0.014],["Z"],["M",0.498,0.138],["Q",0.574,0.138,0.6375,0.1475],["Q",0.701,0.157,0.7395,0.18],["Q",0.778,0.203,0.778,0.245],["Q",0.778,0.288,0.7395,0.311],["Q",0.701,0.334,0.6375,0.343],["Q",0.574,0.352,0.498,0.352],["Q",0.396,0.352,0.34,0.3255],["Q",0.284,0.299,0.284,0.245],["Q",0.284,0.21,0.309,0.186],["Q",0.334,0.162,0.382,0.15],["Q",0.43,0.138,0.498,0.138],["Z"],["M",0.778,0.49],["L",1.018,0.49],["L",1.018,0.0],["L",0.792,0.0],["Q",0.792,0.0,0.7885,0.023],["Q",0.785,0.046,0.7815,0.089],["Q",0.778,0.132,0.778,0.19],["Z"]]}};
function makeName(drops, foam) {
  const g = new THREE.Group(), K = 5.4, L = [], m = mat({ phys:1, vertexColors:true, roughness:.34, clearcoat:1, clearcoatRoughness:.12, emissive:'#ff3a00', emissiveIntensity:.05 }, { rim:.7, self:.5 }); let x = -Object.values(GLYPHS).reduce((s, q) => s + q.w, 0) / 2;
  for (const ch of 'Jenda') {
    const path = new THREE.ShapePath(); for (const [o, ...a] of GLYPHS[ch].d) o === 'M' ? path.moveTo(...a) : o === 'L' ? path.lineTo(...a) : o === 'Q' ? path.quadraticCurveTo(...a) : 0;
    const geo = new THREE.ExtrudeGeometry(path.toShapes(false), { depth:.3, bevelEnabled:true, bevelThickness:.035, bevelSize:.02, bevelSegments:6, curveSegments:18 }), p = geo.attributes.position, col = [], a = C('#e02a00'), b = C('#ff8a1c'), e = C('#fff6dc'), k = C('#000');
    for (let i = 0; i < p.count; i++) { const y = clamp((p.getY(i) + .03) / .72, 0, 1); y < .3 ? k.lerpColors(a, b, y / .3) : k.lerpColors(b, e, smoothstep(y, .3, .74)); if (p.getY(i) < .045) k.multiplyScalar(.55); col.push(k.r, k.g, k.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.translate(-GLYPHS[ch].w / 2, 0, -.15); geo.scale(K, K, K); const o = mesh(geo, m); x += GLYPHS[ch].w / 2; o.position.x = x * K; foam[L.length].set(x * K, 9999, GLYPHS[ch].w * K * .45, .9); x += GLYPHS[ch].w / 2; o.userData.i = L.length; o.position.y = -20; g.add(o); L.push({ o, v:0, y:0, spin:0, up:0, wet:0 });
  }
  return { g, tick(t, dt, T, intro) { L.forEach((q, i) => {
    const go = intro ? T - .35 - i * .17 : 9; if (go < 0) return; if (!q.up) { q.up = 1; if (intro) { q.y = -5; q.v = 11.5; drops.splash(q.o.position.x, .4, 1.25); } foam[i].y = 0; }
    q.v += (-q.y * 24 - q.v * 2.6) * dt; q.y += q.v * dt; q.spin *= Math.exp(-dt * 1.5); if (q.wet && q.y < 0) { q.wet = 0; drops.splash(q.o.position.x, .5, 1); } if (q.y > 1.2) q.wet = 1;
    q.o.position.y = wave(q.o.position.x, 0) * .6 + .1 + q.y; q.o.rotation.set(Math.sin(t * .8 + i) * .025, Math.sin(t * .5 + i) * .06 + q.spin, Math.sin(t * .7 + i * 1.7) * .028); }); },
    tap(o) { const i = o.userData.i ?? 2; L.forEach((q, j) => setTimeout(() => { q.v += 9 / (1 + Math.abs(i - j)); if (i === j) q.spin = TAU; }, Math.abs(i - j) * 90)); } };
}

// ── Lodě s obaly alb ──
function makeBoat(i, glowT) {
  const g = new THREE.Group(), L = 4.1, B = 1.45, col = ['#b4431f', '#23705c'][i], wood = '#6d4427', nT = 40, nA = 18, pos = [], c = [], idx = [], k = C('#000'), A = C(col), W = C('#f3e2c0'), D = C('#3a2118'), bw = t => B * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, t), 2.3)), .72) * (t < 0 ? 1 - .34 * t * t : 1), top = t => .85 + .62 * t * t + .28 * t, bot = t => -.95 + 1.05 * Math.pow(Math.abs(t), 3.2);
  for (let i = 0; i <= nT; i++) { const t = -1 + i / nT * 2; for (let j = 0; j <= nA; j++) { const a = j / nA * PI, s = Math.pow(Math.sin(a), .75), y = lerp(top(t), bot(t), s), h = (y - bot(t)) / (top(t) - bot(t)); pos.push(t * L + (t > 0 ? .5 * h * t * t : 0), y, Math.cos(a) * bw(t) * (1 - .18 * s)); k.copy(A).multiplyScalar(.72 + .4 * h); if (h > .82) k.copy(W); else if (Math.floor(h * 11) % 2) k.multiplyScalar(.88); if (h < .3) k.lerp(D, .55); c.push(k.r, k.g, k.b); } }
  for (let i = 0; i < nT; i++) for (let j = 0; j < nA; j++) { const a = i * (nA + 1) + j, q = a + nA + 1; idx.push(a, a + 1, q, a + 1, q + 1, q); } const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const d = [], di = []; for (let i = 0; i <= nT; i++) { const t = -1 + i / nT * 2; for (const s of [1, -1]) d.push(t * L * .985, top(t) - .3, s * bw(t) * .94); if (i) { const q = i * 2; di.push(q - 2, q, q - 1, q - 1, q, q + 1); } } const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(d, 3)); dg.setIndex(di); dg.computeVertexNormals();
  const K = new Kit().add(dg, '#b98552', 0, 0, 0, { paint:(q, z) => q.multiplyScalar(.85 + .3 * (Math.abs(Math.round(z * 5)) % 2)) }); for (const s of [-1, 1]) K.add(tube(Array.from({ length:16 }, (_, i) => { const t = -1 + i / 15 * 1.96; return [t * L + (t > 0 ? .5 * t * t : 0), top(t) + .05, s * bw(t)]; }), .08, 60), wood);
  K.add(new THREE.LatheGeometry([[.2, 0], [.17, 3], [.12, 9.4], [.02, 9.5]].map(p => new THREE.Vector2(...p)), 14), wood, .15, .4, 0, { to:'#a06a3e' }).add(cyl(.09, .09, 7.4), wood, .15, 8.7, .42, { rz:PI / 2 }).add(cyl(.1, .1, 7.4), wood, .15, 1.95, .42, { rz:PI / 2 }).add(sph(.16, 12), '#f0c060', .15, 9.95, 0).add(tube([[3.6, 1.6, 0], [4.7, 2.15, 0], [5.7, 2.6, 0]], .08, 12), wood)
    .add(rbox(1.2, .8, 1.3, .12), col, -2.8, 1.2, 0, { to:'#f3e2c0' }).add(rbox(1.4, .12, 1.5, .05), '#f3e2c0', -2.8, 1.66, 0).add(new THREE.TorusGeometry(.3, .1, 10, 20), '#f97316', -1.2, .95, 1.42).add(rbox(.7, .5, .6, .06), '#8a5a34', 1.9, .95, .1).add(cyl(.035, .035, 1.1, 6), wood, -3.6, 1.9, 0);
  for (const [a, b] of [[[.15, 9.6, 0], [5.6, 2.6, 0]], [[.15, 9.6, 0], [-3.9, 1.6, 0]], [[.15, 8.7, .1], [-1, 1, 1.35]], [[.15, 8.7, .1], [-1, 1, -1.35]], [[.15, 8.7, .1], [1.3, 1, 1.3]]]) K.add(tube([a, b], .022, 4, 5), '#d8c8a8');
  const sm = mat({ color:'#9a9a9a', emissive:'#ffffff', emissiveIntensity:.8, roughness:1, env:.25, side:THREE.DoubleSide }, { rim:.05 }), sg = new THREE.PlaneGeometry(6.5, 6.5, 26, 26), sail = mesh(sg, sm, .15, 5.33, .45), hem = mesh(new THREE.PlaneGeometry(6.85, 6.85, 26, 26), mat({ color:['#f3dfbd', '#dfe8d8'][i], roughness:.9, side:THREE.DoubleSide }), .15, 5.33, .41), fg = new THREE.PlaneGeometry(1.5, .62, 10, 2), flag = mesh(fg, mat({ color:'#f97316', side:THREE.DoubleSide, roughness:.7 }), .95, 9.6, 0), copy = q => q.attributes.position.array.slice(), b0 = copy(sg), b1 = copy(hem.geometry), b2 = copy(fg);
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowT, color:C('#ffae50').multiplyScalar(1.5), blending:THREE.CustomBlending, blendSrc:THREE.SrcAlphaFactor, blendDst:THREE.OneFactor, blendSrcAlpha:THREE.ZeroFactor, blendDstAlpha:THREE.OneFactor, depthWrite:false, transparent:true, fog:false })); lamp.position.set(-3.6, 2.4, 0); lamp.scale.setScalar(2.6); lamp.renderOrder = 3;
  g.add(mesh(hg, mat({ vertexColors:true, roughness:.42, side:THREE.DoubleSide }, { rim:1.3 })), K.mesh(mat({ vertexColors:true, roughness:.5 })), sail, hem, flag, lamp, mesh(sph(.17, 12), new THREE.MeshBasicMaterial({ color:C('#ffcf80').multiplyScalar(4) }), -3.6, 2.4, 0, false)); g.rotation.order = 'YXZ'; g.traverse(o => { o.userData.boat = i; });
  const cloth = (q, b, t) => { const a = q.attributes.position; for (let j = 0; j < a.count; j++) { const x = b[j * 3] / 3.3, y = b[j * 3 + 1] / 3.3, e = (1 - x * x) * (1 - y * y * .85); a.setZ(j, e * (.95 + .12 * Math.sin(t * 1.4 + i * 2)) + e * .05 * Math.sin(x * 5 - t * 3 + y * 3 + i)); } a.needsUpdate = true; q.computeVertexNormals(); };
  return { g, sm, kick:0, x:0, tick(t) { cloth(sg, b0, t); cloth(hem.geometry, b1, t); const a = fg.attributes.position; for (let j = 0; j < a.count; j++) { const u = (b2[j * 3] + .75) / 1.5; a.setZ(j, Math.sin(u * 6 - t * 7 + i) * .16 * u); a.setY(j, b2[j * 3 + 1] * (1 - u * .55)); } a.needsUpdate = true; } };
}
function makeBirds() {
  const g = new THREE.Group(), w = s => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .16, s * .62, .12, .04, 0, 0, -.16, s * .62, .12, .04, s * 1.25, .02, -.16, 0, 0, -.16], 3)); o.computeVertexNormals(); return o; }, m = mat({ color:'#fdf6ee', side:THREE.DoubleSide, roughness:.8 }), bm = mat({ vertexColors:true, roughness:.5 }), wl = w(-1), wr = w(1), body = new Kit().add(sph(.13, 10), '#ffffff', 0, 0, 0, { sz:2.4 }).add(new THREE.ConeGeometry(.05, .2, 6), '#ffa030', 0, 0, .4, { rx:PI / 2 }).mesh(bm, false);
  const B = Array.from({ length:7 }, (_, i) => { const o = new THREE.Group(), l = mesh(wl, m, 0, 0, 0, false), r = mesh(wr, m, 0, 0, 0, false); o.add(body.clone(), l, r); g.add(o); return { o, l, r, a:i * .9, R:9 + (i * 37 % 7) * 1.6, h:8 + i % 3 * 1.8, s:.16 + (i % 4) * .03 }; });
  return { g, tick(t) { B.forEach((b, i) => { const a = b.a + t * b.s, f = Math.sin(t * 6 + i * 2) * (.35 + .35 * Math.sin(t * .5 + i)); b.o.position.set(Math.cos(a) * b.R, b.h + Math.sin(t * .7 + i) * .8, Math.sin(a) * b.R * .7); b.o.rotation.set(0, -a, -.3); b.l.rotation.z = -f; b.r.rotation.z = f; }); } };
}

// ── Provoz: kvalita podle výkonu, kamera, ovládání ──
// mp = nejvíc milionů bodů: 8,3 je plné 4K, 3,7 je 2K, 2,1 je Full HD.
const LV = [{ dpr:2, mp:8.4, refl:.5, sh:2048, ms:4, bloom:1 }, { dpr:1.5, mp:5.2, refl:.5, sh:2048, ms:4, bloom:1 }, { dpr:1.25, mp:3.7, refl:.4, sh:1024, ms:2, bloom:1 }, { dpr:1, mp:2.1, refl:.34, sh:1024, ms:2, bloom:1 }, { dpr:.9, mp:1.3, refl:0, sh:1024, ms:2, bloom:1 }, { dpr:.8, mp:.9, refl:0, sh:512, ms:2, bloom:0 }];
function create(fail) {
  const cv = document.createElement('canvas'), test = new URLSearchParams(location.search).get('uvodtest'); cv.className = 'sea-canvas'; cv.setAttribute('aria-hidden', 'true');
  const R = new THREE.WebGLRenderer({ canvas:cv, antialias:false, powerPreference:'high-performance' }); if (!R.capabilities.isWebGL2) throw new Error('WebGL 2'); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .5, 1200), W = makeWorld(R), post = makePost(R), drops = makeDrops(), name = makeName(drops, W.boxes), gt = glowTex(), boats = [makeBoat(0, gt), makeBoat(1, gt)], birds = makeBirds(), loader = new THREE.TextureLoader();
  scene.fog = fog; key.castShadow = true; key.shadow.bias = -.0006; key.shadow.normalBias = .05; key.shadow.radius = 5; Object.assign(key.shadow.camera, { left:-17, right:17, top:17, bottom:-17, near:1, far:90 }); key.position.set(-19, 24, -7); fill.position.set(14, 16, 30); scene.add(W.dome, W.sea, key, key.target, fill, fill.target, name.g, birds.g, drops.o, ...boats.map(b => b.g));
  const envs = [W.envFor(0), W.envFor(1)], isLight = () => document.documentElement.dataset.mode === 'light'; let envNow = -1, light = isLight() ? 1 : 0;
  let host = null, opt = {}, w = 1, h = 1, tall = false, lv = test ? clamp(+test, 0, 5) : matchMedia('(pointer:coarse)').matches ? 1 : 0, dist = 30, pos0 = V(0, 0, 0), off = 0, bx = 20, bz = -15, seen = true, live = false, dead = false, paused = false, t = 0, T = 0, last = 0, s = 0, n = 0, slow = 16, dirty = 1, intro = true, px = 0, py = 0, mx = 0, my = 0, orb = 0, orbT = 0, drag = null, moved = 0, raf = 0;
  const L = new THREE.Object3D(), q0 = new THREE.Quaternion(), flip = new THREE.Quaternion().setFromAxisAngle(UP, PI), yq = new THREE.Quaternion(), a3 = V(0, 0, 0), pv = V(0, 2.4, 0), ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function layout() {
    if (!host) return; const q = LV[lv]; w = host.clientWidth || 1; h = host.clientHeight || 1; tall = tallQ.matches; const dpr = Math.min(devicePixelRatio || 1, q.dpr, Math.sqrt(q.mp * 1e6 / (w * h))); cam.aspect = w / h; cam.fov = tall ? 46 : 42; R.setPixelRatio(dpr); R.setSize(w, h, false);
    const W2 = Math.round(w * dpr), H2 = Math.round(h * dpr); post.resize(W2, H2, W2 * H2 > 5e6 ? Math.min(2, q.ms) : q.ms, q.bloom); W.resize(q.refl && Math.round(W2 * q.refl), Math.round(H2 * q.refl)); if (key.shadow.mapSize.x !== q.sh) { key.shadow.mapSize.set(q.sh, q.sh); key.shadow.map?.dispose(); key.shadow.map = null; } drops.m.uniforms.h.value = H2 * 1.2;
    const tv = Math.tan(cam.fov / 2 * PI / 180), th = tv * cam.aspect, el = (tall ? 7.6 : 3.4) * PI / 180; dist = Math.max(15.4 / (th * (tall ? .95 : .64)), 4.2 / (tv * .5)); pv.set(0, tall ? 3 : 2.4, 0); pos0.set(0, pv.y + Math.sin(el) * dist, Math.cos(el) * dist); L.position.copy(pos0); L.lookAt(pv); q0.copy(L.quaternion).multiply(flip); off = tall ? .125 : .1; name.g.scale.y = tall ? 1.45 : 1;
    bz = tall ? -66 : -16; bx = tall ? (dist + 66) * th * .56 : clamp((dist + 16) * th * .81, 19, 46); dirty = 1;
  }
  let buf = null; function level() { // skutečná hudba z přehrávače; na mobilu analyzér není, proto jen klidný tep
    const an = window.__jwAnalyser; if (an) { if (!buf || buf.length !== an.frequencyBinCount) buf = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(buf); let s = 0; for (let i = 1; i < 26; i++) s += buf[i]; return clamp(s / 25 / 255 * 1.25 - .18, 0, 1); }
    const a = document.querySelector('audio'); return a && !a.paused ? .26 + .16 * Math.sin(t * 2.1) + .1 * Math.sin(t * 5.3) : 0;
  }
  function draw(raw) {
    const dt = paused ? 0 : Math.min(raw, .05), r = host.getBoundingClientRect(); t += dt; T += dt; U.t.value = t; const goal = clamp(-r.top / r.height, 0, 1); s = calmQ.matches ? 0 : s + (goal - s) * (1 - Math.exp(-raw * 7)); window.__jwHeroCovers = r.top <= 0 && r.bottom >= innerHeight - 1;
    P.beat.value += (level() - P.beat.value) * .2; U.amp.value = .27 + P.beat.value * .95; const lg = isLight() ? 1 : 0; light += (lg - light) * (1 - Math.exp(-raw * 2.2)); if (Math.abs(lg - light) < .002) light = lg; const en = light > .5 ? 1 : 0; if (en !== envNow) { envNow = en; mats.forEach(m => { m.envMap = envs[en]; }); } setDay(ease(light), s, tall ? .62 : 1);
    const e = intro ? 1 - Math.pow(1 - clamp(T / 3.4, 0, 1), 3) : 1; orbT *= drag ? 1 : Math.exp(-raw * 1.1); orb += (orbT - orb) * (1 - Math.exp(-raw * 7)); mx += (px - mx) * .05; my += (py - my) * .05; const f = paused ? 0 : 1, yaw = orb - mx * .07 * f + Math.sin(t * .17) * .02 * f;
    cam.position.copy(pos0); cam.quaternion.copy(q0); cam.position.y += (1 - e) * 5 + s * 5; cam.position.z += (1 - e) * 9 - s * 7; cam.quaternion.premultiply(yq.setFromAxisAngle(a3.set(1, 0, 0), -.09 * (1 - e) - s * .1)); yq.setFromAxisAngle(UP, yaw); cam.position.sub(pv).applyQuaternion(yq).add(pv); cam.quaternion.premultiply(yq); cam.position.y = Math.max(1.5, cam.position.y - my * .5 * f + Math.sin(t * .27) * .16 * f); cam.setViewOffset(w, h, 0, off * h, w, h); cam.updateMatrixWorld();
    W.dome.position.copy(cam.position); W.sea.position.set(cam.position.x, 0, cam.position.z); name.tick(t, dt, T, intro);
    boats.forEach((b, i) => { const k = intro ? 1 - Math.pow(1 - clamp((T - 1) / (7 + i * 2), 0, 1), 2.4) : 1, side = i ? 1 : -1, x = lerp(-bx - (tall ? 90 : 46), side * bx, k) + Math.sin(t * .16 + i * 3) * .6, z = bz - i * 3; b.kick *= Math.exp(-dt * .9); const l = wave(x + 3, z) - wave(x - 3, z); b.g.position.set(x, wave(x, z) * .85 + .12, z); b.g.rotation.set(Math.sin(t * .6 + i) * .045 + b.kick * .2 * Math.sin(t * 5), i ? -.24 : .2, l * .1 + Math.sin(t * .75 + i * 2) * .02); W.boxes[5 + i].set(x, b.g.visible ? z : 9999, 3.9, 1.05); b.tick(t); if (k < .97 && dt && Math.random() < dt * 24) drops.emit(x - 3.4, .15, z + (Math.random() - .5) * 1.6, 1.4, .8, (Math.random() - .5) * 2, .3, 1, 2.4, .45);
      const lb = opt.labels?.[i]; if (lb) { a3.set(x, tall ? 11.4 : -.5, z + 1.5).project(cam); const on = k > .8 && a3.z < 1; lb.style.transform = `translate(-50%,${tall ? '-100%' : '0'}) translate(${((a3.x + 1) / 2 * w).toFixed(1)}px,${((1 - a3.y) / 2 * h).toFixed(1)}px)`; lb.classList.toggle('is-on', on && s < .5); } });
    a3.set(0, 0, -30).applyQuaternion(cam.quaternion).add(cam.position); birds.g.position.set(a3.x, 1, a3.z); birds.tick(t); drops.tick(dt); W.reflect(scene, cam); R.shadowMap.needsUpdate = true; post.render(scene, cam, t); dirty = 0;
  }
  function kill() { dead = true; live = false; cancelAnimationFrame(raf); raf = 0; cv.remove(); window.__jwHeroCovers = false; fail(); try { R.dispose(); R.forceContextLoss(); } catch {} }
  function frame(now) {
    raf = 0; if (dead || !host || !seen || document.hidden) { window.__jwHeroCovers = false; return; } raf = requestAnimationFrame(frame); const raw = Math.min((now - last) / 1000, .1); last = now; if (paused && !dirty && !drag && Math.abs(orb) < .002 && Math.abs((isLight() ? 1 : 0) - light) < .002 && Math.abs(clamp(-host.getBoundingClientRect().top / h, 0, 1) - s) < .001) return; draw(raw);
    if (!paused) { slow = slow * .94 + raw * 1000 * .06; if (++n > (slow > 45 ? 28 : 90) && slow > 24) { if (lv < LV.length - 1) { lv = Math.min(LV.length - 1, lv + (slow > 60 ? 2 : 1)); slow = 16; layout(); } else if (slow > 55) return kill(); n = 0; } }
  }
  const wake = () => { if (!raf && !dead && live && host && seen && !document.hidden) { last = performance.now(); n = 0; slow = 16; raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }), ro = new ResizeObserver(() => { if (host && (host.clientWidth !== w || host.clientHeight !== h)) { layout(); wake(); } }); document.addEventListener('visibilitychange', wake); new MutationObserver(() => { dirty = 1; wake(); }).observe(document.documentElement, { attributes:true, attributeFilter:['data-mode'] });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) { dead = true; live = false; cv.remove(); window.__jwHeroCovers = false; fail(); } });
  const hitAt = e => { const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v2, cam); return ray.intersectObjects([name.g, ...boats.map(b => b.g)], true)[0]?.object; }; let hov = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } if (drag && e.pointerId === drag.id) { drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); orbT = clamp(drag.o - (e.clientX - drag.x) / w * 1.6, -.8, .8); dirty = 1; } }, { passive:true });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || drag || e.timeStamp - hov < 90) return; hov = e.timeStamp; cv.style.cursor = hitAt(e) ? 'pointer' : 'grab'; }); cv.addEventListener('pointerdown', e => { drag = { id:e.pointerId, x:e.clientX, y:e.clientY, o:orb, m:0 }; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (drag) { moved = drag.m; drag = null; } });
  cv.addEventListener('click', e => { if (moved > 9) return; const o = hitAt(e); if (!o) return; if (o.userData.boat !== undefined) { boats[o.userData.boat].kick = 1; opt.onBoat?.(o.userData.boat); } else if (!paused) name.tap(o); });
  const api = {
    get live() { return live; }, get dead() { return dead; },
    attach(el, o) { opt = o; if (dead) return; if (host) { io.unobserve(host); ro.unobserve(host); } host = el; host.prepend(cv); boats.forEach((b, i) => { const u = o.albums[i]; b.g.visible = !!u; if (u && b.url !== u) { b.url = u; loader.load(u, x => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; b.sm.map = b.sm.emissiveMap = x; b.sm.needsUpdate = true; dirty = 1; }, undefined, () => {}); } }); seen = true; io.observe(host); ro.observe(host); layout(); wake(); },
    detach(el) { if (host === el) { host = null; window.__jwHeroCovers = false; } },
    pause(v) { paused = v; dirty = 1; wake(); },
    async start() { intro = !paused && scrollY < innerHeight * .4; if (intro) T = 0; setDay(light, 0, 1); mats.forEach(m => { m.envMap = envs[light > .5 ? 1 : 0]; }); try { await R.compileAsync(scene, cam); } catch {} if (dead) return; live = true; const keep = paused; paused = false; draw(.001); paused = keep; if (!test) wake(); },
  };
  if (test) window.__uvod = { step(k) { for (let i = 0; i < k; i++) { t += .04; T += .04; U.t.value = t; name.tick(t, .04, T, intro); drops.tick(.04); } }, draw, boats, name, R, set intro(v) { intro = v; }, set light(v) { light = v; }, hide(v) { name.g.visible = birds.g.visible = !v; boats.forEach(b => { b.g.visible = !v; }); W.boxes.forEach(q => { q.y = 9999; }); } };
  return api;
}

let one = null;
export async function mount(host, opt) { // opt: { albums, labels, onBoat, onLive, onFail, paused }
  if (!one) { one = create(() => one.fail?.()); one.pause(!!opt.paused); one.fail = opt.onFail; one.attach(host, opt); one.ready = one.start(); } else { one.fail = opt.onFail; one.attach(host, opt); }
  await one.ready; if (one.live) opt.onLive(); return one;
}
