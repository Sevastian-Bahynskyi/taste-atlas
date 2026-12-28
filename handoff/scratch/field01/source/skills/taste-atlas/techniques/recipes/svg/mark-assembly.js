// mark-assembly · A logo that shows how it was constructed, then becomes itself.
// Hairline circles, tangents and the baseline draw first; the shapes they define fill in along those lines; the guides
// leave; letters built from the same circle and the same stem are written stroke by stroke; the lockup slides into place.
// Every guide is one the mark really uses. A construction drawing with decorative circles is a lie people can see.
//
//   const m = mount(el, { ink: "#102b3f", ground: "#f3d9c6" });   m.play();
//   Good as the opening beat of a brand page or a 2 s loader; end it by flying the same <svg> into the header (see choreography.md).
//
// The mark: a peak and its reflection inside one circle. The word "tarn" is drawn, not typed: one radius, one stem width.
import { root, s, set, drive, uid, clamp, lerp, span, out, f, TAU } from "./_kit.js";

export function mount(el, opts = {}) {
  const c = { ink: "#0f2f3a", ground: "#e9b84a", guide: "#0f2f3a", ...opts.colors, ...(opts.ink && { ink: opts.ink, guide: opts.ink }), ...(opts.ground && { ground: opts.ground }) };
  el.style.background = c.ground;
  const svg = root(el, { view: [0, 0, 1200, 700], title: opts.title ?? "Tarn", desc: "A mark drawn from its construction lines." }), defs = s("defs", {}, svg), P = (d, attrs, g) => s("path", { d, ...attrs }, g);
  const all = s("g", {}, svg), guides = s("g", { fill: "none", stroke: c.guide, "stroke-width": 1.2 }, all);
  // ---- geometry, in one unit: R is the mark's radius, everything else is a ratio of it ----
  const R = 150, X = 600, Y = 350, bar = R * 0.12, gap = R * 0.085, half = R * 0.78; // two peaks, all slopes at 45°, feet at ±half
  const A = [X - R * 0.16, Y - R * 0.62], B = [X + R * 0.36, Y - R * 0.42], notch = [X + R * 0.2, Y - R * 0.26];
  const guide = (tag, attrs, at) => { const n = s(tag, { pathLength: 1, "stroke-dasharray": "0 2", ...attrs }, guides); return { n, at }; };
  const lines = [
    guide("path", { d: `M${X - 430} ${Y}H${X + 430}` }, 0), guide("circle", { cx: X, cy: Y, r: R, transform: `rotate(-90 ${X} ${Y})` }, 0.05), guide("path", { d: `M${X} ${Y - 290}V${Y + 290}` }, 0.04),
    ...[[A, 1, 0.1], [A, -1, 0.12], [B, 1, 0.14], [B, -1, 0.16]].map(([[a, b], m, at]) => guide("path", { d: `M${f(a - m * 200)} ${f(b + 200)}L${f(a + m * 170)} ${f(b - 170)}` }, at)),
    guide("circle", { cx: X, cy: Y, r: half, transform: `rotate(180 ${X} ${Y})`, "stroke-dasharray": "0 2" }, 0.14),
    ...[1, 2, 3, 4, 5].map((i) => guide("path", { d: `M${X - 250} ${f(Y + gap + (i - 1) * (bar + gap))}H${X + 250}` }, 0.16 + i * 0.02)),
  ];
  // ---- the mark ----
  const mark = s("g", { fill: c.ink }, all), disc = s("clipPath", { id: uid("k") }, defs); s("circle", { cx: X, cy: Y, r: R }, disc);
  const upper = s("clipPath", { id: uid("k") }, defs), fill = s("rect", { x: X - R, width: R * 2, y: Y, height: 0 }, upper);
  const sky = s("g", { "clip-path": `url(#${upper.id})` }, mark); P(`M${X - R} ${Y}A${R} ${R} 0 0 1 ${X + R} ${Y}H${X + half}L${B.join(" ")}L${notch.join(" ")}L${A.join(" ")}L${X - half} ${Y}Z`, {}, sky); // the sky is ink, the peaks are what is left out
  const water = s("g", { "clip-path": `url(#${disc.id})` }, mark), bars = [0, 1, 2, 3, 4].map((i) => { const y = Y + gap + i * (bar + gap), deep = y + bar / 2 - Y, w = Math.max(0, half - deep); return { y, w, deep, m: s("rect", { y: f(y), height: f(bar) }, water), l: s("rect", { y: f(y), height: f(bar) }, water), r: s("rect", { y: f(y), height: f(bar) }, water) }; });
  // ---- letters: circle of radius q, stem of width w ----
  const q = 62, w = 27, base = Y + q, r0 = q - w / 2, L = s("g", { fill: "none", stroke: c.ink, "stroke-width": w }, all);
  const letters = []; let x = 0; const pen = (d, at) => { const n = P(d, { pathLength: 1, "stroke-dasharray": "0 2" }, L); letters.push({ n, at }); };
  { const t0 = x + w / 2; pen(`M${t0} ${base - q * 2 - 46}V${base - r0 - w / 2}a${r0} ${r0} 0 0 0 ${r0} ${r0}h16`, 0); pen(`M${t0 - w / 2 - 20} ${base - 2 * q + w / 2}H${t0 + r0 + 16}`, 0.12); x = t0 + r0 + 16 + 26; }
  { const cx = x + q; pen(`M${cx + r0} ${base - q}a${r0} ${r0} 0 1 0 ${-r0 * 2} 0a${r0} ${r0} 0 1 0 ${r0 * 2} 0`, 0.1); pen(`M${cx + r0} ${base - q * 2}V${base}`, 0.26); x = cx + q + 26; }
  { const sx = x + w / 2; pen(`M${sx} ${base}V${base - q * 2}`, 0.24); pen(`M${sx} ${base - q}a${r0} ${r0} 0 0 1 ${r0} ${-r0}h10`, 0.36); x = sx + r0 + 10 + 20; }
  { const sx = x + w / 2; pen(`M${sx} ${base}V${base - q * 2}`, 0.36); pen(`M${sx} ${base - q}a${r0} ${r0} 0 0 1 ${r0 * 2} 0V${base}`, 0.46); x = sx + 2 * r0 + w / 2; }
  const word = x, total = R * 2 + 70 + word;

  const render = (p) => {
    lines.forEach(({ n, at }) => set(n, { "stroke-dasharray": `${f(span(p, at, at + 0.2, out) * 1000) / 1000} 2` }));
    guides.style.opacity = f(0.75 * (1 - span(p, 0.5, 0.64)));
    const rise = span(p, 0.3, 0.46); set(fill, { y: f(Y - R * rise), height: f(R * rise + 0.5) });
    bars.forEach((b, i) => { const k = span(p, 0.36 + i * 0.03, 0.5 + i * 0.03, out), side = R - b.w; set(b.l, { x: f(X - R), width: f(Math.max(0, side * k)) }); set(b.r, { x: f(X + R - side * k), width: f(Math.max(0, side * k)) }); const v = Math.max(0, b.deep - (Y - notch[1])) * k; set(b.m, { x: f(notch[0] - v), width: f(v * 2) }); }); // the notch reflects too
    const slide = span(p, 0.52, 0.76); // the mark makes room exactly as fast as the word needs it
    all.setAttribute("transform", `translate(${f(lerp(0, -total / 2 + R, slide))} 0)`);
    L.setAttribute("transform", `translate(${f(X + R + 70)} 0)`);
    letters.forEach(({ n, at }) => { const k = span(p, 0.58 + at * 0.6, 0.72 + at * 0.6, (u) => 1 - (1 - u) ** 2.2); set(n, { "stroke-dasharray": `${f(k * 1000) / 1000} 2` }); n.style.visibility = k ? "" : "hidden"; });
  };
  const d = drive(el, { by: "time", duration: 3.6, still: 1, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { d.destroy(); svg.remove(); } };
}
