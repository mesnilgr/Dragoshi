// tracer.js — follows a finger along a letter, stroke by stroke, without ever saying "wrong".
// The finger must start near the start point and travel in the taught direction;
// otherwise nothing advances and the game simply shows where to go.
import { STEP } from './letters.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export class Tracer {
  /**
   * @param g     glyph from letters.js
   * @param opt   tol: corridor half-width; startTol: how close to the start point;
   *              free: memory mode, the letter may sit anywhere along the line;
   *              lefty: horizontal bars may be pulled right to left
   */
  constructor(g, opt = {}) {
    this.g = g;
    this.tol = opt.tol ?? 0.42;
    this.startTol = opt.startTol ?? 0.55;
    this.free = !!opt.free;
    this.lefty = !!opt.lefty;
    this.look = opt.look ?? 0.45; // how far ahead the finger may jump along the path
    this.freeX = opt.freeX ?? 1.6; // memory mode: how far sideways the letter may be placed
    this.reset();
  }

  reset() {
    this.si = 0;          // current stroke
    this.k = 0;           // progress index inside the stroke
    this.off = { x: 0, y: 0 };
    this.offSet = false;
    this.active = false;  // finger down and attached to the stroke
    this.rev = false;     // current bar pulled right-to-left
    this.dotMove = 0;
    this.last = null;
    this.stats = { dev: 0, n: 0, stray: 0, moves: 0, lifts: 0, t0: 0, t1: 0, skipped: 0 };
  }

  get done() { return this.si >= this.g.strokes.length; }
  get stroke() { return this.g.strokes[this.si]; }

  /** Point number i of the current stroke, in pad coordinates (offset and bar direction applied). */
  pt(i, s = this.stroke) {
    const n = s.pts.length;
    const p = s.pts[this.rev ? n - 1 - i : i];
    return { x: p.x + this.off.x, y: p.y + this.off.y };
  }

  /** Where the ball is now, and where it is heading (lead = letter units ahead). */
  cursor(lead = 0) {
    if (this.done) return null;
    const s = this.stroke;
    if (s.dot) return this.pt(0);
    let i = this.k;
    if (lead > 0) {
      const target = this.along(this.k) + lead;
      while (i < s.pts.length - 1 && this.along(i) < target) i++;
    }
    return this.pt(i);
  }

  along(i, s = this.stroke) {
    if (s.dot) return 0;
    return this.rev ? s.len - s.cum[s.pts.length - 1 - i] : s.cum[i];
  }

  /** Fraction of the current stroke already traced. */
  get frac() {
    if (this.done) return 1;
    const s = this.stroke;
    return s.dot ? 0 : this.along(this.k) / (s.len || 1);
  }

  /** How far p is from where the stroke to come may start. */
  toStart(p) {
    const s = this.stroke; if (!s) return Infinity;
    const d = dist(p, this.pt(this.k));
    return this.k === 0 && s.bar && this.lefty ? Math.min(d, dist(p, this.pt(s.pts.length - 1))) : d;
  }

  down(p, now = 0) {
    if (this.done) return { ok: false, reason: 'done' };
    const s = this.stroke;
    if (!this.stats.t0) this.stats.t0 = now;
    this.last = p;
    // memory mode: the first touch decides where the letter sits on the line
    if (this.free && !this.offSet && this.si === 0 && this.k === 0) {
      const a = s.pts[0];
      const ox = clamp(p.x - a.x, -this.freeX, this.freeX), oy = clamp(p.y - a.y, -0.32, 0.32);
      const leftover = Math.hypot(p.x - a.x - ox, p.y - a.y - oy);
      if (leftover <= this.startTol * 0.6) { this.off = { x: ox, y: oy }; this.offSet = true; }
    }
    if (s.dot) {
      if (dist(p, this.pt(0)) <= Math.max(0.5, this.startTol)) { this.active = true; this.dotMove = 0; return { ok: true }; }
      return { ok: false, reason: 'far' };
    }
    if (this.k === 0 && s.bar && this.lefty) {
      const a = { x: s.pts[0].x + this.off.x, y: s.pts[0].y + this.off.y };
      const e = s.pts[s.pts.length - 1];
      const b = { x: e.x + this.off.x, y: e.y + this.off.y };
      this.rev = dist(p, b) < dist(p, a);
    }
    const here = this.pt(this.k);
    if (dist(p, here) <= this.startTol) { this.active = true; return { ok: true }; }
    // a stroke left unfinished may also be started again from its beginning
    if (this.k > 0 && dist(p, this.pt(0)) <= this.startTol) { this.k = 0; this.active = true; return { ok: true, restarted: true }; }
    const end = this.pt(s.pts.length - 1);
    const nearEnd = this.free && !this.offSet
      ? Math.abs(p.y - end.y) <= this.startTol && Math.abs(p.x - end.x) <= this.freeX
      : dist(p, end) <= this.startTol;
    if (this.k === 0 && nearEnd && s.len > 0.6 && dist(end, here) > 0.5) return { ok: false, reason: 'wrong-end' };
    return { ok: false, reason: 'far' };
  }

  move(p, now = 0) {
    if (!this.active || this.done) return { advanced: false };
    const s = this.stroke;
    if (s.dot) { if (this.last) this.dotMove += dist(p, this.last); this.last = p; return { advanced: false }; }
    this.last = p;
    this.stats.moves++;
    const n = s.pts.length;
    const win = Math.ceil(this.look / STEP);
    let best = Infinity, bj = this.k;
    for (let j = this.k; j < n && j <= this.k + win; j++) {
      const d = dist(p, this.pt(j));
      if (d < best - 1e-4) { best = d; bj = j; }
    }
    if (best > this.tol) { this.stats.stray++; return { advanced: false, stray: true }; }
    if (bj - this.k > 6) this.stats.skipped += (bj - this.k - 6) * STEP;
    const advanced = bj > this.k;
    this.k = bj;
    this.stats.dev += best; this.stats.n++;
    const slack = Math.max(0.08, Math.min(0.14, s.len * 0.16));
    if (this.along(this.k) >= s.len - slack) return this.finishStroke(now);
    return { advanced };
  }

  up(now = 0) {
    if (!this.active || this.done) { this.active = false; return { advanced: false }; }
    const s = this.stroke;
    this.active = false;
    if (s.dot) {
      if (this.dotMove < 0.6) return this.finishStroke(now);
      return { advanced: false, reason: 'scribble' };
    }
    // lifting a little early still counts: children rarely stop exactly on the last millimetre
    if (this.frac >= 0.9 || s.len - this.along(this.k) <= 0.22) return this.finishStroke(now);
    this.stats.lifts++;
    return { advanced: false, lifted: true, frac: this.frac };
  }

  finishStroke(now) {
    this.si++; this.k = 0; this.active = false; this.rev = false;
    this.stats.t1 = now;
    return { advanced: true, strokeDone: true, letterDone: this.done };
  }

  /** 0..1, how close to the model the whole letter was. Only ever used to make a goal more spectacular. */
  precision() {
    const st = this.stats;
    const mean = st.n ? st.dev / st.n : this.tol;
    const strayRatio = st.moves ? st.stray / st.moves : 0;
    const skip = this.g.len ? st.skipped / this.g.len : 0;
    return clamp(1 - (mean / this.tol) * 0.85 - st.lifts * 0.12 - strayRatio * 0.35 - skip * 0.6, 0, 1);
  }

  /** letter units per second, counted from first touch to last stroke */
  speed() {
    const dt = (this.stats.t1 - this.stats.t0) / 1000;
    return dt > 0.15 ? this.g.len / dt : 0;
  }
}
