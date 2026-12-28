// heron · A rigged bird that waits, watches and strikes.
// The neck is the whole character: eight points between a fixed shoulder and a free head, thick at the base and thin at
// the throat, so one head position is enough to pose it. Everything else follows late: the crest lags the head, the
// chest breathes, the eye blinks on its own clock, the far leg takes the weight.
//   idle: slow neck drift, blinks, now and then a look round. The bill turns toward the pointer.
//   p 0..1 is one hunt: lean out, freeze, strike, lift the fish, swallow, settle.
//
//   const h = mount(el, { idle: true });   h.play();   // tap, click or Enter also starts the hunt
//   colors: { sky, sun, water, body, wing, dark, light, bill, reed }
//
// Rig rules used here: joints have a pivot and a limit; anything soft trails what moves it by 60 to 120 ms;
// anticipation goes the other way first (the neck folds back before it fires). Cost, measured: 118 nodes, 1.6 ms of main thread a frame.
import { root, s, set, drive, gradient, uid, clamp, lerp, span, rng, sample, spline, stroke, f, mix, TAU } from "./_kit.js";

const COLORS = { sky: "#dfe6e2", sun: "#f3a45c", water: "#b9cfd0", far: "#a9c0bf", body: "#8ea3b0", wing: "#5f7888", dark: "#1f2c37", light: "#f7f5ee", bill: "#e39a37", reed: "#54705f", fish: "#d8dfe2" };
const SHOULDER = [452, 392], WATER = 660;
// head: x, y, bill angle (0 = level, facing left; + = down); fold: how much the neck doubles back on itself
const POSES = { rest: [392, 196, 6, 1], tall: [398, 128, -3, 0.62], lean: [306, 268, 24, 0.95], coil: [396, 300, 30, 1.7], hit: [252, 566, 58, 0], up: [352, 170, -34, 0.5] };
const blend = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

function pose(p, t, idle) { // the whole performance as a function of time: no state, so it can be scrubbed
  let q = POSES.rest;
  if (idle) { // a 17 s phrase: rest, look up, look round, rest
    const u = t % 17, up = span(u, 4, 6.2) - span(u, 10.5, 13);
    q = blend(q, POSES.tall, up); q = [q[0] + 5 * Math.sin(t * 0.5), q[1] + 3 * Math.sin(t * 0.83 + 1), q[2] + 5 * Math.sin(t * 0.37) + 13 * (span(u, 6.6, 7) - span(u, 8.4, 9)), q[3]];
  }
  q = blend(q, POSES.lean, span(p, 0, 0.26)); q = blend(q, POSES.coil, span(p, 0.4, 0.5));
  q = blend(q, POSES.hit, span(p, 0.52, 0.565, (x) => x * x * x)); q = blend(q, POSES.up, span(p, 0.63, 0.76)); return blend(q, POSES.rest, span(p, 0.87, 1));
}

export function mount(el, opts = {}) {
  const c = { ...COLORS, ...opts.colors }; el.style.background = c.water;
  const asp = clamp(el.clientWidth / el.clientHeight || 1.3, 1000 / 760, 2.8); // a wide screen shows more marsh, never less bird
  const tall = el.clientHeight > el.clientWidth * 1.25, low = tall ? 170 : 0; // a tall screen gets its own framing: the whole bird, more sky and water, reeds from the lower edge
  const svg = root(el, { view: tall ? [180, -180, 610, 1170] : [500 - 380 * asp, 40, 760 * asp, 760], title: "A heron in shallow water", desc: "It stands still among reeds, looks round, then strikes at a fish.", fit: opts.fit ?? "slice" });
  const defs = s("defs", {}, svg), P = (d, attrs, g) => s("path", { d, ...attrs }, g), r = rng(5);
  // place: one low sun behind mist, two flat shores, water that is the sky again but darker
  s("rect", { x: -600, y: -400, width: 2200, height: WATER - 130 + 400, fill: gradient(defs, [[0, c.sky], [1, mix(c.sky, c.sun, 0.34)]], { x1: 0, x2: 0, y1: 0, y2: 1 }).url }, svg);
  s("circle", { cx: 705, cy: 268, r: 118, fill: c.sun }, svg);
  const shore = (y, h, col, seed) => { const q = rng(seed), pts = []; for (let x = -600; x <= 1600; x += 44) pts.push([x, y - h * (0.35 + q() * 0.65) * (0.5 + 0.5 * Math.sin(x / 230 + seed))]); P(spline(pts) + `L1600 ${y + 40}L-600 ${y + 40}Z`, { fill: col }, svg); };
  shore(498, 66, mix(c.sky, c.far, 0.62), 3); shore(520, 46, c.far, 8);
  s("rect", { x: -600, y: WATER - 130, width: 2200, height: 700, fill: gradient(defs, [[0, mix(c.water, c.sun, 0.36)], [0.3, c.water], [1, mix(c.water, c.dark, 0.3)]], { x1: 0, x2: 0, y1: 0, y2: 1 }).url }, svg);
  let glints = ""; for (let i = 0; i < 26; i++) { const y = WATER - 122 + i * 9.5, w = (62 - i) * (0.4 + r()); glints += `M${f(705 - w + (r() - 0.5) * 60)} ${f(y)}h${f(w * 2)}`; }
  P(glints, { stroke: mix(c.sun, "#ffffff", 0.35), "stroke-width": 2.6, "stroke-linecap": "round", "stroke-opacity": 0.75 }, svg);

  // reeds: tapered blades, each leaning by its own amount; they nod in idle
  const reeds = (g, list, col) => list.map(([x, y0, h0, lean, head]) => { const near = y0 > 800, y = y0 + (near ? low : 0), h = h0 + (near ? low * 0.4 : 0), n = P("", { fill: col }, g), tip = head ? P("", { fill: mix(col, c.dark, 0.45) }, g) : null; return (t) => { const sway = lean + 0.035 * Math.sin(t * 0.9 + x * 0.02), pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([x + h * sway * u * u, y - h * u]); } set(n, { d: stroke(pts, (u) => (head ? 2.1 : 6) * (1 - u ** 2.2) + 0.5) }); if (tip) { const q = pts.slice(9, 12); set(tip, { d: stroke(sample(q, 5), (u) => 7.5 * Math.min(1, Math.sin(Math.PI * clamp(u, 0.06, 0.94)) * 2.4)) }); } }; });
  const behind = s("g", {}, svg), sway = [...reeds(behind, [[812, 668, 330, 0.12, 1], [842, 672, 420, 0.2, 0], [866, 668, 290, 0.3, 1], [790, 672, 250, -0.1, 0], [884, 676, 360, 0.42, 0], [140, 640, 180, -0.16, 0], [160, 642, 240, 0.05, 1], [182, 640, 170, 0.2, 0]], mix(c.reed, c.water, 0.4))];

  // ---- the bird ----
  const bird = s("g", { id: uid("bird") }, null), skin = mix(c.dark, c.wing, 0.35);
  const bone = (a, b) => `M${a.map(f).join(" ")}L${b.map(f).join(" ")}`;
  const leg = (hip, knee, foot, col) => { P(stroke(sample([hip, blend(hip, knee, 0.55), knee], 6), (u) => lerp(11, 4.4, Math.min(1, u * 1.9))), { fill: col }, bird); P(bone(knee, foot), { stroke: col, "stroke-width": 7.4, "stroke-linecap": "round", fill: "none" }, bird); s("circle", { cx: knee[0], cy: knee[1], r: 6.4, fill: col }, bird); };
  leg([590, 478], [612, 566], [596, WATER + 4], mix(skin, c.water, 0.35)); leg([548, 486], [566, 574], [546, WATER + 12], skin);
  const trunk = s("g", {}, bird);
  P(spline([[430, 398], [470, 356], [552, 362], [640, 408], [716, 470], [748, 512], [700, 508], [640, 506], [560, 508], [486, 484], [440, 440]], true), { fill: c.body }, trunk);
  P(spline([[432, 408], [452, 446], [500, 482], [566, 502], [620, 500], [560, 486], [500, 456], [464, 420]], true), { fill: c.light }, trunk);       // pale belly
  P(spline([[446, 424], [470, 446], [486, 478], [468, 474], [444, 450]], true), { fill: c.dark }, trunk);
  // wing: long primaries first, then two rows of coverts, each feather one lens with a light edge
  const feather = (x, y, a, l, w, fill) => { const e = (u, v) => [x + Math.cos(a) * l * u - Math.sin(a) * w * v, y + Math.sin(a) * l * u + Math.cos(a) * w * v]; P(spline([e(0, 0), e(0.3, 0.9), e(0.75, 0.8), e(1, 0.1), e(0.8, -0.7), e(0.3, -0.8)], true), { fill, stroke: mix(fill, c.light, 0.35), "stroke-width": 1.2 }, trunk); };
  for (let i = 0; i < 7; i++) feather(566 + i * 7, 474 - i * 14, 0.5 - i * 0.015, 176 - i * 4, 11, mix(c.dark, c.wing, i * 0.05));
  for (let i = 0; i < 6; i++) feather(520 + i * 9, 466 - i * 15, 0.46, 116, 13, mix(c.wing, c.body, 0.1 + i * 0.06));
  for (let i = 0; i < 6; i++) feather(484 + i * 9, 450 - i * 15, 0.42, 84, 13, mix(c.wing, c.body, 0.45 + i * 0.07));
  P(spline([[446, 402], [472, 362], [540, 362], [556, 384], [520, 408], [486, 446], [458, 436]], true), { fill: mix(c.body, c.light, 0.2) }, trunk); // shoulder
  const plumes = [0, 1, 2, 3].map((i) => P("", { fill: "none", stroke: mix(c.light, c.body, i * 0.1), "stroke-width": 3.4 - i * 0.4, "stroke-linecap": "round" }, bird));
  const neck = P("", { fill: c.light }, bird), nape = P("", { fill: mix(c.body, c.light, 0.35) }, bird), streaks = P("", { fill: "none", stroke: c.dark, "stroke-width": 3.4, "stroke-linecap": "round" }, bird);
  const head = s("g", {}, bird), crest = [P("", { fill: "none", stroke: c.dark, "stroke-width": 5, "stroke-linecap": "round" }, bird), P("", { fill: "none", stroke: c.dark, "stroke-width": 3, "stroke-linecap": "round" }, bird)];
  // the head is drawn level, facing left, with its pivot at (0, 0) where the neck ends
  const fish = s("g", { transform: "translate(-150 8) rotate(74)" }, head); P("M-34 0C-18 -15 10 -14 26 -2L44 -13L40 0L44 13L26 2C10 14 -18 15 -34 0Z", { fill: c.fish, stroke: c.wing, "stroke-width": 1.6 }, fish); s("circle", { cx: -20, cy: -3, r: 2.4, fill: c.dark }, fish);
  const jaw = P("M-46 6C-86 10 -130 13 -164 15C-130 18 -84 21 -44 15Z", { fill: mix(c.bill, c.dark, 0.22) }, head);
  P("M-44 -9C-86 -3 -130 6 -168 14C-130 14 -86 12 -42 11Z", { fill: c.bill }, head);
  P("M20 14C4 23 -22 24 -46 14L-48 -8C-38 -21 -16 -27 4 -24C24 -21 34 -8 30 4Z", { fill: c.light }, head);
  P("M-42 -10C-30 -22 -10 -29 8 -25C24 -21 38 -12 44 0C28 -8 4 -10 -14 -7C-26 -5 -34 -6 -42 -10Z", { fill: c.dark }, head);
  P("M-48 -2L-30 -3L-32 5L-46 7Z", { fill: mix(c.bill, c.reed, 0.45) }, head);
  s("circle", { cx: -25, cy: -2, r: 6.6, fill: "#f6d34a", stroke: c.dark, "stroke-width": 1.6 }, head); const pupil = s("circle", { cx: -26.4, cy: -2, r: 3.1, fill: c.dark }, head); s("circle", { cx: -28, cy: -4, r: 1.1, fill: "#fff" }, head);
  const lid = P("M-33 -2A8 8 0 0 1 -17 -2Z", { fill: c.light }, head);
  bird.append(head, ...crest);

  // reflection: the same bird, flipped, seen through the gaps between ripples
  const mask = s("mask", { id: uid("m"), maskUnits: "userSpaceOnUse", x: -100, y: WATER, width: 1200, height: 260 }, defs), slats = P("", { stroke: "#fff", "stroke-linecap": "butt", fill: "none" }, mask);
  let sl = ""; for (let i = 0, y = WATER + 7; i < 13; i++) { sl += `M-100 ${f(y)}H1100`; y += 10 + i * 1.1; } set(slats, { d: sl, "stroke-width": 7 });
  const under = s("g", { mask: `url(#${mask.id})`, opacity: 0.36 }, svg), mirrored = s("use", { href: "#" + bird.id }, under);
  svg.append(bird);
  const rings = [0, 1, 2].map(() => s("ellipse", { fill: "none", stroke: c.light, "stroke-width": 2.4 }, svg)), foam = s("ellipse", { cx: 172, cy: WATER + 40, rx: 34, ry: 9, fill: c.light }, svg), standing = [[546, WATER + 12], [596, WATER + 4]].map(([x, y]) => [s("ellipse", { cx: x, cy: y, fill: "none", stroke: c.light, "stroke-width": 1.6 }, svg), s("ellipse", { cx: x, cy: y, fill: "none", stroke: c.light, "stroke-width": 1.2 }, svg)]);
  const drops = Array.from({ length: 14 }, () => ({ a: -Math.PI * (0.18 + 0.64 * r()), v: 150 + r() * 210, n: s("circle", { r: f(2 + r() * 4), fill: c.light }, svg) }));
  const front = s("g", {}, svg); sway.push(...reeds(front, [...(tall ? [[206, 830, 300, 0.1, 1], [236, 836, 210, 0.3, 0], [186, 834, 250, -0.05, 0], [776, 836, 330, -0.12, 1], [748, 836, 240, -0.3, 0]] : []), [70, 830, 420, 0.12, 1], [112, 836, 330, 0.24, 0], [34, 830, 360, -0.05, 0], [936, 836, 470, -0.1, 1], [904, 838, 380, -0.26, 0], [972, 834, 400, 0.05, 0], [874, 838, 250, -0.36, 0]], c.reed));

  let aim = 0, look = 0;
  const render = (p, t, dt) => {
    const live = opts.idle !== false; look += (aim - look) * (1 - Math.exp(-5 * (dt || 1)));
    const now = pose(p, t, live), late = pose(Math.max(0, p - 0.012), t - 0.11, live), [hx, hy, deg, fold] = now, calm = 1 - span(p, 0, 0.1) + span(p, 0.95, 1), ang = deg + look * calm * 14, breath = 1.6 * Math.sin(t * 1.7);
    const a = (-ang * Math.PI) / 180, back = [hx + Math.cos(a) * 24, hy + Math.sin(a) * 24 + 4]; // where the skull meets the neck
    const [sx, sy] = [SHOULDER[0], SHOULDER[1] + breath * 0.4], dx = back[0] - sx, dy = back[1] - sy, w = 62 * fold;
    const spineN = sample([[sx + 26, sy + 24], [sx - 8, sy - 4], [sx + dx * 0.24 - w * 0.62, sy + dy * 0.16 + w * 0.1], [sx + dx * 0.42 - w * 0.3, sy + dy * 0.42], [sx + dx * 0.62 + w * 0.42, sy + dy * 0.62], [sx + dx * 0.86 + w * 0.36, sy + dy * 0.86], back, [hx, hy]], 7);
    const wide = (u) => (lerp(35, 12.5, Math.pow(Math.min(1, u * 1.25), 0.7)) + 2 * u) * (0.3 + 0.7 * Math.sin(Math.min(1, u * 9) * Math.PI / 2)); // rounded where it sinks into the shoulder
    set(neck, { d: stroke(spineN, wide) });
    const side = (k) => spineN.map((q, i) => { const n = spineN.length - 1, A = spineN[Math.max(0, i - 1)], B = spineN[Math.min(n, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, h = wide(i / n) * k; return [q[0] - ((B[1] - A[1]) / l) * h, q[1] + ((B[0] - A[0]) / l) * h]; });
    const nb = side(0.62), ft = side(-0.42); set(nape, { d: stroke(nb.slice(2, -4), (u) => wide(u) * 0.38 * Math.sin(Math.PI * clamp(u, 0.05, 0.95)) ** 0.5) });
    let st = ""; for (let i = 9; i < 40; i += 3) { const A = ft[i], B = ft[i + 1]; if (B) st += `M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}`; } set(streaks, { d: st });
    set(head, { transform: `translate(${f(hx)} ${f(hy)}) rotate(${f(-ang)})` });
    const gape = span(p, 0.5, 0.545) - span(p, 0.565, 0.58) + 0.55 * (span(p, 0.58, 0.6) - span(p, 0.84, 0.87)); set(jaw, { transform: `rotate(${f(-gape * 13)} -44 10)` });
    const got = p > 0.6 && p < 0.87, gulp = span(p, 0.78, 0.87); fish.style.display = got ? "" : "none"; set(fish, { transform: `translate(${f(lerp(-150, -58, gulp))} ${f(lerp(10, 8, gulp))}) rotate(${f(lerp(80 + 9 * Math.sin(t * 22), 8, gulp))}) scale(${f(lerp(1, 0.35, gulp))})` });
    const b = t % 5.3, blink = Math.max(1 - Math.abs(b - 0.12) / 0.09, 1 - Math.abs(b - 0.42) / 0.08, 0); lid.style.display = blink > 0.2 && calm > 0.5 ? "" : "none"; set(pupil, { cx: f(-26.4 + look * calm) });
    const la = (-late[2] * Math.PI) / 180, cr = (l, drop) => { const A = [hx + Math.cos(a) * 30 + Math.sin(a) * 4, hy + Math.sin(a) * 30 - 6], q = Math.atan2(Math.sin(la) * 0.8 + drop, Math.cos(la)); const B = [A[0] + Math.cos(q) * l + clamp((late[0] - hx) * 0.7, -26, 26), A[1] + Math.sin(q) * l + clamp((late[1] - hy) * 0.7, -26, 26)]; return `M${A.map(f).join(" ")}Q${f((A[0] + B[0]) / 2)} ${f((A[1] + B[1]) / 2 - 9)} ${B.map(f).join(" ")}`; }; set(crest[0], { d: cr(56, 0.3) }); set(crest[1], { d: cr(74, 0.42) });
    plumes.forEach((n, i) => { const m = Math.sin(t * 1.1 + i) * 2, x = 436 - i * 7 + 14, y = 418 + i * 8; set(n, { d: `M${x} ${y}Q${f(x - 8 + m)} ${y + 34} ${f(x + 10 + i * 5 + m)} ${y + 58 + i * 4}` }); });
    set(trunk, { transform: `translate(0 ${f(breath * 0.35)}) rotate(${f(-3.2 * (span(p, 0, 0.26) - span(p, 0.87, 1)))} 560 480)` });
    set(mirrored, { transform: `translate(${f(1.5 * Math.sin(t * 1.3))} ${(WATER + 8) * 2}) scale(1 -1)` });
    standing.forEach((pair, k) => pair.forEach((n, i) => { const u = (t * 0.22 + i * 0.5 + k * 0.3) % 1; set(n, { rx: f(10 + u * 46), ry: f((10 + u * 46) * 0.2) }); n.style.opacity = f((1 - u) * 0.6 * Math.min(1, u * 5)); }));
    const splash = clamp((p - 0.55) / 0.3), sx0 = 172, sy0 = WATER + 34; rings.forEach((n, i) => { const u = clamp(splash * 1.25 - i * 0.13); set(n, { cx: sx0, cy: sy0, rx: f(8 + u * 190), ry: f((8 + u * 190) * 0.2) }); n.style.opacity = f(u ? (1 - u) * 0.95 : 0); });
    foam.style.opacity = f(span(p, 0.553, 0.565) - span(p, 0.6, 0.66));
    const fly = (p - 0.553) * 5; drops.forEach((q) => { const x = sx0 + Math.cos(q.a) * q.v * fly, y = sy0 + Math.sin(q.a) * q.v * fly + 520 * fly * fly; set(q.n, { cx: f(x), cy: f(y) }); q.n.style.display = fly > 0 && y < sy0 ? "" : "none"; });
    sway.forEach((fn) => fn(t));
  };
  const d = drive(el, { by: "none", duration: 6, idle: true, still: 0, stillTime: 7.4, ...opts, render });
  const hunt = () => { if (d.progress === 0 || d.progress === 1) d.play(); }, move = (e) => { const b = el.getBoundingClientRect(); aim = clamp(((e.clientY - b.top) / b.height - 0.3) * 1.6, -1, 1); }, away = () => { aim = 0; }, key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hunt(); } };
  if (opts.interactive !== false) { el.addEventListener("click", hunt); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", away); el.addEventListener("keydown", key); if (!el.hasAttribute("tabindex")) el.tabIndex = 0; }
  return { ...d, get progress() { return d.progress; }, svg, hunt, destroy() { d.destroy(); el.removeEventListener("click", hunt); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", away); el.removeEventListener("keydown", key); svg.remove(); } };
}
