/* Společný základ 3D kapitol: WebGL2 bez knihoven, kamera, příběh, živá rovnice, zvuk.
   Prvky stránky mají předponu t-. Hlavní stránka volá E3.has / show / hide. */
window.E3 = (() => {
const $ = i => document.getElementById('t-' + i), TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const num = (x, n = 0) => x.toLocaleString('cs-CZ', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const E = { scenes: [], TAU, clamp, mix, ss, num, norm, cross, dot, add, W: 1, H: 1, dark: 0, sky: [1, 1, 1], eye: [0, 0, 0], ax: {}, clock: 0, mode: 'story', step: 0, st: 0, playing: !calm, sOn: false, au: null };
const cv = $('cv'), gl = E.gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });

/* ---------- WebGL ---------- */
const COMMON = `#version 300 es
precision highp float;precision highp sampler2D;`;
E.ENV = `const vec3 L=vec3(.4867,.8112,.3244);
vec3 env(vec3 d,vec3 sky){float up=d.y*.5+.5;vec3 c=mix(sky*.45,mix(sky,vec3(1.),.55),smoothstep(.2,1.,up));
float w=smoothstep(.34,.28,abs(d.x-.35))*smoothstep(.3,.24,abs(d.z-.1))*step(.2,d.y);return c+w*.75;}`;
E.prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, COMMON + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
const buf = E.buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
E.mesh = (verts, size, idx) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(new Float32Array(verts)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0); buf(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { v, n: idx.length }; };
E.gridIdx = (a, b) => { const o = []; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const p = i * (b + 1) + j, q = p + b + 1; o.push(p, q, p + 1, p + 1, q, q + 1); } return o; };
E.drawMesh = m => { gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
const G = {}, GLYPH = ['γ', 'e', 'W', 't', 'u', 'd', 'd̄', 'm', 'e⁻', 'e⁺', 'W⁺', 'W⁻', 'ν', 'ν̄', 'ū', 'H', '−1'];
E.glyph = c => GLYPH.indexOf(c);
function initGL() {
  G.bg = E.prog(`out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,.9999,1.);}`,
    `in vec2 q;uniform vec3 uSky;uniform float uDark;out vec4 o;void main(){float d=distance(q,vec2(.5,.52));o=vec4(mix(mix(uSky,vec3(1.),mix(.42,.1,uDark)),uSky*mix(.86,.55,uDark),smoothstep(.05,.8,d)),1.);}`);
  G.ball = E.prog(`layout(location=0)in vec3 a;uniform mat4 uVP;uniform vec4 uS;out vec3 vN;out vec3 vP;void main(){vN=a;vP=a*uS.w+uS.xyz;gl_Position=uVP*vec4(vP,1.);}`,
    `in vec3 vN;in vec3 vP;uniform vec3 uEye,uCol,uSky,uRing;uniform float uEmi,uAnti,uSoft;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP),R=reflect(-V,N);float d=max(dot(N,L),0.),w=N.y*.5+.5,f=max(dot(N,V),0.);vec3 b=uCol;
if(uAnti>.5)b=mix(b,uRing,smoothstep(.44,.5,f)*smoothstep(.84,.78,f));vec3 c=b*(.32+.3*w+.6*d);
float fr=.05+.95*pow(1.-f,4.);float hl=max(dot(N,normalize(L+V)),0.);c+=env(R,uSky)*fr*.55;c+=vec3(1.)*mix(pow(hl,90.)*.9,pow(hl,7.)*.2,uSoft);c=mix(c,b*1.05+.05,uEmi);o=vec4(c,1.);}`);
  G.strip = E.prog(`layout(location=0)in vec4 a;uniform mat4 uVP;out float v;void main(){v=a.w;gl_Position=uVP*vec4(a.xyz,1.);}`, `in float v;uniform vec3 uCol;out vec4 o;void main(){o=vec4(uCol,v);}`);
  G.floor = E.prog(`uniform mat4 uVP;uniform vec4 uF;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=uVP*vec4(uF.x+q.x*uF.w,uF.y,uF.z+q.y*uF.w,1.);}`, `in vec2 q;uniform float uDark,uK;out vec4 o;void main(){float d=length(q+vec2(.02,.015));o=vec4(vec3(.02,.03,.08),(1.-smoothstep(.1,.9,d))*uK*mix(1.,1.45,uDark));}`);
  G.spr = E.prog(`uniform mat4 uVP;uniform vec4 uS;uniform float uAsp,uIx;out vec2 q,t;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;t=vec2((mod(uIx,16.)+q.x*.5+.5)/16.,(floor(uIx/16.)+.5-q.y*.5)/2.);vec4 p=uVP*vec4(uS.xyz,1.);p.xy+=q*uS.w*vec2(1./uAsp,1.);gl_Position=p;}`,
    `in vec2 q,t;uniform sampler2D uT;uniform float uIx;uniform vec4 uCol;out vec4 o;void main(){if(uIx<0.){float d=length(q);o=vec4(uCol.rgb,uCol.a*pow(max(1.-d,0.),2.2));}else o=vec4(uCol.rgb,uCol.a*texture(uT,t).a);}`);
  const sv = [], A = 28, B = 40; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const p = i / A * Math.PI, q = j / B * TAU; sv.push(Math.sin(p) * Math.cos(q), Math.cos(p), Math.sin(p) * Math.sin(q)); } G.sph = E.sph = E.mesh(sv, 3, E.gridIdx(A, B));
    G.tube = E.prog(`layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec3 uA,uB,uU,uV;uniform float uR,uTime;out vec3 vN;out vec3 vP;out float vT;void main(){vec3 n=cos(a.y)*uU+sin(a.y)*uV;float l=distance(uA,uB),w=1.+.09*sin(a.x*l*16.-uTime*5.);vN=n;vT=a.x*l;vP=mix(uA,uB,a.x)+n*uR*w;gl_Position=uVP*vec4(vP,1.);}`,
      `in vec3 vN;in vec3 vP;in float vT;uniform vec3 uEye,uSky;uniform float uTime,uHot,uDark;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float f=max(dot(N,V),0.),fr=pow(1.-f,2.);float b=.5+.5*sin(vT*38.-uTime*9.);vec3 c=mix(vec3(1.,.86,.72),vec3(1.,.95,.45),uHot);c=mix(c,vec3(1.),b*.35);c+=env(reflect(-V,N),uSky)*fr*.4+pow(max(dot(N,normalize(L+V)),0.),60.);o=vec4(c,clamp(.26+.5*fr+.16*b+uHot*.22,0.,.95));}`);
    G.shell = E.prog(`layout(location=0)in vec3 a;uniform mat4 uVP;uniform vec4 uS;uniform float uTime;out vec3 vN;out vec3 vP;void main(){vec3 n=a;float w=1.+.018*sin(a.x*7.+uTime*1.7)+.018*sin(a.y*8.-uTime*1.3+a.z*5.);vN=n;vP=uS.xyz+a*uS.w*w;gl_Position=uVP*vec4(vP,1.);}`,
      `in vec3 vN;in vec3 vP;uniform vec3 uEye,uSky;uniform float uA,uDark;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float f=abs(dot(N,V)),fr=pow(1.-f,2.4);vec3 c=mix(uSky,vec3(1.,.95,.88),.55+.35*fr)+pow(max(dot(N,normalize(L+V)),0.),70.)*.8;o=vec4(c,uA*(.10+.62*fr+pow(max(dot(N,normalize(L+V)),0.),70.)*.6));}`);
  const tv = [], TA = 26, TC = 18; for (let i = 0; i <= TA; i++) for (let j = 0; j <= TC; j++) tv.push(i / TA, j / TC * TAU); G.tubeM = E.mesh(tv, 2, E.gridIdx(TA, TC));
  G.pipe = E.prog(`layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec3 uA,uB,uU,uV,uW;uniform float uR,uTap;out vec3 vN;out vec3 vP;out float vT;
void main(){vec3 d=uB-uA;float l=length(d),e=clamp(min(a.x,1.-a.x)*l/.14,0.,1.),p=a.x*l*uW.y-uW.z;d/=max(l,1e-4);vec3 T=normalize(d+uU*uW.x*e*uW.y*cos(p)),n=cos(a.y)*uU+sin(a.y)*uV;n=normalize(n-T*dot(n,T));vN=n;vT=a.x*l;vP=mix(uA,uB,a.x)+uU*uW.x*e*sin(p)+n*uR*mix(1.,1.-a.x,uTap);gl_Position=uVP*vec4(vP,1.);}`,
    `in vec3 vN;in vec3 vP;in float vT;uniform vec3 uEye,uSky;uniform vec4 uCol,uClip;out vec4 o;${E.ENV}
void main(){if(uClip.z>0.&&fract(vT*uClip.z)>.58)discard;float a=uCol.a;if(uClip.y>.5){bool g=vP.x>uClip.x;if(g!=(uClip.y>1.5))discard;if(g)a*=uClip.w;}
vec3 N=normalize(vN),V=normalize(uEye-vP);float d=max(dot(N,L),0.),f=max(dot(N,V),0.);vec3 c=uCol.rgb*(.38+.3*(N.y*.5+.5)+.5*d);c+=env(reflect(-V,N),uSky)*pow(1.-f,4.)*.4+pow(max(dot(N,normalize(L+V)),0.),40.)*.45;if(uClip.y>.5)c+=vec3(1.,.9,.6)*exp(-pow((vP.x-uClip.x)/.03,2.));o=vec4(c,a);}`);
  const pv = [], PA = 96, PC = 10; for (let i = 0; i <= PA; i++) for (let j = 0; j <= PC; j++) pv.push(i / PA, j / PC * TAU); G.pipeM = E.mesh(pv, 2, E.gridIdx(PA, PC)); const rv = []; for (let i = 0; i < 2; i++) for (let j = 0; j <= 22; j++) rv.push(i, j / 22 * TAU); G.ringM = E.mesh(rv, 2, E.gridIdx(1, 22));
  G.box = E.prog(`layout(location=0)in vec3 a;uniform mat4 uVP;uniform vec3 uC,uH;out vec3 vP;void main(){vP=uC+a*uH;gl_Position=uVP*vec4(vP,1.);}`,
    `in vec3 vP;uniform vec3 uEye,uSky,uCol;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP))),V=normalize(uEye-vP);if(dot(N,V)<0.)N=-N;vec3 c=uCol*(.42+.26*(N.y*.5+.5)+.55*max(dot(N,L),0.))+env(reflect(-V,N),uSky)*pow(1.-max(dot(N,V),0.),4.)*.35;o=vec4(c,1.);}`);
  G.boxM = E.mesh([-1, -1, -1, 1, -1, -1, 1, 1, -1, -1, 1, -1, -1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1], 3, [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 2, 3, 7, 2, 7, 6, 1, 2, 6, 1, 6, 5, 0, 4, 7, 0, 7, 3]);
  G.pane = E.prog(`uniform mat4 uVP;uniform vec4 uS;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=uVP*vec4(uS.x,uS.y+q.x*uS.z,q.y*uS.w,1.);}`,
    `in vec2 q;uniform float uDark;out vec4 o;void main(){vec2 e=abs(q);float m=max(e.x,e.y),b=smoothstep(.965,.985,m);vec2 g=q*5.;vec2 l=1.-smoothstep(vec2(0.),vec2(1.3),abs(fract(g-.5)-.5)/fwidth(g));float s=smoothstep(.0,.5,.5-abs(q.x+q.y*.6-.35));o=vec4(vec3(1.),.13+.12*max(l.x,l.y)+.6*b+.10*s);}`);
  G.boo = E.prog(`layout(location=0)in vec2 a;uniform mat4 uVP;uniform vec4 uS;uniform vec3 uU,uV;uniform float uTime;out vec3 vN;out vec3 vP;
void main(){float s=clamp((a.x-.45)/.55,0.,1.),p=min(a.x/.45,1.)*1.5708,r=sin(p)*(1.+.10*s),y=cos(p)-1.25*s+.13*s*s*sin(5.*a.y+uTime*3.);r*=1.+.05*s*sin(5.*a.y+uTime*3.+1.);vec3 h=cos(a.y)*uU+sin(a.y)*uV;vN=normalize(h*sin(p)+vec3(0.,cos(p),0.));vP=uS.xyz+(h*r+vec3(0.,y,0.))*uS.w;gl_Position=uVP*vec4(vP,1.);}`,
    `in vec3 vN;in vec3 vP;uniform vec3 uEye,uSky;uniform float uA;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);if(dot(N,V)<0.)N=-N;float f=max(dot(N,V),0.),r=pow(1.-f,2.);vec3 c=vec3(.93,.95,1.)*(.55+.25*(N.y*.5+.5)+.35*max(dot(N,L),0.))+env(reflect(-V,N),uSky)*r*.35+pow(max(dot(N,normalize(L+V)),0.),50.)*.5;o=vec4(c,uA*(.72+.28*r));}`);
  const bv = [], BA = 30, BC = 40; for (let i = 0; i <= BA; i++) for (let j = 0; j <= BC; j++) bv.push(i / BA, j / BC * TAU); G.booM = E.mesh(bv, 2, E.gridIdx(BA, BC));
  G.pie = E.prog(`layout(location=0)in vec3 a;uniform mat4 uVP;uniform vec4 uS;out vec3 vN;out vec3 vP;void main(){vN=a;vP=a*uS.w+uS.xyz;gl_Position=uVP*vec4(vP,1.);}`,
    `in vec3 vN;in vec3 vP;uniform vec3 uEye,uSky,uP,uC0,uC1,uC2,uRt,uUp;out vec4 o;${E.ENV}
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);float g=fract(atan(dot(N,uRt),dot(N,uUp))/6.28318+1.);vec3 b=g<uP.x?uC0:g<uP.x+uP.y?uC1:uC2;float f=max(dot(N,V),0.),hl=max(dot(N,normalize(L+V)),0.);vec3 c=b*(.42+.3*(N.y*.5+.5)+.5*max(dot(N,L),0.))+env(reflect(-V,N),uSky)*(.05+.95*pow(1.-f,4.))*.5+pow(hl,9.)*.16;o=vec4(c,1.);}`);
  const lv = [], LA = 9, LB = 14; for (let i = 0; i <= LA; i++) for (let j = 0; j <= LB; j++) { const p = i / LA * Math.PI, q = j / LB * TAU; lv.push(Math.sin(p) * Math.cos(q), Math.cos(p), Math.sin(p) * Math.sin(q)); } G.low = E.mesh(lv, 3, E.gridIdx(LA, LB));
  G.data = new Float32Array(8 * 900); G.dynV = gl.createVertexArray(); gl.bindVertexArray(G.dynV); G.dyn = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.dyn); gl.bufferData(gl.ARRAY_BUFFER, G.data.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); G.none = gl.createVertexArray(); gl.bindVertexArray(null);
  const a = document.createElement('canvas'); a.width = 2048; a.height = 256; const x = a.getContext('2d'), fn = z => x.font = `700 ${z}px "Familjen Grotesk",system-ui,sans-serif`; fn(100); x.textAlign = 'center'; x.textBaseline = 'middle'; GLYPH.forEach((q, i) => { fn(100); const w = x.measureText(q).width; if (w > 112) fn(100 * 112 / w); x.fillText(q, 64 + i % 16 * 128, 68 + (i >> 4) * 128); });
  G.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.BLEND); E.blend(0); for (const s of E.scenes) s.gl(E);
}
E.blend = add => gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
const VP = new Float32Array(16);
E.use = o => { gl.useProgram(o.p); const u = o.u; if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP); if (u.uEye) gl.uniform3fv(u.uEye, E.eye); if (u.uSky) gl.uniform3fv(u.uSky, E.sky); if (u.uDark) gl.uniform1f(u.uDark, E.dark); if (u.uTime) gl.uniform1f(u.uTime, E.clock); return u; };
E.backdrop = () => { gl.viewport(0, 0, cv.width, cv.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); E.use(G.bg); gl.bindVertexArray(G.none); gl.drawArrays(gl.TRIANGLES, 0, 3); };
E.floor = (x, y, z, s, k) => { gl.disable(gl.DEPTH_TEST); const u = E.use(G.floor); gl.uniform4f(u.uF, x, y, z, s); gl.uniform1f(u.uK, k); gl.bindVertexArray(G.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); };
E.strip = (pts, col) => { const n = Math.min(pts.length, G.data.length); for (let i = 0; i < n; i++) G.data[i] = pts[i]; gl.bindVertexArray(G.dynV); gl.bindBuffer(gl.ARRAY_BUFFER, G.dyn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.data, 0, n); const u = E.use(G.strip); gl.uniform3fv(u.uCol, col); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n / 4); };
E.sphere = (p, r, col, emi = 0, ring = null, soft = 0) => { const u = E.use(G.ball); gl.uniform4f(u.uS, p[0], p[1], p[2], r); gl.uniform3fv(u.uCol, col); gl.uniform1f(u.uEmi, emi); gl.uniform1f(u.uAnti, ring ? 1 : 0); gl.uniform1f(u.uSoft, soft); gl.uniform3fv(u.uRing, ring || col); E.drawMesh(G.sph); };
E.sprite = (p, size, ix, col) => { const u = E.use(G.spr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.uniform1i(u.uT, 0); gl.uniform4f(u.uS, p[0], p[1], p[2], size); gl.uniform1f(u.uAsp, E.W / E.H); gl.uniform1f(u.uIx, ix); gl.uniform4fv(u.uCol, col); gl.bindVertexArray(G.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
E.rope = (a, b, hot) => { const d = add(b, a, -1), l = Math.hypot(...d); if (l < .05) return; const w = norm(d), U = norm(cross(w, Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), V = cross(w, U), n = Math.min(150, 24 + (l * 95 | 0)), pts = []; for (let i = 0; i <= n; i++) { const t = i / n, h = t * l * 52 - E.clock * 5, R = .036 * Math.min(1, t * 8, (1 - t) * 8); pts.push(add(add(add(a, d, t), U, Math.cos(h) * R), V, Math.sin(h) * R)); } E.ribbon(pts, .0085, .95, mix(0, 1, hot) > .5 ? [.75, .16, .05] : [.42, .1, .06]); const u = E.use(G.tube); gl.uniform3fv(u.uA, a); gl.uniform3fv(u.uB, b); gl.uniform3fv(u.uU, U); gl.uniform3fv(u.uV, V); gl.uniform1f(u.uR, .064); gl.uniform1f(u.uHot, hot); E.drawMesh(G.tubeM); };
E.shell = (c, R, al) => { const u = E.use(G.shell); gl.uniform4f(u.uS, ...c, R); gl.uniform1f(u.uA, al); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); E.drawMesh(G.sph); gl.cullFace(gl.BACK); E.drawMesh(G.sph); gl.disable(gl.CULL_FACE); };
/* trubka: wave = [výchylka, hustota vln, fáze], tap = kužel, clip = [x, 1 jen před / 2 jen za, čárkování, průhlednost za] */
E.pipe = (a, b, R, col, { wave = [0, 1, 0], tap = 0, clip = [0, 0, 0, 0], up = null, alpha = 1, low = 0 } = {}) => { const d = norm(add(b, a, -1)), U = up || norm(cross(d, Math.abs(d[2]) > .95 ? [0, 1, 0] : [0, 0, 1])), V = cross(d, U), u = E.use(G.pipe); gl.uniform3fv(u.uA, a); gl.uniform3fv(u.uB, b); gl.uniform3fv(u.uU, U); gl.uniform3fv(u.uV, V); gl.uniform3fv(u.uW, wave); gl.uniform1f(u.uR, R); gl.uniform1f(u.uTap, tap); gl.uniform4f(u.uCol, ...col, alpha); gl.uniform4fv(u.uClip, clip); E.drawMesh(low ? G.ringM : G.pipeM); };
E.box = (c, h, col) => { const u = E.use(G.box); gl.uniform3fv(u.uC, c); gl.uniform3fv(u.uH, h); gl.uniform3fv(u.uCol, col); E.drawMesh(G.boxM); };
E.pane = (x, y, h, w) => { const u = E.use(G.pane); gl.uniform4f(u.uS, x, y, h, w); gl.bindVertexArray(G.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
E.boo = (p, s, al) => { const u = E.use(G.boo), h = norm([E.ax.s[0], 0, E.ax.s[2]]); gl.uniform4f(u.uS, ...p, s); gl.uniform3fv(u.uU, h); gl.uniform3fv(u.uV, cross(h, [0, 1, 0])); gl.uniform1f(u.uA, al); E.drawMesh(G.booM); };
E.pie = (p, r, q, C, low) => { const u = E.use(G.pie); gl.uniform4f(u.uS, ...p, r); gl.uniform3fv(u.uP, q); gl.uniform3fv(u.uC0, C[0]); gl.uniform3fv(u.uC1, C[1]); gl.uniform3fv(u.uC2, C[2]); gl.uniform3fv(u.uRt, E.ax.s); gl.uniform3fv(u.uUp, E.ax.u); E.drawMesh(low ? G.low : G.sph); };
/* popisek v prostoru */
const LB = []; let ln = 0;
E.label = (t, p, dy = 0, al = 1) => { const [x, y] = E.project(p); let e = LB[ln]; if (!e) { e = LB[ln] = document.createElement('span'); $('lab').append(e); } ln++; if (e.textContent !== t) e.textContent = t; const w = e.offsetWidth / 2 + 6; e.style.transform = `translate(${clamp(x, w, E.W - w).toFixed(1)}px,${(y + dy).toFixed(1)}px) translate(-50%,-50%)`; e.style.opacity = al.toFixed(2); };
const labels = f => { ln = 0; f(); for (let i = ln; i < LB.length; i++) LB[i].style.opacity = 0; };
E.toward = (p, d) => add(p, norm(add(E.eye, p, -1)), d);
E.ink = () => E.dark ? [.96, .95, .93] : [.08, .075, .1];
/* stuha podél lomené čáry, natočená ke kameře */
E.ribbon = (pts, w, al, col) => { const a = [], n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], d = add(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)], -1), s = norm(cross(d, add(E.eye, p, -1))), ww = typeof w === 'function' ? w(i / (n - 1)) : w, A = typeof al === 'function' ? al(i / (n - 1)) : al; a.push(...add(p, s, -ww), A, ...add(p, s, ww), A); } E.strip(a, col); };

/* ---------- kamera ---------- */
const TAN = Math.tan(.3), cam = E.cam = { az: 0, el: .4, w: 2, x: 0, y: 0, z: 0 }, goal = E.goal = { ...cam };
function view() {
  const asp = E.W / E.H, d = Math.max(cam.w / (TAN * asp), cam.w * (S.vf || .62) / TAN) + cam.w * .25, ce = Math.cos(cam.el), T = [cam.x, cam.y, cam.z];
  const e = E.eye = [T[0] + Math.cos(cam.az) * ce * d, T[1] + Math.sin(cam.el) * d, T[2] + Math.sin(cam.az) * ce * d];
  const f = norm(add(T, e, -1)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f), n = .1, F = 40, A = 1 / (TAN * asp), C = 1 / TAN, p = (F + n) / (n - F), q = 2 * F * n / (n - F), t = [-dot(s, e), -dot(u, e), dot(f, e)]; E.ax = { f, s, u, asp };
  VP.set([A * s[0], C * u[0], -p * f[0], f[0], A * s[1], C * u[1], -p * f[1], f[1], A * s[2], C * u[2], -p * f[2], f[2], A * t[0], C * t[1], p * t[2] + q, -t[2]]);
}
E.project = ([x, y, z]) => { const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; return [((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w * .5 + .5) * E.W, (.5 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w * .5) * E.H]; };
E.ray = (px, py) => { const nx = (px / E.W * 2 - 1) * TAN * E.ax.asp, ny = (1 - py / E.H * 2) * TAN; return norm([0, 1, 2].map(i => E.ax.f[i] + E.ax.s[i] * nx + E.ax.u[i] * ny)); };

/* ---------- zvuk a vibrace ---------- */
function audio() { const A = new (window.AudioContext || window.webkitAudioContext)(), m = A.createGain(); m.gain.value = 0; const lim = A.createDynamicsCompressor(); m.connect(lim); lim.connect(A.destination); const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return { A, m, nb }; }
E.voice = (out, type) => { const { A } = E.au, o = A.createOscillator(), g = A.createGain(); o.type = type; g.gain.value = 0; o.connect(g); g.connect(out); o.start(); return { f: o.frequency, g: g.gain }; };
E.noise = (out, q = 1.2) => { const { A, nb } = E.au, n = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); n.buffer = nb; n.loop = true; b.type = 'bandpass'; b.Q.value = q; g.gain.value = 0; n.connect(b); b.connect(g); g.connect(out); n.start(); return { f: b.frequency, g: g.gain }; };
E.to = (p, v, k = .06) => p.setTargetAtTime(v, E.au.A.currentTime, k);
E.hit = (f0, f1, vol, len, type = 'sine') => { if (!E.sOn) return; const { A, m } = E.au, t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(m); o.start(t); o.stop(t + len + .05); };
E.buzz = ms => { if (E.sOn && navigator.vibrate) try { navigator.vibrate(ms); } catch (_) { } };
function voices() { for (const s of E.scenes) if (s.voices && !s.vo) { s.out = E.au.A.createGain(); s.out.gain.value = 0; s.out.connect(E.au.m); s.vo = s.voices(E, s.out); } for (const s of E.scenes) if (s.out) E.to(s.out.gain, s === S ? 1 : 0, .08); }

const ICO = { pause: '<path d="M6 3v14M14 3v14"/>', play: '<path d="M5 3l12 7-12 7z" fill="currentColor"/>', again: '<path d="M4 10a6 6 0 101.8-4.3M4 3v4h4"/>' };
/* ---------- mluvený komentář: jedna nahrávka na každou část příběhu ---------- */
const HL = window.HLAS || {}, vx = typeof Audio === 'undefined' ? null : new Audio(), V = { on: false, key: '', done: true, bad: false, wait: false, busy: false, end: 0 };
try { V.on = !!vx && localStorage.getItem('rovnice-hlas') === '1'; } catch (_) { }
const pre = new Set(), vkey = () => S.id + '-' + (E.mode === 'free' ? 'f' : E.step), vlen = () => V.on && !V.bad && !V.wait && HL[V.key] ? HL[V.key][0] : 0;
function hush() { V.key = ''; V.done = true; if (vx && !vx.paused) vx.pause(); }
function speak() { hush(); if (!V.on || !vx) return; const k = vkey(); if (!HL[k]) return; Object.assign(V, { key: k, done: false, bad: false, wait: false, busy: false }); vx.src = 'hlas/' + k + '.mp3'; const n = HL[S.id + '-' + (E.step + 1)] ? S.id + '-' + (E.step + 1) : S.id + '-f'; if (E.mode === 'story' && !pre.has(n)) { pre.add(n); const p = document.createElement('link'); p.rel = 'prefetch'; p.href = 'hlas/' + n + '.mp3'; document.head.append(p); } }
/* volá se každý snímek: hlas běží, jen když běží příběh a stránka je vidět */
function voiceSync() {
  if (!vx || !V.key || V.done || V.bad) return; const go = on && E.playing && !document.hidden && V.on;
  if (go && vx.paused && !V.busy && !V.wait) { V.busy = true; vx.play().then(() => { V.busy = false; }, e => { V.busy = false; if (e.name === 'NotAllowedError') V.wait = true; else if (e.name !== 'AbortError') V.bad = true; }); }
  if (!go && !vx.paused) vx.pause();
}
if (vx) { vx.preload = 'auto'; vx.onended = () => { V.done = true; V.end = E.st; }; vx.onerror = () => { if (V.key) V.bad = true; }; /* prohlížeč zvuk povolí až při zvednutí prstu, dřívější pokus by se jen zamítl */ for (const n of ['pointerup', 'keyup', 'click']) addEventListener(n, () => { V.wait = false; }, true); }
const talking = () => !!vx && !!V.key && !V.done && !V.bad && !vx.paused, loud = () => E.sOn && E.playing ? talking() ? .2 : .5 : 0;
E.vx = vx; E.ICO = ICO; E.voiceOn = () => V.on; E.setVoice = v => { V.on = !!vx && !!v; try { localStorage.setItem('rovnice-hlas', V.on ? '1' : '0'); } catch (_) { } $('voi').setAttribute('aria-pressed', V.on); };
E.voiceState = () => ({ ...V, t: vx ? vx.currentTime : 0, paused: vx ? vx.paused : true, talking: talking() });

/* ---------- příběh ---------- */
let S = null, shown = '', act = {}, grab = null;
function icon() { const k = E.mode === 'free' ? 'again' : E.playing ? 'pause' : 'play'; $('play').innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${k === 'again' ? 2.5 : 3.5}" stroke-linejoin="round" stroke-linecap="round">${ICO[k]}</svg>`; $('play').setAttribute('aria-label', { pause: 'Pozastavit příběh', play: 'Pustit příběh', again: 'Přehrát příběh znovu' }[k]); }
const lk = x => window.APP?.link ? window.APP.link(x) : x;
function cap() { const s = S.story[E.step], h = E.mode === 'story' ? `<b>${s.h}</b>${lk(s.t)}` : `<b>Teď ty</b>${lk(S.freeText)}`; if (h !== shown) $('cap').innerHTML = shown = h; [...$('seg').children].forEach((b, i) => b.setAttribute('aria-current', E.mode === 'story' && i === E.step)); $('acts').hidden = E.mode !== 'free'; $('say').classList.toggle('fr', E.mode === 'free'); $('hint').hidden = E.mode !== 'free' || S.used || !S.hint; $('hint').textContent = S.hint; }
const camGoal = c => Object.assign(goal, { x: 0, y: 0, z: 0 }, c);
E.go = i => { E.mode = 'story'; E.step = i; E.st = 0; S.story[i].go(); camGoal(S.story[i].cam(0)); cap(); icon(); speak(); };
E.free = end => { E.mode = 'free'; S.free(); cap(); icon(); slider(); end === true ? speak() : hush(); };
const SL = () => S.sliders || (S.slider ? [S.slider] : []);
function slider() { SL().forEach((q, i) => { $('sl' + (i || '')).value = q.get(); $('slo' + (i || '')).textContent = q.text(q.get()); }); }
E.slider = () => E.mode === 'free' && slider();
E.setScene = id => {
  S = E.scenes.find(s => s.id === id) || E.scenes[0]; E.S = S; act = {}; shown = ''; grab = null;
  document.getElementById('tri').dataset.sec = S.sec; $('ttl').textContent = S.title;
  $('eq').innerHTML = S.pieces.map(([i, x, t]) => { let m; try { m = katex.renderToString(x); } catch (e) { m = '<code>' + x + '</code>'; } return `<div class="p" id="t-p-${i}">${m}<span class="s">${t}</span></div>`; }).join('');
  $('run').innerHTML = [0, 1, 2, 3].map(i => `<div><span class="n"><i id="t-c${i}"></i><em id="t-n${i}"></em></span><b id="t-r${i}"></b><span class="m" id="t-m${i}"></span></div>`).join('');
  $('seg').innerHTML = S.story.map((s, i) => `<button data-i="${i}" aria-label="Část ${i + 1}: ${s.h}"><i></i><span>${s.h}</span></button>`).join('');
  $('acts').innerHTML = SL().map((q, i) => `<label class="sl">${q.label} <b id="t-slo${i || ''}"></b><input id="t-sl${i || ''}" type="range" min="${q.min}" max="${q.max}" step="${q.step}"></label>`).join('') + S.acts.map(([k, l]) => `<button data-a="${k}">${l}</button>`).join('') + '<button class="l st" data-a="-pribeh">Příběh znovu</button>' + (E.next ? `<button class="l" data-go="${E.next.go || 'anim-' + E.next.id}">Další: ${E.next.chip}</button>` : '<button class="l" data-go="rovnice">Celá rovnice</button>');
  $('terms').innerHTML = (E.terms || []).map(t => `<button data-term="${t.id}">${t.n} (ř. ${t.a})</button>`).join(''); $('ok').innerHTML = S.ok.map(x => `<li>${lk(x)}</li>`).join(''); $('no').innerHTML = S.no.map(x => `<li>${lk(x)}</li>`).join(''); cv.setAttribute('aria-label', S.alt); colors(); S.reset(); if (E.au) voices();
  E.go(calm ? S.calmStep : 0); if (calm) E.playing = false; icon(); Object.assign(cam, goal);
};
const put = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
function hud() {
  const h = S.hud(), foc = E.mode === 'story' ? S.story[E.step].f : null; put('val', h.val);
  for (const [id] of S.pieces) { let a = clamp(h.lit[id] || 0); if (foc && foc !== id) a *= .3; act[id] = mix(act[id] || 0, a, .12); const e = $('p-' + id), v = act[id].toFixed(2); if (e.dataset.v !== v) { e.dataset.v = v; e.style.setProperty('--a', v); e.classList.toggle('lit', act[id] > .45); } e.classList.toggle('fo', foc === id); }
  h.cells.forEach(([c, n, b, m], i) => { const k = $('c' + i); k.hidden = !c; if (c && k.dataset.c !== c) { k.dataset.c = c; k.style.background = c; } put('n' + i, n); put('r' + i, b); put('m' + i, m); });
  document.querySelectorAll('#t-seg i').forEach((e, i) => e.style.setProperty('--f', (E.mode === 'free' || i < E.step ? 100 : i > E.step ? 0 : clamp(E.st / S.story[i].d) * 100).toFixed(1) + '%'));
}
function sim(dt) {
  let ts = 1; if (E.mode === 'story') { let s = S.story[E.step]; const vl = vlen(); E.st += dt * (vl ? Math.min(1, s.d / (vl + .6)) : 1); if (E.st >= s.d && (!vl || V.done || E.st > s.d * 1.6)) { E.step < S.story.length - 1 ? E.go(E.step + 1) : E.free(true); } if (E.mode === 'story') { s = S.story[E.step]; ts = s.ts ? s.ts(E.st) : 1; camGoal(s.cam(E.st)); } } else if (!grab) goal.az += dt * (S.drift ?? .04);
  const k = 1 - Math.exp(-dt * (E.mode === 'story' ? 1.7 : 6)); let da = goal.az - cam.az; da -= Math.round(da / TAU) * TAU; cam.az += da * k; for (const n of ['el', 'w', 'x', 'y', 'z']) cam[n] += (goal[n] - cam[n]) * k;
  S.sim(dt, dt * ts); if (E.sOn && S.vo) S.hear(S.vo);
}
function colors() { const c = getComputedStyle($('st')).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(x => x / 255); E.sky = c; E.dark = getComputedStyle(document.body).color.match(/\d+/g).slice(0, 3).reduce((a, b) => a + +b, 0) > 380 ? 1 : 0; }

/* ---------- ovládání ---------- */
let on = false, raf = 0, ready = false, dpr = Math.min(2, devicePixelRatio || 1), last = 0, slow = 0, fr = 0, ft = 0;
function size() { const b = $('st').getBoundingClientRect(); if (!b.width || !b.height) return; E.W = b.width; E.H = b.height; cv.width = Math.round(E.W * dpr); cv.height = Math.round(E.H * dpr); }
function frame(now) {
  if (!on) { raf = 0; return; } raf = requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = clamp(raw || 0, 0, .05); if (E.playing) { E.clock += dt; sim(dt); } voiceSync(); if (E.au) { const g = loud(); if (g !== E.lv) { E.lv = g; E.to(E.au.m.gain, g, .12); } } hud(); view(); E.backdrop(); labels(() => S.draw(E));
  fr++; ft += raw || 0; if (ft >= 1) { const f = fr / ft; put('fps', Math.round(f) + ' snímků za sekundu'); if (f < 40 && E.playing && !document.hidden) { if (++slow > 2 && dpr > 1) { dpr = Math.max(1, dpr - .35); slow = 0; size(); } } else slow = 0; fr = ft = 0; }
}
const pos = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
function bind() {
  $('acts').onclick = e => { const a = e.target.dataset.a; if (!a) return; E.playing = true; if (a === '-pribeh') return E.go(0); S.act(a); E.buzz(10); };
  $('acts').oninput = e => { const m = e.target.id.match(/^t-sl(\d?)$/); if (m) { const q = SL()[+m[1]]; E.playing = true; q.set(+e.target.value); $('slo' + m[1]).textContent = q.text(+e.target.value); } };
  $('seg').onclick = e => { const b = e.target.closest('button'); if (b) { E.playing = true; E.go(+b.dataset.i); } };
  $('play').onclick = () => { if (E.mode === 'free') { E.playing = true; E.go(0); } else { E.playing = !E.playing; icon(); } };
  $('snd').onclick = () => { try { E.au ||= audio(); E.sOn = !E.sOn; if (E.sOn) E.au.A.resume(); voices(); $('snd').setAttribute('aria-pressed', E.sOn); E.buzz(15); } catch (e) { E.sOn = false; $('snd').hidden = true; } };
  $('voi').hidden = !vx; $('voi').setAttribute('aria-pressed', V.on); $('voi').onclick = () => { E.setVoice(!V.on); if (V.on) { E.playing = true; E.go(E.mode === 'free' ? 0 : E.step); vx.play().catch(() => { }); } else hush(); };
  $('inf').onclick = () => $('dlg').showModal(); $('terms').onclick = e => { const b = e.target.closest('button'); if (b) { $('dlg').close(); window.APP.go(b.dataset.term); } };
  cv.addEventListener('pointerdown', e => { const [x, y] = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { } const hit = S.down(x, y); if (hit && E.mode === 'story') E.free(); if (hit) { S.used = true; $('hint').hidden = true; } E.playing = true; icon(); grab = { hit, x, y, az: goal.az, el: goal.el }; });
  cv.addEventListener('pointermove', e => { if (!grab) return; const [x, y] = pos(e); if (grab.hit) return S.move(x, y); if (E.mode === 'story' && Math.hypot(x - grab.x, y - grab.y) > 12) { E.free(); grab.az = goal.az = cam.az; grab.el = goal.el; } if (E.mode === 'free') { goal.az = grab.az + (x - grab.x) * .008; goal.el = clamp(grab.el + (y - grab.y) * .005, S.minEl ?? .08, 1.35); } });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (grab && grab.hit) S.up(); grab = null; });
}
const MAP = { pole: 'vlny', setkani: 'setkani', kvarky: 'kvarky', higgs: 'higgs', rozpad: 'rozpad', neutrina: 'neutrina', duchove: 'duchove', objev: 'objev', vesmir: 'vesmir' };
/* Umí tohle zařízení kapitolu ve 3D? Když ne, stránka ukáže plochou verzi. */
E.has = id => !!gl && !E.broken && !!MAP[id];
async function boot() {
  try { await Promise.race([document.fonts.load('700 40px "Familjen Grotesk"', 'γeWtud'), new Promise(k => setTimeout(k, 1500))]); } catch (_) { }
  initGL(); bind(); const ro = new ResizeObserver(size); ro.observe($('st')); const mm = matchMedia('(prefers-color-scheme:dark)'), re = () => S && colors(); mm.addEventListener('change', re); const mo = new MutationObserver(re); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', () => { if (vx && document.hidden) vx.pause(); if (E.au) document.hidden || !on ? E.au.A.suspend() : E.sOn && E.au.A.resume(); });
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', initGL);
}
let booting = null, want = null;
E.show = (id, info = {}) => {
  want = id; on = true; Object.assign(E, info); booting ||= boot().then(() => { ready = true; }, e => { E.broken = true; console.error(e); });
  return booting.then(() => { if (E.broken || !on || want !== id) return !E.broken; size(); if (!S || S.id !== MAP[id]) { E.playing = !calm; E.setScene(MAP[id]); } else if (V.on && !(V.key && vx.src.endsWith('/' + V.key + '.mp3'))) { if (E.mode === 'story') E.go(E.step); else hush(); } if (E.au && E.sOn) E.au.A.resume(); last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); return true; });
};
E.hide = () => { on = false; want = null; if (vx) vx.pause(); if (E.au) E.au.A.suspend(); };
return E;
})();
