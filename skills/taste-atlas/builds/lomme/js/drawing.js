// drawing.js: the technical drawings, made from the same outlines the 3D model is turned from.
// Left half: the part from outside. Right half: cut open, material hatched. Everything is returned as SVG text in pixels,
// origin at the part's centre, `k` pixels per millimetre, so lines and lettering keep their weight at any scale.
import { PARTS, WIRE, soften, byId } from "./parts.js";

const n2 = (v) => Math.round(v * 100) / 100;
const line = (pts) => "M" + pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join("L");

const outer = (p) => { // outermost radius at each height, with both sides of every step kept
  const pts = soften(p.outline), ys = [...new Set(pts.flatMap((q) => [q.y - 0.02, q.y + 0.02]))].sort((a, b) => b - a), lo = Math.min(...pts.map((q) => q.y)), hi = Math.max(...pts.map((q) => q.y));
  return ys.filter((y) => y >= lo && y <= hi).map((y) => { let r = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a.y - y) * (b.y - y) <= 0 && a.y !== b.y) r = Math.max(r, a.r + ((b.r - a.r) * (y - a.y)) / (b.y - a.y)); }); return [r, y]; });
};
const wire = () => { // the bent wire as a centre line, then offset to both sides
  const P = WIRE.points, full = [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])], c = [];
  for (let i = 0; i < full.length - 1; i++) { const [a, b, d, e] = [full[i - 1] ?? full[i], full[i], full[i + 1], full[i + 2] ?? full[i + 1]]; for (let t = 0; t < 1; t += 0.125) { const f = (j) => { const m0 = 0.35 * (d[j] - a[j]), m1 = 0.35 * (e[j] - b[j]), u = t * t, w = u * t; return (2 * w - 3 * u + 1) * b[j] + (w - 2 * u + t) * m0 + (3 * u - 2 * w) * d[j] + (w - u) * m1; }; c.push([f(0), f(1)]); } }
  c.push(full.at(-1)); const off = (s) => c.map((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (s * (b[1] - a[1])) / l, q[1] + (s * (b[0] - a[0])) / l]; });
  return [...off(WIRE.d / 2), ...off(-WIRE.d / 2).reverse()];
};

/** Half size of a drawn part in mm: [half width, half height above, half height below] from its centre. */
export function extent(id) {
  const p = byId(id);
  if (p.view === "face") { const r = p.ring.outer ?? p.ring.r + p.ring.d / 2; return [r, r, r]; }
  if (p.cell) return [p.cell.l / 2, p.cell.d / 2, p.cell.d / 2];
  if (id === "handle") return [45, 154.5 - p.centre, p.centre - 28];
  const ys = p.outline.map((q) => q[1]); if (id === "light") ys.push(81); // the bead stands on top
  return [Math.max(...p.outline.map((q) => q[0])), Math.max(...ys) - p.centre, p.centre - Math.min(...ys)];
}

/** The part itself. `hatch` is the id of a pattern, or null for a plain section. */
export function shape(id, k, { hatch = null, side = false, y0 = byId(id).centre } = {}) {
  const p = byId(id), X = (r) => r * k, Y = (y) => (y0 - y) * k, sect = `class="sect"${hatch ? ` style="--hatch:url(#${hatch})"` : ""}`;
  if (id === "handle") return `<path class="ol steel" d="${line(wire().map(([x, y]) => [X(x), Y(y)]))}Z"/>`;
  if (p.cell) { const l = p.cell.l / 2, r = p.cell.d / 2, c = p.centre; return `<path class="ol cell" d="M${n2(X(-l + 1))} ${n2(Y(c + r))}H${n2(X(l - 1))}q${n2(k)} 0 ${n2(k)} ${n2(k)}V${n2(Y(c - r + 1))}q0 ${n2(k)} ${n2(-k)} ${n2(k)}H${n2(X(-l + 1))}q${n2(-k)} 0 ${n2(-k)} ${n2(-k)}V${n2(Y(c + r - 1))}q0 ${n2(-k)} ${n2(k)} ${n2(-k)}Z"/><path class="ol thin" d="M${n2(X(-l + 6))} ${n2(Y(c + r))}V${n2(Y(c - r))}"/>${side ? "" : `<path class="ol thin" d="M${n2(X(-l + 1.6))} ${n2(Y(c) - k * 2.2)}v${n2(k * 4.4)}m${n2(-k * 0)} 0M${n2(X(l - 7))} ${n2(Y(c))}h${n2(k * 4.4)}"/>`}`; }
  if (p.view === "face" && !side) { const o = p.ring.outer ?? p.ring.r + p.ring.d / 2, i = p.ring.inner ?? p.ring.r - p.ring.d / 2, c = (r) => `M${n2(-r * k)} 0a${n2(r * k)} ${n2(r * k)} 0 1 0 ${n2(2 * r * k)} 0a${n2(r * k)} ${n2(r * k)} 0 1 0 ${n2(-2 * r * k)} 0Z`; let t = ""; if (p.ring.teeth) for (let j = 0; j < p.ring.teeth; j++) { const a = (j / p.ring.teeth) * Math.PI * 2, s = Math.sin(a), q = Math.cos(a); t += `M${n2(s * o * k)} ${n2(q * o * k)}L${n2(s * (o - 1.6) * k)} ${n2(q * (o - 1.6) * k)}`; } return `<path class="ol ${id}" fill-rule="evenodd" d="${c(o)}${c(i)}"/>${t ? `<path class="ol thin" d="${t}"/>` : ""}`; }
  if (p.view === "face") { // seen from the side, for the assembled section
    if (id === "seals") return [p.centre, p.pair].map((y) => [-1, 1].map((s) => `<circle class="ol seals" cx="${n2(s * X(p.ring.r))}" cy="${n2(Y(y))}" r="${n2((p.ring.d / 2) * k)}"/>`).join("")).join("");
    const R = p.ring, a = Y(p.centre + R.h / 2), h = R.h * k; let t = ""; for (let j = 1; j < 13; j++) { const x = -Math.sin((j / 13) * (Math.PI / 2)) * R.outer * k; t += `M${n2(x)} ${n2(a)}v${n2(h)}`; }
    return `<rect class="ol dial" x="${n2(X(-R.outer))}" y="${n2(a)}" width="${n2(R.outer * k)}" height="${n2(h)}"/><path class="ol thin" d="${t}"/><rect ${sect} x="${n2(X(R.inner))}" y="${n2(a)}" width="${n2((R.outer - R.inner) * k)}" height="${n2(h)}"/>`;
  }
  const hull = outer(p), cut = soften(p.outline), R = (y) => hull.reduce((m, q) => (Math.abs(q[1] - y) < 0.06 ? Math.max(m, q[0]) : m), 0);
  const edges = p.outline.filter((q) => q[2] !== -1 && q[0] > 1 && q[0] >= R(q[1]) - 1.2).map((q) => `M${n2(-X(q[0] - 0.2))} ${n2(Y(q[1]))}H0`).join("");
  const bead = id === "light" ? `<path class="ol bead" d="M${n2(-3.4 * k)} ${n2(Y(76))}a${n2(3.4 * k)} ${n2(4.8 * k)} 0 0 1 ${n2(6.8 * k)} 0Z"/>` : "";
  return `<path class="ol ${id}" d="${line([[0, Y(hull[0][1])], ...hull.map(([r, y]) => [-X(r), Y(y)]), [0, Y(hull.at(-1)[1])]])}Z"/><path class="ol thin" d="${edges}"/><path ${sect} d="${line(cut.map((q) => [X(q.r), Y(q.y)]))}Z"/>${bead}`;
}

const arrow = (x, y, a, s = 7) => `M${n2(x)} ${n2(y)}L${n2(x + Math.cos(a - 0.28) * s)} ${n2(y + Math.sin(a - 0.28) * s)}M${n2(x)} ${n2(y)}L${n2(x + Math.cos(a + 0.28) * s)} ${n2(y + Math.sin(a + 0.28) * s)}`;
/** Dimension lines in pixels round a part drawn at k. */
export function dims(id, k, gap = 26) {
  const p = byId(id), [w, up, down] = extent(id).map((v) => v * k); let d = "", t = "";
  const text = (x, y, s, anchor = "middle") => (t += `<text x="${n2(x)}" y="${n2(y)}" text-anchor="${anchor}">${s}</text>`);
  for (const [kind, v, label] of p.dims) {
    const h = (v / 2) * k;
    if (kind === "w") { const y = down + gap; d += `M${n2(-h)} ${n2(down + 5)}V${n2(y + 6)}M${n2(h)} ${n2(down + 5)}V${n2(y + 6)}M${n2(-h)} ${n2(y)}H${n2(h)}` + arrow(-h, y, 0) + arrow(h, y, Math.PI); text(0, y + 19, label); }
    if (kind === "h") { const x = w + gap, a = -up, b = -up + v * k; d += `M${n2(w + 5)} ${n2(a)}H${n2(x + 6)}M${n2(w + 5)} ${n2(b)}H${n2(x + 6)}M${n2(x)} ${n2(a)}V${n2(b)}` + arrow(x, a, Math.PI / 2) + arrow(x, b, -Math.PI / 2); text(x + 9, (a + b) / 2 + 5, label, "start"); }
    if (kind === "e") { const y = -up - gap; d += `M${n2(-h)} ${n2(-up - 5)}V${n2(y - 6)}M${n2(h)} ${n2(-up - 5)}V${n2(y - 6)}M${n2(-h)} ${n2(y)}H${n2(h)}` + arrow(-h, y, 0) + arrow(h, y, Math.PI); text(0, y - 9, label); }
    if (kind === "i") { d += `M${n2(-h)} 0H${n2(h)}` + arrow(-h, 0, 0) + arrow(h, 0, Math.PI); text(0, -9, label); }
    if (kind === "d") { const q = id === "handle" ? [-43 * k, 0] : [-w * 0.7071 + 0.7 * k, -w * 0.7071 + 0.7 * k]; d += `M${n2(q[0])} ${n2(q[1])}l-30 -22h-10`; text(q[0] - 45, q[1] - 17, label, "end"); }
  }
  const c = p.view === "face" ? `M0 ${n2(-up - 10)}V${n2(down + 10)}M${n2(-w - 10)} 0H${n2(w + 10)}` : `M0 ${n2(-up - 12)}V${n2(down + 12)}`;
  return `<path class="cl" d="${c}"/><path class="dm" d="${d}"/><g class="dt">${t}</g>`;
}

export const hatch = (id, size = 6) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V${size}" class="hatch"/></pattern>`;

/** A small picture of one part (or the whole lantern, id "lantern") for rows and baskets. All drawn at k px per mm. */
export function picture(id, k, { pad = 2 } = {}) {
  if (id === "lantern") return `<svg class="drawn" viewBox="${n2(-47 * k)} 0 ${n2(94 * k)} ${n2(156 * k)}" width="${n2(94 * k)}" height="${n2(156 * k)}" aria-hidden="true"><g transform="translate(0 ${n2(155 * k)})">${ORDER.map((q) => `<g>${shape(q, k, { side: true, y0: 0 }).replace(/<(path|rect) class="sect"[^>]*>/g, "")}${mirror(q, k)}</g>`).join("")}</g></svg>`;
  const [w, up, down] = extent(id), W = (w + pad) * 2 * k, H = (up + down + pad * 2) * k;
  return `<svg class="drawn" viewBox="${n2(-W / 2)} ${n2(-(up + pad) * k)} ${n2(W)} ${n2(H)}" width="${n2(W)}" height="${n2(H)}" aria-hidden="true">${shape(id, k)}</svg>`;
}
const mirror = (id, k) => (["handle", "battery", "seals"].includes(id) ? "" : `<g transform="scale(-1 1)">${shape(id, k, { side: true, y0: 0 }).replace(/<(path|rect) class="sect"[^>]*>/g, "")}</g>`);
const ORDER = ["globe", "body", "base", "dial", "cap", "handle"];

/** The whole lantern cut in half, each part a group with data-part, to show where a spare sits. */
export function section(k = 3) {
  const order = ["battery", "base", "body", "light", "dial", "globe", "seals", "cap", "handle"];
  return `<svg class="drawn section" viewBox="${-50 * k} 0 ${100 * k} ${160 * k}" role="img" aria-label="The lantern cut in half, showing where each of the nine parts sits"><defs>${hatch("hs", 7)}</defs><g transform="translate(0 ${157 * k})"><path class="floor" d="M${-50 * k} 0H${50 * k}"/>${order.map((id) => `<g data-part="${id}">${shape(id, k, { side: true, y0: 0, hatch: "hs" })}</g>`).join("")}<path class="cl" d="M0 ${-159 * k}V${3 * k}"/></g></svg>`;
}
export const names = PARTS.map((p) => p.id);
