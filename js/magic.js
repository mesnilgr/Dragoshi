// magic.js — the sentence acts on the world while it is being written. Every finished letter brings the action a little
// closer (sparks in the throat before fire, wings that open before a flight); at the end the child's own word flies to the dragon.
import { V, rnd, TAU, clamp } from './world.js';

const KIND = [
  ['fire', /^(fireColor|bigBreath|campfire|roast|relight|.*[Ff]ire.*|.*[Bb]reath)$/], ['eat', /^(eat|feed|taste|picnic)/], ['sleep', /^(sleep|snore|nap|dream)/], ['water', /^(bath|swim|rain|splash|dive)/],
  ['fly', /^(air|journey|duo|fly|flyHow|glide|openWings|trip|skyDraw|farewell|comeback|ride|visit|travel)/],
];
const kind = (act) => (KIND.find(([, re]) => re.test(act)) || ['magic'])[0];
const GOLD = [0xffe066, 0xfff3c0, 0xffb84a];

/** W the world, S the sounds, pose the dragon's poses, colours(line, value) the colours of its breath. */
export function makeMagic(W, S, { pose, mouth, air, colours }) {
  const d = W.d, e = W.egg, egg = () => e.g.visible, here = () => d.g.visible && !W.away && !egg();
  let off = null, k = 0, K = 'magic', cols = GOLD;
  const heart = () => (egg() ? e.g.position.clone().add(V(0, 1.15, 0)) : here() ? mouth() : null);
  /** What the air does around it, stronger with every letter. */
  const aura = (dt) => {
    const p = heart(); if (!p || !k) return; const n = dt * (4 + 26 * k), r = d.scale;
    if (Math.random() > n) return;
    if (egg()) { const a = W.time * 3 + rnd(.6); W.puff('fire', 'glow', e.g.position, { at: [Math.cos(a) * 1.15, rnd(.2, 2), Math.sin(a) * 1.15], v: [0, .7, 0], c: GOLD[Math.floor(rnd(3))], size: .12 + .16 * k, life: .9 }); return; }
    if (K === 'fire') W.puff('fire', 'glow', p, { at: [rnd(-.12, .12), rnd(-.1, .06), rnd(-.05, .1)], v: [rnd(-.3, .3), rnd(.3, 1.1), rnd(-.1, .4)], c: cols[Math.floor(rnd(cols.length))], size: (.12 + .3 * k) * r, life: .55, grow: -.3 });
    else if (K === 'water') W.puff('soft', 'bubble', d.g.position, { at: [rnd(-1, 1), rnd(.2, 1), rnd(-.6, 1)], v: [0, rnd(.4, 1), 0], c: 0xffffff, size: rnd(.12, .3) + .15 * k, life: 1.6, wave: .5 });
    else if (K === 'sleep') { if (Math.random() < .3) W.puff('fire', 'glow', d.face(V()), { at: [rnd(-.9, .9), rnd(.2, .9), rnd(-.4, .4)], v: [0, .25, 0], c: 0xcfe0ff, size: .14, life: 1.5 }); }
    else if (K === 'fly') W.puff('soft', 'smoke', d.g.position, { at: [rnd(-1.4, 1.4) * r, .1, rnd(-1, 1) * r], v: [rnd(-1, 1), rnd(.3, .9), rnd(-.5, .8)], c: 0xffffff, size: .16 + .2 * k, life: .7, a: .5 });
    else { const a = W.time * 4 + (Math.random() < .5 ? Math.PI : 0), q = (1.25 - .4 * k) * r; W.puff('fire', 'star', d.face(V()), { at: [Math.cos(a) * q, rnd(-.2, .5), Math.sin(a) * q], v: [0, .5, 0], c: GOLD[Math.floor(rnd(3))], size: .14 + .18 * k, life: .8 }); }
  };
  return {
    /** A sentence begins. */
    begin(L, v) { this.end(); K = kind(L.do); cols = (K === 'fire' && colours(L, v)) || GOLD; off = W.each(aura); },
    /** One more letter: i of n. */
    letter(i, n) {
      k = clamp(i / n, 0, 1); const p = heart(); if (!p) { S.tone(392 * 2 ** (k * .9), 0, .2, { type: 'triangle', vol: .08 }); return; }
      if (egg()) { e.glow = Math.max(e.glow, .45 + .55 * k); const a = e.in, t0 = .05 + .06 * k; W.tween(.35, (t) => { a.rotation.z = Math.sin(t * 24) * t0 * (1 - t); }, (t) => t); return; }
      const P = d.p, dip = (o, back, s = .3) => pose(o, .1).then(() => pose(back, s)), up = air.on; // in the air it keeps flying
      if (K === 'fire') { W.lamp.color.set(cols[0]); W.lamp.position.copy(p); W.lampOn = 2 + 9 * k; W.burst('glow', p, 3 + Math.round(5 * k), { kind: 'fire', c: cols, size: .2 + .2 * k, sp: 1, up: 1.4, g: -1, life: .6 }); dip({ jaw: .25 + .45 * k }, { jaw: .06 + .2 * k }); }
      else if (K === 'eat') dip({ jaw: .35 + .35 * k, tilt: .12 }, { jaw: .05 + .22 * k, tilt: 0 });
      else if (K === 'sleep') { const lid = .7 * k; dip({ lid: Math.min(.95, lid + .3), jaw: .15 }, { lid, jaw: 0 }, .5); }
      else if (K === 'fly' && !up) { S.flap(); P.rate = 16; dip({ fold: 1 - .75 * k, flap: .5 * k, squash: .08 }, { fold: 1 - .55 * k, flap: 0, squash: .03 }, .4); }
      else dip({ jaw: .22, squash: up ? 0 : -.05 }, { jaw: 0, squash: 0 });
    },
    /** Where the word goes: a place on the screen. With nobody to receive it, it goes up into the sky. */
    target() { const p = heart(), { w, h } = W.size; if (!p) return [w / 2, h * .2]; p.project(W.c); return [clamp((p.x + 1) / 2 * w, w * .1, w * .9), clamp((1 - p.y) / 2 * h, h * .08, h * .8)]; },
    /** The word has arrived: it goes in, and the sentence is ready to come true. */
    async arrive() {
      const p = heart(); S.magic(); if (!p) return; const c = K === 'fire' ? cols : GOLD;
      if (egg()) e.glow = 1.3; W.lamp.color.set(c[0]); W.lamp.position.copy(p).add(V(0, .3, .8)); W.lampOn = 20;
      W.burst('star', p, 26, { kind: 'fire', c, size: .34, sp: 3.4, up: 3.2, g: 1, life: .9 }); W.burst('glow', p, 8, { kind: 'fire', c, size: .8, sp: .7, up: .6, g: 0, life: .45 });
      if (!egg() && !air.on) { await pose({ squash: .12, jaw: 0, lid: 0, nod: .1 }, .1); await pose({ squash: -.08, nod: -.15 }, .16); pose({ squash: 0, nod: 0 }, .2); } else await W.wait(.25);
      W.lampOn = 0;
    },
    /** Back to rest, whatever happened. */
    end() { if (off) { off(); off = null; W.lampOn = 0; } k = 0; },
    get kind() { return K; },
  };
}
