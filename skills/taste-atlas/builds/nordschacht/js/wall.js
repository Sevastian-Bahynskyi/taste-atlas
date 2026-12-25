// The wall, small and flat: 24 x 20 blocks on a 2D canvas, lit where a lamp is taken. Used beside each concert.
import { taken, place, rng, find, COLS, ROWS } from "./season.js";

/** The colour of one block, 0…255. The same rule as in the hall: thin salt is near white, thicker salt honey, iron takes it to coral, grey beds only dim it. */
export function salt(lamp) {
  const { col, row } = place(lamp), r = rng(lamp * 131)(), u = (col - 11.5) / 11.5, v = (row - 8.5) / 11.5, y = row + 0.5 * Math.sin(col * 0.15 + 0.6);
  const d = 0.12 + 0.42 * (u * u + v * v) + r * 0.42, iron = [0, 0, .95, .25, 0, .1, .85, .7, .15, 0, 0, .1, 0, .05, .2, .9, .75, .1, 0, 0, 0][Math.round(y)] ?? 0, grey = [0, .3, 0, .1, .45, 0, 0, .1, 0, .3, .5, 0, .4, .1, 0, 0, .1, .35, 0, .2, 0][Math.round(y)] ?? 0;
  return [[.56, .60, 1, .9], [.80, 1.5, .965, .84], [1.02, 1.98, .91, .74]].map(([thin, red, base, g]) => Math.round(255 * base * Math.exp(-d * (thin + (red - thin) * iron)) * (1 - grey * 0.55 * g)));
}

export function paintWall(canvas, lit, yours = new Set()) {
  const dpr = Math.min(3, devicePixelRatio || 1), cell = Math.max(3, Math.round((canvas.clientWidth * dpr) / COLS)), gap = Math.max(1, Math.round(cell * 0.12));
  canvas.width = cell * COLS; canvas.height = cell * ROWS;
  const x = canvas.getContext("2d");
  x.fillStyle = "#1c1817"; x.fillRect(0, 0, canvas.width, canvas.height);
  for (let n = 1; n <= COLS * ROWS; n++) {
    const { col, row } = place(n);
    const X = col * cell, Y = (ROWS - 1 - row) * cell, s = cell - gap;
    x.fillStyle = yours.has(n) ? "#7da2ff" : lit.has(n) ? `rgb(${salt(n)})` : "#352f2d";
    x.fillRect(X, Y, s, s);
  }
}
/** Every <canvas data-wall="concert id"> in `scope`, painted when it comes near the screen. */
export function walls(scope = document) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); paintWall(e.target, taken(find(e.target.dataset.wall))); } }), { rootMargin: "300px" });
  scope.querySelectorAll("canvas[data-wall]").forEach((c) => io.observe(c));
}
