// herbarium · Three plants that grow the way those plants grow.
// A male fern uncoils from its crozier, cow parsley builds stem, rays and florets in that order, a poppy lifts its nodding
// bud and opens. Nothing is a stored picture: every stem is a curvature integrated along its length, so growing, uncoiling
// and leaning in the wind are the same few numbers changing. That is also why any p between 0 and 1 is a plausible plant.
//
//   const h = mount(el, { by: "scroll", track: section });          // p = the season
//   mount(el, { plants: [{ kind: "fern", x: 300 }, { kind: "umbel", x: 520 }], colors: { ground: "#f2f0e8", … } })
//
// Good for food, gardens, cosmetics, books, a slow "about" page. Labels are optional real text.
// Cost, measured in Chrome on a slow 2-core machine: 11 ms per frame while growing, about a third of that while swaying; 58 nodes.
import { root, s, set, drive, clamp, lerp, smooth, span, rng, spline, stroke, f, mix, TAU } from "./_kit.js";

const COLORS = { ground: "#1e3831", leaf: "#7fae82", leafDark: "#4d8263", vein: "#cfe3c4", stem: "#9dc08f", white: "#f6f4e8", red: "#e8553a", redDark: "#a92d22", ink: "#122620", label: "#cfd9c9" };
const DEFAULT = [
  { kind: "fern", x: 235, size: 1, label: "Dryopteris filix-mas", common: "Male fern" }, { kind: "umbel", x: 505, size: 1, label: "Anthriscus sylvestris", common: "Cow parsley" }, { kind: "poppy", x: 770, size: 1, label: "Papaver rhoeas", common: "Common poppy" },
];
const GROUND = 800;

/** Walk a stem: heading(u) in radians (0 = straight up), returns points with their direction. */
const walk = (x, y, length, heading, n = 40) => { const pts = [[x, y, heading(0)]]; for (let i = 1; i <= n; i++) { const u = i / n, a = heading(u); x += Math.sin(a) * (length / n); y -= Math.cos(a) * (length / n); pts.push([x, y, a]); } return pts; };
const along = (pts, u) => { const k = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), t = k - i; return [0, 1, 2].map((q) => lerp(pts[i][q], pts[i + 1][q], t)); };
const put = (x, y, a, l, w) => [x + Math.sin(a) * l + Math.cos(a) * w, y - Math.cos(a) * l + Math.sin(a) * w]; // l forward, w to the right

function fern(g, c, { x, size }) {
  const back = s("path", { fill: c.leafDark }, g), front = s("path", { fill: c.leaf }, g), veins = s("path", { fill: "none", stroke: c.vein, "stroke-width": 0.9, "stroke-opacity": 0.75 }, g), rib = s("path", { fill: c.stem }, g);
  const FRONDS = [[0.04, 560, 0.2, 0], [-1.05, 370, 0.12, 0], [1.02, 330, 0.18, 0], [-0.4, 500, 0.05, 1], [0.44, 540, 0, 1]];
  return (p, t) => {
    let dB = "", dF = "", dV = "", dR = "";
    FRONDS.forEach(([lean, length, late, near], k) => {
      const grow = clamp((p - late) / (0.92 - late)); if (grow <= 0) return;
      const L = length * size * (0.12 + 0.88 * smooth(grow)), open = lerp(0.02, 1.25, grow), sway = 0.035 * Math.sin(t * 0.9 + k * 1.7), dir = Math.sign(lean || 1);
      // straight below `open`, a tightening spiral above it: the crozier is only curvature
      const n = 90, pts = walk(x + lean * 22, GROUND, L, (() => { let a = lean * 0.55; let last = 0; return (u) => { a += (u - last) * (lean * 0.9 + sway * 3 + dir * 26 * clamp((u - open + 0.3) / 0.3) ** 2 * (1 + u)); last = u; return a; }; })(), n);
      dR += stroke(pts, (u) => lerp(3.6, 0.7, u) * size);
      const N = 23;
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
        const u = 0.16 + (i / N) * 0.83, [px, py, a] = along(pts, u), out = clamp((open - u + 0.1) / 0.4), len = 94 * size * Math.sin(Math.PI * Math.pow(lerp(0.13, 0.985, i / N), 0.72)) * smooth(out) * lerp(0.6, 1, grow) * (length / 520);
        if (len < 2.5) continue;
        // a pinna: a midrib that arches toward the tip, with paired lobes shrinking along it
        const ang = a + side * lerp(0.5, 1.28, smooth(out)), M = Math.max(4, Math.round(len / 8)), up = [], dn = [], mid = [];
        for (let j = 0; j <= M * 2; j++) { const v = j / (M * 2), bend = ang - side * 0.3 * v, w = len * 0.17 * Math.pow(1 - v, 0.62) * (j % 2 ? 1 : 0.5) * Math.min(1, v * 7 + 0.3), q = put(px, py, (ang + bend) / 2, len * v, 0); mid.push(q); up.push(put(q[0], q[1], bend, len * 0.02, w)); dn.push(put(q[0], q[1], bend, len * 0.02, -w)); }
        const d = spline(up.concat(dn.reverse()), true, 0.72); if (near) dF += d; else dB += d;
        if (near && len > 26) dV += "M" + mid.map((q) => f(q[0]) + " " + f(q[1])).join("L");
      }
    });
    set(back, { d: dB }); set(front, { d: dF }); set(veins, { d: dV }); set(rib, { d: dR });
  };
}

function umbel(g, c, { x, size }) {
  const stems = s("path", { fill: c.stem }, g), leaves = s("path", { fill: "none", stroke: c.leaf, "stroke-width": 1.5, "stroke-linecap": "round" }, g), rays = s("path", { fill: "none", stroke: c.stem, "stroke-width": 1.5 }, g), far = s("path", { fill: mix(c.white, c.leaf, 0.34) }, g), flowers = s("path", { fill: c.white }, g), eyes = s("path", { stroke: c.leafDark, "stroke-width": 2.4, "stroke-linecap": "round" }, g);
  const r = rng(12), HEADS = [{ from: 0, len: 500, lean: 0.03, rays: 17, R: 124, late: 0 }, { from: 0.42, len: 270, lean: -0.62, rays: 12, R: 84, late: 0.2 }, { from: 0.56, len: 215, lean: 0.72, rays: 11, R: 72, late: 0.26 }].map((h) => ({ ...h, seeds: Array.from({ length: h.rays * 13 }, () => [r(), r(), r()]) }));
  const LEAVES = [[0.14, -1, 150], [0.26, 1, 135], [0.42, -1, 80], [0.56, 1, 70]];
  const petal = (px, py, R, turn, squash) => { let d = ""; for (let i = 0; i < 5; i++) { const a = turn + (i / 5) * TAU, b = 0.55; d += `M${f(px)} ${f(py)}L${f(px + Math.cos(a - b) * R)} ${f(py + Math.sin(a - b) * R * squash)}Q${f(px + Math.cos(a) * R * 1.35)} ${f(py + Math.sin(a) * R * 1.35 * squash)} ${f(px + Math.cos(a + b) * R)} ${f(py + Math.sin(a + b) * R * squash)}Z`; } return d; };
  const frond = (px, py, a, len, depth) => { // twice-divided leaf: a rib with ribs
    let d = `M${f(px)} ${f(py)}L${put(px, py, a, len, 0).map(f).join(" ")}`; if (!depth) return d;
    const n = depth > 1 ? 8 : 5; for (let i = 1; i < n; i++) for (const q of [-1, 1]) { const u = i / n, b = put(px, py, a, len * u, 0); d += frond(b[0], b[1], a + q * 0.82, len * 0.44 * (1 - u * 0.8), depth - 1); } return d;
  };
  return (p, t) => {
    let dS = "", dL = "", dR = "", dF = "", dB = "", dE = "", main;
    HEADS.forEach((h, k) => {
      const grow = clamp((p - h.late) / (0.72 - h.late)); if (grow <= 0) return;
      const base = k ? along(main, h.from) : [x, GROUND, 0], sway = 0.05 * Math.sin(t * 0.8 + k), L = h.len * size * smooth(grow);
      const pts = walk(base[0], base[1], L, (u) => (k ? base[2] + h.lean * (1 - u * 0.75) : h.lean) + 0.06 * Math.sin(u * 5 + k) + sway * u, 26); if (!k) main = pts;
      dS += stroke(pts, (u) => lerp(k ? 2.6 : 4.8, 1.5, u) * size);
      const [hx, hy, ha] = pts.at(-1), open = span(p, 0.42 + h.late * 0.5, 0.82 + h.late * 0.4), bloom = span(p, 0.58 + h.late * 0.5, 0.96), R = h.R * size * open; if (open <= 0) return;
      for (let i = 0; i < h.rays; i++) {
        // rays fill a dome: evenly spread over a disc, seen from the side
        const q = Math.sqrt((i + 0.5) / h.rays), th = i * 2.39996, dx = q * Math.cos(th), dz = q * Math.sin(th), a = ha + dx * lerp(0.2, 1.22, open), l = R * (1 - 0.1 * q), end = put(hx, hy, a, l, 0); end[1] += dz * R * 0.16;
        const c1 = put(hx, hy, ha + dx * 0.5, l * 0.55, 0); dR += `M${f(hx)} ${f(hy)}Q${c1.map(f).join(" ")} ${end.map(f).join(" ")}`;
        for (let j = 0; j < 13; j++) { const [m, n, o] = h.seeds[i * 13 + j], rr = Math.sqrt((j + 0.6) / 13) * R * 0.2 * bloom, tt = j * 2.39996 + i, fx = end[0] + Math.cos(tt) * rr, fy = end[1] - R * 0.05 * bloom + Math.sin(tt) * rr * 0.45, size_ = lerp(1.1, 4.6, bloom * (0.55 + 0.45 * m)) * size; const d = petal(fx, fy, size_, n * 6, 0.62); if (dz < -0.15) dB += d; else { dF += d; if (bloom > 0.7 && o > 0.35) dE += `M${f(fx)} ${f(fy)}h.1`; } if (!j || j % 4 === 0) dR += `M${end.map(f).join(" ")}L${f(fx)} ${f(fy)}`; }
      }
    });
    if (main) LEAVES.forEach(([u, side, len], i) => { const k = span(p, 0.12 + i * 0.09, 0.5 + i * 0.09); if (!k) return; const [px, py, a] = along(main, u); dL += frond(px, py, a + side * (0.95 + 0.04 * Math.sin(t + i)), len * size * k, 2); });
    set(stems, { d: dS }); set(leaves, { d: dL }); set(rays, { d: dR }); set(far, { d: dB }); set(flowers, { d: dF }); set(eyes, { d: dE });
  };
}

function poppy(g, c, { x, size }) {
  const leaves = s("path", { fill: c.leafDark }, g), ribs = s("path", { fill: "none", stroke: c.vein, "stroke-opacity": 0.6 }, g), stems = s("path", { fill: c.stem }, g), hairs = s("path", { stroke: c.stem, "stroke-width": 0.8 }, g), heads = s("g", {}, g);
  const STEMS = [{ len: 540, lean: 0.1, late: 0, R: 104 }, { len: 400, lean: -0.34, late: 0.16, R: 80 }, { len: 330, lean: 0.52, late: 0.3, bud: true }];
  const parts = STEMS.map(() => { const q = s("g", {}, heads); return { q, back: s("path", { fill: c.redDark }, q), pleat: s("path", { fill: "none", stroke: mix(c.redDark, c.ink, 0.45), "stroke-width": 1, "stroke-opacity": 0.7 }, q), heart: s("path", { fill: c.ink }, q), pins: s("path", { fill: "none", stroke: c.ink, "stroke-width": 1.2 }, q), tips: s("path", { stroke: mix(c.ink, c.white, 0.18), "stroke-width": 4, "stroke-linecap": "round" }, q), front: s("path", { fill: c.red }, q), fold: s("path", { fill: "none", stroke: c.redDark, "stroke-width": 1.1, "stroke-opacity": 0.75 }, q), bud: s("path", { fill: c.leaf }, q), seam: s("path", { fill: "none", stroke: c.leafDark, "stroke-width": 1.4 }, q) }; });
  // a crumpled petal: a fan from the heart with a ragged rim; `cup` closes it
  const petal = (hx, hy, a, R, spread, seed) => { const rim = [], n = 11; for (let i = 0; i <= n; i++) { const v = (i / n) * 2 - 1, rr = R * (1 - 0.2 * v * v * v * v) * (1 + 0.045 * Math.sin(i * 2.7 + seed) + 0.03 * Math.sin(i * 5.1 + seed * 2)); rim.push(put(hx, hy, a + v * spread, rr, 0)); } return { d: spline([[hx, hy], put(hx, hy, a - spread * 0.96, R * 0.5, 0), ...rim, put(hx, hy, a + spread * 0.96, R * 0.5, 0)], true, 0.8), rim }; };
  const pleats = (hx, hy, rim) => rim.slice(1, -1).map((q, i) => `M${f(lerp(hx, q[0], 0.35))} ${f(lerp(hy, q[1], 0.35))}L${f(lerp(hx, q[0], 0.72 + 0.18 * ((i * 37) % 10) / 10))} ${f(lerp(hy, q[1], 0.72 + 0.18 * ((i * 37) % 10) / 10))}`).join("");
  return (p, t) => {
    let dS = "", dH = "", dL = "", dRb = "";
    STEMS.forEach((st, k) => {
      const grow = clamp((p - st.late) / (0.75 - st.late)), P = parts[k]; P.q.style.display = grow > 0 ? "" : "none"; if (grow <= 0) return;
      const open = st.bud ? 0 : span(p, 0.62 + k * 0.12, 0.88 + k * 0.12), nod = st.bud ? 1 : 1 - span(p, 0.5 + k * 0.12, 0.72 + k * 0.12), side = st.lean < 0 ? -1 : 1, sway = 0.05 * Math.sin(t * 1.1 + k * 2);
      const pts = walk(x + st.lean * 30, GROUND, st.len * size * smooth(grow), (u) => st.lean * (1 - u * 0.6) + 0.08 * Math.sin(u * 4 + k * 2) + sway * u + side * nod * 3.0 * clamp((u - 0.86) / 0.14) ** 1.3, 46);
      dS += stroke(pts, (u) => lerp(2.9, 1.8, u) * size);
      for (let i = 3; i < 44; i++) { const q = along(pts, i / 46), m = i % 2 ? 1 : -1; dH += `M${f(q[0])} ${f(q[1])}L${put(q[0], q[1], q[2], 1.5, m * (6 + (i * 7) % 4) * size).map(f).join(" ")}`; }
      const [hx, hy, a] = pts.at(-1);
      if (open < 1) { const b = 25 * size * smooth(grow * 1.4) * (1 - open * 0.7), w = b * 0.6, q = (l, m) => put(hx, hy, a, l * b, m * w); set(P.bud, { d: spline([q(0, 0), q(0.35, 1), q(1.2, 0.92), q(1.85, 0), q(1.2, -0.92), q(0.35, -1)], true) }); set(P.seam, { d: spline([q(0.05, 0.1), q(0.9, 0.35), q(1.8, 0)]) }); P.bud.style.opacity = P.seam.style.opacity = f(1 - smooth(open * 3 - 1)); } else set(P.bud, { d: "" }), set(P.seam, { d: "" });
      if (!open) { for (const n of ["back", "pleat", "heart", "pins", "tips", "front", "fold"]) set(P[n], { d: "" }); return; }
      const R = st.R * size * lerp(0.3, 1, open), sp = lerp(0.25, 0.86, open), B = [petal(hx, hy, a - 0.55 * open, R * 1.02, sp, k), petal(hx, hy, a + 0.6 * open, R, sp, k + 4)], F = [petal(hx, hy, a - 0.98 * open, R * 0.8, sp * 0.74, k + 2), petal(hx, hy, a + 1.02 * open, R * 0.78, sp * 0.72, k + 7)];
      set(P.back, { d: B.map((q) => q.d).join("") }); set(P.pleat, { d: B.map((q) => pleats(hx, hy, q.rim)).join("") }); set(P.front, { d: F.map((q) => q.d).join("") }); set(P.fold, { d: F.map((q) => pleats(hx, hy, q.rim)).join("") });
      let pins = "", tips = ""; for (let i = 0; i < 17; i++) { const v = (i / 16) * 2 - 1, e = put(hx, hy, a + v * 1.05, R * (0.36 + 0.07 * ((i * 5) % 3)) * open, 0); pins += `M${put(hx, hy, a, R * 0.1, 0).map(f).join(" ")}L${e.map(f).join(" ")}`; tips += `M${e.map(f).join(" ")}h.1`; }
      set(P.pins, { d: pins }); set(P.tips, { d: tips }); const h = (l, m) => put(hx, hy, a, l * R, m * R); set(P.heart, { d: spline([h(0.02, 0.05), h(0.12, 0.1), h(0.25, 0.09), h(0.27, 0), h(0.25, -0.09), h(0.12, -0.1), h(0.02, -0.05)], true) });
    });
    [[-1, 0.98, 170, 0.05], [1, 0.9, 150, 0.12], [-1, 0.45, 210, 0.16], [1, 0.36, 180, 0.24]].forEach(([side, tilt, len, late], i) => { // toothed leaves from the foot
      const k = span(p, late, late + 0.42); if (!k) return; const L = len * size * k, mid = walk(x + side * 6, GROUND, L, (u) => side * (tilt * 0.6 + u * 0.8) + 0.03 * Math.sin(t + i), 16), up = [], dn = [];
      for (let j = 0; j <= 16; j++) { const u = j / 16, [px, py, a] = mid[j], w = 27 * size * k * Math.sin(Math.PI * Math.pow(u, 0.7)) * (j % 2 ? 1.1 : 0.4) + 1; up.push(put(px, py, a, j % 2 ? 9 : 0, w)); dn.push(put(px, py, a, j % 2 ? 9 : 0, -w)); }
      dL += spline(up.concat(dn.reverse()), true, 0.6); dRb += "M" + mid.map((q) => f(q[0]) + " " + f(q[1])).join("L");
    });
    set(stems, { d: dS }); set(hairs, { d: dH }); set(leaves, { d: dL }); set(ribs, { d: dRb });
  };
}
const KINDS = { fern, umbel, poppy };

export function mount(el, opts = {}) {
  const c = { ...COLORS, ...opts.colors }, plants = opts.plants ?? DEFAULT; el.style.background = c.ground;
  const svg = root(el, { view: opts.view ?? [0, 90, 1000, 800], title: "Three plants growing", desc: plants.map((q) => q.common ?? q.kind).join(", ") });
  const u = Math.max(1, 12 / ((el.clientWidth / 1000) * 19) || 1); // labels stay readable on a phone
  const grow = plants.map((q) => { const g = s("g", {}, svg), draw = KINDS[q.kind](g, c, { size: 1, ...q }); return draw; });
  s("path", { d: `M60 ${GROUND + 0.5}H940`, stroke: c.label, "stroke-width": 1, "stroke-opacity": 0.55 }, svg);
  if (opts.labels !== false) for (const q of plants) if (q.label) { s("text", { x: q.x, y: f(GROUND + 18 + 16 * u), "text-anchor": "middle", "font-size": f(19 * u), fill: c.label, text: q.common }, svg); s("text", { x: q.x, y: f(GROUND + 18 + 38 * u), "text-anchor": "middle", "font-size": f(15.5 * u), "font-style": "italic", fill: c.label, "fill-opacity": 0.75, text: q.label }, svg); }
  let was = -1, turn = 0;
  const render = (p, t, dt) => { // growing redraws everything; a plant that only sways takes every third frame, which the eye can't tell
    const only = p === was && dt ? turn++ % grow.length : -1; was = p;
    grow.forEach((fn, i) => { if (only < 0 || only === i) fn(clamp(p * 1.08 - i * 0.04), t); });
  };
  const d = drive(el, { by: "time", duration: 9, still: 1, idle: true, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { d.destroy(); svg.remove(); } };
}
