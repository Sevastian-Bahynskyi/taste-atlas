// paper-dive · A cut-paper sea you sink through.
// Sheets of coloured paper stand one behind another. As p runs the eye goes down: the nearer the sheet, the faster it
// passes, so depth comes from speed, overlap and the soft shadow each sheet throws on the next, never from blur.
// A line hangs from the little boat through every scene to the lamp at the bottom; it is the thread of the page.
//
//   const d = mount(el, { by: "scroll", track: section, depth: 3800, onDepth: (metres) => … });
//
// Why it is smooth: each sheet is its own <svg>, painted once with its shadow and then only moved by the compositor
// (transform on the sheet, never inside it). A shadow filter on something that repaints every frame is what makes
// most SVG parallax stutter. Cost, measured: 0.2 ms of script a frame; the memory is the price (about 20 layers), so mount it once a page.
import { s, uid, drive, clamp, lerp, ramp, rng, noise, spline, stroke, sample, f, mix, TAU } from "./_kit.js";

const COLORS = { sky: "#f4dfa8", sun: "#e9552f", cloud: "#fbf3dc", boat: "#e9552f", trim: "#fbf3dc", ink: "#101c2c", lamp: "#ffd36b", whale: "#2c4a6b", belly: "#c9d9dc", sea: ["#7cc6c0", "#46a3ad", "#2a7d95", "#1c5a7c", "#143f60", "#0d2a45", "#081a2e"] };
const TRAVEL = 3300; // how far the eye sinks, in drawing units (900 = one screen height)

export function mount(el, opts = {}) {
  const c = { ...COLORS, ...opts.colors }, metres = opts.depth ?? 3800, r = rng(9), n1 = noise(4);
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0;overflow:hidden;contain:strict"; host.setAttribute("role", "img"); host.setAttribute("aria-label", "A cut-paper sea: a boat on top, a whale halfway, a lamp on the sea floor."); el.append(host);
  const sheets = [], tint = ramp([[0, c.sea[2]], [0.25, c.sea[2]], [0.5, mix(c.sea[3], c.sea[2], 0.3)], [0.72, c.sea[4]], [1, mix(c.sea[5], c.sea[4], 0.35)]]);

  /** One sheet. at: how deep the eye is when the sheet sits as drawn; near: speed (1 = the plane of the line). */
  const sheet = (at, near, h, draw, { shadow = 10, w = 1500, y = 0, drift = 0, under } = {}) => {
    const box = document.createElement("div"), pad = 50; box.style.cssText = `position:absolute;left:50%;top:0;will-change:transform;transform-origin:0 0`;
    const svg = s("svg", { viewBox: `${-w / 2} ${-pad} ${w} ${h + pad * 2}`, "aria-hidden": "true" }, null); svg.style.cssText = "display:block;position:absolute;overflow:visible";
    const defs = s("defs", {}, svg), id = uid("sh"), flt = s("filter", { id, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" }, defs);
    s("feDropShadow", { dx: 0, dy: f(-shadow * 0.25), stdDeviation: f(shadow), "flood-color": c.ink, "flood-opacity": 0.42 }, flt); // light comes from the front and below the cut, as in a light box
    const g = s("g", shadow ? { filter: `url(#${id})` } : {}, svg); draw(g, defs); box.append(svg);
    const fill = under && document.createElement("div"); if (fill) { fill.style.cssText = `position:absolute;background:${under}`; box.append(fill); }
    host.append(box); sheets.push({ box, svg, flt, fill, w, h, pad, at, near, y, drift }); return svg;
  };
  // Each sheet is a layer of its own in memory, so it is drawn at the size it is seen and no wider than the view, and
  // render() takes it out when it is off screen. At full size and all at once they held 900 MB on a phone, and iOS closed the page.
  const fit = (q, k, W) => {
    const w = Math.min(q.w, W / k + Math.abs(q.drift) * 5 + 40), css = (o, v) => { for (const n in v) o.style[n] = v[n] * k + "px"; };
    q.svg.setAttribute("viewBox", `${f(-w / 2)} ${-q.pad} ${f(w)} ${q.h + q.pad * 2}`); q.svg.style.overflow = w < q.w ? "hidden" : "visible";
    css(q.svg, { left: -w / 2, top: -q.pad, width: w, height: q.h + q.pad * 2 });
    for (const [n, v] of [["x", -w / 2 - 20], ["y", -q.pad], ["width", w + 40], ["height", q.h + q.pad * 2]]) q.flt.setAttribute(n, f(v)); // the shadow too: its buffers are as big as its region
    if (q.fill) css(q.fill, { left: -w / 2, top: q.h - 1, width: w, height: 700 }); // down to the next sheet, which hides the rest
  };
  const P = (d, attrs, g) => s("path", { d, ...attrs }, g);
  const cutEdge = (d, col, g, k = 0.3) => { P(d, { fill: col }, g); P(d, { fill: "none", stroke: mix(col, "#ffffff", k), "stroke-width": 1.6 }, g); }; // the pale core of the paper, seen at the cut
  const blob = (cx, cy, rx, ry, seed, m = 14, rough = 0.16) => Array.from({ length: m }, (_, i) => { const a = (i / m) * TAU, k = 1 + rough * n1(Math.cos(a) * 1.7 + seed, Math.sin(a) * 1.7 + seed * 3); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  /** A wave crest line: rows of curling combs, cut with one knife movement each. */
  const swell = (h, comb, seed) => { let d = `M-750 ${h}`, x = -760; const q = rng(seed); while (x < 760) { const w = comb * (0.8 + q() * 0.4), a = 16 + w * 0.16; d += `C${f(x + w * 0.3)} ${h} ${f(x + w * 0.52)} ${f(h - a)} ${f(x + w * 0.8)} ${f(h - a)}C${f(x + w * 0.98)} ${f(h - a)} ${f(x + w * 1.06)} ${f(h - a * 0.45)} ${f(x + w * 0.93)} ${f(h - a * 0.36)}C${f(x + w * 0.88)} ${f(h - a * 0.36)} ${f(x + w * 0.87)} ${f(h - a * 0.6)} ${f(x + w * 0.93)} ${f(h - a * 0.62)}C${f(x + w * 0.8)} ${f(h - a * 0.62)} ${f(x + w * 0.8)} ${h} ${f(x + w)} ${h}`; x += w; } return d; };

  // ---- surface ----
  sheet(0, 0.35, 420, (g) => { s("circle", { cx: 235, cy: 250, r: 132, fill: c.sun }, g); }, { y: 40, shadow: 8 });
  sheet(0, 0.42, 200, (g) => { for (const [x, y, k] of [[-430, 60, 1.1], [-150, 20, 0.7], [470, 90, 1]]) P(`M${x - 120 * k} ${y + 40 * k}a${34 * k} ${34 * k} 0 0 1 ${44 * k} ${-38 * k}a${50 * k} ${50 * k} 0 0 1 ${92 * k} ${-12 * k}a${38 * k} ${38 * k} 0 0 1 ${66 * k} ${30 * k}a${20 * k} ${20 * k} 0 0 1 ${8 * k} ${20 * k}z`, { fill: c.cloud }, g); }, { y: 95, drift: 16 });
  sheet(0, 0.7, 90, (g) => cutEdge(swell(60, 118, 3) + "V95H-760Z", c.sea[0], g), { y: 450, under: c.sea[0], drift: 10 });
  sheet(0, 1, 250, (g) => {
    P("M-128 150L-112 205Q-104 226 -80 226H84Q110 226 118 206L146 138Q90 158 40 158H-60Q-100 158 -128 150Z", { fill: c.boat }, g); P("M-122 170Q-100 176 -60 176H44Q96 176 138 158L146 138Q90 158 40 158H-60Q-100 158 -128 150Z", { fill: c.trim }, g);
    P("M-66 158V104H18V158Z", { fill: c.trim }, g); P("M-76 104H30L22 90H-68Z", { fill: c.ink }, g); for (const x of [-54, -22]) s("rect", { x, y: 115, width: 24, height: 20, fill: c.sea[2] }, g);
    P("M58 158V18M58 26L0 158M58 26L128 146", { stroke: c.ink, "stroke-width": 4, fill: "none" }, g); P("M58 18V44L20 31Z", { fill: c.boat }, g); s("path", { d: "M-46 90V66H-28V90Z", fill: c.boat }, g);
  }, { y: 318, shadow: 7, w: 420 });
  sheet(0, 1.12, 90, (g) => cutEdge(swell(62, 150, 7) + "V95H-760Z", c.sea[1], g), { y: 532, under: c.sea[1], drift: -14 });
  sheet(0, 1.3, 90, (g) => cutEdge(swell(64, 190, 12) + "V95H-760Z", c.sea[2], g), { y: 640, drift: 18 });
  const front = sheets.at(-1), deep = document.createElement("div"); deep.style.cssText = "position:absolute;inset:0;will-change:transform"; host.append(deep); // open water: one full-screen colour that darkens
  // the line, as long as the dive
  sheet(0, 1, TRAVEL + 60, (g) => { P(`M0 0V${TRAVEL + 40}`, { stroke: c.trim, "stroke-width": 1.8 }, g); }, { y: 505, shadow: 0, w: 20 });

  // ---- sunlit water: shoal and side frames ----
  const fish = (g, x, y, k, col, eye = c.ink) => { P(spline([[-30, 0], [-12, -11], [10, -9], [26, -2], [44, -13], [40, 0], [44, 13], [26, 3], [10, 10], [-12, 11]].map(([a, b]) => [x + a * k, y + b * k]), true, 0.8), { fill: col }, g); s("circle", { cx: f(x - 17 * k), cy: f(y - 2.5 * k), r: f(2.2 * k), fill: eye }, g); };
  const side = (at, near, col, seed, h = 1100, reach = 330) => sheet(at, near, h, (g) => { for (const m of [-1, 1]) { const pts = [[m * 760, -10]]; for (let i = 0; i <= 11; i++) { const u = i / 11, bite = 0.42 + 0.58 * Math.abs(Math.sin(u * 5.2 + seed + m)); pts.push([m * (750 - reach * bite * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)) - 30 * n1(i * 1.3 + seed, m * 4)), u * h]); } pts.push([m * 760, h + 10]); cutEdge(spline(pts, false) + `L${m * 760} -10Z`, col, g, 0.22); } }, { y: -120, shadow: 14 });
  side(980, 0.72, c.sea[2], 1); side(900, 1.2, c.sea[3], 4, 900, 280);
  sheet(800, 0.86, 360, (g) => { for (let i = 0; i < 30; i++) { const a = i * 2.39996, d = Math.sqrt(i / 30); fish(g, -190 + Math.cos(a) * d * 230, 170 + Math.sin(a) * d * 120, 0.62 + 0.3 * ((i * 7) % 5) / 5, i % 7 === 0 ? c.sun : mix(c.trim, c.sea[0], (i % 4) * 0.22)); } }, { y: 250, shadow: 5, drift: -34, w: 900 });
  sheet(900, 1.05, 260, (g) => { for (let i = 0; i < 9; i++) fish(g, 190 + ((i * 97) % 250), 40 + ((i * 53) % 190), 1 + 0.4 * ((i * 3) % 4) / 4, i % 3 ? c.sea[0] : c.trim); }, { y: 420, shadow: 6, drift: 30, w: 1000 });

  // ---- the whale: four sheets of its own, so it has an under and an over ----
  sheet(1640, 0.9, 420, (g) => {
    P(spline([[-40, 232], [-10, 300], [40, 372], [66, 380], [58, 320], [44, 250]], true), { fill: mix(c.whale, c.ink, 0.3) }, g); // far fin
    const flukes = spline([[318, 160], [362, 112], [424, 66], [486, 50], [462, 104], [420, 158], [452, 196], [474, 246], [414, 236], [350, 198]], true, 0.9); cutEdge(flukes, c.whale, g, 0.2);
    const back = [[-372, 206], [-366, 172], [-330, 138], [-262, 104], [-160, 78], [-50, 72], [50, 84], [112, 92], [132, 74], [156, 74], [160, 102], [230, 126], [310, 152], [372, 164], [370, 178], [300, 192], [214, 222], [110, 262], [-10, 290], [-140, 294], [-250, 276], [-330, 246]]; cutEdge(spline(back, true, 0.95), c.whale, g, 0.2);
    const jaw = [[-372, 206], [-330, 214], [-262, 218], [-190, 210], [-120, 214], [-40, 236], [40, 262], [100, 264], [-10, 291], [-140, 295], [-250, 277], [-330, 247]]; cutEdge(spline(jaw, true, 0.9), c.belly, g, 0.5);
    let gr = ""; for (let i = 0; i < 7; i++) { const u = i / 7; gr += `M${f(-338 + u * 16)} ${f(226 + u * 42)}C${f(-250 + u * 20)} ${f(232 + u * 50)} ${f(-150 + u * 20)} ${f(228 + u * 56)} ${f(-30 - u * 40)} ${f(250 + u * 36)}`; } P(gr, { fill: "none", stroke: c.whale, "stroke-width": 2.2, "stroke-opacity": 0.75 }, g);
    s("circle", { cx: -222, cy: 194, r: 6.5, fill: c.trim }, g); s("circle", { cx: -223, cy: 194, r: 3.6, fill: c.ink }, g);
    let bumps = ""; for (let i = 0; i < 8; i++) bumps += `M${f(-350 + i * 17)} ${f(178 - i * 8 - (i % 2) * 7)}h.1`; P(bumps, { stroke: mix(c.whale, "#ffffff", 0.3), "stroke-width": 6, "stroke-linecap": "round" }, g);
  }, { y: 200, shadow: 16, drift: -120, w: 1000 });
  sheet(1640, 0.94, 260, (g) => cutEdge(spline([[-190, 20], [-150, 8], [-108, 26], [-96, 92], [-76, 160], [-36, 222], [-24, 246], [-62, 236], [-118, 190], [-158, 120], [-180, 64]], true, 0.9), mix(c.whale, "#ffffff", 0.08), g, 0.3), { y: 436, shadow: 9, drift: -120, w: 700 });
  side(1700, 0.76, c.sea[3], 7, 1300, 300); side(1760, 1.26, c.sea[4], 2, 1100, 250);

  // ---- half dark: jellyfish ----
  const jelly = (g, x, y, k, col) => { const T = 9; for (let i = 0; i < T; i++) { const u = i / (T - 1) - 0.5, pts = []; for (let j = 0; j <= 8; j++) pts.push([x + (u * 104 + 14 * Math.sin(j * 1.1 + i)) * k, y + (8 + j * (15 + 9 * Math.cos(u * 3))) * k]); P(stroke(sample(pts, 3), (v) => lerp(i % 2 ? 4 : 2, 0.4, v) * k), { fill: mix(col, c.sea[4], i % 2 ? 0.1 : 0.4) }, g); } cutEdge(`M${x - 74 * k} ${y + 12 * k}C${x - 78 * k} ${y - 66 * k} ${x + 78 * k} ${y - 66 * k} ${x + 74 * k} ${y + 12 * k}q${-12 * k} ${14 * k} ${-24.6 * k} 0t${-24.6 * k} 0t${-24.6 * k} 0t${-24.6 * k} 0t${-24.6 * k} 0t${-25 * k} 0Z`, col, g, 0.5); P(`M${x - 46 * k} ${y - 8 * k}C${x - 44 * k} ${y - 40 * k} ${x - 14 * k} ${y - 44 * k} ${x} ${y - 44 * k}`, { fill: "none", stroke: c.trim, "stroke-width": 3 * k, "stroke-linecap": "round", "stroke-opacity": 0.8 }, g); };
  sheet(2260, 0.8, 520, (g) => { jelly(g, -250, 150, 1.15, "#e98a78"); jelly(g, 330, 70, 0.7, "#c7788a"); }, { y: 180, shadow: 9, drift: 14 });
  sheet(2380, 1.06, 460, (g) => { jelly(g, 220, 130, 1.5, "#f0a184"); jelly(g, -420, 240, 0.8, "#c7788a"); }, { y: 330, shadow: 11, drift: -18 });
  side(2480, 1.3, c.sea[5], 9, 1200, 240);

  // ---- the floor: ribs of an old boat, weed, and the lamp at the end of the line ----
  sheet(TRAVEL, 0.7, 500, (g) => cutEdge(spline([[-760, 260], [-560, 170], [-380, 215], [-150, 285], [80, 300], [300, 235], [520, 150], [760, 225]]) + "V505H-760Z", mix(c.sea[4], c.sea[5], 0.35), g, 0.14), { y: 330, under: mix(c.sea[4], c.sea[5], 0.35) });
  sheet(TRAVEL, 1, 900, (g, defs) => { const gr = s("radialGradient", { id: uid("g") }, defs); for (const [o, k] of [[0, 0.85], [0.12, 0.5], [0.35, 0.2], [0.65, 0.06], [1, 0]]) s("stop", { offset: o, "stop-color": c.lamp, "stop-opacity": k }, gr); s("circle", { cx: 0, cy: 450, r: 450, fill: `url(#${gr.id})` }, g); }, { y: 55, shadow: 0, w: 960 });
  sheet(TRAVEL, 0.86, 420, (g) => { const wood = mix(c.sea[5], "#b5764a", 0.4); for (let i = 0; i < 8; i++) { const x = 150 + i * 58, h = 210 - Math.abs(i - 2.6) * 24; P(stroke(sample([[x, 330], [x - 34, 330 - h * 0.45], [x - 10, 330 - h * 0.82], [x + 40, 330 - h]], 6), (u) => lerp(11, 5, u)), { fill: wood }, g); } P("M96 322Q330 372 640 300L650 330Q330 410 90 350Z", { fill: mix(wood, c.ink, 0.25) }, g); }, { y: 330, shadow: 9 });
  sheet(TRAVEL, 1, 150, (g) => { P("M-24 40Q0 6 24 40Z", { fill: c.trim }, g); s("circle", { cx: 0, cy: 14, r: 7, fill: "none", stroke: c.trim, "stroke-width": 4 }, g); s("rect", { x: -20, y: 40, width: 40, height: 58, rx: 4, fill: c.lamp }, g); P("M-20 40V98M20 40V98M-7 40V98M7 40V98", { stroke: c.ink, "stroke-width": 3 }, g); P("M-27 98H27V110H-27Z", { fill: c.trim }, g); }, { y: 450, shadow: 6, w: 200 });
  sheet(TRAVEL, 1.14, 520, (g) => {
    const weed = (x, h, lean, col) => { const spine = []; for (let i = 0; i <= 10; i++) { const u = i / 10; spine.push([x + lean * h * u * u + 16 * Math.sin(u * 7 + x), 470 - h * u]); } const p = sample(spine, 4); P(stroke(p, (u) => lerp(5, 1, u)), { fill: col }, g); for (let i = 3; i < 38; i += 3) { const q = p[i], m = i % 2 ? 1 : -1, k = 34 * (1 - i / 48); P(`M${f(q[0])} ${f(q[1])}q${f(m * k * 0.5)} ${f(-k * 0.75)} ${f(m * k * 1.25)} ${f(-k * 0.6)}q${f(-m * k * 0.35)} ${f(k * 0.75)} ${f(-m * k * 1.25)} ${f(k * 0.6)}z`, { fill: col }, g); } };
    const a = mix(c.sea[3], "#3f8f7d", 0.55), b = mix(c.sea[4], "#3f8f7d", 0.35); for (const [x, h, l] of [[-560, 420, 0.1], [-470, 300, 0.16], [-300, 210, -0.12], [430, 250, 0.1], [560, 400, -0.16]]) weed(x, h, l, h > 280 ? a : b);
    cutEdge(spline([[-760, 400], [-560, 432], [-300, 452], [0, 470], [280, 446], [540, 424], [760, 380]]) + "V525H-760Z", c.sea[5], g, 0.16);
  }, { y: 290, under: c.sea[5] });
  sheet(TRAVEL, 1.4, 240, (g) => cutEdge(spline([[-760, 60], [-600, 40], [-470, 110], [-250, 190], [40, 205], [330, 170], [500, 96], [640, 40], [760, 70]]) + "V245H-760Z", c.sea[6], g, 0.14), { y: 660, under: c.sea[6] });

  // one still sheet of tooth over everything: without it flat colour reads as screen, not paper
  const grain = s("svg", { width: "100%", height: "100%", "aria-hidden": "true" }, null); grain.style.cssText = "position:absolute;inset:0;pointer-events:none"; const gd = s("filter", { id: uid("p"), x: 0, y: 0, width: "100%", height: "100%" }, s("defs", {}, grain));
  s("feTurbulence", { type: "fractalNoise", baseFrequency: "0.55 0.7", numOctaves: 3, seed: 3, result: "n" }, gd); s("feDiffuseLighting", { in: "n", surfaceScale: 1.1, diffuseConstant: 1.05, "lighting-color": "#ffffff", result: "l" }, gd).append(s("feDistantLight", { azimuth: 235, elevation: 58 })); s("feColorMatrix", { in: "l", values: "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.6 0 0 0 1.52" }, gd);
  s("rect", { width: "100%", height: "100%", filter: `url(#${gd.id})`, opacity: 0.32 }, grain); host.append(grain);


  const render = (p, t) => {
    const W = el.clientWidth, H = el.clientHeight, k = Math.max(H / 900, W / 1500), eye = p * TRAVEL, off = (H - 900 * k) / 2;
    host.style.background = c.sky; deep.style.background = tint(p); deep.style.transform = `translate3d(0,${f(clamp((front.y + 88 - eye * front.near) * k + off, 0, H))}px,0)`;
    for (const q of sheets) {
      const slim = W < 700 && q.near > 0.88 && q.near < 0.95 ? 0.52 : 1, pivot = 410; // on a phone the whale has to fit between the edges
      const y = (pivot + (q.y - pivot) * slim - (eye - q.at) * q.near) * k + off, pass = (eye - q.at) / 900, x = q.drift * (pass * 1.6 + 0.18 * Math.sin(t * 0.5 + q.at + q.near * 9));
      const ks = k * slim, seen = y + (q.h + q.pad + (q.fill ? 700 : 0)) * ks > 0 && y - q.pad * ks < H;
      if (seen && q.sized !== ks + W * 1e3) { q.sized = ks + W * 1e3; fit(q, ks, W); }
      if (seen !== q.seen) { q.seen = seen; q.box.style.display = seen ? "" : "none"; }
      if (seen) q.box.style.transform = `translate3d(${f(x * k)}px,${f(y)}px,0)`;
    }
    opts.onDepth?.(Math.round(clamp((p - 0.08) / 0.92) * metres));
  };
  const d = drive(el, { by: "time", duration: 16, still: 0.46, idle: opts.idle ?? true, ...opts, render }), ro = new ResizeObserver(() => d.redraw()); ro.observe(el);
  return { ...d, get progress() { return d.progress; }, destroy() { d.destroy(); ro.disconnect(); host.remove(); } };
}
