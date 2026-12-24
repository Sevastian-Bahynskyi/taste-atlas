// What the renderer needs for a given scroll position and time: the camera, what is on stage, how it is lit.
// One pure function, so any moment of the journey can be drawn on its own (and checked).
import { pose, BH, BHN, BHE, BHUP, RS, SCORE } from "./path.js";
import { debris } from "./debris.js";
import { add, sub, scl, dot, smooth, len } from "./vec.js";

/** How far the galaxy has turned: it sways slowly, so the chapters that ride with it stay composed. */
export const spin = (t) => 0.35 * Math.sin(t * 0.034);

/** A word as a flat board in space, sized as a share of the frame of camera c at distance d. */
function board(c, tex, { d, w, h, up, aspect, lamp, fall, a }) {
  return { tex, c: add(c.pos, add(scl(c.f, d), scl(c.u, up * c.z * d))), x: scl(c.r, (w / 2) * aspect * c.z * d), y: scl(c.u, (h / 2) * c.z * d), lamp, fall, a };
}

/** s: screens scrolled, t: seconds, aspect: w / h, art: { words: { universe, average }, sheet }. cam overrides the path's own. */
export function shotAt(s, t, aspect, art, { cam = null, still = false } = {}) {
  const rot = still ? 0 : spin(t), c = cam ?? pose(s, rot);
  // Mastheads belong to the place, not to the screen: they are set up from the camera of their own chapter and stay there.
  const open = pose(0.35, 0), hole = pose(4.4, 0);
  let word = null;
  if (s < 1.6) word = board(open, art.words.universe, { d: 32, w: 0.92, h: 0.27, up: 0.18, aspect, lamp: [0, 1, 0], fall: 0.012, a: 1 - smooth(0.95, 1.35, s) });
  else if (s > 3.5) word = board(hole, art.words.average, { d: (19 + 14) * RS, w: 0.80, h: 0.24, up: 0, aspect, lamp: BH, fall: 0.03 / (RS * RS), a: smooth(3.55, 4.0, s) * (1 - smooth(5.22, 5.5, s)) });
  const eye = scl(sub(c.pos, BH), 1 / RS), near = len(eye), fallIn = smooth(4.95, 5.35, s);
  const o = sub(pose(4.05, 0).pos, BH), base = pose(4.05, 0), from = add(scl(o, 0.52 / RS), add(scl(base.r, -9.5), scl(base.u, 5.6)));
  return {
    t, cam: c, rot, bh: BH, bhn: BHN, bhe: BHE, rs: RS, word, hole: true, galaxy: true,
    pieces: s > 3.4 && s < 5.75 ? debris(t, { n: BHN, e1: BHE, from, up: base.u, eye }) : null, sheet: art.sheet, piecesOn: smooth(3.45, 3.95, s) * (1 - smooth(5.45, 5.7, s)),
    glow: 1, expo: 1, bloom: 0.012, avg: smooth(6.02, 6.15, s), near, fallIn,
  };
}
void dot; void SCORE;
