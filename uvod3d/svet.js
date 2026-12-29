// Denní doba, obloha, moře s odrazy a světla.
import * as THREE from '/vendor/three-0.160.1.module.min.js';
export { THREE };
const c = h => new THREE.Color(h), { smoothstep } = THREE.MathUtils;

// Stejný vzorec vln používá grafika i JavaScript, aby se lodě houpaly přesně na hladině.
export const U = { t:{ value:0 }, amp:{ value:.3 } };
export const wave = (x, z) => U.amp.value * (Math.sin(x * .22 + U.t.value * .9) + .6 * Math.sin(z * .31 - U.t.value * 1.1 + x * .1) + .4 * Math.sin((x + z) * .17 + U.t.value * .6));
// Tvar pobřeží: stejný v terénu i ve vodě, aby pěna seděla na břehu.
export const shore = (a, s) => 1 + .06 * Math.sin(a * 3 + s) + .045 * Math.sin(a * 5 + s * 2.1) + .025 * Math.sin(a * 9 + s * 3.7);

// Dvě denní dráhy: tmavý režim letí od západu slunce přes noc k ránu a zpátky do soumraku, světlý zůstává celou dobu ve dne.
const DAY = [[
  { top:'#0a1f30', mid:'#6e3a50', hor:'#f06a22', deep:'#06303c', sun:'#ffb765', disc:'#ffc766', sunI:1, el:7, az:0, moon:0, star:0, aur:0, key:'#ffc48e', keyI:3.8, fill:'#ffe0c4', fillI:1.7, env:.9 },
  { top:'#0b1c30', mid:'#83364f', hor:'#ff6a30', deep:'#062836', sun:'#ff8f48', disc:'#ffab58', sunI:1, el:3.4, az:4, moon:0, star:.05, aur:0, key:'#ffb488', keyI:3.6, fill:'#ffd8c8', fillI:1.6, env:.95 },
  { top:'#0a1230', mid:'#4a2f6c', hor:'#ea5468', deep:'#0a1f3c', sun:'#ff7350', sunI:.75, el:-.4, az:8, moon:0, star:.35, aur:0, key:'#ffd2bc', keyI:3.3, fill:'#d9d2ff', fillI:1.3, env:1.15 },
  { top:'#050b20', mid:'#1d2a5e', hor:'#7f4e9c', deep:'#081a3a', sun:'#ff7a5a', sunI:.08, el:-6, az:60, moon:.3, star:.8, aur:0, key:'#b9c6ff', keyI:2.7, fill:'#c4b4ff', fillI:1.1, env:1.25 },
  { top:'#030f14', mid:'#0a3032', hor:'#2f7d6a', deep:'#04262a', sun:'#ff7a5a', sunI:0, el:-14, az:120, moon:1, star:1, aur:1, key:'#c8ffe6', keyI:2.4, fill:'#a6dcd0', fillI:.9, env:1.35 },
  { top:'#040820', mid:'#10235a', hor:'#2f66b4', deep:'#061a3e', sun:'#ffb09a', sunI:0, el:-14, az:170, moon:.75, star:1, aur:.12, key:'#cfe0ff', keyI:2.6, fill:'#9fc0ff', fillI:1, env:1.35 },
  { top:'#1a2c64', mid:'#905c9c', hor:'#ff9a86', deep:'#123358', sun:'#ffb09a', sunI:.2, el:-3, az:180, moon:.08, star:.2, aur:0, key:'#ffc4a4', keyI:3.4, fill:'#ffc6dc', fillI:1.2, env:1.1 },
  { top:'#3a72b6', mid:'#a6bade', hor:'#ffcf9e', deep:'#13506e', sun:'#ffdba0', sunI:.8, el:9, az:180, moon:0, star:0, aur:0, key:'#ffdcb0', keyI:3.6, fill:'#d8e6ff', fillI:1.1, env:.85 },
  { top:'#2b5f9e', mid:'#7fa4cc', hor:'#ffd2a0', deep:'#0f4c68', sun:'#ffdba0', sunI:.9, el:12, az:180, moon:0, star:0, aur:0, key:'#ffe0b8', keyI:3.5, fill:'#d6e4ff', fillI:1.1, env:.85 },
  { top:'#0c1a36', mid:'#6a3c62', hor:'#ff7c48', deep:'#082a3e', sun:'#ff9a58', disc:'#ffb45e', sunI:.9, el:3.4, az:14, moon:0, star:.3, aur:0, key:'#ffc09a', keyI:3.4, fill:'#dccfff', fillI:1.4, env:1.05 },
], [
  { top:'#2f7fc6', mid:'#92c6e8', hor:'#ffdba6', deep:'#0b6480', sun:'#ffe6b0', disc:'#fff4cc', sunI:.9, el:8.6, az:0, key:'#fff0d6', keyI:3.7, fill:'#f4ecff', fillI:2, env:.9 },
  { top:'#2a78c2', mid:'#8cc4ea', hor:'#ffe6bc', deep:'#0d6e88', sun:'#fff0c8', disc:'#fff8dc', sunI:.95, el:12, az:5, key:'#fff4e0', keyI:3.8, fill:'#f0f0ff', fillI:1.9, env:.9 },
  { top:'#2671be', mid:'#7dbbe8', hor:'#ecf2ea', deep:'#0e7390', sun:'#fff4d8', sunI:.7, el:26, az:20, key:'#fff6e6', keyI:3.7, fill:'#e6f0ff', fillI:1.5, env:.85 },
  { top:'#1f6ab8', mid:'#74b6e8', hor:'#dff0f6', deep:'#0c7896', sun:'#fff8e6', sunI:.5, el:46, az:60, key:'#fff8ec', keyI:3.6, fill:'#dceaff', fillI:1.4, env:.8 },
  { top:'#2070b4', mid:'#7cc4e4', hor:'#e2f6ee', deep:'#0a8094', sun:'#fff8e6', sunI:.45, el:52, az:110, key:'#fff8ec', keyI:3.5, fill:'#dcf2f0', fillI:1.4, env:.8 },
  { top:'#2a6cb8', mid:'#86bce8', hor:'#f2eee4', deep:'#0c7090', sun:'#fff4d8', sunI:.5, el:40, az:150, key:'#fff4e0', keyI:3.5, fill:'#e0eaff', fillI:1.4, env:.85 },
  { top:'#3474ba', mid:'#98c2e6', hor:'#ffe8c8', deep:'#0e6a88', sun:'#ffeccc', sunI:.7, el:26, az:175, key:'#ffeed2', keyI:3.6, fill:'#e2eaff', fillI:1.3, env:.85 },
  { top:'#3a72b6', mid:'#a6c0e0', hor:'#ffdcae', deep:'#115f80', sun:'#ffe2ae', sunI:.8, el:14, az:180, key:'#ffe4bc', keyI:3.6, fill:'#dce8ff', fillI:1.2, env:.85 },
  { top:'#2f78bf', mid:'#86bfe4', hor:'#ffe9c8', deep:'#0f6684', sun:'#ffeac0', sunI:.95, el:15, az:180, key:'#ffecd0', keyI:3.6, fill:'#dcebff', fillI:1.2, env:.85 },
  { top:'#4a78b8', mid:'#c0b8d0', hor:'#ffcb92', deep:'#17597a', sun:'#ffd89a', disc:'#fff0c4', sunI:.95, el:8, az:14, key:'#ffe0b4', keyI:3.6, fill:'#ecdcff', fillI:1.7, env:.9 },
]].map(p => p.map(d => { d = { moon:0, star:0, aur:0, ...d }; for (const k of ['top', 'mid', 'hor', 'deep', 'sun', 'key', 'fill']) d[k] = c(d[k]); d.disc = d.disc ? c(d.disc) : d.sun.clone().lerp(c('#ffe5aa'), .4); return d; }));
const P = { top:{ value:c('#000') }, mid:{ value:c('#000') }, hor:{ value:c('#000') }, deep:{ value:c('#000') }, sunC:{ value:c('#000') }, disc:{ value:c('#000') }, sunD:{ value:new THREE.Vector3() }, sunI:{ value:1 },
  moonD:{ value:new THREE.Vector3(-.36, .27, -.9).normalize() }, moonI:{ value:0 }, star:{ value:0 }, aur:{ value:0 }, beat:{ value:0 }, far:{ value:1 }, nt:{ value:null }, wt:{ value:null }, env:{ value:0 } };
export const beat = P.beat;
export const key = new THREE.DirectionalLight(), accent = new THREE.PointLight('#fff', 0, 26, 1.6);
const fill = new THREE.DirectionalLight(), fog = new THREE.Fog('#000', 80, 320), RIM = { value:c('#000') };
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .05; key.shadow.radius = 5;
Object.assign(key.shadow.camera, { left:-17, right:17, top:17, bottom:-17, near:1, far:90 });

// d = místo na denní dráze, light = 0 tmavý režim, 1 světlý; mezi nimi se plynule přechází.
const ca = c('#000'), cb = c('#000'), warm = c('#ffe6c0'), lerp = THREE.MathUtils.lerp, { DEFAULT_UP } = THREE.Object3D;
export const mood = { light:0 }, shine = { dir:new THREE.Vector3(), k:0, color:new THREE.Color() }; // shine = odkud a jak silně jdou paprsky
export function setDay(d, light, focus, { yaw = 0, low = 1, far = 0 } = {}) {
  const i = Math.max(0, Math.min(DAY[0].length - 2, Math.floor(d))), k = d - i, [[a, b], [e, f]] = DAY.map(p => [p[i], p[i + 1]]), n = q => lerp(lerp(a[q], b[q], k), lerp(e[q], f[q], k), light), mix = (o, q) => o.copy(ca.lerpColors(a[q], b[q], k)).lerp(cb.lerpColors(e[q], f[q], k), light);
  for (const [q, s] of [['top', 'top'], ['mid', 'mid'], ['hor', 'hor'], ['deep', 'deep'], ['sunC', 'sun'], ['disc', 'disc']]) mix(P[q].value, s);
  const e0 = n('el'), el = (e0 > 0 ? e0 * low : e0) * Math.PI / 180, az = n('az') * Math.PI / 180; mood.light = light;
  P.sunD.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); P.sunI.value = n('sunI'); P.moonI.value = n('moon'); P.star.value = n('star'); P.aur.value = n('aur');
  if (P.sunI.value > .15 && e0 > -1) { shine.dir.copy(P.sunD.value); shine.k = P.sunI.value * lerp(.3, .17, light); shine.color.copy(P.sunC.value).lerp(warm, .4); } else { shine.dir.copy(P.moonD.value); shine.k = P.moonI.value * .22; shine.color.set('#9fd8e8'); }
  if (!focus) return;
  // Hlavní světlo jde šikmo z boku a zezadu: dává tvar i dlouhé stíny.
  mix(key.color, 'key'); key.intensity = n('keyI'); key.position.set(-19, 24, -7).applyAxisAngle(DEFAULT_UP, yaw).add(focus); key.target.position.copy(focus);
  mix(fill.color, 'fill'); fill.intensity = n('fillI'); fill.position.set(14, 16, 30).applyAxisAngle(DEFAULT_UP, yaw).add(focus); fill.target.position.copy(focus);
  const v = P.far.value = 1 + 2.4 * far; fog.near = 80 * v; fog.far = 320 * v; fog.color.copy(P.hor.value).lerp(P.mid.value, .3); RIM.value.copy(P.hor.value).multiplyScalar(.4);
}

// Dvě drobné textury spočítané při startu: šum pro mraky a terén, normály pro vlnky.
function textures() {
  const N = 256, r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), d = new Uint8Array(N * N * 4), w = new Uint8Array(N * N * 4);
  // Šum po vrstvách: polohy a váhy v mřížce jsou pro řádky i sloupce stejné, stačí je spočítat jednou.
  const o = [4, 8, 16, 32, 64].map(q => { const g = new Float32Array(q * q).map(() => r()), A = new Uint8Array(N), B = new Uint8Array(N), K = new Float64Array(N), v = new Float64Array(N * N); for (let x = 0; x < N; x++) { const e = x / N * q, X = Math.floor(e), f = e - X; A[x] = X; B[x] = (X + 1) % q; K[x] = f * f * (3 - 2 * f); }
    for (let y = 0, p = 0; y < N; y++) { const a = A[y] * q, b = B[y] * q, k = K[y]; for (let x = 0; x < N; x++) { const e = K[x]; v[p++] = (g[a + A[x]] * (1 - e) + g[a + B[x]] * e) * (1 - k) + (g[b + A[x]] * (1 - e) + g[b + B[x]] * e) * k; } } return v; });
  // Krajka: hranice nepravidelných buněk. Kreslí pěnu i světelné sítě na dně mělčiny.
  const C = 14, cell = Array.from({ length:C * C }, () => [r(), r()]), lace = new Float64Array(N * N);
  for (let y = 0, p = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * C, Y = y / N * C, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const c = cell[(j + v + C) % C * C + (i + u + C) % C], q = (i + u + c[0] - X) ** 2 + (j + v + c[1] - Y) ** 2; if (q < a) { b = a; a = q; } else if (q < b) b = q; } lace[p++] = 1 - Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) * 1.7); }
  for (let i = 0, p = 0; i < N * N; i++, p += 4) { d[p] = 255 * (o[0][i] * .5 + o[1][i] * .26 + o[2][i] * .14 + o[3][i] * .1); d[p + 1] = 255 * (o[2][i] * .5 + o[3][i] * .3 + o[4][i] * .2); d[p + 2] = 255 * r(); d[p + 3] = 255 * lace[i]; }
  // Vlnky: každá vlna se na ploše opakuje po 256 krocích, proto místo milionů sinů stačí tabulka.
  const gx = new Float64Array(N * N), gy = new Float64Array(N * N), h = new Float64Array(N * N), wavelets = Array.from({ length:46 }, () => { const k = 2 + Math.pow(r(), 1.7) * 25, a = r() * 6.2832, i = Math.round(Math.cos(a) * k), j = Math.round(Math.sin(a) * k), l = Math.hypot(i, j) || 1; return [i, j, 1 / Math.pow(l, .95), r() * 6.2832]; });
  for (const [i, j, a, f] of wavelets) { const C = new Float64Array(N), D = new Float64Array(N); for (let n = 0; n < N; n++) { const q = n / N * 6.2831853 + f; C[n] = Math.cos(q) * a; D[n] = Math.sin(q) * a; }
    for (let y = 0, p = 0; y < N; y++) for (let x = 0, n = j * y & 255; x < N; x++, p++, n = n + i & 255) { const s = C[n]; gx[p] += s * i; gy[p] += s * j; h[p] += D[n]; } }
  for (let i = 0, p = 0; i < N * N; i++, p += 4) { w[p] = 127.5 + gx[i] * 9; w[p + 1] = 127.5 + gy[i] * 9; w[p + 2] = 127.5 + h[i] * 38; w[p + 3] = 255; }
  return [d, w].map(q => { const x = new THREE.DataTexture(q, N, N); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.generateMipmaps = true; x.anisotropy = 8; x.needsUpdate = true; return x; });
}
[P.nt.value, P.wt.value] = textures();
export const noiseTex = P.nt;

const SKY = `uniform vec3 top,mid,hor,sunC,sunD,moonD,deep;uniform float sunI,moonI,star,aur,beat,t;uniform sampler2D nt;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 k=mix(hor,mid,smoothstep(0.,.21,h));k=mix(k,top,smoothstep(.1,.6,h));
float s=max(dot(d,sunD),0.),m=max(dot(d,moonD),0.);k+=sunC*sunI*(.16*pow(s,6.)+(.3+beat*.5)*pow(s,70.));k+=vec3(.55,.9,.85)*moonI*(.1*pow(m,10.)+.35*pow(m,140.));return k;}`;
const domeMat = () => new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, uniforms:{ ...P, t:U.t },
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform float env;uniform vec3 disc;${SKY}
float cl(vec2 q){float a=texture2D(nt,q*.11+t*.0011).r,b=texture2D(nt,q*.27-t*.0017).r,e=texture2D(nt,q*.8+t*.002).g;return a*.55+b*.3+e*.15;}
void main(){vec3 v=normalize(d);float below=smoothstep(0.,-.12,v.y);v.y=abs(v.y);vec3 k=sky(v);
vec2 q=v.xz/(v.y+.13)*vec2(.62,1.25);float n=cl(q),mask=smoothstep(.015,.09,v.y)*smoothstep(.95,.3,v.y);
float de=smoothstep(.47,.72,n)*mask;vec3 L=sunI>.05?sunD:moonD;float lit=clamp((n-cl(q+normalize(L.xz+1e-4)*.16))*5.+.5,0.,1.);float to=pow(max(dot(v,L),0.),4.);
vec3 cc=mix(mix(top,mid,.55),hor*1.15+sunC*sunI*.35,lit*.75+to*.25)+vec3(.5,.8,.75)*moonI*.12*lit;cc+=sunC*sunI*to*.5*(1.-de);
float s=dot(v,sunD),m=dot(v,moonD);k+=mix(disc,vec3(1.,.8,.45),.35)*3.4*smoothstep(.99735,.9977,s)*smoothstep(.03,.4,sunI)*pow(clamp(d.y/length(d)/.05,0.,1.),1.7);
float mo=smoothstep(.99868,.9989,m)*moonI,cr=.72+.4*texture2D(nt,(v.xy-moonD.xy)*3.2+.3).r;k=mix(k,vec3(1.25,1.42,1.34)*cr,mo);
if(star>.01){vec3 a=abs(v);vec2 sp=vec2(atan(v.z,v.x)*70.,v.y*88.),id=floor(sp),f=fract(sp)-.5;vec4 r=texture2D(nt,(id+.5)/256.);vec4 r2=texture2D(nt,(id.yx+17.5)/256.);f-=(vec2(r2.b,r.b)-.5)*.6;float on=step(.9,r.b),sz=.05+.09*r2.b;
k+=star*on*smoothstep(sz,0.,length(f))*(.5+1.6*pow(r2.b,4.))*(.7+.3*sin(t*2.+r.b*900.))*smoothstep(.03,.2,v.y)*(1.-mo)*mix(vec3(.75,.85,1.2),vec3(1.2,1.,.8),r2.b);
float mw=texture2D(nt,vec2(v.x*.6+v.y*.9,v.z*.4)).r;k+=star*vec3(.16,.18,.3)*smoothstep(.34,0.,abs(v.x*.55+v.y*.8-.42))*mw*mw*.8;}
if(aur>.01){float x=v.x/(abs(v.z)+.25);for(int i=0;i<3;i++){float fi=float(i),w=texture2D(nt,vec2(x*.13+fi*.37+t*.004,t*.003+fi*.2)).r,b0=.12+fi*.075+w*.24,y=v.y-b0,ray=texture2D(nt,vec2(x*.9+fi*.3+t*.006,.3)).r;
float band=smoothstep(-.012,.012,y)*exp(-max(y,0.)*(9.+fi*3.));k+=aur*band*(.25+1.1*ray*ray)*mix(vec3(.1,1.,.5),vec3(.35,.4,1.),clamp(y*5.,0.,1.))*.62*step(v.z,.2);}}
k=mix(k,cc,de*(.78-.25*star));k=mix(k,mix(deep,k,.3),below*env);
gl_FragColor=vec4(k,1.);}` });

export function makeWorld(R) {
  const g = new THREE.Group(), dm = domeMat(), dome = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 32), dm); dome.renderOrder = 2; dome.frustumCulled = false; // obloha až po moři a moře až po ostrovech: zakrytá místa se pak vůbec nepočítají
  const S = 128, ring = 78, pos = [], idx = [];
  for (let i = 0; i <= ring; i++) { const r = 2.2 * (Math.pow(1.076, i) - 1); for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let i = 0; i < ring; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const isles = Array.from({ length:7 }, () => new THREE.Vector4(0, 9999, 1, 0)), boxes = Array.from({ length:7 }, () => new THREE.Vector4(0, 9999, 1, 1)), refM = new THREE.Matrix4();
  const su = { ...P, t:U.t, amp:U.amp, isles:{ value:isles }, boxes:{ value:boxes }, refl:{ value:null }, refOn:{ value:0 }, refM:{ value:refM } };
  const sea = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side:THREE.DoubleSide, uniforms:su,
    vertexShader:`uniform float t,amp;varying vec3 w;varying vec3 g;
void main(){vec4 p=modelMatrix*vec4(position,1.);float a=p.x*.22+t*.9,b=p.z*.31-t*1.1+p.x*.1,e=(p.x+p.z)*.17+t*.6;float h=sin(a)+.6*sin(b)+.4*sin(e);
p.y+=amp*h;g=vec3(amp*vec2(.22*cos(a)+.06*cos(b)+.068*cos(e),.186*cos(b)+.068*cos(e)),h);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform vec4 isles[7],boxes[7];uniform float amp,far,refOn;uniform sampler2D wt,refl;uniform mat4 refM;varying vec3 w;varying vec3 g;${SKY}
vec3 W(vec2 p){return texture2D(wt,p).xyz*2.-1.;}
vec2 gx,gy;vec4 N4(vec2 p,float k){return textureGrad(nt,p,gx*k,gy*k);} // uvnitř podmínky musí být míra zmenšení daná předem
void main(){vec3 e=cameraPosition-w;float d=length(e);vec3 V=e/d;vec2 p=w.xz;gx=dFdx(p);gy=dFdy(p);
vec2 pr=mat2(.83,.56,-.56,.83)*p;vec3 a=W(p*vec2(.016,.028)+t*vec2(.006,.009)),b=W(pr*vec2(.047,.066)+t*vec2(-.013,.011)),f=W(p*.163+t*vec2(.026,-.021)),q4=W(pr*.41-t*vec2(.04,.05));
float nr=1./(1.+d*.02);float gz=1.-clamp(V.y*2.4,0.,1.);vec3 h=W(p*.092+vec2(-.3,.2)+t*vec2(-.012,-.016));vec2 n=a.xy*.4+b.xy*.42+h.xy*.34*(1.-gz*.7)+f.xy*.5*(.2+nr)+q4.xy*.4*nr*nr;float k=.32*(.8+amp)/(1.+d*mix(.002,.0125,gz));
vec3 N=normalize(vec3(-g.x-n.x*k,1.,-g.y-n.y*k)),Q=reflect(-V,N);Q.y=abs(Q.y)+.004+.1*gz*smoothstep(6.,90.,d);Q=normalize(Q);
float F=.03+.97*pow(1.-max(dot(N,V),0.),4.6);vec3 ref=sky(Q);
if(refOn>.5){vec4 rc=refM*vec4(w.x,0.,w.z,1.);vec2 uv=rc.xy/rc.w,o=vec2(N.x*.075,N.z*.13)/(1.+d*.006);vec4 r=vec4(0.);
for(int i=0;i<4;i++){float fi=float(i)-1.5;r+=texture2D(refl,clamp(uv+o*(1.+fi*.22)+vec2(0.,fi*.0045),.002,.998));}r*=.25;ref=ref*(1.-r.a)+r.rgb;}
float crest=clamp(g.z*.28+a.z*.2+(h.z*.26+f.z*.12*nr)*(1.-gz*.6)+.36,0.,1.);vec3 body=mix(deep*.6,deep*1.7+vec3(0.,.045,.05),crest);float thin=pow(clamp(g.z*.5+.2+n.y*.35,0.,1.),2.)*nr;body+=(deep*2.2+vec3(0.,.07,.07))*thin*.55;body+=sunC*sunI*.16*thin*pow(max(dot(-V,sunD)*.5+.5,0.),3.);
// Břeh: x = vzdálenost od pobřeží směrem na moře, nejbližší ostrov rozhoduje.
float fo=0.,X=99.,an=0.;vec2 fp=p+n*.5;float lace=texture2D(nt,fp*.105+t*vec2(.004,.003)).a*.62+texture2D(nt,pr*.23-n*.04-t*.006).a*.38,mist=texture2D(nt,p*.045+t*.002).r;
for(int i=0;i<7;i++){vec2 c=p-isles[i].xy;float l=length(c);if(l<isles[i].z*2.2){float A=atan(c.y,c.x),s=isles[i].w,x=l-isles[i].z*(1.+.06*sin(A*3.+s)+.045*sin(A*5.+s*2.1)+.025*sin(A*9.+s*3.7));if(x<X){X=x;an=A;}}}
if(X<12.){
// Vlnky běží ke břehu: čelo je husté a za ním pěna řídne.
float wob=mist*2.6+.35*sin(an*4.+t*.3),ph=fract(X*.21+t*.085+wob*.3),near=smoothstep(6.2,.3,X);float roll=smoothstep(.0,.1,ph)*pow(1.-ph,2.2)*near;
float wash=.25+.4*sin(t*.62+an*3.+wob);float edge=smoothstep(.62,.0,abs(X-wash))*1.15+.42*smoothstep(wash+.1,wash-.3,X);
fo=max(edge,roll*1.35);
// Mělčina: dno prosvítá, voda pohlcuje nejdřív červenou.
float deepth=max(X-.1,0.),z=.12*deepth+.035*deepth*deepth+.12*g.z*amp;z=max(z,0.);float path=z*(1.+.55/max(V.y,.2));vec2 bp=p+n*(.35+z*.5)-V.xz*z*.35;
float net=min(N4(bp*.085+t*vec2(.009,.006),.085).a,N4(bp*.113-t*vec2(.007,.010),.113).a),weed=smoothstep(.5,.66,N4(bp*.036+.3,.036).r)*smoothstep(.25,1.1,z);
float day=.42+.58*max(top.b,hor.r);vec3 lit0=mix(hor*.75+.12,vec3(1.),.55)*day;vec3 bed=mix(vec3(.86,.72,.47),vec3(.16,.3,.2),weed*.75)*(.62+.9*net*net*net*smoothstep(3.4,.2,z))*lit0;
vec3 T=exp(-path*vec3(.95,.24,.2)*1.05);vec3 glowc=mix(deep*2.4+vec3(.0,.12,.12),vec3(.04,.68,.66)*day,.6);body=mix(body,mix(mix(body,glowc,exp(-path*.42)*.9),bed,T),smoothstep(12.,7.5,X));}
for(int i=0;i<7;i++){vec2 c=abs(p-boxes[i].xy)-boxes[i].zw;float x=length(max(c,0.))+min(max(c.x,c.y),0.);if(x<2.4){fo=max(fo,smoothstep(1.,.0,abs(x-.1))*1.05+.5*smoothstep(2.4,.3,x)*pow(.5+.5*sin(x*3.4-t*1.6),3.));}}
if(fo>.02){fo=min(fo,1.15);fo=smoothstep(1.02-fo*.74,1.36-fo*.7,lace*.8+N4(fp*.62+t*.01,.62).a*.24+mist*.2)*smoothstep(.02,.3,fo);}fo=max(fo,smoothstep(.70,.95,lace*.55+crest*.5)*.34*nr*step(.33,amp+beat));
float sh=smoothstep(7.,.2,X);
vec3 col=mix(body,ref,clamp(F*(1.-sh*.4),0.,1.));
float s=max(dot(Q,sunD),0.),m=max(dot(Q,moonD),0.),fr=smoothstep(8.,190.,d);
col+=sunC*sunI*(pow(s,mix(1500.,150.,fr))*mix(26.,3.6,fr)+.22*pow(s,26.));col+=vec3(.7,1.,.95)*moonI*(pow(m,mix(1300.,130.,fr))*mix(11.,1.5,fr)+.1*pow(m,24.));
col=mix(col,mix(hor*.9,vec3(1.),.62)*(.6+.44*max(top.b,hor.r)),fo*.92);
float fg=smoothstep(80.*far,320.*far,d);col=mix(col,sky(normalize(vec3(-V.x,.012,-V.z))),fg);
gl_FragColor=vec4(col,1.);}` }));
  sea.frustumCulled = false; sea.renderOrder = 1; g.add(dome, sea, key, key.target, fill, fill.target, accent);

  // Odrazy: scéna se nakreslí zrcadlově do menšího obrázku a voda si z něj bere barvu.
  const vc = new THREE.PerspectiveCamera(), bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), look = new THREE.Vector3(), up = new THREE.Vector3(), pl = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(); let rt = null;
  const clear = new THREE.Color(0, 0, 0);
  // Odlesky: pro každou zastávku malá mapa okolí její oblohy.
  const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(), ed = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), dm), cube = new THREE.WebGLCubeRenderTarget(128, { type:THREE.HalfFloatType, generateMipmaps:false }), cc = new THREE.CubeCamera(.1, 100, cube); es.add(ed);
  return { group:g, fog, isles, boxes, sea, dome, prepare:() => pm.compileCubemapShader(),
    envFor(u, l) { setDay(u, l); P.env.value = 1; const st = P.star.value; P.star.value = 0; cc.update(R, es); P.env.value = 0; P.star.value = st; return { map:pm.fromCubemap(cube.texture).texture, k:DAY[l][Math.round(u)].env }; },
    resize(w, h) { rt?.dispose(); rt = w ? new THREE.WebGLRenderTarget(w, h, { type:THREE.HalfFloatType }) : null; su.refl.value = rt?.texture || null; su.refOn.value = rt ? 1 : 0; },
    follow(cam) { dome.position.copy(cam.position); sea.position.set(cam.position.x, 0, cam.position.z); },
    reflect(scene, cam) {
      if (!rt) return; vc.position.set(cam.position.x, -cam.position.y, cam.position.z); look.set(0, 0, -1).applyQuaternion(cam.quaternion).add(cam.position); look.y *= -1; up.set(0, 1, 0).applyQuaternion(cam.quaternion); vc.up.set(up.x, -up.y, up.z); vc.lookAt(look); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert(); vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrix.elements[8] *= -1; // zrcadlová kamera má prohozenou levou a pravou stranu, posun scény do boku proto taky
      refM.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
      pl.normal.set(0, 1, 0); pl.constant = .04; pl.applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const m = vc.projectionMatrix.elements; qv.set((Math.sign(cp.x) + m[8]) / m[0], (Math.sign(cp.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); cp.multiplyScalar(2 / cp.dot(qv)); m[2] = cp.x; m[6] = cp.y; m[10] = cp.z + 1; m[14] = cp.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
      sea.visible = dome.visible = false; const f = scene.fog; R.setRenderTarget(rt); R.setClearColor(clear, 0); R.clear(); R.render(scene, vc); R.setRenderTarget(null); sea.visible = dome.visible = true; scene.fog = f;
    } };
}

// Teplý obrys od obzoru přidaný do běžných materiálů, případně kývání ve větru a jemná kresba povrchu.
export function dress(m, { sway = 0, grain = 0, rim = 1, keep = 0, self = 0, bump = 0 } = {}) {
  // Síla efektů jde do grafiky jako číslo, ne jako text programu. Jinak by skoro každý materiál potřeboval vlastní program a jeho překlad scénu zasekne.
  const K = { value:new THREE.Vector4(sway, grain, rim, self) }, B = { value:bump }; m.customProgramCacheKey = () => `j${+!!sway}${+!!grain}${+!!keep}${+!!bump}`;
  m.onBeforeCompile = s => {
    s.uniforms.uRim = RIM; s.uniforms.uK = K; if (bump) s.uniforms.uRelief = B; s.uniforms.uT = U.t; s.uniforms.uN = P.nt;
    s.vertexShader = 'uniform float uT;uniform vec4 uK;varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vec4 wq=modelMatrix*instanceMatrix*vec4(transformed,1.);
#else
vec4 wq=modelMatrix*vec4(transformed,1.);
#endif
${sway ? 'float sw=max(position.y,0.);sw*=sw*uK.x;transformed.x+=sw*(sin(uT*1.7+wq.x*.8+wq.z*.5)+.5*sin(uT*3.1+wq.z));transformed.z+=.6*sw*sin(uT*1.3+wq.x);' : ''}vWp=wq.xyz;`);
    s.fragmentShader = 'uniform vec3 uRim;uniform vec4 uK;uniform sampler2D uN;varying vec3 vWp;\n' + (bump ? 'uniform float uRelief;\n' : '') + s.fragmentShader
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${keep ? 'normal=normalize(vNormal);' : ''}${bump ? `{ // drobný reliéf povrchu ze šumu, bez dalších bodů
vec2 bp=(vWp.xz+vWp.y*vec2(.83,.92))*.62;vec2 bg=(vec2(texture2D(uN,bp+vec2(.008,0.)).g,texture2D(uN,bp+vec2(0.,.008)).g)-texture2D(uN,bp).g)*1.7;vec3 bv=(viewMatrix*vec4(bg.x,0.,bg.y,0.)).xyz;normal=normalize(normal-uRelief*(bv-dot(bv,normal)*normal));}` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${grain ? `{float gn=texture2D(uN,vWp.xz*.23+vWp.y*${bump ? '.21' : '.17'}).g*.6+texture2D(uN,vWp.xz*.9+vWp.y*${bump ? '.8' : '.6'}).g*.4;diffuseColor.rgb*=1.+uK.y*(gn-.5)*2.;}` : ''}`)
      .replace('#include <opaque_fragment>', `outgoingLight+=uRim*(.2+diffuseColor.rgb)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*uK.z+diffuseColor.rgb*uK.w;\n#include <opaque_fragment>`);
  };
  return m;
}
