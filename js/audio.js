// audio.js — every sound is made here, no audio files. The voice is the one of the device.
export class Sound {
  constructor() { this.on = true; this.voiceOn = true; this.ctx = null; this.lang = 'fr'; }
  /** Must be called from a tap: browsers only start audio after a gesture. */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = .5; const comp = this.ctx.createDynamicsCompressor(); this.master.connect(comp); comp.connect(this.ctx.destination);
      const n = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = (l + .04 * w) / 1.04; d[i] = w * .5 + l * 6; } this.noiseBuf = b;
    } catch (e) { this.ctx = null; }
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
  crack() { for (const t of [0, .07, .16]) this.noise(t, .06, { vol: .45, f: 2600, q: .5 }); }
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
  say(text) {
    if (!this.on || !this.voiceOn || !text) return;
    try { const sy = window.speechSynthesis; if (!sy) return; sy.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[«»]/g, '')); u.lang = this.lang === 'en' ? 'en-US' : 'fr-FR'; u.rate = .92; u.pitch = 1.08; sy.speak(u); } catch (e) { /* no voice here: the text is on screen */ }
  }
  hush() { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  buzz(ms = 12) { try { if (this.on && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } }
}
