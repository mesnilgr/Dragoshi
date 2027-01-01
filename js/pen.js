// pen.js — remembers whether a stylus is in use: from then on, touches (a resting palm) do not write.
export const pen = {
  at: -1e9,
  only: false, // parents' setting: fingers never write
  onRefuse: null, // a finger tried to write while no stylus is around
  see(e) { if (e.pointerType === 'pen') this.at = performance.now(); },
  get recent() { return performance.now() - this.at < 120000; },
  get on() { return this.only || this.recent; }, // two minutes without the stylus: fingers write again
  /** true when this pointer must be ignored */
  palm(e) {
    if (e.pointerType !== 'touch' || !this.on) return false;
    if (!this.recent && this.onRefuse) this.onRefuse(); // with the stylus in hand it is just the palm: say nothing
    return true;
  },
};
if (typeof window !== 'undefined') for (const n of ['pointerdown', 'pointermove']) window.addEventListener(n, (e) => pen.see(e), true);
