// _kit.js: the few helpers the SVG recipes share. Copy what you need; nothing here knows about any one drawing.
export { drive, reducedMotion } from "../drive.js";

const NS = "http://www.w3.org/2000/svg";
let ids = 0;
/** A page-unique id, so two instances of a drawing never share a gradient or a filter. */
export const uid = (name = "s") => `${name}-${(++ids).toString(36)}`;

/** Create an SVG element. `text` sets its text; numbers in `d` should already be rounded (see f). */
export function s(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) if (k === "text") n.textContent = attrs[k]; else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
  parent?.append(n);
  return n;
}
export const set = (n, attrs) => { for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

/** The root <svg>: fills the element, named for assistive tech. fit: "meet" shows all of it, "slice" covers. */
export function root(el, { view = [0, 0, 1000, 700], title, desc, fit = "meet", align = "xMidYMid" }) {
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const id = uid("t");
  const svg = s("svg", { viewBox: view.join(" "), preserveAspectRatio: `${align} ${fit}`, role: "img", "aria-labelledby": `${id} ${id}d` }, el);
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  s("title", { id, text: title }, svg);
  s("desc", { id: id + "d", text: desc ?? "" }, svg);
  return svg;
}
export const gradient = (defs, stops, attrs = {}, tag = "linearGradient") => {
  const g = s(tag, { id: uid("g"), ...attrs }, defs);
  stops.forEach(([offset, color, opacity]) => s("stop", { offset, "stop-color": color, "stop-opacity": opacity }, g));
  return { node: g, url: `url(#${g.id})` };
};

// numbers
export const f = (n) => Math.round(n * 100) / 100;
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** Where p sits inside the window a..b, as 0..1. The way to cut one story into overlapping beats. */
export const span = (p, a, b, ease = smooth) => ease(clamp((p - a) / (b - a)));
export const out = (x) => 1 - (1 - clamp(x)) ** 3;
/** Overshoots by about 6 % and settles: parts that click into place. */
export const settle = (x) => { x = clamp(x); return 1 - Math.exp(-7 * x) * Math.cos(9 * x) * (1 - x); };

// chance (seeded: the drawing is the same on every visit)
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Smooth 2D noise, about -1..1. */
export function noise(seed = 1) {
  const r = rng(seed), perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const grad = perm.map((v) => [Math.cos((v / 256) * TAU), Math.sin((v / 256) * TAU)]);
  const at = (ix, iy, x, y) => { const g = grad[perm[(ix + perm[iy & 255]) & 255]]; return g[0] * x + g[1] * y; };
  const q = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  return (x, y = 0) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = q(fx), v = q(fy);
    return 1.5 * lerp(lerp(at(ix, iy, fx, fy), at(ix + 1, iy, fx - 1, fy), u), lerp(at(ix, iy + 1, fx, fy - 1), at(ix + 1, iy + 1, fx - 1, fy - 1), u), v);
  };
}
export const fbm = (n, x, y, oct = 4) => { let a = 0.5, sum = 0; for (let i = 0; i < oct; i++) { sum += a * n(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= 0.5; } return sum; };

// paths
export const poly = (pts, closed) => "M" + pts.map((p) => f(p[0]) + " " + f(p[1])).join("L") + (closed ? "Z" : "");
/** A smooth path through every point (Catmull-Rom as cubic Béziers): measure points, never guess handles. */
export function spline(pts, closed = false, k = 1) {
  const n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], h = k / 6;
    d += `C${f(b[0] + (c[0] - a[0]) * h)} ${f(b[1] + (c[1] - a[1]) * h)} ${f(c[0] - (e[0] - b[0]) * h)} ${f(c[1] - (e[1] - b[1]) * h)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (closed ? "Z" : "");
}
/** Sample the same curve: m points per segment. */
export function sample(pts, m = 8, closed = false) {
  const n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]), res = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      res.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t3)));
    }
  }
  if (!closed) res.push(pts[n - 1]);
  return res;
}
/** The outline of a line whose half-width changes along it: a pen stroke, a neck, a stem. w(u) with u 0..1. */
export function stroke(pts, w) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = w(i / (n - 1), i);
    L.push([pts[i][0] - (dy / l) * h, pts[i][1] + (dx / l) * h]); R.push([pts[i][0] + (dy / l) * h, pts[i][1] - (dx / l) * h]);
  }
  return poly(L.concat(R.reverse()), true);
}

// colour (mixed in OKLab, so midpoints stay clean)
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const toLab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), q = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * q, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q];
};
const toHex = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, q = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return "#" + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * q]
    .map((c) => Math.round(clamp(gam(clamp(c))) * 255).toString(16).padStart(2, "0")).join("");
};
const labs = new Map(), lab = (hex) => { let v = labs.get(hex); if (!v) labs.set(hex, (v = toLab(hex))); return v; };
export const mix = (a, b, t) => { const A = lab(a), B = lab(b); return toHex(A.map((v, i) => lerp(v, B[i], t))); };
/** ramp([[0, "#123456"], [1, "#fedcba"]])(t) */
export const ramp = (stops) => (t) => { let i = 1; while (i < stops.length - 1 && t > stops[i][0]) i++; const [a, b] = [stops[i - 1], stops[i]]; return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); };
