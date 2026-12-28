// brew-cutaway · How a stovetop coffee pot works, in one drawing that runs.
// First the pot as you know it, faceted and polished; then the front is wiped away and the same outline becomes an
// engineering section: cut metal hatched at 45°, water, basket, column. p heats it: bubbles, pressure pushes the water
// up the funnel, coffee wells out of the column and fills the top. Volume is conserved (what leaves below arrives above).
//
//   const b = mount(el, { by: "scroll", track: section, onStep: (i) => copy.show(i) });
//   steps: 0 outside · 1 cut open · 2 water heats · 3 pressure lifts it · 4 coffee arrives · 5 done
//
// Why a section works on a product page: it answers "what is inside?" with the real geometry, once, and the reader
// controls the pace. To draw another product, replace the profile lists: every wall is the outer profile and an inner one.
import { root, s, set, drive, gradient, uid, clamp, lerp, span, smooth, rng, poly, spline, f, mix, TAU } from "./_kit.js";

const COLORS = { ground: "#dfe5e6", ink: "#17232b", cut: "#f7f9f8", hatch: "#33464f", inside: "#c4d0d3", water: "#6fb0c8", hot: "#8fc3cf", coffee: "#3b1c10", crema: "#b9753c", grounds: "#59301d", heat: "#e4502a", grip: "#1b2125", metal: "#b3bfc4", quiet: "#56676f" };
const CX = 400;
// half profiles, [half-width, y], top to bottom; the drawing mirrors them round x = CX
const BASE_OUT = [[104, 512], [116, 530], [152, 742], [152, 760], [146, 768]], BASE_IN = [[92, 536], [106, 540], [140, 740], [138, 756]];
const TOP_IN = [[130, 196], [85, 446], [80, 452]];
const both = (half) => [...half.map(([x, y]) => [CX + x, y]), ...half.slice().reverse().map(([x, y]) => [CX - x, y])];
const at = (half, y) => { for (let i = 1; i < half.length; i++) if (y <= half[i][1]) return lerp(half[i - 1][0], half[i][0], clamp((y - half[i - 1][1]) / (half[i][1] - half[i - 1][1] || 1))); return half.at(-1)[0]; };

export function mount(el, opts = {}) {
  const { onStep, labels = true } = opts, c = { ...COLORS, ...opts.colors };
  el.style.background = c.ground;
  const px = clamp(12 / ((Math.min(el.clientWidth / 800, el.clientHeight / 900)) * 21) || 1, 1, 1.35), pad = (px - 1) * 150; // names at 12 px or more, and the room they then need
  const svg = root(el, { view: [-pad, 0, 800 + pad, 900], title: "Inside a stovetop coffee pot", desc: "The pot is cut open. Water heats in the base, pressure pushes it up through the grounds, and coffee fills the top." });
  const defs = s("defs", {}, svg), P = (d, attrs, g) => s("path", { d, ...attrs }, g), line = { stroke: c.ink, "stroke-width": 2, "stroke-linejoin": "round" };
  const hatch = s("pattern", { id: uid("h"), width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs); s("rect", { width: 7, height: 7, fill: c.cut }, hatch); s("line", { x1: 0, x2: 0, y1: 0, y2: 7, stroke: c.hatch, "stroke-width": 1.7 }, hatch);
  const hatchB = s("pattern", { id: uid("h"), width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)" }, defs); s("rect", { width: 6, height: 6, fill: c.cut }, hatchB); s("line", { x1: 0, x2: 0, y1: 0, y2: 6, stroke: c.hatch, "stroke-width": 1.5 }, hatchB);
  const cut = { fill: `url(#${hatch.id})`, ...line }, cutB = { fill: `url(#${hatchB.id})`, ...line }; // touching parts hatch opposite ways

  // the stove: a glass top, a glow that is the only warm light in the drawing
  const glow = gradient(defs, [[0, c.heat, 0.9], [0.5, c.heat, 0.35], [1, c.heat, 0]], { cx: 0.5, cy: 0.5, r: 0.5 }, "radialGradient");
  s("ellipse", { cx: CX, cy: 800, rx: 330, ry: 26, fill: c.ink, "fill-opacity": 0.1 }, svg);
  const ember = s("ellipse", { cx: CX, cy: 782, rx: 200, ry: 26, fill: glow.url }, svg);
  s("rect", { x: 130, y: 776, width: 540, height: 9, rx: 3, fill: c.ink }, svg);
  const coil = s("rect", { x: 268, y: 770, width: 264, height: 5, rx: 2.5, fill: c.heat }, svg);

  // fixed outside parts, shared by both states: grip, knob, spout
  const solid = s("g", {}, svg);
  P("M520 222L600 214Q640 212 640 250L630 420Q628 440 612 440L604 440Q592 440 592 424L596 268Q596 256 584 257L516 264Z", { fill: c.grip, ...line }, solid);
  P("M604 240Q618 240 617 256L610 416", { fill: "none", stroke: mix(c.grip, "#ffffff", 0.45), "stroke-width": 3, "stroke-linecap": "round" }, solid);
  P(poly([[262, 196], [214, 182], [270, 268]], true), { fill: c.metal, ...line }, solid);

  // ---- the section ----
  const section = s("g", {}, svg), clipBase = s("clipPath", { id: uid("c") }, defs), clipTop = s("clipPath", { id: uid("c") }, defs);
  P(poly(both(BASE_IN), true), {}, clipBase); P(poly(both(TOP_IN), true), {}, clipTop);
  P(poly(both(BASE_IN), true), { fill: c.inside }, section); P(poly(both(TOP_IN), true), { fill: c.inside }, section);
  const wet = s("g", { "clip-path": `url(#${clipBase.id})` }, section), water = P("", { fill: c.water }, wet), skin = P("", { fill: "none", stroke: mix(c.water, "#ffffff", 0.7), "stroke-width": 3 }, wet), bubbles = s("g", { fill: "none", stroke: mix(c.water, "#ffffff", 0.75), "stroke-width": 1.6 }, wet);
  const cup = s("g", { "clip-path": `url(#${clipTop.id})` }, section), brew = P("", { fill: c.coffee }, cup), crema = P("", { fill: "none", stroke: c.crema, "stroke-width": 7 }, cup);
  P(poly([...BASE_OUT.map(([x, y]) => [CX + x, y]), ...BASE_OUT.slice().reverse().map(([x, y]) => [CX - x, y]), ...BASE_IN.map(([x, y]) => [CX - x, y]), ...BASE_IN.slice().reverse().map(([x, y]) => [CX + x, y])], true), cut, section);
  // funnel: basket, cone, tube
  const tube = 9, wall = 4, funnel = (o) => [[88 + o, 512], [88 + o, 552], [tube + o, 586], [tube + o, 748]];
  P(poly([...funnel(0).map(([x, y]) => [CX - x, y]), ...funnel(0).slice().reverse().map(([x, y]) => [CX + x, y])], true), { fill: c.inside }, section);
  const lift = s("rect", { x: CX - tube, width: tube * 2, fill: c.water }, section);
  P(poly(both([[86, 516], [86, 551], [60, 562]]), true), { fill: c.grounds }, section);
  const r = rng(4); let specks = "", soak = s("clipPath", { id: uid("c") }, defs), soaked = s("rect", { x: 300, width: 200, y: 516, height: 60 }, soak);
  for (let i = 0; i < 260; i++) { const y = 518 + r() * 42, x = CX + (r() * 2 - 1) * (y > 551 ? 58 : 84); specks += `M${f(x)} ${f(y)}h.1`; }
  P(specks, { stroke: mix(c.grounds, "#e8b98d", 0.42), "stroke-width": 2.6, "stroke-linecap": "round" }, section);
  P(poly(both([[86, 516], [86, 551], [60, 562]]), true), { fill: c.coffee, "fill-opacity": 0.72, "clip-path": `url(#${soak.id})` }, section);
  P(poly([[CX - 60, 562], [CX + 60, 562]]), { stroke: c.ink, "stroke-width": 3, "stroke-dasharray": "4 4" }, section);
  for (const m of [-1, 1]) P(poly([...funnel(0).map(([x, y]) => [CX + m * x, y]), ...funnel(wall).slice().reverse().map(([x, y]) => [CX + m * x, y])], true), { ...cutB, "stroke-width": 1.6 }, section);
  // top chamber: walls, floor with the column standing on it
  for (const m of [-1, 1]) P(poly([[138, 196], [94, 446], [118, 462], [118, 512], [106, 512], [106, 500], [12, 494], [14, 452], [80, 452], [130, 196]].map(([x, y]) => [CX + m * x, y]), true), cut, section);
  const column = (o) => [[14 + o, 494], [10 + o, 300], [7 + o, 286]];
  P(poly([...column(0).map(([x, y]) => [CX - x, y]), ...column(0).slice().reverse().map(([x, y]) => [CX + x, y])], true), { fill: c.inside }, section);
  const rise = s("rect", { x: CX - 11, width: 22, fill: c.coffee }, section);
  for (const m of [-1, 1]) P(poly([...column(0).map(([x, y]) => [CX + m * x, y]), ...column(5).slice().reverse().map(([x, y]) => [CX + m * x, y])], true), { ...cutB, "stroke-width": 1.6 }, section);
  P(poly([[CX - 88, 512], [CX + 88, 512]]), { stroke: c.ink, "stroke-width": 5, "stroke-dasharray": "5 3" }, section); // filter plate
  for (const m of [-1, 1]) s("rect", { x: CX + m * 103 - 9, y: 505, width: 18, height: 8, rx: 2, fill: c.heat, ...line, "stroke-width": 1.5 }, section); // gasket
  const pour = P("", { fill: "none", stroke: c.coffee, "stroke-width": 6, "stroke-linecap": "round" }, section);
  // safety valve, in the wall above the water line
  s("rect", { x: 262, y: 604, width: 26, height: 17, rx: 3, fill: c.heat, ...line, "stroke-width": 1.6 }, section); s("rect", { x: 252, y: 608, width: 11, height: 9, rx: 2, fill: c.metal, ...line, "stroke-width": 1.6 }, section);
  // lid
  P(`M${CX - 144} 194L${CX - 138} 182Q${CX} 142 ${CX + 138} 182L${CX + 144} 194L${CX + 130} 194Q${CX} 154 ${CX - 130} 194Z`, cut, section);

  // ---- the outside: the same outline as eight polished faces ----
  const wipe = s("clipPath", { id: uid("c") }, defs), window_ = s("rect", { y: 0, height: 900 }, wipe), outside = s("g", { "clip-path": `url(#${wipe.id})` }, svg);
  const EDGES = [-1, -0.8, -0.32, 0.32, 0.8, 1], LIGHT = [0.22, 0.9, 0.62, 0.16, -0.35];
  const facets = (half) => EDGES.slice(1).forEach((b, i) => { const a = EDGES[i], v = LIGHT[i], base = v > 0 ? mix(c.metal, "#ffffff", v) : mix(c.metal, c.ink, -v), g = gradient(defs, [[0, mix(base, "#ffffff", 0.35)], [0.45, base], [0.8, mix(base, c.ink, 0.2)], [1, mix(base, c.ink, 0.08)]], { x1: 0, x2: 0.15, y1: 0, y2: 1 }); P(poly([...half.map(([x, y]) => [CX + x * a, y]), ...half.slice().reverse().map(([x, y]) => [CX + x * b, y])], true), { fill: g.url, stroke: mix(base, "#ffffff", 0.5), "stroke-width": 1 }, outside); });
  facets(BASE_OUT); facets([[140, 194], [94, 450]]);
  P(poly(both([[94, 450], [120, 462], [120, 508], [104, 514]]), true), { fill: gradient(defs, [[0, mix(c.metal, c.ink, 0.35)], [0.18, "#ffffff"], [0.34, c.metal], [0.72, mix(c.metal, c.ink, 0.45)], [1, mix(c.metal, c.ink, 0.15)]]).url, ...line }, outside);
  for (let i = 0; i < 4; i++) P(`M${CX - 119} ${470 + i * 9}H${CX + 119}`, { stroke: c.ink, "stroke-opacity": 0.35, "stroke-width": 1.4 }, outside);
  P(`M${CX - 144} 194L${CX - 138} 182Q${CX} 142 ${CX + 138} 182L${CX + 144} 194Z`, { fill: gradient(defs, [[0, c.metal], [0.25, "#ffffff"], [0.6, c.metal], [1, mix(c.metal, c.ink, 0.45)]]).url, ...line }, outside);
  s("circle", { cx: 275, cy: 612, r: 11, fill: mix(c.metal, "#ffffff", 0.5), ...line }, outside); s("circle", { cx: 275, cy: 612, r: 4, fill: c.ink }, outside);
  P(poly(both(BASE_OUT), true), { fill: "none", ...line }, outside); P(poly(both([[140, 194], [94, 450]]), true), { fill: "none", ...line }, outside);
  P(`M${CX - 14} 160L${CX - 20} 128Q${CX - 20} 112 ${CX} 112T${CX + 20} 128L${CX + 14} 160Z`, { fill: c.grip, ...line }, svg); P(`M${CX - 9} 146L${CX - 12} 128`, { stroke: mix(c.grip, "#ffffff", 0.5), "stroke-width": 3, "stroke-linecap": "round" }, svg);
  const edge = P("", { stroke: c.heat, "stroke-width": 2 }, svg);
  const steam = [0, 1, 2].map(() => P("", { fill: "none", stroke: "#ffffff", "stroke-width": 7, "stroke-linecap": "round" }, svg));

  // names: one size, one rule, all leaders horizontal
  const NOTES = [["Column", 388, 330, 1, 0.62], ["Filter plate", 330, 512, 1, 0.3], ["Ground coffee", 340, 540, 1, 0.24], ["Safety valve", 254, 612, 1, 0.3], ["Funnel", 391, 662, 1, 0.5], ["Water", 300, 706, 1, 0.24]];
  const names = labels ? NOTES.map(([name, x, y, , when], i) => { const g = s("g", { fill: c.ink, "font-size": f(21 * px) }, svg), ty = y + [0, -14, 14, 0, 0, 0][i]; P(`M160 ${ty}H${x - 60 - (i === 1 || i === 2 ? 20 : 0)}L${x} ${y}`, { stroke: c.ink, "stroke-width": 1.3, fill: "none" }, g); s("circle", { cx: x, cy: y, r: 3.4 }, g); s("text", { x: 150, y: ty + 7, "text-anchor": "end", text: name }, g); return { g, when }; }) : [];
  const beads = Array.from({ length: 46 }, () => ({ x: r() * 2 - 1, v: 0.35 + r() * 0.65, o: r(), k: 1.6 + r() * 4.2, n: s("circle", {}, bubbles) }));

  let step = -1;
  const surface = (half, y, amp, t, hump = 0) => { const w = at(half, y) + 6, pts = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; pts.push([CX + u * w, y + amp * Math.sin(u * 7 + t * 5) + amp * 0.6 * Math.sin(u * 13 - t * 7) - hump * Math.exp(-u * u * 30)]); } return pts; };
  const render = (p, t) => {
    const open = span(p, 0.06, 0.24), heat = span(p, 0.2, 0.5), go = span(p, 0.44, 0.94, (x) => x), rate = Math.min(1, go * 8) * Math.min(1, (1 - go) * 10), end = span(p, 0.93, 1);
    set(window_, { x: 0, width: f(lerp(640, 200, open)) }); outside.style.visibility = open >= 1 ? "hidden" : "visible"; section.style.visibility = open ? "visible" : "hidden";
    set(edge, { d: `M${f(lerp(640, 200, open))} 100V790` }); edge.style.opacity = f(Math.min(1, open * 12) * Math.min(1, (1 - open) * 12));
    ember.style.opacity = coil.style.opacity = f(clamp(0.12 + span(p, 0.14, 0.3) * (1 - end * 0.75)));
    const low = lerp(628, 738, go), hum = heat * 2.4 * (0.4 + rate * 0.6), top = surface(BASE_IN, low, hum, t);
    set(water, { d: spline(top) + "L580 780L220 780Z", fill: mix(c.water, c.hot, heat) }); set(skin, { d: spline(top) });
    for (const b of beads) { const k = (b.o + t * b.v * 0.55) % 1, y = 752 - k * (752 - low), x = CX + b.x * at(BASE_IN, y) * 0.92 + Math.sin(k * 9 + b.o * 9) * 3; set(b.n, { cx: f(x), cy: f(y), r: f(b.k * (0.4 + k * 0.6) * heat) }); b.n.style.opacity = y < low + 5 || Math.abs(x - CX) < 18 ? 0 : 1; }
    const climb = span(p, 0.4, 0.5), h = lerp(low, 562, climb) * (1 - end) + end * low; set(lift, { y: f(h), height: f(Math.max(0, 748 - h)) });
    set(soaked, { y: f(lerp(576, 512, span(p, 0.48, 0.57))) });
    const up = lerp(494, 288, span(p, 0.53, 0.62)); set(rise, { y: f(up), height: f(494 - up) }); rise.style.opacity = p > 0.53 ? 1 : 0;
    const full = span(p, 0.62, 0.95, (x) => x), y = lerp(452, 322, Math.sqrt(full)), topBrew = surface(TOP_IN, y, 1.6 * rate, t);
    set(brew, { d: full ? spline(topBrew) + "L540 470L260 470Z" : "" }); set(crema, { d: full ? spline(topBrew) : "", "stroke-width": f(3 + 7 * full) });
    const flow = rate * span(p, 0.6, 0.64), j = Math.sin(t * 9) * 1.5; set(pour, { d: flow > 0.02 ? `M${CX - 8} 290C${CX - 26} ${276 + j} ${CX - 27} 296 ${CX - 26} ${f(y)}M${CX + 8} 290C${CX + 26} ${276 - j} ${CX + 27} 296 ${CX + 26} ${f(y)}` : "", "stroke-width": f(2 + 5 * flow) });
    steam.forEach((n, i) => { const k = span(p, 0.7, 0.9), x = 214 - i * 13, a = t * 1.4 + i * 2; set(n, { d: spline([0, 1, 2, 3, 4].map((q) => [x - q * 6 + Math.sin(a - q * 1.1) * (3 + q * 4), 168 - q * 26 - i * 9])) }); n.style.opacity = f(k * (0.42 - i * 0.09)); });
    names.forEach(({ g, when }) => { g.style.opacity = f(span(p, when, when + 0.06)); });
    const now = p < 0.06 ? 0 : p < 0.24 ? 1 : p < 0.44 ? 2 : p < 0.62 ? 3 : p < 0.95 ? 4 : 5; if (now !== step) onStep?.((step = now));
  };
  const d = drive(el, { by: "time", duration: 14, still: 0.78, stillTime: 1.3, idle: true, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { d.destroy(); svg.remove(); } };
}
