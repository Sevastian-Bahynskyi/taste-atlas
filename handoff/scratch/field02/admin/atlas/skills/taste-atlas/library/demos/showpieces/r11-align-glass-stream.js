// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-glass-stream · Glass Stream (aligncanvas.com, look only). Spec: three columns of 4:5 photos (each 31 % of
// the frame tall, 8 % gaps); the outer columns rise while the middle one falls, offset by half a card, about a
// quarter card a second. Top and bottom rims are glass (20 %), so the streams pour into it from both ends.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade, slotId } from "./_align.js";

const GAP = 1.08, COLS = 3;
export const tile = alignTile({
  id: "r11-align-glass-stream", name: "Glass stream: three columns streaming opposite ways through glass", kind: "scroll",
  feel: "Three columns of photos stream in opposite directions and pour into liquid glass at the top and bottom of the frame.",
  tech: "three.js · shared r11 align engine · columns with alternating direction and half-card offset · top and bottom edge glass",
  source: { label: "AlignCanvas, Glass Stream template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "Three columns of photos streaming", fov: 30, cardH: 0.62, aspect: 0.8, axis: "y",
    glass: { t: 1, b: 1, w: 0.2, refr: 0.75, bulge: 0.35, disp: 0.85, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.28 },
    pitch: (E) => E.h * GAP,
    fill: (E) => ({ rows: 2 * Math.ceil(E.vy / (E.h * GAP)) + 5 }),
    count: (E) => E.rows * COLS,
    layout(i, E, L) {
      const col = i % COLS, row = Math.floor(i / COLS), odd = col % 2, dir = odd ? -1 : 1;
      const r = rel(row + odd * 0.5, E.u * dir, E.rows);
      L.x = (col - 1) * E.w * 1.1; L.y = -r * E.h * GAP; L.o = edgeFade(r, E.rows); L.img = slotId(r, -E.u * dir, odd * 0.5) * 3 + col * 7; // never round the half-card offset
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
