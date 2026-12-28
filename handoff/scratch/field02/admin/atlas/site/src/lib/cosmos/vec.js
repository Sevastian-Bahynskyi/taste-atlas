// Three-component vectors as plain arrays, and the few curves the universe moves on.
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Turn v about the unit axis k by angle a. */
export const turn = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
/** Between two frames { x, y } (unit, at right angles), the short way round. */
export function slerpFrame(a, b, t) {
  const za = cross(a.x, a.y), zb = cross(b.x, b.y);
  // The rotation that takes a to b, as axis and angle, from its matrix R = B A^T.
  const R = (i, j) => b.x[i] * a.x[j] + b.y[i] * a.y[j] + zb[i] * za[j];
  const c = clamp((R(0, 0) + R(1, 1) + R(2, 2) - 1) / 2, -1, 1), ang = Math.acos(c);
  if (ang < 1e-4) return a;
  let k = [R(2, 1) - R(1, 2), R(0, 2) - R(2, 0), R(1, 0) - R(0, 1)];
  if (len(k) < 1e-4) k = [Math.sqrt(Math.max(0, (R(0, 0) + 1) / 2)), Math.sqrt(Math.max(0, (R(1, 1) + 1) / 2)), Math.sqrt(Math.max(0, (R(2, 2) + 1) / 2))];
  k = norm(k);
  return { x: turn(a.x, k, ang * t), y: turn(a.y, k, ang * t) };
}
export function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
