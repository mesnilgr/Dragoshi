// world.js — the island, the sky, the clock and the camera. Everything is drawn by code.
// Water is at y = 0. What the child writes can leave something here for good (nest, tree, keepsake).
import * as THREE from '../lib/three.module.min.js';
import { Dragon } from './dragon.js';
import * as N from './nature.js';
import { building } from './build.js';
import { BUILD, byName } from './isle.js';
import { makeSky } from './sky.js';
import { shellMaterial, wholeShell, broken, inside, REST } from './shell.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
const sm = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

/** Where things are on the island (x, z). */
export const SPOT = { home: [0.4, 1.6], nest: [-3.1, -0.6], pool: [4.9, 0.6], rock: [3.6, -4.2], tree: [-5.6, -4.6], keep: [-2.7, -4.0], fire: [2.5, -1.5] };
export const ROCK_H = 2.3;

export function ground(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), R = 13.5 + 1.3 * Math.sin(a * 3 + .6) + .7 * Math.sin(a * 5 + 2);
  let h = -1.2 + 2.0 * sm(R + 1.2, R - 4.4, r) + .9 * Math.exp(-((x + 7.5) ** 2 + (z + 7) ** 2) / 9);
  const p = Math.hypot(x - SPOT.pool[0], z - SPOT.pool[1]); h -= .75 * sm(2.0, 1.1, p);
  return h;
}

// ---------------------------------------------------------------- small builders
const MATS = new Map();
export function M(color, o = {}) { const k = color + JSON.stringify(o); if (!MATS.has(k)) MATS.set(k, new THREE.MeshStandardMaterial({ color, roughness: .75, ...o })); return MATS.get(k); }
export function mesh(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], o) { const m = new THREE.Mesh(geo, color.isMaterial ? color : M(color, o)); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...(typeof scl === 'number' ? [scl, scl, scl] : scl)); m.castShadow = m.receiveShadow = true; return m; }
export const group = (...kids) => { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; };
const ball = (r, c, p, s, o) => mesh(new THREE.SphereGeometry(r, 20, 14), c, p, [0, 0, 0], s, o);
const cone = (r, h, c, p, rot, n = 10) => mesh(new THREE.ConeGeometry(r, h, n), c, p, rot);
const rod = (a, b, h, c, p, rot, n = 10) => mesh(new THREE.CylinderGeometry(a, b, h, n), c, p, rot);

/** A soft curved fruit: f gives its thickness from one end (0) to the other (1). */
const curved = (L, bend, f, color) => { const g = new THREE.CylinderGeometry(1, 1, 1, 18, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, a = (t - .5) * bend, R = L / bend, q = f(t), x = p.getX(i) * q, r = R + x; p.setXYZ(i, Math.sin(a) * r, Math.cos(a) * r - R, p.getZ(i) * q); } g.computeVertexNormals(); return mesh(g, color, [0, 0, 0], [0, 0, 0], 1, { roughness: .4 }); };
export const FOOD = {
  apple: () => group(ball(.3, 0xe2382f, [0, 0, 0], [1, .92, 1]), rod(.02, .03, .2, 0x6b4323, [0, .32, 0], [0, 0, .2]), mesh(new THREE.SphereGeometry(.12, 8, 6), 0x5cb43c, [.12, .36, 0], [0, 0, .5], [1, .25, .6])),
  banana: () => group(curved(1.0, 1.9, (t) => .145 * Math.sin(Math.PI * (t * .84 + .1)) ** .55, 0xffd12e).rotateZ(Math.PI).translateY(-.02), ball(.05, 0x7a5a1e, [.43, .2, 0]), ball(.045, 0x7a5a1e, [-.42, .2, 0])),
  plum: () => group(ball(.28, 0x7a3fb0, [0, 0, 0], [.95, 1.1, .95]), rod(.02, .02, .16, 0x6b4323, [0, .36, 0])),
  carrot: () => group(cone(.16, .8, 0xff8a1f, [0, 0, 0], [0, 0, Math.PI]), ...[-.3, 0, .3].map((a) => cone(.06, .36, 0x4fae3a, [-a * .3, .54, 0], [0, 0, a]))),
  salad: () => group(...[0, 1, 2, 3, 4, 5, 6].map((i) => mesh(new THREE.IcosahedronGeometry(.2, 1), i % 2 ? 0x86d046 : 0x5db537, [Math.cos(i * 1.05) * .17 * (i > 0), i ? 0 : .12, Math.sin(i * 1.05) * .17 * (i > 0)], [i, i, 0], [1, .8, 1]))),
  strawberry: () => group(mesh(new THREE.SphereGeometry(.28, 20, 16), 0xf03048, [0, 0, 0], [0, 0, 0], [.95, 1.15, .95], { roughness: .4 }), ...Array.from({ length: 22 }, (_, i) => { const y = 1 - 2 * (i + 1.5) / 25, q = Math.sqrt(1 - y * y), a = i * 2.4; return ball(.018, 0xffe08a, [Math.cos(a) * q * .27, y * .325, Math.sin(a) * q * .27]); }), ...[0, 1, 2, 3, 4].map((i) => cone(.07, .24, 0x4fae3a, [Math.cos(i * 1.26) * .1, .32, Math.sin(i * 1.26) * .1], [Math.sin(i * 1.26) * 1.2, 0, -Math.cos(i * 1.26) * 1.2], 6))),
  pear: () => group(mesh(new THREE.LatheGeometry([[0, -.34], [.2, -.31], [.3, -.16], [.27, .02], [.16, .2], [.12, .32], [.06, .38], [0, .39]].map(([x, y]) => new THREE.Vector2(x, y)), 24), 0xc9d84a, [0, 0, 0], [0, 0, 0], 1, { roughness: .5 }), rod(.018, .025, .18, 0x6b4323, [.01, .45, 0], [0, 0, .2])),
  cherry: () => group(ball(.19, 0xc81a34, [-.2, -.16, 0], 1, { roughness: .25 }), ball(.19, 0xd8243e, [.2, -.2, .04], 1, { roughness: .25 }), rod(.014, .014, .5, 0x5aa83f, [-.1, .18, 0], [0, 0, -.42]), rod(.014, .014, .54, 0x5aa83f, [.11, .17, .02], [0, 0, .36]), mesh(new THREE.SphereGeometry(.13, 8, 6), 0x5cb43c, [.13, .42, 0], [0, 0, .3], [1, .25, .6])),
  orange: () => group(ball(.29, 0xff8f1f, [0, 0, 0], 1, { roughness: .6 }), ball(.035, 0x4f8a34, [0, .285, 0], [1, .5, 1]), mesh(new THREE.SphereGeometry(.12, 8, 6), 0x5cb43c, [.12, .33, 0], [0, 0, .4], [1, .2, .55])),
  tomato: () => group(ball(.3, 0xe63323, [0, 0, 0], [1.08, .88, 1.08], { roughness: .3 }), ...[0, 1, 2, 3, 4].map((i) => cone(.045, .2, 0x4b9c38, [Math.cos(i * 1.26) * .09, .265, Math.sin(i * 1.26) * .09], [Math.sin(i * 1.26) * 1.4, 0, -Math.cos(i * 1.26) * 1.4], 5))),
  olive: () => group(ball(.22, 0x8a9a35, [0, 0, 0], [1.35, 1, 1], { roughness: .3 }), ball(.06, 0xd8432c, [.285, 0, .03])),
  melon: () => group(mesh(new THREE.SphereGeometry(.34, 24, 18), 0xa8d46a, [0, 0, 0], [0, 0, 0], [1.1, 1, 1]), ...Array.from({ length: 8 }, (_, i) => mesh(new THREE.TorusGeometry(.342, .012, 6, 30), 0x5f9a3c, [0, 0, 0], [0, i / 8 * Math.PI, 0], [1.1, 1, 1])), rod(.025, .03, .14, 0x6b8a3a, [0, .38, 0])),
  grape: () => group(...[[0, -.36], [-.1, -.2], [.1, -.2], [-.2, -.03], [0, -.03], [.2, -.03], [-.1, .13], [.1, .13], [-.24, .15], [.24, .15]].flatMap(([x, y], i) => [0, 1].slice(0, i ? 2 : 1).map((k) => ball(.115, (i + k) % 2 ? 0x7d4bd0 : 0x6a3cba, [x, y, k ? -.1 : .07], 1, { roughness: .25 }))), rod(.018, .022, .2, 0x6b4323, [0, .32, 0])),
  bread: () => group(mesh(new THREE.CapsuleGeometry(.2, .44, 8, 20).rotateZ(Math.PI / 2), 0xd9964a, [0, 0, 0], [0, 0, .25], [1, .85, 1], { roughness: .8 }), ...[-.2, 0, .2].map((x) => mesh(new THREE.CapsuleGeometry(.03, .2, 4, 8), 0xfbe3b4, [x - .03, .16 + x * .25, .07], [.9, 0, -.5], 1))),
  cheese: () => { const q = new THREE.Shape(); q.moveTo(-.4, 0); q.lineTo(.36, -.26); q.lineTo(.36, .26); q.closePath(); return group(mesh(new THREE.ExtrudeGeometry(q, { depth: .26, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }).rotateX(-Math.PI / 2), 0xffcf3a, [0, -.14, 0], [0, .5, 0]), ...[[.02, .0, .24, .06], [.2, -.05, .1, .075], [-.1, .17, 0, .05], [.14, .17, .02, .07]].map(([x, y, z, r]) => ball(r, 0xe2a41c, [x, y, z]))).rotateX(.3); },
  fish: () => group(mesh(new THREE.SphereGeometry(.26, 24, 16), 0x4fa9e8, [.05, 0, 0], [0, 0, 0], [1.35, .85, .5], { roughness: .3 }), cone(.2, .3, 0xff9a3d, [-.38, 0, 0], [0, 0, -Math.PI / 2], 4).translateZ(0), cone(.1, .22, 0xff9a3d, [.02, .25, 0], [0, 0, .5], 4), ball(.05, 0xffffff, [.25, .06, .11]), ball(.028, 0x1f2b56, [.265, .065, .15]), ...[0, 1].map((i) => mesh(new THREE.TorusGeometry(.09, .011, 6, 14, Math.PI), 0xd6efff, [.06 - i * .13, 0, .135], [0, 0, -Math.PI / 2]))),
  cake: () => group(mesh(new THREE.CylinderGeometry(.34, .34, .24, 30), 0x9a5c34, [0, -.14, 0]), mesh(new THREE.CylinderGeometry(.355, .35, .1, 30), 0xffb8d2, [0, .02, 0]), ...Array.from({ length: 10 }, (_, i) => ball(.05, 0xffb8d2, [Math.cos(i * TAU / 10) * .325, -.04, Math.sin(i * TAU / 10) * .325], [1, 1.4, 1])), ...[0, 1, 2, 3, 4].map((i) => ball(.05, 0xfff6e6, [Math.cos(i * TAU / 5) * .22, .09, Math.sin(i * TAU / 5) * .22])), ball(.09, 0xd8243e, [0, .13, 0], 1, { roughness: .25 })),
  corn: () => group(mesh(new THREE.CapsuleGeometry(.14, .42, 8, 16), 0xffd23a, [0, .06, 0]), ...Array.from({ length: 50 }, (_, i) => { const a = (i % 10) / 10 * TAU + Math.floor(i / 10) * .3, y = -.1 + Math.floor(i / 10) * .1; return ball(.04, i % 3 ? 0xffdd55 : 0xffc21f, [Math.cos(a) * .135, y, Math.sin(a) * .135]); }), ...[-1, 1].map((k) => mesh(new THREE.SphereGeometry(.17, 12, 10), 0x6cbb45, [k * .12, -.14, -.02], [0, 0, -k * .3], [.55, 1.6, .7]))).rotateZ(-.25),
  nut: () => group(ball(.27, 0xc08a50, [0, 0, 0], [1, 1.08, .95], { roughness: .9 }), mesh(new THREE.TorusGeometry(.272, .028, 8, 30), 0xa06c38, [0, 0, 0], [0, .5, 0], [1, 1.08, 1]), ...[0, 1, 2, 3, 4].map((i) => mesh(new THREE.TorusGeometry(.262, .012, 6, 24, 2), 0x9a6836, [0, 0, 0], [0, .5 + (i + 1) * .5, .5], [1, 1.06, .98]))),
  icecream: () => group(cone(.17, .5, 0xe2a559, [0, -.24, 0], [0, 0, Math.PI], 18), ball(.19, 0xff9fbe, [0, .06, 0], [1.08, .95, 1.08]), ball(.16, 0xfff2d2, [0, .26, 0]), ball(.06, 0xd8243e, [.02, .43, 0], 1, { roughness: .25 })),
  tart: () => group(mesh(new THREE.CylinderGeometry(.38, .3, .13, 24), 0xd99a4c, [0, -.06, 0]), mesh(new THREE.TorusGeometry(.36, .045, 8, 30).rotateX(Math.PI / 2), 0xe6ae62, [0, .01, 0]), mesh(new THREE.CylinderGeometry(.33, .33, .03, 24), 0xfff0b8, [0, .0, 0]), ...[[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6) * .21, Math.sin(i * TAU / 6) * .21])].map(([x, z]) => ball(.09, 0xee2f48, [x, .05, z], [1, .9, 1], { roughness: .3 }))).rotateX(.35),
  lemon: () => group(ball(.24, 0xffe11f, [0, 0, 0], [1.3, 1, 1]), ball(.07, 0xf2cb10, [.31, 0, 0]), ball(.07, 0xf2cb10, [-.31, 0, 0])),
  kiwi: () => group(ball(.27, 0x8a6a3a, [0, 0, 0], [1, 1, .8]), mesh(new THREE.CylinderGeometry(.24, .24, .02, 24), 0x8fd33a, [0, 0, .2], [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(.08, .08, .02, 16), 0xf6fbe0, [0, 0, .215], [Math.PI / 2, 0, 0])),
  radish: () => group(ball(.24, 0xff4f8f), cone(.05, .3, 0xffe3ee, [0, -.3, 0], [0, 0, Math.PI]), ...[-.4, 0, .4].map((a) => mesh(new THREE.SphereGeometry(.14, 8, 6), 0x55b53c, [-a * .3, .36, 0], [0, 0, a], [.5, 1.3, .2]))),
  pepper: () => group(curved(.95, 1.3, (t) => .17 * Math.pow(1 - t, .55) * Math.min(1, t * 9 + .45), 0xe3221c).rotateZ(.35), cone(.13, .12, 0x4fa83a, [-.43, .0, 0], [0, 0, 1.9]), rod(.025, .035, .2, 0x3f9a34, [-.53, .02, 0], [0, 0, 1.3])),
  ice: () => group(mesh(new THREE.BoxGeometry(.44, .44, .44), new THREE.MeshStandardMaterial({ color: 0xbfeaff, transparent: true, opacity: .78, roughness: .08 }), [0, 0, 0], [.3, .5, .2])),
  candy: () => group(ball(.22, 0xff6fc0), ...[-1, 1].map((s) => cone(.16, .24, 0xffc4e6, [s * .3, 0, 0], [0, 0, s * Math.PI / 2], 7)), mesh(new THREE.TorusGeometry(.2, .04, 8, 20), 0xffffff, [0, 0, 0], [.4, .7, 0])),
};
export function star5(r, c) { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .48 : r; k ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const g = new THREE.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }); g.translate(0, 0, -.07); return mesh(g, c, [0, 0, 0], [0, 0, 0], 1, { emissive: c, emissiveIntensity: .55 }); }
export const KEEP = { // what comes back from a journey
  moon: () => group(star5(.5, 0xffd95a)),
  sea: () => group(...[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (i - 3) * .3; return mesh(new THREE.SphereGeometry(.1, 10, 8), i % 2 ? 0xffb7a0 : 0xff8f86, [Math.sin(a) * .3, Math.cos(a) * .3 - .1, 0], [0, 0, -a], [.9, 3.2, .8]); }), ball(.1, 0xff8f86, [0, -.22, 0], [2, .8, 1])),
  mountain: () => group(...[[0, 0, 0, 1], [.24, -.1, .35, .65], [-.24, -.1, -.35, .7]].map(([x, y, r, s]) => mesh(new THREE.OctahedronGeometry(.26), 0x86e3ff, [x, y, 0], [0, .4, -r], [s * .8, s * 2, s * .8], { emissive: 0x2aa6e0, emissiveIntensity: .45, roughness: .1 }))),
};
const small = () => group(...[[-.27, 0, 0, .2], [0, .1, 0, .28], [.28, .01, 0, .21], [.06, -.06, .12, .24], [-.13, -.05, .1, .22]].map(([x, y, z, r]) => mesh(new THREE.SphereGeometry(r, 20, 14), 0xffffff, [x, y, z], [0, 0, 0], 1, { emissive: 0x9fbce0, emissiveIntensity: .38, roughness: .95 })), ...[-1, 1].map((s) => ball(.03, 0x31415f, [.04 + s * .1, .03, .35])), ...[-1, 1].map((s) => ball(.035, 0xffb0c8, [.04 + s * .17, -.04, .33], [1, .7, .5])));
Object.assign(KEEP, { // the three keepsakes: a snowflake, a stone that glows, a little cloud
  snow: () => group(...[0, 1, 2].map((i) => mesh(new THREE.BoxGeometry(.075, .98, .06), 0xd8f4ff, [0, 0, 0], [0, 0, i * Math.PI / 3], 1, { emissive: 0x58bdf0, emissiveIntensity: .5, roughness: .1 })), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [-1, 1].map((s) => { const a = i * Math.PI / 3, u = .33; return mesh(new THREE.BoxGeometry(.055, .24, .05), 0xffffff, [Math.sin(-a) * u + Math.sin(-a - s * .8) * .09, Math.cos(a) * u + Math.cos(-a - s * .8) * .09, 0], [0, 0, a + s * .8], 1, { emissive: 0x6fcaf5, emissiveIntensity: .5, roughness: .1 }); })), mesh(new THREE.OctahedronGeometry(.13), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, .6], { emissive: 0x9fe2ff, emissiveIntensity: .7 })),
  volcano: () => group(mesh(new THREE.IcosahedronGeometry(.34, 0), 0x3b2a33, [0, 0, 0], [.3, .2, 0], [1, 1.1, .95], { roughness: .8, flatShading: true }), mesh(new THREE.IcosahedronGeometry(.33, 0), 0xff5a08, [0, 0, 0], [.95, .9, .5], [1.0, 1.08, .97], { emissive: 0xff5200, emissiveIntensity: .8, flatShading: true })),
  clouds: small,
});
export const SHELF = { snow: [-1.6, -4.55], volcano: [-.55, -4.85], clouds: [.5, -4.95] };
export const TREES = {
  tree: () => group(N.trunk([[0, -.1, 0], [.12, .9, 0], [-.05, 1.9, .05], [.1, 3, 0]], .36, .2), N.trunk([[0, 1.5, 0], [-.5, 2.1, .1], [-1, 2.7, .2]], .15, .08, 0x8a5f3c, 6), N.trunk([[0, 1.6, 0], [.5, 2.2, 0], [1, 2.8, .1]], .15, .08, 0x8a5f3c, 6), N.leaves([[0, 3.5, 0, 1.35], [-1.15, 2.95, .25, .98], [1.2, 3.05, .1, 1.05], [.1, 2.95, .95, .95], [.1, 4.45, -.1, .95], [-.3, 3, -.9, .95]], { n: 78, size: .74, seed: 6 }), ...[[.75, 3.2, 1.5], [-.9, 2.75, 1.15], [1.75, 2.8, .85], [-.2, 4.1, 1.15], [.2, 2.5, 1.75], [-1.75, 3.2, .8]].map((p) => group(ball(.15, 0xe8402f, p, 1, { roughness: .35 }), rod(.012, .012, .12, 0x6b4323, [p[0], p[1] + .18, p[2]])))),
  blossom: () => group(N.trunk([[0, -.1, 0], [-.15, .9, 0], [.1, 1.9, .05], [-.05, 2.9, 0]], .34, .18, 0x6e4a42), N.trunk([[0, 1.5, 0], [-.6, 2.2, .1], [-1.2, 2.7, .2]], .15, .08, 0x6e4a42, 6), N.trunk([[0, 1.6, 0], [.6, 2.2, 0], [1.2, 2.8, .1]], .15, .08, 0x6e4a42, 6), N.leaves([[0, 3.4, 0, 1.25], [-1.35, 2.9, .25, 1.0], [1.4, 3.0, .1, 1.05], [.1, 2.9, .95, .9], [.2, 4.2, -.1, .9], [-.3, 3, -.9, .9]], { n: 78, size: .7, seed: 16, lo: 0xc04f86, hi: 0xffd3e4, core: 0xb0497c })),
  fir: () => group(N.trunk([[0, -.1, 0], [0, .8, 0], [0, 1.6, 0]], .3, .2, 0x7a5236), ...[0, 1, 2, 3, 4].map((i) => N.leaves(Array.from({ length: i < 4 ? 7 - i : 1 }, (_, k) => { const n = 7 - i, a = k / n * TAU + i, q = i < 4 ? 1.12 - i * .27 : 0; return [Math.cos(a) * q, 1.25 + i * .82, Math.sin(a) * q, .62 - i * .07]; }), { n: 60, size: .62, kind: 'needle', lo: 0x1f6350, hi: 0x6fb86a, seed: i + 2, flat: .72 })), star5(.3, 0xffd95a).translateY(5.35)),
  palm: () => group(N.trunk([[0, -.1, 0], [.1, 1.2, 0], [.4, 2.8, 0], [.9, 4.3, 0]], .24, .14, 0xb08a5c, 16), N.fronds(13, 2.5, [.9, 4.3, 0]), ...[0, 2.1, 4.2].map((a) => ball(.19, 0x7a4d2b, [.9 + Math.cos(a) * .24, 4.12, Math.sin(a) * .24]))),
};
export function balloon(c1 = 0xff6b4a, c2 = 0xfff1c9) {
  const g = new THREE.SphereGeometry(1.25, 24, 18), c = [], A = new THREE.Color(c1), B = new THREE.Color(c2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const q = Math.floor((Math.atan2(p.getZ(i), p.getX(i)) + Math.PI + .01) / TAU * 12) % 2 ? A : B; c.push(q.r, q.g, q.b); if (p.getY(i) < 0) { const k = 1 + p.getY(i) * .22; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const basket = group(rod(.95, .78, .7, 0xb5793d, [0, 0, 0], [0, 0, 0], 16), mesh(new THREE.TorusGeometry(.95, .08, 8, 24), 0x8f5a28, [0, .35, 0], [Math.PI / 2, 0, 0]));
  const top = mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), [0, 4.9, 0], [0, 0, 0], [1.6, 1.75, 1.6]);
  return group(basket, top, ...[0, 1, 2, 3].map((i) => { const a = i * TAU / 4 + .78; return rod(.025, .025, 2.9, 0x6b4323, [Math.cos(a) * .86, 1.7, Math.sin(a) * .86], [0, 0, 0], 5); }));
}

// ---------------------------------------------------------------- particles: one cloud of points, pictures in an atlas
export const TILES = ['glow', 'star', 'bubble', 'flower', 'note', 'heart', 'zzz', 'smoke', 'flame'];
export function atlas() {
  const S = 128, cv = document.createElement('canvas'); cv.width = S * 9; cv.height = S; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  TILES.forEach((n, i) => {
    x.save(); x.translate(i * S + 64, 64); x.fillStyle = x.strokeStyle = '#fff';
    if (n === 'glow' || n === 'smoke') { const g = x.createRadialGradient(0, 0, 2, 0, 0, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(n === 'glow' ? .35 : .55, n === 'glow' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, S, S); }
    if (n === 'star') { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 26 : 56; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }
    if (n === 'bubble') { const g = x.createRadialGradient(0, 0, 30, 0, 0, 54); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(.85, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 54, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-20, -22, 13, 8, -.8, 0, 7); x.fill(); }
    if (n === 'flower') { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.beginPath(); x.arc(Math.cos(a) * 28, Math.sin(a) * 28, 25, 0, 7); x.fill(); } x.globalCompositeOperation = 'destination-out'; x.globalAlpha = .55; x.beginPath(); x.arc(0, 0, 14, 0, 7); x.fill(); }
    if (n === 'flame') { const g = x.createRadialGradient(0, 22, 4, 0, 10, 56); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,.15)'); x.fillStyle = g; x.beginPath(); x.moveTo(4, -58); x.bezierCurveTo(10, -24, 42, -6, 36, 26); x.bezierCurveTo(32, 54, -32, 54, -36, 26); x.bezierCurveTo(-40, -2, -8, -18, 4, -58); x.fill(); }
    if (n === 'note') { x.beginPath(); x.ellipse(-14, 32, 22, 16, -.4, 0, 7); x.fill(); x.fillRect(2, -48, 9, 80); x.beginPath(); x.moveTo(6, -48); x.quadraticCurveTo(44, -34, 34, 4); x.quadraticCurveTo(30, -18, 6, -22); x.fill(); }
    if (n === 'heart') { x.beginPath(); x.moveTo(0, 46); x.bezierCurveTo(-80, -8, -36, -66, 0, -22); x.bezierCurveTo(36, -66, 80, -8, 0, 46); x.fill(); }
    if (n === 'zzz') { x.lineWidth = 15; x.lineJoin = x.lineCap = 'round'; x.beginPath(); x.moveTo(-32, -36); x.lineTo(32, -36); x.lineTo(-32, 36); x.lineTo(32, 36); x.stroke(); }
    x.restore();
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
class Dust {
  constructor(scene, tex, add) {
    this.n = 420; this.q = []; this.add = add; const g = this.g = new THREE.BufferGeometry(), A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(this.n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a.array; };
    this.P = A('position', 3); this.C = A('aC', 4); this.S = A('aS', 2);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { map: { value: tex }, k: { value: 600 } },
      vertexShader: 'attribute vec4 aC;attribute vec2 aS;uniform float k;varying vec4 c;varying float t;void main(){c=aC;t=aS.y;vec4 m=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(.8,4.2,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=min(400.,aS.x*k/max(.1,-m.z));}',
      fragmentShader: 'uniform sampler2D map;varying vec4 c;varying float t;void main(){vec4 x=texture2D(map,vec2((t+clamp(gl_PointCoord.x,.01,.99))/9.,1.-gl_PointCoord.y));if(x.a*c.a<.01)discard;gl_FragColor=vec4(c.rgb*x.rgb,x.a*c.a);}' });
    const pts = new THREE.Points(g, this.m); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  }
  put(o) { if (this.q.length >= this.n) this.q.shift(); this.q.push(o); }
  update(dt) {
    this.q = this.q.filter((o) => (o.life -= dt) > 0);
    for (let i = 0; i < this.n; i++) {
      const o = this.q[i]; if (!o) { this.S[i * 2] = 0; this.C[i * 4 + 3] = 0; continue; }
      const k = Math.exp(-(o.drag || 0) * dt); o.v.multiplyScalar(k); o.v.y -= (o.g || 0) * dt; o.p.addScaledVector(o.v, dt); if (o.wave) o.p.x += Math.sin(o.life * 5 + o.seed) * o.wave * dt;
      const a = o.life / o.max; o.p.toArray(this.P, i * 3); this.C[i * 4] = o.c.r; this.C[i * 4 + 1] = o.c.g; this.C[i * 4 + 2] = o.c.b; this.C[i * 4 + 3] = Math.min(1, a * (o.fade || 3), (1 - a) * 12) * (o.a ?? 1);
      this.S[i * 2] = o.size * (1 + (o.grow || 0) * (1 - a)); this.S[i * 2 + 1] = o.tile;
    }
    for (const k of ['position', 'aC', 'aS']) this.g.attributes[k].needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the egg
export class Egg {
  constructor() {
    this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in); this.in.position.y = 0; this.glow = 0;
    this.cv = document.createElement('canvas'); this.cv.width = 512; this.cv.height = 512; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = shellMaterial(this.tex); this.in.add(this.whole = wholeShell(this.mat)); this.paint(0xf4ead2, 0);
  }
  paint(color, cracks) {
    this.color = color; const x = this.cv.getContext('2d'), c = new THREE.Color(color), dark = '#' + c.clone().multiplyScalar(.72).getHexString(), light = '#' + c.clone().lerp(new THREE.Color(0xffffff), .35).getHexString();
    const hx = (q) => '#' + q.getHexString(), gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, hx(c.clone().multiplyScalar(.8))); gr.addColorStop(.5, hx(c)); gr.addColorStop(1, hx(c.clone().lerp(new THREE.Color(0xfff2d0), .42))); x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, blot = (a, b, q, f) => { x.fillStyle = f; const k = Array.from({ length: 9 }, () => .78 + r() * .4); for (const d of [-512, 0, 512]) { x.beginPath(); for (let i = 0; i <= 9; i++) { const u = i / 9 * TAU, v = (i + .5) / 9 * TAU, R = q * k[i % 9], R2 = q * 1.12; i ? x.quadraticCurveTo(a + d + Math.cos(u - TAU / 18) * R2, b + Math.sin(u - TAU / 18) * R2 * .85, a + d + Math.cos(u) * R, b + Math.sin(u) * R * .85) : x.moveTo(a + d + R, b); } x.fill(); } };
    for (let i = 0; i < 24; i++) { const a = r() * 512, b = 60 + r() * 390, q = 11 + r() * 22; x.globalAlpha = .5; blot(a, b, q * 1.25, light); x.globalAlpha = .92; blot(a, b, q, dark); x.globalAlpha = .5; blot(a - q * .15, b + q * .2, q * .6, hx(c.clone().multiplyScalar(.55))); } x.globalAlpha = .55; for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? dark : light; x.beginPath(); x.arc(r() * 512, 20 + r() * 472, .8 + r() * 2.4, 0, 7); x.fill(); } x.globalAlpha = 1;
    this.tex.needsUpdate = true; if (cracks !== undefined) this.crack([0, .3, .78][cracks]);
  }
  /** How far the cracks have run: 0 none, 1 everywhere. */
  crack(k, wide = .006 + .004 * k) { const u = this.mat.userData.u; if (k > 0) this.mat.userData.ready(); u.prog.value = k; u.wide.value = wide; }
}

// ---------------------------------------------------------------- the world
export class World {
  constructor(canvas, sound) {
    this.snd = sound; this.time = 0; this.jobs = []; this.night = 0; this.sun = .5; this.moonH = 0; this.off = 0; this.offTo = 0; this.size = { w: 1, h: 1 };
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.06;
    const s = this.s = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(36, 1, .1, 900); this.at = V(0, 2, 0); this.c.position.set(0, 4, 14); this.shot = null; this.follow = null;
    this.hemi = new THREE.HemisphereLight(0xe2f2ff, 0x8a9a6a, 1.8); this.key = new THREE.DirectionalLight(0xfff0d8, 2.4); this.key.position.set(-8, 11, 7); this.key.castShadow = true; this.key.shadow.mapSize.set(1024, 1024);
    Object.assign(this.key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 34 }); this.key.shadow.bias = -.0006; this.key.shadow.normalBias = .04; s.add(this.hemi, this.key, this.key.target);
    s.fog = new THREE.Fog(0xcfe8f5, 45, 260);
    this.sky(); this.island();
    const tex = atlas(); this.soft = new Dust(s, tex, false); this.fire = new Dust(s, tex, true);
    this.lamp = new THREE.PointLight(0xffa040, 0, 9, 1.6); s.add(this.lamp); this.lampOn = 0;
    this.egg = new Egg(); this.egg.g.position.set(SPOT.nest[0], ground(...SPOT.nest) + .12, SPOT.nest[1]); s.add(this.egg.g);
    this.d = new Dragon(); s.add(this.d.g); this.d.g.visible = false; this.look = { x: 0, y: 0, on: 0 };
    this.stay = {}; this.temp = new THREE.Group(); s.add(this.temp);
  }

  sky() {
    const s = this.s; this.su = N.light(); s.add(N.dome(this.su), this.stars = N.stars());
    const face = (smile) => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'), q = x.createRadialGradient(104, 96, 20, 128, 128, 122); q.addColorStop(0, '#fffef4'); q.addColorStop(.7, '#fbeebd'); q.addColorStop(1, '#eed798'); x.fillStyle = q; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.fill();
      for (const [a, b, r] of [[70, 60, 16], [196, 88, 11], [180, 196, 17], [58, 180, 10], [134, 34, 8]]) { x.fillStyle = 'rgba(214,186,120,.42)'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,250,220,.5)'; x.beginPath(); x.arc(a + r * .2, b + r * .25, r * .74, 0, 7); x.fill(); }
      if (smile) { x.fillStyle = x.strokeStyle = '#6b5324'; x.lineWidth = 8; x.lineCap = 'round'; for (const a of [90, 166]) { x.beginPath(); x.arc(a, 118, 14, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } x.beginPath(); x.arc(128, 132, 42, .35, Math.PI - .35); x.stroke(); x.fillStyle = 'rgba(255,140,110,.55)'; for (const a of [72, 184]) { x.beginPath(); x.arc(a, 146, 14, 0, 7); x.fill(); } }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
    this.moonT = [face(0), face(1)]; this.moon = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: this.moonT[0], transparent: true, fog: false, depthWrite: false, toneMapped: false })); this.moon.renderOrder = -2; s.add(this.moon);
    this.sea = N.water(this.su, ground); const sea = new THREE.Mesh(new THREE.RingGeometry(6, 560, 96, 24).rotateX(-Math.PI / 2), this.sea); sea.renderOrder = 1; s.add(sea);
    this.clouds = N.clouds(this.su); s.add(this.clouds);
    for (const [x, z, R, H, k, sn] of [[-64, -126, 34, 27, 2, .62], [-34, -150, 30, 20, 5, .8], [78, -146, 40, 30, 9, .62], [150, -90, 40, 16, 4, 2], [-150, -60, 50, 20, 7, 2], [34, -74, 9, 4.6, 12, 2], [-120, 90, 50, 20, 3, 2], [110, 110, 50, 18, 6, 2]]) { const m = N.farIsland(R, H, k, sn, ...(z < -120 ? [] : [60, 26])); m.position.set(x, 0, z); s.add(m); }
    const grove = N.leaves([[30, 2.9, -72, 1.5], [32.2, 3.5, -74, 1.9], [34.6, 4.2, -73, 1.7], [37, 3, -73, 1.5]], { n: 12, size: 1.8, seed: 8 }); s.add(grove);
    this.gulls = N.gulls(); s.add(this.gulls); this.flies = N.butterflies(); s.add(this.flies);
  }

  island() {
    const s = this.s, r = N.chance(3); s.add(this.soil = N.land(ground));
    const free = (x, z, m = 1) => Object.entries(SPOT).every(([k, p]) => Math.hypot(x - p[0], z - p[1]) > ({ pool: 2.25, rock: 1.9, nest: .8, keep: .7, fire: .8, tree: .5, home: 0 })[k] * m) && BUILD.every((b) => !b.r || Math.hypot(x - b.at[0], z - b.at[1]) > b.r * m);
    this.grass = N.grass(ground, (x, z) => free(x, z)); s.add(this.grass, N.flowers(ground, (x, z) => free(x, z, 1.1) && Math.hypot(x - SPOT.home[0], z - SPOT.home[1]) > 1.3));
    const rock = (x, z, R, sq = .7, moss = .5, y) => { const m = N.stone(R, r(99), sq, moss); m.position.set(x, (y ?? ground(x, z)) + R * sq * .3, z); m.rotation.y = r(TAU); s.add(m); };
    for (const [x, z, R] of [[7.9, -3.4, .62], [8.7, -2.9, .36], [-9.0, 1.0, .7], [-8.3, 2.0, .36], [9.3, 4.6, .5], [-5.2, 6.6, .3], [-4.7, -8.9, .7], [-3.9, -9.2, .45], [-12.6, -3, .9], [12.4, 1.5, .8], [12.9, 2.6, .5], [-11.5, 6, .6], [6.5, 11.3, .5]]) rock(x, z, R);
    const [rx, rz] = SPOT.rock, y = ground(rx, rz), c = N.cliff(ROCK_H, 2.15, 1.18); c.position.set(rx, y - .02, rz); s.add(c); rock(rx + 2.0, rz + .9, .7); rock(rx - 1.9, rz + .9, .5); rock(rx + 1.3, rz + 1.7, .34);
    const bush = (x, z, R, o) => { const b = N.leaves([[0, R * .55, 0, R], [R * .9, R * .4, R * .2, R * .72], [-R * .8, R * .42, -R * .1, R * .76]], { n: 80, size: .5, seed: r(99) | 0, lo: 0x2c7d4b, hi: 0x9ad04f, ...o }); b.position.set(x, ground(x, z) - .05, z); b.rotation.y = r(TAU); s.add(b); return b; };
    bush(rx + 2.4, rz - .6, .8); bush(-9.2, -3.2, .95, { hi: 0xc0dd5a }); bush(-10.2, -1.4, .7); bush(-1.4, -9.6, .8, { lo: 0x3a8a55, hi: 0xb5dc62 }); bush(9.6, -5.4, .9, { lo: 0x8e3f66, hi: 0xffa9c6 }); bush(-7.6, -8.6, .8, { lo: 0x8e3f66, hi: 0xffb6cf }); bush(10.7, 1.3, .55);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40).rotateX(-Math.PI / 2), this.pond = N.water(this.su, ground, .56)); pool.position.set(SPOT.pool[0], .56, SPOT.pool[1]); pool.renderOrder = 2; s.add(pool);
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + r(.1), q = r(1.95, 2.12); rock(SPOT.pool[0] + Math.cos(a) * q, SPOT.pool[1] + Math.sin(a) * q, r(.2, .4), .75, .3); }
    for (const [dx, dz, q] of [[-.9, -.8, .34], [-.35, -1.15, .24], [1.1, .5, .28]]) { const p = mesh(new THREE.CircleGeometry(q, 20, .25, TAU - .5).rotateX(-Math.PI / 2), 0x5fb653, [SPOT.pool[0] + dx, .58, SPOT.pool[1] + dz], [0, r(TAU), 0], 1, { side: THREE.DoubleSide }); p.castShadow = false; p.renderOrder = 3; s.add(p); }
  }

  /** Another island, other colours: the meadow and its grass take this tint, or theirs again. */
  tint(c, blades = c) { const k = c || [1, 1, 1], f = (m, a) => m.color.setRGB(...a); f(this.soil.material, k); this.grass.traverse((o) => { if (o.material) f(o.material, c ? blades : k); }); }
  /** A hat or a scarf: it follows the head, or the neck. */
  dressUp(o) { this.wear = o; o.userData.lift ||= 0; o.userData.s ??= 1; if (!o.parent) this.s.add(o); if (this.worn && this.worn !== o) this.s.remove(this.worn); this.worn = o; }
  worns() { const o = this.worn, d = this.d; if (!o) return; if (this.wear !== o || !d.g.visible) { o.visible = this.wear === o && d.g.visible; if (this.wear !== o) { this.s.remove(o); this.worn = null; } return; } o.visible = true; const u = o.userData, h = d.head0, at = (x, y, z) => (u.neck ? d.in.localToWorld(V(0 + x, .56 + y, 1.38 + z)) : d.at(V(h.x + x, h.y + y, h.z + z))), p = at(0, u.neck ? 0 : .47, u.neck ? 0 : -.38), up = at(0, u.neck ? 1 : 1.47, u.neck ? .42 : -.48).sub(p), fw = at(0, u.neck ? -.42 : .47, u.neck ? 1 : .62).sub(p), side = V().crossVectors(up.normalize(), fw).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, V().crossVectors(side, up))); o.position.copy(p).addScaledVector(V(0, 1, 0), u.lift); o.scale.setScalar(d.scale * u.s * (u.neck ? 1 : .8)); }

  // ---------------------------------------------------------------- things that stay once written
  put(name, obj, spot, lift = 0) { if (this.stay[name]) this.s.remove(this.stay[name]); this.stay[name] = obj; if (!obj) return null; obj.position.set(spot[0], ground(...spot) + lift, spot[1]); this.s.add(obj); return obj; }
  /** A building: color undefined for its own. */
  build(v, color) { const old = this.stay['b_' + v]; if (old && old.userData.color === color) return old; const b = byName(v), g = building(v, color); g.userData.color = color; return this.put('b_' + v, g, b.at, v === 'boat' ? -ground(...b.at) - .12 : v === 'bridge' ? .52 - ground(...b.at) : -.04); }
  nest(kind) { return this.put('nest', this.makeNest(kind), SPOT.nest); }
  makeNest(kind) {
    const twig = (r, n, y) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return rod(.055, .07, .95, i % 2 ? 0x9a6a3a : 0x7d522b, [Math.cos(a) * r, y + rnd(-.04, .04), Math.sin(a) * r], [Math.PI / 2 + rnd(-.2, .2), 0, a + rnd(-.25, .25)], 6); });
    const g = group(...twig(1.15, 18, .12), ...twig(1.25, 18, .3), ...twig(1.2, 16, .46));
    if (kind === 'moss') { const r = N.chance(4); g.add(N.leaves(Array.from({ length: 15 }, (_, i) => [Math.cos(i * .42) * (i % 3 ? 1.02 : .7), .5 + r(.1), Math.sin(i * .42) * (i % 3 ? 1.02 : .7), r(.2, .32)]), { n: 46, size: .3, lo: 0x3f8a3c, hi: 0xc4ea68, seed: 5 })); }
    else if (kind === 'leaves') { const r = N.chance(9); for (const [lo, hi, k] of [[0xa84a1c, 0xffb13b, 0], [0x8e3a1a, 0xff7a3a, 1]]) g.add(N.leaves(Array.from({ length: 8 }, (_, i) => { const a = (i * 2 + k) * .39; return [Math.cos(a) * (i % 3 ? 1.02 : .7), .5 + r(.08), Math.sin(a) * (i % 3 ? 1.02 : .7), r(.2, .3)]; }), { n: 46, size: .36, lo, hi, seed: 5 + k, core: 0x8a4420 })); }
    else if (kind === 'feathers') { const f = new THREE.SphereGeometry(.2, 8, 6); for (let i = 0; i < 60; i++) { const a = rnd(TAU), r = rnd(.5, 1.3); g.add(mesh(f, [0xffffff, 0xf3ecdf, 0xe3eefb][i % 3], [Math.cos(a) * r, .44 + rnd(.16), Math.sin(a) * r], [rnd(-.5, .5), rnd(TAU), rnd(-.4, .4)], [1.25, .16, .42])); } }
    else if (kind) for (let i = 0; i < 46; i++) { const a = rnd(TAU), r = rnd(.5, 1.32), y = .4 + rnd(.16) + (r > .95 ? .1 : 0), p = [Math.cos(a) * r, y, Math.sin(a) * r];
      g.add(kind === 'moss' ? mesh(new THREE.IcosahedronGeometry(rnd(.13, .24), 1), i % 2 ? 0x6fbf3f : 0x8fd65a, p) : kind === 'straw' ? rod(.022, .022, rnd(.5, .9), i % 2 ? 0xffd869 : 0xf0bd3e, p, [Math.PI / 2 + rnd(-.5, .5), 0, rnd(TAU)], 5) : mesh(new THREE.TorusKnotGeometry(.085, .05, 24, 6, 2, 3), i % 3 ? 0xff6f9c : 0xff9fbd, p, [rnd(3), rnd(3), 0])); }
    return g;
  }
  tree(kind) { const g = TREES[kind](); this.put('tree', g, SPOT.tree, -.1); return g; }
  /** One of the three keepsakes of the journeys, on its stone; the little cloud needs none. */
  souvenir(kind, on = true) { if (!on) return this.put('k_' + kind, null); const k = KEEP[kind](), g = group(k); if (kind !== 'clouds') g.add(mesh(new THREE.CylinderGeometry(.4, .52, .46, 9), 0xb9bdb8, [0, .18, 0])); g.userData = { k, live: (t, dt) => { k.rotation.y = kind === 'clouds' ? .35 * Math.sin(t * .5) : t * .8; k.position.y = (kind === 'clouds' ? 1.35 : 1) + Math.sin(t * 1.5 + SHELF[kind][0]) * .08; if (kind === 'volcano' && Math.random() < dt * 5) this.puff('fire', 'glow', g.position, { at: [rnd(-.25, .25), 1, rnd(-.25, .25)], v: [0, .7, 0], c: 0xff9a3a, size: .13, life: 1.1 }); if (kind === 'snow' && Math.random() < dt * 5) this.puff('fire', 'star', g.position, { at: [rnd(-.5, .5), 1 + rnd(-.4, .5), rnd(-.3, .3)], v: [0, -.25, 0], c: 0xcff2ff, size: .13, life: 1.2 }); } }; return this.put('k_' + kind, g, SHELF[kind]); }
  keep(kind) { const g = group(mesh(new THREE.CylinderGeometry(.5, .62, .5, 9), 0xb9bdb8, [0, .2, 0])), k = KEEP[kind](); k.position.y = 1.02; g.add(k); g.userData.k = k; return this.put('keep', g, SPOT.keep); }
  crumbMat(c) { const k = 'crumb' + c; return (this.crumbs ||= {})[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: .5, side: THREE.DoubleSide, flatShading: true }); }
  /** Beams of light behind the egg. */
  rays(on, p) {
    if (!this.beam) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + Math.sin(i * 7) * .2, w = .05 + .07 * Math.abs(Math.sin(i * 3)), gr = x.createRadialGradient(0, 0, 10, 0, 0, 126); gr.addColorStop(0, 'rgba(255,225,150,.75)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = gr; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 126, a - w, a + w); x.fill(); } const gl = x.createRadialGradient(0, 0, 0, 0, 0, 110); gl.addColorStop(0, 'rgba(255,220,140,.8)'); gl.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = gl; x.fillRect(-128, -128, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.beam = [0, 1].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); s.visible = false; this.s.add(s); return s; }); }
    const [a, b] = this.beam, o0 = a.material.opacity; if (p) for (const s of this.beam) { s.position.set(p.x - .1, p.y + 1.2, p.z - 1.1); s.visible = true; } if (on) this.each((dt) => { a.material.rotation += dt * .16; b.material.rotation -= dt * .11; });
    return this.tween(on ? 1.6 : .9, (t) => { this.beam.forEach((s, i) => { s.material.opacity = lerp(o0, on ? .34 - i * .1 : 0, t); s.scale.setScalar(5.5 + i * 2 + t * .8); if (!on && t >= 1) s.visible = false; }); });
  }
  /** The archipelago: shown while the dragon flies. */
  openSky(on) { if (!on && !this.air) return; if (!this.air) { this.air = makeSky(this.su, { balloon, puff: (...a) => this.puff(...a) }); this.s.add(this.air); } this.air.visible = on; this.airAt ??= 0; }
  /** What stays of the egg around the nest: the four pieces of its bowl. */
  shells() { const g = group(), y0 = ground(...SPOT.nest); this.egg.crack(0); for (const m of broken(this.egg.mat)) if (m.userData.kind === 'bowl') { this.shellRest(m); m.position.y -= y0; g.add(m); } return this.put('shells', g, SPOT.nest); }
  shellRest(m) { const [x, z, lean, turn] = REST[m.userData.g - 20], X = SPOT.nest[0] + x, Z = SPOT.nest[1] + z; m.scale.setScalar(.82); m.rotation.set(0, turn, lean); m.position.set(x, ground(X, Z) + .3, z); return m; }
  campfire() { const g = group(...[0, 1, 2, 3].map((i) => rod(.08, .1, 1, 0x7a4d2b, [0, .14, 0], [Math.PI / 2 - .12, 0, i * Math.PI / 4], 7)), ...Array.from({ length: 9 }, (_, i) => ball(.14, 0xa3a7a4, [Math.cos(i * .7) * .66, .04, Math.sin(i * .7) * .66], [1, .7, 1]))); return this.put('fire', g, SPOT.fire); }

  // ---------------------------------------------------------------- time: everything waits on the game's own clock
  tween(secs, fn, e = ease) { return new Promise((res) => this.jobs.push({ t: 0, secs: Math.max(.001, secs), fn: fn && ((t) => fn(e(t), t)), res })); }
  /** Slow motion, for as long as something lasts. */
  slowly(k, what) { this.pace = k; return what.then((x) => { this.pace = 1; return x; }); }
  wait(secs) { return this.tween(secs, null); }
  /** Runs at every step until the function it returns is called. */
  each(fn) { const j = { every: fn }; this.jobs.push(j); return () => { j.dead = true; }; }
  stop() { this.pace = 1; if (this.beam) for (const b of this.beam) { b.visible = false; b.material.opacity = 0; } this.egg.whole.visible = true; this.jobs = []; this.follow = null; this.temp.clear(); this.lampOn = 0; }

  tick(dt) {
    dt *= this.pace || 1;
    this.time += dt;
    for (const j of this.jobs.slice()) { if (j.dead) continue; if (j.every) { j.every(dt); continue; } j.t += dt; const k = Math.min(1, j.t / j.secs); if (j.fn) j.fn(k); if (k >= 1) { j.dead = true; j.res(); } }
    this.jobs = this.jobs.filter((j) => !j.dead);
    const d = this.d; if (d.g.visible) { if (this.look.on) { d.p.turn = clamp(this.look.x, -.6, .6); d.p.nod = clamp(this.look.y, -.3, .5); } d.update(dt); }
    for (const q of this.pals || []) if (q.g.visible) { q.u.uRim.value.copy(d.u.uRim.value); q.u.uRimK.value = d.u.uRimK.value; q.update(dt); } this.worns();
    const e = this.egg; e.glow = Math.max(0, e.glow - dt * .35); e.mat.emissiveIntensity = Math.min(1, e.glow) * .6 + this.night * (.16 + .1 * Math.sin(this.time * 2.4)); e.mat.userData.u.heat.value = Math.min(1.5, .12 + this.night * .5 + e.glow * .9 + .1 * Math.sin(this.time * 2.1)); { const on = e.g.visible; inside.emissiveIntensity = on ? Math.min(1.2, e.glow) * .22 : 0; inside.color.setHex(on && !e.open ? 0x9a7448 : 0xfff1d8); } 
    const raw = this.night, n = sm(.42, 1, raw), warm = Math.max(sm(0, .3, raw) * (1 - sm(.5, .95, raw)), clamp((.3 - this.sun) * 3.4, 0, 1) * (1 - sm(.3, .8, raw))); this.su.n.value = n; this.su.warm.value = warm; this.su.sun.value.set(-.34, this.sun * .5 - .03, -.85);
    const day = 1 - n, W3 = (c, a, b, d) => c.setRGB(...[0, 1, 2].map((q) => lerp(lerp(a[q], b[q], warm), d[q], n)), THREE.SRGBColorSpace);
    this.hemi.intensity = lerp(lerp(2.1, 1.75, warm), .95, n); W3(this.hemi.color, [.86, .94, 1], [1, .84, .86], [.58, .68, .92]); W3(this.hemi.groundColor, [.60, .68, .44], [.62, .48, .50], [.16, .24, .42]);
    this.key.intensity = lerp(lerp(2.7, 2.5, warm), .95, n); W3(this.key.color, [1, .95, .84], [1, .74, .50], [.72, .82, 1]);
    this.d.u.uRim.value.setRGB(lerp(1, .5, n), lerp(lerp(.94, .7, warm), .68, n), lerp(lerp(.8, .45, warm), 1, n)); this.d.u.uRimK.value = lerp(lerp(.4, .5, warm), .16, n); W3(this.s.fog.color, [.80, .93, .97], [.98, .78, .64], [.13, .23, .46]);
    this.stars.material.uniforms.o.value = sm(.35, .95, n); this.stars.material.uniforms.t.value = this.su.t.value = N.WIND.uT.value = this.time; this.moon.visible = this.moonH > .01; this.moon.position.set(9, lerp(-9, 21, this.moonH), -72); this.moon.lookAt(this.c.position); this.su.moonD.value.copy(this.moon.position).sub(this.c.position).normalize();
    this.clouds.userData.move(dt); this.gulls.visible = n < .5; if (this.gulls.visible) this.gulls.userData.move(this.time); this.flies.visible = n < .35; if (this.flies.visible) this.flies.userData.move(this.time, ground);
    const who = d.g.visible ? d.g.position : null; if (who) N.WIND.uD.value.copy(who); else N.WIND.uD.value.set(0, 99, 0);
    if (Math.random() < dt * (n > .5 ? 7 : 2.4)) { const x = rnd(-8, 8), z = rnd(-6, 6); n > .5 ? this.puff('fire', 'glow', V(x, ground(x, z) + rnd(.3, 1.8), z), { v: [rnd(-.25, .25), rnd(-.05, .2), rnd(-.2, .2)], c: Math.random() < .7 ? 0xe2ff7a : 0xffd97a, size: rnd(.14, .26), life: rnd(2.5, 4.5), wave: .5, fade: 2 }) : this.puff('soft', 'glow', V(x, rnd(.9, 3.4), z), { v: [rnd(.15, .5), rnd(-.05, .12), 0], c: 0xfffbe0, size: rnd(.05, .1), life: rnd(3, 5), wave: .4, a: .8 * day }); }
    if (this.stay.keep) { const k = this.stay.keep.userData.k; k.rotation.y = this.time * .8; k.position.y = 1.05 + Math.sin(this.time * 1.7) * .08; }
    for (const k in this.stay) { const q = this.stay[k]; if (q && q.userData.live) q.userData.live(this.time, dt, this.night > .42 ? n : 0, this); }
    if (this.stay.fire && this.fireLit) { const p = this.stay.fire.position; if (Math.random() < dt * 30) { const q = Math.random(); this.puff('fire', 'flame', p, { v: [rnd(-.12, .12), rnd(.7, 1.5), rnd(-.12, .12)], size: rnd(.55, 1.05), grow: -.7, life: rnd(.45, .8), c: q < .45 ? 0xff5a14 : q < .85 ? 0xff9a2a : 0xffd96a, a: .8, at: [rnd(-.22, .22), .3, rnd(-.15, .15)] }); } if (Math.random() < dt * 3) this.puff('fire', 'glow', p, { v: [rnd(-.3, .3), rnd(1.2, 2.2), rnd(-.3, .3)], size: .1, life: 1.6, wave: .8, c: 0xffb04a, at: [0, .5, 0] }); }
    const want = this.lampOn || (this.fireLit ? 9 : 0); if (this.fireLit && !this.lampOn && this.stay.fire) this.lamp.position.copy(this.stay.fire.position).setY(1.9); this.lamp.intensity += (want * (.85 + Math.random() * .3) - this.lamp.intensity) * (1 - Math.exp(-9 * dt));
    if (this.air && this.air.visible) { this.air.userData.move(this.time, dt, this.c.position, this.airAt); const far = Math.hypot(this.c.position.x, this.c.position.z) > 34; this.grass.visible = !far; }
    this.soft.update(dt); this.fire.update(dt); this.camera(dt);
  }

  puff(kind, tile, p, o = {}) { const life = o.life || 1, a = o.at || [0, 0, 0], v = o.v || [0, 1, 0]; (kind === 'fire' ? this.fire : this.soft).put({ p: V(p.x + a[0], p.y + a[1], p.z + a[2]), v: V(...v), life, max: life, size: o.size || .4, c: new THREE.Color(o.c ?? 0xffffff), tile: TILES.indexOf(tile), g: o.g, drag: o.drag, grow: o.grow, wave: o.wave, a: o.a, fade: o.fade, seed: rnd(9) }); }
  burst(tile, p, n = 16, o = {}) { const cs = [].concat(o.c ?? 0xffffff); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.4, 1) * (o.sp || 2.4); this.puff(o.kind || 'soft', tile, p, { ...o, v: [Math.cos(a) * v, rnd(.3, 1) * (o.up ?? 2.6), Math.sin(a) * v], life: rnd(.7, 1.3) * (o.life || 1), c: cs[i % cs.length], g: o.g ?? 3, size: rnd(.7, 1.3) * (o.size || .3) }); } }

  // ---------------------------------------------------------------- camera
  resize(w, h, dpr) { this.dpr = dpr; dpr = Math.min(dpr, [2, 1.4, 1][Math.min(2, this.low || 0)]); this.stars.material.uniforms.k.value = Math.min(dpr, 2); this.size = { w, h }; this.r.setPixelRatio(Math.min(dpr, 2)); this.r.setSize(w, h, false); this.c.aspect = w / h; for (const d of [this.soft, this.fire]) d.m.uniforms.k.value = h * Math.min(dpr, 2) / (2 * Math.tan(this.c.fov * Math.PI / 360)); if (this.again) this.again(true); }
  /** A narrow screen steps back so that the same width stays in view. */
  get back() { return clamp(1.25 / this.c.aspect, 1, 2.1); }
  /** Go and look: target, distance, height of the eye, angle around; f: where on the screen the target sits (0 top, 1 bottom). */
  view(o, secs = 1.2) {
    const mk = () => { const D = (o.dist || 10) * (o.exact ? 1 : this.back), a = o.turn || 0, t = o.at; return { pos: V(t[0] + Math.sin(a) * D, t[1] + (o.up ?? 2) * (o.exact ? 1 : Math.sqrt(this.back)), t[2] + Math.cos(a) * D), at: V(...t) }; };
    this.follow = null; this.again = () => this.view(o, 0);
    const to = mk(), p0 = this.c.position.clone(), a0 = this.at.clone(), f0 = this.off, f1 = (.5 - (o.f ?? .5)) * this.size.h; this.camJob && (this.camJob.dead = true);
    if (!secs) { this.c.position.copy(to.pos); this.at.copy(to.at); this.off = f1; return Promise.resolve(); }
    const p = this.tween(secs, (t) => { this.c.position.lerpVectors(p0, to.pos, t); this.at.lerpVectors(a0, to.at, t); this.off = lerp(f0, f1, t); }); this.camJob = this.jobs[this.jobs.length - 1]; return p;
  }
  /** Keep following something: fn() gives { pos, at }. */
  track(fn, soft = 3, off = 0) { this.camJob && (this.camJob.dead = true); this.follow = { fn, soft, off }; this.again = null; }
  camera(dt) {
    if (this.follow) { const q = this.follow.fn(), k = 1 - Math.exp(-this.follow.soft * dt); this.c.position.lerp(q.pos, k); this.at.lerp(q.at, k); this.off += ((this.follow.off || 0) * this.size.h - this.off) * k; }
    const { w, h } = this.size, y = Math.max(ground(this.c.position.x, this.c.position.z), 0) + .7; if (this.c.position.y < y) this.c.position.y = y;
    this.c.lookAt(this.at); this.c.setViewOffset(w, h, 0, this.off, w, h);
  }
  render() { this.r.render(this.s, this.c); }
  /** A slow tablet keeps its fluidity: first fewer pixels, then less grass, then softer shadows go. */
  adapt(dt) {
    if (dt > .2) return; this.slow = lerp(this.slow ?? .016, dt, .02); this.warmup = (this.warmup || 0) + dt; if (this.warmup < 3 || this.slow < 1 / 34) return; this.warmup = 0; this.low = (this.low || 0) + 1;
    if (this.low <= 2) this.resize(this.size.w, this.size.h, this.dpr); else if (this.low === 3) for (const m of this.grass.children) m.count = m.userData.full >> 1; else if (this.low === 4) { this.key.castShadow = false; }
  }
  /** Is this point of the screen on the dragon or on the egg? */
  /** The place on the grass under a finger. */
  spot(x, y) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x / this.size.w * 2 - 1, 1 - y / this.size.h * 2), this.c); const p = r.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -.8), V()); return p || V(0, .8, -9); }
  /** Which part of the dragon is under the finger: head, back or belly; x: how far to the right of it, -1 to 1. */
  part(x, y) { const d = this.d, at = (v) => { const p = v.project(this.c); return [(p.x + 1) / 2 * this.size.w, (1 - p.y) / 2 * this.size.h]; }, P = { head: at(d.face(V())), belly: at(d.in.localToWorld(V(0, -.25, .1))), back: at(d.in.localToWorld(V(0, .75, -1.1))) }, far = (k) => Math.hypot(P[k][0] - x, P[k][1] - y), n = Object.keys(P).sort((a, b) => far(a) - far(b))[0], R = d.scale * 1.35 * this.size.h / (2 * Math.tan(this.c.fov * Math.PI / 360)) / this.c.position.distanceTo(d.g.position); return [far(n) < R ? n : null, (x - P.head[0]) / 90]; }
  hit(x, y) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(x / this.size.w * 2 - 1, 1 - y / this.size.h * 2), this.c); const o = this.d.g.visible ? this.d.g : this.egg.g, b = new THREE.Box3().setFromObject(o); return !!r.ray.intersectBox(b, V()); }
}
export { V, rnd, TAU };
