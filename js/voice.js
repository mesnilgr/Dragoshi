// voice.js — the recorded voice: one small file for each sentence (voix/fr/, listed in voix/fr.json).
// What is not recorded is said by the voice of the device.
/** The same text, written one single way. */
export const spoken = (x) => String(x).replace(/’/g, '\'').replace(/[\u00a0\u202f]/g, ' ').replace(/[«»“”]/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
/** One sentence, one recording. */
export const sentences = (x) => spoken(x).split(/(?<=[.!?…]) (?=[A-ZÀ-Ý])/);
export const keyOf = (x) => x.toLowerCase().replace(/[.…]+$/, '').replace(/ ([!?])$/, '$1');
/** The name of its file: made from the words, so a sentence keeps its recording whatever moves around it. */
export const fileOf = (key) => { let h = 0x811c9dc5, g = 5381; for (const c of key) { const n = c.codePointAt(0); h = Math.imul(h ^ n, 16777619) >>> 0; g = (Math.imul(g, 33) ^ n) >>> 0; } return (h.toString(36) + g.toString(36)).slice(0, 10); };

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
export class Voice {
  /** device(text): says it with the voice of the device and ends when it is said. */
  constructor(device) { this.device = device; this.ctx = null; this.has = null; this.buf = new Map(); this.turn = 0; this.talking = false; this.end = Promise.resolve(); this.src = null; this.miss = []; }
  start(ctx) { this.ctx = ctx; this.out = ctx.createGain(); this.out.gain.value = 1; this.out.connect(ctx.destination); return this.list(); }
  list() { return this.listed ||= fetch('voix/fr.json').then((r) => r.json()).then((l) => { this.has = new Set(l); }, () => { this.listed = null; }); }
  /** What to play for a text: recorded pieces, and the rest as text. « Écris le mot : chat » is two pieces. */
  parts(text, lang) {
    if (lang !== 'fr' || !this.has) return [{ text }];
    const one = (x) => { const id = fileOf(keyOf(x)); return this.has.has(id) ? { id, text: x } : null; };
    return sentences(text).flatMap((s) => { const a = one(s); if (a) return [a]; const i = s.indexOf(' : '); return (i < 0 ? [s] : [s.slice(0, i), s.slice(i + 3)]).map((x) => { const b = one(x); if (!b) this.miss.push(x); return b || { text: x }; }); });
  }
  load(id) {
    let p = this.buf.get(id); if (p) { this.buf.delete(id); this.buf.set(id, p); return p; }
    p = fetch(`voix/fr/${id}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => this.ctx.decodeAudioData(b)); p.catch(() => this.buf.delete(id)); this.buf.set(id, p);
    if (this.buf.size > 48) this.buf.delete(this.buf.keys().next().value); return p;
  }
  /** Fetches what will soon be said. */
  prep(texts, lang) { if (this.ctx && this.has) for (const x of texts) for (const p of this.parts(x, lang)) if (p.id) this.load(p.id); }
  say(text, lang, after) {
    if (!after) this.hush(); const me = this.turn; this.talking = true; const mine = this.end = this.end.then(() => this.run(text, lang, me)).then(() => { if (this.end === mine && me === this.turn) this.talking = false; });
    return mine;
  }
  async run(text, lang, me) {
    const on = () => me === this.turn; if (lang === 'fr' && this.ctx) await Promise.race([this.list(), wait(3)]); if (!on()) return;
    const P = this.parts(text, lang); for (const p of P) if (p.id) this.load(p.id);
    for (let i = 0; i < P.length && on(); i++) {
      const p = P[i]; let b = null; if (p.id) try { b = await Promise.race([this.load(p.id), wait(4)]); } catch (e) { /* no network: the device says it */ } if (!on()) return;
      if (b) await this.play(b, on); else await this.device(p.text); if (i < P.length - 1 && on()) await wait(.28);
    }
  }
  play(b, on) { return new Promise((res) => { if (!on()) { res(); return; } const s = this.src = this.ctx.createBufferSource(), g = this.g = this.ctx.createGain(); s.buffer = b; s.connect(g); g.connect(this.out); s.onended = res; this.stopNow = res; s.start(); setTimeout(res, b.duration * 1000 + 1500); }); }
  /** Silence, without a click. */
  hush() { this.turn++; this.talking = false; this.end = Promise.resolve(); if (this.src) { try { const t = this.ctx.currentTime; this.g.gain.setTargetAtTime(0, t, .015); this.src.stop(t + .08); } catch (e) { /* over already */ } this.src = null; if (this.stopNow) this.stopNow(); } }
}
