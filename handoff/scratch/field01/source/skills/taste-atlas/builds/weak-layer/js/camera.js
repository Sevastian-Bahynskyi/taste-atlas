// Small helpers for the camera. A view keeps one point of the snow (at, in cm) on one point of the screen (to, in px).
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
const both = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

export function project(v, [x, y]) {
  const c = Math.cos(v.turn), s = Math.sin(v.turn), dx = x - v.at[0], dy = y - v.at[1];
  return [v.to[0] + (dx * c + dy * s) * v.scale, v.to[1] - (dy * c - dx * s) * v.scale];
}
export function unproject(v, [px, py]) {
  const c = Math.cos(v.turn), s = Math.sin(v.turn), dx = (px - v.to[0]) / v.scale, dy = (v.to[1] - py) / v.scale;
  return [v.at[0] + dx * c - dy * s, v.at[1] + dx * s + dy * c];
}
// the same view, held at another point
export const holdAt = (v, at) => ({ ...v, at, to: project(v, at) });

// from one view to another that hold the same point. The zoom is even to the eye, so it runs in powers
export function between(a, b, t) {
  const scale = Math.exp(mix(Math.log(a.scale), Math.log(b.scale), t)), off = v => [(v.eye[0] - v.at[0]) * v.scale, (v.eye[1] - v.at[1]) * v.scale], e = both(off(a), off(b), t);
  return { scale, turn: mix(a.turn, b.turn, t), at: a.at, to: both(a.to, b.to, t), eye: [a.at[0] + e[0] / scale, a.at[1] + e[1] / scale], away: mix(a.away * a.scale, b.away * b.scale, t) / scale, sun: both(a.sun, b.sun, t) };
}
