// colour-house.plan.js: the house as plain data, shared by the scene and the light baker. Metres; y is up; you walk toward −z.
// box: [name, x0, x1, y0, y1, z0, z1, colour]
export const SUN = { dir: [0.46, 0.8, 0.39], color: [1, 0.93, 0.8], power: 5.4 }; // direction toward the sun; power is irradiance on a surface facing it
export const sky = (y) => { const k = Math.max(0, y); return [0.34 + 0.4 * (1 - k) ** 3, 0.62 + 0.3 * (1 - k) ** 3, 1.05 + 0.06 * (1 - k)]; };
const beams = Array.from({ length: 10 }, (_, i) => ["beam", -2.3, 2.1, 2.9, 3.15, -10.35 - i * 0.7, -10.1 - i * 0.7, "#f3ede2"]);
export const BOXES = [
  ["floor", -12, 12, -0.3, 0, -34, 9, "#d9b48c"],
  // first court: a long pink wall, a white one opposite, a yellow one ahead with a door cut in it
  ["pink", -4.9, -4.4, 0, 5.4, -9, 8, "#ef4d8b"], ["white", 4.6, 5, 0, 3.3, -9, 8, "#f6f1e7"], ["yellowL", -4.9, -1.3, 0, 4.3, -9.4, -9, "#ffb81f"], ["yellowR", 1.1, 5, 0, 4.3, -9.4, -9, "#ffb81f"], ["yellowT", -1.3, 1.1, 3, 4.3, -9.4, -9, "#ffb81f"],
  ["basinA", 1.9, 2.1, 0, 0.42, -8, 0.5, "#f6f1e7"], ["basinB", 2.1, 4.6, 0, 0.42, 0.3, 0.5, "#f6f1e7"], ["basinC", 2.1, 4.6, 0, 0.42, -8, -7.8, "#f6f1e7"], ["spout", 4.1, 4.6, 1.6, 1.85, -4.4, -3.6, "#ef4d8b"], ["bench", -4.4, -3.7, 0, 0.45, -7.4, -2.6, "#f6f1e7"],
  // the passage: blue on one side, white on the other, beams for a roof
  ["blue", -2.3, -1.9, 0, 2.9, -17.4, -9.4, "#2b56d8"], ["pale", 1.7, 2.1, 0, 2.9, -17.4, -9.4, "#f3ede2"], ...beams,
  // the garden court: orange, violet, white and a tree
  ["orangeL", -6.4, -6, 0, 3.6, -28, -17.4, "#ff6a2b"], ["backL", -6.4, -3.6, 0, 5.2, -28.4, -28, "#7a3fc4"], ["backT", -3.6, -2.2, 2.7, 5.2, -28.4, -28, "#7a3fc4"], ["backR", -2.2, 6.4, 0, 5.2, -28.4, -28, "#7a3fc4"], ["whiteR", 6, 6.4, 0, 4.4, -28, -17.4, "#f6f1e7"], ["nearL", -6.4, -2.3, 0, 3.6, -17.8, -17.4, "#f6f1e7"], ["nearR", 2.1, 6.4, 0, 3.6, -17.8, -17.4, "#f6f1e7"],
  ["planterA", 0.6, 3.4, 0, 0.5, -25.4, -25.15, "#f6f1e7"], ["planterB", 0.6, 3.4, 0, 0.5, -22.85, -22.6, "#f6f1e7"], ["planterC", 0.6, 0.85, 0, 0.5, -25.15, -22.85, "#f6f1e7"], ["planterD", 3.15, 3.4, 0, 0.5, -25.15, -22.85, "#f6f1e7"], ["soil", 0.85, 3.15, 0, 0.38, -25.15, -22.85, "#6a4a34"],
  ["seat", -6, -5.2, 0, 0.45, -27, -20, "#ff6a2b"], ["stepA", -3.9, -1.9, 0, 0.16, -28, -27.5, "#f6f1e7"], ["beyond", -9, 2, 0, 1.1, -33, -32.6, "#f6f1e7"],
];
// The tree is baked as three rough clumps (they only need to stop light and bounce green), then drawn as leaves.
export const CANOPY = [[2, 3.05, -24, 1.12], [1.35, 2.75, -23.6, 0.8], [2.7, 2.7, -24.35, 0.82]]; // x, y, z, radius
export const ATLAS = 512, DENSITY = 7; // texels a metre: the bake holds sky and bounced light only, which is soft

/** Pack every box face into the atlas. Face axis a: 0 x, 1 y, 2 z; s: ±1. Texel centres run edge to edge. */
export function faces() {
  const out = []; BOXES.forEach((b, i) => { const lo = [b[1], b[3], b[5]], hi = [b[2], b[4], b[6]]; for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { if (a === 1 && s < 0 && lo[1] <= 0) continue; const u = (a + 1) % 3, v = (a + 2) % 3, k = b[0] === "floor" ? 0.72 : 1; out.push({ box: i, a, s, u, v, lo, hi, w: Math.max(3, Math.ceil((hi[u] - lo[u]) * DENSITY * k) + 1), h: Math.max(3, Math.ceil((hi[v] - lo[v]) * DENSITY * k) + 1) }); } });
  const order = [...out].sort((a, b) => b.h - a.h || b.w - a.w); let x = 1, y = 1, row = 0; for (const f of order) { if (f.w > ATLAS - 2) f.w = ATLAS - 2; if (x + f.w + 1 > ATLAS) { x = 1; y += row + 1; row = 0; } f.x = x; f.y = y; x += f.w + 1; row = Math.max(row, f.h); if (y + f.h > ATLAS) throw new Error("atlas too small"); } return out;
}
