import { glyph, LOWER, UPPER, DIGITS, MOVES } from '../js/letters.js';
import { Tracer } from '../js/tracer.js';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 1.15;
function play(ch, { noise = 0.1, reverse = false, free = false, dx = 0, dy = 0, tol = 0.42, step = 3, lefty = false, wobble = 0.0 } = {}) {
  const g = glyph(ch); const tr = new Tracer(g, { tol, free, lefty });
  let t = 0; let guard = 0;
  for (const s of g.strokes) {
    let pts = s.pts.map(p => ({ x: p.x + dx, y: p.y + dy }));
    if (reverse) pts = pts.slice().reverse();
    // smooth noise: low-frequency wobble so it looks like a child's hand, not jitter
    const ph = rnd() * 6.28, ph2 = rnd() * 6.28;
    const hand = (i) => ({ x: Math.sin(i * 0.11 + ph) * noise + gauss() * wobble, y: Math.cos(i * 0.13 + ph2) * noise + gauss() * wobble });
    const d = tr.down({ x: pts[0].x + hand(0).x, y: pts[0].y + hand(0).y }, t);
    if (!d.ok) return { ok: false, why: 'down:' + d.reason, si: tr.si };
    for (let i = step; i < pts.length; i += step) { t += 16; const h = hand(i); tr.move({ x: pts[i].x + h.x, y: pts[i].y + h.y }, t); if (++guard > 5000) break; }
    const last = pts[pts.length - 1]; tr.move(last, t += 16);
    tr.up(t += 16);
  }
  return { ok: tr.done, si: tr.si, frac: tr.frac, prec: tr.precision(), speed: tr.speed() };
}
const all = [...LOWER, ...UPPER, ...DIGITS, ...MOVES, 'é', 'è', 'ê', 'ë', 'à', 'ç', 'î', 'ï', 'ô', 'ù', 'É', '.', ',', "'", '!', '?', '-'];
let fail = 0;
// 1. a clean hand always succeeds
for (const ch of all) { const r = play(ch, { noise: 0 }); if (!r.ok) { fail++; console.log('CLEAN FAIL', ch, r); } }
// 2. a wobbly child hand succeeds (20 tries each)
let wob = 0, wobFail = {};
for (const ch of all) for (let k = 0; k < 20; k++) { const r = play(ch, { noise: 0.16, wobble: 0.03 }); wob++; if (!r.ok) wobFail[ch] = (wobFail[ch] || 0) + 1; }
console.log('wobbly failures (of 20):', JSON.stringify(wobFail));
// 3. writing every stroke backwards must NOT pass (except shapes that read the same)
const backOk = [];
for (const ch of all) { const g = glyph(ch); if (g.strokes.every(s => s.dot)) continue; const r = play(ch, { noise: 0.03, reverse: true }); if (r.ok) backOk.push(ch); }
console.log('accepted backwards (should be empty):', backOk.join(' '));
// 4. memory mode: letter shifted sideways still passes; shifted far off the line does not
let freeFail = [], offLine = [];
for (const ch of [...LOWER, ...UPPER]) {
  if (!play(ch, { noise: 0.08, free: true, dx: 0.9, dy: 0.2, tol: 0.36 }).ok) freeFail.push(ch);
  if (play(ch, { noise: 0.02, free: true, dx: 0, dy: 1.0, tol: 0.36 }).ok) offLine.push(ch);
}
console.log('memory mode shifted fails (should be empty):', freeFail.join(' '), '| accepted one line too high (should be empty):', offLine.join(' '));
// 5. lefty bars
console.log('lefty t with bar right-to-left:', (() => { const g = glyph('t'); const tr = new Tracer(g, { lefty: true });
  for (const [si, s] of g.strokes.entries()) { let pts = s.pts; if (si === 1) pts = pts.slice().reverse(); tr.down(pts[0]); for (const p of pts) tr.move(p); tr.up(); } return tr.done; })());
console.log('righty t with bar right-to-left:', (() => { const g = glyph('t'); const tr = new Tracer(g, {});
  for (const [si, s] of g.strokes.entries()) { let pts = s.pts; if (si === 1) pts = pts.slice().reverse(); const d = tr.down(pts[0]); if (!d.ok) return 'refused:' + d.reason; for (const p of pts) tr.move(p); tr.up(); } return tr.done; })());
// 6. precision ordering: neat > wobbly
const neat = play('a', { noise: 0.03 }).prec, messy = play('a', { noise: 0.2 }).prec;
console.log('precision neat/messy', neat.toFixed(2), messy.toFixed(2));
console.log(fail ? 'FAILED' : 'clean pass OK', 'glyphs', all.length);
