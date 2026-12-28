// daylight-year · A year of light at one latitude, drawn as 365 threads.
// Every thread is one day, midnight at the bottom and noon at the top of the ring, coloured by where the sun really is:
// night, the three twilights, the low golden hours, full day. Nothing is invented: sunrise comes from the sun's
// declination and the hour-angle formula, in solar time (noon is when the sun is highest, so a clock can differ). Change the latitude and the ring breathes from a calm band (the equator)
// to a year split into one long day and one long night (the far north).
//
//   const y = mount(el, { latitude: 56.2, place: "Aarhus", by: "scroll" });
//   y.latitude(69.6, "Tromsø");   // eases over 1.2 s        y.day(172);   // read one day out
//
// p weaves the year in, thread by thread. Arrow keys or the pointer pick a day; onDay(info) hears it, so a page can
// print sunrise and sunset in its own type. Use it for travel, energy, sleep, gardening, photography.
import { root, s, set, drive, clamp, lerp, smooth, span, ramp, f, TAU, gradient } from "./_kit.js";

const RAD = Math.PI / 180, N = 365;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], STARTS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const PALETTES = {
  // sun altitude in degrees → colour
  dusk: { ground: "#0d1220", ink: "#e9e3d4", quiet: "#7f869b", stops: [[-26, "#141b30"], [-18, "#1a2542"], [-12, "#27406f"], [-6, "#5a6ea0"], [-1, "#d9745a"], [3, "#f0a04b"], [12, "#f7cf7f"], [32, "#fbeec4"], [62, "#fffaf0"]] },
  paper: { ground: "#f4f1ea", ink: "#20242c", quiet: "#8b8a83", stops: [[-26, "#1d2a44"], [-18, "#24365a"], [-12, "#3a578c"], [-6, "#7f93b8"], [-1, "#d4694c"], [3, "#eb9a48"], [12, "#f3c66d"], [32, "#f6dfa6"], [62, "#f8ebca"]] },
};
export const declination = (day) => -23.44 * Math.cos((TAU / N) * (day + 10));
/** Hours from midnight at which the sun passes `altitude` on the way up; null if it never does. */
export function crossing(day, latitude, altitude = -0.833) {
  const d = declination(day) * RAD, l = latitude * RAD, c = (Math.sin(altitude * RAD) - Math.sin(l) * Math.sin(d)) / (Math.cos(l) * Math.cos(d));
  return c > 1 || c < -1 ? null : 12 - (Math.acos(c) / RAD) / 15;
}
const altitude = (day, latitude, hour) => { const d = declination(day) * RAD, l = latitude * RAD; return Math.asin(Math.sin(l) * Math.sin(d) + Math.cos(l) * Math.cos(d) * Math.cos((hour - 12) * 15 * RAD)) / RAD; };
export const clock = (h) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

export function mount(el, opts = {}) {
  const { place = "Aarhus", palette = "dusk", onDay, readout = true } = opts, pal = { ...PALETTES[palette] ?? PALETTES.dusk, ...opts.colors };
  let lat = opts.latitude ?? 56.2, name = place, day = opts.day ?? 171, tween = 0;
  el.style.background = pal.ground;
  const u = Math.max(1, 12 / ((Math.min(el.clientWidth, el.clientHeight) / 1000) * 17) || 1), m = Math.min(26, (u - 1) * 26); // keeps the small type at 12 px or more on a phone
  const svg = root(el, { view: [-m, -m, 1000 + 2 * m, 1000 + 2 * m], title: `A year of daylight in ${name}`, desc: "365 threads, one per day, coloured by the height of the sun from midnight to midnight." });
  const C = 500, R0 = 232, R1 = 430, tone = ramp(pal.stops);
  // A thread runs outward: 00:00 at the inner edge, 24:00 at the outer. Twelve stops are enough for a clean edge.
  const HOURS = Array.from({ length: 25 }, (_, i) => i);
  const defs = s("defs", {}, svg), rows = [];
  const ring = s("g", { "stroke-width": f((TAU * R1) / N * 0.74), "stroke-linecap": "butt" }, svg);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU - Math.PI / 2, x = Math.cos(a), y = Math.sin(a);
    const g = gradient(defs, HOURS.map((h) => [f(h / 24), "#000"]), { gradientUnits: "userSpaceOnUse", x1: f(C + x * R0), y1: f(C + y * R0), x2: f(C + x * R1), y2: f(C + y * R1) });
    rows.push({ i, a, x, y, stops: [...g.node.children], line: s("line", { stroke: g.url, x1: f(C + x * R0), y1: f(C + y * R0) }, ring) });
  }
  // months: a hairline at each first, the name on the ring's own curve
  const marks = s("g", { fill: pal.quiet, "font-size": f(17 * u), "letter-spacing": ".02em" }, svg);
  STARTS.forEach((d, i) => {
    const mid = ((d + 15) / N) * TAU - Math.PI / 2, a = (d / N) * TAU - Math.PI / 2;
    s("line", { x1: f(C + Math.cos(a) * (R1 + 8)), y1: f(C + Math.sin(a) * (R1 + 8)), x2: f(C + Math.cos(a) * (R1 + 18)), y2: f(C + Math.sin(a) * (R1 + 18)), stroke: pal.quiet, "stroke-width": 1 }, marks);
    s("text", { x: f(C + Math.cos(mid) * (R1 + 24 + 8 * u)), y: f(C + Math.sin(mid) * (R1 + 24 + 8 * u) + 5), "text-anchor": "middle", text: MONTHS[i] }, marks);
  });
  const hand = s("g", {}, svg), under = s("line", { stroke: pal.ground, "stroke-width": 7 }, hand), over = s("line", { stroke: pal.ink, "stroke-width": 1.8 }, hand); // an own-colour gap keeps it visible on any thread
  const label = s("g", { fill: pal.ink, "text-anchor": "middle" }, svg);
  const t1 = s("text", { x: C, y: f(446 - (u - 1) * 14), "font-size": f(20 * Math.min(u, 1.5)), fill: pal.quiet }, label), t2 = s("text", { x: C, y: 528, "font-size": 76, "font-weight": 500, "letter-spacing": "-.035em", style: "font-variant-numeric:tabular-nums" }, label), t3 = s("text", { x: C, y: f(570 + (u - 1) * 12), "font-size": f(20 * Math.min(u, 1.5)), fill: pal.quiet, style: "font-variant-numeric:tabular-nums" }, label);
  if (!readout) label.style.display = "none";

  const colour = () => { for (const r of rows) r.stops.forEach((st, h) => st.setAttribute("stop-color", tone(altitude(r.i, lat, h)))); };
  const info = (i) => {
    const up = crossing(i, lat), m = MONTHS.length - 1 - [...STARTS].reverse().findIndex((d) => d <= i), light = up == null ? (altitude(i, lat, 12) > 0 ? 24 : 0) : 24 - 2 * up;
    return { day: i, date: `${i - STARTS[m] + 1} ${MONTHS[m]}`, place: name, latitude: lat, sunrise: up == null ? null : clock(up), sunset: up == null ? null : clock(24 - up), daylight: light };
  };
  const read = () => {
    const n = info(day), r = rows[day];
    for (const l of [under, over]) set(l, { x1: f(C + r.x * (R0 - 14)), y1: f(C + r.y * (R0 - 14)), x2: f(C + r.x * (R1 + 18)), y2: f(C + r.y * (R1 + 18)) });
    t1.textContent = `${name}, ${n.date}`;
    t2.textContent = n.sunrise ? `${Math.floor(n.daylight)} h ${String(Math.round((n.daylight % 1) * 60) % 60).padStart(2, "0")}` : n.daylight ? "24 h" : "0 h";
    t3.textContent = n.sunrise ? `${n.sunrise} to ${n.sunset}` : n.daylight ? "The sun does not set" : "The sun does not rise";
    onDay?.(n);
  };
  const render = (p) => {
    for (const r of rows) { const k = span(p, (r.i / N) * 0.72, (r.i / N) * 0.72 + 0.28), R = lerp(R0, R1, k); set(r.line, { x2: f(C + r.x * R + 0.01), y2: f(C + r.y * R + 0.01) }); r.line.style.opacity = k ? 1 : 0; }
    label.style.opacity = hand.style.opacity = marks.style.opacity = f(span(p, 0.75, 1));
  };
  colour(); read();
  const d = drive(el, { by: "time", duration: 3.2, still: 1, ...opts, render });
  const pick = (i) => { day = ((Math.round(i) % N) + N) % N; read(); };
  const move = (e) => { const b = svg.getBoundingClientRect(), k = Math.min(b.width, b.height), x = (e.clientX - b.left - b.width / 2) / k, y = (e.clientY - b.top - b.height / 2) / k; if (Math.hypot(x, y) > 0.2 && Math.hypot(x, y) < 0.5) pick(((Math.atan2(y, x) + Math.PI / 2 + TAU) % TAU) / TAU * N); };
  const keys = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 30, ArrowDown: -30 }[e.key]; if (k) { e.preventDefault(); pick(day + k); } };
  el.addEventListener("pointermove", move); el.addEventListener("pointerdown", move); el.addEventListener("keydown", keys);
  if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
  return {
    ...d, get progress() { return d.progress; }, svg, day: pick, info: () => info(day),
    latitude(to, label = name) {
      cancelAnimationFrame(tween); name = label; svg.querySelector("title").textContent = `A year of daylight in ${name}`;
      const from = lat, t0 = performance.now(), dur = d.reduced ? 0 : 1200;
      const step = (now) => { const k = dur ? clamp((now - t0) / dur) : 1; lat = lerp(from, to, smooth(k)); colour(); read(); if (k < 1) tween = requestAnimationFrame(step); };
      dur ? (tween = requestAnimationFrame(step)) : step(t0);
    },
    destroy() { cancelAnimationFrame(tween); d.destroy(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); el.removeEventListener("keydown", keys); svg.remove(); },
  };
}
