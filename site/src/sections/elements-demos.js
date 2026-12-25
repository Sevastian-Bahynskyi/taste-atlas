// Live micro demos for the 20 elements. Each factory builds into a stage (position:relative, container-type:size)
// and returns { start(), stop() }: start when its card settles in the centre (or its sheet opens), stop when it
// leaves. Nothing runs per frame while stopped. Interactive parts carry data-rb-nodrag so the ribbon leaves them be.
import { gsap as G, onFrame, reduced } from "../lib/motion.js";
import { tile } from "../lib/stage.js";
import "./elements-demos.css";

const X = (s) => s.replace(/@/g, "elements-");
const C = (s) => s.replace(/@/g, ".elements-"); // selector form
const hint = (mouse, finger) => (matchMedia("(pointer: coarse)").matches ? finger : mouse);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;

/** Timers and frame hooks that die together. */
function ctl() {
  const ids = new Set(); let hook = null;
  return {
    after(ms, fn) { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); return id; },
    every(ms, fn) { const id = setInterval(fn, ms); ids.add(id); return id; },
    frame(fn) { if (!hook) hook = onFrame(fn); },
    clear() { ids.forEach((id) => { clearTimeout(id); clearInterval(id); }); ids.clear(); hook?.(); hook = null; },
  };
}
/** Layout position of el inside root, untouched by the ribbon's transforms. */
function rel(el, root) {
  let x = 0, y = 0, e = el;
  while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}
/** Pointer position in root's layout space (the root may be scaled by the ribbon, so divide it out). */
function local(e, root) {
  const r = root.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * root.offsetWidth, y: ((e.clientY - r.top) / r.height) * root.offsetHeight, w: root.offsetWidth, h: root.offsetHeight };
}
function insetOf(r, W, H, rad) { return `inset(${r.y}px ${W - r.x - r.w}px ${H - r.y - r.h}px ${r.x}px round ${rad}px)`; }
/** Marks a demo as touched by a person: attract loops stop for this run. */
function touch(root, fn) { const h = () => fn(); root.addEventListener("pointerdown", h); root.addEventListener("keydown", h); root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") h(); }); }

function odometer(el, cols = 3, g = G) {
  el.classList.add("elements-odo");
  el.innerHTML = Array.from({ length: cols }, () => `<span class="elements-odo-col"><span class="elements-odo-strip">${[..."0123456789"].map((d) => `<span>${d}</span>`).join("")}</span></span>`).join("");
  el.setAttribute("role", "img");
  const colEls = [...el.children], strips = colEls.map((c) => c.firstElementChild);
  return {
    set(v, animate = true) {
      const s = String(v).padStart(cols, "0"), len = String(v).length;
      el.setAttribute("aria-label", String(v));
      strips.forEach((st, i) => {
        const go = animate && !reduced;
        g.to(st, { yPercent: -(+s[i]) * 10, duration: go ? 1.1 : 0, ease: "out", delay: go ? (cols - 1 - i) * 0.08 : 0, overwrite: true });
        colEls[i].classList.toggle("is-off", i < cols - len);
      });
    },
  };
}


/**
 * A per-demo gsap: the same calls, but every tween it makes is remembered, so the demo can be frozen exactly where
 * it is (the barrel hides the DOM card and shows a canvas copy of it; neither may change until it comes back).
 */
let lastKit = null;
function kit() {
  const live = new Set();
  let held = [];
  const reg = (t) => {
    if (!t) return t;
    live.add(t);
    if (live.size > 48) for (const x of live) if (!x.parent && x !== t) live.delete(x);
    return t;
  };
  const k = {
    to: (...a) => reg(G.to(...a)), from: (...a) => reg(G.from(...a)), fromTo: (...a) => reg(G.fromTo(...a)),
    timeline: (v) => reg(G.timeline(v)), set: (...a) => G.set(...a),
    killTweensOf: (...a) => G.killTweensOf(...a), isTweening: (x) => G.isTweening(x),
    quickTo(...a) { const f = G.quickTo(...a); const q = (...v) => { const r = f(...v); reg(f.tween); return r; }; q.tween = f.tween; return q; },
    freeze() { held = []; for (const t of live) if (t.parent && !t.paused()) { t.pause(); held.push(t); } },
    thaw() { for (const t of held) t.resume(); held = []; },
  };
  lastKit = k;
  return k;
}

/**
 * Build a demo. start() runs it; stop() ends its loops and never changes what it shows; pause() is stop() plus a
 * freeze of every tween and CSS transition in flight, and play() picks up from exactly there.
 */
export function createDemo(name, root, opts) {
  lastKit = null;
  const d = DEMOS[name](root, opts);
  const k = lastKit; lastKit = null;
  let anims = [], frozen = false;
  return {
    ...d,
    pause() {
      d.stop();
      if (frozen) return; frozen = true;
      k?.freeze();
      anims = (root.getAnimations?.({ subtree: true }) || []).filter((a) => a.playState === "running");
      anims.forEach((a) => a.pause());
    },
    play() {
      if (frozen) { frozen = false; k?.thaw(); anims.forEach((a) => { try { a.play(); } catch {} }); anims = []; }
      d.start();
    },
  };
}

export const DEMOS = {};

/* ---------------- Navigation: Minimal top morph ★ ---------------- */
DEMOS.nav = (root) => {
  const gsap = kit();
  root.innerHTML = X(`
    <div class="@nav-page" aria-hidden="true"><span>studio / index</span><b>Work<br>that<br>moves.</b></div>
    <div class="@nav-panel" aria-hidden="true">
      <div class="@nav-links"><span><i>01</i>Work</span><span><i>02</i>Styles</span><span><i>03</i>Elements</span><span><i>04</i>Journal</span></div>
      <span class="@nav-cta">Start a project</span>
    </div>
    <button class="@nav-pill" data-rb-nodrag aria-expanded="false" type="button"><span class="@nav-word">Menu</span><i></i><i></i></button>`);
  const q = (s) => root.querySelector(C(s));
  const pill = q("@nav-pill"), panel = q("@nav-panel"), word = q("@nav-word"), links = [...panel.querySelectorAll(C("@nav-links span, @nav-cta"))];
  let open = false, touched = false;
  const att = ctl();
  // The pill is centred with translate(-50%), which offsetLeft ignores: measure its painted box instead,
  // scaled back into the root's layout space (the barrel may scale the card).
  const closedClip = () => {
    const r = root.getBoundingClientRect(), k = root.offsetWidth / r.width;
    const p = pill.getBoundingClientRect(), P = panel.getBoundingClientRect();
    const box = { x: (p.left - P.left) * k, y: (p.top - P.top) * k, w: p.width * k, h: p.height * k };
    return insetOf(box, panel.offsetWidth, panel.offsetHeight, box.h / 2);
  };
  // is-x turns the bars into a cross at once; is-open (dark type on the cream panel) holds until the panel has
  // shrunk back into the pill, then the pill's own fill fades in as the panel fades out, so nothing pops.
  function set(v) {
    if (v === open) return; open = v;
    pill.setAttribute("aria-expanded", v); pill.classList.toggle("is-x", v);
    gsap.killTweensOf([panel, ...links]);
    if (v) {
      pill.classList.add("is-open");
      word.textContent = "Close";
      panel.style.visibility = "visible";
      gsap.set(panel, { opacity: 1 });
      gsap.fromTo(panel, { clipPath: closedClip() }, { clipPath: "inset(0px 0px 0px 0px round 12px)", duration: reduced ? 0 : 0.75, ease: "snap" });
      gsap.fromTo(links, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: "out", stagger: 0.045, delay: 0.12 });
    } else {
      word.textContent = "Menu";
      gsap.to(links, { opacity: 0, duration: 0.14, ease: "out" });
      gsap.to(panel, { clipPath: closedClip(), duration: reduced ? 0 : 0.5, ease: "snap", delay: 0.04 });
      gsap.to(panel, { opacity: 0, duration: reduced ? 0 : 0.2, ease: "out", delay: reduced ? 0 : 0.42,
        onStart: () => { if (!open) pill.classList.remove("is-open"); },
        onComplete: () => { if (!open) panel.style.visibility = "hidden"; } });
    }
  }
  pill.addEventListener("click", () => set(!open));
  touch(root, () => { touched = true; att.clear(); });
  const loop = () => { if (touched) return; set(true); att.after(2300, () => { set(false); att.after(2400, loop); }); };
  return { start() { if (!touched) att.after(800, loop); }, stop() { att.clear(); } };
};

/* ---------------- Tab bar: Floating pill ★ that shrinks on scroll ★ ---------------- */
DEMOS.tabs = (root, { atlas }) => {
  const gsap = kit();
  const icons = [
    '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    '<path d="M12 5v14M5 12h14"/>',
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  ];
  const names = ["Home", "Search", "New", "You"];
  const rows = atlas.elements.map((e, i) => X(`<div class="@tabs-row"><i></i><span><b>${e.title.split(/,| and | \(/)[0]}</b><em>${e.ways.length} ways${e.ways.some((w) => w.star) ? " · ★ " + e.ways.filter((w) => w.star).length : ""}</em></span><small>${String(i + 1).padStart(2, "0")}</small></div>`)).join("");
  root.innerHTML = X(`<div class="@tabs-screen" data-rb-nodrag><div class="@tabs-feed"><p class="@tabs-h">Library</p>${rows}</div><i class="@tabs-band" aria-hidden="true"></i>
    <div class="@tabs-bar"><span class="@tabs-ind"></span>${icons.map((p, i) => `<button type="button" class="@tabs-btn" aria-label="${names[i]}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></button>`).join("")}</div></div>`);
  const q = (s) => root.querySelector(C(s));
  const screen = q("@tabs-screen"), feed = q("@tabs-feed"), bar = q("@tabs-bar"), ind = q("@tabs-ind"), btns = [...root.querySelectorAll(C("@tabs-btn"))];
  let active = 0, mini = false, s = 0, touched = false;
  const att = ctl();
  const rowEls = [...feed.querySelectorAll(C("@tabs-row"))];
  // Fit a whole number of rows above the pill's band: pick the count that needs the least stretch or squeeze, spread
  // the leftover into row padding and gaps, and put the scrim's solid edge (--cut) right after the last whole row.
  let cut = 0;
  function fit() {
    screen.style.removeProperty("--pad"); screen.style.removeProperty("--gap");
    const H = screen.offsetHeight, top = rowEls[0].offsetTop, rh = rowEls[0].offsetHeight;
    if (!H || !rh) return;
    const zone = bar.offsetTop - 10 - top; // room for rows between the heading and the pill
    const per = (zone + 6) / (rh + 6);
    let n = Math.max(1, Math.floor(per));
    if (per - n > 0.6 && (zone - (n + 1) * 4) / (n + 1) >= rh - 12) n += 1; // squeeze one more in rather than stretch a lot
    n = Math.min(n, rowEls.length);
    const gap = clamp(6 + (zone - n * (rh + 6)) / (2 * n), 4, 14);
    const pad = clamp(8 + (zone - n * (rh + gap)) / (2 * n), 2, 18);
    screen.style.setProperty("--gap", gap.toFixed(2) + "px"); screen.style.setProperty("--pad", pad.toFixed(2) + "px");
    const last = rowEls[n - 1];
    cut = last.offsetTop + last.offsetHeight + gap;
    screen.style.setProperty("--cut", cut.toFixed(1) + "px");
  }
  const ro = new ResizeObserver(() => fit()); ro.observe(screen);
  document.fonts?.ready.then(fit); // row heights settle once the faces are in
  const maxS = () => { const l = rowEls[rowEls.length - 1]; return Math.max(0, l.offsetTop + l.offsetHeight + 6 - (cut || screen.offsetHeight - 84)); };
  function place(animate = true) {
    const b = btns[active];
    if (!mini && !animate) gsap.set(bar, { clipPath: `inset(0px 0px 0px 0px round ${bar.offsetHeight / 2}px)` });
    gsap.to(ind, { x: b.offsetLeft, width: b.offsetWidth, duration: animate ? 0.5 : 0, ease: "snap" });
    btns.forEach((x, i) => x.classList.toggle("is-on", i === active));
  }
  function setMini(v) {
    if (v === mini) return; mini = v;
    const b = btns[active], W = bar.offsetWidth, H = bar.offsetHeight;
    const shift = W / 2 - (b.offsetLeft + b.offsetWidth / 2);
    gsap.to(bar, { clipPath: v ? insetOf({ x: b.offsetLeft - 4, y: 0, w: b.offsetWidth + 8, h: H }, W, H, H / 2) : `inset(0px 0px 0px 0px round ${H / 2}px)`, x: v ? shift : 0, duration: reduced ? 0 : v ? 0.5 : 0.6, ease: v ? "out" : "snap" });
    btns.forEach((x, i) => i !== active && gsap.to(x, { opacity: v ? 0 : 1, duration: 0.25 }));
  }
  function scrollTo(v, dur = 0.6) {
    const ns = clamp(v, 0, maxS());
    if (ns !== s) setMini(ns > s && ns > 30);
    s = ns;
    gsap.to(feed, { y: -s, duration: reduced ? 0 : dur, ease: "out", overwrite: true });
  }
  btns.forEach((b, i) => b.addEventListener("click", () => { active = i; place(); if (mini) { mini = true; setMini(false); } }));
  // drag the screen like a phone; flick direction decides the bar
  let drag = null;
  screen.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; drag = { y: e.clientY, s }; screen.setPointerCapture(e.pointerId); });
  screen.addEventListener("pointermove", (e) => { if (!drag) return; const ns = clamp(drag.s - (e.clientY - drag.y), 0, maxS()); if (Math.abs(ns - s) > 2) setMini(ns > s && ns > 30); s = ns; gsap.set(feed, { y: -s }); });
  const up = () => { drag = null; }; screen.addEventListener("pointerup", up); screen.addEventListener("pointercancel", up);
  touch(root, () => { touched = true; att.clear(); });
  const loop = () => { if (touched) return; scrollTo(s + 170, 1.3); att.after(1700, () => { scrollTo(s + 120, 1); att.after(1500, () => { scrollTo(s - 140, 1); att.after(1500, () => { scrollTo(0, 1.2); att.after(1800, loop); }); }); }); };
  requestAnimationFrame(() => { fit(); place(false); });
  return { start() { fit(); place(false); if (!touched) att.after(700, loop); }, stop() { att.clear(); } };
};

/* ---------------- Buttons: Hold to confirm ★ → Spinner, then check ★ (lime) ---------------- */
DEMOS.hold = (root, { big }) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@hold">
    <button type="button" class="@hold-btn" data-rb-nodrag aria-label="Hold to ship">
      <span class="@hold-label">Hold to ship</span>
      <span class="@hold-fill" aria-hidden="true"><span class="@hold-label">Hold to ship</span></span>
      <svg class="@hold-spin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>
      <svg class="@hold-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg>
    </button>
    <p class="@hold-hint" aria-live="polite">Let go early to cancel</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const btn = q("@hold-btn"), fill = q("@hold-fill"), labels = [...root.querySelectorAll(C("@hold-label"))], label = labels, spin = q("@hold-spin"), tick = q("@hold-tick"), hint = q("@hold-hint");
  const setLabel = (t) => labels.forEach((l) => (l.textContent = t));
  const P = { p: 0 }, paintP = () => fill.style.setProperty("--p", P.p.toFixed(4));
  const tickPath = tick.querySelector("path"), L = 24;
  gsap.set(tickPath, { strokeDasharray: L, strokeDashoffset: L });
  let state = "idle", fillTw = null, touched = false;
  const att = ctl();
  const HOLD = 1.1;
  function press() {
    if (state !== "idle") return;
    state = "hold"; hint.textContent = "Keep holding…";
    gsap.to(btn, { scale: 0.97, duration: 0.12, ease: "out" });
    fill.classList.remove("is-out");
    fillTw = gsap.to(P, { p: 1, duration: HOLD * (1 - P.p), ease: "power1.in", onUpdate: paintP, onComplete: confirm });
  }
  function letGo(cancelText = "Cancelled. Nothing shipped.") {
    if (state !== "hold") return;
    state = "idle"; fillTw?.kill();
    gsap.to(P, { p: 0, duration: 0.3, ease: "out", onUpdate: paintP });
    gsap.to(btn, { scale: 1, duration: 0.3, ease: "snap" });
    hint.textContent = cancelText;
  }
  function confirm() {
    state = "busy"; hint.textContent = "Shipping…";
    btn.classList.add("is-done");
    const tl = gsap.timeline({ onComplete: () => { state = "idle"; btn.classList.remove("is-done"); hint.textContent = "Let go early to cancel"; } });
    tl.to(btn, { scale: 1, duration: 0.35, ease: "snap" }, 0)
      .to(label, { yPercent: -120, opacity: 0, duration: 0.2, ease: "out" }, 0)
      .fromTo(spin, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: "out" }, 0.08)
      .to(spin, { rotation: 540, duration: 0.95, ease: "inOut" }, 0.08)
      .to(spin, { opacity: 0, scale: 0.6, duration: 0.15 }, 1.0)
      .to(tickPath, { strokeDashoffset: 0, duration: 0.35, ease: "out" }, 1.08)
      .add(() => { setLabel("Shipped"); hint.textContent = "Shipped. Drawn tick, then the label returns."; }, 1.1)
      .to(tick, { opacity: 0, duration: 0.2 }, 2.3)
      .fromTo(label, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: "out" }, 2.35)
      .add(() => fill.classList.add("is-out"), 3.1)
      .to(P, { p: 0, duration: 0.5, ease: "inOut", onUpdate: paintP }, 3.1)
      .add(() => { setLabel("Hold to ship"); fill.classList.remove("is-out"); }, 3.65)
      .set([tick], { opacity: 1 }, 3.6).set(tickPath, { strokeDashoffset: L }, 3.6).set(spin, { rotation: 0 }, 3.6);
    tl.timeScale(reduced ? 6 : 1);
  }
  btn.addEventListener("pointerdown", (e) => { if (e.button === 0) { touched = true; att.clear(); press(); } });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) btn.addEventListener(ev, () => letGo());
  btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); touched = true; press(); } });
  btn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") letGo(); });
  btn.addEventListener("click", (e) => e.preventDefault());
  // attract: a ghost hold that lets go too early, once, to teach the rule
  const ghost = () => { if (touched || state !== "idle") return; press(); att.after(520, () => { letGo("Let go early: it cancels. Now hold it."); }); };
  return { start() { if (state === "hold" && !btn.matches(":active")) letGo("Let go early: it cancels. Now hold it."); if (!touched) att.after(big ? 900 : 1300, ghost); }, stop() { att.clear(); } };
};

/* ---------------- Buttons (extra): Slide to confirm ★ ---------------- */
DEMOS.slide = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@slide"><div class="@slide-track" data-rb-nodrag><span class="@slide-fill"></span><span class="@slide-text">Slide to delete 3 drafts</span><button type="button" class="@slide-thumb" aria-label="Slide to confirm"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></div><p class="@slide-hint" aria-live="polite">Drag it to the end</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const track = q("@slide-track"), thumb = q("@slide-thumb"), fill = q("@slide-fill"), text = q("@slide-text"), hint = q("@slide-hint");
  let x = 0, drag = null, done = false;
  const max = () => track.offsetWidth - thumb.offsetWidth - 8;
  const paint = () => { gsap.set(thumb, { x }); gsap.set(fill, { scaleX: (x + thumb.offsetWidth) / track.offsetWidth }); gsap.set(text, { opacity: 1 - x / max() * 1.2 }); };
  const toX = (v, d = 0.5, ease = "snap") => gsap.to({ v: x }, { v, duration: reduced ? 0 : d, ease, onUpdate() { x = this.targets()[0].v; paint(); } });
  thumb.addEventListener("pointerdown", (e) => { if (done) return; drag = { x0: e.clientX, s: x, sc: track.getBoundingClientRect().width / track.offsetWidth }; thumb.setPointerCapture(e.pointerId); gsap.to(thumb, { scale: 0.97, duration: 0.12 }); });
  thumb.addEventListener("pointermove", (e) => { if (!drag) return; x = clamp(drag.s + (e.clientX - drag.x0) / drag.sc, 0, max()); paint(); });
  const up = () => {
    if (!drag) return; drag = null; gsap.to(thumb, { scale: 1, duration: 0.2 });
    if (x > max() * 0.92) { done = true; toX(max(), 0.2, "out"); track.classList.add("is-done"); hint.textContent = "Deleted. Undo for 5 s."; setTimeout(() => { done = false; track.classList.remove("is-done"); toX(0, 0.6, "inOut"); hint.textContent = "Drag it to the end"; }, 2200); }
    else { toX(0); hint.textContent = "Not far enough. It springs back."; }
  };
  thumb.addEventListener("pointerup", up); thumb.addEventListener("pointercancel", up);
  thumb.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); x = max(); drag = {}; up(); } });
  return { start() {}, stop() {} };
};

/* ---------------- Toggles: Sliding pill + Rolling value ---------------- */
DEMOS.toggle = (root, { atlas }) => {
  const gsap = kit();
  const opts = [
    { k: "Ways", v: atlas.stats.ways, cap: `ways to build ${atlas.stats.elements} elements` },
    { k: "Styles", v: atlas.stats.styles, cap: "named styles, each with a palette and a font" },
    { k: "Shaders", v: atlas.stats.shaders, cap: "shader recipes, each one runs live on this page" },
  ];
  root.innerHTML = X(`<div class="@tog"><div class="@tog-seg" role="radiogroup" aria-label="Show" data-rb-nodrag><span class="@tog-pill"></span>${opts.map((o, i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="@tog-opt">${o.k}</button>`).join("")}</div>
    <div class="@tog-num"></div><p class="@tog-cap" aria-live="polite"></p></div>`);
  const q = (s) => root.querySelector(C(s));
  const pill = q("@tog-pill"), btns = [...root.querySelectorAll(C("@tog-opt"))], cap = q("@tog-cap");
  const odo = odometer(q("@tog-num"), 3, gsap);
  let cur = 0, touched = false;
  const att = ctl();
  function pick(i, animate = true) {
    const b = btns[i], dir = Math.sign(i - cur);
    cur = i;
    btns.forEach((x, k) => { x.setAttribute("aria-checked", k === i); x.classList.toggle("is-on", k === i); });
    const d = animate && !reduced ? 0.55 : 0;
    gsap.to(pill, { x: b.offsetLeft, width: b.offsetWidth, duration: d, ease: "snap" });
    if (d) gsap.fromTo(pill, { scaleY: 1 }, { keyframes: { scaleY: [1, 0.86, 1] }, duration: d, ease: "none", transformOrigin: dir > 0 ? "100% 50%" : "0% 50%" });
    odo.set(opts[i].v, animate);
    cap.textContent = opts[i].cap;
  }
  btns.forEach((b, i) => b.addEventListener("click", () => pick(i)));
  touch(root, () => { touched = true; att.clear(); });
  requestAnimationFrame(() => pick(0, false));
  return { start() { pick(cur, false); if (!touched) att.every(2000, () => !touched && pick((cur + 1) % opts.length)); }, stop() { att.clear(); } };
};

/* ---------------- Forms: Shake on a wrong code ★ ---------------- */
DEMOS.otp = (root, { atlas }) => {
  const gsap = kit();
  const code = `${atlas.stats.elements}${atlas.stats.styles}`.slice(0, 4).padEnd(4, "0");
  root.innerHTML = X(`<div class="@otp"><p class="@otp-q">Enter the code</p>
    <div class="@otp-row" data-rb-nodrag>${[0, 1, 2, 3].map((i) => `<input class="@otp-box" inputmode="numeric" autocomplete="one-time-code" aria-label="Digit ${i + 1}">`).join("")}</div>
    <p class="@otp-msg" aria-live="polite">Hint: elements, then styles. ${code}.</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const row = q("@otp-row"), boxes = [...root.querySelectorAll(C("@otp-box"))], msg = q("@otp-msg");
  const hintText = msg.textContent;
  let touched = false, busy = false;
  const att = ctl();
  const val = () => boxes.map((b) => b.value).join("");
  function check() {
    if (val().length < 4) return;
    if (val() === code) {
      busy = true; msg.textContent = "Verified.";
      gsap.fromTo(boxes, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: "snap", stagger: 0.06, onStart() {} });
      boxes.forEach((b, i) => setTimeout(() => b.classList.add("is-ok"), i * 60));
      setTimeout(() => { boxes.forEach((b) => { b.value = ""; b.classList.remove("is-ok"); }); msg.textContent = hintText; busy = false; }, 2200);
    } else {
      row.classList.add("is-bad");
      gsap.fromTo(row, { x: 0 }, { keyframes: { x: [0, -11, 10, -7, 6, -3, 0] }, duration: reduced ? 0 : 0.42, ease: "none" });
      msg.textContent = "Wrong code. It stays, so fix one digit.";
      setTimeout(() => row.classList.remove("is-bad"), 900);
    }
  }
  boxes.forEach((b, i) => {
    b.addEventListener("input", () => {
      b.value = b.value.replace(/\D/g, "").slice(-1);
      if (b.value && i < 3) boxes[i + 1].focus({ preventScroll: true });
      check();
    });
    b.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !b.value && i > 0) { boxes[i - 1].focus({ preventScroll: true }); boxes[i - 1].value = ""; }
      if (e.key === "ArrowLeft" && i > 0) boxes[i - 1].focus({ preventScroll: true });
      if (e.key === "ArrowRight" && i < 3) boxes[i + 1].focus({ preventScroll: true });
    });
    b.addEventListener("paste", (e) => {
      const t = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 4);
      if (!t) return; e.preventDefault();
      boxes.forEach((x, k) => (x.value = t[k] ?? ""));
      boxes[Math.min(3, t.length)].focus({ preventScroll: true }); check();
    });
  });
  // the first touch takes the demo's own digits away, so the visitor starts with four empty boxes
  touch(root, () => { if (!touched && !busy) { boxes.forEach((b) => (b.value = "")); msg.textContent = hintText; } touched = true; att.clear(); });
  const ghost = () => {
    if (touched || busy) return;
    "1234".split("").forEach((d, k) => att.after(k * 150, () => { if (!touched) { boxes[k].value = d; if (k === 3) check(); } }));
    att.after(2300, () => { if (!touched) { boxes.forEach((b) => (b.value = "")); msg.textContent = hintText; } });
  };
  return { start() { if (!touched) att.after(1000, ghost); }, stop() { att.clear(); } };
};

/* ---------------- Hero: Minimal hero reveal ★ ---------------- */
DEMOS.hero = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@hero"><div class="@hero-bar" aria-hidden="true"><span>tasteatlas.dev</span></div>
    <div class="@hero-view" aria-hidden="true">
      <div class="@hero-main"><p class="@hero-k">a site that moves like its name</p><h4><span class="@hero-line"><span>Make it</span></span><span class="@hero-line"><span>kinetic.</span></span></h4></div>
      <b class="@hero-mark">TA</b><div class="@hero-logo">TA</div><div class="@hero-swipe"></div>
    </div><button type="button" class="@hero-replay" data-rb-nodrag>Replay</button></div>`);
  const q = (s) => root.querySelector(C(s));
  const logo = q("@hero-logo"), mark = q("@hero-mark"), swipe = q("@hero-swipe"), lines = [...root.querySelectorAll(C("@hero-line > span"))], k = q("@hero-k");
  // At rest the card shows the finished first screen (mark, kicker, headline). The reveal is the preloader mark
  // popping, a wipe that hands over to the page, and the headline rising line by line. It plays on hover or Replay.
  const tl = gsap.timeline({ paused: true });
  tl.set(lines, { yPercent: 115 }).set([k, mark], { opacity: 0 }).set(logo, { opacity: 1, scale: 0.86 }).set(swipe, { clipPath: "inset(0% 100% 0% 0%)" })
    .to(logo, { scale: 1.08, duration: 0.28, ease: "out" }).to(logo, { scale: 1, duration: 0.3, ease: "snap" })
    .to(swipe, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "inOut" }, "+=0.15")
    .set(logo, { opacity: 0 }).set(mark, { opacity: 1 })
    .to(swipe, { clipPath: "inset(0% 0% 0% 100%)", duration: 0.45, ease: "inOut" })
    .to(lines, { yPercent: 0, duration: 0.8, ease: "out", stagger: 0.09 }, "-=0.25")
    .to(k, { opacity: 1, duration: 0.5, ease: "out" }, "-=0.5");
  tl.progress(1);
  const replay = () => { if (reduced) return; tl.restart(); };
  q("@hero-replay").addEventListener("click", replay);
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !tl.isActive()) replay(); });
  return { start() {}, stop() {} };
};

/* ---------------- Steps: Numbered rows that expand ★ ---------------- */
DEMOS.steps = (root) => {
  const gsap = kit();
  const steps = [
    ["Name it", "Say the style. The agent stops guessing."],
    ["Open the element", "Every way it can be built, the starred ones on top."],
    ["Three options", "Adopt, adapt, invent. Each says where it came from."],
    ["You pick", "Plain build first. Effects only after it works."],
  ];
  root.innerHTML = X(`<div class="@steps" data-rb-nodrag>${steps.map(([t, d], i) => `<button type="button" class="@steps-row"><span class="@steps-n">0${i + 1}</span><span class="@steps-t">${t}</span><span class="@steps-more"><span>${d}</span></span></button>`).join("")}</div>`);
  const rows = [...root.querySelectorAll(C("@steps-row"))];
  let cur = 0, touched = false;
  const att = ctl();
  const set = (i) => { cur = i; rows.forEach((r, k) => { r.classList.toggle("is-on", k === i); r.setAttribute("aria-expanded", k === i); }); };
  rows.forEach((r, i) => { r.addEventListener("pointerenter", () => set(i)); r.addEventListener("focus", () => set(i)); r.addEventListener("click", () => set(i)); });
  touch(root, () => { touched = true; att.clear(); });
  set(0);
  return { start() { if (!touched) att.every(1700, () => set((cur + 1) % rows.length)); }, stop() { att.clear(); } };
};

/* ---------------- Lists: hover row turns, preview follows the cursor ---------------- */
DEMOS.list = (root, { atlas }) => {
  const gsap = kit();
  const pick = [];
  for (const s of atlas.styles) {
    const hex = [...new Set((s.marks || []).join(" ").match(/#[0-9a-fA-F]{6}/g) || [])];
    if (hex.length >= 3 && !pick.some((p) => p.family === s.family)) pick.push({ ...s, hex: hex.slice(0, 4) });
    if (pick.length === 5) break;
  }
  root.innerHTML = X(`<div class="@list" data-rb-nodrag>${pick.map((s, i) => `<div class="@list-row" tabindex="-1"><i class="@list-hl" aria-hidden="true"></i><span class="@list-n">0${i + 1}</span><span class="@list-name">${s.name}</span><span class="@list-fam">${s.family.replace(/-/g, " ")}</span><span class="@list-arrow">→</span></div>`).join("")}
    <div class="@list-prev" aria-hidden="true"><div class="@list-sw"></div><b></b></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const list = q("@list"), rows = [...root.querySelectorAll(C("@list-row"))], prev = q("@list-prev"), sw = q("@list-sw"), pname = prev.querySelector("b");
  const qx = gsap.quickTo(prev, "x", { duration: 0.5, ease: "out" }), qy = gsap.quickTo(prev, "y", { duration: 0.5, ease: "out" });
  let cur = -1, touched = false, shown = false;
  const att = ctl();
  function show(i) {
    if (i === cur) return; cur = i;
    rows.forEach((r, k) => r.classList.toggle("is-on", k === i));
    if (i < 0) { shown = false; gsap.to(prev, { opacity: 0, scale: 0.9, duration: 0.2, ease: "out" }); return; }
    const s = pick[i];
    sw.innerHTML = s.hex.map((h) => `<i style="background:${h}"></i>`).join("");
    pname.textContent = s.name;
    gsap.fromTo(sw.children, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: "out", stagger: 0.04 });
    if (!shown) { shown = true; gsap.to(prev, { opacity: 1, scale: 1, duration: 0.35, ease: "out" }); }
  }
  list.addEventListener("pointermove", (e) => {
    const p = local(e, list);
    qx(clamp(p.x + 18, 0, p.w - prev.offsetWidth)); qy(clamp(p.y - prev.offsetHeight / 2, 0, p.h - prev.offsetHeight));
    const row = e.target.closest(C("@list-row"));
    show(row ? rows.indexOf(row) : -1);
  });
  list.addEventListener("pointerleave", () => show(-1));
  // the first touch takes the demo's own digits away, so the visitor starts with four empty boxes
  touch(root, () => { if (!touched && !busy) { boxes.forEach((b) => (b.value = "")); msg.textContent = hintText; } touched = true; att.clear(); });
  const ghost = () => {
    if (touched) return;
    const i = (cur + 1) % rows.length, r = rows[i];
    show(i); qx(list.offsetWidth * (0.45 + 0.15 * Math.sin(i * 1.7))); qy(clamp(r.offsetTop + r.offsetHeight / 2 - prev.offsetHeight / 2, 0, list.offsetHeight - prev.offsetHeight));
  };
  gsap.set(prev, { opacity: 0, scale: 0.9 });
  return { start() { if (!touched) { att.after(500, ghost); att.every(1500, ghost); } }, stop() { att.clear(); } };
};

/* ---------------- Cards: a deck you throw ---------------- */
DEMOS.deck = (root, { atlas }) => {
  const gsap = kit();
  const cards = atlas.elements.slice(0, 6);
  root.innerHTML = X(`<div class="@deck" data-rb-nodrag>${cards.map((e, i) => `<div class="@deck-card ${i % 2 ? "is-dark" : ""}"><span>${String(i + 1).padStart(2, "0")} / ${atlas.stats.elements}</span><b>${e.title.split(" ")[0].replace(",", "")}</b><em>${e.ways.length} ways</em></div>`).join("")}<p class="@deck-hint">Drag the top card away</p></div>`);
  const deck = root.querySelector(C("@deck")), els = [...root.querySelectorAll(C("@deck-card"))];
  let order = els.slice(), drag = null, touched = false, busy = false;
  const att = ctl();
  const slot = (k) => ({ x: 0, y: k * 7, scale: 1 - k * 0.045, rotation: (k % 2 ? 1 : -1) * k * 1.6, zIndex: 20 - k, opacity: k > 3 ? 0 : 1 });
  const lay = (animate = true) => order.forEach((c, k) => gsap.to(c, { ...slot(k), duration: animate ? 0.55 : 0, ease: "out" }));
  function toss(dir = 1, vy = 0) {
    if (busy) return; busy = true;
    const top = order[0], W = deck.offsetWidth;
    gsap.to(top, { x: dir * W * 1.1, y: `+=${vy * 0.12}`, rotation: dir * 26, duration: reduced ? 0 : 0.42, ease: "out", onComplete() {
      order.push(order.shift());
      gsap.set(top, { zIndex: 0 });
      lay(); busy = false;
    } });
    order.slice(1).forEach((c, k) => gsap.to(c, { ...slot(k), duration: 0.5, ease: "out", delay: 0.05 }));
  }
  deck.addEventListener("pointerdown", (e) => {
    const top = order[0];
    if (busy || !top.contains(e.target)) return;
    touched = true; att.clear();
    drag = { x0: e.clientX, y0: e.clientY, s: deck.getBoundingClientRect().width / deck.offsetWidth, hist: [[e.timeStamp, 0]], moved: false };
    deck.setPointerCapture(e.pointerId);
  });
  deck.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.x0) / drag.s, dy = (e.clientY - drag.y0) / drag.s;
    if (Math.abs(dx) > 4) drag.moved = true;
    drag.hist.push([e.timeStamp, dx]); if (drag.hist.length > 6) drag.hist.shift();
    gsap.set(order[0], { x: dx, y: dy * 0.4, rotation: dx * 0.07 });
    drag.dx = dx; drag.dy = dy;
  });
  const up = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return toss(1);
    const a = d.hist[0], b = d.hist[d.hist.length - 1], v = (b[1] - a[1]) / Math.max(1, b[0] - a[0]) * 1000;
    if (Math.abs(d.dx) > deck.offsetWidth * 0.28 || Math.abs(v) > 650) toss(Math.sign(d.dx || v), d.dy || 0);
    else gsap.to(order[0], { ...slot(0), duration: 0.6, ease: "snap" });
  };
  deck.addEventListener("pointerup", up); deck.addEventListener("pointercancel", up);
  touch(root, () => { touched = true; att.clear(); });
  lay(false);
  return { start() { if (!touched) att.every(2400, () => !touched && toss(Math.random() > 0.5 ? 1 : -1)); }, stop() { att.clear(); } };
};

/* ---------------- Sheets: Bottom sheet with detents + Sheet push ---------------- */
DEMOS.sheet = (root) => {
  const gsap = kit();
  const D = [0.24, 0.56, 0.93];
  root.innerHTML = X(`<div class="@sh"><div class="@sh-page" aria-hidden="true"><p>Tonight</p><b>Three ways<br>to land.</b><div><i></i><i></i><i></i></div></div><div class="@sh-dim"></div>
    <div class="@sh-sheet" data-rb-nodrag><span class="@sh-grab" role="slider" tabindex="0" aria-label="Sheet height" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1"></span><b class="@sh-t">Detents</b><p>Drag between three heights. How fast you let go decides where it lands.</p><div class="@sh-dots">${D.map(() => "<i></i>").join("")}</div></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const sh = q("@sh"), sheet = q("@sh-sheet"), page = q("@sh-page"), dim = q("@sh-dim"), grab = q("@sh-grab"), dots = [...root.querySelectorAll(C("@sh-dots i"))];
  let H = 0, y = 0, cur = 0, drag = null, touched = false, tw = null;
  const att = ctl();
  const yOf = (f) => H * (1 - f);
  function paint() {
    gsap.set(sheet, { y });
    const f = 1 - y / H, p = clamp((f - D[1]) / (D[2] - D[1]), 0, 1);
    gsap.set(page, { scale: 1 - 0.07 * p, borderRadius: 4 + 14 * p, y: -6 * p });
    gsap.set(dim, { opacity: 0.55 * p });
  }
  function go(i, v = 0) {
    cur = i; grab.setAttribute("aria-valuenow", i + 1);
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
    const o = { y };
    tw?.kill();
    tw = gsap.to(o, { y: yOf(D[i]), duration: reduced ? 0 : 0.55, ease: Math.abs(v) > 900 ? "snap" : "out", overwrite: true, onUpdate() { y = o.y; paint(); } });
  }
  sheet.addEventListener("pointerdown", (e) => {
    touched = true; att.clear(); tw?.kill();
    drag = { y0: e.clientY, s: y, sc: sh.getBoundingClientRect().height / sh.offsetHeight, hist: [[e.timeStamp, y]] };
    sheet.setPointerCapture(e.pointerId);
  });
  sheet.addEventListener("pointermove", (e) => {
    if (!drag) return;
    let ny = drag.s + (e.clientY - drag.y0) / drag.sc;
    const lo = yOf(D[2]), hi = yOf(D[0]);
    if (ny < lo) ny = lo - (lo - ny) * 0.3; if (ny > hi) ny = hi + (ny - hi) * 0.3;
    y = ny; paint();
    drag.hist.push([e.timeStamp, y]); if (drag.hist.length > 6) drag.hist.shift();
  });
  const up = () => {
    if (!drag) return;
    const h = drag.hist, a = h[0], b = h[h.length - 1], v = (b[1] - a[1]) / Math.max(1, b[0] - a[0]) * 1000; drag = null;
    const proj = y + v * 0.2;
    let best = 0; D.forEach((f, k) => { if (Math.abs(yOf(f) - proj) < Math.abs(yOf(D[best]) - proj)) best = k; });
    go(best, v);
  };
  sheet.addEventListener("pointerup", up); sheet.addEventListener("pointercancel", up);
  grab.addEventListener("keydown", (e) => { if (e.key === "ArrowUp") { e.preventDefault(); go(Math.min(2, cur + 1)); } if (e.key === "ArrowDown") { e.preventDefault(); go(Math.max(0, cur - 1)); } });
  touch(root, () => { touched = true; att.clear(); });
  const seq = [1, 2, 1, 0];
  let si = 0;
  const init = () => { H = sh.offsetHeight; y = yOf(D[cur]); paint(); dots.forEach((d, k) => d.classList.toggle("is-on", k === cur)); };
  requestAnimationFrame(init);
  return { start() { if (sh.offsetHeight !== H) init(); if (!touched) att.every(1600, () => !touched && go(seq[si++ % seq.length])); }, stop() { att.clear(); } };
};

/* ---------------- Footer: Huge logo, half blurred by the footer ★ + Frosted glass ★ ---------------- */
DEMOS.footer = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@ft"><div class="@ft-cta"><span>Next step</span><b>Let's build it.</b></div>
    <div class="@ft-word" aria-hidden="true">TASTE</div>
    <div class="@ft-glass"><div class="@ft-cols"><span><i>Index</i>Elements<br>Styles<br>Shaders</span><span><i>Atlas</i>GitHub<br>Install<br>MIT</span><span><i>Made</i>by people<br>who pick</span></div></div>
    <p class="@ft-hint">${hint("Move over it", "Drag over it")}</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const ft = q("@ft"), glass = q("@ft-glass"), cta = q("@ft-cta"), word = q("@ft-word");
  const st = { p: 0, t: 0 }; let hover = false;
  const run = ctl();
  const paint = (p) => {
    gsap.set(glass, { yPercent: lerp(100, 0, p) });
    gsap.set(cta, { scale: lerp(1, 0.8, p), opacity: lerp(1, 0.35, p), y: lerp(0, -10, p) });
    gsap.set(word, { yPercent: lerp(18, 0, p) });
  };
  ft.addEventListener("pointermove", (e) => { hover = true; const l = local(e, ft); st.t = clamp((l.y / l.h - 0.15) / 0.7, 0, 1); });
  ft.addEventListener("pointerleave", () => (hover = false));
  paint(0.75);
  return {
    start() {
      if (reduced) return paint(0.75);
      let t0 = performance.now();
      run.frame((now) => {
        if (!hover) st.t = 0.5 - 0.5 * Math.cos((now - t0) / 1000 * 1.5);
        st.p += (st.t - st.p) * 0.08; paint(st.p);
      });
    },
    stop() { run.clear(); },
  };
};

/* ---------------- Backgrounds: the ★ list, live on the page canvas, copied into the card ---------------- */
// The shader draws on the page canvas under the card; each frame its pixels are copied onto a canvas inside the card,
// so the card is opaque, the barrel's canvas copy of it is exact, and a frozen card keeps its last frame.
DEMOS.bg = (root) => {
  const gsap = kit();
  const list = [
    ["fluted-glass", "Fluted glass"], ["ordered-dither", "Dithered images"], ["topographic", "Contour lines"], ["halftone", "Square-dot grids"],
    ["iridescent-film", "Iridescent shapes"], ["smoke", "Cloud sky"], ["caustics", "Water caustics"], ["risograph", "Stippled print"],
  ];
  root.innerHTML = X(`<div class="@bg"><div class="@bg-hole"></div><canvas class="@bg-cv" aria-hidden="true"></canvas>
    <div class="@bg-label"><span class="@bg-name">${list[0][1]}</span><span class="@bg-n">01 / 0${list.length}</span></div>
    <div class="@bg-ticks" aria-hidden="true">${list.map(() => "<i></i>").join("")}</div><p class="@bg-hint">${hint("Move across", "Drag across")}</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const bg = q("@bg"), hole = q("@bg-hole"), cv = q("@bg-cv"), g = cv.getContext("2d"), name = q("@bg-name"), num = q("@bg-n"), ticks = [...root.querySelectorAll(C("@bg-ticks i"))];
  let t = null, cur = 0, live = false, hover = false, rect = null, t0 = 0;
  const att = ctl();
  // Before anything runs: a soft mesh in the card's own colours, painted once.
  function cover() {
    const W = hole.offsetWidth, H = hole.offsetHeight, k = Math.min(2, devicePixelRatio || 1);
    if (!W || !H || (cv.width === Math.round(W * k) && cv.height === Math.round(H * k))) return;
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const cs = getComputedStyle(root), v = (n) => cs.getPropertyValue(n).trim();
    g.fillStyle = v("--k"); g.fillRect(0, 0, cv.width, cv.height);
    for (const [x, y, r, c] of [[0.18, 0.2, 0.9, v("--pop")], [0.95, 0.35, 0.8, "#8b5cff"], [0.45, 1.05, 0.9, "#3a2bd0"], [0.7, 0.75, 0.45, v("--pop")]]) {
      const gr = g.createRadialGradient(x * cv.width, y * cv.height, 0, x * cv.width, y * cv.height, r * Math.max(cv.width, cv.height));
      gr.addColorStop(0, c); gr.addColorStop(1, c + "00");
      g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height);
    }
  }
  function set(i) {
    if (i === cur && t?.name === list[i][0]) return;
    cur = i; t?.set(list[i][0]); t0 = performance.now();
    name.textContent = list[i][1]; num.textContent = `0${i + 1} / 0${list.length}`;
    ticks.forEach((k, j) => k.classList.toggle("is-on", j === i));
  }
  // copy what the tile drew this frame; right after a start or a switch it blends in over a few frames
  function copy(d) {
    if (!d || !live || !rect || !rect.width) return;
    const k = cv.width / rect.width, sy = d.canvas.height - d.y - d.h;
    g.globalAlpha = Math.min(1, 0.06 + (performance.now() - t0) / 700);
    g.drawImage(d.canvas, d.x, sy, d.w, d.h, (d.x / d.dpr - rect.left) * k, (sy / d.dpr - rect.top) * k, (d.w / d.dpr) * k, (d.h / d.dpr) * k);
    g.globalAlpha = 1;
  }
  bg.addEventListener("pointermove", (e) => { hover = true; const l = local(e, bg); set(clamp(Math.floor((l.x / l.w) * list.length), 0, list.length - 1)); });
  bg.addEventListener("pointerleave", () => (hover = false));
  ticks[0].classList.add("is-on");
  requestAnimationFrame(cover);
  return {
    start() {
      if (live) return; live = true; cover();
      t0 = performance.now();
      if (!t) t = tile(hole, list[cur][0], { speed: 0.8, box: (r) => { rect = r; return null; }, after: copy });
      t.pause(false);
      att.every(2600, () => !hover && set((cur + 1) % list.length));
    },
    stop() { if (!live) return; live = false; att.clear(); t?.pause(true); },
    dispose() { t?.dispose(); t = null; },
  };
};

/* ---------------- Type in motion: the variable-axis pad ---------------- */
DEMOS.type = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@type" data-rb-nodrag><i class="@type-hx"></i><i class="@type-vx"></i><span class="@type-word">Taste</span><span class="@type-dot"></span>
    <span class="@type-read"><span>wdth <b class="@type-w">100</b></span><span>wght <b class="@type-g">500</b></span></span><span class="@type-ax">wdth →</span><span class="@type-ay">wght ↑</span></div>`);
  const q = (s) => root.querySelector(C(s));
  const pad = q("@type"), word = q("@type-word"), dot = q("@type-dot"), hx = q("@type-hx"), vx = q("@type-vx"), rw = q("@type-w"), rg = q("@type-g");
  const s = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }; let hover = false, t0 = 0, lw = -1, lg = -1;
  const run = ctl();
  pad.addEventListener("pointermove", (e) => { hover = true; const l = local(e, pad); s.tx = clamp(l.x / l.w, 0, 1); s.ty = clamp(l.y / l.h, 0, 1); });
  pad.addEventListener("pointerleave", () => { hover = false; });
  function paint() {
    const W = pad.offsetWidth, H = pad.offsetHeight;
    const wd = Math.round(50 + s.x * 100), wg = Math.round(900 - s.y * 800);
    if (wd !== lw || wg !== lg) { word.style.fontVariationSettings = `"wdth" ${wd}, "wght" ${wg}`; rw.textContent = wd; rg.textContent = wg; lw = wd; lg = wg; }
    gsap.set(dot, { x: s.x * W, y: s.y * H }); gsap.set(hx, { y: s.y * H }); gsap.set(vx, { x: s.x * W });
  }
  requestAnimationFrame(paint);
  return {
    start() {
      t0 = performance.now();
      run.frame((now) => {
        if (!hover && !reduced) { const t = (now - t0) / 1000; s.tx = 0.5 + 0.42 * Math.sin(t * 0.7); s.ty = 0.5 + 0.38 * Math.sin(t * 1.13 + 1); }
        s.x += (s.tx - s.x) * 0.12; s.y += (s.ty - s.y) * 0.12; paint();
      });
    },
    stop() { run.clear(); },
  };
};

/* ---------------- Scroll and pointer: mask reveal + a lime ring only on click ---------------- */
DEMOS.reveal = (root) => {
  const gsap = kit();
  const txt = "<b>The one<br>signature<br>moment.</b>";
  root.innerHTML = X(`<div class="@rv" data-rb-nodrag><div class="@rv-base" aria-hidden="true">${txt}</div><div class="@rv-top" aria-hidden="true">${txt}<span>it should explain something, not just move</span></div><p class="@rv-hint">${hint("Move, then click", "Drag, then tap")}</p></div>`);
  const rv = root.querySelector(C("@rv")), top = root.querySelector(C("@rv-top"));
  const s = { x: 0, y: 0, tx: 0, ty: 0, r: 44, vx: 0 }; let hover = false, t0 = 0;
  const run = ctl();
  rv.addEventListener("pointermove", (e) => { hover = true; const l = local(e, rv); s.tx = l.x; s.ty = l.y; });
  rv.addEventListener("pointerleave", () => (hover = false));
  rv.addEventListener("click", (e) => {
    const l = local(e, rv), ring = document.createElement("span");
    ring.className = "elements-rv-ring"; ring.style.left = l.x + "px"; ring.style.top = l.y + "px";
    rv.append(ring);
    gsap.fromTo(ring, { scale: 0.25, opacity: 1 }, { scale: 3.4, opacity: 0, duration: 0.8, ease: "out", onComplete: () => ring.remove() });
    gsap.fromTo(s, { r: s.r }, { r: s.r + 40, duration: 0.18, ease: "out", yoyo: true, repeat: 1 });
  });
  const paint = () => { top.style.setProperty("--x", s.x.toFixed(1) + "px"); top.style.setProperty("--y", s.y.toFixed(1) + "px"); top.style.setProperty("--r", s.r.toFixed(1) + "px"); };
  s.x = s.tx = root.offsetWidth * 0.5; s.y = s.ty = root.offsetHeight * 0.5; paint();
  return {
    start() {
      t0 = performance.now(); const W = rv.offsetWidth, H = rv.offsetHeight;
      run.frame((now, dt) => {
        if (!hover && !reduced) { const t = (now - t0) / 1000; s.tx = W * (0.5 + 0.34 * Math.sin(t * 0.9)); s.ty = H * (0.5 + 0.3 * Math.sin(t * 1.4)); }
        const px = s.x, py = s.y;
        s.x += (s.tx - s.x) * 0.14; s.y += (s.ty - s.y) * 0.14;
        const sp = Math.hypot(s.x - px, s.y - py) / Math.max(1, dt) * 16;
        s.vx += (sp - s.vx) * 0.1;
        if (!gsap.isTweening(s)) s.r = clamp(44 + s.vx * 2.2, 44, 96);
        paint();
      });
    },
    stop() { run.clear(); },
  };
};

/* ---------------- Cursor: a label cursor and a magnetic button ---------------- */
DEMOS.cursor = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@cur" data-rb-nodrag data-cursor="none">
    <div class="@cur-thumb" data-label="View"><i></i><i></i><i></i></div>
    <code class="@cur-code" data-label="Copy">git clone taste-atlas</code>
    <div class="@cur-strip" data-label="Drag">${"<i></i>".repeat(14)}</div>
    <button type="button" class="@cur-mag" data-label="Start"><span>Start</span></button>
    <div class="@cur-dot" aria-hidden="true"><span></span></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const cur = q("@cur"), dot = q("@cur-dot"), lab = dot.querySelector("span"), mag = q("@cur-mag"), code = q("@cur-code");
  const targets = [...cur.querySelectorAll("[data-label]")];
  const qx = gsap.quickTo(dot, "x", { duration: 0.32, ease: "out" }), qy = gsap.quickTo(dot, "y", { duration: 0.32, ease: "out" });
  const mx = gsap.quickTo(mag, "x", { duration: 0.4, ease: "out" }), my = gsap.quickTo(mag, "y", { duration: 0.4, ease: "out" });
  let inside = false, touched = false, gi = 0, copied = false;
  const att = ctl();
  const label = (t) => { if (copied) return; dot.classList.toggle("has-label", !!t); if (t) lab.textContent = t; };
  cur.addEventListener("pointermove", (e) => {
    inside = true; const l = local(e, cur); qx(l.x); qy(l.y);
    const tg = e.target.closest("[data-label]"); label(tg?.dataset.label);
    const m = rel(mag, cur), cx = m.x + m.w / 2, cy = m.y + m.h / 2, dx = l.x - cx, dy = l.y - cy;
    if (Math.hypot(dx, dy) < 90) { mx(dx * 0.35); my(dy * 0.35); } else { mx(0); my(0); }
  });
  cur.addEventListener("pointerleave", () => { inside = false; label(null); mx(0); my(0); });
  code.addEventListener("click", () => {
    try { navigator.clipboard?.writeText("git clone https://github.com/Sevastian-Bahynskyi/taste-atlas.git ~/.taste-atlas"); } catch {}
    lab.textContent = "Copied"; dot.classList.add("has-label"); copied = true; setTimeout(() => { copied = false; }, 1000);
  });
  touch(cur, () => { touched = true; att.clear(); });
  const tour = () => {
    if (touched || inside) return;
    const t = targets[gi++ % targets.length], r = rel(t, cur);
    qx(r.x + r.w * 0.6); qy(r.y + r.h * 0.5); att.after(340, () => !inside && label(t.dataset.label));
  };
  gsap.set(dot, { x: cur.offsetWidth * 0.5, y: cur.offsetHeight * 0.5 });
  return { start() { if (!touched) { att.after(300, tour); att.every(1300, tour); } }, stop() { att.clear(); } };
};

/* ---------------- Transitions: shared element, the card grows into its page ---------------- */
DEMOS.morph = (root, { atlas }) => {
  const gsap = kit();
  const picks = [2, 11, 17].map((i) => atlas.elements[i]);
  root.innerHTML = X(`<div class="@mo"><div class="@mo-grid" data-rb-nodrag>${picks.map((e, i) => `<button type="button" class="@mo-tile"><span>0${i + 1}</span><b>${e.title.split(" ")[0].replace(",", "")}</b></button>`).join("")}</div>
    <div class="@mo-page" aria-hidden="true" data-rb-nodrag><span class="@mo-back">← Back</span><b class="@mo-title"></b><p class="@mo-job"></p><div class="@mo-lines"><i></i><i></i><i></i></div></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const mo = q("@mo"), tiles = [...root.querySelectorAll(C("@mo-tile"))], page = q("@mo-page"), title = q("@mo-title"), job = q("@mo-job"), rest = [...page.querySelectorAll(C("@mo-back, @mo-job, @mo-lines"))];
  let open = -1, touched = false;
  const att = ctl();
  function show(i) {
    if (open >= 0) return; open = i;
    const t = tiles[i], r = rel(t, mo), W = mo.offsetWidth, H = mo.offsetHeight;
    title.textContent = t.querySelector("b").textContent; job.textContent = picks[i].job;
    page.style.visibility = "visible"; page.classList.toggle("is-dark", i === 1);
    const tb = rel(t.querySelector("b"), mo), pb = rel(title, mo);
    gsap.fromTo(page, { clipPath: insetOf(r, W, H, 10) }, { clipPath: `inset(0px 0px 0px 0px round 10px)`, duration: reduced ? 0 : 0.7, ease: "out" });
    gsap.fromTo(title, { x: tb.x - pb.x, y: tb.y - pb.y, scale: tb.h / pb.h, transformOrigin: "0 0" }, { x: 0, y: 0, scale: 1, duration: reduced ? 0 : 0.7, ease: "out" });
    gsap.fromTo(rest, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "out", delay: 0.3, stagger: 0.05 });
    gsap.to(tiles, { opacity: 0.4, duration: 0.3 });
  }
  function hide() {
    if (open < 0) return;
    const t = tiles[open], r = rel(t, mo), W = mo.offsetWidth, H = mo.offsetHeight, tb = rel(t.querySelector("b"), mo), pb = rel(title, mo);
    open = -1;
    gsap.to(rest, { opacity: 0, duration: 0.15 });
    gsap.to(title, { x: tb.x - pb.x, y: tb.y - pb.y, scale: tb.h / pb.h, duration: reduced ? 0 : 0.45, ease: "inOut" });
    gsap.to(page, { clipPath: insetOf(r, W, H, 10), duration: reduced ? 0 : 0.45, ease: "inOut", onComplete: () => { if (open < 0) page.style.visibility = "hidden"; } });
    gsap.to(tiles, { opacity: 1, duration: 0.3, delay: 0.2 });
  }
  tiles.forEach((t, i) => t.addEventListener("click", () => show(i)));
  page.addEventListener("click", hide);
  touch(root, () => { touched = true; att.clear(); });
  let gi = 0;
  const loop = () => { if (touched) return; show(gi++ % 3); att.after(2100, () => { hide(); att.after(1400, loop); }); };
  return { start() { if (!touched) att.after(700, loop); }, stop() { att.clear(); } };
};

/* ---------------- Numbers: rolling digits, a delta against a baseline, a sparkline ---------------- */
DEMOS.numbers = (root, { atlas }) => {
  const gsap = kit();
  const figs = [
    { v: atlas.stats.styles, l: "named styles", d: "+0 purple gradients" },
    { v: atlas.stats.ways, l: "ways to build", d: `+${atlas.stats.stars} starred` },
    { v: atlas.stats.effects, l: "effects kept", d: `+${atlas.stats.shaders} live shaders` },
  ];
  const ys = atlas.elements.map((e) => e.ways.length), max = Math.max(...ys), mi = ys.indexOf(max);
  const W = 200, H = 44, pts = ys.map((v, i) => [(i / (ys.length - 1)) * W, H - 4 - (v / max) * (H - 8)]);
  root.innerHTML = X(`<div class="@num"><div class="@num-top"><span class="@num-lab"></span><span class="@num-delta"></span></div><div class="@num-big"></div><button type="button" class="@num-next" data-rb-nodrag>Next figure →</button>
    <div class="@num-spark"><svg viewBox="-4 -4 ${W + 8} ${H + 8}" aria-hidden="true"><polyline class="@num-fill" points="0,${H} ${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")} ${W},${H}"/><polyline points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}"/><line x1="${pts[mi][0]}" y1="${H}" x2="${pts[mi][0]}" y2="${pts[mi][1]}"/></svg>
    <p>ways per element · peak ${max}, ${atlas.elements[mi].title.split(" ")[0]}</p></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const odo = odometer(q("@num-big"), 3, gsap), lab = q("@num-lab"), delta = q("@num-delta");
  let cur = 0, touched = false;
  const att = ctl();
  function show(i, animate = true) {
    cur = i; const f = figs[i];
    odo.set(f.v, animate);
    lab.textContent = f.l; delta.textContent = f.d;
    if (animate) gsap.fromTo(delta, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.4, ease: "out", delay: 0.5 });
  }
  q("@num-next").addEventListener("click", () => { touched = true; att.clear(); show((cur + 1) % figs.length); });
  show(0, false);
  return { start() { if (!touched) att.every(2600, () => show((cur + 1) % figs.length)); }, stop() { att.clear(); } };
};

/* ---------------- States and 404: the digits fall and stack ---------------- */
DEMOS.fall = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@fall" data-rb-nodrag><span class="@fall-404" aria-hidden="true">404</span><canvas class="@fall-c" aria-hidden="true"></canvas><p class="@fall-t">Page not found. <span>The digits fell.</span></p><p class="@fall-hint">${hint("Move through them", "Drag through them")}</p></div>`);
  const box = root.querySelector(C("@fall")), cv = root.querySelector("canvas"), g = cv.getContext("2d");
  let W = 0, H = 0, R = 16, dpr = 1, bodies = [], ptr = null, t0 = 0, drain = false, lastSpawn = 0, ink = "#f1eee6", acc = "#c8ff2e";
  const run = ctl();
  const MAX = 46;
  function size() {
    W = box.offsetWidth; H = box.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
    const cs = getComputedStyle(box); ink = cs.getPropertyValue("--b").trim() || ink; acc = cs.getPropertyValue("--pop").trim() || acc;
    cv.width = W * dpr; cv.height = H * dpr; R = Math.max(12, Math.min(W, H) * 0.058);
  }
  const spawn = () => bodies.push({ x: R + Math.random() * (W - 2 * R), y: -R * 2, vx: (Math.random() - 0.5) * 60, vy: 0, a: Math.random() * 6, va: (Math.random() - 0.5) * 4, ch: Math.random() < 0.6 ? "4" : "0", o: Math.random() < 0.25 });
  box.addEventListener("pointermove", (e) => { const l = local(e, box); ptr = { x: l.x, y: l.y, t: performance.now() }; });
  box.addEventListener("pointerleave", () => (ptr = null));
  box.addEventListener("click", (e) => { const l = local(e, box); for (const b of bodies) { const dx = b.x - l.x, dy = b.y - l.y, d = Math.hypot(dx, dy) || 1; if (d < 160) { const f = (1 - d / 160) * 900; b.vx += (dx / d) * f; b.vy += (dy / d) * f - 200; b.va += (Math.random() - 0.5) * 12; } } });
  function step(dt) {
    const G = 1500;
    for (const b of bodies) {
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (ptr) { const dx = b.x - ptr.x, dy = b.y - ptr.y, d = Math.hypot(dx, dy); if (d < R * 3.2 && d > 0.1) { const f = (1 - d / (R * 3.2)) * 2400 * dt; b.vx += (dx / d) * f * 8; b.vy += (dy / d) * f * 8; } }
    }
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i], b = bodies[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, m = 2 * R;
        if (d2 >= m * m || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = (m - d) / 2;
        a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv < 0) { const j2 = -(1.25) * rv / 2; a.vx -= j2 * nx; a.vy -= j2 * ny; b.vx += j2 * nx; b.vy += j2 * ny; const tg = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx; a.va += tg * 0.004; b.va -= tg * 0.004; }
      }
      for (const b of bodies) {
        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * 0.4; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * 0.4; }
        if (!drain && b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy) * 0.25; b.vx *= 0.92; b.va = b.vx / R; }
      }
    }
    for (const b of bodies) { b.va *= 0.995; if (Math.abs(b.vy) < 8 && b.y > H - R - 1) b.vx *= 0.9; }
    if (drain) bodies = bodies.filter((b) => b.y < H + R * 3);
  }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    g.font = `900 ${R * 1.9}px Anybody, system-ui`; g.textAlign = "center"; g.textBaseline = "middle";
    for (const b of bodies) {
      g.save(); g.translate(b.x, b.y); g.rotate(b.a);
      g.fillStyle = b.o ? acc : ink; g.fillText(b.ch, 0, R * 0.08);
      g.restore();
    }
  }
  return {
    start() {
      if (box.offsetWidth !== W || box.offsetHeight !== H || !cv.width) { size(); draw(); }
      t0 = performance.now(); drain = false;
      if (reduced) { while (bodies.length < MAX) { spawn(); const b = bodies[bodies.length - 1]; b.y = H - R - Math.random() * H * 0.5; } for (let i = 0; i < 120; i++) step(1 / 60); draw(); return; }
      run.frame((now, dtMs) => {
        const dt = Math.min(1 / 30, dtMs / 1000);
        if (!drain && bodies.length < MAX && now - lastSpawn > 110) { spawn(); lastSpawn = now; }
        if (!drain && bodies.length >= MAX && now - t0 > 9000) { drain = true; }
        if (drain && bodies.length === 0) { drain = false; t0 = now; }
        step(dt / 2); step(dt / 2); draw();
      });
    },
    stop() { run.clear(); },
  };
};

/* ---------------- Onboarding: draw a zero to begin ---------------- */
DEMOS.draw = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@draw" data-rb-nodrag><svg class="@draw-svg" aria-hidden="true"><circle class="@draw-guide"/><path class="@draw-path"/></svg>
    <p class="@draw-q">Drag an O to begin</p><p class="@draw-a"><b>That's the whole gesture.</b><span>You'll draw it again to start every project.</span></p></div>`);
  const q = (s) => root.querySelector(C(s));
  const box = q("@draw"), svg = q("@draw-svg"), guide = q("@draw-guide"), path = q("@draw-path"), prompt = q("@draw-q"), ans = q("@draw-a");
  let pts = [], drawing = false, touched = false, busy = false;
  const att = ctl();
  const d = (p) => p.length ? "M" + p.map((x) => x[0].toFixed(1) + " " + x[1].toFixed(1)).join("L") : "";
  function layout() { const W = box.offsetWidth, H = box.offsetHeight; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); guide.setAttribute("cx", W / 2); guide.setAttribute("cy", H * 0.47); guide.setAttribute("r", Math.min(W, H) * 0.26); }
  function reset() { pts = []; path.setAttribute("d", ""); gsap.set(path, { opacity: 1 }); box.classList.remove("is-ok"); gsap.set(ans, { opacity: 0, y: 8 }); gsap.set(prompt, { opacity: 1 }); busy = false; }
  function judge() {
    if (pts.length < 12) return fail();
    let cx = 0, cy = 0; for (const p of pts) { cx += p[0]; cy += p[1]; } cx /= pts.length; cy /= pts.length;
    const rs = pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)), mr = rs.reduce((a, b) => a + b) / rs.length;
    const sd = Math.sqrt(rs.reduce((a, r) => a + (r - mr) ** 2, 0) / rs.length) / mr;
    let sweep = 0; for (let i = 1; i < pts.length; i++) { let da = Math.atan2(pts[i][1] - cy, pts[i][0] - cx) - Math.atan2(pts[i - 1][1] - cy, pts[i - 1][0] - cx); if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; sweep += da; }
    const gap = Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) / mr;
    if (mr > 18 && sd < 0.3 && Math.abs(sweep) > 5.2 && gap < 0.9) win(cx, cy, mr); else fail();
  }
  function win(cx, cy, r) {
    busy = true; box.classList.add("is-ok");
    const from = pts.map((p) => p.slice()), o = { t: 0 };
    gsap.to(o, { t: 1, duration: reduced ? 0 : 0.6, ease: "snap", onUpdate() {
      path.setAttribute("d", d(from.map(([x, y]) => { const a = Math.atan2(y - cy, x - cx); return [lerp(x, cx + Math.cos(a) * r, o.t), lerp(y, cy + Math.sin(a) * r, o.t)]; })) + "Z");
    } });
    gsap.to(prompt, { opacity: 0, duration: 0.2 });
    gsap.to(ans, { opacity: 1, y: 0, duration: 0.5, ease: "out", delay: 0.35 });
    att.after(3200, reset);
  }
  function fail() {
    prompt.textContent = "Close the loop.";
    gsap.fromTo(prompt, { x: 0 }, { keyframes: { x: [0, -8, 7, -4, 0] }, duration: 0.36, ease: "none" });
    gsap.to(path, { opacity: 0, duration: 0.4, onComplete: () => { pts = []; path.setAttribute("d", ""); gsap.set(path, { opacity: 1 }); } });
  }
  box.addEventListener("pointerdown", (e) => { if (busy) return; touched = true; att.clear(); drawing = true; const l0 = local(e, box); pts = [[l0.x, l0.y]]; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointermove", (e) => { if (!drawing) return; const l = local(e, box), p = pts.at(-1); if (Math.hypot(l.x - p[0], l.y - p[1]) > 3) { pts.push([l.x, l.y]); path.setAttribute("d", d(pts)); } });
  const up = () => { if (!drawing) return; drawing = false; judge(); };
  box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  // attract: a ghost hand draws a slightly wobbly O
  const ghost = () => {
    if (touched || busy) return;
    const W = box.offsetWidth, H = box.offsetHeight, cx = W / 2, cy = H * 0.47, r = Math.min(W, H) * 0.26, o = { t: 0 };
    pts = [];
    gsap.to(o, { t: 1, duration: 1.3, ease: "inOut", onUpdate() {
      const a0 = -Math.PI / 2 - 0.3, a = a0 + o.t * Math.PI * 2.05, w = 1 + 0.08 * Math.sin(a * 3 + 1);
      pts.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * r * w * 0.96]); if (!touched) path.setAttribute("d", d(pts));
    }, onComplete() { if (!touched) judge(); } });
  };
  requestAnimationFrame(() => { layout(); reset(); });
  return { start() { layout(); if (!touched && !busy) att.after(900, ghost); }, stop() { att.clear(); } };
};

/* ---------------- Logos: liquid chrome, poured through the mark ---------------- */
// A tall banded strip of chrome is drawn column by column, each column shifted by a slow wave, then cut to the
// letters: it reads as poured metal while the letter edges stay crisp. All on one 2D canvas (so the barrel's copy
// of a resting card is exact).
DEMOS.logo = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@logo" data-rb-nodrag><canvas class="@logo-cv" role="img" aria-label="Taste Atlas mark in liquid chrome"></canvas><p class="@logo-hint">${hint("Move over it", "Drag over it")}</p></div>`);
  const box = root.querySelector(C("@logo")), cv = root.querySelector("canvas"), g = cv.getContext("2d");
  const band = document.createElement("canvas"), mask = document.createElement("canvas");
  const s = { a: 0.35, ta: 0.35, k: 0, tk: 0 }; let tt = 0.8, W = 0, H = 0, k = 1; // tt: running time, kept across pauses
  const run = ctl();
  box.addEventListener("pointermove", (e) => { const l = local(e, box); s.ta = (l.x / l.w - 0.5) * 1.2 + 0.35; s.tk = (l.y / l.h) * 260; });
  function size() {
    const w = box.offsetWidth, h = box.offsetHeight;
    if (!w || !h || (w === W && h === H)) return !!W;
    W = w; H = h; k = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const cs = getComputedStyle(box), v = (n) => cs.getPropertyValue(n).trim();
    const ink = v("--b") || "#111318", acc = v("--pop") || "#3846ff";
    // the chrome: two cycles of a reflective ramp, with one thin band of the card's accent
    band.width = 1; band.height = 1024;
    const bg = band.getContext("2d"), gr = bg.createLinearGradient(0, 0, 0, 1024);
    const stops = [[0, ink], [0.06, "#5d6578"], [0.1, "#ffffff"], [0.13, "#aab3c6"], [0.2, ink], [0.27, "#2c3242"], [0.34, "#dfe4ee"], [0.37, "#ffffff"], [0.4, acc], [0.43, "#b8c0d2"], [0.5, ink]];
    for (const [o, c] of stops) { gr.addColorStop(o, c); gr.addColorStop(Math.min(1, o + 0.5), c); }
    bg.fillStyle = gr; bg.fillRect(0, 0, 1, 1024);
    mask.width = cv.width; mask.height = cv.height;
    const mg = mask.getContext("2d");
    mg.font = `900 ${Math.round(H * 0.74 * k)}px Anybody, system-ui`; mg.fontStretch = "extra-expanded"; mg.textAlign = "center"; mg.textBaseline = "alphabetic";
    const m = mg.measureText("TA"), fit = Math.min(1, (cv.width * 0.86) / m.width);
    mg.setTransform(fit, 0, 0, fit, cv.width / 2, cv.height / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2) * fit);
    mg.fillStyle = "#fff"; mg.fillText("TA", 0, 0);
    return true;
  }
  function paint(t) {
    if (!size()) return;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, cv.width, cv.height);
    const step = Math.max(2, Math.round(3 * k)), L = band.height;
    for (let x = 0; x < cv.width; x += step) {
      const u = x / cv.width;
      let o = (u * cv.width * s.a + 38 * k * Math.sin(u * 7 + t * 0.9) + 14 * k * Math.sin(u * 17 - t * 1.4) + t * 46 + s.k) % (L / 2);
      if (o < 0) o += L / 2;
      g.drawImage(band, 0, o, 1, Math.min(L - o, cv.height * 0.9), x, 0, step, cv.height);
    }
    g.globalCompositeOperation = "destination-in";
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(() => paint(0.8));
  return {
    start() {
      if (reduced) return paint(tt);
      run.frame((now, dt) => { tt += Math.min(50, dt) / 1000; s.a += (s.ta - s.a) * 0.06; s.k += (s.tk - s.k) * 0.05; paint(tt); });
    },
    stop() { run.clear(); },
  };
};
