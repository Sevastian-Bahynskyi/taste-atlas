// sealed-letter · Paper, letterpress, wax and riso ink, all of it filters over plain shapes.
// p pours a pool of wax onto the flap, presses the die, lifts it, and the seal is there: rim, crest and thumbed edge,
// lit from the top left like everything else on the desk.
//
//   const m = mount(el, { by: "scroll", seal: "TARN", lines: ["You are asked", "to supper"] });
//   import { material } from "./sealed-letter.js";   shape.setAttribute("filter", material(defs, "wax", { color: "#a3221f" }));
//
// The one idea behind every material here: ALPHA IS HEIGHT. Draw the shape as a relief map (more opaque = higher), blur
// it a little so edges become slopes, then let feDiffuseLighting and feSpecularLighting light the slope. Rules:
//   one light for every filter on the page (AZIMUTH, ELEVATION); keep surfaceScale under 9 or edges turn to plastic;
//   put colour in at the end (multiply by the diffuse term), never as lighting-color alone; add a second, wide, weak
//   highlight or wax looks like glass. A filtered group is repainted whenever anything inside it changes, so
//   animate transform or opacity on its parent, and only change the relief itself during the press (0.6 s).
import { root, s, set, drive, uid, gradient, clamp, lerp, span, settle, smooth, noise, rng, spline, f, mix, TAU } from "./_kit.js";

const AZIMUTH = 235, ELEVATION = 52; // the desk lamp: top left
const fe = (parent, tag, attrs, ...kids) => { const n = s("fe" + tag, attrs, parent); n.append(...kids); return n; };
const sunlight = (e = ELEVATION) => s("feDistantLight", { azimuth: AZIMUTH, elevation: e });

/** Adds a filter to defs and returns its url(). kind: wax, paper, press (sunk into paper), riso, stamp (dry rubber-stamp ink). */
export function material(defs, kind, { color = "#a3221f", depth, seed = 3 } = {}) {
  const x = s("filter", { id: uid(kind), x: "-15%", y: "-15%", width: "130%", height: "130%", "color-interpolation-filters": "sRGB" }, defs);
  if (kind === "wax") {
    fe(x, "Turbulence", { type: "fractalNoise", baseFrequency: 0.016, numOctaves: 2, seed, result: "wobble" });
    fe(x, "DisplacementMap", { in: "SourceAlpha", in2: "wobble", scale: 5, xChannelSelector: "R", yChannelSelector: "G", result: "relief" });
    fe(x, "GaussianBlur", { in: "relief", stdDeviation: 2.1, result: "h" }); fe(x, "GaussianBlur", { in: "relief", stdDeviation: 6, result: "wide" });
    fe(x, "ComponentTransfer", { in: "relief", result: "body" }, s("feFuncA", { type: "linear", slope: 6, intercept: -0.6 }));
    fe(x, "Flood", { "flood-color": color, result: "ink" });
    fe(x, "DiffuseLighting", { in: "h", surfaceScale: depth ?? 9, diffuseConstant: 1.18, "lighting-color": "#ffffff", result: "dif" }, sunlight(55));
    fe(x, "Composite", { in: "ink", in2: "dif", operator: "arithmetic", k1: 0.92, k2: 0.02, result: "lit" });
    fe(x, "SpecularLighting", { in: "h", surfaceScale: (depth ?? 9) * 0.8, specularConstant: 0.85, specularExponent: 34, "lighting-color": "#ffe9df", result: "hard" }, sunlight(48));
    fe(x, "SpecularLighting", { in: "wide", surfaceScale: 10, specularConstant: 0.22, specularExponent: 9, "lighting-color": "#ff9d86", result: "soft" }, sunlight(48));
    fe(x, "Composite", { in: "lit", in2: "soft", operator: "arithmetic", k2: 1, k3: 0.55, result: "a" }); fe(x, "Composite", { in: "a", in2: "hard", operator: "arithmetic", k2: 1, k3: 0.8, result: "b" }); fe(x, "Composite", { in: "b", in2: "body", operator: "in" });
  } else if (kind === "paper") {
    fe(x, "Turbulence", { type: "fractalNoise", baseFrequency: "0.42 0.5", numOctaves: 4, seed, result: "n" });
    fe(x, "DiffuseLighting", { in: "n", surfaceScale: depth ?? 0.75, diffuseConstant: 1.27, "lighting-color": "#ffffff", result: "tooth" }, sunlight());
    fe(x, "Composite", { in: "SourceGraphic", in2: "tooth", operator: "arithmetic", k1: 1, result: "p" }); fe(x, "Composite", { in: "p", in2: "SourceAlpha", operator: "in" });
  } else if (kind === "press") { // the die goes in: shadow falls on the edge nearest the lamp, light on the far one
    fe(x, "GaussianBlur", { in: "SourceAlpha", stdDeviation: 0.9, result: "h" }); fe(x, "Offset", { in: "SourceAlpha", dx: 1.3, dy: 1.7, result: "o" }); fe(x, "GaussianBlur", { in: "o", stdDeviation: 1.1, result: "o" });
    fe(x, "Flood", { "flood-color": "#000000", "flood-opacity": 0.62, result: "k" }); fe(x, "Composite", { in: "k", in2: "o", operator: "out", result: "in0" }); fe(x, "Composite", { in: "in0", in2: "SourceAlpha", operator: "in", result: "inner" });
    fe(x, "Offset", { in: "SourceAlpha", dx: 1.3, dy: 1.7, result: "l" }); fe(x, "Flood", { "flood-color": "#ffffff", "flood-opacity": 1, result: "w" }); fe(x, "Composite", { in: "w", in2: "l", operator: "in", result: "lip" });
    fe(x, "Merge", {}, s("feMergeNode", { in: "lip" }), s("feMergeNode", { in: "SourceGraphic" }), s("feMergeNode", { in: "inner" }));
  } else { // riso and stamp: ink that did not reach every fibre
    const dry = kind === "stamp"; fe(x, "Turbulence", { type: "fractalNoise", baseFrequency: dry ? 0.24 : 0.72, numOctaves: dry ? 3 : 2, seed, result: "n" });
    fe(x, "ColorMatrix", { in: "n", values: `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${dry ? "-7 0 0 0 4.5" : "-5.2 0 0 0 3.9"}`, result: "holes" }); fe(x, "Composite", { in: "SourceGraphic", in2: "holes", operator: "in" });
  }
  return `url(#${x.id})`;
}

export function mount(el, opts = {}) {
  const c = { desk: "#3f5a52", envelope: "#d9c3a0", card: "#f6f2e8", ink: "#23343a", wax: "#a3221f", blue: "#2f5fb3", pink: "#f0605d", yellow: "#ffc93c", ...opts.colors }, lines = opts.lines ?? ["You are asked", "to supper"], seal = opts.seal ?? "TARN HOUSE";
  el.style.background = c.desk;
  const asp = el.clientWidth / el.clientHeight || 1.46, tall = asp < 0.9, at = tall ? { post: [800, -40], card: [570, 190], env: [640, 660] } : { post: [902, 236], card: [330, 262], env: [640, 566] }; // three things on a desk, laid out again for a phone
  const svg = root(el, { view: tall ? [285, 435 - 355 / asp, 710, 710 / asp] : asp > 1.5 ? [600 - 410 * asp, 0, 820 * asp, 820] : [0, 0, 1200, 820], title: "A letter closed with wax", desc: "A pressed invitation, a stamped envelope and a wax seal.", fit: opts.fit ?? "slice" }), defs = s("defs", {}, svg), P = (d, attrs, g) => s("path", { d, ...attrs }, g);
  const paper = material(defs, "paper"), soft = s("filter", { id: uid("sh"), x: "-20%", y: "-20%", width: "150%", height: "150%" }, defs); s("feGaussianBlur", { stdDeviation: 16 }, soft); const tight = s("filter", { id: uid("sh"), x: "-20%", y: "-20%", width: "150%", height: "150%" }, defs); s("feGaussianBlur", { stdDeviation: 4 }, tight);
  s("rect", { x: -500, y: -500, width: 2200, height: 1900, fill: c.desk, filter: material(defs, "paper", { depth: 1.5, seed: 8 }) }, svg);
  s("rect", { x: -500, y: -500, width: 2200, height: 1900, fill: gradient(defs, [[0, "#fff6dc", 0.3], [0.45, "#fff6dc", 0.05], [1, "#04100d", 0.5]], { cx: 0.36, cy: 0.3, r: 0.72 }, "radialGradient").url }, svg);
  /** A sheet lying on the desk: contact shadow, cast shadow, then the paper itself. */
  const lie = (x, y, w, h, turn, fill, draw) => { const g = s("g", { transform: `translate(${x} ${y}) rotate(${turn})` }, svg); s("rect", { x: -w / 2 + 14, y: -h / 2 + 20, width: w, height: h, fill: "#06110e", opacity: 0.42, filter: `url(#${soft.id})` }, g); s("rect", { x: -w / 2 + 2, y: -h / 2 + 4, width: w, height: h, fill: "#06110e", opacity: 0.55, filter: `url(#${tight.id})` }, g); s("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 2, fill, filter: paper }, g); draw(g, w, h); return g; };

  // the addressed envelope, half off the desk, with a riso stamp and a dry postmark
  lie(...at.post, 560, 370, 7, mix(c.envelope, "#ffffff", 0.18), (g, w, h) => {
    const st = s("g", { transform: `translate(${w / 2 - 128} ${-h / 2 + 26})` }, g), W = 100, H = 122, R = 4.6; let d = "M0 0"; const tooth = (n, dx, dy) => { for (let i = 0; i < n; i++) d += `l${f(dx * 0.42)} ${f(dy * 0.42)}a${R} ${R} 0 0 0 ${f(dx * 1.16)} ${f(dy * 1.16)}l${f(dx * 0.42)} ${f(dy * 0.42)}`; }; tooth(8, W / 16, 0); tooth(10, 0, H / 20); tooth(8, -W / 16, 0); tooth(10, 0, -H / 20);
    P(d + "Z", { fill: "#06110e", opacity: 0.35, transform: "translate(2 3)", filter: `url(#${tight.id})` }, st); P(d + "Z", { fill: c.card }, st);
    const art = s("g", { style: "mix-blend-mode:multiply" }, st), a = s("g", { fill: c.yellow, filter: material(defs, "riso", { seed: 2 }) }, art), b = s("g", { fill: c.pink, filter: material(defs, "riso", { seed: 5 }), style: "mix-blend-mode:multiply" }, art), e = s("g", { fill: c.blue, filter: material(defs, "riso", { seed: 9 }), style: "mix-blend-mode:multiply" }, art);
    s("rect", { x: 10, y: 10, width: 80, height: 102 }, a); s("circle", { cx: 51.5, cy: 47, r: 23 }, b); P("M11 82Q30 58 48 78T91 70V113H11Z", {}, b); P("M9 92Q26 80 44 90T89 86V111H9Z", {}, e); P("M46 86L62 86L58 92H50ZM53 84V58L64 81Z", {}, e); s("text", { x: 84, y: 25, "text-anchor": "end", "font-size": 13, "font-weight": 700, text: "14" }, e);
    const pm = s("g", { transform: `translate(${w / 2 - 178} ${-h / 2 + 94}) rotate(-13)`, fill: "none", stroke: c.ink, "stroke-width": 2.6, opacity: 0.8, filter: material(defs, "stamp", { seed: 4 }) }, g); s("circle", { r: 46 }, pm); s("circle", { r: 29 }, pm); for (let i = 0; i < 5; i++) P(`M50 ${-28 + i * 14}q16 -7 32 0t32 0t32 0t32 0`, {}, pm);
    const ring = P("M-37 0A37 37 0 1 1 37 0A37 37 0 1 1 -37 0", { id: uid("r"), stroke: "none" }, pm); s("textPath", { href: "#" + ring.id, startOffset: "6%", text: "TARN · NORTH OFFICE ·" }, s("text", { fill: c.ink, stroke: "none", "font-size": 12, "font-weight": 600, "letter-spacing": 2.1, dy: 4 }, pm)); s("text", { "text-anchor": "middle", y: 5, "font-size": 15, "font-weight": 700, fill: c.ink, stroke: "none", text: "9 MAR" }, pm);
    ["Ines Holloway", "4 Quarry Lane", "Upper Tarn"].forEach((q, i) => s("text", { x: -150, y: 22 + i * 36, "font-size": 27, "font-style": "italic", "font-family": opts.serif ?? "Newsreader, Georgia, serif", fill: c.ink, text: q }, g));
  });
  // the card: type pressed into cotton paper
  lie(...at.card, 430, 560, -6, c.card, (g, w, h) => {
    const t = s("g", { filter: material(defs, "press"), fill: c.ink, "text-anchor": "middle", "font-family": opts.serif ?? "Newsreader, Georgia, serif" }, g);
    s("rect", { x: -w / 2 + 24, y: -h / 2 + 24, width: w - 48, height: h - 48, fill: "none", stroke: c.ink, "stroke-width": 2 }, t); lines.forEach((q, i) => s("text", { y: -148 + i * 60, "font-size": 58, "letter-spacing": "-.02em", text: q }, t)); (opts.small ?? ["Saturday the fourteenth", "Seven o'clock, coats for the walk back"]).forEach((q, i) => s("text", { y: -30 + i * 30, "font-size": 21, "font-style": "italic", text: q }, t));
  });
  // the sealed envelope in front, flap down
  const env = lie(...at.env, 640, 410, -2.5, c.envelope, (g, w, h) => {
    const flap = `M${-w / 2} ${-h / 2}H${w / 2}L26 46Q0 68 -26 46Z`; P(`M${-w / 2} ${h / 2}L-20 6M${w / 2} ${h / 2}L20 6`, { stroke: mix(c.envelope, "#3a2a12", 0.35), "stroke-width": 1.6, fill: "none" }, g);
    P(flap, { fill: "#2a1c08", opacity: 0.5, transform: "translate(3 9)", filter: `url(#${tight.id})` }, g); P(flap, { fill: mix(c.envelope, "#ffffff", 0.1), filter: paper }, g); P(`M${-w / 2} ${-h / 2}L-26 46Q0 68 26 46L${w / 2} ${-h / 2}`, { fill: "none", stroke: mix(c.envelope, "#ffffff", 0.6), "stroke-width": 1.6 }, g);
  });

  // ---- the seal: a relief map in greys of alpha, everything white-on-white until the filter lights it ----
  const wax = s("g", { transform: "translate(2 34)" }, env), cast = s("ellipse", { cx: 5, cy: 9, rx: 92, ry: 88, fill: "#2a0d05", opacity: 0.6, filter: `url(#${tight.id})` }, wax), warm = s("g", { filter: material(defs, "wax", { color: c.wax }) }, wax), pool = P("", { "fill-opacity": 0.55 }, warm), rim = P("", { fill: "none", stroke: "#000", "stroke-width": 17, "stroke-opacity": 0.42 }, warm), crest = s("g", { "fill-opacity": 0.42 }, warm);
  const n = noise(6), edge = (R, w) => spline(Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU, q = R * (1 + w * (0.9 * n(Math.cos(a) * 1.3 + 4, Math.sin(a) * 1.3) + 0.35 * n(Math.cos(a) * 3.4, Math.sin(a) * 3.4 + 7))); return [Math.cos(a) * q, Math.sin(a) * q]; }), true);
  // crest: a peak over water inside a beaded ring, name round the edge
  P("M-29 6L-4 -34L7 -17L13 -25L31 6Z", {}, crest); for (let i = 0; i < 3; i++) P(`M${-30 + i * 6} ${15 + i * 9}H${30 - i * 6}`, { stroke: "#000", "stroke-opacity": 0.42, "stroke-width": 4.4, "stroke-linecap": "round" }, crest);
  const path = P("M-52 0A52 52 0 1 1 52 0A52 52 0 1 1 -52 0", { id: uid("r"), fill: "none" }, crest); s("textPath", { href: "#" + path.id, startOffset: "25%", "text-anchor": "middle", text: seal }, s("text", { "font-size": 17, "font-weight": 700, "letter-spacing": 3.4 }, crest)); let beads = ""; for (let i = 0; i < 17; i++) { const a = 0.35 + (i / 16) * (Math.PI - 0.7); beads += `M${f(Math.cos(a) * 57)} ${f(Math.sin(a) * 57)}h.1`; } P(beads, { stroke: "#000", "stroke-opacity": 0.42, "stroke-width": 5.4, "stroke-linecap": "round" }, crest);
  // the die: a brass stamp that comes down, holds, and leaves
  const die = s("g", {}, env), dieShade = s("ellipse", { cx: 0, cy: 0, rx: 74, ry: 70, fill: "#1a0a04", filter: `url(#${soft.id})` }, die), brass = s("g", {}, die), br = gradient(defs, [[0, "#6d4a18"], [0.2, "#f6dfa0"], [0.36, "#c99a44"], [0.7, "#8a5f22"], [1, "#d3ab5c"]]), woodG = gradient(defs, [[0, "#24120a"], [0.24, "#9a5f3a"], [0.45, "#6b3a20"], [1, "#22100a"]]);
  P("M-70 0A70 26 0 0 0 70 0V-26A70 26 0 0 0 -70 -26Z", { fill: br.url }, brass); s("ellipse", { cy: -26, rx: 70, ry: 26, fill: "#e6c67e" }, brass); P("M-24 -34Q-20 -66 -15 -84H15Q20 -66 24 -34Q0 -24 -24 -34Z", { fill: br.url }, brass); P("M-18 -84C-34 -128 -36 -190 -24 -226Q0 -250 24 -226C36 -190 34 -128 18 -84Q0 -76 -18 -84Z", { fill: woodG.url }, brass);

  let key = "";
  const render = (p) => {
    const pour = span(p, 0.04, 0.34), press = span(p, 0.52, 0.6, (x) => x * x), lift = span(p, 0.7, 0.9, smooth), sunk = settle(clamp((p - 0.55) / 0.12)) * (p > 0.55 ? 1 : 0);
    const state = `${f(pour)}|${f(sunk)}`; // only touch the relief when it really changed: every change repaints the filter
    if (state !== key) { key = state; const R = 82 * Math.sqrt(pour); set(pool, { d: pour ? edge(R + 9 * sunk, 0.1 + 0.03 * sunk) : "" }); set(rim, { d: sunk ? edge(76 + 5 * sunk, 0.035) : "", "stroke-opacity": f(0.42 * sunk) }); crest.style.opacity = f(sunk); set(cast, { rx: f(R * 1.06 + 6 * sunk), ry: f(R + 6 * sunk) }); cast.style.opacity = f(0.6 * pour); }
    const shown = span(p, 0.36, 0.42) * (1 - span(p, 0.82, 0.9)), y = lerp(-330, 6, press) - 380 * lift, high = 1 - press + lift; die.style.display = shown ? "" : "none"; brass.setAttribute("transform", `translate(${f(high * 34)} ${f(y)})`); brass.style.opacity = f(shown); set(dieShade, { cx: f(14 + 66 * high), cy: f(20 + 60 * high) }); dieShade.style.opacity = f(shown * (0.7 - 0.45 * Math.min(1, high)));
  };
  const d = drive(el, { by: "time", duration: 4.2, still: 1, ...opts, render });
  return { ...d, get progress() { return d.progress; }, svg, destroy() { d.destroy(); svg.remove(); } };
}
