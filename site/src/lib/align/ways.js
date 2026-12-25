// Every gallery and carousel way the section shows, one at a time and full size, in six families, and how each one is
// mounted and moved by the page scroll. Three kinds:
//   align  the AlignCanvas layouts (and five r4 demos rebuilt on the same cards: Tilted drum, Cover flow, Barrel
//          marquee, Sphere index, Spline walk):
//          one shared WebGL engine (engine.js) with the Carousel Review's pictures (pics.js) and its glass rims
//   lib    the Bent arc demo from the atlas library, mounted at full size
//   own    built here: the accordion (kit photos) and the spiral slot (lib/spiral/spiral.js, built in its own worktree)
// A mounted way is { frame(now, dt), drive(q, dq, dt), destroy() }: q is 0..1 through the way's stretch of the page.
import { SHORT } from "../page.js";
import { mount as bendArc } from "./lib/r10-bend-arc.js";
import { mountSpiral } from "../spiral/spiral.js";
import arch1 from "../../assets/kit/arch-1.webp";
import nature1 from "../../assets/kit/nature-1.webp";
import nature2 from "../../assets/kit/nature-2.webp";
import portrait1 from "../../assets/kit/portrait-1.webp";
import portrait4 from "../../assets/kit/portrait-4.webp";
import product1 from "../../assets/kit/product-1.webp";
import texture1 from "../../assets/kit/texture-1.webp";

window.__libNoCue = true; // the page scroll drives the library demos: no "Scroll" chip inside them

export const FAMS = [
  { id: "ring", name: "Rings" },
  { id: "globe", name: "Globes" },
  { id: "wall", name: "Walls" },
  { id: "stream", name: "Streams" },
  { id: "step", name: "Steps" },
  { id: "depth", name: "Depth and focus" },
];

// [id, name, family, line, tone, how]. how: { align: preset id, span: cards a stretch } | { lib, mount } | { own }
// Two of each family on a desktop, the first of them on touch devices. The skill's cards page keeps every one.
const SHOWN = SHORT ? ["glass-carousel", "sphere-index", "twist-band", "bent-marquee", "glass-gallery", "accordion"]
  : ["glass-carousel", "cover-flow", "sphere-index", "spiral", "tilt-grid", "twist-band", "bent-marquee", "orb-marquee", "glass-gallery", "flip-trio", "spline-walk", "accordion"];
const L = (align, span = 2.4) => ({ kind: "align", align, span });
export const WAYS = [
  ["glass-carousel", "Glass carousel", "ring", "A ring of curved cards turns around you; the side cards swing close and melt.", "light", L("glass-carousel", 2)],
  ["amphitheatre", "Amphitheatre", "ring", "Tiers of work rise around you like seats, a soft band of light sweeping along.", "light", L("amphitheatre", 3)],
  ["tilted-drum", "Tilted drum", "ring", "One strip of cards wraps a tilted drum, so every picture really curves away.", "light", L("tilted-drum", 3)],
  ["cover-flow", "Cover flow", "ring", "Each sleeve swings forward, faces you and settles above its reflection.", "light", L("cover-flow", 3)],
  ["barrel-marquee", "Barrel marquee", "ring", "Posters wrap around a barrel. Scroll faster and the colours blur at the edges.", "light", L("barrel-marquee", 3)],
  ["bend-arc", "Bent arc", "ring", "Wide project frames wrap a drum that curves away; a push throws it and it settles on one.", "dark", { kind: "lib", mount: bendArc, bg: "#0b0b0c" }],
  ["sphere-index", "Sphere index", "globe", "Plates ride a slowly turning sphere; the one facing you swells and gets named.", "light", L("sphere-index", 3)],
  ["spiral", "Spiral gallery", "globe", "Round pictures ride two rings turning opposite ways and smear into colour at the edge.", "light", { kind: "own", own: "spiral", bg: "#ffffff" }],
  ["tilt-grid", "Tilt grid", "wall", "An endless wall laid back like a table top, bent into glass at all four edges.", "light", L("tilt-grid", 2.2)],
  ["masonry", "Masonry", "wall", "Columns of mixed shapes drift opposite ways and melt at top and bottom.", "light", L("masonry", 2)],
  ["glass-stream", "Glass stream", "wall", "Three columns stream against each other and pour into glass at both ends.", "light", L("glass-stream", 2)],
  ["twist-band", "Twist band", "wall", "Rows ride up a band that twists like a ribbon, shading as they turn.", "light", L("twist-band", 3)],
  ["bent-marquee", "Bent marquee", "stream", "Two ribbons wrap unseen cylinders, cross in an X and run opposite ways.", "light", L("marquee", 4)],
  ["crossfire", "Crossfire", "stream", "Four lanes cross at different depths and stream past each other.", "light", L("crossfire", 3)],
  ["melt-row", "Melt row", "stream", "A row glides sideways and melts into deep, milky glass at both sides.", "light", L("melt-row", 2.4)],
  ["orb-marquee", "Orb marquee", "stream", "Round plates glide through; thin glass pulls each into a rainbow smear.", "light", L("orb-marquee", 3)],
  ["glass-feed", "Glass feed", "stream", "One column rises like a phone feed and swells as it enters and leaves.", "light", L("glass-feed", 2.4)],
  ["glass-gallery", "Glass gallery", "step", "A clean row steps along while the frame's rims bend it like thick liquid glass.", "light", L("glass-gallery", 3)],
  ["side-push", "Side push", "step", "Each new plate shoves the last off the frame with a quick motion blur.", "light", L("side-push", 3)],
  ["flip-trio", "Flip trio", "step", "Three cards step along, each flipping round as it takes the middle.", "light", L("flip-trio", 3)],
  ["flare-duo", "Flare duo", "step", "One wide plate on a quiet page; the next wipes in on a flaring edge.", "light", L("flare-duo", 3)],
  ["spline-walk", "Spline walk", "depth", "A camera walks a looping path between pictures, leaning into the bends.", "light", L("spline-walk", 3)],
  ["accordion", "Accordion", "depth", "One panel takes the room, the others thin to slats, and its name turns upright.", "light", { kind: "own", own: "accordion", bg: "#ecebe6" }],
].filter(([id]) => SHOWN.includes(id)).map(([id, name, fam, line, tone, how], i) => ({ id, name, fam, line, tone, i, ...how }));

/* ---------------- mounting ---------------- */

/**
 * Mount way w into el (an empty, full-frame, absolutely placed box). Resolves to { frame, drive, destroy }.
 * ctx: { reduced, W, H }.
 */
export async function mountWay(w, el, ctx) {
  el.style.background = w.bg || "";
  if (w.kind === "lib") return mountLib(w, el, ctx);
  if (w.own === "spiral") return mountSpiralWay(w, el, ctx);
  if (w.own === "accordion") return mountAccordion(w, el, ctx);
  throw new Error("ways: nothing mounts " + w.id);
}

async function mountLib(w, el, { reduced }) {
  const d = await w.mount(el, { reduced, external: true });
  const api = d.api;
  let v = 0;
  return {
    frame(now) { d.frame(now); },
    drive(q, dq, dt) {
      // reduced motion: a still frame (the middle of its run), nothing scrubbed
      if (reduced) { api.drive.dp = 0; api.drive.v = 0; api.drive.p = 0.5; return; }
      api.drive.p = q; api.drive.dp = dq; v += ((dt > 0 ? dq / dt : 0) - v) * Math.min(1, dt * 10); api.drive.v = v;
      api.drive.hold = q > 0.42 && q < 0.95;
    },
    destroy() { d.destroy(); },
  };
}

async function mountSpiralWay(w, el, { reduced }) {
  const sp = mountSpiral(el, { headline: null, button: null, reduced }); // only the spiral: no words, no button
  sp.setActive(true);
  return { frame() {}, drive(q) { sp.setProgress(q); }, destroy() { sp.setActive(false); sp.destroy(); } };
}

// ---- the accordion: six kit photos; the open panel follows the scroll, its name turns upright as it opens
const ACC = [["Pink dunes", "Landscape", nature1], ["Orange wall", "Portrait", portrait4], ["Balconies", "Architecture", arch1], ["Travertine", "Product", product1], ["Pine valley", "Landscape", nature2], ["Bloom", "Still life", texture1], ["Studio, Ines", "Portrait", portrait1]];
function mountAccordion(w, el, { reduced }) {
  const n = ACC.length;
  el.insertAdjacentHTML("beforeend", `<div class="ways-acc"><p class="ways-acc-cap"><span>Selected work</span><span>2024 — 2026</span></p><div class="ways-acc-row">${ACC.map(([t, k, src], i) => `
    <figure class="ways-acc-p" style="--img:url(${src})"><span class="ways-acc-n">${String(i + 1).padStart(2, "0")}</span><figcaption><b>${t}</b><i>${k}</i></figcaption><span class="ways-acc-v" aria-hidden="true">${t}</span></figure>`).join("")}</div></div>`);
  const root = el.lastElementChild, ps = [...root.querySelectorAll(".ways-acc-p")];
  let pos = 0, tgt = 0, last = -1;
  const lay = () => {
    if (Math.abs(pos - last) < 1e-4) return; last = pos;
    ps.forEach((p, i) => {
      const d = Math.min(1, Math.abs(i - pos)), open = 1 - d * d * (3 - 2 * d);
      p.style.flexGrow = (0.32 + 5.2 * open).toFixed(3);
      p.style.setProperty("--o", open.toFixed(3));
    });
  };
  lay();
  return {
    frame(now, dt) { pos = reduced ? tgt : pos + (tgt - pos) * Math.min(1, dt / 1000 * 9); lay(); },
    drive(q) { tgt = reduced ? Math.round(q * (n - 1)) : q * (n - 1); },
    destroy() { root.remove(); },
  };
}
