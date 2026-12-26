// story.js: what the room does while the page scrolls. The scroll position is the only source of truth for where the story is;
// the visitor's own settings (daylight, brightness, turning a part, pushing the ring) live beside it and never fight it.
// Every section says how far it has come in (0..1) and how far it has been held (0..1); all of the room's state follows from those.
import { motion } from "../../../kit/js/env.js";
import { PARTS, LED_Y, byId } from "./parts.js";
import { shape, dims, extent, hatch } from "./drawing.js";
import { createSet, shot, mixShot, TIMES, LAMP, WALL_Z } from "./set.js";

const $ = (s, el = document) => el.querySelector(s), root = document.documentElement;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)), span = (x, a, b) => smooth((x - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
const NAMES = ["apart", "dusk", "shadows", "parts", "limits", "facts", "delivery", "last"], beat = Object.fromEntries(NAMES.map((n) => [n, $(`#${n}`)])), hold = Object.fromEntries(NAMES.map((n) => [n, $(".hold", beat[n])]));
const L = LAMP[0], SLANT = -0.05; // the sun comes in at a slope: everything it draws on the wall leans by this much
const mixHex = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, "0")).join(""); };

/** Scroll position at which part i hangs still. Works with and without the 3D room. */
export const centreOf = (i) => { const b = beat.shadows; return b.getBoundingClientRect().top + scrollY + ((i + 0.5) / 9) * (b.offsetHeight - innerHeight); };

export function openRoom(el, user, { colour, colours, onPart, days }) {
  const small = innerWidth < 760, set = createSet(el, { colour, small, maxDpr: small ? 1.5 : 1.75, capture: location.hash === "#capture" }); if (!set.ok) return null;
  const S = set.S; let cams, plan = {};

  // ---- where the camera stands. Measured from the words, so no picture ever lies under them. ----
  function shots() {
    for (const k of NAMES) hold[k].style.setProperty("--over", `${Math.max(0, hold[k].offsetHeight - innerHeight)}px`);
    const W = el.clientWidth, H = el.clientHeight, a = W / H, tall = a < 0.85, bar = $("#bar").offsetHeight; plan = { W, H, tall };
    const top = (node, within) => { let y = 0; for (let n = node; n && n !== within; n = n.offsetParent) y += n.offsetTop; return y; }, bottom = (node, within) => top(node, within) + node.offsetHeight;
    const wall = (o) => shot({ eye: [o.x, o.eye, 1900], z: WALL_Z, at: [o.x, (o.horizon - H / 2) / (W / o.w)], w: o.w }); // a view of the wall, `horizon` = where the table begins, in px
    const wide = Math.max(1150, 780 * a), out = {};
    if (tall) {
      const hero = $(".hero"), foot = top($("h1", hero), hero) - 18, k = Math.min((foot - bar) * 0.76 / 165, (W * 0.62) / 90), horizon = foot - 97 * k, words = hero.style.setProperty("--words", `${Math.round(hero.offsetHeight - foot)}px`), kw = k * 0.625, word = Math.min(W - 32, (horizon - bar - 14) / 0.36);
      out.hero = shot({ eye: [L, 260, 1650], z: 150, at: [L, (foot - H / 2) / k], w: W / k }); set.wordAt(L, 10 / kw, word / kw);
      { const under = top($(".apart-copy"), hold.apart), k = Math.min((under - bar - 34) / 500, W / 300), hz = under - 16, atY = 104 + (hz - H / 2) / k, mid = (bar + under - 26) / 2; out.apart = shot({ eye: [L, 330, 2100], z: 150, at: [L, atY], w: W / k }); plan.axis = [(-0.21 * W) / k, atY - (mid - H / 2) / k - 211]; plan.lean = 0.2; S.coinAt = [-54, 0]; plan.labels = W * 0.6; }
      { const under = top($(".dusk-copy"), hold.dusk) - 26, k = Math.min(((under - bar) * 0.8) / 165, (W * 0.5) / 90); out.dusk = shot({ eye: [L, 300, 1750], z: 150, at: [L + (0.2 * W) / k, (under - H / 2) / k], w: W / k }); }
      { const under = top($("#tags"), hold.shadows), head = bottom($(".shadows-copy"), hold.shadows), w = 590, k = W / w, hz = under - Math.max(84, 92 * k), low = H < 700 ? 74 : 92, side = 132; out.shadows = wall({ x: L + side, eye: 250, w, horizon: hz });
        S.shadowAt = [L + side, 300]; S.rack = true; S.times = {}; S.shift = {}; // every shadow starts right under the heading, and the real part hangs clear of it, lower and to the left
        for (const p of PARTS) { const [hw, u, d] = extent(p.id), id = p.id, over = p.dims.some((q) => q[0] === "e") ? 50 : id === "seals" ? 34 : 16, m = (S.times[id] = Math.max(1.7, Math.min(TIMES[id], (hz - (id === "handle" ? (H < 700 ? 34 : 62) : low) - head - over - (H < 700 ? 24 : 44)) / ((u + d) * k), (W - (id === "handle" ? 190 : id === "battery" ? 196 : 156)) / (hw * 2 * k)))); S.shift[id] = [(id === "handle" ? W / 2 - hw * m * k - 36 : 8 + W * 0.02) / k, (hz - head - over) / k - u * m - 300]; } }
      out.parts = wall({ x: L, eye: 250, w: 430, horizon: H * 1.12 });
      { const list = $("#cannot"), ground = top(list, hold.limits) - 26, unit = 1.22 * clamp(H / 760, 0.8, 1.2), w = 640, k = W / w, hz = Math.min(H - 104, bottom(list, hold.limits) + 118); out.limits = wall({ x: L, eye: 480, w, horizon: hz }); plan.paper = [(hz - ground) / k, unit / k]; plan.unit = unit; }
      out.facts = wall({ x: L, eye: 250, w: 430, horizon: H * 1.12 }); plan.whole = null;
      out.delivery = wall({ x: L - 40, eye: 300, w: 640, horizon: Math.max(H * 0.88, bottom($("#weeks"), hold.delivery) + 128) }); S.boxAt = -170;
      { const under = top($(".last-copy"), hold.last), hz = under - 14 - (175 * W) / 640; out.last = wall({ x: L, eye: 340, w: 640, horizon: hz }); S.ringAt = [190, 122]; }
    } else {
      const w = 310 * Math.max(a, 1.25), x = L - 0.15 * w; out.hero = shot({ eye: [x, 260, 1650], z: 150, at: [x, 96], w });
      { S.shot = out.hero; const hz = set.project(0, 0, WALL_Z)[1], left = W * 0.05, px = Math.min(W * 0.92, (hz - bar - 26) / 0.23), p = set.wallAt(left, hz)[0], q = set.wallAt(left + px, hz)[0]; set.wordAt((p + q) / 2, 14, q - p); } // the name fills the wall, but never climbs into the header
      out.apart = shot({ eye: [L, 330, 2100], z: 150, at: [L - 4, 146], w: 344 * Math.max(a, 1.45) }); plan.axis = [26, -44]; plan.lean = 1.08; S.coinAt = [0, -30]; plan.labels = 0;
      out.dusk = shot({ eye: [L, 300, 1750], z: 150, at: [L + 75 * a, 122], w: 300 * Math.max(a, 1.25) });
      out.shadows = shot({ eye: [-28, 262, 1900], z: WALL_Z, at: [-28, 172], w: wide }); S.shadowAt = [-14, 322]; S.rack = false; S.times = {}; S.shift = {};
      { const k = W / wide, hz = H / 2 + (172 * k), floor = hz - 96, roof = bar + 46; for (const p of PARTS) { const [, u, d] = extent(p.id), room = floor - roof, m = (S.times[p.id] = Math.min(TIMES[p.id], room / ((u + d) * k))), y = hz - 322 * k, top = y - u * m * k, low = y + d * m * k; S.shift[p.id] = [0, -(Math.max(0, roof - top) - Math.max(0, low - floor)) / k]; } }
      out.parts = wall({ x: L, eye: 300, w: wide, horizon: Math.max(H * 0.97, bottom($(".wall-plan"), hold.parts) + 22) });
      { const list = $("#cannot"), base = Math.max(H * 0.75, bottom(list, hold.limits) + (H < 700 ? 82 : 50)), k = W / wide, strip = Math.min(W, 1560); out.limits = wall({ x: L, eye: 480, w: wide, horizon: base }); plan.unit = strip / 1200; plan.paper = [(base - top(list, hold.limits) + 26) / k, plan.unit / k]; }
      { const x = L, fig = $("#whole svg"), k = W / wide, list = bottom($(".facts-list"), hold.facts), hz = Math.max(H * 0.8, list + 20); out.facts = wall({ x, eye: 262, w: wide, horizon: hz }); const f = fig.getBoundingClientRect(), o = hold.facts.getBoundingClientRect(), h = f.height, m = (h / 160) / k; plan.whole = [x + (f.left - o.left + f.width / 2 - W / 2) / k, (hz - (f.top - o.top + h - 80 * (h / 160) - 3 * (h / 160))) / k, m]; }
      out.delivery = wall({ x: L - 250, eye: 300, w: Math.max(1240, 840 * a), horizon: Math.max(H * 0.76, Math.min(H * 1.2, bottom($("#pane"), hold.delivery) + 30)) }); S.boxAt = -176;
      { const under = top($(".last-copy"), hold.last), hz = Math.min(H * 0.64, under - 26); out.last = wall({ x: L, eye: 340, w: wide, horizon: hz }); S.ringAt = [235, 126]; }
    }
    S.aside = tall ? [[96, 40], [190, -90]] : [[104, 24], [-96, -56]]; cams = out; sunlight(); knobs();
    // the paper's captions stand under their pictures
    const ul = $("#cannot"); ul.style.setProperty("--unit", `${plan.unit}px`); ul.style.setProperty("--from", `${W / 2 - 600 * plan.unit}px`);
  }
  /** The morning window: one pane of light behind the words, one for every day. The words lead, the sun follows them. */
  function sunlight() {
    const keep = S.shot; S.shot = cams.delivery; const { W } = plan, h = hold.delivery, lean = (x, y) => y + (x - W / 2) * SLANT, at = (n) => { let x = 0, y = 0; for (let m = n; m && m !== h; m = m.offsetParent) { x += m.offsetLeft; y += m.offsetTop; } return [x, y, n.offsetWidth, n.offsetHeight]; };
    const quad = ([x, y, w, hh]) => [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]].map(([p, q]) => set.wallAt(p, lean(p, q))), panes = [], [px, py, pw, ph] = at($("#pane")); panes.push({ quad: quad([px, py, pw, ph]), v: 0.95 });
    for (const li of $("#days").children) { const [x, y, w, hh] = at(li), kind = li.dataset.kind; if (kind === "shut") { const n = 5, g = hh / n; for (let i = 0; i < n; i++) panes.push({ quad: quad([x, y + g * i + g * 0.62, w, g * 0.3]), v: 0.34 }); } else panes.push({ quad: quad([x, y, w, hh]), v: { open: 0.4, sent: 0.62, here: 1 }[kind] }); }
    for (const p of panes) p.quad = p.quad.map((q) => q.map(Math.round)); plan.panes = panes; plan.sunAt = set.wallAt(W * 0.5, plan.H * 0.36); S.shot = keep;
  }

  // ---- what the visitor holds ----
  let turn = 0, turnGoal = 0, nudge = 0, nudgeGoal = 0, ringTurn = motion.reduced ? -3.49 : -5.585, ringSpeed = 0, pushed = false; const tint = { t: 1, now: { ...colours[colour] }, from: null, to: null };
  let now = null, theta = 0, omega = 0, lastRail = 0, lastV = 0, raf = 0, prev = 0, part = -1, asleep = false, near = 0, railV = 0, seen = 0;
  const wake = () => { if (!raf && !asleep) { if (performance.now() - prev > 120) prev = performance.now() - 16; raf = requestAnimationFrame(frame); } };
  function goal() {
    const vh = innerHeight, y = scrollY - ($(".beats").getBoundingClientRect().top + scrollY), g = {};
    for (const n of NAMES) { const b = beat[n]; g[n] = clamp((y - b.offsetTop) / vh / 0.65 + 0.85 / 0.65); g[`${n}+`] = clamp((y - b.offsetTop) / Math.max(1, b.offsetHeight - vh)); }
    const x = clamp(g["shadows+"] * 9 - 0.5, 0, 8); if (Math.abs(x - near) > 0.56) near = Math.round(x); g.rail = near; // always a whole part: the wall is never left between two
    { const at = clamp(g["limits+"] * 6 - 0.5, 0, 5); if (Math.abs(at - seen) > 0.56) seen = Math.round(at); g.pan = seen; } g.sun = user.sunOff ? 0 : 1; g.lm = user.lumens; return g;
  }
  function frame(t) {
    raf = 0; const real = clamp((t - prev) / 1000, 0.001, 0.4), dt = Math.min(0.05, real); prev = t; // a slow machine drops frames, it does not fall behind the scroll
    const g = goal(); let busy = false;
    if (!now || motion.reduced) now = { ...g }; else for (const k in g) { if (k === "rail") continue; const rate = k === "sun" ? 4.5 : k === "lm" ? 14 : k === "pan" ? 7 : 11, gap = g[k] - now[k]; if (Math.abs(gap) < (k === "lm" ? 0.3 : 0.0006)) now[k] = g[k]; else { now[k] += gap * (1 - Math.exp(-rate * real)); busy = true; } }
    // the next part comes on its own spring, about half a second, wherever the scroll has stopped
    if (now.rail !== g.rail) { const n = Math.ceil(real / 0.008), h = real / n; for (let i = 0; i < n; i++) { railV += (170 * (g.rail - now.rail) - 26 * railV) * h; now.rail += railV * h; } if (Math.abs(g.rail - now.rail) < 0.002 && Math.abs(railV) < 0.02) { now.rail = g.rail; railV = 0; } busy = true; }
    if (tint.t < 1) { tint.t = Math.min(1, tint.t + dt / 0.55); const k = smooth(tint.t); for (const n of ["a", "b", "wall", "table", "word", "warm"]) tint.now[n] = mixHex(tint.from[n], tint.to[n], k); set.colour(tint.now, tint.t === 1); busy = true; }
    // the thread: a pendulum pushed by the change of part, 1.1 s a swing, dead after about three
    const vel = (now.rail - lastRail) / dt, push = clamp((vel - lastV) * 0.02, -0.5, 0.5); lastRail = now.rail; lastV = vel;
    if (!motion.reduced && now.shadows > 0.9 && now.parts < 0.5) { omega += (-32 * theta - 3.4 * omega) * dt + push; theta = clamp(theta + omega * dt, -0.3, 0.3); if (Math.abs(theta) + Math.abs(omega) * 0.1 > 0.0012) busy = true; else theta = omega = 0; } else theta = omega = 0;
    const ease = motion.reduced ? 1 : 1 - Math.exp(-9 * dt); for (const [at, to, put] of [[turn, turnGoal, (v) => (turn = v)], [nudge, nudgeGoal, (v) => (nudge = v)]]) { const gap = to - at; if (Math.abs(gap) > 0.002) { put(at + gap * ease); busy = true; } else put(to); }
    // the ring of nine gets one push when it has come down, then friction stops it; a drag pushes it again
    const down = now["last+"] > 0.62; if (down && !pushed && !motion.reduced) { pushed = true; ringSpeed = 0.63; } if (now.last < 0.1) pushed = false;
    if (Math.abs(ringSpeed) > 0.004 && now.last > 0.5) { ringTurn += ringSpeed * dt; ringSpeed *= Math.exp(-0.3 * dt); busy = true; }
    paint(now); if (busy && !raf && !asleep) raf = requestAnimationFrame(frame);
  }

  /** Words arrive and leave where they stand: while a scene comes in or goes out, its words are held against the scroll. */
  function stay(k) { const h = hold[k], over = Math.max(0, h.offsetHeight - innerHeight), b = beat[k].getBoundingClientRect(), y = b.top > 0 ? -b.top : b.bottom < innerHeight && k !== "last" ? innerHeight - b.bottom : 0; // the last screen leaves together with its room
    h.style.setProperty("--rise", `${Math.abs(y) < innerHeight ? y.toFixed(1) : 0}px`); return clamp(-b.top, 0, over); }
  const show = (node, v) => { node.style.setProperty("--show", v.toFixed(3)); node.toggleAttribute("data-off", v < 0.05); };
  function paint(n) { if (!cams) return;
    const { W, H, tall } = plan, A = smooth(n.apart), D = n.dusk, X = n.shadows, P = n.parts, C = n.limits, F = n.facts, M = n.delivery, E = n.last, Eh = n["last+"];
    let cam = cams.hero; for (const k of NAMES) cam = mixShot(cam, cams[k], smooth(n[k]));
    let pan = 0; for (const k of NAMES) { const over = stay(k); if ((k === "facts" || k === "delivery") && !tall === (k === "facts") || k === "delivery") pan += over * smooth(n[k]) * (1 - smooth(n[k === "facts" ? "delivery" : "last"])); } // a scene taller than the screen scrolls, and the wall scrolls with it
    if (pan) cam = { ...cam, cy: cam.cy - (pan * cam.w) / W }; S.shot = cam;
    const daylight = Math.min(Math.max(n.sun, span(n.apart, 0.1, 0.6)), 1 - span(D, 0.12, 0.55)), morning = span(M, 0.15, 0.6) * (1 - span(E, 0.05, 0.45)); S.day = Math.max(M > 0 ? 0 : daylight, morning); S.panes = M > 0 ? plan.panes : null; S.sunAt = M > 0 ? plan.sunAt : [L + 100, 260 + (tall ? 190 * A : 0)]; S.sunFrom = M > 0 ? [-0.34, 0.34, 1] : [-0.42, 0.4, 1];
    const opened = span(n.apart, 0.25, 1) * 0.72 + span(n["apart+"], 0, 0.4) * 0.28, back = 1 - span(D, 0, 0.55); S.apart = opened * back; { const k = span(n.apart, 0.25, 1) * back; S.lean = plan.lean * k; S.axis = plan.axis.map((v) => v * k); } S.spin = lerp(0.2, lerp(0.35, -0.2, n["apart+"]), A * back);
    S.lumens = lerp(n.lm, 225, span(X, 0.1, 0.8)); S.notch = ((S.lumens - 5) / 235 - 0.5) * 1.7; S.word = 1 - span(n.apart, 0.15, 0.6); S.props = (1 - span(n.apart, 0.1, 0.6) + span(D, 0.35, 0.9)) * (1 - span(X, 0.05, 0.6));
    S.bare = Math.max(span(X, 0.05, 0.5) * (1 - span(M, 0, 0.55)), span(Eh, 0, 0.32));
    S.railIn = clamp((X - 0.32) / 0.45) * (1 - span(P, 0, 0.5)); S.railOut = P > 0; S.rail = n.rail; S.swing = theta; S.turn = turn;
    S.paper = span(C, 0.18, 0.64) * (1 - span(F, 0.05, 0.6)); S.whole = plan.whole ? span(F, 0.25, 0.75) * (1 - span(M, 0, 0.4)) : 0; if (plan.whole) S.wholeAt = plan.whole; S.box = span(M, 0.25, 0.8) * (1 - span(E, 0, 0.5));
    S.ring = span(Eh, 0.22, 0.62); S.ringTurn = ringTurn + Eh * 0.7; S.nudge = C > 0.3 && F < 0.6 ? clamp(nudge + (n["limits+"] - 0.5) * (tall ? 0 : 14), -30, 30) * S.paper : 0;
    if (S.paper > 0) { const [ground, k] = plan.paper, pan = tall ? 100 + 200 * n.pan : 600; S.paperAt = [L - pan * k, ground, k]; const now = Math.round(n.pan); [...$("#cannot").children].forEach((li, j) => li.toggleAttribute("data-now", !tall || j === now)); }
    set.draw();

    // words
    root.toggleAttribute("data-night", S.day < 0.5); $("#bar").toggleAttribute("data-band", n.apart > 0.35); $("#bar").toggleAttribute("data-sell", n.apart > 0.5); { const h = $(".hero"), over = Math.max(0, h.offsetHeight - innerHeight); show(h, 1 - span(n.apart, 0.03, 0.3)); h.style.setProperty("--rise", `${clamp(scrollY - over, 0, innerHeight)}px`); }
    const leave = { apart: D, dusk: X, shadows: P, parts: C, limits: F, facts: M, delivery: E }; for (const k of NAMES) show(hold[k], span(n[k], 0.36, 0.6) * (1 - span(leave[k] ?? 0, k === "apart" ? 0 : 0.06, k === "apart" ? 0.25 : 0.4)) * (k === "last" ? 1 : 1));
    const at = Math.round(n.rail); if (at !== part) { part = at; turnGoal = turn = 0; onPart(at); }
    if (n.apart > 0.8 && D < 0.4) leads(span(n.apart, 0.82, 1)); else show($("#labels"), 0);
    if (X > 0.7 && P < 0.5) trace(n, at); else show($("#overlay"), 0);
    $("#tags").style.setProperty("--swing", (theta * 0.35).toFixed(4)); void W; void H;
  }

  /** Names beside the open lantern. Every line ends on the thing it names. */
  const EDGE = { handle: 43, cap: 36.5, globe: 33, lower: 28.5, light: 22, dial: 37, body: 37, battery: 31, base: 37 }, UPDOWN = { light: -15.5 };
  function leads(on) {
    show($("#labels"), on); show($("#leads"), on); if (on < 0.03) return; const { W, tall } = plan, horizon = set.project(0, 0, WALL_Z)[1], ul = $("#labels"), pts = PARTS.map((p) => p.id).map((id) => { const k = id === "seals" ? "lower" : id, a = set.partAt(k, EDGE[k], UPDOWN[k] ?? 0), b = set.partAt(k, EDGE[k] + (tall ? 16 : 27), UPDOWN[k] ?? 0); return { id, a, b }; }).sort((p, q) => p.a[1] - q.a[1]);
    let y = -1e3; const gap = tall ? 44 : 33; for (const p of pts) { p.x = tall ? plan.labels + 14 : p.b[0]; y = Math.max(p.b[1], y + gap); if (Math.abs(y - horizon) < 19) y = horizon + 19; p.y = y; } // never half on the wall and half on the table
    if (tall) { const over = pts.at(-1).y - (horizon - 24); if (over > 0) { let lim = horizon - 24; for (let i = pts.length - 1; i >= 0; i--) { pts[i].y = Math.min(pts[i].y, lim); lim = pts[i].y - gap; } } }
    $("#leads").innerHTML = pts.map((p) => `<path class="${p.y > horizon ? "low" : ""}" d="M${p.a.map((v) => v.toFixed(1)).join(" ")}L${(p.x - 8).toFixed(1)} ${p.y.toFixed(1)}"/><circle class="${p.a[1] > horizon ? "low" : ""}" cx="${p.a[0].toFixed(1)}" cy="${p.a[1].toFixed(1)}" r="3.5"/>`).join("");
    for (const p of pts) { const li = $(`[data-part="${p.id}"]`, ul); li.style.setProperty("--x", `${p.x.toFixed(1)}px`); li.style.setProperty("--y", `${p.y.toFixed(1)}px`); li.toggleAttribute("data-low", p.y > horizon); } void W;
  }

  /** The drawing, traced over the shadow once the part hangs still, and the rays that carried it to the wall. */
  function trace(n, at) {
    const o = $("#overlay"), still = clamp(1 - Math.abs(n.rail - at) * 14) * clamp(1 - Math.abs(theta) * 45) * clamp(1 - Math.abs(Math.sin(turn)) * 6) * span(n.shadows, 0.78, 0.9) * (1 - span(n.parts, 0, 0.2)); show(o, still); if (still < 0.01) return;
    const id = PARTS[at].id, m = S.times?.[id] ?? TIMES[id], k = set.wallScale() * m, [sx, sy] = S.shift?.[id] ?? [0, 0], wx = S.shadowAt[0] + sx, wy = S.shadowAt[1] + sy, [x, y] = set.project(wx, wy, WALL_Z), key = `${id}|${k.toFixed(3)}|${x.toFixed(0)}|${y.toFixed(0)}`; if (o.dataset.key === key) return; o.dataset.key = key;
    const [w, up, down] = extent(id), lamp = set.project(L, LED_Y, LAMP[2]), round = byId(id).view === "face", q = round ? 0.7071 : 1, corners = [[-w * q, up * q], [w * q, up * q], [w * q, -down * q], [-w * q, -down * q]];
    const rays = corners.map(([u, v]) => { const X = wx + u * m, Y = wy + v * m, onPart = set.project(L + (X - L) / m, LED_Y + (Y - LED_Y) / m, LAMP[2] - 900 / m), end = set.project(X, Y, WALL_Z); return `<path class="ray" d="M${lamp.map((c) => c.toFixed(1)).join(" ")}L${onPart.map((c) => c.toFixed(1)).join(" ")}L${end.map((c) => c.toFixed(1)).join(" ")}"/>`; }).join("");
    o.innerHTML = `<defs>${hatch("hw", 11)}</defs>${rays}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${shape(id, k, { hatch: "hw" })}${dims(id, k, plan.tall ? 12 : 22, plan.tall && id === "handle")}</g>`;
  }

  // ---- drag: a hanging part turns, the lamp slides before the paper, the ring of nine is pushed ----
  function knobs() { for (const k of ["shadows", "limits", "last"]) hold[k].style.touchAction = "pan-y"; }
  const stop = new AbortController(), on = (node, type, fn) => node.addEventListener(type, fn, { signal: stop.signal }); let from = null;
  const drag = (node, move, end) => { on(node, "pointerdown", (e) => { if (e.target.closest("button, a, summary, .tag, h2, p, li") && !e.target.closest(".limits li")) return; from = { node, x: e.clientX, y: e.clientY, last: e.clientX, turn: turnGoal, nudge: nudgeGoal }; node.setPointerCapture(e.pointerId); node.toggleAttribute("data-held", true); }); on(node, "pointermove", (e) => { if (from?.node === node) { move(e); from.last = e.clientX; wake(); } }); for (const t of ["pointerup", "pointercancel"]) on(node, t, () => { if (from?.node === node) { from = null; node.toggleAttribute("data-held", false); end?.(); wake(); } }); };
  drag(hold.shadows, (e) => (turnGoal = from.turn + (e.clientX - from.x) * 0.012), () => (turnGoal = Math.round(turnGoal / Math.PI) * Math.PI));
  drag(hold.limits, (e) => (nudgeGoal = clamp(from.nudge + (e.clientX - from.x) * 0.12, -30, 30)));
  drag(hold.last, (e) => { const d = (e.clientX - from.last) * 0.005; ringTurn += d; ringSpeed = clamp(d * 40, -2.4, 2.4); });

  on(window, "scroll", wake); on(window, "resize", wake); const ro = new ResizeObserver(() => { shots(); $("#overlay").dataset.key = ""; wake(); }); ro.observe(el); for (const q of [".dusk-copy", ".apart-copy", "#cannot", "#weeks", "#pane", ".last-copy", ".facts-list", ".wall-plan"]) ro.observe($(q)); motion.onChange(wake);
  days.onChange = () => { sunlight(); wake(); };
  const close = () => { asleep = true; cancelAnimationFrame(raf); stop.abort(); ro.disconnect(); days.onChange = null; set.destroy(); root.classList.remove("live"); };
  try { shots(); } catch (e) { close(); throw e; } root.classList.add("live"); wake();
  return {
    close,
    set, wake,
    recolour(c) { tint.from = { ...tint.now }; tint.to = c; tint.t = motion.reduced ? 0.999 : 0; wake(); },
    /** for tests and pictures: draw the final state of this scroll position at once */
    settle() { now = goal(); railV = 0; theta = omega = ringSpeed = 0; if (!pushed) ringTurn = -3.49; pushed = true; lastRail = now.rail; lastV = 0; if (tint.t < 1) { tint.t = 1; tint.now = { ...tint.to }; set.colour(tint.now, true); } paint(now); paint(now); },
  };
}
