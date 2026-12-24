// The planner on the page: the drawing, the doors you drag, the counts beside each dough.
import { breadSvg } from "./breads.js";
import { DEFS, DAY, hours, lanes, model, names, read, rooms, scale, strands, tween } from "./chart.js";
import { DOUGHS, LIMITS, clock, solve } from "./plan.js";
import { motion, onView } from "../../kit/js/env.js";
import { night } from "./state.js";
import { plural } from "./words.js";

const counter = (what, label) => `<div class="count" role="group" aria-label="${label}"><button class="less" data-step="-1" data-what="${what}" aria-label="Fewer: ${label}"></button><output data-show="${what}"></output><button data-step="1" data-what="${what}" aria-label="More: ${label}"></button></div>`;
// one press is half an oven load, so a few presses change the night
const stepOf = (d) => ({ country: 6, baguette: 8, croissant: 24, bun: 24, rye: 6 })[d.id];

export function mountNight(el, { readout }) {
  const wide = matchMedia("(width >= 52rem)"), stop = new AbortController(), on = (t, e, f) => t.addEventListener(e, f, { signal: stop.signal });
  let plan, lane, x, size, now, goal, frame = 0, open = night.value.open, picked = "baguette", lines = "";
  el.innerHTML = `<svg role="img"></svg><div data-hours></div><div class="heads" data-heads></div><div class="probe"></div><p class="begin"></p>
    <div class="doors" role="slider" tabindex="0" aria-label="Opening time" aria-valuemin="${LIMITS.open[0]}" aria-valuemax="${LIMITS.open[1]}"><span></span></div>
    <div class="panel"><div><span data-picked></span>${`<span data-pick-count></span>`}</div><div>Ovens ${counter("ovens", "ovens")}</div><div>Hands ${counter("hands", "pairs of hands")}</div></div>`;
  const svg = el.querySelector("svg"), heads = el.querySelector("[data-heads]"), hourMarks = el.querySelector("[data-hours]"), doors = el.querySelector(".doors"), begin = el.querySelector(".begin"), probe = el.querySelector(".probe");

  function frameUp() {                                        // everything that depends on the size of the box
    const box = el.getBoundingClientRect(), up = !wide.matches;
    size = { w: box.width, h: box.height, up };
    x = up ? scale(size.h, true) : scale(size.w, false);
    svg.setAttribute("viewBox", `0 0 ${size.w} ${size.h}`);
    const labels = []; for (let t = DAY[0] + (up ? 0 : 60); t < DAY[1]; t += up ? 180 : 60) labels.push(`<span class="hour" style="${up ? `top:${x(t)}px` : `left:${x(t)}px;bottom:-1.35rem;translate:-50% 0`}">${clock(0, t).slice(0, up ? 5 : 2)}</span>`);
    lines = labels.join("");
    hourMarks.innerHTML = lines; heads.style.top = "";
    heads.innerHTML = (up
      ? DOUGHS.map((d) => `<button class="head" data-pick="${d.id}">${breadSvg(d.id)}${d.name}<b data-show="${d.id}"></b></button>`).join("")
      : DOUGHS.map((d) => `<div class="head" data-lane="${d.id}">${counter(d.id, d.many)}${breadSvg(d.id)}${d.name}</div>`).join("") + `<div class="head" data-lane="ovens">${counter("ovens", "ovens")}Ovens</div><div class="head" data-lane="hands">${counter("hands", "pairs of hands")}Hands</div>`);
    pick(picked);
  }
  function pick(id) {
    picked = id; const d = DOUGHS.find((q) => q.id === id);
    el.querySelector("[data-picked]").textContent = d.name; el.querySelector("[data-pick-count]").innerHTML = counter(id, d.many);
    el.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pick === id));
    counts();
  }
  function counts() {
    const v = night.value;
    el.querySelectorAll("[data-show]").forEach((o) => { o.textContent = v.orders[o.dataset.show] ?? v[o.dataset.show]; });
    el.querySelectorAll("[data-step]").forEach((b) => { const what = b.dataset.what, d = DOUGHS.find((q) => q.id === what), n = d ? v.orders[what] : v[what], [lo, hi] = d ? [0, d.max] : LIMITS[what]; b.disabled = b.dataset.step < 0 ? n <= lo : n >= hi; });
  }
  function furniture() {                                      // the parts that are HTML on top of the drawing
    if (size.up) heads.querySelectorAll("[data-pick]").forEach((b) => { b.style.left = `${lane.doughs[b.dataset.pick].mid}px`; });
    else {
      heads.querySelectorAll("[data-lane]").forEach((h) => { const L = lane.doughs[h.dataset.lane], list = lane[h.dataset.lane]; h.style.top = `${L ? L.mid - (h.dataset.lane === "country" && L.n ? 24 : 0) : (list[0].at + list.at(-1).at + list[0].w) / 2}px`; });
    }
  }
  function draw() {
    const shown = now ?? new Map(), lag = (key) => { const s = goalAt.get(key); return s ? s - open : 0; };
    const base = { x, up: size.up, open };
    svg.innerHTML = `${DEFS}${hours({ x, up: size.up, length: size.up ? size.h : size.w, across: size.up ? size.w : size.h })}${strands(shown, { ...base, shift: lag })}${plan && !size.up ? rooms(plan, lane, base) + (goalAt.size ? "" : names(plan, lane, base)) : ""}`;
    const at = x(open), v = night.value;
    doors.style[size.up ? "top" : "left"] = `${at}px`; doors.style[size.up ? "left" : "top"] = "";
    begin.hidden = !plan; if (plan) { begin.style[size.up ? "top" : "left"] = `${x(open + plan.begin)}px`; begin.style[size.up ? "left" : "top"] = ""; begin.textContent = clock(Math.round(open / 5) * 5, plan.begin); }
    doors.firstElementChild.textContent = clock(Math.round(open / 5) * 5, 0);
    if (size.up) heads.style.top = `${at}px`;               // on a phone the breads stand on the doors, ready to sell
    doors.setAttribute("aria-valuenow", v.open); doors.setAttribute("aria-valuetext", clock(v.open, 0));
  }
  // each load follows the doors with its own small delay: the last bake first, the leaven last
  let goalAt = new Map();
  function run() {
    cancelAnimationFrame(frame);
    const from = now, target = night.value.open, start = performance.now(), openFrom = open, trail = new Map([...goal].map(([k]) => [k, goalAt.get(k) ?? open]));
    if (motion.reduced || !from) { now = goal; open = target; goalAt = new Map(); draw(); return; }
    const order = [...goal].sort((a, b) => b[1].bake[1] - a[1].bake[1]).map(([k]) => k), out = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
    const tick = (t) => {
      const ms = t - start, k = out(ms / 320);
      now = tween(from, goal, k); open = openFrom + (target - openFrom) * (dragging ? 1 : k);
      goalAt = new Map(order.map((key, i) => [key, trail.get(key) + (target - trail.get(key)) * out((ms - i * 22) / 340)]));
      draw();
      if (ms < 360 + order.length * 22) frame = requestAnimationFrame(tick); else { open = target; now = goal; goalAt = new Map(); draw(); frame = 0; }
    };
    frame = requestAnimationFrame(tick);
  }
  function update() {
    plan = solve(night.value);
    const across = size.up ? size.w : size.h;
    lane = lanes(plan ?? { loads: [], batches: [], ovens: Array(night.value.ovens).fill([]), tasks: Array(night.value.hands).fill([]) }, across, { part: size.up ? "doughs" : "all", even: size.up });
    goal = plan ? model(plan, lane) : new Map();
    svg.setAttribute("aria-label", plan ? `The night as a chart: ${plural(plan.loads.length, "load")}, first mix ${clock(night.value.open, plan.begin)}, last bake out ${clock(night.value.open, plan.lastOut)}. The same plan is written out as a list further down.` : "An empty night");
    counts(); furniture(); run(); hide();
  }
  const refit = () => { frameUp(); now = null; update(); };

  // reading: the load nearest to the finger, at that moment
  function hide() { el.removeAttribute("data-probe"); }
  function look(event) {
    if (dragging || !plan) return;
    const box = el.getBoundingClientRect(), px = event.clientX - box.left, py = event.clientY - box.top, along = size.up ? py : px, across = size.up ? px : py;
    const per = (DAY[1] - DAY[0]) / (size.up ? size.h : size.w), t = (size.up ? DAY[1] - along * per : DAY[0] + along * per) - open;
    let best = null; for (const s of now.values()) { const d = Math.abs(s.y - across); if (d < s.row * 0.7 && t >= s.pts[0][0] && (!best || d < best.d)) best = { s, d }; }
    const said = best && t <= 0 ? read(plan, best.s.load, Math.round(t), night.value.open) : null;
    if (!said) return hide();
    el.dataset.probe = ""; probe.style.cssText = size.up ? `left:0;right:0;height:2px;top:${along}px` : `top:0;bottom:0;width:2px;left:${along}px`;
    readout.innerHTML = [said.name, said.what, said.when, said.more].filter(Boolean).map((s) => `<span>${s}</span>`).join("");
  }
  on(el, "pointermove", look); on(el, "pointerdown", look); on(el, "pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });

  // the doors
  let dragging = false;
  const toOpen = (e) => { const box = el.getBoundingClientRect(), per = (DAY[1] - DAY[0]) / (size.up ? size.h : size.w), t = size.up ? DAY[1] - (e.clientY - box.top) * per : DAY[0] + (e.clientX - box.left) * per; return Math.min(LIMITS.open[1], Math.max(LIMITS.open[0], Math.round(t / 5) * 5)); };
  on(doors, "pointerdown", (e) => { dragging = true; doors.setPointerCapture(e.pointerId); hide(); });
  on(doors, "pointermove", (e) => { if (dragging) night.set({ open: toOpen(e) }); });
  for (const end of ["pointerup", "pointercancel"]) on(doors, end, () => { dragging = false; });
  on(doors, "keydown", (e) => { const by = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key]; if (by) { e.preventDefault(); night.set({ open: night.value.open + by }); } });
  on(el, "click", (e) => {
    const p = e.target.closest("[data-pick]"); if (p) return pick(p.dataset.pick);
    const b = e.target.closest("[data-step]"); if (!b) return;
    const what = b.dataset.what, way = +b.dataset.step, d = DOUGHS.find((q) => q.id === what);
    night.set(d ? { orders: { [what]: night.value.orders[what] + way * stepOf(d) } } : { [what]: night.value[what] + way });
  });
  let last = 0; const ro = new ResizeObserver(([entry]) => { const w = Math.round(entry.contentRect.width); if (w !== last) { last = w; refit(); } });
  ro.observe(el);
  last = Math.round(el.getBoundingClientRect().width); refit();
  const forget = night.watch(update);

  // The first time it is seen, the night appears the way it is planned: from the doors back to the afternoon.
  let seen = () => {};
  if (!motion.reduced && el.getBoundingClientRect().top > innerHeight * 0.9) {
    const hidden = size.up ? "inset(0 -20px 100% -20px)" : "inset(-20px 0 -20px 100%)", all = "inset(-20px)";
    svg.style.clipPath = hidden; begin.style.opacity = 0;
    seen = onView(el, (here) => {
      if (!here && el.getBoundingClientRect().bottom > 0) return;
      seen(); svg.style.clipPath = ""; begin.style.opacity = "";
      const timing = { duration: 1100, easing: "cubic-bezier(.3, 0, .15, 1)" };
      svg.animate([{ clipPath: hidden }, { clipPath: all }], timing); begin.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], timing);
    }, { rootMargin: "0px 0px -30% 0px" });
  }
  return { destroy() { seen(); stop.abort(); ro.disconnect(); forget(); cancelAnimationFrame(frame); } };
}
