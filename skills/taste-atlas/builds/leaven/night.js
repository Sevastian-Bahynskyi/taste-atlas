// The planner on the page: the drawing, the doors you drag, the counts beside each dough.
import { breadImg } from "./breads.js";
import { hourWords, hours, inPixels, lanes, model, names, reach, read, rooms, scale, tween } from "./chart.js";
import { DOUGHS, LIMITS, clock, solve } from "./plan.js";
import { motion, onView } from "../../kit/js/env.js";
import { dough } from "./skin.js";
import { night } from "./state.js";
import { plural } from "./words.js";

const counter = (what, label) => `<div class="count" role="group" aria-label="${label}"><button class="less" data-step="-1" data-what="${what}" aria-label="Fewer: ${label}"></button><output data-show="${what}"></output><button data-step="1" data-what="${what}" aria-label="More: ${label}"></button></div>`;
// one press is half an oven load, so a few presses change the night
const stepOf = (d) => ({ country: 6, baguette: 8, croissant: 24, bun: 24, rye: 6 })[d.id];
const empty = () => ({ loads: [], batches: [], ovens: Array(night.value.ovens).fill([]), tasks: Array(night.value.hands).fill([]), shifts: [] });

export function mountNight(el) {
  const wide = matchMedia("(width >= 52rem)"), stop = new AbortController(), on = (t, e, f) => t.addEventListener(e, f, { signal: stop.signal });
  let plan, lane, size, now, goal, frame = 0, open = night.value.open, picked = "baguette", span = null, x = null;
  el.innerHTML = `<div class="heads" data-heads></div><div class="chart" data-field><svg data-back aria-hidden="true"></svg><canvas></canvas><svg data-front role="img"></svg><div data-hours></div><p class="begin"></p><div class="doors" role="slider" tabindex="0" aria-label="Opening time" aria-valuemin="${LIMITS.open[0]}" aria-valuemax="${LIMITS.open[1]}"><span></span></div><div class="tip" role="status"></div></div>
    <div class="panel"><div><span data-picked></span><span data-pick-count></span></div><div>Ovens ${counter("ovens", "ovens")}</div><div>People ${counter("hands", "people")}</div></div>`;
  const $ = (s) => el.querySelector(s), field = $("[data-field]"), back = $("[data-back]"), front = $("[data-front]"), canvas = $("canvas"), ctx = canvas.getContext("2d"), heads = $("[data-heads]"), hourMarks = $("[data-hours]"), doors = $(".doors"), begin = $(".begin"), tip = $(".tip");
  delete el.dataset.baked;

  function frameUp() {                                        // everything that depends on the size of the box
    const up = !wide.matches; size = { up };
    heads.innerHTML = up ? DOUGHS.map((d) => `<button class="head" data-pick="${d.id}">${breadImg(d.id)}<span>${d.name}</span><b data-show="${d.id}"></b></button>`).join("")
      : DOUGHS.map((d) => `<div class="head" data-lane="${d.id}">${counter(d.id, d.many)}${breadImg(d.id)}<span>${d.name}</span></div>`).join("") + `<div class="head" data-lane="ovens">${counter("ovens", "ovens")}<span>Ovens</span></div><div class="head" data-lane="hands">${counter("hands", "people")}<span>People</span></div>`;
    pick(picked);
  }
  function pick(id) {
    picked = id; const d = DOUGHS.find((q) => q.id === id);
    $("[data-picked]").textContent = d.name; $("[data-pick-count]").innerHTML = counter(id, d.many);
    el.querySelectorAll("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pick === id));
    counts();
  }
  function counts() {
    const v = night.value;
    el.querySelectorAll("[data-show]").forEach((o) => { o.textContent = v.orders[o.dataset.show] ?? v[o.dataset.show]; });
    el.querySelectorAll("[data-step]").forEach((b) => { const what = b.dataset.what, d = DOUGHS.find((q) => q.id === what), n = d ? v.orders[what] : v[what], [lo, hi] = d ? [0, d.max] : LIMITS[what]; b.disabled = b.dataset.step < 0 ? n <= lo : n >= hi; });
  }
  function fit() {                                            // a wide chart grows with its rows, a tall one keeps its height
    if (!size.up) field.style.blockSize = `${lane.size}px`; else field.style.blockSize = "";
    size.w = field.clientWidth; size.h = field.clientHeight; size.dpr = Math.min(2, devicePixelRatio || 1);
    for (const s of [back, front]) s.setAttribute("viewBox", `0 0 ${size.w} ${size.h}`);
    canvas.width = Math.round(size.w * size.dpr); canvas.height = Math.round(size.h * size.dpr);
    heads.querySelectorAll("[data-lane]").forEach((h) => { const L = lane.doughs[h.dataset.lane], list = lane[h.dataset.lane]; h.style.top = `${L ? L.mid : (list[0].at + list.at(-1).at + list[0].w) / 2}px`; });
    heads.querySelectorAll("[data-pick]").forEach((b) => { b.style.left = `${lane.doughs[b.dataset.pick].mid}px`; });
  }

  const breads = Object.fromEntries(DOUGHS.map((d) => { const img = new Image(); img.onload = () => { if (!frame && now) paint(); }; img.src = `img/breads/${d.id}-0-s.webp`; return [d.id, img]; }));
  // the dough. A picture is kept as long as its strand keeps its shape
  const kept = new Map();
  function paint(moving) {
    const { up, dpr } = size; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size.w, size.h);
    ctx.shadowColor = "rgb(24 62 92 / .42)"; ctx.shadowOffsetX = 2 * dpr; ctx.shadowOffsetY = 5 * dpr; ctx.shadowBlur = 7 * dpr;
    const sharp = moving ? 1 : dpr;
    for (const [key, s] of now ?? []) {
      const t0 = goalAt.get(key) ?? open, q = inPixels(s, x, up, t0), zero = q.end, shape = { ...q, end: 0, cut: q.cut - zero, pts: q.pts.map(([a, c, h]) => [a - zero, c, h]) };
      for (const k of ["mix", "air"]) shape[k] = q[k] && q[k].map((v) => v - zero); shape.sour = q.sour.map((r) => r.map((v) => v - zero));
      const id = `${sharp}${up}` + shape.pts.map((p) => p.map((v) => Math.round(v * 2)).join()).join(";") + shape.sour.join();
      let pic = kept.get(key); if (pic?.id !== id) { pic = { id, ...dough(shape, up, sharp) }; kept.set(key, pic); }
      const a = zero + pic.along; ctx.globalAlpha = lit && lit !== key ? 0.38 : 1;
      if (up) ctx.drawImage(pic.canvas, pic.across, -a - pic.h, pic.w, pic.h); else ctx.drawImage(pic.canvas, a, pic.across, pic.w, pic.h);
      // in the oven it is bread: as many as the bake is long
      const bread = breads[s.id], long = q.bake[1] - zero, wide = s.row * (up ? 1.55 : 2), high = wide * 0.733, step = up ? high * 0.62 : wide * 0.6, n = Math.max(1, Math.round(long / step)); if (!bread.naturalWidth) continue;
      for (let i = 0; i < n; i++) { const m = zero + (long * (i + 0.5)) / n; ctx.drawImage(bread, up ? s.y - wide / 2 : m - wide / 2, up ? -m - high / 2 : s.y - high * 0.52, wide, high); }
    }
    ctx.globalAlpha = 1;
  }
  function draw(moving) {
    const { up } = size, v = night.value, along = up ? size.h : size.w; x = scale(span, along, up);
    const base = { x, up, open }, across = up ? size.w : size.h;
    back.innerHTML = hours({ x, up, across });
    paint(moving);
    front.innerHTML = plan ? rooms(plan, lane, base) + (moving ? "" : names(plan, lane, { ...base, m: now })) : "";
    if (lit) shine();
    const at = x(open), first = plan ? x(open + plan.begin) : -99;
    hourMarks.innerHTML = hourWords({ x, up, hide: [at, first] });
    doors.style.cssText = `${up ? "top" : "left"}:${at}px`; begin.hidden = !plan; begin.style.cssText = `${up ? "top" : "left"}:${first}px`; if (plan) begin.textContent = clock(Math.round(open / 5) * 5, plan.begin);
    doors.firstElementChild.textContent = clock(Math.round(open / 5) * 5, 0);
    doors.setAttribute("aria-valuenow", v.open); doors.setAttribute("aria-valuetext", clock(v.open, 0));
  }
  // each load follows the doors with its own small delay: the last bake first, the leaven last
  let goalAt = new Map();
  function run() {
    cancelAnimationFrame(frame);
    const from = now, target = night.value.open, start = performance.now(), openFrom = open, trail = new Map([...goal].map(([k]) => [k, goalAt.get(k) ?? open])), wideFrom = span, want = reach(plan, target);
    if (dragging && wideFrom) Object.assign(want, { from: Math.min(wideFrom.from, want.from), to: Math.max(wideFrom.to, want.to) });   // while the doors move, the clock only ever grows
    if (motion.reduced || !from || !wideFrom) { now = goal; open = target; span = want; goalAt = new Map(); draw(); return; }
    const order = [...goal].sort((a, b) => b[1].bake[1] - a[1].bake[1]).map(([k]) => k), out = (u) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
    const tick = (t) => {
      const ms = t - start, k = out(ms / 320);
      now = tween(from, goal, k); open = openFrom + (target - openFrom) * (dragging ? 1 : k);
      span = Object.fromEntries(["from", "to", "first"].map((n) => [n, wideFrom[n] + (want[n] - wideFrom[n]) * k])); span.fed = want.fed;
      goalAt = new Map(order.map((key, i) => [key, trail.get(key) + (target - trail.get(key)) * out((ms - i * 18) / 320)]));
      if (ms < 340 + order.length * 18) { draw(true); frame = requestAnimationFrame(tick); } else { open = target; now = goal; span = want; goalAt = new Map(); draw(); frame = 0; }
    };
    frame = requestAnimationFrame(tick);
  }
  function update() {
    plan = solve(night.value); const before = lane?.size;
    lane = lanes(plan ?? empty(), size.up ? field.clientWidth : 0); goal = plan ? model(plan, lane) : new Map();
    if (before !== lane.size || !size.w) fit(); else heads.querySelectorAll("[data-lane]").forEach((h) => { const L = lane.doughs[h.dataset.lane]; if (L) h.style.top = `${L.mid}px`; });
    front.setAttribute("aria-label", plan ? `The night as a chart: ${plural(plan.loads.length, "load")}, first mix ${clock(night.value.open, plan.begin)}, last bake out ${clock(night.value.open, plan.lastOut)}. The same plan is written out as a list further down.` : "An empty night");
    hide(); counts(); run();
  }
  const refit = () => { frameUp(); now = null; lane = null; size.w = 0; update(); };

  // reading: touch a dough, a bake or a job, and everything that belongs to that load stays lit
  let lit = "";
  function shine() { const n = plan.loads.indexOf(now.get(lit)?.load); front.toggleAttribute("data-lit", n >= 0); front.querySelectorAll("[data-load], [data-loads]").forEach((g) => g.toggleAttribute("data-on", (g.dataset.load ?? g.dataset.loads).split(" ").includes(String(n)))); }
  function hide() { if (!lit) return; lit = ""; tip.removeAttribute("data-on"); front.removeAttribute("data-lit"); if (!frame && now) paint(); }
  function look(event) {
    if (dragging || !plan || frame || event.target.closest(".doors")) return;
    const box = field.getBoundingClientRect(), px = event.clientX - box.left, py = event.clientY - box.top, along = size.up ? py : px, across = size.up ? px : py; let t = Math.round(x.back(along) - open), best = null;
    const near = event.target.closest?.("[data-load], [data-loads]");
    if (near) { const n = +(near.dataset.load ?? near.dataset.loads).split(" ")[0]; for (const [key, s] of now) if (plan.loads[n] === s.load) best = { key, s }; }
    else for (const [key, s] of now) { const d = Math.abs(s.y - across); if (d < Math.max(s.row * 0.6, size.up ? 14 : 0) && t >= s.pts[0][0] && t <= s.bake[1] + 25 && (!best || d < best.d)) best = { key, s, d }; }
    const said = best && read(plan, best.s.load, Math.min(t, 0), night.value.open);
    if (!said) return hide();
    if (lit !== best.key) { lit = best.key; paint(); shine(); }
    tip.innerHTML = `<b>${said.name}</b><span>${said.what}</span><span>${[said.when, said.more].filter(Boolean).join(", ")}</span>`; tip.dataset.on = "";
    if (size.up) { const wide = tip.offsetWidth, beside = best.s.y + best.s.row / 2 + 14, room = beside + wide <= size.w; tip.style.cssText = `left:${room ? beside : Math.max(-40, best.s.y - best.s.row / 2 - 14 - wide)}px;top:${Math.min(size.h - 44, Math.max(48, py))}px;translate:0 -50%`; return; }   // beside the finger, never under it
    const half = tip.offsetWidth / 2, tx = Math.min(size.w - half, Math.max(half, px)), above = py > tip.offsetHeight + 26; tip.style.cssText = `left:${tx}px;top:${above ? py - 18 : py + 26}px;translate:-50% ${above ? "-100%" : "0"}`;
  }
  on(field, "pointermove", (e) => { if (e.pointerType === "mouse") look(e); }); on(field, "pointerdown", look); on(field, "pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });
  on(document, "pointerdown", (e) => { if (!field.contains(e.target)) hide(); });

  // the doors
  let dragging = false;
  const toOpen = (e) => { const box = field.getBoundingClientRect(), t = x.back(size.up ? e.clientY - box.top : e.clientX - box.left); return Math.min(LIMITS.open[1], Math.max(LIMITS.open[0], Math.round(t / 5) * 5)); };
  on(doors, "pointerdown", (e) => { dragging = true; doors.setPointerCapture(e.pointerId); hide(); });
  on(doors, "pointermove", (e) => { if (dragging) night.set({ open: toOpen(e) }); });
  for (const end of ["pointerup", "pointercancel"]) on(doors, end, () => { if (dragging) { dragging = false; run(); } });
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
    const hidden = size.up ? "inset(0 -20px 100% -20px)" : "inset(-20px 0 -20px 100%)", all = "inset(-20px)", parts = [canvas, front]; parts.forEach((p) => { p.style.clipPath = hidden; }); begin.style.opacity = 0;
    seen = onView(el, (here) => {
      if (!here && el.getBoundingClientRect().bottom > 0) return;
      seen(); begin.style.opacity = ""; const timing = { duration: 1300, easing: "cubic-bezier(.3, 0, .15, 1)" };
      parts.forEach((p) => { p.style.clipPath = ""; p.animate([{ clipPath: hidden }, { clipPath: all }], timing); }); begin.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], timing);
    }, { rootMargin: "0px 0px -30% 0px" });
  }
  return { destroy() { seen(); stop.abort(); ro.disconnect(); forget(); cancelAnimationFrame(frame); } };
}
