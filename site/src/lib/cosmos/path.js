// The camera's one take through the universe. Scroll position s is counted in screens (1 = one viewport height), so the
// table below reads like a storyboard. Between keys everything moves on smooth curves that never overshoot.
import { add, sub, scl, cross, dot, norm, len, mix, mix3, clamp, smooth, turn } from "./vec.js";
import { crest } from "./world.js";

/* ---- the score, in screens of scroll */
export const SCORE = {
  opening: [0, 0.70],
  names: [1.25, 2.05],
  pairs: [2.50, 3.30],
  average: [4.05, 4.90],     // the hole, interface pieces falling in
  fall: [4.90, 6.15],        // the camera goes in, turns and sees the sky close
  grey: [6.15, 6.75],        // everything average
  escape: [6.75, 7.55],      // breaking out of the ice
  ice: [7.55, 8.20],
};
export const LENGTH = 8.2;

/* ---- the hole: beyond the galaxy's edge, its disk tilted so that the last look back frames the galaxy */
export const BH = [15.2, 5.4, -4.6], RS = 0.17;
const HOME = norm(scl(BH, -1));                                                // from the hole to the galaxy's heart
const POSTER = { r: 20, inc: 12.5 };                                           // first good look at it: distance, degrees above its disk
// The poster camera stands a little below and beside the line to the galaxy.
const side = norm(cross(HOME, [0, 1, 0])), rise = cross(side, HOME);
const TOCAM = norm(add(HOME, add(scl(side, -0.50), scl(rise, -1.15))));
const pr = norm(cross(scl(TOCAM, -1), [0, 1, 0])), pu = cross(pr, scl(TOCAM, -1));
export const BHUP = norm(add(scl(pu, Math.cos((POSTER.inc * Math.PI) / 180)), scl(TOCAM, Math.sin((POSTER.inc * Math.PI) / 180))));
export const BHN = scl(BHUP, -1);                                              // spin: gas recedes on the left, comes at us on the right
export const BHE = norm(sub(scl(pr, -1), scl(BHUP, -dot(pr, BHUP))));          // angle 0 on the disk: its left end, seen from the poster camera
const FLAT = norm(sub(TOCAM, scl(BHUP, dot(TOCAM, BHUP)))), WEST = cross(BHUP, FLAT);
const homeInc = (Math.asin(dot(HOME, BHUP)) * 180) / Math.PI, homeAz = (Math.atan2(dot(HOME, WEST), dot(HOME, FLAT)) * 180) / Math.PI;

/* ---- curves */
/** Smooth interpolation through rows [s, value...]: slopes are averaged and limited, so it never overshoots a key. */
function curve(rows) {
  const n = rows.length, m = rows[0].length - 1, D = [];
  for (let i = 0; i < n; i++) {
    D.push(Array.from({ length: m }, (_, k) => {
      if (i === 0 || i === n - 1) return 0;
      const h0 = rows[i][0] - rows[i - 1][0], h1 = rows[i + 1][0] - rows[i][0], a = (rows[i][k + 1] - rows[i - 1][k + 1]) / h0, b = (rows[i + 1][k + 1] - rows[i][k + 1]) / h1;
      return a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
    }));
  }
  return (s) => {
    let i = 0; while (i < n - 2 && s > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = clamp((s - a[0]) / h), t2 = t * t, t3 = t2 * t;
    return Array.from({ length: m }, (_, k) => (2 * t3 - 3 * t2 + 1) * a[k + 1] + (t3 - 2 * t2 + t) * h * D[i][k] + (3 * t2 - 2 * t3) * b[k + 1] + (t3 - t2) * h * D[i + 1][k]);
  };
}

/* ---- around the hole: s -> ln(distance - 1), degrees above the disk, degrees round it, how far the view has turned away */
const END = 360 + homeAz;
const around = curve([
  // s     ln(distance - 1)    above the disk     round it   turned away
  [4.05, Math.log(20 - 1), 12.5, 0, 0],
  [4.90, Math.log(17.5 - 1), 12.5, 6, 0],
  [5.20, Math.log(9 - 1), 14, 34, 0],
  [5.42, Math.log(4.6 - 1), 18, 92, 8],
  [5.58, Math.log(2.75 - 1), 27, 160, 36],
  [5.70, Math.log(1.95 - 1), 38, 222, 68],
  [5.80, Math.log(1.46 - 1), 48, 278, 106],
  [5.90, Math.log(1.17 - 1), homeInc - 3, 326, 152],
  [5.98, Math.log(1.065 - 1), homeInc, END - 4, 178],
  [6.15, Math.log(0.0006), homeInc, END, 180],
]);
/** Camera near the hole, in world units: { pos, f, r, u }. */
function atHole(s) {
  const [lr, inc, az, tip] = around(s), r = 1 + Math.exp(lr), i = (inc * Math.PI) / 180, a = (az * Math.PI) / 180, tp = (tip * Math.PI) / 180;
  const flat = add(scl(FLAT, Math.cos(a)), scl(WEST, Math.sin(a))), out = add(scl(flat, Math.cos(i)), scl(BHUP, Math.sin(i))), up = add(scl(BHUP, Math.cos(i)), scl(flat, -Math.sin(i)));
  const right = cross(up, out), f = add(scl(out, -Math.cos(tp)), scl(up, Math.sin(tp)));
  return { pos: add(BH, scl(out, r * RS)), f, r: right, u: cross(right, f), dist: r, tip };
}

/* ---- over the galaxy: s -> place, target, lens. co: 1 = the pose turns with the galaxy */
const arm = (k, r) => { const t = crest(k, r); return [r * Math.cos(t), 0, r * Math.sin(t)]; };
const C1 = arm(1, 6.2), out1 = norm(C1);
const first = atHole(4.05), gaze = add(first.pos, scl(first.f, len(sub(BH, first.pos))));
const over = curve([
  // s     place                                                      target                         lens   co
  [0.00, -4.0, 14.0, 18.0, 0, 1.5, 0, 0.86, 0],
  [0.70, -4.8, 12.6, 17.4, 0, 1.3, 0, 0.86, 0],
  [1.25, ...add(C1, [out1[0] * 3.9 + 0.6, 3.1, out1[2] * 3.9]), ...add(C1, scl(out1, -0.9)), 0.90, 1],
  [2.05, ...add(C1, [out1[0] * 3.3 + out1[2] * 1.4, 2.7, out1[2] * 3.3 - out1[0] * 1.4]), ...add(C1, [-out1[0] * 0.9 + out1[2] * 0.6, 0, -out1[2] * 0.9 - out1[0] * 0.6]), 0.90, 1],
  [2.50, 3.0, 17.5, 8.0, -0.6, 0, 0.6, 0.90, 1],
  [3.30, 4.2, 16.4, 6.6, -0.4, 0, 0.6, 0.90, 1],
  [3.72, 10.4, 9.4, 3.2, 12.6, 4.2, -3.2, 0.88, 0],
  [4.05, ...first.pos, ...gaze, 0.86, 0],
]);

/* A tall screen sees far more up and down than across, so it gets a wider lens, and aims lower where the words sit. */
const tallLens = (aspect) => Math.max(1, Math.pow(1.45 / aspect, 0.55));

/** Where the camera stands at scroll s with the galaxy turned by rot: { pos, f, r, u, z, tgt, near } (near: at the hole). */
export function pose(s, rot = 0, aspect = 1.6) {
  const c = place(s, rot);
  c.z *= tallLens(aspect);
  if (aspect < 0.9) {
    // Raise the picture on the screen: the object keeps the upper part, words and hands the lower.
    const lift = 0.10 * smooth(-0.2, 0, s) * (1 - smooth(5.1, 5.5, s)) * c.z, f = norm(sub(c.f, scl(c.u, lift)));
    c.f = f; c.u = cross(c.r, f);
  }
  return c;
}
function place(s, rot) {
  if (s >= 4.05) { const h = atHole(Math.min(s, 6.15)); return { ...h, z: 0.86, tgt: BH, near: true }; }
  const v = over(s), co = v[7], a = rot * co, c = Math.cos(a), n = Math.sin(a), spin = (p) => [p[0] * c - p[2] * n, p[1], p[0] * n + p[2] * c];
  return { ...facing(spin(v.slice(0, 3)), spin(v.slice(3, 6))), z: v[6], near: false };
}
/** Camera at pos looking at tgt, the world's up kept up. */
export function facing(pos, tgt) { const f = norm(sub(tgt, pos)), r = norm(cross(f, [0, 1, 0])); return { pos, f, r, u: cross(r, f), tgt }; }
export { mix, mix3, smooth, turn };
