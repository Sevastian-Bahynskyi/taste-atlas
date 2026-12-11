// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-amphitheater · Amphitheatre (aligncanvas.com, look only). Spec: three tiers of small 4:5 photos on concentric
// arcs (radius 2.5, each tier 12 % wider and 12 % larger so the columns line up), stepping up and back like seats;
// every photo is bent to its own arc and the tier tilts to face the eye. The camera stands inside the bowl (50° lens)
// and sways gently; the rows glide round once in 40 s while a soft band of light sweeps along them. Drag to turn it.
import { run } from "../../runtime.js";
import { alignTile, wrap, sstep, TAU, D2R } from "./_align.js";

const TIERS = 3, R0 = 2.5, SPAN = 84 * D2R, GAPF = 1.1, EYE_Y = -0.12, EYE_Z = R0 * 0.78;
export const tile = alignTile({
  id: "r11-align-amphitheater", name: "Amphitheater: tiers of photos curving round you", kind: "drag",
  feel: "Rows of photos rise in tiers around you like the seats of an amphitheatre, curving on their arcs and gliding round while a soft band of light sweeps along them.",
  tech: "three.js · shared r11 align engine · concentric arcs of concave-bent cards, tiers scaled to the same angular size · camera inside the bowl with a slow sway · light sweep",
  source: { label: "AlignCanvas, Amphitheatre template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "Tiers of photos curving round you", fov: 50, cardH: 0.7, aspect: 0.8, segs: 24, minAsp: 1.2,
    motion: { kind: "flow", speed: 0.45 },
    pitch: () => 0.42,
    fill(E) {
      const dth = (E.w * GAPF) / R0, K = Math.round((2 * SPAN) / dth) + 4, R = [], S = [], Y = [];
      for (let j = 0; j < TIERS; j++) { const s = 1 + j * 0.12; R.push(R0 * s); S.push(s); Y.push(j ? Y[j - 1] + E.h * ((S[j - 1] + s) / 2) * GAPF * 1.06 : 0); }
      const mid = (Y[0] + Y[TIERS - 1]) / 2;
      return { dth, K, tR: R, tS: S, tY: Y.map((y) => y - mid) };
    },
    count: (E) => E.K * TIERS,
    camera(E) { const sw = 0.4 * Math.sin((TAU * E.t) / 40); return { eye: [-sw * 0.2, EYE_Y, EYE_Z], target: [sw * 0.45, EYE_Y * 0.3 + 0.02, -R0] }; },
    layout(i, E, L) {
      const K = E.K, j = Math.floor(i / K), q = i % K, R = E.tR[j], s = E.tS[j], y = E.tY[j];
      const r = wrap(q - E.u + K / 2, K) - K / 2, th = r * E.dth, thW = (K / 2) * E.dth;
      const edge = sstep(thW - 2.3 * E.dth, thW - 0.25 * E.dth, Math.abs(th));
      const ph = th * 1.6 - (TAU * 2 * E.t) / 40 - j * 0.5, st = 0.5 * Math.pow(0.5 + 0.5 * Math.cos(ph), 4);
      L.x = R * Math.sin(th); L.y = y; L.z = -R * Math.cos(th); L.ry = -th; L.rx = 0.85 * Math.atan2(y - EYE_Y, EYE_Z + R); L.s = s;
      L.bend = -1 / (R / s); L.o = 1 - edge; L.b = (1 - 0.3 * 0.45 * sstep(0.2, 1, Math.abs(th) / SPAN)) * (1 + st * 0.1);
      L.img = Math.round(E.u + r) + j * 5;
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
