// Numerals made of dough. Each digit is one or two measured centre lines; the bread is what is laid along them.
// Pure: every function returns numbers or an SVG string, so the same file draws the page before any script has run.
const N = 44;                          // points per strand, equal for every digit, so any digit can turn into any other
const r1 = (n) => Math.round(n * 10) / 10, rad = Math.PI / 180;

// The pieces a baker would roll: straight lengths, and arcs (centre, radii, from° to°; 0° is right, 90° is down).
const L = (...p) => p;
export const arc = (cx, cy, rx, ry, from, to) => { const n = Math.max(3, Math.ceil(Math.abs(to - from) / 9)); return Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * rad; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); };
// Box 160 high, centre lines run from 24 to 136. w = advance width. b, c = further strands (the 4 and the € need them).
const SHAPES = {
  0: { w: 122, a: [...arc(61, 80, 37, 56, -90, 270)] },
  1: { w: 82, a: [...L([24, 48], [36, 40], [48, 27]), ...L([50, 50], [50, 80], [50, 110], [50, 135])] },
  2: { w: 118, a: [...arc(59, 58, 34, 33, -158, 28), ...L([72, 92], [48, 114], [28, 134]), ...L([60, 134], [97, 134])] },
  3: { w: 114, a: [...arc(53, 51, 32, 27, -145, 84), ...arc(52, 105, 38, 31, -82, 142)] },
  4: { w: 128, a: L([62, 25], [48, 54], [25, 98], [60, 100], [106, 100]), b: L([85, 66], [85, 90], [85, 112], [85, 136]) },
  5: { w: 116, a: [...L([92, 25], [62, 25], [35, 25]), ...L([33, 45], [30, 68]), ...arc(54, 98, 38, 37, -118, 138)] },
  6: { w: 120, a: [...L([82, 24], [58, 42], [36, 68]), ...arc(60, 101, 36, 34, -170, -540)] },
  7: { w: 110, a: [...L([24, 26], [54, 26], [88, 26]), ...L([74, 56], [58, 94], [48, 135])] },
  8: { w: 120, a: [...arc(60, 50, 30, 26, 70, -250), ...arc(60, 106, 37, 30, -110, 265)] },
  "€": { w: 118, a: arc(72, 80, 40, 55, -52, -308), b: L([24, 68], [50, 68], [74, 67]), c: L([24, 95], [48, 95], [68, 94]) },
  9: { w: 120, a: [...arc(60, 59, 36, 34, -10, 368), ...L([92, 88], [80, 112], [62, 126], [40, 136])] },
};

const even = (p, n) => {                      // n points at equal distances along a line
  const at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return Array.from({ length: n }, (_, k) => {
    const d = (k / (n - 1)) * at.at(-1);
    let i = at.findIndex((v) => v >= d - 1e-9); if (i < 1) i = 1;
    const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1);
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t];
  });
};
const soften = (p, times) => {                // dough has no corners
  for (; times--;) p = p.map((q, i) => (i && i < p.length - 1 ? [0, 1].map((k) => (p[i - 1][k] + 2 * q[k] + p[i + 1][k]) / 4) : q));
  return p;
};
const roll = (p) => even(soften(even(p, N * 2), 14), N);
// a ring has no ends: go round once and a bit more, so the seam hides under the overlap
const ring = (p) => even(p, N);
const STRANDS = Object.fromEntries(Object.entries(SHAPES).map(([d, { w, a, b, c }]) => [d, { w, closed: d === "0", a: d === "0" ? ring(a) : roll(a), b: b ? roll(b) : null, c: c ? roll(c) : null }]));

const LOOK = {
  crust: { edge: "#7c330d", body: "#bf5f1b", light: "#e59a42", cut: "#ffe9b8", deep: "#93420f" },
  dough: { edge: "#d3b57e", body: "#f5e4bd", light: "#fffaf0" },
  butter: { edge: "#8a4a10", body: "#d98a28", light: "#f6c063" },
  cast: "var(--cast, #79acce)",
};

const norm = (p, i, closed) => { const n = p.length, a = i ? p[i - 1] : closed ? p[n - 2] : p[0], b = i < n - 1 ? p[i + 1] : closed ? p[1] : p[i], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
/** The outline of a rolled strand: full in the middle, narrower at both ends. t = thickness, k = share of it, dx/dy = shifted by, tip = how thick the very end is. */
export function outline(p, t, k = 1, dx = 0, dy = 0, closed = false, tip = 0.8) {
  const n = p.length, left = [], right = [], half = (i) => { const u = i / (n - 1), e = Math.min(u, 1 - u); return (t / 2) * k * (closed ? 1 : tip + (1 - tip) * Math.sin(Math.min(1, e / (tip < 0.5 ? 0.5 : 0.3)) * 90 * rad)); };
  for (let i = 0; i < n; i++) { const [tx, ty] = norm(p, i, closed), h = half(i), x = p[i][0] + dx, y = p[i][1] + dy; left.push([x + ty * h, y - tx * h]); right.push([x - ty * h, y + tx * h]); }
  const cap = (i, way) => { const [tx, ty] = norm(p, i), a = Math.atan2(ty, tx), h = half(i); return [-64, -32, 0, 32, 64].map((d) => { const b = a + (way < 0 ? Math.PI : 0) + d * rad; return [p[i][0] + dx + Math.cos(b) * h * 1.04, p[i][1] + dy + Math.sin(b) * h * 1.04]; }); };
  if (closed) return smooth(left.slice(1)) + smooth(right.slice(1).reverse());
  return smooth([...left, ...cap(n - 1, 1), ...right.reverse(), ...cap(0, -1)]);
}
const smooth = (q) => {                       // a closed curve through the middle of every side: no corner survives
  const m = q.length, mid = (i) => `${r1((q[i % m][0] + q[(i + 1) % m][0]) / 2)} ${r1((q[i % m][1] + q[(i + 1) % m][1]) / 2)}`;
  return `M${mid(0)}` + q.map((_, i) => `Q${r1(q[(i + 1) % m][0])} ${r1(q[(i + 1) % m][1])} ${mid(i + 1)}`).join("") + "Z";
};
const long = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };

/** The cuts a baker makes: long, slanted, following the loaf, never straight across. */
function cuts(p, t) {
  const n = p.length, len = long(p), k = Math.max(1, Math.round(len / (t * 0.8))), done = [];
  let deep = "", open = "";
  for (let i = 0; i < k; i++) {
    const u = ((i + 0.5) / k) * (n - 1), j = Math.min(n - 2, Math.floor(u)), f = u - j, x = p[j][0] + (p[j + 1][0] - p[j][0]) * f, y = p[j][1] + (p[j + 1][1] - p[j][1]) * f;
    if (done.some(([a, b]) => Math.hypot(a - x, b - y) < t * 0.62)) continue;                  // where a strand crosses itself, one cut is enough
    done.push([x, y]);
    const [tx, ty] = norm(p, j), a = Math.atan2(ty, tx) - 0.66, cos = Math.cos(a), sin = Math.sin(a), l = t * 0.45, h = t * 0.18;
    const at = (lx, ly, s = 0) => `${r1(x + lx * cos - ly * sin + s)} ${r1(y + lx * sin + ly * cos + s)}`;
    const leaf = (s, g) => `M${at(-l * g, 0, s)}Q${at(-l * 0.2, -h * 1.25 * g, s)} ${at(l * g, 0, s)}Q${at(l * 0.2, h * 1.5 * g, s)} ${at(-l * g, 0, s)}Z`;
    deep += leaf(t * 0.035, 1.12); open += leaf(0, 0.94);
  }
  return [deep, open];
}

/** One strand of bread along points, as SVG. look: "crust" | "dough". */
export function strand(p, look, t = 42, closed = false, { tip = 0.8, scored = look === "crust" } = {}) {
  if (long(p) < 1) return "";
  if (p.length === 2) return bun(p[0], look, t);
  const c = LOOK[look], path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  let out = path(outline(p, t, 1, 0, 0, closed, tip), c.edge) + path(outline(p, t, 0.87, -t * 0.03, -t * 0.045, closed, tip), c.body) + path(outline(p, t, 0.36, -t * 0.13, -t * 0.17, closed, tip), c.light);
  if (scored) { const [deep, open] = cuts(p, t); out += path(deep, c.deep) + path(open, c.cut); }
  return out;
}
function bun([x, y], look, t) {
  const c = LOOK[look], o = (dx, dy, k, fill) => `<circle cx="${r1(x + dx * t)}" cy="${r1(y + dy * t)}" r="${r1((t / 2) * k)}" fill="${fill}"/>`;
  return o(0, 0, 1, c.edge) + o(-0.03, -0.045, 0.87, c.body) + o(-0.13, -0.17, 0.4, c.light) + (look === "crust" ? cuts([[x - 9, y + 4], [x + 9, y + 4]], t * 0.8).map((d, i) => `<path d="${d}" fill="${[c.deep, c.cut][i]}"/>`).join("") : "");
}
const BUN = (x, y) => [[x - 1, y], [x + 1, y + 0.4]];
const move = (p, dx) => p.map(([x, y]) => [x + dx, y]);

/** Where every strand of a time ("06:30") lies: [{ key, p, closed, dot }] in a box 160 high. */
export function layout(text) {
  let x = 0; const list = [];
  [...text].forEach((ch, i) => {
    if (ch === ":") { list.push({ key: `${i}a`, p: BUN(x + 22, 57), dot: true }, { key: `${i}b`, p: BUN(x + 22, 110), dot: true }); x += 46; return; }
    const s = STRANDS[ch];
    list.push({ key: `${i}a`, p: move(s.a, x), closed: s.closed }, ...["b", "c"].filter((k) => s[k]).map((k) => ({ key: i + k, p: move(s[k], x), thin: ch === "€" })));
    x += s.w - 2;
  });
  return { width: x + 4, list };
}
export function render(list, look, t = 42) {
  const size = (s) => (s.dot ? t * 0.9 : s.thin ? t * 0.62 : t);
  const under = list.map((s) => (s.dot ? smooth(Array.from({ length: 10 }, (_, i) => [s.p[0][0] + t * 0.1 + Math.cos(i * 36 * rad) * t * 0.47, s.p[0][1] + t * 0.17 + Math.sin(i * 36 * rad) * t * 0.47])) : outline(s.p, size(s), 1, t * 0.1, t * 0.17, s.closed))).join("");
  return `<path d="${under}" fill="${LOOK.cast}"/>` + list.map((s) => strand(s.p, look, size(s), s.closed, s.thin ? { scored: false } : {})).join("");
}
export function timeSvg(text, look, attrs = "") {
  const { width, list } = layout(text);
  return `<svg viewBox="0 0 ${width} 166" ${attrs} aria-hidden="true">${render(list, look)}</svg>`;
}
