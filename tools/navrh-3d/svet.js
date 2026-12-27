// Obloha, moře, světlo a stavební kostky pro ostrovy.
import * as THREE from './vendor/three.module.min.js';
export { THREE };

// Vlny počítá stejně grafika i JavaScript, aby se lodě houpaly přesně na hladině.
export const U = { t:{ value:0 }, amp:{ value:.32 } };
export const wave = (x, z) => U.amp.value * (Math.sin(x * .22 + U.t.value * .9) + .6 * Math.sin(z * .31 - U.t.value * 1.1 + x * .1) + .4 * Math.sin((x + z) * .17 + U.t.value * .6));

// Denní doba po zastávkách: západ, soumrak, noc s měsícem, svítání, ráno.
const c = h => new THREE.Color(h);
const DAY = [
  { top:'#0d2330', mid:'#7a4a55', hor:'#ff8f42', deep:'#07222b', sun:'#ffc27a', sunI:1.15, el:7, az:0, moon:0, star:0, fill:'#ffd3a4', fillI:2.7, amb:1.0 },
  { top:'#0c1c2e', mid:'#7a3a52', hor:'#ff7038', deep:'#08202c', sun:'#ff9a55', sunI:1.05, el:3.2, az:4, moon:0, star:.05, fill:'#ffc4a8', fillI:2.2, amb:1.0 },
  { top:'#0a1330', mid:'#43306a', hor:'#e0566a', deep:'#0a1830', sun:'#ff7a5a', sunI:.6, el:-1.5, az:8, moon:0, star:.3, fill:'#ffe6e2', fillI:2.7, amb:1.0 },
  { top:'#060d22', mid:'#1f2b5c', hor:'#7a4f96', deep:'#081430', sun:'#ff7a5a', sunI:.1, el:-6, az:60, moon:.25, star:.7, fill:'#dfe4ff', fillI:2.9, amb:1.15 },
  { top:'#04110f', mid:'#0d3331', hor:'#3a8a72', deep:'#05201f', sun:'#ff7a5a', sunI:0, el:-14, az:120, moon:1, star:1, fill:'#d4f2e4', fillI:2.1, amb:1.0 },
  { top:'#050a1e', mid:'#122458', hor:'#3166ac', deep:'#061532', sun:'#ffb09a', sunI:0, el:-14, az:170, moon:.7, star:1, fill:'#d6e4ff', fillI:2.4, amb:.9 },
  { top:'#1b2c60', mid:'#8a5c98', hor:'#ff9c8c', deep:'#142a4c', sun:'#ffb09a', sunI:.25, el:-3, az:180, moon:.1, star:.25, fill:'#ffc6b0', fillI:2.1, amb:1.35 },
  { top:'#3f74b4', mid:'#a4b8dc', hor:'#ffd0a4', deep:'#1b4c70', sun:'#ffe0b0', sunI:.7, el:7, az:180, moon:0, star:0, fill:'#ffe8d0', fillI:2.0, amb:1.35 },
  { top:'#3c80bf', mid:'#8cc0e0', hor:'#ffe2b8', deep:'#1b587c', sun:'#ffe9c4', sunI:1.0, el:12, az:180, moon:0, star:0, fill:'#fff0d8', fillI:2.1, amb:1.5 },
].map(d => { for (const k of ['top', 'mid', 'hor', 'deep', 'sun', 'fill']) d[k] = c(d[k]); return d; });
const P = { top:{ value:c('#000') }, mid:{ value:c('#000') }, hor:{ value:c('#000') }, deep:{ value:c('#000') }, sunC:{ value:c('#000') }, sunD:{ value:new THREE.Vector3() }, sunI:{ value:1 },
  moonD:{ value:new THREE.Vector3(-.34, .3, -.9).normalize() }, moonI:{ value:0 }, star:{ value:0 }, beat:{ value:0 }, far:{ value:1 } };
export const beat = P.beat;
const RIM = { value:c('#000') };
const sunLight = new THREE.DirectionalLight(), fillLight = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight();
const fog = new THREE.Fog('#000', 70, 300);

export function setDay(u, yaw = 0) {
  const i = Math.min(DAY.length - 2, Math.floor(u)), k = u - i, a = DAY[i], b = DAY[i + 1], n = q => a[q] + (b[q] - a[q]) * k;
  P.top.value.lerpColors(a.top, b.top, k); P.mid.value.lerpColors(a.mid, b.mid, k); P.hor.value.lerpColors(a.hor, b.hor, k); P.deep.value.lerpColors(a.deep, b.deep, k); P.sunC.value.lerpColors(a.sun, b.sun, k);
  const el = n('el') * Math.PI / 180, az = n('az') * Math.PI / 180;
  P.sunD.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); P.sunI.value = n('sunI'); P.moonI.value = n('moon'); P.star.value = n('star');
  sunLight.position.copy(P.sunD.value).multiplyScalar(50); sunLight.position.y = Math.max(8, sunLight.position.y); sunLight.color.copy(P.sunC.value); sunLight.intensity = P.sunI.value * 2.6;
  fillLight.position.set(-18, 26, 34).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw); fillLight.color.lerpColors(a.fill, b.fill, k); fillLight.intensity = n('fillI');
  hemi.color.copy(P.mid.value).lerp(fillLight.color, .45); hemi.groundColor.copy(P.deep.value).lerp(P.hor.value, .25); hemi.intensity = n('amb') * 1.5;
  const v = P.far.value = 1 + 2.6 * THREE.MathUtils.smoothstep(u, 7.05, 7.8); fog.near = 70 * v; fog.far = 300 * v;
  fog.color.copy(P.hor.value).lerp(P.mid.value, .35); RIM.value.copy(P.hor.value).multiplyScalar(.55);
}

const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
const SKY = `uniform vec3 top,mid,hor,sunC,sunD,moonD;uniform float sunI,moonI,star,beat,t;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 k=mix(hor,mid,smoothstep(0.,.2,h));k=mix(k,top,smoothstep(.1,.62,h));
float s=max(dot(d,sunD),0.),m=max(dot(d,moonD),0.);k+=sunC*sunI*(.22*pow(s,10.)+(.42+beat*.5)*pow(s,90.));k+=vec3(.62,.9,.8)*moonI*(.1*pow(m,14.)+.3*pow(m,160.));return k;}`;

export function makeWorld() {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 24), new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, uniforms:{ ...P, t:U.t },
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;${NOISE}${SKY}
void main(){vec3 v=normalize(d);v.y=abs(v.y);vec3 k=sky(v);
vec2 q=v.xz/(v.y+.16);float cl=vn(q*vec2(1.1,3.4)+vec2(t*.012,0.))*.6+vn(q*vec2(2.7,8.)-vec2(t*.02,0.))*.4;cl=smoothstep(.52,.86,cl)*smoothstep(.02,.12,v.y)*smoothstep(.62,.2,v.y);
k=mix(k,mix(mid,hor+sunC*sunI*.25,.62),cl*.55);
float s=dot(v,sunD),m=dot(v,moonD);k=mix(k,sunC*1.15+vec3(.12,.1,.04),smoothstep(.99745,.99775,s)*step(.03,sunI));
float mo=smoothstep(.99875,.99895,m)*moonI;float cr=.82+.18*vn((v.xy-moonD.xy)*70.);k=mix(k,vec3(.86,.97,.9)*cr,mo);
vec2 sp=vec2(atan(v.z,v.x)*60.,v.y*70.);vec2 id=floor(sp);float r=hash(id);vec2 o=fract(sp)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.6;
k+=star*step(.9,r)*smoothstep(.09+.05*hash(id+1.),0.,length(o))*(.55+.45*sin(t*1.5+r*400.))*smoothstep(.06,.25,v.y)*(1.-mo)*(1.-cl);
gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}` }));
  dome.renderOrder = -2; dome.frustumCulled = false;

  // Kruhová hladina s hustší sítí u kamery.
  const R = 64, S = 96, pos = [], idx = [];
  for (let i = 0; i <= R; i++) { const r = 2 * (Math.pow(1.092, i) - 1); for (let j = 0; j < S; j++) { const a = j / S * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const isles = Array.from({ length:7 }, () => new THREE.Vector3(0, 999, 0));
  const sea = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent:true, side:THREE.DoubleSide, uniforms:{ ...P, t:U.t, amp:U.amp, isles:{ value:isles } },
    vertexShader:`uniform float t,amp;varying vec3 w;varying vec2 g;
void main(){vec4 p=modelMatrix*vec4(position,1.);float a=p.x*.22+t*.9,b=p.z*.31-t*1.1+p.x*.1,e=(p.x+p.z)*.17+t*.6;
p.y+=amp*(sin(a)+.6*sin(b)+.4*sin(e));g=amp*vec2(.22*cos(a)+.06*cos(b)+.068*cos(e),.186*cos(b)+.068*cos(e));w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform vec3 deep;uniform vec3 isles[7];uniform float amp,far;varying vec3 w;varying vec2 g;${NOISE}${SKY}
float hh(vec2 p){return vn(p*.55+vec2(t*.35,t*.2))+.5*vn(p*1.5-vec2(t*.5,-t*.35))+.22*vn(p*3.9+vec2(t*.9,t*.4));}
void main(){vec3 e=cameraPosition-w;float d=length(e);vec3 V=e/d;vec2 p=w.xz;
float k=.26*(1.+amp)/(1.+d*.012),h0=hh(p);vec2 r=vec2(hh(p+vec2(.12,0.))-h0,hh(p+vec2(0.,.12))-h0)/.12*k;
vec3 N=normalize(vec3(-g.x-r.x,1.,-g.y-r.y)),Q=reflect(-V,N);Q.y=abs(Q.y)+.01;Q=normalize(Q);
float f=.05+.95*pow(1.-max(dot(N,V),0.),4.);vec3 col=mix(deep*(.8+.35*h0),sky(Q),clamp(f+.1,0.,1.));
float s=max(dot(Q,sunD),0.),m=max(dot(Q,moonD),0.);col+=sunC*sunI*(2.6*pow(s,420.)+.5*pow(s,70.));col+=vec3(.7,1.,.9)*moonI*(2.*pow(m,600.)+.35*pow(m,90.));
float fo=0.,sh=0.;for(int i=0;i<7;i++){float q=length(p-isles[i].xy)-isles[i].z;if(q<4.){float n=vn(p*1.4+t*.3);fo=max(fo,smoothstep(.5,.0,abs(q-.2-n*1.1-.3*sin(t*.8)))*.8);sh=max(sh,smoothstep(3.6,-1.2,q));}}
col=mix(col,mix(deep*2.4+vec3(0.,.06,.07),hor,.18),sh*.42);col=mix(col,mix(hor,vec3(1.),.62),fo*.62);
float fg=smoothstep(70.*far,300.*far,d);col=mix(col,mix(hor,mid,.12)+sunC*sunI*.3*pow(max(dot(-V,sunD),0.),60.),fg);
gl_FragColor=vec4(col,mix(.82,1.,max(max(smoothstep(20.,120.,d),fo),sh*.7)));
#include <colorspace_fragment>
}` }));
  sea.frustumCulled = false; sea.renderOrder = 1;
  g.add(dome, sea, sunLight, sunLight.target, fillLight, fillLight.target, hemi);
  return { group:g, fog, isles, follow(cam) { dome.position.copy(cam.position); sea.position.set(cam.position.x, 0, cam.position.z); for (const l of [sunLight, fillLight]) { l.target.position.copy(cam.position); l.position.add(cam.position); } } };
}

// Materiály: jeden na barvu, s teplým obrysem od obzoru.
const cache = new Map();
function rim(m) {
  m.onBeforeCompile = s => { s.uniforms.uRim = RIM; s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=uRim*(.25+diffuseColor.rgb)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);\n#include <opaque_fragment>'); };
  return m;
}
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!cache.has(key)) cache.set(key, rim(new THREE.MeshLambertMaterial({ color, flatShading:true, ...o })));
  return cache.get(key);
}
export const freshMat = o => rim(new THREE.MeshLambertMaterial(o));
export const glowMat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

const mesh = (geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); return q; };
const M = m => typeof m === 'string' ? mat(m) : m;
export const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), M(m), x, y, z);
export const ball = (r, m, x, y, z, q = 20) => mesh(new THREE.SphereGeometry(r, q, Math.round(q * .7)), M(m), x, y, z);
export const cyl = (a, b, h, m, x, y, z, q = 14) => mesh(new THREE.CylinderGeometry(a, b, h, q), M(m), x, y, z);
export const cone = (r, h, m, x, y, z, q = 7) => mesh(new THREE.ConeGeometry(r, h, q), M(m), x, y, z);
export const group = (...a) => { const g = new THREE.Group(); g.add(...a); return g; };
export const tube = (pts, r, m, closed = false, seg = pts.length * 8) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed, 'catmullrom', .2), seg, r, 7, closed), M(m));

export function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x;
}
const glowTex = canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
export function glow(color, size, x = 0, y = 0, z = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowTex, color, blending:THREE.AdditiveBlending, depthWrite:false, transparent:true, fog:false }));
  s.scale.setScalar(size); s.position.set(x, y, z); s.renderOrder = 3; return s;
}
export const rand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Základ ostrova: rovná plocha nahoře, členitý břeh a skála pod hladinou.
export function island(r, grass, sand, seed, h = 1.3) {
  const rnd = rand(seed), S = 44, prof = [[0, h], [.5, h], [.9, h], [.98, h * .82], [1.08, h * .3], [1.2, -.3], [1.34, -2.6]], wob = Array.from({ length:S }, () => rnd()), pos = [], col = [];
  const A = new THREE.Color(grass), B = new THREE.Color(sand), D = B.clone().multiplyScalar(.45), pt = (i, j) => { const a = j / S * Math.PI * 2, n = i > 1 ? (wob[j % S] - .5) * .09 + Math.sin(a * 3 + seed) * .05 : 0; return [Math.cos(a) * r * (prof[i][0] + n * (i > 1)), prof[i][1] + (i > 2 && i < 6 ? (wob[(j * 7 + i) % S] - .5) * .35 : 0), Math.sin(a) * r * (prof[i][0] + n * (i > 1))]; };
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < S; j++) {
    const a = pt(i, j), b = pt(i, j + 1), e = pt(i + 1, j), f = pt(i + 1, j + 1), k = (i < 3 ? A : i < 5 ? B : D).clone().multiplyScalar(.94 + rnd() * .12);
    for (const v of [a, b, e, b, f, e]) { pos.push(...v); col.push(k.r, k.g, k.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, freshMat({ vertexColors:true, flatShading:true }));
}
export const tree = (x, y, z, s = 1, g = '#2f7d4f') => { const t = group(cyl(.12, .18, .7, '#6b4630', 0, .35, 0, 6), cone(.8, 1.3, g, 0, 1.2, 0), cone(.6, 1.1, g, 0, 1.9, 0)); t.position.set(x, y, z); t.scale.setScalar(s); return t; };
