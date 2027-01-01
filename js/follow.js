// follow.js — letter by letter, for the parents: the first one next to the latest, and which ones still need help.
/** From the book: { a: { first, last, n, days: [one a day] } }. Each sample: { s, d, h }. */
export function samples(days) {
  const out = {};
  for (const { d, lines } of days) for (const l of lines) for (const x of l.letters) {
    if (!x.c || !/[\p{L}\d]/u.test(x.c) || !x.s.length) continue; const o = out[x.c] ||= { n: 0, days: [] }, q = { s: x.s, d, h: x.h }; o.n++; if (!o.first) o.first = q; o.last = q;
    if (o.days.length && o.days[o.days.length - 1].d === d) o.days[o.days.length - 1] = q; else o.days.push(q);
  }
  return out;
}
/** help: still on the road after several tries · soon: the road is fading · memo: without the road · known: from memory on three days · new */
export function stateOf(g, known) { if (known) return 'known'; if (!g || g.n < 4) return g && g.h === 2 ? 'memo' : 'new'; return ['help', 'soon', 'memo'][Math.min(2, g.h)]; }
export const ORDER = ['help', 'soon', 'new', 'memo', 'known'];
/** One letter between its two lines. */
export function drawLetter(cv, q, px = 200) {
  const g = cv.getContext('2d'); cv.width = cv.height = px; g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); let x0 = 1e9, x1 = -1e9; for (const s of q.s) for (let i = 0; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); }
  const k = Math.min(px / 3.9, px * .8 / Math.max(.1, (x1 - x0) / 100)), Y = (v) => px * .62 - v / 100 * k, X = (v) => px / 2 + (v - (x0 + x1) / 2) / 100 * k;
  g.lineWidth = px / 130; g.strokeStyle = '#cfe0f2'; g.beginPath(); g.moveTo(0, Y(100)); g.lineTo(px, Y(100)); g.stroke(); g.strokeStyle = '#7fa6d6'; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(px, Y(0)); g.stroke();
  g.strokeStyle = g.fillStyle = '#1f2b56'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = k * .13;
  for (const s of q.s) { let w = 0; for (let i = 2; i < s.length; i += 2) w = Math.max(w, Math.abs(s[i] - s[0]), Math.abs(s[i + 1] - s[1])); g.beginPath(); if (w < 14) { g.arc(X(s[0]), Y(s[1]), k * .09, 0, 7); g.fill(); continue; } for (let i = 0; i < s.length; i += 2) g.lineTo(X(s[i]), Y(s[i + 1])); g.stroke(); }
  return cv;
}
