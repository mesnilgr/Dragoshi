// nature.js — everything that makes the island a place: painted sky and clouds, living water, grass in the wind,
// trees made of leaves, cliffs, far islands. All drawn by code, always the same island (seeded chance).
import * as THREE from '../lib/three.module.min.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- seeded chance and noise
export function chance(seed = 1) { let s = seed * 48271 % 2147483647 || 1; return (a = 1, b) => { s = s * 16807 % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); }; }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y, per = 0) { const w = (i) => (per ? ((i % per) + per) % per : i), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash(w(i), w(j)), hash(w(i + 1), w(j)), u), lerp(hash(w(i), w(j + 1)), hash(w(i + 1), w(j + 1)), u), v); }
export const fbm = (x, y, n = 4, per = 0) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, per); t += a; a *= .5; x *= 2; y *= 2; per *= 2; } return s / t; };

function paint(w, h, draw, { srgb = false, repeat = false } = {}) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
/** One tile for the water: r, g the slope of the waves; b the net of light; a stays full. */
function waterTile() {
  const S = 256, H = new Float32Array(S * S), r = chance(5), pts = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) pts.push([(i + r(.1, .9)) / 7 * S, (j + r(.1, .9)) / 7 * S]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = fbm(x / S * 6, y / S * 6, 4, 6);
  return paint(S, S, (c) => { const im = c.createImageData(S, S), D = im.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let a = 1e9, b = 1e9; for (const p of pts) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const at = (i, j) => H[((j + S) % S) * S + (i + S) % S], k = (y * S + x) * 4, e = Math.sqrt(b) - Math.sqrt(a);
      D[k] = clamp(128 + (at(x + 2, y) - at(x - 2, y)) * 900, 0, 255); D[k + 1] = clamp(128 + (at(x, y + 2) - at(x, y - 2)) * 900, 0, 255); D[k + 2] = 255 * Math.exp(-e / 5.5); D[k + 3] = 255;
    } c.putImageData(im, 0, 0); }, { repeat: true });
}

// ---------------------------------------------------------------- the sky, one formula for the dome and for its reflection in the sea
const SKY = `uniform vec3 sun,moonD;uniform float n,warm,t;
vec3 sky3(vec3 a,vec3 b,vec3 c,float h){return mix(mix(a,b,smoothstep(0.,.22,h)),c,smoothstep(.12,.85,h));}
vec3 skyC(vec3 v){float h=max(v.y,0.);
 vec3 d=sky3(vec3(.86,.96,.97),vec3(.47,.80,.97),vec3(.11,.45,.87),h);
 vec3 k=sky3(vec3(1.,.80,.58),vec3(.98,.60,.58),vec3(.40,.42,.80),h);
 vec3 m=sky3(vec3(.17,.30,.55),vec3(.075,.14,.37),vec3(.02,.04,.16),h);
 vec3 q=normalize(sun);float s=max(dot(v,q),0.);
 vec3 c=mix(d,k,warm);c+=mix(vec3(.10,.09,.04)*pow(s,8.),vec3(.22,.13,.02)*pow(s,6.),warm)+vec3(1.,.9,.65)*pow(s,90.)*.38;
 return mix(c,m,n);}`;
export const light = () => ({ n: { value: 0 }, warm: { value: 0 }, t: { value: 0 }, sun: { value: V(-.5, .4, -.8) }, moonD: { value: V(.12, .25, -.95) } });

export function dome(u) {
  const tile = paint(256, 256, (c, S) => { const im = c.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255 * fbm(x / S * 8, y / S * 8, 5, 8); im.data[k + 3] = 255; } c.putImageData(im, 0, 0); }, { repeat: true });
  const m = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...u, map: { value: tile } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform sampler2D map;${SKY}void main(){vec3 v=normalize(d);vec3 c=skyC(v);
      float s=dot(v,normalize(sun));c=mix(c,vec3(1.,.985,.90),(1.-n)*smoothstep(.9982,.9988,s));
      float band=exp(-pow(dot(v,normalize(vec3(.55,.62,.30)))*3.4,2.));vec2 mq=v.xz/(v.y+.7);float w=texture2D(map,mq*.55).r;float w2=texture2D(map,mq*1.3+.3).r;
      c+=n*band*(vec3(.30,.26,.52)*smoothstep(.34,.8,w)*.75+vec3(.16,.34,.5)*smoothstep(.45,.85,w2)*.5)*smoothstep(.02,.3,v.y);
      c+=n*vec3(.62,.66,.72)*pow(max(dot(v,normalize(moonD)),0.),60.)*.34*smoothstep(-.2,.05,moonD.y);
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)*.008;gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -5; return m;
}
export function stars() {
  const r = chance(11), P = [], A = [], n = 1500; for (let i = 0; i < n; i++) { const a = r(TAU), y = r(.03, 1), q = Math.sqrt(1 - y * y); P.push(Math.cos(a) * q * 500, y * 500, Math.sin(a) * q * 500); A.push(r() ** 5 * 6 + 2.2, r(TAU)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(A, 2));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, o: { value: 0 }, k: { value: 1 } },
    vertexShader: 'attribute vec2 a;uniform float t,k;varying float b;void main(){b=.62+.38*sin(t*1.7+a.y*5.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=a.x*k*(.85+b*.25);}',
    fragmentShader: 'uniform float o;varying float b;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);float s=smoothstep(.5,.0,d);gl_FragColor=vec4(vec3(.93,.95,1.),min(1.,s*s*1.9)*o*b);}' });
  const p = new THREE.Points(g, m); p.renderOrder = -4; p.frustumCulled = false; return p;
}

/** Clouds: painted puffs, light above and shade below; the colours follow the hour. */
function cloudTex(seed, flat = true) {
  return paint(512, 256, (x, w, h) => {
    const r = chance(seed), L = []; const tops = [[.5, .5, .36]]; for (let i = 0; i < 4; i++) tops.push([r(.2, .8), r(.5, .68), r(.16, .28)]);
    for (const [cx, , H] of tops) for (let i = 0; i < 26; i++) { const k = r(), a = r(-1, 1), ht = H * Math.sqrt(1 - a * a) * k; L.push([(cx + a * H * .95) * w, (.8 - ht * 1.9) * h, (r(.05, .1) * (1.25 - k * .5)) * w]); }
    if (!flat) for (const q of L) q[1] = Math.min(q[1], h * .70) - h * .04; else for (let i = 0; i < 22; i++) L.push([r(.1, .9) * w, r(.74, .82) * h, r(.03, .06) * w]);
    L.sort((a, b) => a[1] - b[1]);
    for (const [a, b, q] of L) { const y = clamp(b / h, 0, 1), top = 255 - 70 * sm(.35, .85, y), g = x.createRadialGradient(a - q * .35, b - q * .45, q * .1, a, b, q), c = (v, o) => `rgba(${v | 0},${v | 0},${v | 0},${o})`; g.addColorStop(0, c(top, 1)); g.addColorStop(.3, c(top - 3, .96)); g.addColorStop(.6, c(top - 11, .62)); g.addColorStop(.84, c(top - 18, .18)); g.addColorStop(1, c(top - 20, 0)); x.fillStyle = g; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); }
    if (!flat) return; x.globalCompositeOperation = 'destination-out'; const g = x.createLinearGradient(0, h * .72, 0, h * .9); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, h * .7, w, h * .3);
  });
}
export function clouds(u) {
  const r = chance(23), T = [3, 8, 14, 21, 33, 52].map((q, i) => cloudTex(q, i < 4)), G = new THREE.PlaneGeometry(2, 1), out = new THREE.Group();
  const mat = T.map((map) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { ...u, map: { value: map } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 q;uniform sampler2D map;uniform float n,warm;void main(){vec4 x=texture2D(map,q);float l=smoothstep(.5,.98,x.r);vec3 lo=mix(mix(vec3(.66,.80,.94),vec3(.74,.50,.68),warm),vec3(.07,.12,.30),n),hi=mix(mix(vec3(1.),vec3(1.,.87,.70),warm),vec3(.25,.33,.58),n);gl_FragColor=vec4(mix(lo,hi,l),x.a*(1.-.25*n));}' }));
  const put = (i, ang, y, R, s, v) => { const m = new THREE.Mesh(G, mat[i]); m.scale.set(s * (r() < .5 ? -1 : 1), s, 1); mat[i].side = THREE.DoubleSide; m.userData = { ang, y, R, v }; m.renderOrder = -3; m.frustumCulled = false; out.add(m); };
  for (let i = 0; i < 15; i++) put(i % 4, i / 15 * TAU + r(.2), r(8, 30), 470, r(75, 135), .0006);          // the great bank on the horizon
  for (let i = 0; i < 9; i++) put(4 + i % 2, i / 9 * TAU + r(.5), r(165, 250), 400, r(36, 66), .0022);           // the ones that drift above
  out.userData.move = (dt) => { for (const m of out.children) { const q = m.userData; q.ang += dt * q.v; m.position.set(Math.sin(q.ang) * q.R, q.y, -Math.cos(q.ang) * q.R); m.rotation.y = -q.ang; } };
  out.userData.move(0); return out;
}

// ---------------------------------------------------------------- water
let TILE = null;
export function water(u, ground, lvl = 0) {
  TILE ||= waterTile();
  if (!water.h) { const S = 192, D = new Uint8Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) D[j * S + i] = clamp((ground((i + .5) / S * 40 - 20, (j + .5) / S * 40 - 20) + 1.5) / 2.5 * 255, 0, 255); const t = water.h = new THREE.DataTexture(D, S, S, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; }
  return new THREE.ShaderMaterial({ transparent: true, uniforms: { ...u, tile: { value: TILE }, ht: { value: water.h }, lvl: { value: lvl }, lamp: { value: V() }, lampK: { value: 0 } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform sampler2D tile,ht;uniform float lvl;${SKY}
void main(){ vec3 e=cameraPosition-w;float far=length(e);vec3 v=e/far;float r=length(w.xz);
 float dep=lvl-(texture2D(ht,w.xz/40.+.5).r*2.5-1.5);if(r>19.)dep=1.2;
 vec2 p=w.xz;vec4 a=texture2D(tile,p*.045+vec2(t*.012,t*.008)),b=texture2D(tile,p*.021-vec2(t*.007,-t*.010)),c2=texture2D(tile,p*.16+vec2(-t*.02,t*.03));
 vec2 s=(a.rg-.5)*.9+(b.rg-.5)*1.1+(c2.rg-.5)*.5*exp(-far*.03);float calm=lvl>.1?.35:1.;s*=calm*(.32+.68*exp(-far*.012));
 vec3 N=normalize(vec3(-s.x*.55,1.,-s.y*.55));
 float deep=smoothstep(.15,1.15,dep)*.55+smoothstep(15.,34.,r)*.45;
 vec3 day=mix(mix(vec3(.68,.95,.84),vec3(.22,.79,.80),smoothstep(0.,.42,deep)),vec3(.05,.46,.72),smoothstep(.35,1.,deep));
 vec3 dusk=mix(vec3(.93,.80,.68),vec3(.36,.44,.68),smoothstep(0.,.8,deep));
 vec3 nig=mix(vec3(.16,.36,.50),vec3(.035,.10,.26),smoothstep(0.,.8,deep));
 vec3 c=mix(mix(day,dusk,warm*.75),nig,n);
 vec2 q=p*.13+s*.05;float web=min(texture2D(tile,q+vec2(t*.016,-t*.009)).b,texture2D(tile,q*1.27-vec2(t*.011,t*.017)+.4).b);
 c+=smoothstep(.16,.62,web)*mix(vec3(.30,.30,.24),vec3(.05,.11,.15),n)*exp(-far*.022)*(1.-.45*smoothstep(.2,.9,deep));
 float f=.03+.97*pow(1.-max(dot(N,v),0.),4.);vec3 R=reflect(-v,N);R.y=abs(R.y)+.02;c=mix(c,skyC(normalize(R)),clamp(f*.92,0.,.9)*(lvl>.1?.6:1.));
 vec3 L=normalize(mix(sun,moonD,step(.5,n)));float g=pow(max(dot(reflect(-v,normalize(vec3(-s.x*1.1,1.,-s.y*1.1))),L),0.),mix(140.,60.,n));
 c+=g*mix(mix(vec3(1.,.97,.85),vec3(1.,.75,.45),warm)*1.1,vec3(.75,.84,1.)*.9*smoothstep(-.1,.1,moonD.y),n);
 float wob=texture2D(tile,p*.11+t*.006).b*.10+(a.r-.5)*.12,tide=.055+.035*sin(t*.7);
 float edge=1.-smoothstep(tide+wob-.015,tide+wob+.03,dep),ring=smoothstep(.035,.0,abs(dep-.20-.07*sin(t*.55+1.)-wob*1.4))*.55+smoothstep(.03,.0,abs(dep-.42-.08*sin(t*.45)-wob*2.))*.3;
 if(lvl>.1){edge*=.55;ring*=.35;}
 c=mix(c,mix(mix(vec3(1.),vec3(1.,.92,.84),warm),vec3(.48,.60,.78),n),clamp(edge+ring,0.,1.)*.9);
 c=mix(c,skyC(normalize(vec3(-v.x,.015,-v.z))),smoothstep(70.,430.,far));
 gl_FragColor=vec4(c,smoothstep(-.02,.05,dep)*mix(.80,1.,smoothstep(.05,.6,dep)));}` });
}

// ---------------------------------------------------------------- wind: shared by grass, flowers and leaves
export const WIND = { uT: { value: 0 }, uD: { value: V(0, -9, 0) } };
/** k: how far it bends; root: the lower it is, the less it moves; press: the dragon flattens it where it stands. */
function windy(mat, k, { root = false, press = false, soft = false } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, WIND);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform vec3 uD;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
 vec2 wp=instanceMatrix[3].xz;
#else
 vec2 wp=(modelMatrix*vec4(position,1.)).xz;
#endif
 float wk=${root ? 'position.y*position.y*3.' : '1.'};float gust=.6+.4*sin(uT*.5+wp.x*.12);
 ${press ? 'float pr=smoothstep(.35,1.25,distance(wp,uD.xz)+max(0.,uD.y-instanceMatrix[3].y)*.8);transformed.y*=.15+.85*pr;' : ''}
 transformed.x+=(sin(uT*1.7+wp.x*.55+wp.y*.35)+.4*sin(uT*4.1+wp.x*2.3+position.y*3.))*${k.toFixed(3)}*wk*gust;transformed.z+=sin(uT*1.3+wp.y*.6)*${(k * .5).toFixed(3)}*wk*gust;`);
    if (soft) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  };
  mat.customProgramCacheKey = () => 'w' + k + root + press + soft; return mat;
}

// ---------------------------------------------------------------- the ground and what grows on it
const C = (h) => new THREE.Color(h), G1 = C(0x9bd455), G2 = C(0x54ad4a), G3 = C(0x3a9458), SAND = C(0xf8e3b0), WET = C(0xd9bd86), tmp = new THREE.Color();
/** Colour of the meadow at a place: the blades start from it, so that grass and ground are one. */
export function meadow(x, z, out = new THREE.Color()) { const a = fbm(x * .22 + 7, z * .22 + 3, 3), b = fbm(x * .7 + 1, z * .7 + 9, 2); return out.copy(G2).lerp(G1, sm(.38, .66, a)).lerp(G3, sm(.55, .8, b) * .55); }
export function land(ground) {
  const N = 144, K = 84, P = [], CO = [], I = [], c = new THREE.Color();
  for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const r = 17.5 * i / K, a = j / N * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r, h = ground(x, z), e = h + (fbm(x * .8, z * .8, 3) - .5) * .2; P.push(x, h, z); meadow(x, z, c).multiplyScalar(.86); c.lerp(SAND, 1 - sm(.46, .6, e)); c.lerp(WET, (1 - sm(.0, .2, e)) * .8); CO.push(c.r, c.g, c.b); }
  for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; return m;
}
const geo = (P, N, CO, I, U) => { const g = new THREE.BufferGeometry(), A = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); A('position', P, 3); A('normal', N, 3); A('color', CO, 3); if (U) A('uv', U, 2); g.setIndex(I); return g; };

/** A tuft: a few curved blades, dark at the root, sunlit at the tip. */
function tuftGeo(r, n = 6) {
  const P = [], N = [], CO = [], I = [];
  for (let b = 0; b < n; b++) { const a = r(TAU), R = r(.14), x = Math.cos(a) * R, z = Math.sin(a) * R, t = r(TAU), w = r(.018, .03), h = r(.2, .42), L = r(.05, .2), dx = Math.cos(t), dz = Math.sin(t), lx = Math.cos(a) * L, lz = Math.sin(a) * L, o = P.length / 3;
    for (const [k, q] of [[0, 1], [.5, .8]]) for (const s of [-1, 1]) { P.push(x + dx * w * q * s + lx * k * k, h * k, z + dz * w * q * s + lz * k * k); const v = .82 + .3 * k; CO.push(v, v, v * .96); }
    P.push(x + lx, h, z + lz); CO.push(1.34, 1.3, .98); for (let i = 0; i < 5; i++) N.push(0, 1, 0); I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  return geo(P, N, CO, I);
}
export function grass(ground, ok, n = 5200) {
  const r = chance(31), out = new THREE.Group(), q = new THREE.Object3D(), mat = windy(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), .16, { root: true, press: true, soft: true });
  for (let v = 0; v < 2; v++) { const m = new THREE.InstancedMesh(tuftGeo(r), mat, n / 2); let k = 0, guard = 0;
    while (k < n / 2 && guard++ < 40000) { const a = r(TAU), R = Math.sqrt(r()) * 12.6, x = Math.cos(a) * R, z = Math.sin(a) * R, h = ground(x, z); if (h < .54 + r(.12) || !ok(x, z)) continue; const lush = fbm(x * .35 + 2, z * .35 + 5, 3); if (r() > .35 + lush) continue;
      q.position.set(x, h - .02, z); q.rotation.set(0, r(TAU), 0); const s = lerp(.55, 1.5, sm(.3, .75, lush)) * r(.8, 1.2) * lerp(.62, 1, sm(1.2, 3.2, Math.hypot(x - .4, z - 1.6))); q.scale.set(s * 1.1, s, s * 1.1); q.updateMatrix(); m.setMatrixAt(k, q.matrix); m.setColorAt(k++, meadow(x, z, tmp)); }
    m.count = k; m.userData.full = k; m.receiveShadow = true; m.frustumCulled = false; out.add(m); }
  return out;
}
/** Flowers grow in drifts of one colour; stems, petals and hearts sway together. */
export function flowers(ground, ok) {
  const r = chance(47), out = new THREE.Group(), q = new THREE.Object3D(), drift = [];
  const COL = [[0xffffff, 0xffc933], [0xff8fb5, 0xfff0a8], [0xffd24a, 0xe8871e], [0xb79bff, 0xfff3c0], [0xff7460, 0xffe08a], [0x7fb8ff, 0xffffff]];
  for (let g = 0; g < 200 && drift.length < 30; g++) { const a = r(TAU), R = Math.sqrt(r()) * 11.4, x = Math.cos(a) * R, z = Math.sin(a) * R; if (ground(x, z) > .66 && ok(x, z)) drift.push([x, z, drift.length % 6]); }
  const petal = (n, L, w, cup) => { const P = [], N = [], CO = [], I = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), o = P.length / 3; for (const [u, v, y] of [[.015, 0, 0], [L * .55, -w, cup * .5], [L * .55, w, cup * .5], [L, -w * .55, cup], [L, w * .55, cup], [L * 1.1, 0, cup]]) { P.push(c * u - s * v, .3 + y, s * u + c * v); N.push(0, 1, 0); const k = .8 + .25 * u / L; CO.push(k, k, k); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 4, o + 1, o + 4, o + 2, o + 3, o + 5, o + 4); } return geo(P, N, CO, I); };
  const heart = new THREE.SphereGeometry(.032, 8, 5); heart.scale(1, .6, 1); heart.translate(0, .315, 0); heart.setAttribute('color', new THREE.Float32BufferAttribute(Array(heart.attributes.position.count * 3).fill(1), 3));
  const stem = geo([-.008, 0, 0, .008, 0, 0, 0, .31, 0, .01, .1, 0, .09, .16, .02, .03, .14, .03], Array(6).fill([0, 1, 0]).flat(), Array(18).fill(1), [0, 1, 2, 3, 4, 5]);
  const mat = windy(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), .16, { root: true, press: true, soft: true }), mats = [], put = [[], []];
  for (const [x0, z0, c] of drift) for (let i = 0; i < 9; i++) { const a = r(TAU), R = Math.sqrt(r()) * 1.15, x = x0 + Math.cos(a) * R, z = z0 + Math.sin(a) * R, h = ground(x, z); if (h < .6 || !ok(x, z)) continue; q.position.set(x, h - .01, z); q.rotation.set(r(-.25, .25), r(TAU), r(-.25, .25)); q.scale.setScalar(r(.85, 1.55)); q.updateMatrix(); put[c % 2].push([q.matrix.clone(), c]); }
  put.forEach((L, v) => { for (const [g, pick] of [[petal(v ? 6 : 5, v ? .1 : .095, v ? .03 : .046, v ? .012 : .035), (c) => COL[c][0]], [heart, (c) => COL[c][1]], [stem, () => 0x5aa83f]]) { const m = new THREE.InstancedMesh(g, mat, L.length); L.forEach(([M, c], i) => { m.setMatrixAt(i, M); m.setColorAt(i, tmp.set(pick(c))); }); m.frustumCulled = false; m.receiveShadow = true; out.add(m); } });
  return out;
}

// ---------------------------------------------------------------- leaves
let LEAF = null, NEEDLE = null, FROND = null;
function leafTex(kind) {
  return paint(128, 128, (x, S) => { const r = chance(kind === 'needle' ? 9 : 4);
    const leaf = (a, b, L, w, t, v) => { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -w, L, 0); x.quadraticCurveTo(0, w, -L, 0); x.fill(); x.restore(); };
    for (let i = 0; i < (kind === 'needle' ? 46 : 30); i++) { const a = r(TAU), R = Math.sqrt(r()) * 44, v = 190 + r(65) | 0; kind === 'needle' ? leaf(64 + Math.cos(a) * R, 64 + Math.sin(a) * R, r(12, 18), 7, Math.PI / 2 + r(-.6, .6), v) : leaf(64 + Math.cos(a) * R, 64 + Math.sin(a) * R, r(11, 17), r(11, 16), r(TAU), v); } }, { srgb: true });
}
const leafMat = (map) => windy(new THREE.MeshLambertMaterial({ map, alphaTest: .42, vertexColors: true, side: THREE.DoubleSide }), .045, { soft: true });
let MATL = {};
/** A mass of leaves around a few balls [x, y, z, r]. lo, hi: colours in the shade and in the sun. */
export function leaves(blobs, { n = 70, size = .8, lo = 0x2f7f4a, hi = 0xa6d94f, kind = 'leaf', seed = 1, flat = .9, core: dark } = {}) {
  LEAF ||= leafTex('leaf'); NEEDLE ||= leafTex('needle'); MATL[kind] ||= leafMat(kind === 'leaf' ? LEAF : NEEDLE);
  const r = chance(seed), P = [], N = [], CO = [], U = [], I = [], A = C(lo), B = C(hi), c = new THREE.Color(), d = V(), a = V(), b = V(), up = V(), ys = blobs.map((q) => q[1] - q[3]), y0 = Math.min(...ys), y1 = Math.max(...blobs.map((q) => q[1] + q[3])), cx = blobs.reduce((s, q) => s + q[0], 0) / blobs.length, cz = blobs.reduce((s, q) => s + q[2], 0) / blobs.length, cy = (y0 + y1) / 2, core = new THREE.Group();
  for (const [x, y, z, R] of blobs) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(R * .84, 2), dark ? new THREE.MeshLambertMaterial({ color: dark }) : leaves.core ||= new THREE.MeshLambertMaterial({ color: 0x2e7a45 })); s.position.set(x, y, z); s.scale.y = flat; s.castShadow = s.receiveShadow = true; core.add(s);
    const M = Math.round(n * Math.max(.5, R * R));
    for (let i = 0; i < M; i++) {
      const t = 1 - 2 * (i + .5) / M, q = Math.sqrt(1 - t * t), f = i * 2.39996; d.set(Math.cos(f) * q, t, Math.sin(f) * q); const px = x + d.x * R * r(.86, 1.02), py = y + d.y * R * flat * r(.86, 1.02), pz = z + d.z * R * r(.86, 1.02), o = P.length / 3;
      up.set(d.x + r(-.7, .7), d.y + r(-.7, .7), d.z + r(-.7, .7)).normalize(); a.set(r(-1, 1), r(-1, 1), r(-1, 1)).cross(up).normalize().multiplyScalar(size * r(.38, .6)); b.copy(up).cross(a);
      const nx = d.x * .7 + (px - cx) / (y1 - y0) * .9, ny = d.y * .7 + (py - cy) / (y1 - y0) * .9 + .25, nz = d.z * .7 + (pz - cz) / (y1 - y0) * .9, k = clamp(.5 * (py - y0) / (y1 - y0) + .5 * (d.y * .5 + .5) + r(-.14, .14), 0, 1); c.copy(A).lerp(B, k * k * (3 - 2 * k));
      for (const [s, u] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(px + a.x * s + b.x * u, py + a.y * s + b.y * u, pz + a.z * s + b.z * u); N.push(nx, ny, nz); CO.push(c.r, c.g, c.b); U.push(s * .5 + .5, u * .5 + .5); } I.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
  }
  const g = geo(P, N, CO, I, U); g.normalizeNormals(); const m = new THREE.Mesh(g, MATL[kind]); m.castShadow = m.receiveShadow = true; const G = new THREE.Group(); G.add(core, m); return G;
}
/** A bent trunk with bark, wider at the foot. */
export function trunk(pts, r0, r1, col = 0x8a5f3c, seg = 12) {
  const k = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), P = [], CO = [], I = [], M = 9, a = C(col), b = C(col).multiplyScalar(.62), c = new THREE.Color();
  for (let i = 0; i <= seg; i++) { const t = i / seg, p = k.getPoint(t), R = lerp(r0, r1, t) * (1 + .7 * Math.exp(-t * 11)); for (let j = 0; j <= M; j++) { const q = j % M / M * TAU, w = R * (1 + (hash(j % M, i * .3 | 0) - .5) * .22); P.push(p.x + Math.cos(q) * w, p.y, p.z + Math.sin(q) * w); c.copy(a).lerp(b, hash(j % M, i) * .8); CO.push(c.r, c.g, c.b); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < M; j++) { const o = i * (M + 1) + j, e = o + M + 1; I.push(o, e, o + 1, e, e + 1, o + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; return m;
}
/** A palm leaf: a bent strip, cut into leaflets by its picture. */
export function fronds(n, L, at, seed = 2) {
  FROND ||= paint(256, 64, (x, w, h) => { x.fillStyle = '#d8d8d8'; x.fillRect(0, 29, w, 6); for (let i = 0; i < 34; i++) { const t = i / 34, a = 6 + t * 240, q = 29 * Math.sin(Math.PI * Math.min(1, t * .86 + .14)) + 2, v = i % 2 ? 255 : 215; x.fillStyle = `rgb(${v},${v},${v})`; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(a - 5, 32); x.lineTo(a + 12, 32 + s * q); x.lineTo(a + 5, 32); x.fill(); } } }, { srgb: true });
  MATL.frond ||= windy(new THREE.MeshLambertMaterial({ map: FROND, alphaTest: .4, vertexColors: true, side: THREE.DoubleSide }), .07, { soft: true });
  const r = chance(seed), P = [], N = [], CO = [], U = [], I = [], a = C(0x3f9a4a), b = C(0xa4dc5a), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const f = i / n * TAU + r(-.15, .15), rise = i % 2 ? .62 : .2, l = L * r(.85, 1.1), cx = Math.cos(f), cz = Math.sin(f); let o = P.length / 3;
    for (let s = 0; s <= 8; s++) { const t = s / 8, R = l * t * (1 - .18 * t), y = l * (rise * t - (.62 + rise * .6) * t * t), w = .42 * Math.sin(Math.PI * (t * .8 + .16)); for (const e of [-1, 0, 1]) { P.push(at[0] + cx * R - cz * w * e, at[1] + y - Math.abs(e) * w * .5, at[2] + cz * R + cx * w * e); N.push(cx * t * .4 - cz * e * .35, 1, cz * t * .4 + cx * e * .35); U.push(t, .5 + e * .5); c.copy(a).lerp(b, clamp(t * .6 + rise * .5, 0, 1)); CO.push(c.r, c.g, c.b); } }
    for (let s = 0; s < 8; s++) for (const e of [0, 1]) { const k = o + s * 3 + e; I.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); } }
  const g = geo(P, N, CO, I, U); g.normalizeNormals(); const m = new THREE.Mesh(g, MATL.frond); m.castShadow = m.receiveShadow = true; return m;
}

// ---------------------------------------------------------------- stone
export function stone(r, seed = 1, sq = .7, moss = .4) {
  const g = new THREE.SphereGeometry(r, 18, 12), p = g.attributes.position, v = V(), CO = [], c = new THREE.Color(), a = C(0x7f8090), b = C(0xd8ccb6), m = C(0x86c455);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).divideScalar(r); const k = .78 + fbm(v.x * 1.3 + seed * 7, v.y * 1.3 + v.z * 1.1 + seed, 3) * .5, q = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)), e = k * lerp(1, .8 / q, .45); p.setXYZ(i, v.x * e * r, Math.max(v.y * e * sq, -.5) * r, v.z * e * r); }
  g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { if (i % 19 === 18) n.setXYZ(i, n.getX(i - 18), n.getY(i - 18), n.getZ(i - 18)); const w = fbm(p.getX(i) / r * 2 + seed, p.getZ(i) / r * 2 + p.getY(i) / r * 2, 3); c.copy(a).lerp(b, clamp(.4 + n.getY(i) * .4 + (w - .5) * .9, 0, 1)).lerp(m, moss * sm(.55, .95, n.getY(i) + (w - .5) * .8)); CO.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); const o = new THREE.Mesh(g, cliff.m ||= new THREE.MeshLambertMaterial({ vertexColors: true })); o.castShadow = o.receiveShadow = true; return o;
}
/** The cliff the dragon jumps from: layers that step back, a flat meadow on top at height h. */
export function cliff(h, r0, r1, seed = 3) {
  const M = 56, K = 30, P = [], CO = [], I = [], c = new THREE.Color(), a = C(0x77798c), b = C(0xdccdb2), m = C(0x79bd4e), m2 = C(0xa6d95a);
  const R = (t, q) => { const step = t * 2.9 + fbm(q * 4 + seed, 1, 2, 0) * 1.5 - .4, f = step - Math.floor(step), k = (Math.floor(step) + sm(.0, .42, f) * .8 + f * .2) / 3.4; return lerp(r0, r1, clamp(k, 0, 1)); };
  const at = (i, j) => { const t = i / K, q = j % M / M, A = q * TAU, x = Math.cos(A), z = Math.sin(A), big = fbm(x * 1.5 + seed, z * 1.5 + seed + t * .5, 3), fine = fbm(x * 5 + seed, z * 5 + t * 7, 3), k = (1 - t) ** .5; return [x, z, R(t, .5 + .5 * Math.sin(A * 2 + seed)) * (1 + (big - .5) * .55 * k + (fine - .5) * .2 * (.25 + k)), t * h]; };
  for (let i = 0; i <= K; i++) for (let j = 0; j <= M; j++) { const [x, z, q, y] = at(i, j); P.push(x * q, y, z * q); }
  const top = P.length / 3; for (const k of [.66, .33, 0]) for (let j = 0; j <= M; j++) { const [x, z, q] = at(K, j); P.push(x * q * k, h + .04 * (1 - k), z * q * k); }
  for (let i = 0; i < K + 3; i++) for (let j = 0; j < M; j++) { const o = i * (M + 1) + j, e = o + M + 1; I.push(o, e, o + 1, e, e + 1, o + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal; // the seam
  for (let i = 0; i <= K + 3; i++) { const o = i * (M + 1), e = o + M, v = V(n.getX(o) + n.getX(e), n.getY(o) + n.getY(e), n.getZ(o) + n.getZ(e)).normalize(); n.setXYZ(o, v.x, v.y, v.z); n.setXYZ(e, v.x, v.y, v.z); }
  for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], w = fbm(x * 2 + 5, y * 3 + z * 2, 3), s = .5 + .5 * Math.sin(y * 9 + w * 5); c.copy(a).lerp(b, clamp(.25 + .5 * y / h + .25 * s + (w - .5) * .9, 0, 1)); const g1 = i >= top - M ? 1 : sm(.55, .85, n.getY(i) + (w - .5) * 1.1 + (y > h * .9 ? .4 : 0)); c.lerp(tmp.copy(m).lerp(m2, w), g1); CO.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); const o = new THREE.Mesh(g, cliff.m ||= new THREE.MeshLambertMaterial({ vertexColors: true })); o.castShadow = o.receiveShadow = true; return o;
}
/** A far island: ridges, a green foot, snow if it is high enough. */
export function farIsland(R, H, seed, snow = 2, N = 110, K = 48) {
  const P = [], CO = [], I = [], c = new THREE.Color(), gr = C(0x5ea663), ro = C(0x8e97a8), sn = C(0xffffff), sa = C(0xf0dfb4);
  for (let i = 0; i <= K; i++) for (let j = 0; j <= N; j++) { const k = i / K, a = j % N / N * TAU, x = Math.cos(a) * k, z = Math.sin(a) * k, rim = 1 + (fbm(x * 2 + seed, z * 2 + seed, 2) - .5) * .5, e = Math.max(0, 1 - k / rim), ridge = (1 - Math.abs(fbm(x * 2.6 + seed * 3, z * 2.6 + seed, 2) * 2 - 1)) ** 2 * .7 + (1 - Math.abs(fbm(x * 7 + seed, z * 7 + seed * 2, 3) * 2 - 1)) * .3, y = H * (Math.pow(e, 1.35) * (.34 + .95 * ridge)) - .6; P.push(x * R, y, z * R); const t = y / H + (hash(i, j % N) - .5) * .06; c.copy(gr).lerp(ro, sm(.14, .34, t + (fbm(x * 9, z * 9, 2) - .5) * .25)).lerp(sn, sm(snow - .07, snow, t + (fbm(x * 8 + 3, z * 8, 2) - .5) * .3)).lerp(sa, 1 - sm(.0, .5, y)); CO.push(c.r, c.g, c.b); }
  for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); g.setIndex(I); g.computeVertexNormals(); return new THREE.Mesh(g, farIsland.m ||= new THREE.MeshLambertMaterial({ vertexColors: true }));
}

// ---------------------------------------------------------------- small lives
export function butterflies(n = 5) {
  const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(.06, .16, .24, .2, .2, .05); wing.bezierCurveTo(.19, 0, .14, -.01, .1, -.01); wing.bezierCurveTo(.2, -.05, .14, -.17, .07, -.13); wing.bezierCurveTo(.03, -.1, 0, -.05, 0, 0); const g = new THREE.ShapeGeometry(wing, 6).rotateX(-Math.PI / 2), r = chance(77), G = new THREE.Group();
  for (let i = 0; i < n; i++) { const m = new THREE.MeshLambertMaterial({ color: [0xffb13b, 0xffffff, 0xff8fb5, 0x8fb8ff, 0xffe066][i % 5], side: THREE.DoubleSide, emissive: 0x443322 }), b = new THREE.Group(), L = new THREE.Mesh(g, m), R = new THREE.Mesh(g, m); R.scale.x = -1; b.add(L, R, new THREE.Mesh(new THREE.CapsuleGeometry(.012, .12, 3, 6).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3a2a22 }))); b.userData = { L, R, a: r(9), x: r(-5, 5), z: r(-2, 3.5), s: r(.7, 1.2) }; b.scale.setScalar(1.15); G.add(b); }
  G.userData.move = (t, ground) => { for (const b of G.children) { const q = b.userData, k = t * .35 * q.s + q.a, x = q.x + Math.sin(k) * 2.2 + Math.sin(k * 2.7) * .5, z = q.z + Math.cos(k * .8) * 1.6, f = Math.sin(t * 13 * q.s + q.a) * .5 + .45; b.rotation.y = Math.atan2(x - b.position.x, z - b.position.z) + Math.PI; b.position.set(x, ground(x, z) + .9 + Math.sin(k * 3.1) * .35 + Math.sin(t * 13) * .02, z); q.L.rotation.z = f; q.R.rotation.z = -f; } };
  return G;
}
export function gulls(n = 5) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.18, 0, 0, .18, .62, .1, 0, .62, .1, -.02, .6, .1, .14, 1.35, -.05, -.16], 3)); g.setIndex([0, 1, 2, 2, 1, 4, 2, 4, 5]); g.computeVertexNormals(); const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), r = chance(5);
  for (let i = 0; i < n; i++) { const b = new THREE.Group(), L = new THREE.Mesh(g, m), R = new THREE.Mesh(g, m); R.scale.x = -1; b.add(L, R); b.userData = { L, R, a: r(TAU), R0: r(24, 44), y: r(9, 17), v: r(.05, .09) }; b.scale.setScalar(1.1); G.add(b); }
  G.userData.move = (t) => { for (const b of G.children) { const q = b.userData, a = q.a + t * q.v; b.position.set(Math.sin(a) * q.R0, q.y + Math.sin(t * .4 + q.a), -Math.cos(a) * q.R0 - 22); b.rotation.y = -a - Math.PI / 2; b.rotation.z = -.25; const f = Math.sin(t * 5 + q.a * 9) * .5 * Math.max(0, Math.sin(t * .5 + q.a)) + .12; q.L.rotation.z = f; q.R.rotation.z = -f; } };
  G.userData.mat = m; return G;
}

/** Clouds close enough to fly through: always facing the eye, soft when they come near. */
export function nearClouds(u, R) {
  const r = chance(41), G = new THREE.Group(); for (const [seed, flat] of [[61, false], [77, false], [93, false]]) {
    const n = 22, g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(2, 1), c = []; g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); for (let i = 0; i < n; i++) { const a = (i + r()) / n * TAU, hi = i % 3 === 0, q = R + (r() < .5 ? -1 : 1) * r(9, 44); c.push(Math.sin(a) * q, hi ? r(25, 42) : r(6, 14), -Math.cos(a) * q, r(5, 11) * (hi ? 1.3 : 1)); } g.setAttribute('c', new THREE.InstancedBufferAttribute(new Float32Array(c), 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, map: { value: cloudTex(seed, flat) } },
      vertexShader: 'attribute vec4 c;uniform float t;varying vec2 q;varying float d;void main(){q=uv;if(mod(c.w*10.,2.)>1.)q.x=1.-q.x;vec3 p=c.xyz;p.y+=sin(t*.2+c.x)*.6;vec4 m=modelViewMatrix*vec4(p,1.);d=-m.z;m.xy+=position.xy*c.w;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec2 q;varying float d;uniform sampler2D map;uniform float n,warm;void main(){vec4 x=texture2D(map,q);float l=smoothstep(.5,.98,x.r);vec3 lo=mix(mix(vec3(.70,.84,.96),vec3(.80,.56,.70),warm),vec3(.09,.15,.34),n),hi=mix(mix(vec3(1.),vec3(1.,.88,.74),warm),vec3(.27,.35,.60),n);gl_FragColor=vec4(mix(lo,hi,l),x.a*smoothstep(0.,.14,q.x)*smoothstep(1.,.86,q.x)*smoothstep(.02,.34,q.y)*smoothstep(1.,.9,q.y)*smoothstep(4.,16.,d)*(1.-smoothstep(120.,220.,d))*.9);}' })); m.frustumCulled = false; m.renderOrder = 5; G.add(m);
  } return G;
}
