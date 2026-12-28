// Small geometry for what is still drawn and not photographed: waves, drops, stickers. Everything returns SVG path data.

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

export const circle = (x: number, y: number, r: number) => `M${p(x - r, y)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0Z`;

/** A leaf or petal from its base outwards. `belly` says how far along it is widest, `blunt` rounds the tip. */
export function leaf(x: number, y: number, angle: number, length: number, width: number, belly = 0.5, blunt = 0) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const at = (along: number, side: number) => p(x + c * along * length - s * side * width, y + s * along * length + c * side * width);
  const t = blunt * 0.42;
  return `M${at(0, 0)}C${at(belly * 0.35, 0.55)} ${at(belly, 0.72)} ${at(1, t)}${blunt ? `Q${at(1.1, 0)} ${at(1, -t)}` : ""}C${at(belly, -0.72)} ${at(belly * 0.35, -0.55)} ${at(0, 0)}Z`;
}

/** A closed outline whose distance from the centre is `radius(angle)`: stickers, rings. */
export function round(x: number, y: number, radius: (angle: number) => number, steps = 36) {
  const pts = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * TAU, r = radius(a);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r] as const;
  });
  // Quadratic curves through the midpoints: smooth with half the numbers of a cubic spline.
  const mid = (i: number) => { const a = pts[i % steps], b = pts[(i + 1) % steps]; return p((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); };
  return `M${mid(steps - 1)}${pts.map((q, i) => `Q${p(q[0], q[1])} ${mid(i)}`).join("")}Z`;
}

/** The wavy edge of the oilcloth: half circles along a straight line, filled below. */
export function scallops(width: number, size: number, height: number) {
  const n = Math.max(1, Math.round(width / size)), w = width / n;
  return `M0 ${f(height)}V${f(w / 2)}${Array.from({ length: n }, () => `a${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(w)} 0`).join("")}V${f(height)}Z`;
}
