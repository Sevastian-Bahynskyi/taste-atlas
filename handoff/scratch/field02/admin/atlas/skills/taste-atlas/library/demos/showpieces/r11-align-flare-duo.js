// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-flare-duo · Flare Duo (aligncanvas.com, look only). Spec: one wide 9:5 card nearly filling a quiet framed
// page (small mono labels in the corners, a soft contact shadow). Every 1.5 s the next picture wipes in from the left
// in 0.65 s (slow start, fast middle, soft stop): its leading edge flares, swelling up to 16 % taller and lifting
// toward you over the last third of the card, darkening into a rim with a hairline of light; the flare relaxes
// after it lands. Drag sideways to scrub the wipe; it springs to the nearest picture.
import { run } from "../../runtime.js";
import { alignTile, damp } from "./_align.js";

// flare amounts: fIn on the incoming card (rises as it starts to move), fRest on the card that has landed (it takes
// over fIn at the hand-off, so nothing jumps, and relaxes from there)
let fIn = 0, fRest = 0, fRestV = 0, lastIdx = null;
export const tile = alignTile({
  id: "r11-align-flare-duo", name: "Flare duo: a wide card wiped by a flaring edge", kind: "drag",
  feel: "A wide card on a quiet framed page; the next picture wipes across it from the left, its leading edge flaring up and toward you like a bent sheet of glass, then relaxing as it lands.",
  tech: "three.js · shared r11 align engine · wipe with a vertex-shader flare at the leading edge (swell, lift, rim shade, stretch, soften) · step motion · contact shadow",
  source: { label: "AlignCanvas, Flare Duo template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A wide card with a flaring wipe", fov: 30, cardH: 1.18, aspect: 1.8, segs: 120, shadow: 0.3, minAsp: 1.3, back: 1, depth: false, // two cards at one depth, ordered by hand
    motion: { kind: "step", hold: 0.85, move: 0.65, ease: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) },
    pitch: (E) => E.w * 0.9,
    setup(host) { fIn = 0; fRest = 0; fRestV = 0; lastIdx = null; host.insertAdjacentHTML("beforeend", '<span class="lab tl"><b></b>Studio Nord</span><span class="lab tr">Selected work</span><span class="lab bl">2026</span><span class="lab br">Plates 01–10</span>'); },
    count: () => 2,
    frame(E) {
      const idx = Math.floor(E.u), f = E.u - idx, dt = E.dt || 0.016;
      if (lastIdx !== null && idx !== lastIdx) { fRest = idx > lastIdx ? fIn : 0; fRestV = 0; fIn = 0; } // hand-off: the landed card keeps the flare
      lastIdx = idx;
      fIn = f > 0.001 ? damp(fIn, Math.min(1, f * 12), 18, dt) : damp(fIn, 0, 6, dt);
      const w = 3.2; fRestV += (-w * w * fRest - 2 * w * fRestV) * dt; fRest += fRestV * dt; // relaxes from rest, no kink
    },
    layout(i, E, L) {
      const idx = Math.floor(E.u), f = E.u - idx;
      // the edge eases all the way to the card's end (stopping early made the motion halt); the covered card shows only
      // its uncovered part, so the two cards' antialiased outlines never stack and nothing changes at the hand-off
      const e = f, landed = e >= 0.999;
      if (i === 0) { L.img = landed ? idx + 1 : idx; L.flare = landed ? fIn : fRest; L.from = landed || f <= 0.001 ? 0 : Math.max(0, e - 0.02); L.order = 0; }
      else { L.img = idx + 1; L.eu = e; L.flare = fIn; L.order = 2; L.shadow = 0; L.o = f > 0.001 && !landed ? 1 : 0; }
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
