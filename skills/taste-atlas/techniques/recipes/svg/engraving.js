// engraving · A still life cut in line, relit while you watch.
// Two pears on a table, drawn the way a banknote is: one family of lines that wraps the form, each line swelling where
// the form turns from the light, a second family crossing it only in the deepest shade. Moving the light re-cuts every
// line, so the drawing stays a drawing at any angle. p first cuts the plate from left to right, then carries the light
// across; the pointer (or arrow keys) can hold the light too.
//
//   const e = mount(el, { by: "scroll", ink: "#1d1a16", paper: "#f3efe6", pitch: 5.6 });   // e.light(0.2), e.seek(1)
//   mount(el, { scene: mySdf })   // any signed-distance scene: { map(x,y,z), id(), bounds, axis, camera } like `pears`
//
// How: rays are marched once through a small distance field on the CPU (the drawing's "measurements"); the lines are
// level sets of a tilted axis, so they bend round the volume by construction. Only their widths change afterwards.
// Cost, measured in Chrome on a slow 2-core machine: about 0.9 s once at mount, 18 ms per relit frame, nothing at rest; 60 nodes.
// Mount it after first paint, or ship the still: svg.outerHTML of a finished frame is an ordinary file of about 300 KB.
import { root, s, set, drive, clamp, lerp, smooth, span, f } from "./_kit.js";

// ---- the measured thing -------------------------------------------------------------------------------------------
const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z); // Math.hypot is several times slower, and this runs millions of times
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
const ball = (x, y, z, r, sy = 1) => (len(x, y / sy, z) - r) * Math.min(1, sy);
const capsule = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => {
  bx -= ax; by -= ay; bz -= az; x -= ax; y -= ay; z -= az;
  const h = clamp((x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz));
  return len(x - bx * h, y - by * h, z - bz * h) - (r0 + (r1 - r0) * h);
};
function pear(x, y, z) { // stands on y = 0, about 2.7 tall
  x -= 0.028 * y * y;
  let d = smin(ball(x, y - 0.98, z, 1.0, 0.95), ball(x + 0.02, y - 1.98, z, 0.55, 1.14), 0.95);
  d = Math.max(d, -(len(x, (y - 2.7) * 1.3, z) - 0.15)); // the hollow round the stalk
  return Math.max(d, -(len(x, y + 0.03, z) - 0.19));       // and round the calyx
}
const stalk = (x, y, z) => smin(capsule(x, y, z, 0.17, 2.45, 0, 0.27, 2.95, 0.02, 0.05, 0.045), capsule(x, y, z, 0.27, 2.95, 0.02, 0.58, 3.32, 0.05, 0.045, 0.085), 0.12);
const turn = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const [cl, sl] = turn(101), [cw, sw] = turn(-24), [cs, ss] = turn(20);
let near = 0; // id of the closest thing, set by map()
export const pears = {
  camera: { from: [0, 2.6, -9.2], at: [-0.04, 1.42, 0], lens: 3.05 },
  bounds: [0, 1.4, 0, 3.4], // a sphere round everything that is not the table
  // the axis each id's lines are cut along; a tilt toward the eye makes them curve round the form
  axis: { 1: [0.1, 0.8, -0.6], 2: [-0.66, 0.5, -0.56] },
  map(x, y, z) { // distance to the nearest object; the table is y = 0 and is added by the marcher
    let X = x - 1.12, Z = z - 0.35, u = X * cs - Z * ss, w = X * ss + Z * cs, d = pear(u, y, w), e = stalk(u, y, w); // standing
    near = 1; if (e < d) { d = e; near = 3; }
    X = x + 1.12; Z = z + 0.42; const u0 = X * cw - Z * sw, Y = y - 0.93; w = X * sw + Z * cw; u = u0 * cl + Y * sl; const v = -u0 * sl + Y * cl + 0.98; // lying down
    e = pear(u, v, w); if (e < d) { d = e; near = 2; }
    e = stalk(u, v, w); if (e < d) { d = e; near = 3; }
    return d;
  },
  id: () => near,
};

// ---- lines --------------------------------------------------------------------------------------------------------
const W = 1000, H = 700, GRID = 3;
function survey({ map, id: idOf, bounds, camera, axis }, pitch) {
  const { from: o, at, lens } = camera;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const n = (v) => { const l = len(...v); return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const F = n(at.map((c, i) => c - o[i])), R = n(cross([0, 1, 0], F)), U = cross(F, R);
  /** Where a ray enters and leaves the sphere round the objects, or null. */
  const within = (p, d) => { const q = [p[0] - bounds[0], p[1] - bounds[1], p[2] - bounds[2]], b = dot(q, d), c = dot(q, q) - bounds[3] ** 2, k = b * b - c; return k < 0 ? null : [Math.max(0, -b - Math.sqrt(k)), -b + Math.sqrt(k)]; };
  const hit = (px, py) => { // viewBox point → { id, p }; id 0 is the table, null the wall behind it
    const a = (px - W / 2) / (H / 2) / lens, b = (H / 2 - py) / (H / 2) / lens, d = n([0, 1, 2].map((i) => F[i] + R[i] * a + U[i] * b));
    const table = d[1] < 0 ? -o[1] / d[1] : Infinity, zone = within(o, d);
    if (zone) for (let i = 0, t = zone[0]; i < 60 && t < Math.min(zone[1], table); i++) {
      const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t, k = map(x, y, z);
      if (k < 0.004) return { id: idOf(), p: [x, y, z] };
      t += k * 0.95;
    }
    return table < 17 ? { id: 0, p: [o[0] + d[0] * table, 0, o[2] + d[2] * table] } : null;
  };
  const normal = ([x, y, z]) => { const e = 0.004; return n([map(x + e, y, z) - map(x - e, y, z), map(x, y + e, z) - map(x, y - e, z), map(x, y, z + e) - map(x, y, z - e)]); };
  const cols = Math.ceil(W / GRID) + 1, rows = Math.ceil(H / GRID) + 1, G = new Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) G[j * cols + i] = hit(i * GRID, j * GRID);

  /** Level sets of value(cell) among cells whose corners pass `mine`, joined into polylines. */
  const levels = (mine, value, step) => {
    const V = G.map((h, k) => (mine(h) ? value(h, (k % cols) * GRID, Math.floor(k / cols) * GRID) / step : NaN));
    const segs = new Map(), key = (q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`;
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, b]) => V[b * cols + a]);
      if (v.some(Number.isNaN)) continue;
      for (let L = Math.ceil(Math.min(...v)); L <= Math.max(...v); L++) {
        const cut = [];
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < L) !== (b < L)) { const t = (L - a) / (b - a), A = c[e], B = c[(e + 1) % 4]; cut.push([lerp(A[0], B[0], t) * GRID, lerp(A[1], B[1], t) * GRID]); } }
        for (let q = 0; q + 1 < cut.length; q += 2) for (const [a, b] of [[cut[q], cut[q + 1]], [cut[q + 1], cut[q]]]) { const k = L + "|" + key(a); if (!segs.has(k)) segs.set(k, []); segs.get(k).push({ to: b, L, used: null }); }
      }
    }
    const lines = [], done = new Set();
    const walk = (k0) => { const out = []; let k = k0; for (;;) { const nx = (segs.get(k) ?? []).find((g) => { const kk = g.L + "|" + key(g.to); return !done.has(k + ">" + kk) && !done.has(kk + ">" + k); }); if (!nx) return out; const kk = nx.L + "|" + key(nx.to); done.add(k + ">" + kk); out.push(nx.to); k = kk; } };
    for (const k of segs.keys()) { const start = k.split("|")[1].split(",").map(Number), a = walk(k); if (!a.length) continue; const b = walk(k); lines.push([...b.reverse(), start, ...a]); }
    return lines.filter((l) => l.length > 2);
  };
  const same = (h, id) => (h ? h.id : -1) === id;
  /** Thin a polyline, run its ends out to the true edge of the form, and look up the surface under every point. */
  const settleLine = (line, id, value, step) => {
    const keep = [line[0]]; for (const q of line) { const l = keep[keep.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > (id === 3 ? 2.5 : 7)) keep.push(q); }
    const push = (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; let lo = 0, hi = GRID * 2.4; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; same(hit(a[0] + (dx / l) * m, a[1] + (dy / l) * m), id) ? (lo = m) : (hi = m); } return [a[0] + (dx / l) * lo, a[1] + (dy / l) * lo]; };
    if (keep.length < 3) return null;
    for (const end of [0, 1]) { // the last measured point can sit a hair from its neighbour, which would throw the end off sideways
      if (Math.hypot(keep[0][0] - keep[1][0], keep[0][1] - keep[1][1]) < 4.5 && keep.length > 3) keep.shift();
      keep.unshift(push(keep[0], keep[1])); keep.reverse();
    }
    return keep.map(([x, y], i) => {
      const h = id === -1 ? null : hit(x, y);
      if (id < 1 || !h || h.id !== id) return { x, y, gap: pitch * 0.92, h: h && h.id === id ? { p: h.p, n: [0, 1, 0] } : null };
      // the true gap to the next line here, so lines that crowd together at the edge of the form get thinner, not solid
      const a = keep[Math.max(0, i - 1)], b = keep[Math.min(keep.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * 2, ny = ((b[0] - a[0]) / l) * 2, v = value(h);
      const g = [hit(x + nx, y + ny), hit(x - nx, y - ny)].filter((q) => q?.id === id).map((q) => (2 * step) / Math.max(1e-6, Math.abs(value(q) - v)));
      return { x, y, gap: g.length ? clamp(g.reduce((s, q) => s + q, 0) / g.length, 1.2, pitch * 1.5) : 2.5, h: { p: h.p, n: normal(h.p) } };
    });
  };
  const eye = (h) => Math.hypot(h.p[0] - o[0], h.p[1] - o[1], h.p[2] - o[2]);
  const unit = (pitch / (H / 2) / lens) * Math.hypot(...o.map((c, i) => c - at[i])); // one pitch, in world units, at the subject
  const families = [];
  const family = (id, cross, value, step) => families.push({ id, cross, lines: levels((h) => same(h, id), value, step).map((l) => settleLine(l, id, value, step)).filter(Boolean) });
  family(-1, false, (h, x, y) => y, pitch * 0.92);
  family(0, true, (h, x, y) => y * 0.9 + x * 0.42, pitch);
  family(0, false, (h, x, y) => y, pitch * 0.92);
  for (const id of [2, 1, 3]) {
    const a = n(axis[id] ?? [0, 1, 0]), b = n(cross(a, [0.35, 0.2, 1])), c = n(a.map((v, i) => v * 0.55 + b[i]));
    if (id === 3) { const k = n(U.map((v, i) => v + R[i] * 0.45)); family(id, false, (h) => dot(h.p, k), unit * 0.6); continue; } // too thin to wrap: straight ticks
    family(id, true, (h) => dot(h.p, c), unit * 0.95);
    family(id, false, (h) => dot(h.p, a), unit * 0.8);
  }
  return { families, map, dot, n, within };
}

// How dark the paper should read under a point, 0..1, for a light at L.
function shade(sv, id, q, L) {
  const torn = 0.1 * Math.sin(q.y * 2.4) * Math.sin(q.y * 0.9 + 1); // no two lines stop at the same place
  if (id === -1) return 0.6 * smooth(1.02 + torn - Math.hypot((q.x - W * (0.5 + L[0] * 0.1)) / 560, (q.y - 330) / 330)); // tone behind the forms lets their lit side stand out
  if (!q.h) return 0;
  const { p, n } = q.h, px = p[0] + n[0] * 0.03, py = p[1] + n[1] * 0.03, pz = p[2] + n[2] * 0.03;
  let lit = clamp(sv.dot(n, L)), zone = lit > 0 && sv.within([px, py, pz], L);
  if (zone) { // soft cast shadow: how closely a ray toward the light misses everything
    let t = Math.max(0.05, zone[0]), k = 1;
    for (let i = 0; i < 18 && t < zone[1]; i++) { const d = sv.map(px + L[0] * t, py + L[1] * t, pz + L[2] * t); if (d < 0.004) { k = 0; break; } k = Math.min(k, (7 * d) / t); t += Math.max(d, 0.06); }
    lit *= smooth(k);
  }
  const open = clamp(Math.min(sv.map(p[0] + n[0] * 0.4, p[1] + n[1] * 0.4, p[2] + n[2] * 0.4), id ? p[1] + n[1] * 0.4 : 1) / 0.4); // contact: corners go dark
  if (id === 0) { const fade = smooth(1.75 * (1 + torn - Math.hypot((q.x - 500) / 520, (q.y - 520) / (q.y < 520 ? 330 : 175)))); return clamp((1 - lit * 1.28) * (0.58 + 0.3 * (1 - open)) + 0.16) * fade; }
  const bounce = clamp(-n[1]) * 0.3 * open + 0.1 * clamp(-L[0] * n[0]); // light thrown back by the table and the room keeps the shadow side alive
  return clamp((id === 3 ? 1.25 : 0.98) - Math.pow(lit, 1.25) * 1.08 - bounce + 0.12 * (1 - open));
}

function cutLine(line, id, crossed, pitch, sv, L, front) {
  // one swelling line → closed outlines; it breaks into dashes, then stops, where the plate is left untouched
  let d = "", left = [], right = [];
  const flush = () => { if (left.length > 1) d += "M" + left.join("L") + "L" + right.reverse().join("L") + "Z"; left = []; right = []; };
  const last = line.length - 1;
  for (let i = 0; i <= last; i++) {
    const q = line[i], a = line[Math.max(0, i - 1)], b = line[Math.min(last, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let k = shade(sv, id, q, L);
    if (crossed) k = clamp((k - 0.6) / 0.4) * 0.5;
    else if (id > 0) k = k < 0.05 || (k < 0.13 && i % 3 === 2) ? 0 : 0.1 + k * 0.68;
    const end = id > 0 ? Math.min(1, 0.45 + 0.3 * Math.min(i, last - i)) : 1; // a burin leaves a point, not a square end
    const w = k * q.gap * 0.5 * end * smooth((front - q.x) / 90 + 0.5);
    if (w < 0.1) { flush(); continue; }
    const nx = (-(b.y - a.y) / l) * w, ny = ((b.x - a.x) / l) * w;
    left.push(f(q.x + nx) + " " + f(q.y + ny)); right.push(f(q.x - nx) + " " + f(q.y - ny));
  }
  flush(); return d;
}

export function mount(el, opts = {}) {
  const { scene = pears, ink = "#1d1a16", paper = "#f3efe6", pitch = 5.6, title = "Two pears, engraved", desc = "A standing and a lying pear on a table, drawn in swelling lines.", interactive = true } = opts;
  el.style.background = paper;
  const svg = root(el, { view: [0, 0, W, H], title, desc, fit: opts.fit ?? "meet" });
  const sv = survey(scene, pitch), layers = [];
  for (const fam of sv.families) for (let i = 0; i < fam.lines.length; i += 12) layers.push({ ...fam, lines: fam.lines.slice(i, i + 12), path: s("path", { fill: ink }, svg) });
  let held = null; // the light, when a hand holds it: 0 left … 1 right
  const render = (p) => {
    const front = lerp(-60, W + 120, span(p, 0, 0.4)), at = held ?? span(p, 0.3, 1), az = lerp(-1.15, 1.05, at);
    const L = sv.n([Math.sin(az) * 0.95, 0.72 + 0.25 * Math.sin(at * Math.PI), -Math.cos(az) * 0.72]);
    for (const { path, lines, id, cross } of layers) set(path, { d: lines.map((l) => cutLine(l, id, cross, pitch, sv, L, front)).join("") });
  };
  const d = drive(el, { by: "time", duration: 5, still: 0.52, ...opts, render });
  const light = (x) => { held = x == null ? null : clamp(x); d.redraw(); };
  const move = (e) => { if (e.pointerType === "touch" && !e.isPrimary) return; const b = el.getBoundingClientRect(); if (d.progress > 0.45) light((e.clientX - b.left) / b.width); };
  const keys = (e) => { const k = { ArrowLeft: -0.08, ArrowRight: 0.08 }[e.key]; if (k) { e.preventDefault(); light((held ?? span(d.progress, 0.3, 1)) + k); } };
  if (interactive) { el.addEventListener("pointermove", move); el.addEventListener("keydown", keys); if (!el.hasAttribute("tabindex")) el.tabIndex = 0; }
  return { ...d, get progress() { return d.progress; }, light, svg, destroy() { d.destroy(); el.removeEventListener("pointermove", move); el.removeEventListener("keydown", keys); svg.remove(); } };
}
