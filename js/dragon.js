// dragon.js — the dragon itself, drawn by code. Body, scales and ornaments come from "Course des Dragons";
// here it also has a baby shape, legs to stand on, a mouth, eyelids, and a head that can look at the child.
import * as THREE from '../lib/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const SPINE = [[.62, 3.35], [.68, 3.0], [.8, 2.6], [.84, 2.2], [.64, 1.72], [.4, 1.05], [.2, .1], [.12, -1.0], [.05, -2.2], [0, -3.5], [.02, -4.8], [.12, -6.0]];
const PRX = [.16, .29, .37, .44, .3, .62, .8, .6, .38, .24, .13, .03], PRY = [.12, .22, .32, .42, .32, .58, .7, .54, .33, .21, .12, .03];
const spine = new THREE.CatmullRomCurve3(SPINE.map((p) => V(0, p[0], p[1])));
const prof = (t, A) => { const f = t * (A.length - 1), i = Math.min(A.length - 2, Math.floor(f)), a = f - i; return lerp(A[i], A[i + 1], a * a * (3 - 2 * a)); };

/** Rounds off the two ends of a tube: a over the first part, b over the last. */
const cap = (t, a, b) => Math.sqrt(Math.max(.0004, 1 - (t < a ? (1 - t / a) ** 2 : 0) - (t > 1 - b ? (1 - (1 - t) / b) ** 2 : 0)));

/** One coloured piece. o: { t: place along the body 0..1, h: how much it follows the head, j: how much it follows the jaw } */
function part(geo, color, pos = [0, 0, 0], rot, scl, o = {}) {
  geo = geo.index ? geo.toNonIndexed() : geo;
  geo.applyMatrix4(new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), V(...(scl || [1, 1, 1]))));
  const n = geo.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  geo.userData = o; return geo;
}
/** A tube of changing thickness along a curve. */
function loft(curve, rx, ry, S, M, colF, o = {}) {
  const pos = [], nor = [], col = [], uv = [], at = [], idx = [], up = V(0, 1, 0), side = V(), u2 = V(), nn = V(), c = new THREE.Color(); let len = 0, prev = null;
  for (let i = 0; i <= S; i++) {
    const t = i / S, p = curve(t), tn = curve(Math.min(1, t + .001)).sub(curve(Math.max(0, t - .001))).normalize();
    if (prev) len += p.distanceTo(prev); prev = p.clone();
    side.crossVectors(tn, up).normalize(); if (side.lengthSq() < .1) side.set(1, 0, 0); u2.crossVectors(side, tn).normalize();
    const a = rx(t), b = ry(t);
    for (let j = 0; j <= M; j++) {
      const th = j / M * Math.PI * 2, cx = Math.cos(th), sy = Math.sin(th), yy = sy * (sy < 0 ? b * .86 : b);
      pos.push(p.x + side.x * a * cx + u2.x * yy, p.y + side.y * a * cx + u2.y * yy, p.z + side.z * a * cx + u2.z * yy);
      nn.set(0, 0, 0).addScaledVector(side, cx / Math.max(a, .01)).addScaledVector(u2, sy / Math.max(b, .01)).normalize(); nor.push(nn.x, nn.y, nn.z);
      colF(c, t, sy); col.push(c.r, c.g, c.b); uv.push(j / M * 3, len * 2.1); at.push(t);
    }
  }
  for (let i = 0; i < S; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(), A = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k));
  A('position', pos, 3); A('normal', nor, 3); A('color', col, 3); A('uv', uv, 2); if (o.body) A('aT', at, 1);
  g.setIndex(idx); const a0 = g.attributes.normal.array.slice(); g.computeVertexNormals(); const q = g.attributes.normal, n1 = V(), n2 = V(); // true slopes: without them the tip of the nose catches light like an edge
  for (let i = 0; i <= S; i++) { const a = i * (M + 1), b = a + M; n1.fromBufferAttribute(q, a).add(n2.fromBufferAttribute(q, b)).normalize(); q.setXYZ(a, n1.x, n1.y, n1.z); q.setXYZ(b, n1.x, n1.y, n1.z); }
  for (let i = 0; i < q.count; i++) { n1.fromBufferAttribute(q, i); n2.fromArray(a0, i * 3); if (n1.dot(n2) < -.05) n1.negate(); if (n1.lengthSq() < .1) n1.copy(n2); q.setXYZ(i, n1.x, n1.y, n1.z); }
  const r = g.toNonIndexed(); r.userData = o; return r;
}
const fill = (g, name, f) => { const p = g.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = f(p.getZ(i)); g.setAttribute(name, new THREE.BufferAttribute(a, 1)); };
function merge(parts) {
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const out = new THREE.BufferGeometry();
  for (const [name, k] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['aT', 1], ['aH', 1], ['aJ', 1]]) {
    const a = new Float32Array(n * k); let o = 0;
    for (const g of parts) { const s = g.attributes[name]; if (s) a.set(s.array, o); o += g.attributes.position.count * k; }
    out.setAttribute(name, new THREE.BufferAttribute(a, k));
  }
  return out;
}

// ---------------------------------------------------------------- baby proportions: a big head, a short tail
const HC = V(0, .78, 1.75);
function warp(p, k) {
  if (!k) return p;
  const h = sm(1.0, 1.9, p.z), s = 1 + .85 * k * h;
  if (p.z > 2.55) p.z = 2.55 + (p.z - 2.55) * (1 - .38 * k);
  p.x = HC.x + (p.x - HC.x) * s; p.y = HC.y + (p.y - HC.y) * s + .3 * k * h; p.z = HC.z + (p.z - HC.z) * s;
  if (p.z < -1) p.z = -1 + (p.z + 1) * (1 - .52 * k);
  p.z = p.z > 0 && h < 1 ? p.z * (1 - .1 * k * (1 - h)) : p.z;
  const b = Math.exp(-((p.z + .1) ** 2) / 1.6) * k; p.x *= 1 + .16 * b; p.y = p.y < .3 ? .3 + (p.y - .3) * (1 + .1 * b) : p.y;
  return p;
}
function warpGeo(g, k) { const a = g.attributes.position, v = V(); for (let i = 0; i < a.count; i++) { warp(v.fromBufferAttribute(a, i), k); a.setXYZ(i, v.x, v.y, v.z); } return g; }

// ---------------------------------------------------------------- textures drawn once
function canvasTex(S, draw, srgb = true) { const cv = document.createElement('canvas'); cv.width = cv.height = S; draw(cv.getContext('2d'), S); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const scales = canvasTex(256, (x, S) => {
    x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, S, S);
    for (let r = 8; r >= -1; r--) for (let c = -1; c < 9; c++) {
      const cx = c * 32 + (r % 2 ? 16 : 0), cy = r * 32, g = x.createRadialGradient(cx, cy + 4, 3, cx, cy + 4, 22);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.75, '#efefef'); g.addColorStop(1, '#b9b9b9'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy + 6, 19, 0, 7); x.fill();
    }
  });
  scales.wrapS = scales.wrapT = THREE.RepeatWrapping;
  const eye = canvasTex(128, (x, S) => {
    x.fillStyle = '#3a1606'; x.fillRect(0, 0, S, S); const g = x.createRadialGradient(64, 84, 6, 64, 66, 62); g.addColorStop(0, '#ffe88a'); g.addColorStop(.45, '#ffb02e'); g.addColorStop(.8, '#d8620f'); g.addColorStop(1, '#5a2206');
    x.fillStyle = g; x.beginPath(); x.ellipse(64, 65, 58, 61, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,236,160,.35)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; x.beginPath(); x.moveTo(64 + Math.cos(a) * 32, 65 + Math.sin(a) * 40); x.lineTo(64 + Math.cos(a) * 50, 65 + Math.sin(a) * 54); x.stroke(); }
    x.fillStyle = '#170a06'; x.beginPath(); x.ellipse(64, 64, 33, 43, 0, 0, 7); x.fill(); const q = x.createLinearGradient(0, 0, 0, 50); q.addColorStop(0, 'rgba(20,6,0,.75)'); q.addColorStop(1, 'rgba(20,6,0,0)'); x.fillStyle = q; x.fillRect(0, 0, S, 50);
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(49, 42, 15, 17, -.3, 0, 7); x.fill(); x.beginPath(); x.arc(82, 88, 7.5, 0, 7); x.fill(); x.globalAlpha = .6; x.beginPath(); x.arc(47, 84, 4, 0, 7); x.fill(); x.globalAlpha = 1;
  });
  return (TEX = { scales, eye });
}

// ---------------------------------------------------------------- shader: tail sways, head turns, jaw opens, lids close
const HEAD = `
#include <begin_vertex>
{ float cj=cos(uJaw*aJ),sj=sin(uJaw*aJ); vec3 q=transformed-uJP; transformed=uJP+vec3(q.x,q.y*cj-q.z*sj,q.y*sj+q.z*cj);
  float tw=smoothstep(.42,1.,aT); transformed.x+=sin(uTime*2.1-aT*7.)*tw*tw*uSway; transformed.y+=(sin(uTime*1.6-aT*5.5)*.22+uTail)*tw*tw;
  vec3 h=transformed-uHP; float a=uNod*aH,b=uTurn*aH,c=uTilt*aH;
  h=vec3(h.x*cos(c)-h.y*sin(c),h.x*sin(c)+h.y*cos(c),h.z);
  h=vec3(h.x,h.y*cos(a)-h.z*sin(a),h.y*sin(a)+h.z*cos(a)); h=vec3(h.x*cos(b)+h.z*sin(b),h.y,-h.x*sin(b)+h.z*cos(b)); transformed=uHP+h; }`;
/** The light follows the head and the jaw: same turns for the normals as for the points. */
const TURN = `
#include <beginnormal_vertex>
{ float cj=cos(uJaw*aJ),sj=sin(uJaw*aJ); vec3 h=objectNormal; h=vec3(h.x,h.y*cj-h.z*sj,h.y*sj+h.z*cj); float a=uNod*aH,b=uTurn*aH,c=uTilt*aH;
  h=vec3(h.x*cos(c)-h.y*sin(c),h.x*sin(c)+h.y*cos(c),h.z);
  h=vec3(h.x,h.y*cos(a)-h.z*sin(a),h.y*sin(a)+h.z*cos(a)); objectNormal=vec3(h.x*cos(b)+h.z*sin(b),h.y,-h.x*sin(b)+h.z*cos(b)); }`;
function rig(m, u, frag) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT,aH,aJ;uniform float uTime,uSway,uNod,uTurn,uTilt,uJaw,uTail;uniform vec3 uHP,uJP;').replace('#include <beginnormal_vertex>', TURN).replace('#include <begin_vertex>', HEAD);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim,uLidC;uniform float uRimK,uLid;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + frag);
  };
  m.customProgramCacheKey = () => frag;
  return m;
}

// ---------------------------------------------------------------- geometry
function bodyGeo(L) {
  const main = new THREE.Color(L.main), belly = new THREE.Color(L.belly), dark = main.clone().multiplyScalar(.6), horn = 0xfff1d6, P = [];
  P.push(loft((t) => spine.getPoint(t), (t) => prof(t, PRX) * cap(t, .035, .001), (t) => prof(t, PRY) * cap(t, .035, .001), 96, 20, (c, t, sy) => {
    if (sy < -.36 && t > .19 && t < .95) { c.copy(belly); if (Math.floor(t * 64) % 2) c.multiplyScalar(.9); }
    else { c.copy(main).lerp(dark, clamp(sy, 0, 1) * .5); if (t < .19) c.lerp(belly, clamp(-sy, 0, 1) * .75); }
  }, { body: true }));
  for (let u = .25; u < .97; u += .034) { const p = spine.getPoint(u), r = prof(u, PRY), s = ((1 - u) * .62 + .13) * (u < .4 ? .55 + (u - .25) * 3 : 1); P.push(part(new THREE.ConeGeometry(s * .46, s * 1.3, 4), L.crest, [p.x, p.y + r * .92 + s * .4, p.z - s * .15], [-.55, 0, 0], [1, 1, .55], { t: u })); }
  const hornC = (pts, r) => { const k = new THREE.CatmullRomCurve3(pts); P.push(loft((t) => k.getPoint(t), (t) => r * (1 - t) + .014, (t) => r * (1 - t) + .014, 10, 7, (c, t) => c.set(horn).multiplyScalar(1 - t * .2), { t: .2 })); };
  for (const sx of [-1, 1]) {
    hornC([V(sx * .24, 1.08, 2.15), V(sx * .36, 1.34, 1.85), V(sx * .44, 1.46, 1.45), V(sx * .48, 1.42, 1.15)], .12);
    P.push(part(new THREE.ConeGeometry(.2, .62, 4), L.crest, [sx * .58, .88, 1.95], [-.35, 0, -sx * 1.25], [1, 1, .35], { t: .2 }));       // ears
    P.push(part(new THREE.SphereGeometry(.045, 8, 6), 0x2a1710, [sx * .11, .76, 3.24], 0, 0, { t: .05 }));                                 // nostrils
    P.push(part(new THREE.SphereGeometry(.12, 10, 8), 0xff9a8c, [sx * .31, .72, 2.62], 0, [.45, .6, 1], { t: .1 }));                       // cheeks
  }
  // lower jaw, tongue and the dark of the mouth
  const jc = new THREE.CatmullRomCurve3([V(0, .55, 2.1), V(0, .5, 2.6), V(0, .52, 3.0), V(0, .56, 3.26)]), jr = (t) => (.3 * (1 - t) + .15) * cap(t, .2, .22);
  P.push(loft((t) => jc.getPoint(t), jr, (t) => .11 * cap(t, .2, .22), 20, 14, (c) => c.copy(main).lerp(belly, .6), { t: .08, j: 1 }));
  P.push(part(new THREE.SphereGeometry(.2, 12, 8), 0x7a1626, [0, .57, 2.72], 0, [1, .2, 2.3], { t: .08, j: .45 }));
  P.push(part(new THREE.SphereGeometry(.14, 12, 8), 0xff7f8e, [0, .6, 2.76], 0, [1, .22, 2.3], { t: .08, j: .92 }));
  P.push(part(new THREE.OctahedronGeometry(.5, 0), L.crest, [0, .14, -6.2], 0, [.16, .8, .95], { t: 1 }));
  if (L.lv >= 1) for (const sx of [-1, 1]) { // the young dragon: great horns and a ruff
    hornC([V(sx * .2, 1.12, 2.15), V(sx * .42, 1.62, 1.75), V(sx * .62, 1.98, 1.05), V(sx * .6, 2.22, .45)], .17);
    for (let k = 0; k < 3; k++) P.push(part(new THREE.ConeGeometry(.2, 1.05 - k * .16, 3), L.crest, [sx * (.55 + k * .03), .98 - k * .3, 1.72], [-.7, 0, -sx * (1.1 + k * .42)], [1, 1, .35], { t: .22 }));
  }
  const GOLD = 0xffc531, GEM = ((h) => (h.getHSL({}).h > .93 || h.getHSL({}).h < .1 ? 0x35b8ff : 0xff3f6a))(new THREE.Color(L.main));
  if (L.lv >= 2) { // bigger: golden rings on its horns, shoulder spikes, a fan at the end of its tail
    for (const sx of [-1, 1]) {
      const horn = new THREE.CatmullRomCurve3([V(sx * .2, 1.12, 2.15), V(sx * .42, 1.62, 1.75), V(sx * .62, 1.98, 1.05), V(sx * .6, 2.22, .45)]); for (const [u, r] of [[.34, .135], [.54, .1], [.72, .068]]) { const p = horn.getPointAt(u), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), horn.getTangentAt(u))); P.push(part(new THREE.TorusGeometry(r, .034, 10, 22), GOLD, p.toArray(), [q.x, q.y, q.z], 0, { t: .1 })); }
      for (let k = 0; k < 3; k++) P.push(part(new THREE.ConeGeometry(.15, .72 - k * .12, 5), L.crest, [sx * (.66 - k * .05), .62 + k * .02, .95 - k * .42], [-.55, 0, -sx * 1.15], [1, 1, .6], { t: .3 }));
      P.push(part(new THREE.OctahedronGeometry(.46, 0), L.crest, [sx * .34, .14, -5.9], [0, sx * .55, 0], [.16, .55, 1], { t: 1 }));
    }
  }
  if (L.lv >= 3) { // majestic: a golden collar with its stone, and a mane of tall plates
    P.push(part(new THREE.TorusGeometry(.6, .1, 12, 34), GOLD, [0, .62, 1.42], [-.35, 0, 0], [1, 1.08, 1], { t: .24 })); P.push(part(new THREE.OctahedronGeometry(.2, 1), GEM, [0, .05, 1.78], 0, [1, 1.25, .8], { t: .24 }));
    for (let k = 0; k < 6; k++) P.push(part(new THREE.ConeGeometry(.2, .95 - Math.abs(k - 2) * .1, 4), L.crest, [0, 1.16 - k * .05, 1.15 - k * .5], [-.6, 0, 0], [.35, 1, 1], { t: .26 + k * .04 }));
  }
  if (L.lv >= 4) { // legendary: a crown of golden horns
    for (let k = -2; k <= 2; k++) P.push(part(new THREE.ConeGeometry(.085, .52 - Math.abs(k) * .07, 8), GOLD, [k * .13, 1.3 - Math.abs(k) * .035, 2.05], [-.25, 0, -k * .16], 0, { t: .1 })); for (const sx of [-1, 1]) hornC([V(sx * .5, .95, 1.9), V(sx * .85, 1.15, 1.6), V(sx * 1.08, 1.5, 1.25), V(sx * 1.05, 1.85, .95)], .11);
  }
  for (const g of P) {
    const o = g.userData; if (!g.attributes.aT) fill(g, 'aT', () => o.t ?? .3);
    fill(g, 'aJ', () => o.j || 0); fill(g, 'aH', (z) => (o.t !== undefined && o.t < .24 ? sm(1.0, 1.9, Math.max(z, 1.75)) : sm(1.0, 1.9, z)));
    warpGeo(g, L.baby);
  }
  return merge(P);
}
function eyesGeo(k) {
  const P = [];
  for (const sx of [-1, 1]) {
    const R = .17 + .055 * k, g = new THREE.SphereGeometry(R, 18, 14), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, .5 - p.getX(i) / R * .5, .5 + p.getY(i) / R * .5);
    g.rotateY(sx * .74); g.translate(sx * .31, .93, 2.45);
    const n = g.toNonIndexed(); n.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count * 3).fill(1), 3));
    fill(n, 'aT', () => .1); fill(n, 'aH', () => 1); fill(n, 'aJ', () => 0); P.push(warpGeo(n, k));
  }
  return merge(P);
}
function legGeo(L, back, sx) {
  const main = new THREE.Color(L.main), dark = main.clone().multiplyScalar(.62), low = -1.3 + .4 * L.baby, w = 1 + .25 * L.baby, P = [];
  const c = new THREE.CatmullRomCurve3(back ? [V(0, .15, 0), V(sx * .16, -.3, .24), V(sx * .1, low * .62, -.08), V(sx * .1, low + .1, .02)] : [V(0, .15, 0), V(sx * .1, -.35, -.06), V(sx * .1, low + .1, .04)]);
  P.push(loft((t) => c.getPoint(t), (t) => .27 * w * (1 - t * .45), (t) => (back ? .36 : .28) * w * (1 - t * .5), 10, 10, (q, t, sy) => q.copy(main).lerp(dark, clamp(sy, 0, 1) * .3)));
  P.push(part(new THREE.SphereGeometry(.2 * w, 12, 8), main, [sx * .1, low + .08, .12], 0, [1, .5, 1.35]));
  for (let i = -1; i <= 1; i++) P.push(part(new THREE.ConeGeometry(.045, .15, 5), 0xfff1d6, [sx * .1 + i * .11, low + .05, .12 + .27 * w], [1.5, 0, 0]));
  for (const g of P) { fill(g, 'aT', () => .3); fill(g, 'aH', () => 0); fill(g, 'aJ', () => 0); }
  return merge(P);
}

// ---------------------------------------------------------------- wings
const WR = { E: [1.3, .15, -.15], W: [2.5, .35, .2], F: [[4.75, .15, -.05], [4.45, 0, -1.35], [3.55, -.05, -2.3], [2.15, -.05, -2.8]], B: [0, 0, -2.1] }, WN = 60;
function wingGeo(L) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WN * 3), 3));
  const col = new Float32Array(WN * 3), W = new THREE.Color(L.wing), bone = new THREE.Color(L.main).multiplyScalar(.7), light = W.clone().lerp(new THREE.Color(0xffffff), .3), edge = W.clone().multiplyScalar(.6);
  const set = (i, c) => { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; };
  for (let i = 0; i < 8; i++) set(i, i === 7 ? W : edge); for (let i = 8; i < 12; i++) set(i, light); for (let i = 12; i < WN; i++) set(i, bone);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const idx = [2, 3, 8, 2, 8, 4, 2, 4, 9, 2, 9, 5, 2, 5, 10, 2, 10, 6, 2, 6, 11, 2, 11, 7, 2, 7, 1, 1, 7, 0, 0, 2, 1];
  for (let b = 0; b < 12; b++) { const o = 12 + b * 4; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  g.setIndex(idx); return g;
}
const _w = Array.from({ length: 12 }, () => V()), a1 = V(), a2 = V(), a3 = V();
function poseWing(g, flap, fold) {
  const S = _w[0].set(0, 0, 0), E = _w[1].fromArray(WR.E), W = _w[2].fromArray(WR.W);
  E.lerp(a1.set(.75, .5, -.55), fold); const Wr = a3.fromArray(WR.W); W.lerp(a1.set(.95, 1.0, .1), fold);
  for (let i = 0; i < 4; i++) { const f = _w[3 + i].fromArray(WR.F[i]).sub(Wr).multiplyScalar(1 - .3 * fold), a = (1.15 - i * .2) * fold, ca = Math.cos(a), sa = Math.sin(a), x = f.x * ca + f.z * sa, z = -f.x * sa + f.z * ca; f.set(x * (1 - .6 * fold), f.y - .28 * fold * (1 + i * .2), z).add(W); }
  _w[7].fromArray(WR.B);
  [[3, 4], [4, 5], [5, 6], [6, 7]].forEach(([a, b], i) => { const m = _w[8 + i].lerpVectors(_w[a], _w[b], .5); m.lerp(i < 3 ? W : a1.lerpVectors(S, W, .5), .24); });
  const pa = g.attributes.position.array;
  for (let i = 0; i < 12; i++) { const p = _w[i], k = clamp(p.x / 4.7, 0, 1), a = flap * (.55 + .45 * k) + k * k * .12, ca = Math.cos(a), sa = Math.sin(a), x = p.x * ca - p.y * sa, y = p.x * sa + p.y * ca; p.x = x; p.y = y; p.toArray(pa, i * 3); }
  let o = 12;
  for (const side of [1, -1]) for (const [a, b, wa, wb] of [[0, 1, .14, .11], [1, 2, .11, .09], [2, 3, .07, .02], [2, 4, .06, .02], [2, 5, .055, .02], [2, 6, .05, .02]]) {
    const A = _w[a], B = _w[b]; a1.subVectors(B, A); a2.set(-a1.z, 0, a1.x).normalize(); const lift = .045 * side;
    for (const [Q, w] of [[A, wa], [B, wb]]) for (const s of [1, -1]) { pa[o * 3] = Q.x + a2.x * w * s; pa[o * 3 + 1] = Q.y + lift; pa[o * 3 + 2] = Q.z + a2.z * w * s; o++; }
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}

/**
 * look: { main, belly, crest, wing: colours; baby: 1 just hatched .. 0 grown; wings: size 0..1; lv: ornaments }
 * pose (d.p) is read at every update: lid 0..1, jaw, nod, turn, tilt, tail, fold 0..1, flap (amount), rate, walk (amount), step (speed), legs (tucked 0..1), breath
 */
const _m = V();
export class Dragon {
  constructor() {
    this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in); this.t = 0; this.ph = 0; this.sp = 0; this.blink = 2; this.parts = [];
    this.p = { lid: 0, jaw: 0, nod: 0, turn: 0, tilt: 0, tail: 0, fold: 1, flap: 0, rate: 9, walk: 0, step: 9, legs: 0, sway: .6, squash: 0 };
    const c = () => ({ value: new THREE.Color() });
    this.u = { uTime: { value: 0 }, uSway: { value: .6 }, uNod: { value: 0 }, uTurn: { value: 0 }, uTilt: { value: 0 }, uJaw: { value: 0 }, uTail: { value: 0 }, uHP: { value: V() }, uJP: { value: V() }, uRim: c(), uLidC: c(), uRimK: { value: .35 }, uLid: { value: 0 } };
    const T = textures();
    this.mat = rig(new THREE.MeshStandardMaterial({ vertexColors: true, map: T.scales, roughness: .55, metalness: .04 }), this.u, 'float rf=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=uRim*pow(rf,3.)*uRimK;');
    this.eyeMat = rig(new THREE.MeshStandardMaterial({ map: T.eye, roughness: .12, emissive: 0xffffff, emissiveMap: T.eye, emissiveIntensity: .3 }), this.u, 'float ld=1.-uLid;if(vMapUv.y>ld){diffuseColor.rgb=uLidC;totalEmissiveRadiance=uLidC*.1;}if(uLid>.3&&abs(vMapUv.y-max(ld,.3))<.05){diffuseColor.rgb=uLidC*.25;totalEmissiveRadiance=vec3(0.);}');
    this.wm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .62, emissive: 0xffffff, emissiveIntensity: .1 });
  }
  build(look) {
    this.look = { ...look }; const L = this.look, k = L.baby;
    for (const m of this.parts) { m.parent.remove(m); m.geometry.dispose(); } this.parts = [];
    const add = (geo, mat, to = this.in) => { const m = new THREE.Mesh(geo, mat); m.castShadow = mat !== this.eyeMat; m.frustumCulled = false; to.add(m); this.parts.push(m); return m; };
    add(bodyGeo(L), this.mat); add(eyesGeo(k), this.eyeMat);
    this.legs = [[.95, 0], [-.85, 1]].flatMap(([z, back]) => [-1, 1].map((sx) => { const m = add(legGeo(L, back, sx), this.mat); m.position.copy(warp(V(sx * .46, .02, z), k)); m.userData = { back, sx }; return m; }));
    this.wg = wingGeo(L); this.wings = [1, -1].map((s) => { const m = add(this.wg, this.wm); m.position.copy(warp(V(s * .42, .52, .7), k)); const w = Math.max(.001, L.wings); m.scale.set(s * w, w, w); m.visible = L.wings > .01; return m; });
    this.wm.emissive.set(L.wing); this.u.uRim.value.set(0xfff2d0); this.u.uLidC.value.set(L.main).multiplyScalar(.85);
    this.u.uHP.value.copy(warp(V(0, .5, 1.15), k)); this.u.uJP.value.copy(warp(V(0, .6, 2.05), k)); this.mouth0 = warp(V(0, .6, 3.3), k); this.head0 = warp(V(0, .9, 2.3), k);
    this.foot = 1.3 - .4 * k - .02; this.in.position.y = this.foot; this.size(L.scale || lerp(.95, .62, k));
  }
  size(s) { this.scale = s; this.g.scale.setScalar(s); }
  wingSize(w) { this.look.wings = w; this.wings.forEach((m, i) => { const q = Math.max(.001, w); m.scale.set(i ? -q : q, q, q); m.visible = w > .01; }); }
  /** A point of the head in the world, after the head has turned. */
  at(p0, out = V()) {
    const u = this.u, h = out.copy(p0).sub(u.uHP.value), e = (x, c, s, y) => x * c - y * s;
    const c = u.uTilt.value, a = u.uNod.value, b = u.uTurn.value;
    h.set(e(h.x, Math.cos(c), Math.sin(c), h.y), h.x * Math.sin(c) + h.y * Math.cos(c), h.z);
    h.set(h.x, h.y * Math.cos(a) - h.z * Math.sin(a), h.y * Math.sin(a) + h.z * Math.cos(a));
    h.set(h.x * Math.cos(b) + h.z * Math.sin(b), h.y, -h.x * Math.sin(b) + h.z * Math.cos(b)).add(u.uHP.value);
    return this.in.localToWorld(h);
  }
  /** Between the two jaws, however open they are. */
  mouth(out) { const q = this.mouth0, j = this.u.uJaw.value * .55, P = this.u.uJP.value, r = (q.z - P.z) * (1 - .2 * Math.min(1, j)); return this.at(_m.set(q.x, P.y + (q.y - P.y) - Math.sin(j) * r, P.z + Math.cos(j) * r), out); }
  face(out) { return this.at(this.head0, out); }
  update(dt) {
    const p = this.p, u = this.u, q = (x, v, r = 12) => { u[x].value += (v - u[x].value) * (1 - Math.exp(-r * dt)); };
    this.t += dt; this.ph += dt * p.rate; this.sp += dt * p.step;
    this.blink -= dt; if (this.blink < -.16) this.blink = 1.6 + Math.random() * 3;
    u.uTime.value = this.t; u.uLid.value = Math.max(p.lid, this.blink < 0 ? 1 : 0);
    q('uSway', p.sway, 4); q('uNod', p.nod + Math.sin(this.t * 1.5) * .03); q('uTurn', p.turn, 7); q('uTilt', p.tilt, 7); q('uJaw', p.jaw, 16); q('uTail', p.tail, 5);
    if (this.wg && this.look.wings > .01) poseWing(this.wg, Math.sin(this.ph) * p.flap + (1 - p.fold) * .15, p.fold);
    for (const m of this.legs || []) { const { back, sx } = m.userData, s = Math.sin(this.sp + (back ? Math.PI : 0) + (sx > 0 ? Math.PI : 0)); m.rotation.x = s * .6 * p.walk + p.legs * (back ? 1.25 : .95); m.position.y = warpY(m, this) + Math.max(0, Math.cos(this.sp + (back ? Math.PI : 0) + (sx > 0 ? Math.PI : 0))) * .14 * p.walk; }
    const br = Math.sin(this.t * 2) * .012; this.in.scale.set(1 + p.squash * .5 + br, 1 - p.squash + br, 1 + p.squash * .5); this.in.position.y = this.foot * (1 - p.squash);
  }
}
function warpY(m, d) { if (m.userData.y0 === undefined) m.userData.y0 = m.position.y; return m.userData.y0; }
export { part as piece };
