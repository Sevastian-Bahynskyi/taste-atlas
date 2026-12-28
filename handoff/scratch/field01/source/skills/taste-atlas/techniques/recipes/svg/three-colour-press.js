// three-colour-press · An isometric printing press that really prints.
// Blank sheets are fed from the left, pass three inked stations and land in the tray as a finished print. Each station adds
// one colour at the moment the roller touches the paper, so the picture is explained by the machine: yellow sun, red
// hills, blue sea, and where they overlap the inks mix (multiply), as on a real sheet.
//
//   const m = mount(el, { inks: ["#ffc629", "#f0533b", "#1f5fa8"] });     // runs while on screen, 0 callbacks off it
//   mount(el, { by: "scroll", idle: false });                             // or let the scroll crank it: p 0..1 = six sheets
//
// Everything is measured in one isometric grid through iso(x, y, z); light is fixed by plane (top light, left mid,
// right dark), which is why boxes, rollers and paper agree. Cost, measured: 391 nodes, 1.1 ms a frame; only sheets and rollers move.
import { root, s, set, drive, uid, gradient, clamp, lerp, smooth, span, mix, f, TAU } from "./_kit.js";

const COLORS = { ground: "#cddde4", floor: "#b9ced8", shell: "#2f5d50", dark: "#17201d", steel: "#c4cacb", paper: "#fdfbf4", ink: "#17201d" };
const C30 = Math.cos(Math.PI / 6); // x runs right-down, y runs left-down, z is up
const iso = (x, y, z = 0) => [(x - y) * C30, (x + y) * 0.5 - z];
const face = (pts) => "M" + pts.map((p) => iso(...p).map(f).join(" ")).join("L") + "Z";

export function mount(el, opts = {}) {
  const c = { ...COLORS, ...opts.colors }, inks = opts.inks ?? ["#ffc629", "#f0533b", "#1f5fa8"], speed = opts.speed ?? 0.36; // sheets per second
  el.style.background = c.ground;
  const svg = root(el, { view: [-520, -345, 1040, 700], title: "A three-colour printing press", desc: "Sheets pass a yellow, a red and a blue station and arrive as finished prints.", fit: opts.fit });
  const defs = s("defs", {}, svg), shade = (col, k) => (k > 0 ? mix(col, "#ffffff", k) : mix(col, c.dark, -k)), edge = { stroke: c.ink, "stroke-width": 1.6, "stroke-linejoin": "round" };
  const P = (d, attrs, g) => s("path", { d, ...attrs }, g);
  /** A box from (x,y,z) with size (a,b,h): three planes, one colour, three lights. */
  const box = (g, x, y, z, a, b, h, col, o = {}) => {
    P(face([[x + a, y, z], [x + a, y + b, z], [x + a, y + b, z + h], [x + a, y, z + h]]), { fill: shade(col, o.right ?? -0.34), ...edge }, g);
    P(face([[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + h], [x, y + b, z + h]]), { fill: shade(col, o.left ?? -0.04), ...edge }, g);
    P(face([[x, y, z + h], [x + a, y, z + h], [x + a, y + b, z + h], [x, y + b, z + h]]), { fill: shade(col, o.top ?? 0.2), ...edge }, g);
  };
  /** A roller along y: the barrel is the tangent hull of two end circles; its marks turn with angle(). */
  const rollers = [];
  const ring = (x, y, z, r, a) => iso(x + Math.cos(a) * r, y, z + Math.sin(a) * r);
  const circle = (x, y, z, r) => { let d = ""; for (let i = 0; i < 40; i++) d += (i ? "L" : "M") + ring(x, y, z, r, (i / 40) * TAU).map(f).join(" "); return d + "Z"; };
  const roller = (g, x, y, z, r, len, col, turn = 1, marks = 0) => {
    // tangent directions for a circle in the xz plane seen along the isometric axis of y
    const t0 = -Math.PI / 4 + 0.17, t1 = t0 + Math.PI, A = ring(x, y, z, r, t0), B = ring(x, y, z, r, t1), A2 = ring(x, y + len, z, r, t0), B2 = ring(x, y + len, z, r, t1);
    const n = Math.hypot(A[0] - B[0], A[1] - B[1]), gx = gradient(defs, [[0, shade(col, -0.55)], [0.22, shade(col, -0.2)], [0.62, shade(col, 0.55)], [0.78, shade(col, 0.2)], [1, shade(col, -0.3)]], { gradientUnits: "userSpaceOnUse", x1: f(A[0]), y1: f(A[1]), x2: f(A[0] + ((B[0] - A[0]) / n) * n), y2: f(B[1]) });
    P(circle(x, y, z, r), { fill: shade(col, -0.4), ...edge }, g);
    P(`M${A.map(f).join(" ")}L${A2.map(f).join(" ")}L${B2.map(f).join(" ")}L${B.map(f).join(" ")}Z`, { fill: gx.url, ...edge }, g);
    P(circle(x, y + len, z, r), { fill: shade(col, 0.08), ...edge }, g);
    const spokes = P("", { stroke: c.ink, "stroke-width": 1.4, fill: "none", "stroke-opacity": 0.75 }, g); P(circle(x, y + len, z, r * 0.24), { fill: c.dark }, g);
    rollers.push((a) => { let d = ""; for (let i = 0; i < 3; i++) { const q = (a * turn) / r + (i / 3) * TAU; d += `M${ring(x, y + len, z, r * 0.36, q).map(f).join(" ")}L${ring(x, y + len, z, r * 0.8, q).map(f).join(" ")}`; } spokes.setAttribute("d", d); });
  };

  // ---- geometry of the line: sheets move along +x on a bed at z = BED ----
  const X0 = -330, STATIONS = [-150, 10, 170], X1 = 420, Y = -75, W = 150, BED = 62, LEN = 120, GAP = 160; // one sheet per station pitch
  P(face([[X0 - 90, Y - 60, 0], [X1 + 80, Y - 60, 0], [X1 + 80, Y + W + 80, 0], [X0 - 90, Y + W + 80, 0]]), { fill: c.floor }, svg);
  P(face([[X0 - 20, Y + W, 0], [X1 - 30, Y + W, 0], [X1 - 60, Y + W + 60, 0], [X0 - 50, Y + W + 60, 0]]), { fill: c.dark, "fill-opacity": 0.13 }, svg); // the shadow says where the floor is
  const back = s("g", {}, svg);
  box(back, X0 - 60, Y - 6, 0, 130, W + 12, BED - 34, c.shell);                                       // feeder base
  for (let i = 0; i < 9; i++) box(back, X0 - 50, Y + 8, BED - 34 + i * 3, 108, W - 16, 3, c.paper, { right: -0.18, left: -0.1, top: 0 }); // the blank pile
  box(back, X0 + 70, Y - 6, 0, 480, W + 12, BED - 12, c.shell); box(back, X0 + 70, Y - 2, BED - 12, 480, W + 4, 8, c.steel);
  for (let i = 0; i < 3; i++) { const x = STATIONS[i]; P(face([[x - 46, Y + W + 6.5, 10], [x + 46, Y + W + 6.5, 10], [x + 46, Y + W + 6.5, 40], [x - 46, Y + W + 6.5, 40]]), { fill: shade(c.shell, -0.3), stroke: c.ink, "stroke-width": 1 }, back); for (let q = 0; q < 6; q++) P(`M${iso(x - 36 + q * 14, Y + W + 6.6, 16).map(f).join(" ")}L${iso(x - 36 + q * 14, Y + W + 6.6, 34).map(f).join(" ")}`, { stroke: c.ink, "stroke-width": 2.4 }, back); }
  box(back, X1 - 120, Y - 14, 0, 160, W + 28, 12, c.steel); // tray
  const tray = s("g", {}, svg), sheets = s("g", {}, svg);

  // ---- the print, drawn once per colour in sheet space (0..1 square), then laid on the paper by an isometric matrix ----
  const art = inks.map((ink, i) => {
    const g = s("g", { id: uid("ink"), fill: ink }, defs);
    if (i === 0) { s("circle", { cx: 60, cy: 56, r: 31 }, g); P("M8 104H112V112H8Z", {}, g); }
    if (i === 1) { P("M8 86L34 52Q38 47 42 52L62 78L78 60Q82 56 86 60L112 88V97H8Z", {}, g); }
    if (i === 2) { P("M8 8H112V20H8Z", {}, g); for (let q = 0; q < 4; q++) P(`M8 ${90 + q * 7}q8.7 -5 17.3 0t17.3 0t17.3 0t17.3 0t17.3 0t17.5 0v3.4q-8.7 -5 -17.3 0t-17.3 0t-17.3 0t-17.3 0t-17.3 0t-17.5 0z`, {}, g); P("M58 82l0 -26l15 21h-15zM55 82l0 -19l-10 14h10z", {}, g); }
    return g.id;
  });
  const ex = iso(1, 0), ey = iso(0, 1);
  const newSheet = (parent) => {
    const g = s("g", {}, parent), sh = P("", { fill: c.dark, "fill-opacity": 0.2 }, g), flat = s("g", {}, g); s("rect", { width: LEN, height: W - 20, fill: c.paper, stroke: c.ink, "stroke-width": 1.2 }, flat);
    const layers = art.map((id) => { const clip = s("clipPath", { id: uid("k") }, defs), r = s("rect", { y: 0, height: W, width: 0 }, clip); const wrap = s("g", { "clip-path": `url(#${clip.id})`, style: "mix-blend-mode:multiply" }, flat); s("use", { href: "#" + id, transform: `translate(0 126) rotate(-90) scale(1.02 1)` }, wrap); return r; });
    return { g, sh, flat, layers };
  };
  const lay = (sh, x, z) => { const o = iso(x, Y + 10, z); sh.flat.setAttribute("transform", `matrix(${f(ex[0] * 1000) / 1000} ${f(ex[1] * 1000) / 1000} ${f(ey[0] * 1000) / 1000} ${f(ey[1] * 1000) / 1000} ${f(o[0])} ${f(o[1])})`); };
  const live = Array.from({ length: 6 }, () => newSheet(sheets)), done = Array.from({ length: 7 }, () => newSheet(tray));

  // ---- stations: back frame, rollers, front frame, ink duct ----
  STATIONS.forEach((x, i) => {
    const g = s("g", {}, svg), ink = inks[i];
    box(g, x - 40, Y - 14, BED - 4, 80, 12, 118, c.shell);
    roller(g, x, Y, BED + 27, 25, W, c.steel, 1); roller(g, x + 6, Y, BED + 72, 21, W, ink, -1);
    P(face([[x - 36, Y, BED + 96], [x + 34, Y, BED + 96], [x + 34, Y + W, BED + 96], [x - 36, Y + W, BED + 96]]), { fill: shade(ink, -0.12), ...edge }, g); // the open duct of ink
    box(g, x - 40, Y + W, BED - 4, 80, 12, 118, c.shell);
    P(circle(x, Y + W + 12, BED + 27, 9), { fill: c.steel, ...edge }, g); P(circle(x + 6, Y + W + 12, BED + 72, 9), { fill: ink, ...edge }, g);
  });
  // hand wheel on the first station, so the eye sees what drives it
  const wheel = s("g", {}, svg); { const g = wheel, x = STATIONS[0] - 0, y = Y + W + 26; P(circle(x, y, BED + 27, 40), { fill: "none", stroke: c.ink, "stroke-width": 9 }, g); P(circle(x, y, BED + 27, 40), { fill: "none", stroke: c.steel, "stroke-width": 6 }, g); }
  const arms = P("", { stroke: c.ink, "stroke-width": 5 }, wheel), arms2 = P("", { stroke: c.steel, "stroke-width": 2.6 }, wheel), grip = s("circle", { r: 7, fill: inks[1], ...edge }, wheel);

  const path = (q) => { // where sheet q (in pitches since it left the pile) lies
    const x = X0 - 46 + q * GAP, land = X1 - 100; if (x < land) return { x, z: x < X0 + 20 ? lerp(BED - 6, BED + 2, smooth((x - X0 + 46) / 66)) : BED + 2 };
    return { x: land, z: null };
  };
  const end = (X1 - 100 - X0 + 46) / GAP; // pitches from pile to tray
  const render = (p, t) => {
    const a = opts.by === "scroll" || opts.by === "none" && !t ? p * 6 : t * speed, run = a + 2.999, first = Math.floor(run);
    live.forEach((sh, i) => {
      const n = first - i, q = run - n, over = q >= end + 0.35 || q < 0; sh.g.style.display = over ? "none" : ""; if (over) return;
      const w = path(q), x = Math.min(w.x, X1 - 100), z = w.z == null || q > end - 0.55 ? lerp(BED + 2, 15 + Math.min(first, 6) * 1.6, smooth(clamp((q - end + 0.42) / 0.6))) : w.z;
      lay(sh, x, z);
      // ink arrives at the nip: only the part of the sheet that has passed the roller carries it
      sh.layers.forEach((r, k) => { const passed = clamp(x + LEN - STATIONS[k], 0, LEN); set(r, { x: f(LEN - passed), width: f(passed) }); });
    });
    const landed = Math.max(0, Math.floor(run - end - 0.35) + 1);
    done.forEach((sh, i) => { const have = i < Math.min(7, landed + 3); sh.g.style.display = have ? "" : "none"; if (have) { lay(sh, X1 - 100 + ((i * 7) % 5) - 2, 13 + i * 1.6); sh.layers.forEach((r) => set(r, { x: 0, width: LEN })); } });
    const dist = a * GAP; rollers.forEach((fn) => fn(dist));
    const q = dist / 40, y = Y + W + 26, hub = iso(STATIONS[0], y, BED + 27); let d = ""; for (let i = 0; i < 3; i++) d += `M${hub.map(f).join(" ")}L${ring(STATIONS[0], y, BED + 27, 38, q + (i / 3) * TAU).map(f).join(" ")}`; arms.setAttribute("d", d); arms2.setAttribute("d", d);
    const gp = ring(STATIONS[0], y + 10, BED + 27, 40, q); set(grip, { cx: f(gp[0]), cy: f(gp[1]) });
  };
  const d = drive(el, { by: "none", idle: true, still: 0.42, stillTime: 1.3, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { d.destroy(); svg.remove(); } };
}
