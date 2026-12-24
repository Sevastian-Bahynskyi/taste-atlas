// route-map · A map that draws the route it is telling you about.
// Relief is drawn with illuminated contours: each contour turns pale where the slope faces the light and dark and heavy
// where it faces away, so the land stands up without any shading. The route is not a guessed squiggle: it is found over
// the terrain by a cost search that avoids steep ground, so it contours, climbs by the saddle and switches back like a real path.
// p raises the land, then walks the route; distance, height and the profile below all come from the same line.
//
//   const m = mount(el, { by: "scroll", track: section, seed: 7, stops: [{ at: [.13,.8], name: "Kvia", note: "Boat, 08:10" }, …] });
//   mount(el, { height: (u, v) => metres })      // your own elevation; u and v run 0..1 across the sheet
//   onWalk({ km, metres, stop }) hears the walker, so page copy can follow the map.
//
// Type is set in real pixels (the viewBox is the element's own size), so labels stay legible on a phone.
import { root, s, uid, drive, clamp, lerp, smooth, span, noise, fbm, mix, f, spline, sample } from "./_kit.js";

const STOPS = [
  { at: [0.2, 0.7], name: "Kvia quay", note: "Boat, 08:10", shore: true }, { at: [0.37, 0.5], name: "Storseter", note: "Water, bread" },
  { at: [0.54, 0.4], name: "Skardet", note: "The saddle" }, { at: [0.86, 0.33], name: "Nordbu", note: "Hut, 14 beds" },
];
const PALETTE = { ground: "#c9cfc0", low: "#bcc6b4", lit: "#fdfcf4", shade: "#4d5a4c", water: "#8fb2bd", deep: "#6f97a6", ink: "#1f2a24", route: "#d63a1e", halo: "#d3d8ca" };

// A designed place, not raw noise: four summits, a saddle between them and a fjord; folded noise only cuts the gullies.
const SUMMITS = [[0.33, 0.2, 960, 0.2], [0.72, 0.68, 900, 0.2], [0.95, 0.12, 820, 0.17], [0.6, 0.05, 520, 0.14], [0.98, 0.95, 560, 0.2]], FJORD = [[-0.1, 0.5], [0.06, 0.68], [0.2, 0.84], [0.42, 1.12]];
function land(seed) { // (u, v) place on the sheet, (x, y) the same point in even units → metres
  const n = noise(seed), m = noise(seed + 40);
  return (u, v, x, y) => {
    const a = u + 0.05 * n(x * 3 + 5, y * 3), b = v + 0.05 * n(x * 3, y * 3 + 9);
    let hill = 0.13 + 0.1 * n(x * 2, y * 2); for (const [cu, cv, hgt, r] of SUMMITS) { const q = Math.hypot(a - cu, (b - cv) * 0.9) / r; hill += (hgt / 1000) * (0.55 / (1 + q * q * 1.6) + 0.45 * Math.exp(-q * 1.7)); }
    const gully = 1 - Math.abs(fbm(m, x * 5, y * 5, 3)) * 2.2;
    let shore = 9; for (let i = 1; i < FJORD.length; i++) { const [p, q] = [FJORD[i - 1], FJORD[i]], dx = q[0] - p[0], dy = q[1] - p[1], k = clamp(((a - p[0]) * dx + (b - p[1]) * dy) / (dx * dx + dy * dy)); shore = Math.min(shore, Math.hypot(a - p[0] - dx * k, b - p[1] - dy * k)); }
    shore += 0.05 * n(x * 5.5 + 2, y * 5.5) + 0.02 * n(x * 15, y * 15); // inlets and points
    return 90 + 960 * hill * (0.72 + 0.42 * gully * smooth(hill * 2)) * smooth((shore - 0.05) * 5) - 260 * smooth(1 - shore / 0.095) + 120 * Math.exp(-(((a - 0.115) * 26) ** 2) - ((b - 0.745) * 22) ** 2);
  };
}
/** Contour lines as separate polylines at one level, on a w×h grid of values. Loops come back closed. */
function contour(V, w, h, L) {
  const next = new Map(), id = (i, j, e) => (e === 0 ? `h${i},${j}` : e === 1 ? `v${i + 1},${j}` : e === 2 ? `h${i},${j + 1}` : `v${i},${j}`), at = new Map();
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const c = [V[j * w + i], V[j * w + i + 1], V[(j + 1) * w + i + 1], V[(j + 1) * w + i]], P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], ins = [], outs = [];
    for (let e = 0; e < 4; e++) { const a = c[e], b = c[(e + 1) % 4]; if ((a >= L) === (b >= L)) continue; const t = (L - a) / (b - a), A = P[e], B = P[(e + 1) % 4], k = id(i, j, e); at.set(k, [lerp(A[0], B[0], t), lerp(A[1], B[1], t)]); (a >= L ? outs : ins).push(k); }
    ins.forEach((k, q) => next.set(k, outs[q])); // walk with the high ground always on the same side
  }
  const heads = new Set(next.keys()); for (const v of next.values()) heads.delete(v);
  const lines = [], used = new Set();
  for (const k0 of [...heads, ...next.keys()]) { if (used.has(k0)) continue; const line = []; let k = k0; while (k && !used.has(k)) { used.add(k); line.push(at.get(k)); k = next.get(k); } if (k === k0) line.closed = true; else if (k) line.push(at.get(k)); if (line.length > 5) lines.push(line); }
  return lines;
}
/** Cheapest walk over the grid (Dijkstra with a bucket queue): steep steps cost far more than long ones. */
function walk(V, w, h, cell, a, b, sea) {
  const cost = new Float32Array(w * h).fill(Infinity), from = new Int32Array(w * h).fill(-1), start = a[1] * w + a[0], goal = b[1] * w + b[0], buckets = [[start]];
  cost[start] = 0;
  for (let q = 0; q < buckets.length; q++) for (const k of buckets[q] ?? []) {
    if (Math.floor(cost[k]) !== q) continue; if (k === goal) { q = buckets.length; break; }
    const x = k % w, y = (k / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]) {
      const X = x + dx, Y = y + dy; if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue;
      const j = Y * w + X, l = Math.hypot(dx, dy), g = Math.abs(V[j] - V[k]) / (l * cell); if (V[j] < sea + 6 && j !== goal) continue;
      const c = cost[k] + l * (3 + 520 * g * g + 16 * g); if (c < cost[j]) { cost[j] = c; from[j] = k; (buckets[Math.floor(c)] ??= []).push(j); }
    }
  }
  const path = []; for (let k = goal; k >= 0; k = from[k]) path.push([k % w, (k / w) | 0]); return path.reverse();
}

export function mount(el, opts = {}) {
  const { seed = 11, stops = STOPS, interval = 32, sea = 90, km = 14, onWalk } = opts, pal = { ...PALETTE, ...opts.colors };
  const W = Math.max(320, el.clientWidth), H = Math.max(360, el.clientHeight), bar = Math.min(150, H * 0.22), cell = Math.max(W, H) / 150;
  const w = Math.ceil(W / cell) + 3, h = Math.ceil(H / cell) + 3, height = opts.height ?? land(seed), V = new Float32Array(w * h), metre = (km * 1000) / 150; // metres per cell
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) V[j * w + i] = height(((i - 1) * cell) / W, ((j - 1) * cell) / (H - bar), (i * cell) / Math.max(W, H), (j * cell) / Math.max(W, H));
  const xy = ([i, j]) => [(i - 1) * cell, (j - 1) * cell], value = (x, y) => { const i = clamp(x / cell + 1, 0, w - 1.01), j = clamp(y / cell + 1, 0, h - 1.01), a = i | 0, b = j | 0; return lerp(lerp(V[b * w + a], V[b * w + a + 1], i - a), lerp(V[(b + 1) * w + a], V[(b + 1) * w + a + 1], i - a), j - b); };

  el.style.background = pal.ground;
  const svg = root(el, { view: [0, 0, W, H], title: opts.title ?? `Walk from ${stops[0].name} to ${stops.at(-1).name}`, desc: `Relief map with the route by ${stops.map((q) => q.name).join(", ")}, and its height profile.` });
  const water = s("g", { fill: "none" }, svg), relief = s("g", { fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);

  // relief: every contour is split by the way its slope faces, light from the top left
  const TONES = 7, bands = []; let top = 0;
  for (const v of V) top = Math.max(top, v);
  for (let L = Math.ceil((sea + 10) / interval) * interval; L < top; L += interval) {
    const d = Array(TONES).fill("");
    for (const line of contour(V, w, h, L)) {
      let q = line.map(xy); if (line.closed) q.push(q[0]);
      for (let r = 0; r < 2; r++) q = q.map((c, i) => (i && i < q.length - 1 ? [0, 1].map((a) => (q[i - 1][a] + 2 * c[a] + q[i + 1][a]) / 4) : c)); // take the grid out of the line
      for (let i = 1, run = -1; i < q.length; i++) { const dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], l = Math.hypot(dx, dy) || 1, k = clamp(0.5 + 0.5 * ((dy - dx) / l) * 0.7071, 0, 0.999), tone = (k * TONES) | 0; d[tone] += (tone === run ? "L" : `M${f(q[i - 1][0])} ${f(q[i - 1][1])}L`) + f(q[i][0]) + " " + f(q[i][1]); run = tone; }
    }
    const g = s("g", {}, relief), major = L % (interval * 5) === 0;
    d.forEach((path, i) => { if (!path) return; const k = i / (TONES - 1), a = Math.abs(k - 0.5) * 2; s("path", { d: path, stroke: k < 0.5 ? mix(pal.ground, pal.lit, 0.35 + a * 0.65) : mix(pal.ground, pal.shade, 0.3 + a * 0.6), "stroke-width": f((0.45 + a * 1.05) * (major ? 1.6 : 1)) }, g); });
    bands.push(g);
  }
  // water: the shore, then its lines repeated inward the way old charts do it
  const P = new Float32Array((w + 2) * (h + 2)).fill(1e4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P[(j + 1) * (w + 2) + i + 1] = V[j * w + i];
  [0, 14, 34, 62, 100, 150, 220].forEach((below, i) => { const d = contour(P, w + 2, h + 2, sea - below).filter((l) => l.closed).map((l) => spline(l.map(([a, b]) => xy([a - 1, b - 1])), true)).join(""); if (d) s("path", { d, fill: i ? "none" : pal.water, stroke: i ? pal.deep : pal.shade, "stroke-width": i ? 0.9 : 1.1, "stroke-opacity": i ? f(0.9 - i * 0.11) : 0.7 }, water); });

  if (!opts.height) { // the water's name follows the water, letter-spaced and leaning, as map lettering does
    const run = s("path", { id: uid("n"), d: spline(FJORD.map(([u, v]) => [u * W, v * (H - bar)])), fill: "none" }, svg);
    s("textPath", { href: "#" + run.id, startOffset: "50%", text: opts.waterName ?? "Kviafjorden" }, s("text", { fill: pal.ink, "fill-opacity": 0.75, "font-size": 15, "font-style": "italic", "letter-spacing": W < 600 ? 3 : 8, "text-anchor": "middle", dy: 5 }, svg));
  }

  // the walk
  const land0 = H - bar, cellOf = ([u, v]) => [Math.round((u * W) / cell + 1), Math.round((v * land0) / cell + 1)], raw = [], marks = [];
  // a stop with shore: true moves to the nearest coast
  const snap = ([i, j]) => { let best = [i, j], bd = 1e9; for (let b = 2; b < h - bar / cell - 2; b++) for (let a = 2; a < w - 2; a++) { const v = V[b * w + a], q = Math.hypot(a - i, b - j); if (v > sea + 4 && v < sea + 45 && q < bd) { bd = q; best = [a, b]; } } return best; };
  const spots = stops.map((q) => (q.shore ? snap(cellOf(q.at)) : cellOf(q.at)));
  stops.forEach((q, i) => { if (i) { const leg = walk(V, w, h, metre, spots[i - 1], spots[i], sea); raw.push(...leg.slice(i > 1 ? 1 : 0)); } marks.push(Math.max(0, raw.length - 1)); });
  let line = raw.map(xy); for (let k = 0; k < 2; k++) line = line.map((q, i) => (marks.includes(i) ? q : [0, 1].map((a) => (line[i - 1][a] + q[a] * 2 + line[i + 1][a]) / 4)));
  const fine = sample(line, 4), run = [0]; for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const total = run.at(-1), length = (total / cell) * metre / 1000, where = (k) => { const L = k * total; let i = 1; while (i < run.length - 1 && run[i] < L) i++; const t = clamp((L - run[i - 1]) / (run[i] - run[i - 1] || 1)); return [lerp(fine[i - 1][0], fine[i][0], t), lerp(fine[i - 1][1], fine[i][1], t)]; };
  const d = spline(line), stopK = marks.map((i) => run[Math.min(run.length - 1, i * 4)] / total);
  s("path", { d, fill: "none", stroke: pal.ground, "stroke-width": 8, "stroke-linejoin": "round", "stroke-opacity": 0.75 }, svg);
  s("path", { d, fill: "none", stroke: pal.route, "stroke-width": 1.6, "stroke-dasharray": "0.1 6", "stroke-linecap": "round" }, svg);
  const done = s("path", { d, fill: "none", stroke: pal.route, "stroke-width": 3.4, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "0 2" }, svg);

  // names: haloed with the ground colour, on the side with more room
  const type = s("g", { fill: pal.ink, "font-size": 14, stroke: pal.halo, "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke" }, svg), names = [];
  stops.forEach((q, i) => {
    const [x, y] = where(stopK[i]), left = q.side === "left" || (!q.side && x > W * 0.66), g = s("g", {}, type), dx = left ? -14 : 14;
    s("rect", { x: f(x - 5), y: f(y - 5), width: 10, height: 10, fill: pal.halo, stroke: pal.ink, "stroke-width": 2 }, svg);
    s("text", { x: f(x + dx), y: f(y - 1), "text-anchor": left ? "end" : "start", "font-weight": 650, text: q.name }, g);
    if (q.note) s("text", { x: f(x + dx), y: f(y + 15), "text-anchor": left ? "end" : "start", "font-size": 12.5, text: q.note }, g);
    names.push(g);
  });
  const peaks = []; for (let j = 4; j < h - 4 - bar / cell; j++) for (let i = 5; i < w - 5; i++) { const v = V[j * w + i]; if (v < 420) continue; let ok = true; for (let b = -4; b <= 4 && ok; b++) for (let a = -4; a <= 4; a++) if (V[(j + b) * w + i + a] > v) { ok = false; break; } if (ok) peaks.push([...xy([i, j]), v]); }
  peaks.sort((a, b) => b[2] - a[2]).filter(([x, y], i, all) => x > 30 && x < W - 60 && y > 24 && !all.slice(0, i).some((q) => Math.hypot(q[0] - x, q[1] - y) < 120) && !stops.some((_, k) => { const q = where(stopK[k]); return Math.hypot(q[0] - x, q[1] - y) < 90; })).slice(0, W < 600 ? 2 : 4)
    .forEach(([x, y, v]) => { s("path", { d: `M${f(x)} ${f(y - 5)}l5 9h-10z`, fill: pal.ink, stroke: "none" }, type); s("text", { x: f(x + 10), y: f(y + 4), "font-size": 12, "font-style": "italic", text: Math.round(v) }, type); });

  // profile, same line, same colour
  const foot = s("g", {}, svg), x0 = 20, x1 = W - 20, y1 = H - 30, y0 = H - bar + 34, hs = Array.from({ length: 121 }, (_, i) => Math.max(sea, value(...where(i / 120)))), hi = Math.max(...hs), py = (v) => lerp(y1, y0, (v - sea) / (hi - sea));
  s("rect", { x: 0, y: f(H - bar), width: W, height: bar, fill: pal.ground }, foot); s("line", { x1: 0, x2: W, y1: f(H - bar), y2: f(H - bar), stroke: pal.ink, "stroke-width": 1 }, foot);
  const prof = hs.map((v, i) => [lerp(x0, x1, i / 120), py(v)]), clip = s("clipPath", { id: uid("c") }, foot), window_ = s("rect", { x: 0, y: 0, height: H, width: 0 }, clip), area = `${spline(prof)}L${x1} ${y1}L${x0} ${y1}Z`;
  s("path", { d: area, fill: pal.shade, "fill-opacity": 0.22 }, foot); s("path", { d: area, fill: pal.route, "clip-path": `url(#${clip.id})` }, foot);
  stopK.forEach((k, i) => s("text", { x: f(lerp(x0, x1, k)), y: H - 12, "font-size": 12, fill: pal.ink, "text-anchor": i ? (i === stopK.length - 1 ? "end" : "middle") : "start", text: `${(k * length).toFixed(1)} km` }, foot));
  const read = s("text", { x: x0, y: f(H - bar + 22), "font-size": 13, "font-weight": 600, fill: pal.ink, style: "font-variant-numeric:tabular-nums" }, foot);
  const head = s("circle", { r: 6.5, fill: pal.route, stroke: pal.lit, "stroke-width": 2.5 }, svg);

  let climbed = hs.reduce((a, v, i) => a + Math.max(0, i ? v - hs[i - 1] : 0), 0), shown = -1;
  const render = (p) => {
    bands.forEach((g, i) => { g.style.opacity = f(span(p, (i / bands.length) * 0.16, (i / bands.length) * 0.16 + 0.1)); });
    const k = span(p, 0.22, 0.98, (x) => x), [x, y] = where(k), v = Math.max(sea, value(x, y)), stop = stopK.findLastIndex((q) => k >= q - 0.004);
    done.setAttribute("stroke-dasharray", `${f(k * 1000) / 1000} 2`); head.setAttribute("cx", f(x)); head.setAttribute("cy", f(y)); window_.setAttribute("width", f(lerp(x0, x1, k)));
    names.forEach((g, i) => { g.style.opacity = f(span(k, stopK[i] - 0.06, stopK[i], smooth) * 0.65 + 0.35 * span(p, 0.12, 0.2)); });
    read.textContent = k >= 1 ? `${length.toFixed(1)} km, ${Math.round(climbed / 10) * 10} m of climbing` : `${(k * length).toFixed(1)} km, ${Math.round(v)} m above sea`;
    if (onWalk && Math.abs(k - shown) > 0.002) { shown = k; onWalk({ km: k * length, metres: v, stop, name: stops[stop]?.name }); }
  };
  const dr = drive(el, { by: "time", duration: 9, still: 1, ...opts, render });
  return { ...dr, get progress() { return dr.progress; }, svg, length, destroy() { dr.destroy(); svg.remove(); } };
}
