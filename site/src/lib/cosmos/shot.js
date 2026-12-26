// What the renderer needs for a given scroll position and time: the camera, what is on stage, how it is lit.
// One pure function, so any moment of the journey can be drawn on its own (and checked).
import { pose, BH, BHN, BHE, BHUP, RS } from "./path.js";
import { debris } from "./debris.js";
import { TALL } from "./mast.js";
import { add, sub, scl, smooth } from "./vec.js";

/** How far the galaxy has turned: it sways slowly, so the chapters that ride with it stay composed. */
export const spin = (t) => 0.35 * Math.sin(t * 0.034);

/** A word as a flat board in space, sized as a share of the frame of camera c at distance d. */
function board(c, tex, { d, w, h, up, aspect, lamp, fall, a }) {
  return { tex, c: add(c.pos, add(scl(c.f, d), scl(c.u, up * c.z * d))), x: scl(c.r, (w / 2) * aspect * c.z * d), y: scl(c.u, (h / 2) * c.z * d), lamp, fall, a };
}

/** The moment used wherever time stands still: reduced motion, and the pictures shown without WebGL. */
export const STILL_T = 38;
/** The journey as a set of stills (scroll positions), for people who prefer less motion. The last two are the ice's. */
export const STILLS = [0.05, 1.6, 2.9, 4.34, 5.985, 6.4, 8.2];

/** s: screens scrolled, t: seconds, aspect: w / h, art: { words: { universe, average }, sheet }. cam overrides the path's own. */
export function shotAt(s, t, aspect, art, { cam = null } = {}) {
  const rot = spin(t), c = cam ?? pose(s, rot, aspect);
  // Mastheads belong to the place, not to the screen: they are set up from the camera of their own chapter and stay there.
  const tall = aspect < TALL, open = pose(0.35, 0, aspect), hole = pose(4.4, 0, aspect);
  let word = null;
  if (s < 1.6) word = board(open, art.words.universe, { d: 32, w: tall ? 0.92 : 0.88, h: tall ? 0.25 : 0.27, up: tall ? 0.25 : 0.18, aspect, lamp: [0, 1, 0], fall: 0.020, a: 1 - smooth(0.95, 1.35, s) });
  else if (s > 3.5) {
    // The word arrives whole, above the hole; then it is pulled down behind it and torn.
    const pull = smooth(4.20, 4.62, s), up = tall ? 0.115 : 0.315 * (1 - pull);
    word = { ...board(hole, art.words.average, { d: (19 + 14) * RS, w: tall ? 0.74 : 0.80, h: tall ? 0.56 : 0.22 + 0.02 * pull, up, aspect, lamp: BH, fall: 0.03 / (RS * RS), a: smooth(3.55, 3.85, s) * (1 - smooth(5.22, 5.5, s)) }), tear: pull };
  }
  const eye = scl(sub(c.pos, BH), 1 / RS);
  const base = pose(4.05, 0, aspect), o = sub(base.pos, BH), from = add(scl(o, 0.52 / RS), add(scl(base.r, tall ? -5.4 : -9.5), scl(base.u, tall ? 9.0 : 5.6)));
  return {
    t, cam: c, rot, bh: BH, bhn: BHN, bhe: BHE, rs: RS, word, hole: true, galaxy: true,
    pieces: s > 3.4 && s < 5.75 ? debris(t, { n: BHN, e1: BHE, from, up: base.u, eye }) : null, sheet: art.sheet, piecesOn: smooth(3.45, 3.95, s) * (1 - smooth(5.45, 5.7, s)),
    glow: 1, expo: 1, bloom: 0.012, avg: smooth(6.02, 6.15, s),
  };
}
