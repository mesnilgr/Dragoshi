// pad.js — the writing line: cream paper laid over the island, always in the middle of the glass.
// It shows the model, follows the stylus with a Tracer, paints the child's own line, and answers a try
// that does not work with a little more help, never with "wrong". (Adapted from Crayon d'Or.)
import { layout, LETTER_GAP } from './letters.js';
import { Tracer } from './tracer.js';
import { pen } from './pen.js';
import { Nib } from './ink.js';
import { roomy, lookAt, midHeight } from './desk.js';

const TAU = Math.PI * 2, TOL = { guide: .44, fade: .4, memo: .37 }, TOP = 2.3, LOW = -1.3, INK = '#1f2b56', GLOW = .75, FLY = .85;

export class Pad {
  constructor(canvas, sound) {
    this.cv = canvas; this.g = canvas.getContext('2d'); this.snd = sound; this.rect = { x: 0, y: 0, w: 300, h: 300 };
    this.slots = []; this.cur = 0; this.active = false; this.alpha = 0; this.want = 0; this.parts = []; this.scratch = []; this.demo = null; this.t = 0;
    this.maxPx = 120; this.minPx = 44; this.lefty = false; this.on = {}; this.pointer = null; this.picking = false; this.nib = null; this.lineNo = 0;
    this.px = 80; this.cx = 0; this.goal = 0; this.sliding = false; this.flame = { x: 0, y: 1 };
    canvas.addEventListener('pointerdown', (e) => this.down(e)); canvas.addEventListener('pointermove', (e) => this.move(e));
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(n, (e) => this.up(e));
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  resize(w, h, dpr) { this.W = w; this.H = h; this.dpr = Math.min(dpr, 2.5); this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); if (this.active) this.frame(true); }

  /** text: what to write; slots get their help from help(ch): { mode, demo }. ghost: [from, to] characters to write, the others are already printed. */
  begin(text, help, { ghost = null } = {}) {
    const lay = layout(text), chars = [...text].filter((c) => c !== ' ');
    this.x0 = -lay.width / 2; this.width = lay.width; this.gaps = lay.gaps.map((x) => x + this.x0); this.text = text; this.lineNo++; this.ghost = ghost;
    this.slots = lay.slots.map((s, i) => { const h = help(s.ch); return { ch: s.ch, x: this.x0 + s.x, w: s.w, glyph: s.glyph, i, mode: h.mode, help: h.mode, show: h.demo, misses: 0, tries: 0, ink: [], done: false, clean: true, tracer: null, star: false }; });
    this.chars = chars; this.cur = 0; this.active = true; this.picking = false; this.want = 1; this.scratch = []; this.parts = []; this.demo = null; this.arm(); this.frame(true);
  }
  end() { if (this.magic) { this.magic = null; this.alpha = 0; } this.active = false; this.want = 0; this.pointer = null; this.demo = null; this.picking = false; }
  get slot() { return this.slots[this.cur]; }
  arm() {
    const s = this.slot; if (!s) return;
    s.tracer = new Tracer(s.glyph, { tol: TOL[s.help], startTol: s.help === 'memo' ? .6 : .62, free: s.help === 'memo', freeX: .4, lefty: this.lefty });
    s.ink = []; this.on.arm && this.on.arm(s); if (s.show) { s.show = false; this.playDemo(); }
  }

  // ---------------------------------------------------------------- where the line sits
  frame(snap = false, all = false) {
    const s = this.slot || this.slots[this.slots.length - 1]; if (!s) return; const r = this.rect, mid = (q) => q.x + q.w / 2, lineW = this.width + 1.7;
    const max = pen.on ? Math.max(this.minPx, this.maxPx * .76) : this.maxPx, fit = this.W / lineW; let px = Math.min(r.h / (TOP - LOW), max, this.W / 2.9), cx = 0;
    if (!roomy(this.W, this.H)) px = Math.min(px, this.H * (this.W > this.H ? .15 : .12));
    else px = Math.max(64, Math.min(px, (this.H / 2 - r.y - .17 * this.H) / (TOP - .5))); // room for the dragon above the paper
    if (roomy(this.W, this.H) && !all) cx = lookAt({ first: mid(this.slots[0]), last: mid(this.slots[this.slots.length - 1]), now: mid(s), mid: 0 }, px, this.W);
    else if (lineW * px > this.W) { if (all || fit >= Math.max(this.minPx, px * .6)) px = fit; else { px = Math.max(this.minPx, Math.min(px, this.W / 3.3)); const half = this.W / px / 2, lo = this.x0 - 1.1 + half, hi = this.x0 + this.width + 1.1 - half; cx = lo > hi ? 0 : Math.max(lo, Math.min(hi, mid(s) + .2)); } }
    this.px = px; this.midY = midHeight(r, this.H, px, TOP, LOW); this.goal = cx; if (snap) this.cx = cx;
  }
  /** Top edge of the paper, on the screen. */
  get top() { return this.midY - (TOP - .5) * this.px; }
  get bottom() { return this.midY + (.5 - LOW) * this.px; }
  at(x, y, cx = this.cx) { const r = this.cv.getBoundingClientRect(); return { x: (x - r.left - this.W / 2) / this.px + cx, y: (this.midY - (y - r.top)) / this.px + .5 }; }

  // ---------------------------------------------------------------- the stylus
  down(e) {
    pen.see(e); if (!this.active || pen.palm(e)) return;
    if (this.pointer !== null) { // a palm touched just before the stylus: the stylus takes over
      if (e.pointerType !== 'pen' || this.ptype === 'pen') return;
      const s0 = this.slot; if (s0 && this.sess && s0.tracer.si === this.sess.si0) { s0.tracer.k = this.sess.k0; s0.tracer.active = false; if (this.sess.ok) s0.ink.pop(); }
      this.scratch = this.scratch.filter((x) => !x.held); this.pointer = null;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); this.on.touch && this.on.touch();
    if (this.picking) { this.pick(this.at(e.clientX, e.clientY)); return; }
    const s = this.slot; if (!s || s.done) return; if (this.demo) this.stopDemo();
    if (Math.abs(this.cx - this.goal) > .01) { // the line is still sliding: it stops under the stylus, wherever suits the letter best
      const d = (cx) => { const q = this.at(e.clientX, e.clientY, cx); return s.tracer.toStart({ x: q.x - s.x, y: q.y }); }; if (d(this.goal) < d(this.cx)) this.cx = this.goal; }
    const p = this.at(e.clientX, e.clientY); this.pointer = e.pointerId; this.ptype = e.pointerType; const cx = this.cx; this.nib = new Nib(e, (x, y) => this.at(x, y, cx));
    try { this.cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    const tr = s.tracer, res = tr.down({ x: p.x - s.x, y: p.y }, performance.now());
    this.sess = { k0: tr.k, si0: tr.si, len: 0, last: p, ok: res.ok, reason: res.reason };
    if (res.restarted) s.ink = s.ink.filter((k) => k.si !== tr.si);
    if (res.ok) s.ink.push({ pts: [p], dot: tr.stroke.dot, si: tr.si, raw: this.nib.pts, at: this.nib.at }); else if (s.help === 'memo') this.scratch.push({ pts: [p], life: 1, held: true });
  }
  move(e) {
    if (this.nib) this.nib.add(e); if (!this.active || e.pointerId !== this.pointer) return; const s = this.slot; if (!s || !this.sess) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) {
      const p = this.at(ev.clientX, ev.clientY), tr = s.tracer, q = this.sess; q.len += Math.hypot(p.x - q.last.x, p.y - q.last.y); q.last = p;
      if (!q.ok) { const sc = this.scratch[this.scratch.length - 1]; if (sc && sc.held) sc.pts.push(p); continue; }
      const si = tr.si, res = tr.move({ x: p.x - s.x, y: p.y }, performance.now()), ink = s.ink[s.ink.length - 1]; if (!res.stray && ink) ink.pts.push(p);
      if (res.strokeDone) { this.strokeDone(si, res.letterDone); if (res.letterDone) return; q.ok = false; }
    }
  }
  up(e) {
    if (this.nib && e.pointerId === this.nib.id) this.nib = null; if (e.pointerId !== this.pointer) return; this.pointer = null;
    try { this.cv.releasePointerCapture(e.pointerId); } catch (err) { /* fine */ } this.lifted();
  }
  /** The stylus has left the glass: does the letter go on, or does it need more help? */
  lifted() {
    const s = this.slot; if (!this.active || !s || s.done) return; for (const sc of this.scratch) sc.held = false;
    const tr = s.tracer, q = this.sess, si = tr.si; if (!q) return; const res = q.ok ? tr.up(performance.now()) : {};
    if (res.strokeDone) { this.strokeDone(si, res.letterDone); return; } if (tr.si > q.si0 || tr.k > q.k0 + 3) return;
    if (q.ok) { const ink = s.ink[s.ink.length - 1]; if (ink && ink.pts.length < 4 && !ink.dot) s.ink.pop(); } if (q.len < .2 && q.ok) return;
    s.tries++; this.snd.nudge();
    if (s.help === 'memo') { s.misses++; s.clean = false; if (s.misses >= 3) { s.help = 'guide'; this.rearm(); this.playDemo(); } else if (s.misses === 2) { s.help = 'fade'; this.rearm(); } this.on.hint && this.on.hint(s.misses > 1 ? 'model' : 'start', s); }
    else { this.on.hint && this.on.hint(q.reason === 'wrong-end' ? 'end' : 'start', s); if (s.tries % 3 === 0) { s.help = 'guide'; this.playDemo(); } }
  }
  rearm() { const s = this.slot, o = s.tracer; s.tracer = new Tracer(s.glyph, { tol: TOL[s.help], startTol: .62, lefty: this.lefty }); if (o.si > 0 || o.k > 0) Object.assign(s.tracer, { si: o.si, k: o.k, off: o.off, offSet: true }); else s.ink = []; s.tracer.stats = o.stats; }
  /** More help, asked for by the child: it costs nothing. */
  help() { const s = this.slot; if (!this.active || !s || s.done || this.picking) return; if (s.help !== 'guide') { s.help = 'guide'; s.clean = false; this.rearm(); } this.playDemo(); }

  strokeDone(si, last) { const s = this.slot; if (this.nib) this.nib.counted(); const k = s.ink[s.ink.length - 1]; if (k && k.pts.length) this.burst(k.pts[k.pts.length - 1], 5, '#ff8a3d'); this.snd.step(si); this.snd.buzz(8); if (last) this.letterDone(); }
  letterDone() {
    const s = this.slot, tr = s.tracer; s.done = true; s.precision = tr.precision(); s.speed = tr.speed(); s.star = s.precision >= .8 && s.clean;
    this.on.ink && this.on.ink({ line: 'm' + this.lineNo, text: this.text, u: this.px, c: s.ch, h: s.help, ms: performance.now() - (s.ink[0] ? s.ink[0].at : 0), strokes: s.ink.map((k) => k.raw) });
    s.baked = s.ink.map((k) => ({ dot: k.dot, pts: k.pts.length > 2 ? smooth(k.pts) : k.pts })); s.ink = []; this.sess = null;
    this.burst({ x: s.x + s.w / 2, y: (s.glyph.top + Math.max(0, s.glyph.bottom)) / 2 }, 14, s.star ? '#ffb81f' : '#ff8a3d'); this.snd.letter(); this.snd.buzz(18); this.on.letter && this.on.letter(this.cur, s);
    if (this.cur + 1 < this.slots.length) { this.cur++; this.frame(); this.arm(); } else { this.cur = this.slots.length; this.on.done && this.on.done(this.slots); }
  }
  askPick() { this.picking = true; this.frame(false, true); }
  pick(p) { let b = null, bd = 1e9; for (const s of this.slots) { const d = Math.abs(p.x - s.x - s.w / 2); if (d < bd) { bd = d; b = s; } } if (!b || bd > 1.4) return; this.picking = false; b.best = true; this.burst({ x: b.x + b.w / 2, y: 1 }, 20, '#ffb81f'); this.snd.star(); this.on.pick && this.on.pick(b); }

  // ---------------------------------------------------------------- the flame shows the way
  playDemo() { const s = this.slot; if (!s || s.done) return; this.demo = { si: s.tracer.si, d: 0, trail: [], wait: .35, end: 0 }; }
  stopDemo() { this.demo = null; }
  stepDemo(dt) {
    const m = this.demo, s = this.slot; if (!s || s.done) { this.demo = null; return; } if (m.wait > 0) { m.wait -= dt; if (m.d === 0 && m.si < s.glyph.strokes.length) { const k = s.glyph.strokes[m.si].pts[0]; this.fly(s, k, dt, 9); } return; }
    const K = s.glyph.strokes; if (m.si >= K.length) { m.end += dt; if (m.end > .5) this.stopDemo(); return; }
    const k = K[m.si], off = s.tracer.off; if (k.dot) { const p = { x: s.x + k.pts[0].x + off.x, y: k.pts[0].y + off.y }; this.flame = { ...p }; m.trail.push({ pts: [p], dot: true }); m.si++; m.d = 0; m.wait = .35; return; }
    if (m.d === 0) m.trail.push({ pts: [] }); m.d = Math.min(k.len, m.d + dt * Math.max(1.6, k.len / 2)); let i = 0; while (i < k.pts.length - 1 && k.cum[i] < m.d) i++;
    const p = { x: s.x + k.pts[i].x + off.x, y: k.pts[i].y + off.y }; m.trail[m.trail.length - 1].pts.push(p); this.flame = { ...p }; if (m.d >= k.len) { m.si++; m.d = 0; m.wait = .3; }
  }
  fly(s, c, dt, v = 22) { const k = 1 - Math.exp(-v * dt), o = s.tracer.off; this.flame.x += (s.x + c.x - this.flame.x) * k; this.flame.y += (c.y - this.flame.y) * k; void o; }
  burst(p, n, color) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1.2 + Math.random() * 2.6; this.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .4, color, r: .05 + Math.random() * .06 }); } }

  update(dt) {
    this.t += dt; this.alpha += (this.want - this.alpha) * (1 - Math.exp(-10 * dt)); if (this.demo) this.stepDemo(dt);
    if (this.pointer === null) { const d = this.goal - this.cx; this.cx += d * (1 - Math.exp(-9 * dt)); if (Math.abs(this.goal - this.cx) < .01) this.cx = this.goal; }
    const s = this.slot; if (this.active && s && !s.done && !this.demo && s.help !== 'memo') { const c = s.tracer.cursor(this.pointer !== null ? .5 : 0); if (c) this.fly(s, c, dt); }
    for (const p of this.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy *= .92; } this.parts = this.parts.filter((p) => p.life > 0);
    if (this.magic) this.stepMagic(dt);
    for (const c of this.scratch) if (!c.held) c.life -= dt * 1.8; this.scratch = this.scratch.filter((c) => c.life > 0);
  }

  // ---------------------------------------------------------------- the written word comes alive
  /** The child's own strokes light up, leave the paper and fly to target(), a place on the screen [x, y]. Done when the last letter is there. */
  cast(target) {
    const u = this.px, L = this.slots.filter((s) => s.baked).map((s) => { const x = s.x + s.w / 2, y = (s.glyph.top + s.glyph.bottom) / 2; return { x: this.W / 2 + (x - this.cx) * u, y: this.midY - (y - .5) * u, ink: s.baked.map((k) => k.pts.map((p) => [(p.x - x) * u, -(p.y - y) * u])) }; });
    this.active = false; this.demo = null; const gap = Math.min(.1, .8 / Math.max(1, L.length));
    return new Promise((res) => { this.magic = { t: 0, L, gap, target, res, u, sparks: [], hit: 0, end: GLOW + gap * (L.length - 1) + FLY }; });
  }
  stepMagic(dt) {
    const m = this.magic; m.t += dt; const T = m.target(); m.at = T;
    m.L.forEach((l, i) => {
      const k = l.k = Math.max(0, Math.min(1, (m.t - GLOW - i * m.gap) / FLY)), e = k * k * (3 - 2 * k), side = i % 2 ? 1 : -1, cx = (l.x + T[0]) / 2 + side * this.W * .09, cy = Math.min(l.y, T[1]) - this.H * .06, a = 1 - e;
      l.X = a * a * l.x + 2 * a * e * cx + e * e * T[0]; l.Y = a * a * l.y + 2 * a * e * cy + e * e * T[1]; l.s = 1 - .84 * e; l.r = side * .5 * Math.sin(e * Math.PI);
      if (k > 0 && !l.gone) { l.gone = true; this.snd.tone(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i % 10] / 12), 0, .3, { type: 'triangle', vol: .12 }); }
      if (k > 0 && k < 1) for (let n = 0; n < 2; n++) m.sparks.push({ x: l.X + (Math.random() - .5) * m.u * .5 * l.s, y: l.Y + (Math.random() - .5) * m.u * .5 * l.s, vx: (Math.random() - .5) * 50, vy: Math.random() * 60, life: .35 + Math.random() * .45, r: 2 + Math.random() * 5, c: Math.random() < .5 ? '#ffd45e' : '#fff6d8' });
    });
    for (const s of m.sparks) { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; } m.sparks = m.sparks.filter((s) => s.life > 0);
    if (m.t >= m.end && m.res) { const r = m.res; m.res = null; r(); }
  }
  drawMagic(g) {
    const m = this.magic, u = m.u, W = .17 * u; g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round';
    m.L.forEach((l, i) => {
      if (l.k >= 1) return; const hot = Math.max(0, Math.min(1, m.t / (GLOW * .55) - i / m.L.length * .8)), pulse = 1 + .12 * Math.sin(m.t * 14 + i); // the light runs from the first letter to the last
      g.save(); g.translate(l.X ?? l.x, l.Y ?? l.y); g.rotate(l.r || 0); g.scale(l.s || 1, l.s || 1);
      const path = (w, c) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; for (const k of l.ink) { g.beginPath(); if (k.length < 2) { g.arc(k[0][0], k[0][1], w * .7, 0, TAU); g.fill(); } else { g.moveTo(...k[0]); for (let j = 1; j < k.length; j++) g.lineTo(...k[j]); g.stroke(); } } };
      if (hot) { path(W * 3.4 * pulse, `rgba(255,150,40,${.16 * hot})`); path(W * 2.2 * pulse, `rgba(255,170,50,${.34 * hot})`); } path(W * (1 + .25 * hot), hot < .5 ? INK : '#ff9d2e'); if (hot >= .5) path(W * .6, '#fff3c4'); g.restore();
    });
    for (const s of m.sparks) { g.globalAlpha = Math.min(1, s.life * 3); g.fillStyle = s.c; star(g, s.x, s.y, s.r); } g.globalAlpha = 1;
  }

  draw() {
    const g = this.g, d = this.dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); if (this.alpha < .01 || !this.slots.length) return;
    g.setTransform(d, 0, 0, d, 0, 0); if (this.magic) g.save(); g.globalAlpha = this.magic ? Math.max(0, Math.min(this.alpha, 1 - (this.magic.t - GLOW * .6) / .45)) : this.alpha; g.lineCap = g.lineJoin = 'round'; const u = this.px, X = (x) => this.W / 2 + (x - this.cx) * u, Y = (y) => this.midY - (y - .5) * u, L = this.x0 - 1, R = this.x0 + this.width + 1;
    const stroke = (pts, from = 0, to = pts.length - 1, fx = X, fy = Y) => { g.beginPath(); g.moveTo(fx(pts[from].x), fy(pts[from].y)); for (let i = from + 1; i <= to; i++) g.lineTo(fx(pts[i].x), fy(pts[i].y)); g.stroke(); }, disc = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    // the paper: sky, grass, ground
    const rad = .3 * u, box = () => { g.beginPath(); g.roundRect(X(L), Y(TOP), (R - L) * u, (TOP - LOW) * u, rad); };
    g.save(); g.shadowColor = 'rgba(20,20,50,.35)'; g.shadowBlur = 16 * d; g.shadowOffsetY = 4 * d; g.fillStyle = '#fffaf0'; box(); g.fill(); g.restore();
    g.save(); box(); g.clip(); for (const [y, c] of [[2, 'rgba(110,190,240,.20)'], [1, 'rgba(140,205,90,.22)'], [0, 'rgba(196,140,84,.20)']]) { g.fillStyle = c; g.fillRect(X(L), Y(y), (R - L) * u, u); } g.restore();
    const line = (y, w, c, dash) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(X(L) + 2, Y(y)); g.lineTo(X(R) - 2, Y(y)); g.stroke(); g.setLineDash([]); };
    line(2, 1.5, 'rgba(70,140,190,.55)'); line(1, 1.8, 'rgba(70,120,170,.65)', [.14 * u, .14 * u]); line(0, Math.max(3, .045 * u), '#3f6fa8'); line(-1, 1.5, 'rgba(170,115,65,.5)', [.05 * u, .12 * u]); this.icons(g, Math.max(X(L) + .12 * u, 6), Y, u);
    for (const x of this.gaps) { g.strokeStyle = 'rgba(63,111,168,.38)'; g.lineWidth = 1.6; g.setLineDash([.07 * u, .08 * u]); g.beginPath(); g.ellipse(X(x), Y(.38), .25 * u, .33 * u, 0, 0, TAU); g.stroke(); g.setLineDash([]); } // an egg of space between two words
    if (this.magic) { g.restore(); this.drawMagic(g); return; }
    g.strokeStyle = g.fillStyle = INK; g.lineWidth = .17 * u; for (const s of this.slots) if (s.baked) for (const k of s.baked) k.dot || k.pts.length < 2 ? disc(X(k.pts[0].x), Y(k.pts[0].y), .12 * u) : stroke(k.pts);
    for (const s of this.slots) if (s.star || s.best) { g.fillStyle = '#ffb81f'; star(g, X(s.x + s.w / 2), Y(Math.max(1.5, Math.min(2.1, s.glyph.top + .3))), .15 * u); }
    for (const s of this.slots) if (s.best) { g.strokeStyle = '#ffb81f'; g.lineWidth = .07 * u; g.beginPath(); g.ellipse(X(s.x + s.w / 2), Y((s.glyph.top + s.glyph.bottom) / 2), (s.w / 2 + .32) * u, ((s.glyph.top - s.glyph.bottom) / 2 + .3) * u, 0, 0, TAU); g.stroke(); }
    const s = this.slot;
    if (s && !s.done) {
      const tr = s.tracer, o = tr.off, K = s.glyph.strokes, PX = (x) => X(s.x + x + o.x), PY = (y) => Y(y + o.y);
      if (s.help !== 'memo') {
        const a = s.help === 'guide' ? .5 : .2; K.forEach((k, i) => { if (i < tr.si) return; g.strokeStyle = g.fillStyle = `rgba(255,170,80,${i === tr.si ? a : a * .55})`; g.lineWidth = .3 * u; k.dot ? disc(PX(k.pts[0].x), PY(k.pts[0].y), .16 * u) : stroke(k.pts, 0, k.pts.length - 1, PX, PY); });
        const k = K[tr.si]; if (k && !k.dot && s.help === 'guide') { const n = k.pts.length; for (let dd = (this.t * 1.1) % .5; dd < k.len; dd += .5) { let i = 0; while (i < n - 1 && k.cum[i] < dd) i++; if (i < 1 || k.cum[i] < tr.along(tr.k) - .05) continue; const ix = (j) => (tr.rev ? n - 1 - j : j), A = k.pts[ix(i - 1)], B = k.pts[ix(i)];
          g.save(); g.translate(PX(B.x), PY(B.y)); g.rotate(Math.atan2(A.y - B.y, B.x - A.x)); g.strokeStyle = '#d9480f'; g.lineWidth = Math.max(2, .05 * u); g.beginPath(); g.moveTo(-.07 * u, -.08 * u); g.lineTo(.03 * u, 0); g.lineTo(-.07 * u, .08 * u); g.stroke(); g.restore(); } }
      } else { g.strokeStyle = '#ff8a3d'; g.lineWidth = Math.max(3, .06 * u); g.beginPath(); g.moveTo(X(s.x), Y(-.18)); g.lineTo(X(s.x + s.w), Y(-.18)); g.stroke(); }
      if ((s.help !== 'memo' || s.misses) && !this.demo && this.pointer === null && tr.stroke) { const c = tr.cursor(0), x = X(s.x + c.x), y = Y(c.y), q = 1 + Math.sin(this.t * 6) * .12; g.strokeStyle = '#1f9d55'; g.lineWidth = Math.max(3, .06 * u); g.beginPath(); g.arc(x, y, .3 * u * q, 0, TAU); g.stroke(); if (K.length > 1) { g.fillStyle = '#1f9d55'; disc(x - .42 * u, y - .4 * u, .17 * u); g.fillStyle = '#fff'; g.font = `700 ${Math.round(.24 * u)}px Andika, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(tr.si + 1), x - .42 * u, y - .39 * u); } }
      if (this.demo) { g.strokeStyle = g.fillStyle = '#ff7a1f'; g.lineWidth = .12 * u; g.setLineDash([.01 * u, .2 * u]); for (const k of this.demo.trail) k.dot ? disc(X(k.pts[0].x), Y(k.pts[0].y), .1 * u) : k.pts.length > 1 && stroke(k.pts); g.setLineDash([]); }
      g.strokeStyle = g.fillStyle = INK; g.lineWidth = .17 * u; for (const k of s.ink) k.dot || k.pts.length < 2 ? disc(X(k.pts[0].x), Y(k.pts[0].y), .12 * u) : stroke(k.pts);
      if (s.help !== 'memo' || this.demo) this.drawFlame(g, X(this.flame.x), Y(this.flame.y), .3 * u);
    }
    for (const c of this.scratch) if (c.pts.length > 1) { g.strokeStyle = `rgba(31,43,86,${.4 * Math.max(0, c.life)})`; g.lineWidth = .15 * u; stroke(c.pts); }
    if (this.picking) for (const q of this.slots) { g.strokeStyle = '#ff8a3d'; g.lineWidth = Math.max(2, .05 * u); g.setLineDash([.12 * u, .12 * u]); g.beginPath(); g.ellipse(X(q.x + q.w / 2), Y((q.glyph.top + q.glyph.bottom) / 2), (q.w / 2 + .28) * u * (1 + Math.sin(this.t * 5 + q.x) * .06), ((q.glyph.top - q.glyph.bottom) / 2 + .28) * u, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
    for (const p of this.parts) { g.globalAlpha = this.alpha * Math.min(1, p.life * 2.5); g.fillStyle = p.color; star(g, X(p.x), Y(p.y), p.r * u * 1.6); } g.globalAlpha = 1;
  }
  drawFlame(g, x, y, r) { const w = Math.sin(this.t * 13) * .12; for (const [k, c] of [[1, 'rgba(255,110,30,.92)'], [.66, '#ffb02e'], [.36, '#fff3b8']]) { const q = r * k; g.fillStyle = c; g.beginPath(); g.moveTo(x + w * q * 2, y - q * 1.75); g.bezierCurveTo(x + q * .5, y - q, x + q, y - q * .3, x + q * .8, y + q * .35); g.arc(x, y + q * .25, q * .8, .1, Math.PI - .1); g.bezierCurveTo(x - q, y - q * .3, x - q * .35, y - q * .7, x + w * q * 2, y - q * 1.75); g.fill(); } }
  icons(g, x, Y, u) {
    const r = Math.min(.18 * u, 14); let y = Y(1.5); g.fillStyle = '#8cc8ea'; for (const [a, b, c] of [[.7, .2, .55], [1.35, -.15, .7], [2, .2, .55]]) { g.beginPath(); g.arc(x + r * a, y + r * b, r * c, 0, TAU); g.fill(); }
    y = Y(.5); g.strokeStyle = '#7dbb4c'; g.lineWidth = Math.max(2, r * .22); g.beginPath(); for (const [a, l] of [[.6, -.35], [1.25, 0], [1.9, .35]]) { g.moveTo(x + r * a, y + r * .6); g.quadraticCurveTo(x + r * a, y, x + r * (a + l), y - r * .6); } g.stroke();
    y = Y(-.5); g.strokeStyle = '#c98a5c'; g.lineWidth = Math.max(2.5, r * .3); g.beginPath(); g.moveTo(x + r * .4, y); g.quadraticCurveTo(x + r * .9, y - r * .7, x + r * 1.3, y); g.quadraticCurveTo(x + r * 1.7, y + r * .7, x + r * 2.2, y); g.stroke();
  }
}
function star(g, x, y, r) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
/** Light smoothing, so that sensor jitter does not look like shaky writing. */
function smooth(pts) { let o = pts; for (let p = 0; p < 2; p++) { const n = [o[0]]; for (let i = 1; i < o.length - 1; i++) n.push({ x: (o[i - 1].x + o[i].x * 2 + o[i + 1].x) / 4, y: (o[i - 1].y + o[i].y * 2 + o[i + 1].y) / 4 }); n.push(o[o.length - 1]); o = n; } return o; }
