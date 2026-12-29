// Záře, závěrečné ladění barev a částice.
import { THREE } from './svet.js';

export function makePost(R) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(tri); q.frustumCulled = false; const sc = new THREE.Scene(); sc.add(q);
  const mk = (f, u, o = {}) => new THREE.ShaderMaterial({ uniforms:{ s:{ value:null }, px:{ value:new THREE.Vector2() }, ...u }, depthTest:false, depthWrite:false, vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader:'uniform sampler2D s;uniform vec2 px;varying vec2 v;' + f, ...o });
  const pick = 'vec3 lim(vec3 c){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(1.15,2.8,l);}';
  const down0 = mk(pick + 'void main(){vec3 c=lim(texture2D(s,v).rgb)*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=lim(texture2D(s,v+o*px).rgb);}gl_FragColor=vec4(c/8.,1.);}');
  const down = mk('void main(){vec3 c=texture2D(s,v).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(s,v+o*px).rgb;}gl_FragColor=vec4(c/8.,1.);}');
  const up = mk('void main(){vec3 c=vec3(0.);c+=texture2D(s,v+vec2(-2.,0.)*px).rgb+texture2D(s,v+vec2(2.,0.)*px).rgb+texture2D(s,v+vec2(0.,2.)*px).rgb+texture2D(s,v+vec2(0.,-2.)*px).rgb;c+=2.*(texture2D(s,v+vec2(-1.,1.)*px).rgb+texture2D(s,v+vec2(1.,1.)*px).rgb+texture2D(s,v+vec2(1.,-1.)*px).rgb+texture2D(s,v+vec2(-1.,-1.)*px).rgb);gl_FragColor=vec4(c/12.,1.);}', {}, { blending:THREE.AdditiveBlending, transparent:true });
  // Paprsky: jasná místa se rozmažou směrem od slunce, takže je lodě a maják zastíní.
  const ray = mk('uniform vec2 c;uniform float asp;void main(){vec2 d=(c-v)/26.,p=v;vec3 o=vec3(0.);float w=1.;for(int i=0;i<26;i++){p+=d;vec3 q=texture2D(s,clamp(p,.001,.999)).rgb;float r=length((p-c)*vec2(asp,1.));o+=min(q,vec3(3.))*w*smoothstep(.3,.02,r);w*=.965;}gl_FragColor=vec4(o/26.,1.);}', { c:{ value:new THREE.Vector2() }, asp:{ value:1 } });
  const fin = mk(`uniform sampler2D b,ry;uniform float k,t,asp,rk;uniform vec3 rc;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 tone(vec3 c){float p=max(c.r,max(c.g,c.b));if(p<.74)return c;float d=.26,n=1.-d*d/(p+d-.74);c*=n/p;return mix(c,vec3(n),1.-1./(.12*(p-n)+1.));}
void main(){vec3 c=texture2D(s,v).rgb;c+=texture2D(b,v).rgb*k;c+=texture2D(ry,v).rgb*rc*rk;vec2 q=(v-.5)*vec2(min(asp,1.3),1.1);c*=1.-.3*smoothstep(.34,.98,length(q));
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.05);c=mix(c,c*vec3(.93,1.,1.09),.5*smoothstep(.35,.0,l));c=max(c-.007,0.);c=pow(c,vec3(1.1))*1.07;c=tone(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h(v*917.+t)-.5)*.014,1.);}`, { b:{ value:null }, ry:{ value:null }, rk:{ value:0 }, rc:{ value:new THREE.Color('#fff') }, k:{ value:.55 }, t:{ value:0 }, asp:{ value:1 } });
  const sun = new THREE.Vector3(); let main, rays, mips = [], bloom = true; const run = (m, src, dst) => { q.material = m; m.uniforms.s.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); R.setRenderTarget(dst); R.render(sc, cam); };
  return {
    prepare(into) { for (const m of [down0, down, up, ray]) { q.material = m; into(() => R.compile(sc, cam)); } q.material = fin; R.compile(sc, cam); }, // poslední krok kreslí rovnou na plátno
    resize(w, h, ms, bl) { main?.dispose(); rays?.dispose(); mips.forEach(m => m.dispose()); bloom = bl; rays = bl ? new THREE.WebGLRenderTarget(Math.max(2, w >> 2), Math.max(2, h >> 2), { type:THREE.HalfFloatType, depthBuffer:false }) : null; ray.uniforms.asp.value = w / h; main = new THREE.WebGLRenderTarget(w, h, { type:THREE.HalfFloatType, samples:ms }); mips = []; let a = w, b = h; for (let i = 0, n = Math.max(5, Math.round(Math.log2(Math.min(w, h * 1.6)) - 3.4)); i < (bl ? n : 0); i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); mips.push(new THREE.WebGLRenderTarget(a, b, { type:THREE.HalfFloatType, depthBuffer:false })); } fin.uniforms.asp.value = w / h; },
    render(scene, camera, t, light) { // light: { dir, k, color } směr, síla a barva slunce nebo měsíce
      R.setRenderTarget(main); R.clear(); R.render(scene, camera); const auto = R.autoClear; R.autoClear = false;
      if (bloom) { run(down0, main, mips[0]); for (let i = 1; i < mips.length; i++) run(down, mips[i - 1], mips[i]); for (let i = mips.length - 1; i > 0; i--) run(up, mips[i], mips[i - 1]); }
      let rk = 0; if (bloom && light && light.k > .02) { sun.copy(camera.position).addScaledVector(light.dir, 400).applyMatrix4(camera.matrixWorldInverse); if (sun.z < 0) { sun.applyMatrix4(camera.projectionMatrix); const r = Math.max(Math.abs(sun.x), Math.abs(sun.y)); rk = light.k * (1 - THREE.MathUtils.smoothstep(r, .9, 1.35)); if (rk > .01) { ray.uniforms.c.value.set(sun.x * .5 + .5, sun.y * .5 + .5); run(ray, mips[1], rays); fin.uniforms.rc.value.copy(light.color); } } } fin.uniforms.rk.value = rk; fin.uniforms.ry.value = rays?.texture || null;
      fin.uniforms.b.value = bloom ? mips[0].texture : null; fin.uniforms.k.value = bloom ? .69 / mips.length : 0; fin.uniforms.t.value = t % 10; run(fin, main, null); R.autoClear = auto;
    } };
}

// Částice: jeden zásobník pro jiskry a záři, druhý pro kouř a pěnu.
function pool(n, add) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 4), Z = new Float32Array(n), L = Array.from({ length:n }, () => ({ k:1, len:1 })); let at = 0, live = 0;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('col', new THREE.BufferAttribute(C, 4)); g.setAttribute('siz', new THREE.BufferAttribute(Z, 1));
  const m = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ h:{ value:800 } }, vertexShader:'attribute vec4 col;attribute float siz;varying vec4 k;uniform float h;void main(){k=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(siz*h/-p.z,h*.4);}',
    fragmentShader:`varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=${add ? 'pow(1.-d,2.2)' : 'smoothstep(1.,.25,d)'};gl_FragColor=vec4(k.rgb${add ? '*k.a*a,0.' : ',k.a*a'});}`, ...(add ? { blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneFactor } : {}) });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = add ? 5 : 4; const c = new THREE.Color();
  return { o, m, emit(x, y, z, vx, vy, vz, color, size, len, { grav = 0, drag = 1, grow = 0, a = 1, hot = 1 } = {}) { const q = L[at]; at = (at + 1) % n; c.set(color); Object.assign(q, { x, y, z, vx, vy, vz, r:c.r * hot, g:c.g * hot, b:c.b * hot, size, len, k:0, grav, drag, grow, a }); live = 1; },
    tick(dt) { if (!live) return; live = 0; for (let i = 0; i < n; i++) { const q = L[i]; if (q.k >= 1) { Z[i] = 0; continue; } live = 1; q.k += dt / q.len; const f = Math.exp(-q.drag * dt); q.vx *= f; q.vz *= f; q.vy = q.vy * f - q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; P[i * 3] = q.x; P[i * 3 + 1] = q.y; P[i * 3 + 2] = q.z; const e = Math.max(0, 1 - q.k); C[i * 4] = q.r; C[i * 4 + 1] = q.g; C[i * 4 + 2] = q.b; C[i * 4 + 3] = q.a * e * Math.min(1, q.k * 12); Z[i] = q.size * (1 + q.grow * q.k); } for (const k of ['position', 'col', 'siz']) g.attributes[k].needsUpdate = true; } };
}
export const sparks = pool(420, true), smoke = pool(260, false);
export function splash(x, z, p = 1) { for (let i = 0; i < 26 * p; i++) { const a = Math.random() * 6.28, s = (1.4 + Math.random() * 3.4) * p; smoke.emit(x + Math.cos(a) * .9, .1, z + Math.sin(a) * .6, Math.cos(a) * s, 3 + Math.random() * 6 * p, Math.sin(a) * s, '#fff0e0', .16 + Math.random() * .3, .7 + Math.random() * .6, { grav:13, drag:.4, grow:.6, a:.75 }); } }
export function burst(x, y, z, color, n = 20, sp = 5, size = .3) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.acos(Math.random() * 2 - 1), s = sp * (.4 + Math.random() * .8); sparks.emit(x, y, z, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s, color, size * (.5 + Math.random()), .4 + Math.random() * .7, { grav:3, drag:1.6, hot:3 }); } }
