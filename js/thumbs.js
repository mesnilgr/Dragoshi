// thumbs.js — the pictures on the choice cards: the very things of the game, photographed by its own camera.
import * as THREE from '../lib/three.module.min.js';
import { Dragon } from './dragon.js';
import { FOOD, KEEP, TREES, Egg, atlas, TILES, V, TAU, group, mesh, star5 } from './world.js';
import { building } from './build.js';
import * as N from './nature.js';
import { lookOf, HUE } from './week.js';

const PAPER = 0xfffaf0;
export function makeThumbs(W) {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 60), tex = atlas(), cache = new Map(); let dragon = null; s.background = null;
  s.add(new THREE.HemisphereLight(0xffffff, 0xe8d8c0, 2.3)); const k = new THREE.DirectionalLight(0xfff2dd, 2.6); k.position.set(-4, 6, 6); s.add(k);
  const sign = (tile, color, x, y, z, size, rot = 0) => { const m = tex.clone(); m.repeat.set(1 / TILES.length, 1); m.offset.set(TILES.indexOf(tile) / TILES.length, 0); m.needsUpdate = true; const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, color, rotation: rot, toneMapped: false, depthTest: false })); p.position.set(x, y, z); p.scale.setScalar(size); p.renderOrder = 9; return p; };
  const arc = (r, a0, a1, color, flat = .35, y = 0) => { const g = new THREE.Group(), cv = new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => { const a = a0 + (a1 - a0) * i / 13; return V(Math.cos(a) * r, y, Math.sin(a) * r * flat / .35); })), m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 24, .055, 8), m)); const e = cv.getPoint(1), t = cv.getTangent(1), h = new THREE.Mesh(new THREE.ConeGeometry(.17, .34, 12), m); h.position.copy(e).addScaledVector(t, .1); h.quaternion.setFromUnitVectors(V(0, 1, 0), t); g.add(h); return g; };
  const up = (x, y0, y1, color) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false }), L = y1 - y0, a = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, L - .25, 8), m), b = new THREE.Mesh(new THREE.ConeGeometry(.17, .34, 12), m); a.position.set(x, y0 + L / 2 - .12, 0); b.position.set(x, y1 - .12, 0); return group(a, b); };
  const shade = (r, x = 0) => { const m = mesh(new THREE.CircleGeometry(r, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe6dcc6, toneMapped: false }), [x, .01, 0]); return m; };
  const cloud = () => { const m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8fb4d8, emissiveIntensity: .25 }); return group(...[[-.55, 0, .36], [0, .16, .52], [.55, .02, .4], [.1, -.1, .46]].map(([x, y, r]) => mesh(new THREE.SphereGeometry(r, 20, 14), m, [x, y, 0]))); };
  const EMBER = 0xe8641f;

  /** The dragon as it is today, or the egg, striking a pose. */
  const actor = (picks, day, pose, { egg = false, y = 0, rot = .35, tilt = 0 } = {}) => {
    if (egg) { const e = new Egg(); e.paint(HUE[picks.eggColor] || 0xf4ead2, 0); e.g.position.y = y; e.in.rotation.z = tilt; return e.g; }
    const d = dragon ||= new Dragon(); d.build(lookOf(picks, day)); d.p = { ...d.p, lid: 0, jaw: 0, nod: 0, turn: 0, tilt: 0, legs: 0, fold: 1, flap: 0, walk: 0, squash: 0, tail: 0, ...pose }; d.blink = 9; for (let i = 0; i < 30; i++) d.update(.05); d.blink = 9; d.update(.001); const q = 1.15 / d.scale * .62; d.g.scale.setScalar(d.scale * q); d.g.position.set(0, y, 0); d.g.rotation.set(0, rot, tilt); return d.g;
  };
  const flame = (v) => { const q = (k) => { const f = new THREE.Shape(); f.moveTo(.1 * k, 1.15 * k); f.bezierCurveTo(.15 * k, .65 * k, .75 * k, .35 * k, .68 * k, -.25 * k); f.bezierCurveTo(.62 * k, -.85 * k, -.62 * k, -.85 * k, -.68 * k, -.25 * k); f.bezierCurveTo(-.7 * k, .05 * k, -.55 * k, .25 * k, -.42 * k, .5 * k); f.bezierCurveTo(-.36 * k, .3 * k, -.28 * k, .2 * k, -.2 * k, .15 * k); f.bezierCurveTo(-.15 * k, .6 * k, -.1 * k, .85 * k, .1 * k, 1.15 * k); return f; }, w = (a) => new THREE.Color(v).lerp(new THREE.Color(0xffffff), a); return group(...[[1, 0, 0], [.66, .42, -.17], [.36, .85, -.32]].map(([k, a, y], i) => mesh(new THREE.ExtrudeGeometry(q(k), { depth: .1, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, curveSegments: 20 }), new THREE.MeshBasicMaterial({ color: w(a), toneMapped: false }), [0, y, i * .15]))).translateY(-.15); };
  const flower = (v) => { const pet = new THREE.SphereGeometry(.34, 16, 10), m = new THREE.MeshLambertMaterial({ color: v }); return group(...Array.from({ length: 7 }, (_, i) => mesh(pet, m, [Math.cos(i / 7 * TAU) * .5, Math.sin(i / 7 * TAU) * .5, 0], [0, 0, i / 7 * TAU], [1.05, .68, .35])), mesh(new THREE.SphereGeometry(.28, 18, 12), 0xffc533, [0, 0, .1], [0, 0, 0], [1, 1, .6])); };
  const crescent = () => { const q = new THREE.Shape(); q.absarc(0, 0, .85, .9, TAU - .9, false); q.absarc(.52, 0, .67, TAU - 1.55, 1.55, true); const m = mesh(new THREE.ExtrudeGeometry(q, { depth: .12, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 30 }), 0xffe08a, [.1, 0, 0], [0, .25, -.45]); return m; };
  const bubble = (x, y, r) => sign('bubble', 0x69b8ea, x, y, 0, r);

  /** What each card shows. Returns [object, height of its middle, size of the view]. */
  function scene(act, v, picks, day) {
    const A = (pose, o, ...more) => [group(actor(picks, day, pose, o), ...more), o.look ?? 1.15, o.size ?? 3.6];
    const sh = (r, x) => { r[0].children[0].position.x = x; return r; };
    switch (act) {
      case 'build': case 'paint': { const [n, c] = v.split(':'), b = building(n, HUE[c]); b.userData.live(1, .016, 0); b.rotation.y = n === 'boat' ? .25 : -.42; const [y, z] = { hut: [1.6, 5.4], tent: [1.8, 5.2], igloo: [1.0, 4.6], bridge: [.7, 5.2], well: [1.3, 3.9], mill: [2.6, 7.0], light: [2.8, 7.2], bench: [1.0, 3.5], swing: [1.5, 4.6], slide: [1.8, 6.0], castle: [2.1, 6.6], boat: [2.3, 6.2] }[n]; return [b, y, z, .14]; }
      case 'eggColor': { const e = new Egg(); e.paint(HUE[v], 0); return [e.g, 1.15, 2.9]; }
      case 'fireColor': return [flame(HUE[v]), 0, 2.1];
      case 'nest': { const g = W.makeNest(v); return [g, .3, 3.1, .75]; }
      case 'eggPlay': return A({}, { egg: true, size: 4, look: 1.35, y: v === 'jump' ? .75 : 0, tilt: v === 'roll' ? -.9 : v === 'dance' ? .25 : 0 }, shade(.8), ...(v === 'roll' ? [arc(1.5, 3.6, 5.6, EMBER).rotateX(Math.PI / 2).translateZ(-1.0)] : v === 'spin' ? [arc(1.35, 2.9, .1, EMBER, .3, .9)] : v === 'jump' ? [up(-1.35, .3, 2.5, EMBER), up(1.35, .3, 2.5, EMBER)] : [sign('note', EMBER, -1.35, 2.2, 0, .95, .2), sign('note', 0x2f6fd0, 1.35, 1.6, 0, .8, -.2)]));
      case 'trick': return v === 'jump' ? A({ legs: .5, jaw: .3 }, { y: .75, size: 3.9, look: 1.4 }, shade(.8), up(-1.45, .3, 2.4, EMBER), up(1.45, .3, 2.4, EMBER)) : v === 'spin' ? A({ tilt: .2 }, { rot: .55, size: 4.3 }, arc(1.6, 2.9, .1, EMBER, .3, .5)) : v === 'bow' ? sh(A({ nod: .5, lid: 1, squash: .12 }, { rot: .6, size: 4.5, look: .9 }), -.55) : v === 'roll' ? sh(A({ legs: .7 }, { rot: .1, y: .75, tilt: 1.15, size: 4.4, look: 1.25 }, arc(1.65, 3.5, 5.9, EMBER).rotateX(Math.PI / 2).translateZ(-1.1)), 1.0) : v === 'sing' ? sh(A({ jaw: .7, nod: -.3 }, { rot: .6, size: 3.9, look: 1.25 }, sign('note', EMBER, 1.35, 2.3, 0, .95, .1), sign('note', 0x2f6fd0, .8, 2.7, 0, .7, -.2)), -.45) : v === 'roar' ? sh(A({ jaw: 1, nod: -.15 }, { rot: .65, size: 4.9, look: 1.2 }, ...[.5, .8, 1.1].map((r, i) => mesh(new THREE.TorusGeometry(r, .05, 8, 24, 1.3), new THREE.MeshBasicMaterial({ color: EMBER, toneMapped: false }), [.45, 1.05, 1], [0, 0, -.55]))), -.75) : v === 'stomp' ? A({ squash: .16, jaw: .25 }, { rot: .2, size: 3.9, look: 1.05 }, ...[-1, 1].flatMap((q) => [0, 1].map((i) => mesh(new THREE.CapsuleGeometry(.05, .35, 3, 8), new THREE.MeshBasicMaterial({ color: EMBER, toneMapped: false }), [q * (1.35 + i * .12), .3 + i * .5, .6], [0, 0, q * (-1.3 + i * .5)])))) : v === 'wink' ? A({ lid: 1, tilt: .25 }, { rot: .15, size: 3.4, look: 1.25 }, sign('star', 0xffb52e, 1.2, 2.2, 0, .8)) : v === 'ring' ? sh(A({ jaw: .35, nod: -.1 }, { rot: .75, size: 4.9, look: 1.35 }, ...[[1.3, 1.75, .22], [1.55, 2.5, .36]].map(([x, y, r]) => mesh(new THREE.TorusGeometry(r, .08, 10, 28), new THREE.MeshBasicMaterial({ color: 0x9db4cc, toneMapped: false }), [x, y, .6], [0, .5, 0]))), -.75) : v === 'fly' ? A({ fold: 0, legs: 1 }, { rot: .5, y: .75, size: 5.2, look: 1.5 }, shade(.8), up(2.1, .3, 2.6, EMBER)) : A({ tilt: .35, jaw: .35, walk: .9 }, { rot: .2, tilt: .12, size: 3.9 }, sign('note', EMBER, -1.35, 2.3, 0, .95, .2), sign('note', 0x2f6fd0, 1.4, 1.9, 0, .8, -.2));
      case 'answer': return v === 'thanks' ? A({ nod: .3, lid: 1 }, { size: 3.8, look: 1.25 }, sign('heart', 0xff5a7a, 1.2, 2.4, 0, .9, -.15)) : v === 'bravo' ? A({ jaw: .6, nod: -.25 }, { size: 3.9, look: 1.3 }, sign('star', 0xffb52e, -1.3, 2.4, 0, .8), sign('star', 0xffb52e, 1.3, 2.5, 0, 1), sign('star', 0xffb52e, 1.5, 1.4, 0, .5)) : A({ tilt: .38, jaw: .45 }, { size: 3.6 });
      case 'trip': return v === 'moon' ? [crescent(), 0, 2.4] : v === 'sea' ? [wave(), .1, 2.4] : [mountain(), 1.0, 3.2];
      case 'eatCrest': case 'eatBelly': case 'eatWings': case 'eatBreath': case 'feed': return [FOOD[v](), 0, 1.2];
      case 'blow': return [v === 'bubbles' ? group(bubble(-.3, -.2, 1.3), bubble(.55, .35, .85), bubble(.5, -.6, .5), bubble(-.5, .75, .45)) : v === 'flowers' ? flower(0xff8fb8) : v === 'hearts' ? group(sign('heart', 0xff5a7a, -.15, -.1, 0, 1.5), sign('heart', 0xff9fb8, .65, .55, 0, .8)) : v === 'notes' ? group(sign('note', EMBER, -.35, .1, 0, 1.4, .1), sign('note', 0x2f6fd0, .55, -.15, 0, 1.1, -.15)) : star5(.85, 0xffcf4a), 0, 2.3];
      case 'tree': { const t = TREES[v](); return [t, v === 'fir' ? 2.7 : 2.6, 6.2]; }
      case 'flyHow': { const o = { rot: v === 'far' ? 2.6 : .95, y: .6, size: v === 'far' ? 6.5 : 6.2, look: v === 'far' ? 1.4 : 1.55, tilt: 0 }, f = { fold: 0, legs: 1 }; return A(f, o, ...(v === 'high' ? [cloud().translateX(-1).translateY(.2), up(2.3, .2, 2.8, EMBER)] : v === 'fast' ? [0, 1, 2].map((i) => mesh(new THREE.CapsuleGeometry(.05, 1 - i * .2, 3, 8).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5aa9dd, toneMapped: false }), [-2.1 + i * .1, .75 + i * .6, -.3])) : [N.farIsland(1.8, 3, 5, .6).translateX(1.5).translateY(-.2)])); }
      case 'count': return [v === 'cloud' ? cloud() : star5(.85, 0xffcf4a), 0, 2.4];
      case 'skyDraw': return [v === 'star' ? star5(.85, 0xffcf4a) : v === 'flower' ? flower(0xff8fb8) : crescent(), 0, 2.4];
      case 'gift': case 'keepsake': return [KEEP[v](), 0, v === 'clouds' ? 1.15 : 1.35];
      case 'stage': v = String(v).replace(/^\d/, ''); // falls through
      case 'become': return v === 'strong' ? A({ fold: 0, nod: -.15, squash: -.03 }, { rot: 0, size: 4.9, look: 1.3 }) : v === 'pretty' ? A({ tilt: .25, lid: .1 }, { size: 3.9, look: 1.3 }, ...[[-1.3, 2.5, .7], [1.3, 2.3, .9], [1.5, 1.1, .5], [-1.5, 1.3, .45]].map(([x, y, q]) => sign('star', 0xffc23d, x, y, 0, q))) : A({ nod: -.2 }, { rot: .4, size: 4.7, look: 1.35 }, up(1.9, .1, 2.7, EMBER));
    }
    return null;
  }
  const wave = () => { const q = new THREE.Shape(); q.moveTo(-1, -.7); q.lineTo(1, -.7); q.lineTo(1, -.25); q.bezierCurveTo(.75, -.35, .5, -.3, .45, .0); q.bezierCurveTo(.42, .3, .75, .4, .8, .15); q.bezierCurveTo(1.0, .6, .5, .9, .1, .7); q.bezierCurveTo(-.4, .45, -.45, -.3, -1, -.35); return group(mesh(new THREE.ExtrudeGeometry(q, { depth: .25, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, curveSegments: 24 }), 0x2fa9d8, [0, 0, -.1]), ...[[.8, .15, .13], [.98, .32, .09], [.62, .78, .12], [.35, .82, .1], [.86, .52, .1]].map(([x, y, r]) => mesh(new THREE.SphereGeometry(r, 12, 10), 0xffffff, [x, y, .05]))); };
  const mountain = () => { const a = N.farIsland(1.5, 2.9, 2, .55); return a; };

  return function thumb(act, v, picks, day) {
    const D = /trick|answer|flyHow|become/.test(act), key = act + v + (D || act === 'eggPlay' ? JSON.stringify(picks) + day : ''); if (cache.has(key)) return cache.get(key);
    let r = null; try { r = scene(act, v, picks, day); } catch (e) { console.error(e); } if (!r) return null; const [o, y, size, lift = .18] = r; o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = false; q.frustumCulled = false; }); s.add(o);
    const S = 224, R = W.r, dist = size / 2 / Math.tan(12 * Math.PI / 180), px = R.getPixelRatio(), cc = R.getClearColor(new THREE.Color()), sh = R.shadowMap.autoUpdate, W0 = Math.min(S, R.domElement.width, R.domElement.height);
    c.position.set(0, y + dist * lift, dist); c.lookAt(0, y, 0); R.shadowMap.autoUpdate = false; R.setClearColor(PAPER, 1); R.setViewport(0, 0, W0 / px, W0 / px); R.setScissor(0, 0, W0 / px, W0 / px); R.setScissorTest(true); R.render(s, c);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(R.domElement, 0, R.domElement.height - W0, W0, W0, 0, 0, S, S); const url = cv.toDataURL('image/png');
    R.setScissorTest(false); R.setClearColor(cc, 1); R.shadowMap.autoUpdate = sh; R.setViewport(0, 0, W.size.w, W.size.h); s.remove(o); W.render(); cache.set(key, url); return url;
  };
}
