// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-masonry · Masonry (aligncanvas.com, look only). Spec: three columns of photos with mixed shapes (4:5, 5:4,
// 7:10, square, repeating in a different order per column); neighbouring columns drift in opposite directions at
// about a third of a card a second, and every column melts into the glass at the top and bottom (20 %).
import { run } from "../../runtime.js";
import { alignTile, wrap, clamp } from "./_align.js";

const SHAPES = [0.8, 1.25, 0.7, 1], COLS = 3, PER = 8, GAPF = 0.07;
export const tile = alignTile({
  id: "r11-align-masonry", name: "Masonry: mixed-shape columns drifting opposite ways", kind: "scroll",
  feel: "Columns of photos in mixed shapes drift in opposite directions and melt into glass at the top and bottom.",
  tech: "three.js · shared r11 align engine · per-card size and crop (cover) · columns wrap on their own summed heights · top and bottom edge glass",
  source: { label: "AlignCanvas, Masonry template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "Columns of photos in mixed shapes", fov: 30, cardH: 0.62, aspect: 0.8, axis: "y",
    glass: { t: 1, b: 1, w: 0.2, refr: 0.65, bulge: 0.3, disp: 0.85, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.3 },
    pitch: (E) => E.w * 1.15,
    fill(E) { // each column: PER cards, heights from SHAPES; the loop is the sum of those heights
      const cols = [];
      for (let c = 0; c < COLS; c++) { let cum = 0; const cards = []; for (let k = 0; k < PER; k++) { const h = E.w / SHAPES[(k + c * 3) % 4]; cards.push({ y: cum + h / 2, h }); cum += h + E.w * GAPF; } cols.push({ cards, total: cum }); }
      return { cols };
    },
    count: () => COLS * PER,
    layout(i, E, L) {
      const c = i % COLS, k = Math.floor(i / COLS), col = E.cols[c], card = col.cards[k], dir = c % 2 ? -1 : 1;
      const y = wrap(card.y + E.u * dir * E.w * 1.15 + c * E.w * 0.6, col.total) - col.total / 2;
      L.x = (c - 1) * E.w * (1 + GAPF * 1.5); L.y = y; L.h = card.h; L.img = k * 3 + c;
      L.o = clamp((col.total / 2 - Math.abs(y)) / (card.h * 0.5));
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
