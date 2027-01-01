// desk.js — where the writing sits on the glass, so that the side of the hand always rests on the tablet.

/** Room a hand needs beside the stylus, in CSS pixels: about 6 cm on an iPad. */
export const HAND = 320;

/** Big enough to rest a hand on. A phone is not: there, the line simply stays in view. */
export const roomy = (W, H) => Math.min(W, H) >= 600;

/**
 * Which point of the line goes to the middle of a screen W pixels wide.
 * first, last, now: the middle of the first letter, of the last one and of the letter being written; mid: the
 * middle of the line (all in letter units); u: pixels per letter unit.
 * A short line stays still. A longer one keeps the letter being written in the middle, from the very first
 * letter, and slides under the hand like the paper of a typewriter.
 */
export function lookAt({ first, last, now, mid }, u, W) {
  const room = Math.min(HAND, W / 2);
  return W / 2 + (first - mid) * u >= room && W / 2 + (last - mid) * u <= W - room ? mid : now;
}

/**
 * How far down the screen the middle of the small letters goes: half-way down the tablet, so that the hand has
 * glass below the line too, as long as the writing lines (from `low` to `top`, in letter units) stay inside the
 * writing area r.
 */
export function midHeight(r, H, u, top, low) {
  const lo = r.y + (top - 0.5) * u, hi = r.y + r.h - (0.5 - low) * u;
  return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, H / 2));
}
