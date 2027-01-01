// audio.js — sounds are made here; the music is real recordings (music/CREDITS.md). The French voice is recorded (voice.js, voix/), the English one is the one of the device.
import { Voice } from './voice.js';
export const TUNES = {
  printemps1: ['Vivaldi', 'Le Printemps', 'Spring'], printemps3: ['Vivaldi', 'Le Printemps, danse des bergers', 'Spring, country dance'], poussins: ['Moussorgski', 'Ballet des poussins dans leurs coques', 'Ballet of the unhatched chicks'], automne1: ['Vivaldi', 'L’Automne', 'Autumn'], brandebourg: ['Bach', 'Concerto brandebourgeois n° 3', 'Brandenburg Concerto No. 3'], nuit: ['Mozart', 'Une petite musique de nuit', 'A Little Night Music'],
  aria: ['Bach', 'Aria des Variations Goldberg', 'Aria from the Goldberg Variations'], hiver2: ['Vivaldi', 'L’Hiver, au coin du feu', 'Winter, by the fire'], hiver1: ['Vivaldi', 'L’Hiver', 'Winter'], orage: ['Vivaldi', 'L’Été, l’orage', 'Summer, the storm'], baba: ['Moussorgski', 'La Cabane sur des pattes de poule', 'The Hut on Hen’s Legs'], kiev: ['Moussorgski', 'La Grande Porte de Kiev', 'The Great Gate of Kiev'],
  matin: ['Grieg', 'Au matin', 'Morning Mood'], montagne: ['Grieg', 'Dans l’antre du roi de la montagne', 'In the Hall of the Mountain King'],
  aquarium: ['Saint-Saëns', 'Aquarium', 'Aquarium'], cygne: ['Saint-Saëns', 'Le Cygne', 'The Swan'], carnaval: ['Saint-Saëns', 'Le Carnaval des animaux, final', 'The Carnival of the Animals, finale'],
  fleurs: ['Tchaïkovski', 'Valse des fleurs', 'Waltz of the Flowers'], jupiter: ['Holst', 'Les Planètes, Jupiter', 'The Planets, Jupiter'],
  arabesque: ['Debussy', 'Première Arabesque', 'First Arabesque'], nocturne: ['Chopin', 'Nocturne en mi bémol', 'Nocturne in E flat'], gymnopedie: ['Satie', 'Première Gymnopédie', 'First Gymnopédie'],
  italienne: ['Mendelssohn', 'Symphonie italienne', 'Italian Symphony'], hebrides: ['Mendelssohn', 'Les Hébrides, la grotte de Fingal', 'The Hebrides, Fingal’s Cave'],
};
export class Sound {
  constructor() { this.on = true; this.voiceOn = true; this.ctx = null; this.lang = 'fr'; this.musicOn = true; this.list = []; this.quiet = false; this.cur = null; this.rec = new Voice((x) => this.device(x));
    try { const sy = window.speechSynthesis; if (sy) { sy.getVoices(); document.addEventListener('visibilitychange', () => this.level()); setInterval(() => this.level(), 250); } } catch (e) { /* no voice */ } }
  /** Must be called from a tap: browsers only start audio after a gesture. */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); this.music(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = .5; const comp = this.ctx.createDynamicsCompressor(); this.master.connect(comp); comp.connect(this.ctx.destination);
      const n = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = (l + .04 * w) / 1.04; d[i] = w * .5 + l * 6; } this.noiseBuf = b; this.rec.start(this.ctx); this.music();
    } catch (e) { this.ctx = null; }
  }
  /** The pieces for this moment; the one that is playing goes on if it belongs. */
  play(list) { this.list = list; this.music(); }
  music() {
    if (!this.ctx || !this.list.length || !this.on || !this.musicOn) { this.level(); return; } if (this.cur && this.list.includes(this.cur.id)) { this.level(); return; }
    this.next(this.list[0]);
  }
  next(id) {
    const old = this.cur; if (old) { old.g.gain.setTargetAtTime(0, this.ctx.currentTime, .5); setTimeout(() => { old.a.pause(); old.a.removeAttribute('src'); old.a.load(); }, 2200); }
    const a = new Audio(`music/${id}.mp3`), g = this.ctx.createGain(); g.gain.value = 0; try { this.ctx.createMediaElementSource(a).connect(g); } catch (e) { return; } g.connect(this.ctx.destination); const me = this.cur = { id, a, g, v: -1 };
    a.addEventListener('ended', () => { if (this.cur === me) { this.cur = null; const L = this.list; if (L.length) this.next(L[(L.indexOf(id) + 1) % L.length]); } }); a.addEventListener('error', () => { if (this.cur === me) me.dead = true; }); this.level();
  }
  /** Soft under the voice, softer while the child writes, silent when the page is hidden. */
  level() {
    const m = this.cur; if (!m || m.dead) return; const on = this.on && this.musicOn && !document.hidden; let talk = this.rec.talking; try { talk ||= window.speechSynthesis.speaking; } catch (e) { /* no voice */ }
    if (on && m.a.paused && !m.wait) { m.wait = true; m.a.play().then(() => { m.wait = false; }, () => { setTimeout(() => { m.wait = false; }, 3000); }); } if (!on && !m.a.paused) m.a.pause();
    const v = on ? (talk ? .12 : this.quiet ? .2 : .42) : 0; if (v !== m.v) { m.v = v; m.g.gain.setTargetAtTime(v, this.ctx.currentTime, talk ? .12 : .6); }
  }
  tone(f, at, dur, { type = 'sine', vol = .3, to = null, attack = .005 } = {}) {
    const c = this.ctx; if (!c || !this.on) return; const t0 = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + dur + .05);
  }
  noise(at, dur, { vol = .3, f = 1200, q = .8, type = 'bandpass', to = null, attack = .01 } = {}) {
    const c = this.ctx; if (!c || !this.on) return; const t0 = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true;
    b.type = type; b.frequency.setValueAtTime(f, t0); b.Q.value = q; if (to) b.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(b); b.connect(g); g.connect(this.master); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
  }
  // writing
  step(i = 0) { this.tone([523, 587, 659, 784, 880, 1047][Math.min(i, 5)], 0, .16, { type: 'triangle', vol: .18 }); }
  letter() { [659, 784, 1047].forEach((f, i) => this.tone(f, i * .06, .18, { type: 'triangle', vol: .18 })); }
  tap() { this.tone(440, 0, .06, { type: 'triangle', vol: .12 }); }
  nudge() { this.tone(330, 0, .12, { vol: .08, to: 392 }); }
  magic() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, i * .07, .35, { type: 'triangle', vol: .14 })); }
  star() { this.tone(1319, 0, .12, { type: 'triangle', vol: .16 }); this.tone(1760, .08, .2, { type: 'triangle', vol: .16 }); }
  // the dragon and its world
  chirp(k = 1) { this.tone(520 * k, 0, .14, { type: 'triangle', vol: .22, to: 880 * k }); this.tone(760 * k, .16, .2, { type: 'triangle', vol: .2, to: 560 * k }); }
  purr() { for (let i = 0; i < 7; i++) this.tone(95, i * .09, .08, { type: 'sawtooth', vol: .05 }); }
  roar() { this.tone(190, 0, .8, { type: 'sawtooth', vol: .16, to: 90, attack: .08 }); this.noise(0, .8, { vol: .22, f: 500, to: 250, attack: .1 }); }
  knock(n = 3) { for (let i = 0; i < n; i++) { this.tone(260, i * .26, .09, { vol: .5, to: 120 }); this.noise(i * .26, .04, { vol: .25, f: 1600 }); } }
  crack(k = 1) { for (const t of [0, .07, .16]) this.noise(t, .06, { vol: .45 * k, f: 2600, q: .5 }); }
  /** A bit of shell touching the ground, or another one. */
  shell(v = .1) { const f = 1900 + Math.random() * 900; this.tone(f, 0, .05, { vol: v, to: f * .8, attack: .001 }); this.noise(0, .02, { vol: v * .8, f: 3600, q: 1.2, attack: .001 }); if (v > .05) this.tone(f * 1.1, .07, .035, { vol: v * .4, to: f, attack: .001 }); }
  /** Warm light coming out. */
  glow(d = 2.4) { [262, 330, 392, 523].forEach((f, i) => this.tone(f, i * .12, d, { vol: .07, attack: d * .45 })); }
  hop() { this.tone(240, 0, .22, { vol: .2, to: 520 }); }
  land() { this.tone(130, 0, .16, { vol: .4, to: 50 }); }
  munch() { for (let i = 0; i < 4; i++) this.noise(i * .2, .09, { vol: .4, f: 1500, q: .5, to: 500 }); }
  flame(d = 1.4) { this.noise(0, d, { vol: .4, f: 700, q: .4, to: 300, attack: .12 }); this.noise(0, d, { vol: .15, f: 2600, q: .5, attack: .1 }); }
  blow(d = 1.2) { this.noise(0, d, { vol: .2, f: 1200, q: .7, to: 600, attack: .2 }); }
  splash() { this.noise(0, .7, { vol: .4, f: 2400, q: .4, to: 500 }); }
  pop() { this.tone(700, 0, .07, { vol: .2, to: 1400 }); }
  flap() { this.noise(0, .22, { vol: .22, f: 420, q: .6, to: 160, attack: .05 }); }
  snore() { this.noise(0, 1.1, { vol: .16, f: 240, q: 2.5, to: 420, attack: .5 }); this.noise(1.3, .9, { vol: .1, f: 700, q: 3, to: 380, attack: .2 }); }
  night() { [784, 659, 523, 392].forEach((f, i) => this.tone(f, i * .32, .7, { vol: .12, attack: .06 })); }
  tune() { [523, 587, 659, 523, 659, 784, 784].forEach((f, i) => this.tone(f, i * .28, .32, { type: 'triangle', vol: .18 })); }
  fanfare() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, i * .15, .36, { type: 'triangle', vol: .2 })); }
  /** after: wait for the sentence being said instead of cutting it. */
  say(text, after = false) { if (this.on && this.voiceOn && text && !document.hidden) this.rec.say(text, this.lang, after); }
  prep(...texts) { if (this.on && this.voiceOn) this.rec.prep(texts, this.lang); }
  /** Ends when the voice has finished, or after max seconds. */
  said(max = 4) { return this.rec.talking ? Promise.race([this.rec.end, new Promise((r) => setTimeout(r, max * 1000))]) : Promise.resolve(); }
  device(text) {
    return new Promise((res) => {
      try { const sy = window.speechSynthesis; if (!sy) { res(); return; } sy.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, '')); u.lang = this.lang === 'en' ? 'en-US' : 'fr-FR'; const vs = sy.getVoices(), k = this.lang === 'en' ? 'en' : 'fr', v = vs.find((x) => x.lang.replace('_', '-') === u.lang && x.localService) || vs.find((x) => x.lang.replace('_', '-') === u.lang) || vs.find((x) => x.lang.toLowerCase().startsWith(k)); if (v) u.voice = v; u.rate = .92; u.pitch = 1.08; u.onend = u.onerror = res; setTimeout(res, 1500 + text.length * 110); sy.speak(u); } catch (e) { res(); /* no voice here: the text is on screen */ }
    });
  }
  hush() { this.rec.hush(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  buzz(ms = 12) { try { if (this.on && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } }
}
