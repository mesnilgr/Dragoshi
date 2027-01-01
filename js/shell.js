// shell.js — the eggshell. It breaks along the edges of ~170 small cells, like a real one: the cracks start
// where the baby knocks and run from there, and the pieces that fall are exactly the ones drawn by the cracks.
import * as THREE from '../lib/three.module.min.js';
const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Where the baby knocks: in front, a little to the right. */
export const HIT = V(.3, .3, .9).normalize();
/** From the round ball to the egg, and the direction its surface looks at. */
const shape = (p, o) => { const y = p.y, w = (1 - .2 * sm(-.2, 1, y)) * .95; return o.set(p.x * w, y * (y > 0 ? 1.45 : 1.02) + .93, p.z * w); };
const look = (q, o) => { const y = q.y - .93; return o.set(q.x / .9, y / (y > 0 ? 2.1 : 1.04) + .12, q.z / .9).normalize(); };
const uOf = (p) => { const a = Math.atan2(p.z, -p.x) / TAU; return a < 0 ? a + 1 : a; }, vOf = (p) => .5 + Math.asin(cl(p.y, -1, 1)) / Math.PI;

let net = null;
/** The cells, who touches whom, and the big piece each one belongs to. kind: 0 cap, 1 ring, 2 bowl. */
function cells() {
  if (net) return net; let s = 20127; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, N = 170, C = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, a = i * 2.39996, q = Math.sqrt(1 - y * y), p = V(Math.cos(a) * q, y, Math.sin(a) * q).add(V(r() - .5, r() - .5, r() - .5).multiplyScalar(.2)).normalize(); C.push({ p, i }); }
  const az0 = Math.atan2(HIT.z, HIT.x), ring = Array.from({ length: 8 }, (_, i) => { const a = az0 + (i + (i ? (r() - .5) * .3 : 0)) * TAU / 8, y = i ? .1 + r() * .42 : HIT.y; return V(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)); });
  for (const c of C) {
    const j = (r() - .5) * .16, y = c.p.y + j, a = ((Math.atan2(c.p.z, c.p.x) + .4 + (r() - .5) * .3) / TAU + 2) % 1;
    c.g = y > .62 ? 0 : y < -.06 ? 20 + Math.floor(a * 4) : 1 + ring.map((q, i) => [q.dot(c.p), i]).sort((a, b) => b[0] - a[0])[0][1];
    c.near = C.filter((o) => o !== c && o.p.dot(c.p) > .78).map((o) => { const n = c.p.clone().sub(o.p), L = n.length(); return { o, n: n.divideScalar(L), late: 0 }; });
  }
  for (const c of C) for (const e of c.near) { const h = Math.sin(Math.min(c.i, e.o.i) * 12.9898 + Math.max(c.i, e.o.i) * 78.233) * 43758.5453; e.late = h - Math.floor(h); e.big = e.o.g !== c.g; }
  return (net = { C });
}
let map = null;
/** R how far the nearest crack is, G when it arrives, B how far the nearest hairline is, A how many hairlines here. */
function crackMap() {
  if (map) return map; const { C } = cells(), W = 1024, H = 512, d = new Uint8Array(W * H * 4); let c = C[0];
  for (let y = 0; y < H; y++) {
    const la = ((y + .5) / H - .5) * Math.PI, py = Math.sin(la), q = Math.cos(la);
    for (let x = 0; x < W; x++) {
      const a = (x + .5) / W * TAU, px = -Math.cos(a) * q, pz = Math.sin(a) * q, far = Math.acos(cl(px * HIT.x + py * HIT.y + pz * HIT.z, -1, 1)) / Math.PI;
      let best = c.p.x * px + c.p.y * py + c.p.z * pz; for (let go = true; go;) { go = false; for (const e of c.near) { const k = e.o.p.x * px + e.o.p.y * py + e.o.p.z * pz; if (k > best + 1e-9) { best = k; c = e.o; go = true; break; } } }
      let m = 9, h = 9, late = 0; for (const e of c.near) { const k = e.n.x * px + e.n.y * py + e.n.z * pz; if (e.big) { if (k < m) { m = k; late = e.late; } } else if (k < h) h = k; }
      const i = (y * W + x) * 4; d[i] = Math.min(255, m / .12 * 255); d[i + 1] = Math.min(255, (far * .86 + late * .14) * 255); d[i + 2] = Math.min(255, h / .12 * 255); d[i + 3] = 255 * (1 - sm(.1, .3, far + late * .12));
    }
  }
  map = new THREE.DataTexture(d, W, H); map.wrapS = THREE.RepeatWrapping; map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true; return map;
}
/** The shell's paint, with cracks that can run, open and let the light out. u: prog 0..1, wide, heat. */
export function shellMaterial(tex) {
  const u = { net: { value: null }, prog: { value: 0 }, wide: { value: .008 }, heat: { value: 0 } }, m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, roughness: .34, emissive: 0xffc070, emissiveIntensity: 0 });
  m.userData.u = u; m.customProgramCacheKey = () => 'shell';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { kNet: u.net, kProg: u.prog, kWide: u.wide, kHeat: u.heat });
    s.fragmentShader = 'uniform sampler2D kNet; uniform float kProg, kWide, kHeat; float kLine = 0., kNear = 0.;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (kProg > 0.) { vec4 k = texture2D(kNet, vMapUv); float d = k.r * .12, t = smoothstep(0., .2, kProg - k.g), w = kWide * t, aa = fwidth(d) * .8 + .0006;
        kLine = (1. - smoothstep(w - aa, w + aa, d)) * smoothstep(0., .25, t); kNear = exp(-max(d - w, 0.) * 34.) * t;
        float hair = (1. - smoothstep(0., .0035 + aa, k.b * .12)) * k.a * smoothstep(0., .1, kProg - k.g) * .38;
        float lip = smoothstep(w + .016, w + .003, d) * t * (1. - kLine), side = clamp(dFdy(d) / (fwidth(d) + 1e-5), -1., 1.);
        diffuseColor.rgb *= 1. - hair; diffuseColor.rgb *= 1. + lip * .34 * side; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .055, .035), kLine * .94); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += kHeat * (kLine * vec3(2.3, 1.45, .62) + kNear * vec3(.62, .30, .08)) * (1. - .8 * 0.);`);
  };
  m.userData.ready = () => { if (!u.net.value) u.net.value = crackMap(); };
  return m;
}
export function wholeShell(mat) {
  const g = new THREE.SphereGeometry(1, 56, 40), p = g.attributes.position, n = g.attributes.normal, a = V(), b = V(); for (let i = 0; i < p.count; i++) { shape(a.fromBufferAttribute(p, i), b); p.setXYZ(i, b.x, b.y, b.z); look(b, a); n.setXYZ(i, a.x, a.y, a.z); } const m = new THREE.Mesh(g, mat); m.castShadow = true; return m;
}
let cut = null;
/** Every piece of the broken shell, with its thickness: [{ geo, at, g }]. at: where it was on the egg. */
function pieces() {
  if (cut) return cut; const { C } = cells(), ball = new THREE.IcosahedronGeometry(1, 11), P = ball.attributes.position, tri = []; for (let i = 0; i < P.count; i += 3) tri.push([V().fromBufferAttribute(P, i).normalize(), V().fromBufferAttribute(P, i + 1).normalize(), V().fromBufferAttribute(P, i + 2).normalize()]);
  const out = new Map(), q = V(), n = V(), T = .05;
  for (const c of C) {
    let o = out.get(c.g); if (!o) out.set(c.g, o = { g: c.g, top: [], rim: [], sum: V(), k: 0 });
    for (const t of tri) {
      if (t[0].dot(c.p) < .9) continue; let L = t; for (const e of c.near) { const R = []; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], da = a.dot(e.n), db = b.dot(e.n); if (da >= 0) R.push(a); if ((da < 0) !== (db < 0) && Math.abs(da - db) > 1e-12) R.push(a.clone().lerp(b, da / (da - db)).normalize()); } L = R; if (L.length < 3) break; }
      if (L.length < 3) continue; for (let i = 1; i < L.length - 1; i++) o.top.push(L[0], L[i], L[i + 1]);
      for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; o.sum.add(shape(a, q)); o.k++; for (const e of c.near) if (e.big && Math.abs(a.dot(e.n)) < 1e-6 && Math.abs(b.dot(e.n)) < 1e-6) o.rim.push([a, b, e.n]); }
    }
  }
  cut = [...out.values()].map((o) => {
    const at = o.sum.divideScalar(o.k), pos = [], nor = [], uv = [], put = (v, m, U) => { pos.push(v.x - at.x, v.y - at.y, v.z - at.z); nor.push(m.x, m.y, m.z); uv.push(...U); }, sk = (p, deep) => { const a = shape(p, V()), m = look(a, V()); return [a.addScaledVector(m, -deep), m]; };
    for (let i = 0; i < o.top.length; i += 3) { const L = o.top.slice(i, i + 3), mid = uOf(V().add(L[0]).add(L[1]).add(L[2])); for (const p of L) { const [a, m] = sk(p, 0); let u = uOf(p); if (u - mid > .5) u--; if (mid - u > .5) u++; put(a, m, [u, vOf(p)]); } } const outer = pos.length / 3;
    for (let i = 0; i < o.top.length; i += 3) for (const j of [0, 2, 1]) { const [a, m] = sk(o.top[i + j], T); put(a, m.negate(), [0, 0]); }
    for (const [a, b, e] of o.rim) { const A = sk(a, 0)[0], B = sk(b, 0)[0], a2 = sk(a, T)[0], b2 = sk(b, T)[0]; n.copy(e).negate(); for (const v of [A, a2, B, B, a2, b2]) put(v, n, [0, 0]); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.addGroup(0, outer, 0); geo.addGroup(outer, pos.length / 3 - outer, 1); return { geo, at, g: o.g };
  }); return cut;
}
const lining = new THREE.MeshStandardMaterial({ color: 0xfff1d8, roughness: .85, side: THREE.DoubleSide, emissive: 0xffb050, emissiveIntensity: 0 });
/** The pieces as meshes, standing where they were. Same paint, same cracks: nobody sees the change. */
export function broken(mat) { return pieces().map(({ geo, at, g }) => { const m = new THREE.Mesh(geo, [mat, lining]); m.position.copy(at); m.castShadow = m.receiveShadow = true; m.userData = { at, g, kind: g === 0 ? 'cap' : g >= 20 ? 'bowl' : 'ring' }; return m; }); }
export const inside = lining;
/** A handful of crumbs of shell. */
export function crumb(mat, k) { const a = k * 2.1, g = new THREE.BufferGeometry(), q = Array.from({ length: 5 }, (_, i) => { const u = i / 5 * TAU + Math.sin(a + i * 7) * .4, r = .7 + .5 * Math.abs(Math.sin(a * 3 + i * 5)); return [Math.cos(u) * r, Math.sin(u) * r, .18 * Math.cos(u * 2 + a)]; }), p = []; for (let i = 1; i < 4; i++) p.push(...q[0], ...q[i], ...q[i + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, mat); }
/** How the four pieces of the bowl lie around the nest afterwards: [x, z, lean, turn], from the middle of the nest. */
export const REST = [[1.55, .95, -.5, .3], [-.9, 1.75, .55, 1.1], [-1.95, -.35, .7, -.6], [1.5, -1.25, -.6, .9]];
