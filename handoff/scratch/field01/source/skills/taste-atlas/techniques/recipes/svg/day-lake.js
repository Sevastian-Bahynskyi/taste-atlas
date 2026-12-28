// day-lake · One valley through a whole day.
// p is the clock: 0 is midnight, 0.5 noon, 1 midnight again. The sun and the moon cross the sky on their arcs, and every
// colour in the picture comes from one table of eight hours mixed in OKLab, so any minute is a believable light:
// distance fades toward the sky colour, sun-side slopes take the sun's, the lake holds a darker sky upside down.
// Things happen when they would: mist before sunrise, a boat in the morning, lamps at dusk, smoke, stars, a shooting star.
//
//   const v = mount(el, { hour: 6.5 });  v.hour(21);      // set it, or bind it to a slider or to new Date()
//   mount(el, { by: "scroll", track: section, from: 5, to: 23 });    // a page that goes from dawn to night
//   onHour(h) lets the page's own colours follow: v.colors() gives { sky, horizon, ink, onDark }.
//
// Cost, measured: 192 nodes, 3 ms of main thread a frame while time moves. With `idle` (default) only birds, ripples and smoke move.
import { root, s, set, drive, uid, gradient, clamp, lerp, span, mix, ramp, rng, noise, fbm, poly, spline, f, TAU } from "./_kit.js";

// hour: zenith, mid sky, horizon, light (what the sun side of things takes on), land (nearest shade), haze strength 0..1
const HOURS = [
  [0, "#0a1230", "#14224a", "#2a3b68", "#5f7bb5", "#070d20", 0.5], [4.6, "#142350", "#34457e", "#8a6f92", "#8b86b8", "#0b1430", 0.62], [6.2, "#4b74b0", "#e8a99b", "#ffd39a", "#ffb27a", "#1b2b45", 0.82],
  [8.5, "#5fa0d6", "#a5cfe4", "#eaf0dd", "#fff0c4", "#1f4440", 0.7], [13, "#3f8fd0", "#8cc4e6", "#d8ecee", "#fffbe2", "#1d4a3c", 0.58], [17.5, "#5a93c4", "#bcd0cf", "#ffe2ac", "#ffd98c", "#234238", 0.66],
  [20, "#38467f", "#d0708a", "#ff9d5c", "#ff8a4c", "#18203c", 0.72], [21.6, "#141f4a", "#3b3f7c", "#a0607f", "#8a6fa6", "#0a1230", 0.6], [24, "#0a1230", "#14224a", "#2a3b68", "#5f7bb5", "#070d20", 0.5],
];
const track = (i) => ramp(HOURS.map((h) => [h[0], h[i]])), num = (h) => { let i = 1; while (i < HOURS.length - 1 && h > HOURS[i][0]) i++; const a = HOURS[i - 1], b = HOURS[i]; return lerp(a[6], b[6], clamp((h - a[0]) / (b[0] - a[0]))); };
const SUNRISE = 5.4, SUNSET = 20.6, SHORE = 520, W0 = -500, W1 = 1700;

export function mount(el, opts = {}) {
  const from = opts.from ?? 0, to = opts.to ?? 24, lamp = opts.lamp ?? "#ffcf7a", r = rng(opts.seed ?? 21), n = noise((opts.seed ?? 21) + 2);
  const zen = track(1), mid = track(2), hor = track(3), lit = track(4), near = track(5);
  const svg = root(el, { view: [0, 0, 1200, 800], title: "A valley with a lake, through a day", desc: "Mountains, forest, a cabin and a lake as the light goes from night to noon and back.", fit: "slice", align: opts.align ?? "xMidYMax" });
  const defs = s("defs", {}, svg), P = (d, attrs, g = svg) => s("path", { d, ...attrs }, g), wide = { x: W0, width: W1 - W0 };
  const skyG = gradient(defs, [[0, "#000"], [0.55, "#000"], [1, "#000"]], { x1: 0, x2: 0, y1: 0, y2: 1 }), lakeG = gradient(defs, [[0, "#000"], [0.5, "#000"], [1, "#000"]], { x1: 0, x2: 0, y1: 0, y2: 1 }), stop = (g, i, col, o) => { const q = g.node.children[i]; q.setAttribute("stop-color", col); if (o != null) q.setAttribute("stop-opacity", o); };
  s("rect", { ...wide, y: -600, height: SHORE + 610, fill: skyG.url }, svg);
  const stars = [0, 1, 2].map((k) => { let d = ""; for (let i = 0; i < 70; i++) d += `M${f(lerp(W0, W1, r()))} ${f(-300 + r() * 660)}h.1`; return P(d, { stroke: "#fff", "stroke-width": 1.2 + k * 0.8, "stroke-linecap": "round" }); });
  const shoot = P("", { stroke: "#fff", "stroke-width": 1.8, "stroke-linecap": "round" });
  const halo = gradient(defs, [[0, "#fff", 0.9], [0.18, "#fff", 0.42], [0.5, "#fff", 0.12], [1, "#fff", 0]], {}, "radialGradient"), glow = s("circle", { r: 420, fill: halo.url }, svg), sun = s("circle", { r: 34 }, svg), moon = s("g", {}, svg);
  s("circle", { r: 25, fill: "#f3efe0" }, moon); P("M-9 -10a5 5 0 1 0 .1 0M7 2a7 7 0 1 0 .1 0M-7 9a3 3 0 1 0 .1 0", { fill: "#d9d5c6" }, moon);
  const clouds = [0, 1, 2, 3, 4].map((i) => { const y = 96 + i * 46 + r() * 20, w = 150 + r() * 170, x = lerp(W0, W1, (i + r() * 0.6) / 5), top = [], m = 9; for (let j = 0; j <= m; j++) { const u = j / m; top.push([x - w / 2 + u * w, y - Math.sin(Math.PI * u) * (16 + 16 * Math.abs(n(j * 0.9 + i * 7, i)))]); } return { n: P(spline(top) + `Q${f(x)} ${f(y + 9)} ${f(x - w / 2)} ${f(y)}Z`, {}), v: 5 + i * 2.2 }; });

  // mountains: every peak is two faces that meet on a crooked spine, so the light can choose one; snow lies on both
  const peak = (base, [x, h, wl, wr], cap) => {
    const top = base - h, side = (m, w) => Array.from({ length: 7 }, (_, i) => { const u = (i + 1) / 7; return [x + m * w * (u ** 0.9 + (i < 6 ? (r() - 0.5) * 0.07 : 0)), top + h * (u ** 1.06 + (i < 6 ? (r() - 0.5) * 0.05 : 0))]; });
    const spine = Array.from({ length: 6 }, (_, i) => { const u = (i + 1) / 6; return [x + (wr * 0.34 * u + (i % 2 ? 1 : -1) * wr * 0.07 * (0.4 + u)), top + h * u]; }), L = side(-1, wl), R = side(1, wr), apex = [x, top];
    const at = (pts, u) => { const y = top + h * u; let a = apex; for (const q of pts) { if (q[1] >= y) { const k = (y - a[1]) / (q[1] - a[1] || 1); return [lerp(a[0], q[0], k), y]; } a = q; } return a; };
    // the snow line: teeth that run down the gullies, longer near the spine
    const edge = (pts, m) => { const A = at(pts, cap), S = at(spine, cap * 1.35), out = []; for (let i = 0; i <= 6; i++) { const u = i / 6; out.push([lerp(A[0], S[0], u), lerp(A[1], S[1], u) + (i % 2 ? h * cap * (0.16 + 0.2 * r()) : 0)]); } return poly([apex, ...pts.filter((q) => q[1] < A[1]), ...out, ...spine.filter((q) => q[1] < S[1]).reverse()], true); };
    return { left: P(poly([apex, ...L, ...spine.slice().reverse()], true), {}), right: P(poly([apex, ...R, ...spine.slice().reverse()], true), {}), snow: cap ? [P(edge(L, -1), {}), P(edge(R, 1), {})] : null, d: poly([...L.slice().reverse(), apex, ...R], true) };
  };
  const hills = (base, amp, seed) => { const pts = []; for (let x = W0; x <= W1; x += 40) pts.push([x, base - amp * (0.5 + 0.55 * n(x / 330 + seed, seed) + 0.16 * n(x / 90, seed + 5))]); return spline(pts) + `L${W1} ${base + 6}L${W0} ${base + 6}Z`; };
  const RANGES = [
    { base: SHORE + 2, far: 0.86, cap: 0.3, peaks: [[-380, 230, 260, 240], [60, 210, 230, 250], [1010, 236, 250, 230], [1420, 250, 270, 240], [360, 262, 240, 250], [800, 258, 230, 220], [596, 348, 290, 300]] },
    { base: SHORE + 2, far: 0.62, cap: 0, peaks: [[-240, 150, 230, 210], [1240, 168, 250, 240], [196, 158, 220, 230], [930, 140, 220, 210], [1590, 170, 230, 240], [-20, 112, 170, 190], [470, 104, 190, 200], [1080, 98, 170, 170]] },
  ].map((g) => ({ ...g, peaks: g.peaks.map((q) => peak(g.base, q, g.cap)) }));
  const hillD = hills(SHORE - 2, 62, 3.1), hill = P(hillD, {});
  const mist = [0, 1].map((i) => { const g = gradient(defs, [[0, "#fff", 0], [0.5, "#fff", 1], [1, "#fff", 0]], { x1: 0, x2: 0, y1: 0, y2: 1 }); return { g, n: s("rect", { ...wide, y: SHORE - 92 + i * 40, height: 96, fill: g.url }, svg) }; });

  // spruces: one tapering stack of drooping tiers per tree, all in one path per depth
  const spruce = (x, y, h) => { const k = Math.max(5, Math.round(h / 9)), L = [], R = []; for (let i = 0; i < k; i++) { const u = (i + 1) / k, w = h * 0.19 * u * (0.85 + r() * 0.3), a = y - h + h * 0.96 * u; L.push([x - w, a], [x - w * 0.42, a - h * 0.022]); R.push([x + w, a - r() * 2], [x + w * 0.42, a - h * 0.022]); } return `M${f(x)} ${f(y - h)}` + L.map((q) => `L${f(q[0])} ${f(q[1])}`).join("") + `L${f(x - 1.6)} ${f(y)}H${f(x + 1.6)}` + R.reverse().map((q) => `L${f(q[0])} ${f(q[1])}`).join("") + "Z"; };
  const wood = (count, y, h0, h1, where) => { let d = ""; for (let i = 0; i < count; i++) { const x = lerp(W0, W1, (i + r()) / count), k = where(x); if (k > 0.05) d += spruce(x, y + r() * 4, lerp(h0, h1, r()) * (0.5 + 0.5 * k)); } return d; };
  const farWood = P(wood(230, SHORE + 2, 26, 58, (x) => 0.55 + 0.45 * Math.sin(x / 130)), {}), bank = P(`M${W0} ${SHORE - 2}Q200 ${SHORE - 10} 600 ${SHORE - 1}T${W1} ${SHORE - 6}V${SHORE + 7}H${W0}Z`, {});

  // lake: sky colours reversed, a mirror of the ridges broken by ripples, the light's path
  s("rect", { ...wide, y: SHORE + 4, height: 900, fill: lakeG.url }, svg);
  const mask = s("mask", { id: uid("m"), maskUnits: "userSpaceOnUse", x: W0, y: SHORE, width: W1 - W0, height: 320 }, defs); s("rect", { ...wide, y: SHORE, height: 320, fill: gradient(defs, [[0, "#fff"], [1, "#000"]], { x1: 0, x2: 0, y1: 0, y2: 1 }).url }, mask);
  const mirror = s("g", { mask: `url(#${mask.id})` }, svg), flip = `translate(0 ${SHORE * 2 + 8}) scale(1 -1)`, upside = [...RANGES.map((g) => g.peaks.map((q) => q.d).join("")), hillD].map((d) => s("path", { d, transform: flip }, mirror)), upWood = s("path", { d: farWood.getAttribute("d"), transform: flip }, mirror);
  const ripples = Array.from({ length: 34 }, (_, i) => { const u = i / 34, y = SHORE + 14 + u * u * 270; return { y, u, off: r() * TAU, w: 60 + r() * 220, x: lerp(W0, W1, r()), n: P("", { "stroke-linecap": "round", "stroke-width": f(1 + u * 2.4) }) }; }), path = Array.from({ length: 24 }, (_, i) => ({ u: i / 23, o: r() * TAU, n: P("", { "stroke-linecap": "round", "stroke-width": f(1.6 + (i / 23) * 3.4) }) }));

  // the near shore: cabin, jetty, boat, tall trees left and right as a frame
  const boat = s("g", {}, svg); const hull = P("M-34 0Q0 11 36 -2L29 10Q0 17 -27 10Z", {}, boat), rower = P("M-7 1L-4 -15Q0 -19 4 -15L8 1ZM0 -21a5 5 0 1 0 .1 0", {}, boat), oar = P("M2 -8L30 9M2 -8L-24 11", { "stroke-width": 1.8 }, boat), wake = P("", { fill: "none", "stroke-width": 1.4 }, boat);
  const shore = P(`M${W0} 640Q-60 610 120 626T420 668Q520 690 560 730T720 900H${W0}Z`, {}), shoreLit = P(`M${W0} 640Q-60 610 120 626T420 668Q520 690 560 730Q470 690 380 682T110 640Q-60 628 ${W0} 656Z`, {});
  const cabin = s("g", { transform: "translate(262 652)" }, svg), wall = P("M-62 -4V-52H40V-4Z", {}, cabin), gable = P("M40 -4V-52L62 -86L84 -52V-4Z", {}, cabin), roof = P("M-72 -50L-48 -88H64L42 -50Z", {}, cabin), edgeR = P("M42 -50L64 -88L90 -48", { fill: "none", "stroke-width": 4 }, cabin), chimney = P("M-26 -82V-108H-12V-82Z", {}, cabin), panes = [P("M-46 -40h20v18h-20zM-8 -40h20v18h-20z", {}, cabin), P("M54 -44h16v18h-16z", {}, cabin)], bars = P("M-36 -40v18M2 -40v18M-46 -31h20M-8 -31h20M62 -44v18M54 -35h16", { "stroke-width": 1.6 }, cabin);
  const pool = gradient(defs, [[0, lamp, 0.7], [0.4, lamp, 0.18], [1, lamp, 0]], {}, "radialGradient"), spill = s("ellipse", { cx: 265, cy: 652, rx: 210, ry: 70, fill: pool.url }, svg), smoke = [0, 1, 2, 3].map(() => s("circle", {}, svg));
  const jetty = P("M372 676L520 694V700L372 684ZM392 680v26M436 686v28M480 690v30M514 694v28", { "stroke-width": 4 });
  let tall = ""; for (const [x, y, h] of [[-330, 700, 330], [-240, 690, 280], [-150, 690, 360], [-40, 690, 250], [40, 700, 420], [106, 690, 300], [168, 686, 210], [360, 700, 150]]) tall += spruce(x, y, h); const frame = P(tall, {}), right = P(`M${W1} 690Q1290 700 1160 740T1010 900H${W1}Z`, {}); let t2 = ""; for (const [x, y, h] of [[1660, 730, 300], [1560, 730, 380], [1440, 740, 300], [1340, 740, 440], [1255, 750, 330], [1190, 756, 240], [1140, 764, 150]]) t2 += spruce(x, y, h); const frame2 = P(t2, {});
  const birds = [0, 1, 2, 3, 4].map((i) => ({ i, n: P("", { fill: "none", "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round" }) }));

  let hour = opts.hour ?? null;
  const render = (p, t) => {
    const h = hour ?? lerp(from, to, p), Z = zen(h), M = mid(h), H = hor(h), L = lit(h), N = near(h), haze = num(h), day = span(h, 4.8, 7) - span(h, 19.6, 21.8), dark = 1 - day, dusk = clamp(1 - Math.abs(h - 20) / 2) + clamp(1 - Math.abs(h - 5.8) / 1.6);
    stop(skyG, 0, Z); stop(skyG, 1, M); stop(skyG, 2, H); stop(lakeG, 0, mix(H, N, 0.22)); stop(lakeG, 1, mix(M, N, 0.36)); stop(lakeG, 2, mix(Z, N, 0.6));
    const k = (h - SUNRISE) / (SUNSET - SUNRISE), sx = lerp(180, 1060, k), sy = SHORE - 26 - Math.sin(Math.PI * clamp(k, -0.2, 1.2)) * 430, up = k > -0.06 && k < 1.06;
    const mk = (((h + 24 - 19.5) % 24) / 10.5), mx = lerp(1010, 240, mk), my = 430 - Math.sin(Math.PI * clamp(mk)) * 310, night = mk < 1.05;
    set(sun, { cx: f(sx), cy: f(sy), fill: mix(L, "#ffffff", 0.55 * day) }); sun.style.display = up ? "" : "none"; moon.setAttribute("transform", `translate(${f(mx)} ${f(my)})`); moon.style.opacity = f(night ? dark * Math.min(1, mk * 8, (1.05 - mk) * 10) : 0);
    const gx = up ? sx : mx, gy = up ? sy : my, G = up ? mix(L, "#ffffff", 0.15) : "#a9c0ea"; set(glow, { cx: f(gx), cy: f(gy), r: up ? 430 : 230 }); glow.style.opacity = f(up ? 0.5 + 0.35 * dusk : dark * 0.5); for (let i = 0; i < 4; i++) stop(halo, i, G);
    stars.forEach((q, i) => { q.style.opacity = f(dark ** 2 * (0.5 + 0.25 * Math.sin(t * (0.9 + i * 0.5) + i * 2)) + dark ** 2 * 0.25); });
    const st = (t % 11) / 0.7; set(shoot, { d: dark > 0.9 && st < 1 ? `M${f(700 - st * 260)} ${f(120 + st * 110)}l${f(70 * Math.sin(Math.PI * st))} ${f(-30 * Math.sin(Math.PI * st))}` : "" });
    clouds.forEach((q, i) => { set(q.n, { fill: mix(mix(M, "#ffffff", 0.45 * day), L, 0.25 + 0.4 * Math.min(1, dusk)), transform: `translate(${f(((h * q.v * 9 + t * q.v * 0.25) % 260) - 130)} 0)` }); q.n.style.opacity = f(0.2 + 0.62 * day); });
    const fromLeft = up ? sx < 620 : mx < 620, tone = (far) => mix(N, mix(H, M, 0.45), far * (0.5 + haze * 0.5));
const low = up ? 1 - clamp((SHORE - sy) / 430) : 0.4, glance = Math.min(1, dusk);
    RANGES.forEach((g, i) => {
      const b = tone(g.far), hi = mix(b, L, (up ? 0.3 + 0.24 * low + 0.16 * glance : 0.13) - i * 0.08), lo = mix(b, N, 0.2 + 0.1 * low), snowHi = mix(mix(hi, "#ffffff", 0.42 + 0.36 * day), L, 0.3 * low), snowLo = mix(lo, mix(M, "#ffffff", 0.5), 0.3 + 0.28 * day);
      for (const q of g.peaks) { set(q.left, { fill: fromLeft ? hi : lo }); set(q.right, { fill: fromLeft ? lo : hi }); if (q.snow) { set(q.snow[0], { fill: fromLeft ? snowHi : snowLo }); set(q.snow[1], { fill: fromLeft ? snowLo : snowHi }); } }
    });
    const hc = tone(0.42); set(hill, { fill: mix(hc, L, up ? 0.1 * day : 0) });
    [tone(0.86), tone(0.62), hc].forEach((b, i) => set(upside[i], { fill: mix(b, N, 0.25), transform: `translate(${f(1.2 * Math.sin(t * 0.8 + i))} ${SHORE * 2 + 8}) scale(1 -1)` }));
    const fw = tone(0.3); set(farWood, { fill: fw }); set(upWood, { fill: mix(fw, N, 0.3) }); set(bank, { fill: mix(fw, L, 0.12 + 0.14 * day) });
    mist.forEach((m, i) => { const a = (clamp(1 - Math.abs(h - 6.2) / 2.6) * 0.85 + 0.12 * dark) * (0.8 - i * 0.25); for (let q = 0; q < 3; q++) stop(m.g, q, mix(H, "#ffffff", 0.3 * day), q === 1 ? f(a) : 0); });
    ripples.forEach((q, i) => { const x = q.x + 14 * Math.sin(t * 0.5 + q.off), w = q.w * (0.7 + 0.3 * Math.sin(t * 0.7 + q.off * 2)); set(q.n, { d: `M${f(x)} ${f(q.y)}h${f(w)}`, stroke: i % 3 ? mix(H, "#ffffff", 0.18 * day) : mix(M, N, 0.5) }); q.n.style.opacity = f(0.3 + 0.25 * (1 - q.u)); });
    path.forEach((q) => { const y = SHORE + 10 + q.u ** 1.5 * 270, w = (10 + 74 * q.u) * (0.5 + 0.5 * Math.sin(t * 1.6 + q.o)) + 6; set(q.n, { d: `M${f(gx - w / 2 + 12 * q.u * Math.sin(t + q.o * 3))} ${f(y)}h${f(w)}`, stroke: up ? mix(L, "#ffffff", 0.3) : "#dfe7f7" }); q.n.style.opacity = f((up ? 0.45 + 0.45 * Math.min(1, dusk) : dark * 0.6) * (1 - q.u * 0.5)); });
    const g0 = mix(N, "#04070f", 0.12); set(shore, { fill: mix(N, L, 0.07 * day) }); set(shoreLit, { fill: mix(N, L, 0.1 + 0.26 * day) }); for (const q of [frame, frame2, right]) set(q, { fill: g0 }); set(jetty, { fill: g0, stroke: g0 });
    const wood_ = mix("#7c3b2c", N, 0.25 + 0.6 * dark); set(wall, { fill: mix(wood_, L, fromLeft ? 0.2 * day : 0) }); set(gable, { fill: mix(wood_, L, fromLeft ? 0 : 0.22 * day) }); set(roof, { fill: mix(N, L, 0.16 + 0.16 * day) }); set(edgeR, { stroke: mix("#f2ece0", N, 0.18 + 0.66 * dark) }); set(chimney, { fill: mix("#8d8a86", N, 0.3 + 0.55 * dark) });
    const on = span(h, 19.4, 20.4) - span(h, 23.1, 23.3) + span(h, 4.9, 5.1) - span(h, 6.6, 7.2); panes.forEach((q) => set(q, { fill: mix(mix(H, N, 0.55), lamp, clamp(on)) })); set(bars, { stroke: mix("#f2ece0", N, 0.2 + 0.6 * dark) }); spill.style.opacity = f(clamp(on) * dark * 0.8);
    smoke.forEach((q, i) => { const u = (t * 0.09 + i / 4) % 1, a = (span(h, 18, 19) - span(h, 23, 23.6) + span(h, 5.4, 6) - span(h, 8.6, 9.4)) * (1 - u) * Math.min(1, u * 5); set(q, { cx: f(243 + u * 46 + 6 * Math.sin(u * 7 + i)), cy: f(540 - u * 96), r: f(5 + u * 19), fill: mix(H, "#ffffff", 0.4) }); q.style.opacity = f(a * 0.42); });
    const row = clamp((h - 7) / 9), bx = lerp(505, 980, row), by = lerp(664, 604, row), stroke_ = Math.sin(t * 1.9); boat.style.opacity = f(span(h, 6.2, 7) - span(h, 16.2, 17)); boat.setAttribute("transform", `translate(${f(bx)} ${f(by + 1.2 * Math.sin(t * 1.4))}) scale(${f(lerp(1, 0.68, row))}) rotate(${f(1.4 * Math.sin(t * 1.2))})`); for (const q of [hull, rower]) set(q, { fill: g0 }); set(oar, { stroke: g0, d: `M2 -8L${f(30 - 7 * stroke_)} ${f(9 - 4 * Math.max(0, stroke_))}M2 -8L${f(-24 - 7 * stroke_)} ${f(11 - 4 * Math.max(0, stroke_))}` }); set(wake, { d: "M-38 12h-30M-32 17h-50", stroke: mix(H, "#ffffff", 0.4) });
    birds.forEach((b) => { const x = ((t * 26 + b.i * 34) % 1900) - 350, y = 214 + b.i * 13 * (b.i % 2 ? 1 : -1) + 9 * Math.sin(t * 0.4 + b.i), w = 9 + 1.5 * (b.i % 3), a = Math.sin(t * 6.2 + b.i * 1.3) * 5; set(b.n, { d: `M${f(x - w)} ${f(y - a)}Q${f(x - w * 0.4)} ${f(y - 4 - a * 0.4)} ${f(x)} ${f(y)}Q${f(x + w * 0.4)} ${f(y - 4 - a * 0.4)} ${f(x + w)} ${f(y - a)}`, stroke: g0 }); b.n.style.opacity = f(day * 0.8); });
    el.style.background = Z; opts.onHour?.(h);
  };
  const d = drive(el, { by: "none", duration: 24, start: (13 - from) / (to - from), still: clamp((19.7 - from) / (to - from)), stillTime: 3, idle: true, ...opts, render });
  const now = () => hour ?? lerp(from, to, d.progress);
  return { ...d, get progress() { return d.progress; }, svg, hour(h) { hour = h == null ? null : ((h % 24) + 24) % 24; d.redraw(); }, colors: () => { const h = now(), dim = h < 6 || h > 19; return { sky: zen(h), horizon: hor(h), ink: near(h), onDark: dim }; }, destroy() { d.destroy(); svg.remove(); } };
}
