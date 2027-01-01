// ink.js — keeps what the child really wrote, day by day, and lays a whole day out on a white page, in black.
// It all stays in this browser (IndexedDB). Nothing is ever sent anywhere.
const DB = 'dragoshi-ink', STORE = 'days';
const TAIL = 0.6; // how much of the line is still kept once the game has counted the stroke: a hand never stops right there

// ------------------------------------------------------------------ the stylus
/**
 * One contact of the stylus with the glass, from landing to lifting, in letter units along the line.
 * map(x, y) turns a point of the screen into a point of the line. It is read once, on landing: the line may
 * start to slide before the stylus has lifted, and that must not bend the stroke.
 */
export class Nib {
  constructor(e, map) {
    this.id = e.pointerId; this.at = performance.now();
    this.o = map(0, 0); this.k = (map(100, 0).x - this.o.x) / 100;
    this.pts = []; this.left = Infinity;
    this.put(e);
  }
  add(e) {
    if (e.pointerId !== this.id) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) this.put(ev);
  }
  put(e) {
    const p = { x: this.o.x + e.clientX * this.k, y: this.o.y - e.clientY * this.k }, q = this.pts[this.pts.length - 1];
    if (q) {
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 0.015) return;
      this.left -= d;
      if (this.left < 0) return;
    }
    this.pts.push(p);
  }
  /** The game has counted this stroke: only the end of the movement is still of interest. */
  counted() { this.left = Math.min(this.left, TAIL); }
}

/** The same drawing with far fewer points (Ramer, Douglas, Peucker), in hundredths of a letter unit: [x, y, x, y…]. */
export function pack(pts, eps = 0.012) {
  const n = pts.length, keep = new Uint8Array(n), todo = [[0, n - 1]];
  if (!n) return [];
  keep[0] = keep[n - 1] = 1;
  while (todo.length) {
    const [i, j] = todo.pop(), a = pts[i], b = pts[j], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    let far = eps, at = -1;
    for (let k = i + 1; k < j; k++) {
      const p = pts[k], d = len > 1e-6 ? Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / len : Math.hypot(p.x - a.x, p.y - a.y);
      if (d > far) { far = d; at = k; }
    }
    if (at > 0) { keep[at] = 1; todo.push([i, at], [at, j]); }
  }
  const out = [];
  for (let k = 0; k < n; k++) if (keep[k]) out.push(Math.round(pts[k].x * 100), Math.round(pts[k].y * 100));
  return out;
}

// ------------------------------------------------------------------ the store
const two = (n) => String(n).padStart(2, '0');
/** The day a moment belongs to, on this device's calendar: '2027-01-31'. */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

function open() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function run(mode, fn) {
  const db = await open();
  try {
    return await new Promise((res, rej) => {
      const tx = db.transaction(STORE, mode), rq = fn(tx.objectStore(STORE));
      tx.oncomplete = () => res(rq && rq.result); tx.onerror = tx.onabort = () => rej(tx.error);
    });
  } finally { db.close(); }
}
const allOf = (player) => IDBKeyRange.bound(player + '|', player + '|\uffff');
function upsert(lines, line) { const i = lines.findIndex((l) => l.t === line.t); if (i < 0) lines.push(line); else lines[i] = line; }

/**
 * One record per player and per day: { id: 'player|day', player, day, lines }.
 * line: { t: when it was started, kind, text, u: pixels per letter unit on the glass,
 *         letters: [{ c: the letter, h: help level, ms: time taken, s: [packed strokes] }] }
 */
export class InkBook {
  constructor() {
    this.line = null; this.timer = 0; this.last = 0;
    this.mem = new Map();          // this session's lines, in case the browser refuses to store them
    this.lost = false;             // true while storing does not work
    this.busy = Promise.resolve(); // saves go one after the other
  }

  /** Every line needs its own time: it is what tells two lines apart. */
  stamp() { this.last = Math.max(Date.now(), this.last + 1); return this.last; }

  /** A letter has just been written. line: any key that changes with every new line; strokes: the points of its nibs, still growing until the stylus lifts. */
  letter({ player, line, kind, text, u, c, h, ms, strokes }) {
    const key = player + '|' + line;
    if (!this.line || this.line.key !== key) { this.flush(); this.line = { key, player, day: dayKey(), t: this.stamp(), kind, text, u: Math.round(u), letters: [] }; }
    this.line.letters.push({ c, h, ms: Math.round(ms), strokes });
    clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 700); // by then the stylus has lifted
  }

  /** A whole page written freely, row by row: [{ u, strokes }]. */
  page(player, text, rows) {
    this.flush();
    for (const r of rows) this.save({ player, day: dayKey(), t: this.stamp(), kind: 'page', text, u: Math.round(r.u), letters: [{ c: '', h: '', ms: 0, strokes: r.strokes }] });
    return this.busy;
  }

  flush() {
    clearTimeout(this.timer); this.timer = 0;
    if (this.line) this.save(this.line);
    return this.busy;
  }

  save({ player, day, t, kind, text, u, letters }) {
    const line = { t, kind, text, u, letters: letters.map(({ c, h, ms, strokes }) => ({ c, h, ms, s: strokes.map((p) => pack(p)).filter((p) => p.length) })) };
    const id = player + '|' + day, blank = () => ({ id, player, day, lines: [] });
    if (!this.mem.has(id)) this.mem.set(id, blank());
    upsert(this.mem.get(id).lines, line);
    this.busy = this.busy.then(async () => {
      try {
        await run('readwrite', (s) => { const rq = s.get(id); rq.onsuccess = () => { const d = rq.result || blank(); upsert(d.lines, line); s.put(d); }; });
        this.lost = false;
      } catch (e) { this.lost = true; }
    });
  }

  /** The days on which this player wrote, newest first. */
  async days(player) {
    await this.flush();
    let keys = [];
    try { keys = await run('readonly', (s) => s.getAllKeys(allOf(player))); } catch (e) { /* storage blocked: this session only */ }
    for (const d of this.mem.values()) if (d.player === player) keys.push(d.id);
    return [...new Set(keys)].map((k) => k.slice(player.length + 1)).sort().reverse();
  }

  /** Everything written on one day, in order. */
  async day(player, day) {
    await this.flush();
    const id = player + '|' + day, out = [];
    try { const d = await run('readonly', (s) => s.get(id)); if (d) out.push(...d.lines); } catch (e) { /* storage blocked: this session only */ }
    for (const l of (this.mem.get(id) || { lines: [] }).lines) upsert(out, l);
    return out.sort((a, b) => a.t - b.t);
  }

  async erase(player) {
    this.line = null; clearTimeout(this.timer);
    for (const [id, d] of [...this.mem]) if (d.player === player) this.mem.delete(id);
    await this.busy;
    await run('readwrite', (s) => s.delete(allOf(player)));
  }
}

// ------------------------------------------------------------------ the white page
export const A4 = { w: 210, h: 297, side: 15, top: 27, foot: 13 }; // in millimetres
const GAP = 1.35, LEAD = 0.35;     // between two pieces of writing, and between two rows, in letter units
const BIG = 8.5, SMALL = 3.4;      // height of a small letter on the page, in millimetres

/**
 * Lay a day out like a page of handwriting, in the order it was written, as large as one page allows.
 * Every line keeps its own spacing and its own height above or below the writing line.
 * Returns { mm: height of a small letter, pages: [[{ b: { s, x0 }, x, y }]] }: x, y in millimetres, y on the writing line.
 */
export function arrange(lines) {
  const items = [];
  for (const l of lines) {
    const b = { s: l.letters.flatMap((c) => c.s), x0: 1e9, x1: -1e9, up: 2.1, low: -1.0 };
    for (const s of b.s) for (let i = 0; i < s.length; i += 2) {
      b.x0 = Math.min(b.x0, s[i] / 100); b.x1 = Math.max(b.x1, s[i] / 100);
      b.up = Math.max(b.up, s[i + 1] / 100); b.low = Math.min(b.low, s[i + 1] / 100);
    }
    if (b.x1 >= b.x0) items.push(b);
  }
  if (!items.length) return { mm: BIG, pages: [] };
  const wide = A4.w - 2 * A4.side, high = A4.h - A4.top - A4.foot, widest = Math.max(...items.map((b) => b.x1 - b.x0));
  const rowsAt = (mm) => {
    const rows = [];
    for (const b of items) {
      let r = rows[rows.length - 1];
      const w = b.x1 - b.x0;
      if (!r || (r.w + GAP + w) * mm > wide + 1e-6) rows.push(r = { w: -GAP, up: 0, low: 0, items: [] });
      r.items.push({ b, x: r.w + GAP }); r.w += GAP + w; r.up = Math.max(r.up, b.up); r.low = Math.min(r.low, b.low);
    }
    return rows;
  };
  const pagesAt = (mm) => {
    const pages = [[]]; let y = 0;
    for (const r of rowsAt(mm)) {
      if (y && (y + r.up - r.low) * mm > high + 1e-6) { pages.push([]); y = 0; }
      for (const { b, x } of r.items) pages[pages.length - 1].push({ b, x: A4.side + x * mm, y: A4.top + (y + r.up) * mm });
      y += r.up - r.low + LEAD;
    }
    return pages;
  };
  // as few pages as the smallest size needs (one, on an ordinary day), then the largest size that keeps to them
  const most = Math.min(BIG, wide / Math.max(widest, 1e-6)), least = Math.min(SMALL, most), few = pagesAt(least).length;
  let mm = most, pages = pagesAt(mm);
  while (pages.length > few) { mm = Math.max(least, mm - 0.1); pages = pagesAt(mm); }
  return { mm, pages };
}

/** Draw one page: black on white. px: its width in pixels. */
export function drawPage(cv, page, mm, { px = 1654, title = '' } = {}) {
  const k = px / A4.w, g = cv.getContext('2d');
  cv.width = px; cv.height = Math.round(A4.h * k);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height);
  g.fillStyle = g.strokeStyle = '#000000'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(0.9, 0.12 * mm * k);
  if (title) { g.font = `${3.7 * k}px Andika, sans-serif`; g.textBaseline = 'alphabetic'; g.fillText(title, A4.side * k, 15 * k); }
  for (const { b, x, y } of page) {
    const X = (v) => (x + (v / 100 - b.x0) * mm) * k, Y = (v) => (y - (v / 100) * mm) * k;
    for (const s of b.s) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]); }
      g.beginPath();
      if (Math.max(x1 - x0, y1 - y0) < 14) { g.arc(X((x0 + x1) / 2), Y((y0 + y1) / 2), g.lineWidth * 0.75, 0, 7); g.fill(); continue; } // a dot
      for (let i = 0; i < s.length; i += 2) g.lineTo(X(s[i]), Y(s[i + 1])); // no smoothing: the corners stay the child's own
      g.stroke();
    }
  }
  return cv;
}
