// store.js — the save. It stays in this browser. Its name is Dragoshi's own: Crayon d'Or and the dragon race,
// which live at the same address, keep theirs untouched.
export const KEY = 'dragoshi.save.v1';
const kid = () => ({ id: 'k' + Date.now().toString(36), hand: 'R', level: 'word', step: 0, at: 0, last: null, picks: {}, g: {}, texts: [], finds: [], tricks: {}, secs: 0 });
const fresh = () => ({ v: 1, lang: 'fr', langSet: false, sound: true, voice: true, music: true, penOnly: false, cur: 0, kids: [kid()] });
/** The child's day changes at 4 in the morning. */
export const dayOf = (now) => { const d = new Date(now); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000 - 4 * 3600000) / 86400000); };

export class Store {
  constructor(box = typeof localStorage !== 'undefined' ? localStorage : null) { this.box = box; this.s = fresh(); try { const d = JSON.parse(box.getItem(KEY)); if (d && d.v === 1 && d.kids && d.kids.length) { this.s = { ...fresh(), ...d }; if (!this.s.langSet) this.s.lang = 'fr'; /* French, until a parent chooses */ this.s.kids = d.kids.map((k) => ({ ...kid(), ...k })); } } catch (e) { /* nothing saved, or storage blocked: play anyway */ } }
  get k() { return this.s.kids[this.s.cur] || this.s.kids[0]; }
  save() { try { this.box.setItem(KEY, JSON.stringify(this.s)); } catch (e) { /* ignore */ } }
  reset() { const o = this.k; this.s.kids[this.s.cur] = { ...kid(), id: o.id, hand: o.hand, level: o.level, finds: o.finds }; this.save(); }

  /** Help for a letter: 'guide' (the road), 'fade' (a pale road), 'memo' (from memory). It fades one step after two good tries. */
  help(ch) { const g = this.k.g[ch]; return { mode: ['guide', 'fade', 'memo'][g ? g.h : 0], demo: !g }; }
  wrote(ch, mode, clean, precision, now = Date.now()) {
    const k = this.k, g = k.g[ch] || (k.g[ch] = { h: 0, ok: 0, n: 0, m: [] }); g.n++; const rung = ['guide', 'fade', 'memo'].indexOf(mode);
    if (!clean) { g.h = Math.max(0, Math.min(g.h, 2) - 1); g.ok = 0; return g; } // it got stuck: help comes back next time
    if (rung >= g.h && ++g.ok >= 2 && g.h < 2) { g.h++; g.ok = 0; }
    if (mode === 'memo' && precision >= .55) { const d = dayOf(now); if (!g.m.includes(d)) g.m.push(d); if (g.m.length > 3) g.m.shift(); }
    return g;
  }
  /** From memory on three different days. */
  known(ch) { const g = this.k.g[ch]; return !!g && g.m.length >= 3; }

  /**
   * When can the next moment be played? Morning: once a night has passed. Evening: from 4 pm, or any time if the
   * morning was played on an earlier day. Nothing is ever lost: the dragon waits.
   */
  ready(step, now = Date.now()) { const l = this.k.last; if (!l || this.free) return true; const today = dayOf(now), h = new Date(now).getHours(); return step.am ? l.day < today : l.day < today || h >= 16 || h < 4; }
  finish(now = Date.now()) { const k = this.k; k.step++; k.at = 0; k.last = { day: dayOf(now) }; this.save(); }
}
