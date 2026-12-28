// icon-morph · An icon set where any icon can become any other.
// Every icon is exactly five strokes on a 24 px grid. Before a change the strokes are paired so that the total travel is
// smallest (all 120 pairings, both directions, closed shapes also rolled round), and each stroke then turns, scales and
// reshapes at the same time in its own frame. So the bars of a menu rotate into a cross instead of collapsing through
// a point, which is what mixing raw coordinates does.
//
//   import { icon } from "./icon-morph.js";
//   const i = icon(button, "menu", { size: 24 });   button.onclick = () => i.to(open ? "close" : "menu");
//   mount(el)      // the specimen sheet: twelve useful pairs, hover, focus or press to change one
//
// Timing: 320 ms on "settle" (a 6 % overshoot) for a toggle under the finger, 480 ms when it announces a result.
// A morph should say "same control, other state". For unrelated icons, cross-fade instead.
import { root, s, drive, clamp, lerp, settle, span, smooth, f, TAU } from "./_kit.js";

const N = 72; // samples per stroke
const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ring = (cx, cy, r, from = -0.25) => Object.assign(arc(cx, cy, r, from, from + 1), { closed: true });
const loop = (...p) => Object.assign([...p, p[0]], { closed: true });
const bez = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
/** A rounded box, corner radius q. */
const box = (x, y, w, h, q) => Object.assign([...arc(x + w - q, y + q, q, -0.25, 0, 6), ...arc(x + w - q, y + h - q, q, 0, 0.25, 6), ...arc(x + q, y + h - q, q, 0.25, 0.5, 6), ...arc(x + q, y + q, q, 0.5, 0.75, 6), [x + w - q, y]], { closed: true });

/** A circle bitten by another: both arcs run between the two points where the circles cross. */
const crescent = (x, y, r, X, Y, R) => { const d = Math.hypot(X - x, Y - y), a = Math.atan2(Y - y, X - x) / TAU, u = Math.acos((r * r + d * d - R * R) / (2 * r * d)) / TAU, v = Math.acos((R * R + d * d - r * r) / (2 * R * d)) / TAU; return Object.assign([...arc(x, y, r, a + u, a + 1 - u, 34), ...arc(X, Y, R, a + 0.5 + v, a + 0.5 - v, 20)], { closed: true }); };

/** The set. One to five strokes each; missing ones ride on top of the last, so nothing ever appears from nowhere. */
export const ICONS = {
  menu: [[[4, 7], [20, 7]], [[4, 12], [20, 12]], [[4, 17], [20, 17]]], close: [[[6, 6], [18, 18]], [[18, 6], [6, 18]]],
  plus: [[[12, 5], [12, 19]], [[5, 12], [19, 12]]], check: [[[5, 12.6], [10, 17.5], [19.5, 7]]],
  play: [loop([8, 5], [19, 12], [8, 19])], pause: [box(6.5, 5, 3.6, 14, 1), box(13.9, 5, 3.6, 14, 1)],
  right: [[[4, 12], [20, 12]], [[13.5, 5.5], [20, 12], [13.5, 18.5]]], left: [[[20, 12], [4, 12]], [[10.5, 5.5], [4, 12], [10.5, 18.5]]], down: [[[12, 4], [12, 16]], [[6.5, 10.5], [12, 16], [17.5, 10.5]], [[5, 20], [19, 20]]],
  search: [ring(10.8, 10.8, 6.3), [[15.4, 15.4], [20, 20]]],
  sun: [ring(12, 12, 4), [[12, 2.6], [12, 4.8]], [[12, 19.2], [12, 21.4]], [[2.6, 12], [4.8, 12]], [[19.2, 12], [21.4, 12]]], moon: [crescent(12, 12, 8.4, 16.6, 7.4, 7.2)],
  lock: [box(5, 10.5, 14, 9.5, 2), [[8, 10.5], [8, 8], ...arc(12, 8, 4, 0.5, 1, 12), [16, 10.5]], [[12, 14.4], [12, 16.2]]], unlock: [box(5, 10.5, 14, 9.5, 2), [[8, 10.5], [8, 6.6], ...arc(12, 6.6, 4, 0.5, 0.92, 12)], [[12, 14.4], [12, 16.2]]],
  eye: [Object.assign([...bez([2.6, 12], [6, 5.6], [18, 5.6], [21.4, 12]), ...bez([21.4, 12], [18, 18.4], [6, 18.4], [2.6, 12])], { closed: true }), ring(12, 12, 3)], hidden: [Object.assign([...bez([2.6, 12], [6, 5.6], [18, 5.6], [21.4, 12]), ...bez([21.4, 12], [18, 18.4], [6, 18.4], [2.6, 12])], { closed: true }), [[4.5, 4.5], [19.5, 19.5]]],
  bell: [[[4.5, 17], ...bez([6.4, 14.4], [6.4, 12], [6.4, 11], [6.4, 9.6], 4), ...arc(12, 9.4, 5.6, 0.5, 1, 16), ...bez([17.6, 9.8], [17.6, 11], [17.6, 13], [19.5, 17], 5), [4.5, 17]], arc(12, 19.2, 2, 0.02, 0.48, 10), [[12, 2.6], [12, 3.8]]], mail: [box(3.5, 5.5, 17, 13, 2), [[4.2, 7], [12, 13], [19.8, 7]]],
  volume: [loop([4, 9.5], [7.6, 9.5], [12, 5.5], [12, 18.5], [7.6, 14.5], [4, 14.5]), arc(12, 12, 4, -0.12, 0.12, 8), arc(12, 12, 7.6, -0.13, 0.13, 10)], mute: [loop([4, 9.5], [7.6, 9.5], [12, 5.5], [12, 18.5], [7.6, 14.5], [4, 14.5]), [[15.5, 9.5], [20.5, 14.5]], [[20.5, 9.5], [15.5, 14.5]]],
  grid: [box(4, 4, 6.6, 6.6, 1.4), box(13.4, 4, 6.6, 6.6, 1.4), box(4, 13.4, 6.6, 6.6, 1.4), box(13.4, 13.4, 6.6, 6.6, 1.4)], list: [[[4, 6], [20, 6]], [[4, 10], [20, 10]], [[4, 14], [20, 14]], [[4, 18], [20, 18]]],
  expand: [[[14, 4], [20, 4], [20, 10]], [[10, 20], [4, 20], [4, 14]], [[20, 4], [13.8, 10.2]], [[4, 20], [10.2, 13.8]]], shrink: [[[14, 4], [14, 10], [20, 10]], [[10, 20], [10, 14], [4, 14]], [[14, 10], [20, 4]], [[10, 14], [4, 20]]],
  copy: [box(8.5, 8.5, 11.5, 11.5, 2), [[15.5, 5.8], [15, 4.6], [14, 4], [6, 4], [4.6, 4.6], [4, 6], [4, 14], [4.6, 15], [5.8, 15.5]]],
};

/** Even samples along a polyline, with its corners kept: a sample near a corner moves onto it. */
function resample(p) {
  const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = at.at(-1) || 1, res = [], n = p.closed ? N : N - 1;
  for (let k = 0, i = 1; k < N; k++) { const d = (k / n) * L; while (i < p.length - 1 && at[i] < d) i++; const t = clamp((d - at[i - 1]) / (at[i] - at[i - 1] || 1)); res.push([lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t)]); }
  for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))); if (turn > 0.45) res[Math.min(N - 1, Math.round((at[i] / L) * n))] = [...b]; }
  return Object.assign(res, { closed: p.closed });
}
const cache = {}, strokes = (name) => (cache[name] ??= (() => { const a = ICONS[name].map(resample); while (a.length < 5) a.push(a[(a.length * 2 + 1) % ICONS[name].length]); return a; })());
const PERMS = (() => { const r = []; const go = (a, rest) => (rest.length ? rest.forEach((x, i) => go([...a, x], rest.filter((_, j) => j !== i))) : r.push(a)); go([], [0, 1, 2, 3, 4]); return r; })();
const travel = (a, b) => { let d = 0; for (let i = 0; i < N; i += 6) d += (a[i][0] - b[i][0]) ** 2 + (a[i][1] - b[i][1]) ** 2; return d; };
const variants = (p) => { const res = [p, Object.assign([...p].reverse(), { closed: p.closed })]; if (p.closed) for (const base of res.slice()) for (let k = 6; k < N; k += 6) res.push(Object.assign([...base.slice(k), ...base.slice(0, k)], { closed: true })); return res; };

/** Pair the strokes of two icons; returns draw(k) → path data. */
export function morph(from, to) {
  const A = strokes(from), B = strokes(to), best = A.map((a) => B.map((b) => variants(b).reduce((m, v) => { const d = travel(a, v); return d < m.d ? { d, v } : m; }, { d: Infinity }))), perm = PERMS.reduce((m, q) => { const d = q.reduce((sum, j, i) => sum + best[i][j].d, 0); return d < m.d ? { d, q } : m; }, { d: Infinity }).q;
  const pairs = A.map((a, i) => {
    const b = best[i][perm[i]].v, mid = (p) => p.reduce((m, q) => [m[0] + q[0] / N, m[1] + q[1] / N], [0, 0]), ca = mid(a), cb = mid(b);
    // the turn that best carries a onto b (2D Procrustes); what is left over is a change of shape
    let x = 0, y = 0; for (let k = 0; k < N; k++) { const p = [a[k][0] - ca[0], a[k][1] - ca[1]], q = [b[k][0] - cb[0], b[k][1] - cb[1]]; x += p[0] * q[0] + p[1] * q[1]; y += p[0] * q[1] - p[1] * q[0]; }
    return { a, b, ca, cb, turn: Math.hypot(x, y) < 1e-3 ? 0 : Math.atan2(y, x) };
  });
  return (k) => pairs.map(({ a, b, ca, cb, turn }) => {
    const c = Math.cos(turn), q = Math.sin(turn), c1 = Math.cos(turn * k), s1 = Math.sin(turn * k), o = [lerp(ca[0], cb[0], k), lerp(ca[1], cb[1], k)];
    const pts = a.map((p, i) => { const r = [b[i][0] - cb[0], b[i][1] - cb[1]], back = [r[0] * c + r[1] * q, -r[0] * q + r[1] * c], m = [lerp(p[0] - ca[0], back[0], k), lerp(p[1] - ca[1], back[1], k)]; return f(o[0] + m[0] * c1 - m[1] * s1) + " " + f(o[1] + m[0] * s1 + m[1] * c1); });
    return "M" + pts.join("L") + ((k < 0.5 ? a.closed : b.closed) ? "Z" : "");
  }).join("");
}

/** One icon in an element. Inherits currentColor; decorative by default, so name the button, not the icon. */
export function icon(el, name, { size = 24, weight = 1.75, ms = 320, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches } = {}) {
  const svg = s("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", "stroke-width": weight, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, el), path = s("path", { d: morph(name, name)(0) }, svg);
  let now = name, raf = 0, k = 1, draw;
  return {
    svg, path, get name() { return now; },
    to(next, { duration = ms } = {}) { if (next === now) return; cancelAnimationFrame(raf); draw = morph(now, next); now = next; const t0 = performance.now(), step = (t) => { k = reduced ? 1 : clamp((t - t0) / duration); path.setAttribute("d", draw(k === 1 ? 1 : settle(k))); if (k < 1) raf = requestAnimationFrame(step); }; step(t0); if (!reduced) raf = requestAnimationFrame(step); },
    destroy() { cancelAnimationFrame(raf); svg.remove(); },
  };
}

export const PAIRS = [["menu", "close"], ["play", "pause"], ["search", "close"], ["plus", "check"], ["right", "check"], ["sun", "moon"], ["lock", "unlock"], ["eye", "hidden"], ["volume", "mute"], ["grid", "list"], ["expand", "shrink"], ["bell", "mail"]];
export function mount(el, opts = {}) {
  const pairs = opts.pairs ?? PAIRS, c = { ground: "#0f4a3c", cell: "#0c4033", ink: "#f3efdf", ...opts.colors }, cols = el.clientWidth < 560 ? 3 : 4, rows = Math.ceil(pairs.length / cols);
  el.style.background = c.ground;
  const svg = root(el, { view: [0, 0, cols * 40 + 8, rows * 40 + 8], title: "Icons that change into each other", desc: pairs.map((q) => q.join(" to ")).join(", ") }), cells = [];
  pairs.forEach(([a, b], i) => {
    const g = s("g", { transform: `translate(${8 + (i % cols) * 40} ${8 + Math.floor(i / cols) * 40})`, tabindex: 0, role: "button", "aria-label": `${a}, ${b}`, style: "cursor:pointer;outline-offset:3px" }, svg);
    s("rect", { width: 32, height: 32, rx: 5, fill: c.cell }, g); const path = s("path", { transform: "translate(4 4)", fill: "none", stroke: c.ink, "stroke-width": opts.weight ?? 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }, g), draw = morph(a, b);
    const cell = { k: 0, goal: 0, own: false, draw, path }; cells.push(cell);
    const flip = () => { cell.own = true; cell.goal = cell.goal ? 0 : 1; cell.from = cell.k; cell.t0 = performance.now(); if (d.reduced) { cell.k = cell.goal; d.redraw(); } else step(); };
    g.addEventListener("click", flip); g.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && flip()); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
  });
  let raf = 0; const step = () => { cancelAnimationFrame(raf); let busy = false; const now = performance.now(); for (const q of cells) if (q.own) { const u = clamp((now - q.t0) / 380); q.k = lerp(q.from, q.goal, u === 1 ? 1 : settle(u)); if (u < 1) busy = true; q.path.setAttribute("d", q.draw(q.k)); } if (busy) raf = requestAnimationFrame(step); };
  // p sends the change across the sheet as a wave, there and back
  const render = (p) => cells.forEach((q, i) => { if (!q.own) { const o = ((i % cols) + Math.floor(i / cols)) / (cols + rows) * 0.32; q.k = settle(clamp((p - 0.06 - o) / 0.2)) - span(p, 0.6 + o, 0.76 + o, smooth); } q.path.setAttribute("d", q.draw(q.k)); });
  const d = drive(el, { by: "time", loop: true, duration: 7, still: 0.5, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { cancelAnimationFrame(raf); d.destroy(); svg.remove(); } };
}
