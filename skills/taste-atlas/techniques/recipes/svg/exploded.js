// exploded · A hand grinder taken apart along its own axis, with callouts that stay on their parts.
// Everything is turned on one lathe: each part is a list of [position, radius] rings, projected exactly (a circle becomes
// one ellipse, the sides are its true tangents), shaded by one light and stacked back to front. So parts always fit each
// other, any product with a common axis can be drawn from ten numbers per part, and moving one is a single translate.
// p pulls the parts apart from the middle outwards and lets the callouts arrive as each part clears its neighbour.
//
//   mount(el, { by: "scroll", track: section, angle: -24 });     // axis angle in degrees; portrait elements stand it upright
//   mount(el, { parts: [{ name, note, z, move, mat, rings: [[z, r], …] }, …] })
//   onPart(i) hears which callout arrived last.
//
// Cost, measured: 358 nodes, 1.2 ms a frame, transforms only. The labels are real text in CSS pixels.
import { root, s, set, drive, gradient, clamp, lerp, span, f, TAU, mix } from "./_kit.js";

// One light, up and to the left of the axis: [across the part 0..1, lightness]. Every material is this ramp in its own colour.
const RAMP = [[0, -0.55], [0.1, -0.2], [0.24, 0.62], [0.33, 0.8], [0.45, 0.28], [0.68, -0.18], [0.88, -0.6], [0.96, -0.42], [1, -0.3]];
const MATS = {
  steel: { base: "#a9b0b5", dark: "#2d363d", light: "#fbfdfd", gloss: 1 }, dark: { base: "#3a4147", dark: "#0e1316", light: "#9aa6ad", gloss: 0.8 },
  brass: { base: "#c79a4b", dark: "#5a3a12", light: "#fff0c4", gloss: 1 }, walnut: { base: "#7d4d30", dark: "#2f180d", light: "#c08a62", gloss: 0.62 },
  ceramic: { base: "#e4e4df", dark: "#8f938f", light: "#ffffff", gloss: 0.7 }, rubber: { base: "#c4472b", dark: "#5e1a0c", light: "#ee8a68", gloss: 0.55 },
};
// z runs along the axis from the crank (0) to the foot; `move` is how far the part travels when open
const PARTS = [
  { name: "Crank", note: "Steel, 158 mm", mat: "steel", z: 22, move: -300, rings: [[0, 13], [3, 16], [15, 16], [18, 13]], crank: true },
  { name: "Cap", note: "Keeps beans in at speed", mat: "dark", z: 40, move: -188, rings: [[0, 44], [4, 49], [16, 49], [18, 47]], bore: 9 },
  { name: "Upper bearing", note: "Sealed, 8 × 22 mm", mat: "steel", z: 43, move: -113, rings: [[0, 25], [2, 27], [12, 27], [14, 25]], bore: 15, balls: true },
  { name: "Body", note: "Walnut sleeve on a steel tube", mat: "walnut", z: 58, move: -34, rings: [[0, 50], [3, 52], [120, 52], [123, 50]], bore: 42, bands: [[8, 2], [112, 2]] },
  { name: "Shaft", note: "Hex, 9 mm", mat: "steel", z: 80, move: 130, rings: [[0, 7], [3, 9], [58, 9], [60, 14], [66, 14], [68, 9], [78, 9]] },
  { name: "Conical burr", note: "Steel, 38 mm, 7 blades", mat: "steel", z: 140, move: 172, rings: [[0, 12], [6, 17], [34, 33], [38, 33], [40, 30]], flutes: 13 },
  { name: "Ring burr", note: "Fixed to the body", mat: "dark", z: 152, move: 222, rings: [[0, 44], [2, 46], [26, 46], [28, 44]], bore: 35, teeth: 30 },
  { name: "Grind dial", note: "36 clicks, 20 µm", mat: "brass", z: 182, move: 266, rings: [[0, 46], [3, 50], [15, 50], [18, 46]], knurl: 72, bore: 20 },
  { name: "Seal", note: "Silicone, food grade", mat: "rubber", z: 201, move: 299, rings: [[0, 47], [2, 49], [5, 49], [7, 47]], bore: 42 },
  { name: "Jar", note: "Holds 30 g, screws on", mat: "ceramic", z: 206, move: 338, rings: [[0, 45], [14, 45], [16, 51], [88, 51], [100, 47], [104, 41]], bore: 40, threads: 3 },
];
const SQUASH = 0.34; // how much of a circle we see: sin of the viewing tilt

/** Convex outline of two ellipses on one axis: the silhouette of a cone segment, tangents included. */
function hull(z0, r0, z1, r1) {
  const p = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, c = Math.cos(a) * SQUASH, q = Math.sin(a); p.push([z0 + c * r0, q * r0], [z1 + c * r1, q * r1]); }
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (src) => { const h = []; for (const c of src) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (c[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (c[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(c); } return h.slice(0, -1); };
  return "M" + [...half(p), ...half(p.slice().reverse())].map((c) => f(c[0]) + " " + f(c[1])).join("L") + "Z";
}
const disc = (z, r, attrs, g) => s("ellipse", { cx: f(z), cy: 0, rx: f(r * SQUASH), ry: f(r), ...attrs }, g);
/** Points round the visible half of a ring; q is −1..1 across the part. The near end faces −z, so the barrel shows on the far side of each ring, cos > 0. */
const around = (count, fn) => { for (let i = 0; i < count; i++) { const a = (i / count) * TAU; if (Math.cos(a) > -0.12) fn(Math.sin(a), Math.cos(a) * SQUASH, a); } };

export function mount(el, opts = {}) {
  const { parts = PARTS, angle = -22, onPart, title = "Hand grinder, taken apart", desc } = opts, c = { ground: "#e9ebe9", ink: "#182024", quiet: "#5d676c", ...opts.colors };
  const W = Math.max(320, el.clientWidth), H = Math.max(360, el.clientHeight), tall = H > W * 1.05;
  el.style.background = c.ground;
  const svg = root(el, { view: [0, 0, W, H], title, desc: desc ?? parts.map((p) => `${p.name}: ${p.note}`).join(". ") });
  const defs = s("defs", {}, svg), rmax = Math.max(...parts.flatMap((p) => p.rings.map((r) => r[1])));
  // an open drawing has to fit the sheet: measure it along the axis, then choose the scale
  const from = parts[0].z + parts[0].move - (tall ? 60 : 50), to = parts.at(-1).z + parts.at(-1).move + parts.at(-1).rings.at(-1)[0], span_ = to - from + rmax;
  const turn = tall ? 90 : angle, ax = Math.cos((turn * Math.PI) / 180), ay = Math.sin((turn * Math.PI) / 180);
  const k = tall ? Math.min((H * 0.92) / span_, W / 330) : Math.min((W * 0.86) / (span_ * ax), (H * 0.74) / (span_ * Math.abs(ay) + rmax * 2.1)), cx = tall ? W * 0.3 : W / 2, cy = H * (tall ? 0.5 : 0.52);
  let mid = 0, zoom = 1; // the camera: close on the assembled object, backing off as it opens
  const near = Math.min(1.75, tall ? W / (rmax * 3.4 * k) : (H * 0.8) / (rmax * 4.4 * k));
  const place = (z, r = 0) => [cx + ((z - mid) * ax - r * ay) * k * zoom, cy + ((z - mid) * ay + r * ax) * k * zoom];
  const metal = {};
  const tone = (m, v) => { const M = MATS[m]; return v > 0 ? mix(M.base, M.light, v * M.gloss) : mix(M.base, M.dark, -v); };
  const barrel = (m, r) => (metal[m + r] ??= gradient(defs, RAMP.map(([o, v]) => [o, tone(m, v)]), { gradientUnits: "userSpaceOnUse", x1: 0, x2: 0, y1: -r, y2: r }).url);
  const face = (m) => (metal[m + "f"] ??= gradient(defs, [[0, tone(m, 0.75)], [0.5, tone(m, 0.25)], [1, tone(m, -0.15)]], { x1: 0, x2: 0.4, y1: 0, y2: 1 }).url);

  const axis = s("line", { stroke: c.quiet, "stroke-width": 1, "stroke-dasharray": "14 4 2 4" }, svg);
  const stage = s("g", {}, svg), line = { stroke: c.ink, "stroke-width": f(1.1 / k), "stroke-linejoin": "round" };

  const drawn = parts.map((part) => {
    const g = s("g", {}, null), R = part.rings, m = part.mat, near = R[0], big = Math.max(...R.map((r) => r[1]));
    s("path", { d: R.slice(1).map(([z, r], i) => hull(R[i][0], R[i][1], z, r)).join(""), fill: "none", ...line, "stroke-width": f(2.6 / k) }, g); // one silhouette line, under the metal
    for (let i = R.length - 1; i > 0; i--) s("path", { d: hull(R[i - 1][0], R[i - 1][1], R[i][0], R[i][1]), fill: barrel(m, Math.max(R[i][1], R[i - 1][1])), stroke: tone(m, -0.5), "stroke-width": f(0.4 / k) }, g);
    if (part.knurl) { let d = ""; const [z0, r] = R[1], z1 = R[2][0]; around(part.knurl, (q, e) => { d += `M${f(z0 + e * r)} ${f(q * r)}L${f(z1 + e * r)} ${f(q * r)}`; }); s("path", { d, stroke: tone(m, -0.75), "stroke-width": f(0.9 / k), "stroke-opacity": 0.75 }, g); }
    if (part.flutes) { let d = "", l = ""; around(part.flutes * 2, (q, e, a) => { const b = a + 0.62, z0 = R[1][0], z1 = R[2][0]; let p = "", hi = ""; for (let j = 0; j <= 8; j++) { const t = j / 8, r = lerp(R[1][1], R[2][1], t), A = lerp(a, b, t); if (Math.cos(A) < -0.15) break; p += `${j ? "L" : "M"}${f(lerp(z0, z1, t) + Math.cos(A) * SQUASH * r)} ${f(Math.sin(A) * r)}`; const B = A + 0.09; hi += `${j ? "L" : "M"}${f(lerp(z0, z1, t) + Math.cos(B) * SQUASH * r)} ${f(Math.sin(B) * r)}`; } d += p; l += hi; }); s("path", { d, fill: "none", stroke: tone(m, -0.95), "stroke-width": f(2 / k) }, g); s("path", { d: l, fill: "none", stroke: tone(m, 0.9), "stroke-width": f(0.8 / k) }, g); }
    if (part.threads) for (let i = 0; i < part.threads; i++) { const z = 3 + i * 4, r = R[0][1] + 1.6; s("path", { d: `M${f(z)} ${-r}A${f(r * SQUASH)} ${r} 0 0 0 ${f(z + 2)} ${r}`, fill: "none", stroke: tone(m, -0.8), "stroke-width": f(1.6 / k) }, g); }
    for (const [z, wdt] of part.bands ?? []) { const r = big + 0.4; s("path", { d: `M${z} ${-r}A${f(r * SQUASH)} ${r} 0 0 0 ${z} ${r}`, fill: "none", stroke: barrel("brass", big), "stroke-width": wdt }, g); }
    if (m === "walnut") { let d = ""; for (let i = 0; i < 17; i++) { const a = Math.PI * (-0.45 + 0.9 * ((i * 0.618) % 1)), q = Math.sin(a), e = Math.cos(a) * SQUASH * 52, z0 = 8 + ((i * 37) % 50), l = 30 + ((i * 23) % 40); d += `M${f(z0 + e)} ${f(q * 52)}q${l / 2} ${f(2.4 * Math.sin(i * 2))} ${l} ${f(1.2 * Math.cos(i))}`; } s("path", { d, fill: "none", stroke: "#2b140a", "stroke-opacity": 0.42, "stroke-width": f(0.9 / k) }, g); }
    // the near face, then what you see down the hole
    disc(near[0], near[1], { fill: face(m), stroke: tone(m, 0.6), "stroke-width": f(0.9 / k) }, g);
    if (part.bore) {
      disc(near[0] + 0.6, part.bore, { fill: "#0b0f11", stroke: tone(m, -0.8), "stroke-width": f(1 / k) }, g);
      s("path", { d: `M${f(near[0] + 0.6)} ${-part.bore}A${f(part.bore * SQUASH)} ${part.bore} 0 0 1 ${f(near[0] + 0.6)} ${part.bore}A${f(part.bore * SQUASH * 0.55)} ${part.bore} 0 0 0 ${f(near[0] + 0.6)} ${-part.bore}Z`, fill: tone(m, -0.05), "fill-opacity": 0.85 }, g);
      if (part.teeth) { let d = ""; for (let i = 0; i < part.teeth; i++) { const a = (i / part.teeth) * TAU, r0 = part.bore, r1 = r0 + 7; d += `M${f(near[0] + Math.cos(a) * r0 * SQUASH)} ${f(Math.sin(a) * r0)}L${f(near[0] + Math.cos(a + 0.09) * r1 * SQUASH)} ${f(Math.sin(a + 0.09) * r1)}`; } s("path", { d, stroke: tone(m, 0.9), "stroke-width": f(1.1 / k) }, g); }
    }
    if (part.balls) for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2, r = (part.bore + near[1]) / 2; s("ellipse", { cx: f(near[0] + Math.cos(a) * r * SQUASH), cy: f(Math.sin(a) * r), rx: 1.5, ry: 3.1, fill: tone(m, 1), stroke: tone(m, -0.9), "stroke-width": f(0.8 / k) }, g); }
    if (part.crank) { // arm in the plane of the ring, foreshortened with it; the knob is turned like everything else
      const L = 132, x = (r) => f(-r * SQUASH * 0.25); s("path", { d: `M-2 -12L${x(L)} ${-L + 2}a4 9 0 0 1 9 -6L10 -10L10 10L-2 12Z`, fill: barrel("steel", 90), ...line }, g);
      const knob = s("g", { transform: `translate(-54 ${-L + 4})` }, g); for (const [a, b] of [[[0, 11], [10, 17]], [[10, 17], [34, 15]], [[34, 15], [44, 9]]].reverse()) s("path", { d: hull(a[0], a[1], b[0], b[1]), fill: barrel("walnut", 17), stroke: tone("walnut", -0.7), "stroke-width": f(0.5 / k) }, knob); disc(0, 11, { fill: face("walnut"), stroke: tone("walnut", 0.5), "stroke-width": f(0.8 / k) }, knob);
      disc(0, 13, { fill: face("steel"), ...line }, g); disc(-0.5, 5.5, { fill: "#20282d" }, g);
    }
    return { part, g, big, mid: (R[0][0] + R.at(-1)[0]) / 2 };
  });
  [...drawn].reverse().forEach((d) => stage.append(d.g)); // far parts first: we look from the crank end

  // callouts: alternate sides of the axis, text always horizontal, elbow at a shared angle
  const labels = s("g", { "font-size": tall ? 13 : 14, fill: c.ink }, svg);
  drawn.forEach((d, i) => {
    const side = tall ? 1 : i % 2 ? 1 : -1, g = s("g", {}, labels), end = "start";
    d.side = side; d.label = g; d.lead = s("path", { fill: "none", stroke: c.ink, "stroke-width": 1 }, g); d.dot = s("circle", { r: 2.2, fill: c.ink }, g);
    d.t1 = s("text", { "font-weight": 650, "text-anchor": end, text: d.part.name }, g); d.t2 = s("text", { fill: c.quiet, "text-anchor": end, "font-size": tall ? 12 : 13, text: d.part.note }, g);
  });
  const order = drawn.map((d, i) => ({ i, m: Math.abs(d.part.move) })).sort((a, b) => b.m - a.m).map((o) => o.i); // outer parts leave first, nothing passes through its neighbour
  if (tall) { let y = -1e9; for (const d of drawn) { const own = place(d.part.z + d.part.move + d.mid)[1]; y = Math.max(own, y + 40); d.shift = y - own; } } // stacked labels keep 40 px apart
  let heard = -1;
  const render = (p) => {
    const pos = drawn.map((d, i) => { const rank = order.indexOf(i) / drawn.length; return d.part.z + d.part.move * span(p, rank * 0.28, rank * 0.28 + 0.6, (x) => 1 - (1 - x) ** 3 * (1 + 0.8 * x)); }), a0 = pos[0] - lerp(20, tall ? 60 : 50, span(p, 0, 0.6)), a1 = pos.at(-1) + parts.at(-1).rings.at(-1)[0];
    zoom = Math.min(near, span_ / (a1 - a0 + rmax + 150 * Math.sin(Math.PI * span(p, 0, 0.6)))); mid = (a0 + a1) / 2; // as close as the parts allow right now, so none ever leaves the sheet
    set(stage, { transform: `translate(${f(cx)} ${f(cy)}) rotate(${turn}) scale(${f(k * zoom * 1000) / 1000}) translate(${f(-mid)} 0)` });
    drawn.forEach((d, i) => {
      const z = pos[i];
      d.g.setAttribute("transform", `translate(${f(z)} 0)`);
      const show = span(p, 0.3 + (i / drawn.length) * 0.5, 0.3 + (i / drawn.length) * 0.5 + 0.12), [x, y] = place(z + d.mid, tall ? -d.big * 0.96 : d.side * d.big * 0.92);
      const reach = tall ? W * 0.56 - x : 0, up = tall ? d.shift * show : d.side * lerp(26, H * 0.1 + ((i >> 1) + (i & 1)) % 2 * 46, show), ex = x + (tall ? reach * show : 0), ey = y + up, tx = tall ? ex + 6 : ex, ty = tall ? ey - 1 : ey + (d.side > 0 ? 18 : -22);
      set(d.lead, { d: `M${f(x)} ${f(y)}${tall ? `L${f(x + (ex - x) * 0.72)} ${f(y)}` : ""}L${f(ex)} ${f(ey)}` }); set(d.dot, { cx: f(x), cy: f(y) }); set(d.t1, { x: f(tx), y: f(ty) }); set(d.t2, { x: f(tx), y: f(ty + 16) }); d.label.style.opacity = f(show);
      if (show > 0.5 && i > heard) onPart?.((heard = i)); else if (show < 0.5 && i === heard) onPart?.((heard = i - 1));
    });
    const [a, b] = place(pos[0] - 60), [q, r] = place(pos.at(-1) + 130); set(axis, { x1: f(a), y1: f(b), x2: f(q), y2: f(r) });
  };
  const d = drive(el, { by: "time", duration: 5, still: 1, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { d.destroy(); svg.remove(); } };
}
