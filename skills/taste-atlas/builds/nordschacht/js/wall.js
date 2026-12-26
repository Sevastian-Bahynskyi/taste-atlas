// The wall, small and flat: 24 x 20 blocks on a 2D canvas, lit where a lamp is taken. Used beside each concert.
import { taken, place, rng, find, COLS, ROWS } from "./season.js";

/** The colour of one block, 0…255. The same rule as in the hall: thin salt is near white, thicker salt honey, iron takes it to coral, grey beds only dim it. */
export function salt(lamp) {
  const { col, row } = place(lamp), r = rng(lamp * 131)(), u = (col - 11.5) / 11.5, v = (row - 8.5) / 11.5, y = row + 0.5 * Math.sin(col * 0.15 + 0.6);
  const d = 0.12 + 0.42 * (u * u + v * v) + r * 0.42, iron = [0, 0, .95, .25, 0, .1, .85, .7, .15, 0, 0, .1, 0, .05, .2, .9, .75, .1, 0, 0, 0][Math.round(y)] ?? 0, grey = [0, .3, 0, .1, .45, 0, 0, .1, 0, .3, .5, 0, .4, .1, 0, 0, .1, .35, 0, .2, 0][Math.round(y)] ?? 0;
  return [[.56, .60, 1, .9], [.80, 1.5, .965, .84], [1.02, 1.98, .91, .74]].map(([thin, red, base, g]) => Math.round(255 * base * Math.exp(-d * (thin + (red - thin) * iron)) * (1 - grey * 0.55 * g)));
}

const GROUND = "#1c1817", EMPTY = "#352f2d";
/** lifts: how many lifts have hung up their lamps so far (12 = everybody). own: how many of your own lamps are lit. */
export function paintWall(canvas, lit, { yours = [], lifts = 12, own = yours.length } = {}) {
  const dpr = Math.min(3, devicePixelRatio || 1), cell = Math.max(3, Math.round((canvas.clientWidth * dpr) / COLS)), gap = Math.max(1, Math.round(cell * 0.1));
  if (canvas.width !== cell * COLS) { canvas.width = cell * COLS; canvas.height = cell * ROWS; }
  const x = canvas.getContext("2d"), s = cell - gap; x.fillStyle = GROUND; x.fillRect(0, 0, canvas.width, canvas.height);
  for (let n = 1; n <= COLS * ROWS; n++) {
    const { col, row } = place(n), X = col * cell, Y = (ROWS - 1 - row) * cell, mine = yours.indexOf(n), on = lit.has(n) && col < lifts * 2;
    x.fillStyle = mine >= 0 && mine < own ? "#7da2ff" : on ? `rgb(${salt(n)})` : EMPTY; x.fillRect(X, Y, s, s);
    if (on && s > 9) { const g = x.createRadialGradient(X + s / 2, Y + s / 2, 0, X + s / 2, Y + s / 2, s * 0.75); g.addColorStop(0, "rgb(255 250 240 / .5)"); g.addColorStop(1, "rgb(60 30 15 / .28)"); x.fillStyle = g; x.fillRect(X, Y, s, s); } // big enough to see the lamp behind it
  }
  x.globalCompositeOperation = "lighter"; // your lamps also light their neighbours
  for (const n of yours.slice(0, own)) { const { col, row } = place(n), X = (col + 0.5) * cell, Y = (ROWS - 0.5 - row) * cell, g = x.createRadialGradient(X, Y, 0, X, Y, cell * 3.2); g.addColorStop(0, "rgb(110 150 255 / .5)"); g.addColorStop(0.3, "rgb(70 100 255 / .24)"); g.addColorStop(1, "rgb(60 90 255 / 0)"); x.fillStyle = g; x.fillRect(X - cell * 4, Y - cell * 4, cell * 8, cell * 8); }
  x.globalCompositeOperation = "source-over";
}
const calm = matchMedia("(prefers-reduced-motion: reduce)");
/** One lift after another hangs up its lamps; then yours, one at a time. */
export function hangLamps(canvas, lit, yours = [], pace = 60) {
  if (calm.matches) return paintWall(canvas, lit, { yours });
  let k = 0; const step = () => { paintWall(canvas, lit, { yours, lifts: Math.min(12, k), own: Math.max(0, Math.floor((k - 14) / 5)) }); if (k++ < 14 + yours.length * 5) setTimeout(step, pace); }; step();
}
/** Every <canvas data-wall="concert id"> in `scope`, lit when it comes on screen. */
export function walls(scope = document) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); hangLamps(e.target, taken(find(e.target.dataset.wall))); } }), { threshold: 0.6 });
  scope.querySelectorAll("canvas[data-wall]").forEach((c) => { paintWall(c, new Set()); io.observe(c); });
}
