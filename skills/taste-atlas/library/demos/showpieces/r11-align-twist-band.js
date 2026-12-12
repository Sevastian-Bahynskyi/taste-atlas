// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-twist-band · Twist Band (aligncanvas.com, look only). Spec: three columns of wide 13:10 screens ride up a
// band that curves away at its sides (a cylinder of curvature 0.6) and twists like a ribbon: the twist angle is
// 1.15·sin(1.1·y + 0.4), so each row turns as it climbs, shading as it turns from you. The whole band leans 9° and
// tips 6° toward you. Rows rise about one every five seconds; drag up or down to run it.
import { run } from "../../runtime.js";
import { alignTile, wrap, clamp, slotId } from "./_align.js";

const COLS = 3, GAPF = 1.06, K = 0.625;
export const tile = alignTile({
  id: "r11-align-twist-band", name: "Twist band: rows of screens up a twisting ribbon", kind: "scroll",
  feel: "Rows of screens ride up a curved band that twists like a ribbon in the air, each row turning and shading as it climbs.",
  tech: "three.js · shared r11 align engine · cards bent onto a band, the band twisted by a sine of height · leaning group pose · turn shading",
  source: { label: "AlignCanvas, Twist Band template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A twisting band of screens", fov: 30, cardH: 0.44, aspect: 1.3, axis: "y", pose: { rz: -9, rx: 6 }, segs: 24,
    motion: { kind: "flow", speed: 0.2 },
    pitch: (E) => E.h * GAPF,
    fill: (E) => ({ rows: Math.ceil((E.vy * 2 + E.h * 3) / (E.h * GAPF)) + 1 }),
    count: (E) => E.rows * COLS,
    layout(i, E, L) {
      const c = i % COLS, r = Math.floor(i / COLS), v = wrap(r + E.u, E.rows) - E.rows / 2 + 0.5, y = v * E.h * GAPF;
      const th = 1.15 * Math.sin(y * 1.1 + 0.4), xl = (c - (COLS - 1) / 2) * E.w * GAPF, g = xl * K;
      const x = Math.sin(g) / K, z = (Math.cos(g) - 1) / K, ct = Math.cos(th), st = Math.sin(th);
      L.x = x * ct + z * st; L.y = y; L.z = -x * st + z * ct; L.ry = g + th; L.bend = K; L.b = 0.78 + 0.22 * Math.cos(g + th);
      L.o = clamp((E.rows / 2 - Math.abs(v)) * 1.2); L.img = slotId(wrap(r + E.u, E.rows), E.u) * COLS + c;
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
