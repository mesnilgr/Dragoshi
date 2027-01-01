// The white page of the day: the strokes keep their shape, and a day fits on the page without overlaps.
import { Nib, pack, arrange, dayKey, A4 } from '../js/ink.js';
import { layout } from '../js/letters.js';
import { lookAt, midHeight, HAND } from '../js/desk.js';
let bad = 0;
const ok = (name, cond, info = '') => { if (!cond) { bad++; console.log('BAD', name, info); } };

// a stroke keeps its shape once packed, corners included
const v = []; for (let i = 0; i <= 200; i++) { const u = i / 200; v.push({ x: u, y: Math.abs(u - 0.5) * 2 + Math.sin(u * 40) * 0.004 }); }
const p = pack(v), pts = []; for (let i = 0; i < p.length; i += 2) pts.push({ x: p[i] / 100, y: p[i + 1] / 100 });
const toLine = (q) => { let m = 9; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy)); } return m; };
ok('packed shape', Math.max(...v.map(toLine)) < 0.025, Math.max(...v.map(toLine)));
ok('fewer points', pts.length < 12, pts.length);
ok('corner kept', pts.some((q) => Math.abs(q.x - 0.5) < 0.02 && q.y < 0.02));
ok('dot', pack([{ x: 0.1, y: 1.6 }]).join() === '10,160');

// the nib: the map is read on landing, and only a short tail follows a counted stroke
globalThis.performance ||= { now: () => 0 };
let slide = 0; const map = (x, y) => ({ x: (x + slide) / 50, y: (300 - y) / 50 });
const n = new Nib({ pointerId: 1, clientX: 100, clientY: 100 }, map);
slide = 400; n.add({ pointerId: 1, clientX: 100, clientY: 200 });
ok('a sliding line does not bend the stroke', Math.abs(n.pts[1].x - 2) < 1e-9 && Math.abs(n.pts[1].y - 2) < 1e-9, JSON.stringify(n.pts));
n.counted(); for (let y = 205; y < 400; y += 5) n.add({ pointerId: 1, clientX: 100, clientY: y });
ok('short tail', n.pts[n.pts.length - 1].y > 1.3 && n.pts[n.pts.length - 1].y < 1.55, n.pts[n.pts.length - 1].y);
n.add({ pointerId: 2, clientX: 0, clientY: 0 }); ok('other pointers are ignored', n.pts.every((q) => q.x === 2));

// pages: everything is there, inside the margins, in order, without overlaps
const lineOf = (text, t) => ({ t, letters: layout(text).slots.map((s) => ({ c: s.ch, s: s.glyph.strokes.map((k) => pack(k.pts.map((q) => ({ x: s.x + q.x, y: q.y })))) })) });
const texts = ['lll', 'Mon tir est rapide.', 'aaa', 'j', 'Le ballon part vite.', 'passe', 'g', 'Éé', '.'];
for (const many of [0, 1, 3, 9, 40, 90, 260, 900]) {
  const lines = Array.from({ length: many }, (_, i) => lineOf(texts[i % texts.length], i)), { mm, pages } = arrange(lines);
  const all = pages.flat();
  ok('all lines placed', all.length === many, many + ' ' + all.length);
  if (!many) { ok('empty day: no page', pages.length === 0); continue; }
  if (many <= 90) ok('one page', pages.length === 1, many + ' ' + pages.length);
  ok('readable', mm >= 3.4 && mm <= 8.5, mm);
  for (const page of pages) {
    const boxes = page.map(({ b, x, y }) => ({ x0: x, x1: x + (b.x1 - b.x0) * mm, y0: y - b.up * mm, y1: y - b.low * mm, y }));
    for (const q of boxes) ok('inside', q.x0 >= A4.side - 0.01 && q.x1 <= A4.w - A4.side + 0.01 && q.y0 >= A4.top - 0.01 && q.y1 <= A4.h - A4.foot + 0.01, JSON.stringify(q));
    for (let i = 1; i < boxes.length; i++) { const a = boxes[i - 1], c = boxes[i]; ok('reading order, no overlap', c.y > a.y + 1 ? c.y0 >= a.y1 - 0.01 : c.y === a.y && c.x0 > a.x1, JSON.stringify([a, c])); }
  }
  console.log(many, 'lines ->', pages.length, 'page(s), small letters', mm.toFixed(1), 'mm');
}
ok('day key', dayKey(new Date(2027, 0, 1, 23, 59)) === '2027-01-01');

// where the writing sits: short lines stay still, long ones keep the letter in the middle; never off the writing area
ok('short line', lookAt({ first: -1, last: 1, now: -1, mid: 0 }, 94, 1024) === 0);
ok('long line', lookAt({ first: -8, last: 8, now: -8, mid: 0 }, 94, 1024) === -8);
for (const W of [768, 820, 1024, 1180, 1366]) for (let w = 0; w < 30; w += 0.5) { const q = { first: -w / 2, last: w / 2, now: -w / 2, mid: 0 }, c = lookAt(q, 94, W), at = W / 2 + (q.now - c) * 94; ok('room for the hand', at >= Math.min(HAND, W / 2) - 1e-6, [W, w, at].join()); }
ok('half-way down', midHeight({ y: 150, h: 560 }, 768, 94, 2.75, -1.55) === 384);
ok('under the coach', Math.abs(midHeight({ y: 150, h: 560 }, 768, 130, 2.75, -1.55) - (150 + 2.25 * 130)) < 1e-9);
console.log(bad ? 'FAILED' : 'INK OK');
