// Small geometry for the garden's plants, all seen from above. Everything returns SVG path data, so the same drawing serves
// the app (react-native-svg) and the website (plain SVG). No React in this folder's .ts files.

/** Same seed, same drawing, on every phone. */
export function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;
const p = (x: number, y: number) => `${f(x)} ${f(y)}`;
export const TAU = Math.PI * 2;
export const GOLDEN = 2.39996; // 137.5 degrees: how leaves and petals really follow each other

export const circle = (x: number, y: number, r: number) => `M${p(x - r, y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0Z`;

/** A leaf or petal from its base outwards. `belly` says how far along it is widest, `blunt` rounds the tip. */
export function leaf(x: number, y: number, angle: number, length: number, width: number, belly = 0.5, blunt = 0) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const at = (along: number, side: number) => p(x + c * along * length - s * side * width, y + s * along * length + c * side * width);
  const t = blunt * 0.42;
  return `M${at(0, 0)}C${at(belly * 0.35, 0.55)} ${at(belly, 0.72)} ${at(1, t)}${blunt ? `Q${at(1.1, 0)} ${at(1, -t)}` : ""}C${at(belly, -0.72)} ${at(belly * 0.35, -0.55)} ${at(0, 0)}Z`;
}

/** The cheap leaf: two curves. For the hundreds of small ones. */
export function blade(x: number, y: number, angle: number, length: number, width: number) {
  const c = Math.cos(angle), s = Math.sin(angle), h = length * 0.5;
  return `M${p(x, y)}Q${p(x + c * h - s * width, y + s * h + c * width)} ${p(x + c * length, y + s * length)}Q${p(x + c * h + s * width, y + s * h - c * width)} ${p(x, y)}Z`;
}

/** A closed outline whose distance from the centre is `radius(angle)`: cabbages, frills, lobed leaves, splashes. */
export function round(x: number, y: number, radius: (angle: number) => number, steps = 36) {
  const pts = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * TAU, r = radius(a);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r] as const;
  });
  // Quadratic curves through the midpoints: smooth with half the numbers of a cubic spline.
  const mid = (i: number) => { const a = pts[i % steps], b = pts[(i + 1) % steps]; return p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); };
  return `M${mid(steps - 1)}${pts.map((q, i) => `Q${p(q[0], q[1])} ${mid(i)}`).join("")}Z`;
}

/** A bar with round ends, bent sideways by `bend`: pods, courgettes, poles. */
export function pod(x: number, y: number, angle: number, length: number, width: number, bend = 0) {
  const c = Math.cos(angle), s = Math.sin(angle), h = length / 2, w = width / 2;
  const at = (along: number, side: number) => p(x + c * along - s * side, y + s * along + c * side);
  return `M${at(-h, -w)}Q${at(0, -w + bend)} ${at(h, -w)}A${f(w)} ${f(w)} 0 0 1 ${at(h, w)}Q${at(0, w + bend)} ${at(-h, w)}A${f(w)} ${f(w)} 0 0 1 ${at(-h, -w)}Z`;
}

/** The wavy edge of the oilcloth: half circles along a straight line, filled below. */
export function scallops(width: number, size: number, height: number) {
  const n = Math.max(1, Math.round(width / size)), w = width / n;
  return `M0 ${f(height)}V${f(w / 2)}${Array.from({ length: n }, () => `a${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(w)} 0`).join("")}V${f(height)}Z`;
}
