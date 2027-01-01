// flight.js — flying by written orders. The dragon follows a round path over the archipelago (sky.js); every order
// bends that path for a few seconds, and golden rings stand on the bend. Whatever is written, it goes through them.
import * as THREE from '../lib/three.module.min.js';
import { LOOP, ARCHES, at } from './sky.js';
import { hash } from './words.js';
const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const S = (fr, en) => ({ fr, en }), sin = Math.sin, cos = Math.cos, PI = Math.PI;
/**
 * v: its name; w: the word to write; s: the sentence; secs, go: how long it lasts and how far it travels meanwhile;
 * f(t): how far from the path it is, { s: to its right, u: up, a: ahead }; roll(t): turns around itself; up(t): where its back looks, if not at the sky
 * rings: when it meets them. smoke: the trail it leaves.
 */
export const MOVES = [
  { v: 'left', w: S('gauche', 'left'), s: S('Tourne à {w}.', 'Turn {w}.'), side: 1, secs: 5, go: 42, f: (t) => ({ s: -13 * sin(PI * t) ** 2, u: 1.5 * sin(PI * t) }), rings: [.25, .38, .5, .62, .75] },
  { v: 'right', w: S('droite', 'right'), s: S('Tourne à {w}.', 'Turn {w}.'), side: 1, secs: 5, go: 42, f: (t) => ({ s: 13 * sin(PI * t) ** 2, u: 1.5 * sin(PI * t) }), rings: [.25, .38, .5, .62, .75] },
  { v: 'up', w: S('haut', 'higher'), s: S('Monte plus {w}.', 'Fly {w}.'), side: 1, secs: 5, go: 40, f: (t) => ({ s: 0, u: 11 * sin(PI * t) ** 2 }), rings: [.25, .38, .5, .62, .75] },
  { v: 'down', w: S('bas', 'lower'), s: S('Descends plus {w}.', 'Fly {w}.'), side: 1, secs: 5, go: 40, f: (t) => ({ s: 0, u: -11 * sin(PI * t) ** 2 }), rings: [.25, .38, .5, .62, .75] },
  { v: 'loop', w: S('looping', 'loop'), s: S('Fais un {w}.', 'Do a {w}.'), secs: 7, go: 34, loop: 7, smoke: 1, f: (t) => { const a = TAU * 2 * sm(.08, .92, t); return { s: 0, u: 7 * (1 - cos(a)), a: 7 * sin(a) }; }, up: (t) => TAU * 2 * sm(.08, .92, t), rings: [.3, .46, .7] },
  { v: 'dive', w: S('piqué', 'dive'), s: S('Descends en {w}.', 'Do a {w}.'), secs: 6.4, go: 46, splash: 1, f: (t) => ({ s: 0, u: t < .35 ? 9 * sm(0, .35, t) : t < .62 ? lerp(9, -15, sm(.35, .62, t)) : lerp(-15, 0, sm(.68, 1, t)) }), rings: [.42, .5, .58] },
  { v: 'twist', w: S('vrille', 'twist'), s: S('Fais une {w}.', 'Do a {w}.'), secs: 5.4, go: 40, smoke: 1, f: (t) => { const k = sin(PI * t) ** .7, a = TAU * 3 * t; return { s: 2.2 * sin(a) * k, u: 2.2 * (1 - cos(a)) * k }; }, roll: (t) => TAU * 4 * sm(.08, .92, t), rings: [.25, .42, .58, .75] },
  { v: 'climb', w: S('flèche', 'rocket'), s: S('Monte en {w}.', 'Climb like a {w}.'), secs: 7, go: 26, star: 1, f: (t) => ({ s: 0, u: t < .45 ? 24 * sm(.04, .45, t) : t < .58 ? 24 : 24 * (1 - sm(.58, 1, t)), a: t < .58 ? -5 * sm(.1, .45, t) : -5 * (1 - sm(.58, 1, t)) }), rings: [.16, .24, .32] },
  { v: 'back', w: S('dos', 'back'), s: S('Vole sur le {w}.', 'Fly on your {w}.'), secs: 6, go: 36, lazy: 1, f: (t) => ({ s: 1.6 * sin(TAU * t), u: 1.2 * sin(PI * t) }), roll: (t) => PI * (sm(.06, .24, t) + sm(.78, .96, t)), rings: [.35, .5, .65] },
  { v: 'waves', w: S('vagues', 'waves'), s: S('Frôle les {w}.', 'Skim the {w}.'), secs: 6.6, go: 56, splash: 1, f: (t) => ({ s: 3 * sin(TAU * t), u: -15.6 * sm(0, .25, t) * (1 - sm(.78, 1, t)) }), rings: [.34, .5, .66] },
  { v: 'zig', w: S('zigzag', 'zigzag'), s: S('Vole en {w}.', 'Fly in a {w}.'), secs: 6, go: 52, smoke: 1, f: (t) => ({ s: 7 * sin(TAU * 2.5 * t) * sin(PI * t) ** .5, u: 0 }), rings: [.2, .36, .5, .64, .8] },
  { v: 'eight', w: S('huit', 'eight'), s: S('Dessine un {w}.', 'Draw an {w}.'), secs: 7.6, go: 12, smoke: 2, flat: 1, f: (t) => { const a = TAU * sm(.06, .9, t); return { s: 4.6 * sin(a * 2), u: 5 * (1 - cos(a)), a: 0 }; }, rings: [.5] },
];
export const moveOf = (v) => MOVES.find((m) => m.v === v);
const opt = (m) => ({ v: m.v, pic: '', fr: m.w.fr, en: m.w.en, s: m.s });
/** The order of one round. Round 1 is the one of the rings that wait on one side. kid.air: what was written before. */
export function airLine(kid, i, round) {
  const seen = kid.air || {}, salt = `${kid.id}a${i}-${round}-${Object.values(seen).join('')}`, mix = (L) => L.map((m) => [(seen[m.v] || 0) + hash(salt + m.v), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), sides = mix(MOVES.filter((m) => m.side)), L = round === 1 ? [...sides].sort((a, b) => hash(salt + 'r' + a.v) - hash(salt + 'r' + b.v)).slice(0, 3) : mix(MOVES.filter((m) => !m.side || round === 0)).slice(0, 3);
  return { do: 'air', fr: L[0].s.fr, en: L[0].s.en, opts: L.map(opt), rings: round === 1 ? L[Math.floor(hash(salt + 'where') * 3)].v : null, ask: round === 1 ? S('Des anneaux ! De quel côté sont-ils ?', 'Rings! Which way are they?') : round ? S('Encore une figure ! Laquelle ?', 'One more figure! Which one?') : S('Le voilà dans le ciel ! Que lui dis-tu ?', 'There it is, up in the sky! What do you tell it?') };
}

/** Everything about flying. x: what actions.js shares. */
export function addFlight(A, x) {
  const { W, S: snd, d, g, pose, calm, flight, landHome, home, cam } = x, air = { on: false, a: 0, rings: [], got: 0 }, F = V(), R = V(), base = (a, o = {}, out = V()) => { const r = LOOP - (o.s || 0), q = at(a, r, 17 + 2.2 * sin(a * TAU * 2) + (o.u || 0)); return out.copy(q).addScaledVector(F.set(cos(a * TAU), 0, sin(a * TAU)), o.a || 0); };
  const qT = new THREE.Quaternion(), m4 = new THREE.Matrix4(), ahead = (a) => V(cos(a * TAU), 0, sin(a * TAU)), right = (a) => V(-sin(a * TAU), 0, cos(a * TAU));
  let mv = null, t = 0, a0 = 0, prev = V(), speed = 10, smoke = null, flapN = 0, mode = 'front', f = .4, D = 7, waiting = [], wall = null;
  const pose0 = () => Object.assign(d.p, { fold: 0, legs: 1, walk: 0, squash: 0, sway: .3, lid: 0 });
  const where = (k) => base(a0 + mv.go * k / (LOOP * TAU), mv.f(k));
  const aim = (dir, up, roll, soft) => { const z = dir.clone().normalize(), y = up.clone().addScaledVector(z, -up.dot(z)); if (y.lengthSq() < 1e-4) return; y.normalize(); const s = V().crossVectors(y, z); m4.makeBasis(s, y, z); qT.setFromRotationMatrix(m4); if (roll) qT.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), roll)); g.quaternion.slerp(qT, soft); };
  const trail = (c, size, life, dx = 0) => { const p = g.localToWorld(V(dx, .6, -.9)); W.puff('soft', 'smoke', p, { v: [rnd(-.1, .1), rnd(-.05, .15), rnd(-.1, .1)], c, size, grow: .8, life, a: .72, fade: 2, drag: 1 }); };
  function step(dt) {
    const cruise = mv ? 0 : speed; let p, up = UP, roll = 0;
    if (mv) { t = Math.min(1, t + dt / mv.secs); p = where(t); air.a = a0 + mv.go * t / (LOOP * TAU); if (mv.roll) roll = mv.roll(t); const T = ahead(air.a); if (mv.up) { const q = mv.up(t); up = V().addScaledVector(T, -sin(q)).addScaledVector(UP, cos(q)); } else if (mv.flat) up = T.multiplyScalar(-1).addScaledVector(UP, 1 - sm(0, .08, t) * (1 - sm(.92, 1, t))); }
    else { air.a += cruise * dt / (LOOP * TAU); p = base(air.a, { u: .25 * sin(W.time * 1.3), s: .3 * sin(W.time * .7) }); }
    air.a %= 1; W.airAt = air.a; const v = p.clone().sub(prev), L = v.length(); if (L > 1e-4) { let bank = 0; if (!mv || (!mv.roll && !mv.up && !mv.flat)) { const r0 = right(air.a), side = v.dot(r0) / Math.max(L, 1e-4); bank = mv ? cl(side * (mv.v === 'zig' ? 1.5 : 1.7), -1.15, 1.15) : .12; if (mv && mv.side && mv.f(.5).s) { const e = .02, c = mv.f(cl(t + e)).s - 2 * mv.f(t).s + mv.f(cl(t - e)).s; bank = cl(c * 9, -1.1, 1.1); } } aim(v, up, roll + bank, 1 - Math.exp(-(mv ? 13 : 5) * dt)); } prev.copy(p); g.position.copy(p);
    const climb = L ? v.y / L : 0, lazy = mv && (mv.lazy || climb < -.35); d.p.rate = mv ? 11 : 7.5; d.p.flap += ((lazy ? .12 : mv ? .62 : .42 + .2 * sin(W.time * .8)) - d.p.flap) * (1 - Math.exp(-4 * dt)); const k = Math.floor(d.ph / TAU); if (k !== flapN) { flapN = k; if (mv || Math.random() < .35) snd.flap(); }
    if (mv) {
      if (mv.smoke) { const C = mv.smoke === 2 ? [0xffffff] : [0xff6b6b, 0xffb347, 0xffe066, 0x6fdc8c, 0x6fb8ff, 0xb58cff]; for (const s of mv.smoke === 2 ? [0] : [-1, 1]) for (let i = 0; i < 2; i++) trail(C[Math.floor(t * 18 + (s > 0 ? 3 : 0)) % C.length], mv.smoke === 2 ? .9 : .55, mv.smoke === 2 ? 5.5 : 2.2, s * 1.3); }
      if (mv.splash && p.y < 3.4) { for (const s of [-1, 1]) W.puff('soft', 'smoke', V(p.x, .15, p.z).addScaledVector(right(air.a), s * rnd(.3, 1)), { v: [right(air.a).x * s * 2.4 + rnd(-.6, .6), rnd(2.2, 4.4), right(air.a).z * s * 2.4 + rnd(-.6, .6)], g: 7, c: 0xffffff, size: rnd(.3, .6), life: .8, a: .9 }); if (!mv.wet) { mv.wet = 1; snd.splash(); } } else if (mv.wet && p.y > 4) mv.wet = 0;
      if (mv.star && t > .44 && t < .58 && Math.random() < .5) W.puff('fire', 'star', p, { at: [rnd(-3, 3), rnd(-2, 2), rnd(-3, 3)], v: [0, .4, 0], c: [0xffe066, 0xffffff, 0x9fe0ff][Math.floor(rnd(3))], size: .5, life: 1.1 });
    } else if (Math.random() < dt * 9) for (const s of [-1, 1]) trail(0xffffff, .22, .8, s * 1.5);
    // the rings: they shine, and ring when it goes through
    for (const r of air.rings.slice()) { const u = r.userData; u.age += dt; if (u.wait) { const q = base(air.a + u.wait.da, u.wait.o); r.position.lerp(q, 1 - Math.exp(-6 * dt)); r.lookAt(r.position.clone().add(ahead(air.a + u.wait.da))); } r.scale.setScalar((u.done ? 1 + u.out * 1.6 : Math.min(1, u.age * 2.6)) * (1 + .03 * sin(W.time * 5 + u.i))); u.sp.rotation.z += dt * 1.6;
      if (!u.done && !u.wait && mv && t >= u.t) { u.done = true; u.out = 0; air.got++; snd.tone(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][air.hit++ % 8] / 12), 0, .5, { type: 'triangle', vol: .26 }); snd.tone(1046 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][air.hit % 8] / 12), .07, .5, { type: 'triangle', vol: .12 }); snd.buzz(14); W.burst('star', r.position, 12, { c: [u.c, 0xffffff, 0xffe066], size: .4, sp: 4, up: 3, g: 1, life: 1 }); }
      if (u.done) { u.out += dt * 2; for (const m of u.mats) m.opacity = Math.max(0, m.userData.o * (1 - u.out)); if (u.out >= 1) { W.temp.remove(r); air.rings.splice(air.rings.indexOf(r), 1); } } }
    if (mv && t >= 1) { const e = mv.end; mv = null; if (e) e(); }
  }
  const HUES = [0xff5f6d, 0xff9a3d, 0xffd93d, 0x4fd18b, 0x4aa8ff, 0xa97bff];
  function ring(i, when) {
    const G = new THREE.Group(), c = HUES[i % 6], M = (o) => { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, ...o }); m.userData.o = m.opacity; return m; }, solid = new THREE.MeshStandardMaterial({ color: 0xffd257, metalness: .35, roughness: .22, emissive: c, emissiveIntensity: .42, transparent: true }); solid.userData.o = 1;
    const glow = M({ color: c, opacity: .34, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), film = M({ color: 0xffffff, opacity: .11, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), sp = new THREE.Group(), st = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, fog: false }); st.userData.o = 1;
    G.add(new THREE.Mesh(ring.g ||= new THREE.TorusGeometry(2.7, .2, 12, 56), solid), new THREE.Mesh(ring.h ||= new THREE.RingGeometry(2.3, 3.5, 56), glow), new THREE.Mesh(ring.k ||= new THREE.CircleGeometry(2.6, 40), film), sp); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, m = new THREE.Mesh(ring.o ||= new THREE.OctahedronGeometry(.17), st); m.position.set(cos(a) * 2.7, sin(a) * 2.7, 0); m.scale.set(1, 1.7, 1); m.rotation.z = a; sp.add(m); }
    G.userData = { age: -i * .09, t: when, i, c, sp, mats: [solid, glow, film, st] }; G.scale.setScalar(.01); W.temp.add(G); air.rings.push(G); return G;
  }
  /** The eye: behind it while it obeys, in front of it while the child writes. */
  const eye = () => {
    const p = g.position, T = ahead(air.a), s = right(air.a), b = W.back;
    if (mode === 'front') return { pos: p.clone().addScaledVector(T, D * .86).addScaledVector(s, -D * .5).add(V(0, D * .12, 0)), at: p.clone().add(V(0, .75, 0)) };
    const big = mv && (mv.loop || mv.flat), wide = (big ? 18 : mv && mv.v === 'climb' ? 13 : 11.5) * b, off = p.clone().sub(base(air.a)), c = base(air.a - wide / (LOOP * TAU)).addScaledVector(off, big ? .35 : .5); const side = mode === 'behind' && !big ? 4.6 * b : 0; c.addScaledVector(s, side); c.y = Math.max(1.8, big ? c.y + 2 : p.y + 3.2 - cl(off.y * .2, -1, 3.5));
    return { pos: c, at: p.clone().addScaledVector(T, big ? 0 : 2.5).addScaledVector(off, big ? -.25 : 0).add(V(0, .3, 0)) };
  };
  const look = (m, o = {}) => { mode = m; f = o.f ?? .5; D = (o.D || 8.5) * (o.exact ? 1 : W.back); W.track(eye, m === 'front' ? 5 : 6.5, .5 - f); };
  air.rest = (secs, o = {}) => look(waiting.length || wall ? 'behind' : 'front', { f: o.f ?? .42, D: 9.5 });
  air.peek = (fy, free, h) => { const tall = 2.7 * d.scale + .7; look('front', { f: fy, exact: true, D: Math.min(24, tall * h / (free * 2 * Math.tan(W.c.fov * PI / 360))) }); speed = 5; };
  air.stop = () => { air.on = false; W.air && W.openSky(false); air.rings = []; mv = null; waiting = []; wall = null; W.grass.visible = true; };
  /** A large cloud in the way, always just ahead until the order is written. */
  air.block = () => { const m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xa9bede, emissiveIntensity: .45, transparent: true }), G = new THREE.Group(); for (const [x, y, z, r] of [[0, 0, 0, 3], [-3, -.5, .4, 2.3], [3, -.4, -.3, 2.4], [-1.5, 1.6, -.4, 2], [1.6, 1.7, .3, 2.1], [0, -1.5, .8, 2.3], [-4.8, -1, 0, 1.4], [4.9, -.9, 0, 1.5]]) { const q = new THREE.Mesh(air.ball ||= new THREE.SphereGeometry(1, 24, 18), m); q.position.set(x, y, z); q.scale.set(r, r * .86, r); G.add(q); } wall = { G, m, free: 0 }; W.temp.add(G); const me = wall, off = W.each((dt) => { if (!me.free) { const q = base(air.a + 27 / (LOOP * TAU)); G.position.lerp(q, me.seen ? 1 - Math.exp(-6 * dt) : 1); G.lookAt(G.position.clone().add(ahead(air.a))); me.seen = 1; } else { me.free += dt; m.opacity = cl(1 - (me.free - 3.4) / 1.2); if (me.free > 4.6) { W.temp.remove(G); off(); } } }); look('behind'); snd.chirp(.8); return W.wait(1.6); };
  /** Off it goes, from the meadow up to the path. */
  air.start = async () => {
    const h = home(); W.openSky(true); air.got = air.hit = 0; air.rings = []; await cam.home(.8, { dist: 10, turn: 0 }); await pose({ squash: .28, fold: 0 }, .45); snd.hop(); snd.flap(); pose({ squash: 0, legs: 1 }, .2); W.burst('smoke', g.position, 16, { c: 0xf4e6c0, size: .5, sp: 3.4, up: .6, life: .8 }); snd.fanfare(); const a = -.085, p = base(a), q = p.clone().addScaledVector(ahead(a), -12);
    await flight([[...h], [h[0] + 1.5, h[1] + 2.6, 3.6], [-7, 8, 2], [-20, 13, -14], [q.x - 6, q.y - 1, q.z + 9], [q.x, q.y, q.z], [p.x, p.y, p.z]], 6.2, { trail: 1, dist: 8.5 }); g.rotation.order = 'XYZ'; air.a = a; prev.copy(g.position); pose0(); air.on = true; speed = 9; mode = 'behind'; air.off = W.each(step); snd.chirp(1.2); await W.wait(.4);
  };
  /** Rings that wait on one side, in front, before the order is written. */
  air.show = (v) => { const m = moveOf(v), o = m.f(.5); speed = 8; for (let i = 0; i < 5; i++) { const r = ring(i, 2); r.userData.wait = { da: (22 + i * 4.2) / (LOOP * TAU), o: { s: o.s * (.55 + i * .1), u: o.u * (.55 + i * .1) } }; r.position.copy(base(air.a + r.userData.wait.da, r.userData.wait.o)); } waiting = air.rings.slice(); look('behind'); W.burst('star', waiting[2].position, 20, { c: [0xffe066, 0xffffff], size: .5, sp: 4 }); snd.magic(); return W.wait(2.6); };
  A.air = async (v, L) => {
    const m = moveOf(v) || MOVES[0]; look('behind'); // a bridge of rock just ahead: through it first, at full speed
    const gap = () => Math.min(...ARCHES.map((b) => ((b - air.a) % 1 + 1) % 1)) * LOOP * TAU; if (gap() < m.go + 22 && gap() > 0) { const far = gap() + 9; speed = 20; snd.blow(1.6); await W.wait(far / 20); } speed = 9; await W.wait(.35);
    if (wall) { wall.free = .01; wall = null; }
    a0 = air.a; const same = !L || !L.rings || L.rings === v, T = m.rings; mv = m; const pts = T.map((k) => where(k)), dirs = T.map((k) => where(Math.min(1, k + .012)).sub(where(k - .012))); mv = null;
    if (waiting.length && !same) { snd.chirp(.9); if (air.onCome) air.onCome(); }
    const old = waiting; waiting = []; T.forEach((k, i) => { const r = old[i] || ring(i, k); r.userData.wait = null; r.userData.t = k; const from = r.position.clone(), q = r.quaternion.clone(), to = new THREE.Quaternion().setFromRotationMatrix(m4.lookAt(dirs[i], V(), Math.abs(dirs[i].y) > dirs[i].length() * .95 ? V(1, 0, 0) : UP)); if (old[i]) W.tween(.5, (e) => { r.position.lerpVectors(from, pts[i], e); r.quaternion.slerpQuaternions(q, to, e); }); else { r.position.copy(pts[i]); r.quaternion.copy(to); } }); for (const r of old.slice(T.length)) { r.userData.wait = null; r.userData.done = true; r.userData.out = .1; }
    t = 0; if (m.v === 'climb') snd.roar(); else snd.chirp(1.1); pose({ nod: -.12 }, .2); await new Promise((res) => { m.end = res; mv = m; }); d.p.nod = 0; speed = 8; W.burst('heart', d.face(V()).add(V(0, .6, 0)), 5, { c: [0xff5a7a, 0xff9fb8], g: -.8, size: .34, sp: .8, up: 1.4, life: 1.2 }); snd.star(); if (v === 'eight') await W.wait(.8); await W.wait(.5);
  };
  /** Back to the island, seen from above with all that was built. */
  air.home = async () => {
    look('behind'); air.off(); air.on = false; const a = air.a, p = g.position.clone(), q = base(a + .05), i = at(a + .09, 44, 17), j = at(a + .07, 24, 11); const y = V(0, 0, 1).applyQuaternion(g.quaternion); g.rotation.order = 'YXZ'; g.rotation.set(0, Math.atan2(y.x, y.z), 0); await flight([[p.x, p.y, p.z], [q.x, q.y, q.z], [i.x, i.y, i.z], [j.x, j.y, j.z], [-9, 6.5, 7]], 5.4, { trail: 1, dist: 9.5 }); cam.home(1.3, { dist: 11 }); await landHome(); air.stop(); snd.fanfare();
  };
  /** Leaves the path for another island: change() puts it there while nobody looks. */
  air.leave = async (change) => { look('behind'); speed = 12; for (let i = 0; i < 26; i++) { W.puff('soft', 'smoke', g.position, { at: [rnd(-5, 5), rnd(-2, 3), rnd(-5, 5)], v: [0, .2, 0], c: 0xffffff, size: 5, grow: 2, life: 1.6, a: .9 }); } snd.blow(1.4); await W.wait(.5); change(); await W.wait(.7); await air.home(); };
  return air;
}
