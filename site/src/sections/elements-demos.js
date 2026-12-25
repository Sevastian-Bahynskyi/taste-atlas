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

function odometer(el, cols = 3, g = G, zeros = false) { // zeros: keep the leading ones (minutes)
  el.classList.add("elements-odo");
  el.innerHTML = Array.from({ length: cols }, () => `<span class="elements-odo-col"><span class="elements-odo-strip">${[..."0123456789"].map((d) => `<span>${d}</span>`).join("")}</span></span>`).join("");
  el.setAttribute("role", "img");
  const colEls = [...el.children], strips = colEls.map((c) => c.firstElementChild);
  return {
    set(v, animate = true, time = 1.1) {
      const s = String(v).padStart(cols, "0"), len = String(v).length;
      el.setAttribute("aria-label", String(v));
      strips.forEach((st, i) => {
        const go = animate && !reduced;
        g.to(st, { yPercent: -(+s[i]) * 10, duration: go ? time : 0, ease: "out", delay: go ? (cols - 1 - i) * 0.08 : 0, overwrite: true });
        colEls[i].classList.toggle("is-off", !zeros && i < cols - len);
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

/** A picture from public/el, painted by the card's canvas copy too. */
const pic = (n, cls = "", alt = "") => `<img src="el/${n}.webp" alt="${alt}" class="${cls}" draggable="false" decoding="async">`;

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

/* ---------------- Tab bar: Floating pill ★ that shrinks on scroll ★, and lists that slide the way you tapped ---------------- */
DEMOS.tabs = (root) => {
  const gsap = kit();
  const icons = ['<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', '<path d="m4 20 1-5L16 4l4 4L9 19zM13 7l4 4"/>', '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>'];
  const tabs = ["Pictures", "Drawn", "Built"];
  const rows = [["heron", "Heron", "Flat drawing", 1], ["ridge", "Ridge", "Real terrain", 2], ["pears", "Two pears", "Engraved in lines", 1], ["radio", "Radio", "Built from numbers", 2], ["whale", "Whale", "Cut paper", 1], ["poppy", "Poppies", "Pressed plants", 1], ["court", "Courtyard", "Painted walls", 2], ["lake", "Upper tarn", "Dusk, five layers", 1], ["tree", "Oak", "Grown from an acorn", 2], ["letter", "Letter", "Paper and wax", 1]];
  root.innerHTML = X(`<div class="@tabs-screen" data-rb-nodrag><div class="@tabs-feed"><p class="@tabs-h">${tabs[0]}</p>${rows.map(([p, t, d, k]) => `<div class="@tabs-row" data-k="${k}">${pic(p)}<span><b>${t}</b><em>${d}</em></span></div>`).join("")}</div><i class="@tabs-band" aria-hidden="true"></i>
    <div class="@tabs-bar"><span class="@tabs-ind"></span>${icons.map((p, i) => `<button type="button" class="@tabs-btn" aria-label="${tabs[i]}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></button>`).join("")}</div></div>`);
  const q = (s) => root.querySelector(C(s));
  const screen = q("@tabs-screen"), feed = q("@tabs-feed"), title = q("@tabs-h"), bar = q("@tabs-bar"), ind = q("@tabs-ind"), btns = [...root.querySelectorAll(C("@tabs-btn"))], all = [...feed.querySelectorAll(C("@tabs-row"))];
  let active = 0, mini = false, s = 0, touched = false, shown = all;
  const att = ctl();
  // Fit a whole number of rows above the pill's band: pick the count that needs the least stretch or squeeze, spread
  // the leftover into row padding and gaps, and put the scrim's solid edge (--cut) right after the last whole row.
  let cut = 0;
  function fit() {
    screen.style.removeProperty("--pad"); screen.style.removeProperty("--gap");
    const H = screen.offsetHeight, top = shown[0].offsetTop, rh = shown[0].offsetHeight;
    if (!H || !rh) return;
    const zone = bar.offsetTop - 10 - top; // room for rows between the heading and the pill
    const per = (zone + 6) / (rh + 6);
    let n = Math.max(1, Math.floor(per));
    if (per - n > 0.6 && (zone - (n + 1) * 4) / (n + 1) >= rh - 12) n += 1; // squeeze one more in rather than stretch a lot
    n = Math.min(n, shown.length);
    const gap = clamp(6 + (zone - n * (rh + 6)) / (2 * n), 4, 14);
    const pad = clamp(8 + (zone - n * (rh + gap)) / (2 * n), 2, 18);
    screen.style.setProperty("--gap", gap.toFixed(2) + "px"); screen.style.setProperty("--pad", pad.toFixed(2) + "px");
    const last = shown[n - 1];
    cut = last.offsetTop + last.offsetHeight + gap;
    screen.style.setProperty("--cut", cut.toFixed(1) + "px");
  }
  const ro = new ResizeObserver(() => fit()); ro.observe(screen);
  document.fonts?.ready.then(fit); // row heights settle once the faces are in
  const maxS = () => { const l = shown.at(-1); return Math.max(0, l.offsetTop + l.offsetHeight + 6 - (cut || screen.offsetHeight - 84)); };
  function place(animate = true) {
    const b = btns[active];
    if (!mini && !animate) gsap.set(bar, { clipPath: `inset(0px 0px 0px 0px round ${bar.offsetHeight / 2}px)` });
    gsap.to(ind, { x: b.offsetLeft, width: b.offsetWidth, duration: animate ? 0.5 : 0, ease: "snap" });
    btns.forEach((x, i) => x.classList.toggle("is-on", i === active));
  }
  function pick(i) {
    if (mini) { setMini(false); if (i === active) return; }
    if (i === active) return;
    const dir = Math.sign(i - active); active = i; place();
    title.textContent = tabs[i];
    all.forEach((r) => (r.hidden = i > 0 && +r.dataset.k !== i));
    shown = all.filter((r) => !r.hidden); s = 0; gsap.set(feed, { y: 0 }); fit();
    gsap.fromTo([title, ...shown], { x: dir * 60, opacity: 0 }, { x: 0, opacity: 1, duration: reduced ? 0 : 0.45, ease: "out", stagger: 0.02 });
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
  btns.forEach((b, i) => b.addEventListener("click", () => pick(i)));
  // drag the screen like a phone; flick direction decides the bar
  let drag = null;
  screen.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; drag = { y: e.clientY, s }; screen.setPointerCapture(e.pointerId); });
  screen.addEventListener("pointermove", (e) => { if (!drag) return; const ns = clamp(drag.s - (e.clientY - drag.y), 0, maxS()); if (Math.abs(ns - s) > 2) setMini(ns > s && ns > 30); s = ns; gsap.set(feed, { y: -s }); });
  const up = () => { drag = null; }; screen.addEventListener("pointerup", up); screen.addEventListener("pointercancel", up);
  touch(root, () => { touched = true; att.clear(); });
  const loop = () => {
    if (touched) return;
    const steps = [[1700, () => scrollTo(s + 170, 1.3)], [1500, () => scrollTo(0, 1.2)], [1600, () => pick(1)], [1600, () => pick(2)], [1800, () => pick(0)]];
    let k = 0; const next = () => { if (touched) return; if (k === steps.length) return att.after(900, loop); const [ms, f] = steps[k++]; f(); att.after(ms, next); };
    next();
  };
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
      .add(() => { setLabel("Shipped"); hint.textContent = "Shipped."; }, 1.1)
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

/* ---------------- Forms: Shake on a wrong code ★, the error stays, and the phone offers the code ---------------- */
DEMOS.otp = (root) => {
  const gsap = kit(), code = "2071", ask = "Sent to the phone ending in 42.";
  root.innerHTML = X(`<div class="@otp"><p class="@otp-q">Enter the code</p>
    <div class="@otp-row" data-rb-nodrag>${[0, 1, 2, 3].map((i) => `<input class="@otp-box" inputmode="numeric" autocomplete="one-time-code" aria-label="Digit ${i + 1}">`).join("")}</div>
    <p class="@otp-msg" aria-live="polite">${ask}</p>
    <button type="button" class="@otp-sms" data-rb-nodrag><i aria-hidden="true"></i><span><b>Messages</b><em>Your code is ${code}</em></span><u>Fill in</u></button></div>`);
  const q = (s) => root.querySelector(C(s));
  const row = q("@otp-row"), boxes = [...root.querySelectorAll(C("@otp-box"))], msg = q("@otp-msg"), sms = q("@otp-sms");
  let touched = false, busy = false;
  const att = ctl();
  const val = () => boxes.map((b) => b.value).join("");
  const drop = (v) => gsap.to(sms, { yPercent: v ? 0 : -140, opacity: v ? 1 : 0, duration: reduced ? 0 : 0.55, ease: v ? "snap" : "out" });
  function clear() { boxes.forEach((b) => { b.value = ""; b.classList.remove("is-ok"); }); row.classList.remove("is-bad"); msg.textContent = ask; busy = false; drop(true); }
  function check() {
    if (val().length < 4) return;
    if (val() === code) {
      busy = true; row.classList.remove("is-bad"); msg.textContent = "Right. You're in."; drop(false);
      gsap.fromTo(boxes, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: "snap", stagger: 0.06 });
      boxes.forEach((b, i) => att.after(i * 60, () => b.classList.add("is-ok")));
      att.after(2600, () => { clear(); if (!touched) att.after(1400, ghost); });
    } else {
      row.classList.add("is-bad");
      gsap.fromTo(row, { x: 0 }, { keyframes: { x: [0, -11, 10, -7, 6, -3, 0] }, duration: reduced ? 0 : 0.42, ease: "none" });
      msg.textContent = "That isn't it. Check the last two digits.";
    }
  }
  boxes.forEach((b, i) => {
    b.addEventListener("focus", () => b.select());
    b.addEventListener("input", () => {
      b.value = b.value.replace(/\D/g, "").slice(-1);
      row.classList.remove("is-bad"); if (val().length < 4) msg.textContent = ask;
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
  const type = (d, k, ms) => att.after(ms, () => { boxes[k].value = d; row.classList.remove("is-bad"); check(); });
  sms.addEventListener("click", () => { if (busy) return; boxes.forEach((b) => (b.value = "")); [...code].forEach((d, k) => type(d, k, 90 * k)); });
  // the first touch takes the demo's own digits away, so the visitor starts with four empty boxes
  touch(root, () => { if (touched) return; touched = true; att.clear(); clear(); });
  // on its own: two digits swapped, a shake, the digits stay, only the wrong ones change
  const ghost = () => { if (touched || busy) return; [..."2017"].forEach((d, k) => type(d, k, 170 * k)); type("7", 2, 2600); type("1", 3, 2850); };
  gsap.set(sms, { yPercent: -140, opacity: 0 });
  return { start() { if (busy) { clear(); } att.after(400, () => !busy && drop(true)); if (!touched) att.after(1500, ghost); }, stop() { att.clear(); } };
};

/* ---------------- Hero: Minimal hero reveal ★ ---------------- */
DEMOS.hero = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@hero"><div class="@hero-view" aria-hidden="true">${pic("radio-table", "elements-hero-pic")}
      <div class="@hero-main"><h4><span class="@hero-line"><span>Leave</span></span><span class="@hero-line"><span>it on.</span></span></h4><p class="@hero-k">A radio with one dial</p></div>
      <b class="@hero-mark">Kvell</b><div class="@hero-swipe"></div><div class="@hero-logo">Kvell</div>
    </div><button type="button" class="@hero-replay" data-rb-nodrag>Replay</button></div>`);
  const q = (s) => root.querySelector(C(s));
  const logo = q("@hero-logo"), mark = q("@hero-mark"), swipe = q("@hero-swipe"), im = q("@hero-pic"), lines = [...root.querySelectorAll(C("@hero-line > span"))], k = q("@hero-k");
  // The name alone on a field of colour, the field lifts off the page, the picture settles, the headline rises line by line.
  const tl = gsap.timeline({ paused: true });
  tl.set(lines, { yPercent: 115 }).set([k, mark], { opacity: 0 }).set(im, { scale: 1.25 }).set(swipe, { clipPath: "inset(0% 0% 0% 0%)" }).set(logo, { opacity: 1, scale: 0.86 })
    .to(logo, { scale: 1.06, duration: 0.3, ease: "out" }).to(logo, { scale: 1, duration: 0.35, ease: "snap" })
    .to(swipe, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: "inOut" }, "+=0.35").to(logo, { opacity: 0, duration: 0.2 }, "<0.1")
    .to(im, { scale: 1, duration: 1.4, ease: "out" }, "<")
    .to(mark, { opacity: 1, duration: 0.3 }, "-=1").to(lines, { yPercent: 0, duration: 0.8, ease: "out", stagger: 0.09 }, "-=0.85")
    .to(k, { opacity: 1, duration: 0.5, ease: "out" }, "-=0.4");
  tl.progress(1);
  let played = false;
  const replay = () => { if (!reduced) tl.restart(); };
  q("@hero-replay").addEventListener("click", replay);
  return { start() { if (!played) { played = true; replay(); } }, stop() {} };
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

/* ---------------- Lists: the row under you turns dark and opens a window beside the names ---------------- */
DEMOS.list = (root) => {
  const gsap = kit();
  const rows = [["heron", "Heron"], ["pears", "Pears"], ["court", "Courtyard"], ["ridge", "Ridge"], ["poppy", "Poppies"]];
  root.innerHTML = X(`<div class="@list" data-rb-nodrag>${rows.map(([, t], i) => `<div class="@list-row"><i class="@list-hl" aria-hidden="true"></i><span class="@list-n">${i + 1}</span><span class="@list-name">${t}</span></div>`).join("")}
    <div class="@list-win" aria-hidden="true">${rows.map(([p]) => pic(p)).join("")}</div></div>`);
  const list = root.querySelector(C("@list")), els = [...root.querySelectorAll(C("@list-row"))], win = root.querySelector(C("@list-win")), pics = [...win.children];
  const qy = gsap.quickTo(win, "y", { duration: 0.6, ease: "out" }), qr = gsap.quickTo(win, "rotation", { duration: 0.6, ease: "out" });
  let cur = -1, touched = false, z = 1, py = null;
  const att = ctl();
  function show(i, y) {
    const r = els[i], top = clamp((y ?? r.offsetTop + r.offsetHeight / 2) - win.offsetHeight / 2, 10, list.offsetHeight - win.offsetHeight - 10);
    qy(top); if (y != null) { qr(clamp((y - (py ?? y)) * 0.7, -7, 7)); py = y; }
    if (i === cur) return;
    const down = i > cur, im = pics[i]; cur = i;
    els.forEach((x, k) => x.classList.toggle("is-on", k === i));
    im.style.zIndex = ++z;
    gsap.fromTo(im, { clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: reduced ? 0 : 0.5, ease: "out" });
  }
  list.addEventListener("pointermove", (e) => { const p = local(e, list), i = els.findIndex((r) => p.y >= r.offsetTop && p.y < r.offsetTop + r.offsetHeight); if (i >= 0) show(i, p.y); });
  list.addEventListener("pointerleave", () => { qr(0); py = null; });
  touch(root, () => { touched = true; att.clear(); });
  requestAnimationFrame(() => { if (cur < 0) { show(0); gsap.set(win, { y: Math.max(10, els[0].offsetTop + els[0].offsetHeight / 2 - win.offsetHeight / 2) }); } });
  return { start() { if (!touched) att.every(1700, () => show((cur + 1) % rows.length)); }, stop() { att.clear(); } };
};

/* ---------------- Cards: a deck you throw ---------------- */
DEMOS.deck = (root) => {
  const gsap = kit();
  const cards = [["court", "Courtyard"], ["whale", "Whale"], ["pears", "Two pears"], ["lake", "Upper tarn"], ["heron", "Heron"], ["poppy", "Poppies"]];
  root.innerHTML = X(`<div class="@deck" data-rb-nodrag>${cards.map(([p, t], i) => `<div class="@deck-card">${pic(p)}<p><b>${t}</b><span>${i + 1}/${cards.length}</span></p></div>`).join("")}<p class="@deck-hint">Throw the top card</p></div>`);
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
  const D = [0.27, 0.62, 0.94];
  root.innerHTML = X(`<div class="@sh"><div class="@sh-page" aria-hidden="true">${pic("lake")}</div><div class="@sh-dim"></div>
    <div class="@sh-sheet" data-rb-nodrag><span class="@sh-grab" role="slider" tabindex="0" aria-label="Sheet height" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1"></span>
      <div class="@sh-head"><b class="@sh-t">Tarn hut</b><span>€38</span></div><p class="@sh-low">4 beds free tonight</p>
      <div class="@sh-facts"><span><b>1 h 50</b>on foot</span><span><b>820 m</b>up</span><span><b>19:30</b>supper</span></div>
      <div class="@sh-beds" aria-hidden="true">${[1, 0, 1, 1, 0, 1, 0, 0].map((f) => `<i${f ? "" : ' class="is-free"'}></i>`).join("")}</div><p class="@sh-top">Bunks by the window are free. Bring a sleeping bag liner, boots stay in the hall.</p>
      <button type="button" class="@sh-book">Take a bed</button></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const sh = q("@sh"), sheet = q("@sh-sheet"), page = q("@sh-page"), dim = q("@sh-dim"), grab = q("@sh-grab"), book = q("@sh-book");
  book.addEventListener("click", () => { const on = book.classList.toggle("is-on"); book.textContent = on ? "Bed 2 is yours" : "Take a bed"; });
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
  const init = () => { H = sh.offsetHeight; y = yOf(D[cur]); paint(); };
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
    gsap.set(cta, { scale: lerp(1, 0.8, p), opacity: lerp(1, 0.35, p) });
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

/**
 * The shaders draw on the page canvas under the card; each frame their pixels are copied onto a canvas inside the card,
 * so the card is opaque, the barrel's canvas copy of it is exact, and a frozen card keeps its last frame.
 */
function copier(hole, cv) {
  const g = cv.getContext("2d"); let rect = null, t0 = 0;
  const size = () => { const k = Math.min(2, devicePixelRatio || 1), w = Math.round(hole.offsetWidth * k), h = Math.round(hole.offsetHeight * k); if (!w || !h || (cv.width === w && cv.height === h)) return false; cv.width = w; cv.height = h; return true; };
  return {
    g, size, box: (r) => { rect = r; return null; }, begin() { size(); t0 = performance.now(); },
    // right after a start or a switch it blends in over a few frames
    take(d) {
      if (!d || !rect?.width) return;
      const k = cv.width / rect.width, sy = d.canvas.height - d.y - d.h;
      g.globalAlpha = Math.min(1, 0.06 + (performance.now() - t0) / 700);
      g.drawImage(d.canvas, d.x, sy, d.w, d.h, (d.x / d.dpr - rect.left) * k, (sy / d.dpr - rect.top) * k, (d.w / d.dpr) * k, (d.h / d.dpr) * k);
      g.globalAlpha = 1;
    },
  };
}

/* ---------------- Backgrounds: the ★ list, live on the page canvas, copied into the card ---------------- */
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
  const bg = q("@bg"), hole = q("@bg-hole"), cv = q("@bg-cv"), copy = copier(hole, cv), g = copy.g, name = q("@bg-name"), num = q("@bg-n"), ticks = [...root.querySelectorAll(C("@bg-ticks i"))];
  let t = null, cur = 0, live = false, hover = false;
  const att = ctl();
  // Before anything runs: a soft mesh in the card's own colours, painted once.
  function cover() {
    if (!copy.size()) return;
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
    cur = i; t?.set(list[i][0]); copy.begin();
    name.textContent = list[i][1]; num.textContent = `0${i + 1} / 0${list.length}`;
    ticks.forEach((k, j) => k.classList.toggle("is-on", j === i));
  }
  bg.addEventListener("pointermove", (e) => { hover = true; const l = local(e, bg); set(clamp(Math.floor((l.x / l.w) * list.length), 0, list.length - 1)); });
  bg.addEventListener("pointerleave", () => (hover = false));
  ticks[0].classList.add("is-on");
  requestAnimationFrame(cover);
  return {
    start() {
      if (live) return; live = true; cover(); copy.begin();
      if (!t) t = tile(hole, list[cur][0], { speed: 0.8, box: copy.box, after: (d) => live && copy.take(d) });
      t.pause(false);
      att.every(2600, () => !hover && set((cur + 1) % list.length));
    },
    stop() { if (!live) return; live = false; att.clear(); t?.pause(true); },
    dispose() { t?.dispose(); t = null; },
  };
};

/* ---------------- Type in motion: letters make room ---------------- */
// Three words, each always as wide as the card. The letter under the pointer widens through the font's own width axis and
// its row grows taller; the other letters and rows give up exactly that much. Widths come from a table measured once
// (each letter at three widths), so nothing is read from the layout while it moves.
DEMOS.type = (root) => {
  const gsap = kit(), words = ["MAKE", "SOME", "ROOM"], WD = [50, 75, 100, 125, 150];
  root.innerHTML = X(`<div class="@type" data-rb-nodrag role="img" aria-label="Make some room">${words.map((w) => [...w].map((c) => `<span aria-hidden="true">${c}</span>`).join("")).join("")}<p class="@type-hint">${hint("Move over the letters", "Drag over the letters")}</p></div>`);
  const pad = root.querySelector(C("@type")), spans = [...pad.querySelectorAll("span")], rows = words.map((w, r) => spans.slice(r * 4, r * 4 + 4));
  let table = null, cap = 0.7, base = 0.9, hover = false, t0 = 0, hot = null; // table: advance per em of each letter at each width
  const s = { x: 0.3, y: 0.2, tx: 0.3, ty: 0.2 }, run = ctl();
  function measure() {
    const probe = document.createElement("span"); probe.className = "elements-type-probe"; pad.append(probe);
    table = {};
    for (const c of new Set(words.join(""))) { probe.textContent = c.repeat(8); table[c] = WD.map((w) => { probe.style.fontVariationSettings = `"wdth" ${w}, "wght" 900`; return probe.offsetWidth / 800; }); }
    probe.remove();
    const g = document.createElement("canvas").getContext("2d"); g.font = "900 100px Anybody, system-ui";
    const m = g.measureText("E"); cap = m.actualBoundingBoxAscent / 100; const a = m.fontBoundingBoxAscent / 100, d = m.fontBoundingBoxDescent / 100;
    base = (1 - a - d) / 2 + a; // where the baseline sits in a line box of height 1em
  }
  const adv = (c, w) => { const k = clamp((w - 50) / 25, 0, 3.999), i = Math.floor(k), t = table[c]; return lerp(t[i], t[i + 1], k - i); };
  function paint() {
    if (!table) return;
    const W = pad.offsetWidth, H = pad.offsetHeight, m = Math.max(10, W * 0.025), gap = m * 0.7, iw = W - 2 * m, ih = H - 2 * m - 26 - 2 * gap;
    const px = s.x * W, py = s.y * H;
    // rows: the one under the pointer takes up to twice the height of the others
    const hv = rows.map((_, r) => { const c = (r + 0.5) / 3; return 1 + 1.5 * Math.exp(-(((s.y - c) / 0.2) ** 2)); }), hs = hv.reduce((a, b) => a + b);
    let y = m, best = null, bd = 1e9;
    rows.forEach((row, r) => {
      const h = (ih * hv[r]) / hs, fs = h / cap, n = row.length;
      const want = row.map((_, i) => 100 * Math.exp(-((((px - m) / iw - (i + 0.5) / n) / 0.17) ** 2)));
      // one offset for the whole row, found by halving, so the widths add up to the card
      let lo = -160, hi = 260;
      for (let q = 0; q < 18; q++) { const mid = (lo + hi) / 2, sum = row.reduce((a, el, i) => a + adv(el.textContent, clamp(want[i] + mid, 50, 150)) * fs, 0); if (sum > iw) hi = mid; else lo = mid; }
      const w = row.map((el, i) => clamp(want[i] + lo, 50, 150)), sum = row.reduce((a, el, i) => a + adv(el.textContent, w[i]) * fs, 0), fix = iw / sum; // the axis has ends: the last bit is a small stretch
      let x = m;
      row.forEach((el, i) => {
        const aw = adv(el.textContent, w[i]) * fs * fix;
        el.style.fontSize = fs.toFixed(2) + "px"; el.style.fontVariationSettings = `"wdth" ${w[i].toFixed(1)}, "wght" 900`;
        el.style.transform = `translate(${x.toFixed(2)}px, ${(y + h - base * fs).toFixed(2)}px) scaleX(${fix.toFixed(4)})`;
        const d = Math.hypot(px - x - aw / 2, py - y - h / 2); if (d < bd) { bd = d; best = el; }
        x += aw;
      });
      y += h + gap;
    });
    if (best !== hot) { hot?.classList.remove("is-hot"); (hot = best)?.classList.add("is-hot"); }
  }
  pad.addEventListener("pointermove", (e) => { hover = true; const l = local(e, pad); s.tx = clamp(l.x / l.w, 0, 1); s.ty = clamp(l.y / l.h, 0, 1); });
  pad.addEventListener("pointerleave", () => { hover = false; t0 = performance.now(); });
  (document.fonts?.load('900 100px "Anybody"') ?? Promise.resolve()).then(() => { measure(); paint(); }, () => {});
  new ResizeObserver(paint).observe(pad);
  return {
    start() {
      t0 = performance.now();
      run.frame((now) => {
        if (!hover && !reduced) { const t = (now - t0) / 1000; s.tx = 0.5 + 0.4 * Math.sin(t * 1.1 - 0.5); s.ty = 0.5 + 0.36 * Math.sin(t * 0.63 - 1); }
        s.x += (s.tx - s.x) * 0.11; s.y += (s.ty - s.y) * 0.11; paint();
      });
    },
    stop() { run.clear(); },
  };
};

/* ---------------- Scroll and pointer: a lens that looks inside ---------------- */
// Two drawings of the same pot in exactly the same box; the lens is a round hole through the first onto the second.
DEMOS.reveal = (root) => {
  const gsap = kit();
  // what lies where in the cut drawing, in shares of the picture: name, left, top, right, bottom (first hit wins)
  const parts = [["Safety valve", .26, .6, .34, .69], ["Coffee, rising", .425, .3, .5, .52], ["Fresh coffee", .3, .35, .62, .55], ["Ground coffee", .33, .59, .6, .67], ["Funnel", .43, .67, .49, .87], ["Boiling water", .24, .8, .67, .92]];
  root.innerHTML = X(`<div class="@rv" data-rb-nodrag>${pic("pot", "elements-rv-pic", "A coffee pot")}<div class="@rv-top" aria-hidden="true">${pic("pot-cut", "elements-rv-pic")}</div><i class="@rv-ring" aria-hidden="true"></i><p class="@rv-name" aria-hidden="true">Look inside</p><p class="@rv-hint">${hint("Move the lens", "Drag the lens")}</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const rv = q("@rv"), top = q("@rv-top"), ring = q("@rv-ring"), name = q("@rv-name"), im = q("@rv-pic");
  const s = { x: 0, y: 0, tx: 0, ty: 0 }; let hover = false, t0 = 0, R = 60, at = "";
  const run = ctl();
  rv.addEventListener("pointermove", (e) => { hover = true; const l = local(e, rv); s.tx = l.x; s.ty = l.y; });
  rv.addEventListener("pointerleave", () => { hover = false; t0 = performance.now(); });
  const box = () => { const W = im.offsetWidth, H = im.offsetHeight, k = Math.min(W / 780, H / 900); return { x: im.offsetLeft + (W - 780 * k) * 0.72, y: im.offsetTop + H - 900 * k, w: 780 * k, h: 900 * k }; };
  function paint() {
    R = Math.min(rv.offsetWidth, rv.offsetHeight) * 0.2;
    top.style.setProperty("--x", s.x.toFixed(1) + "px"); top.style.setProperty("--y", s.y.toFixed(1) + "px"); top.style.setProperty("--r", R.toFixed(1) + "px");
    gsap.set(ring, { x: s.x - R, y: s.y - R, width: 2 * R, height: 2 * R });
    const b = box(), u = (s.x - b.x) / b.w, v = (s.y - b.y) / b.h, hit = parts.find(([, l, t, r, d]) => u > l && u < r && v > t && v < d)?.[0] ?? "Look inside";
    if (hit !== at) { at = hit; name.textContent = hit; gsap.fromTo(name, { yPercent: 35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "out" }); }
  }
  // on its own it follows the coffee: water, funnel, grounds, column, cup
  const path = [[.36, .86], [.46, .84], [.46, .74], [.47, .63], [.46, .48], [.55, .5], [.38, .46]];
  const auto = (t) => { const k = (Math.max(0, t) / 1.15) % path.length, i = Math.floor(k), f = clamp((k - i) * 1.6, 0, 1), e = f * f * (3 - 2 * f), a = path[i], b = path[(i + 1) % path.length], o = box(); s.tx = o.x + lerp(a[0], b[0], e) * o.w; s.ty = o.y + lerp(a[1], b[1], e) * o.h; };
  requestAnimationFrame(() => { auto(0); s.x = s.tx; s.y = s.ty; paint(); });
  return {
    start() { t0 = performance.now(); run.frame((now) => { if (!hover) auto(reduced ? 3.6 : (now - t0) / 1000); s.x += (s.tx - s.x) * 0.16; s.y += (s.ty - s.y) * 0.16; paint(); }); },
    stop() { run.clear(); },
  };
};

/* ---------------- Cursor: a lamp in a dark hall that names what a click will do ---------------- */
DEMOS.cursor = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@cur" data-rb-nodrag data-cursor="none">${pic("hall", "elements-cur-src")}<canvas class="@cur-cv" role="img" aria-label="A concert hall, lit by your pointer"></canvas><p class="@cur-chip" aria-hidden="true"><span></span></p><p class="@cur-note" aria-live="polite">${hint("Find a seat", "Drag to find a seat")}</p></div>`);
  const q = (s) => root.querySelector(C(s));
  const box = q("@cur"), img = q("@cur-src"), cv = q("@cur-cv"), g = cv.getContext("2d"), chip = q("@cur-chip"), word = chip.firstElementChild, note = q("@cur-note");
  const s = { x: 0, y: 0, tx: 0, ty: 0, lit: 0 }; let hover = false, t0 = 0, W = 0, H = 0, f = null, seat = null, played = false, last = "";
  const run = ctl();
  function size() {
    if (box.offsetWidth === W && box.offsetHeight === H && f) return;
    W = box.offsetWidth; H = box.offsetHeight; if (!W) return;
    const k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); g.setTransform(k, 0, 0, k, 0, 0);
    const z = Math.max(W / 1200, H / 857); f = { x: (W - 1200 * z) * 0.51, y: (H - 857 * z) / 2, w: 1200 * z, h: 857 * z };
  }
  // the hall in shares of the picture: the piano, the wall behind it, and rows of seats that get wider towards you
  function what(x, y) {
    const u = (x - f.x) / f.w, v = (y - f.y) / f.h;
    if (Math.abs(u - .507) < .06 && Math.abs(v - .515) < .06) return { say: played ? "Playing" : "Start the music", act: "play" };
    if (v < .55) return u > .27 && u < .73 ? { say: "Look at the wall", act: "wall" } : { say: "Bare rock" };
    const near = clamp((v - .56) / .44, 0, 1), aisle = lerp(.025, .1, near), d = u - .507;
    if (Math.abs(d) < aisle) return { say: "The aisle" };
    const row = 1 + Math.round(13 * near ** 0.7), wide = lerp(.016, .085, near), n = 1 + Math.floor((Math.abs(d) - aisle) / wide);
    return { say: seat && seat.row === row && seat.n === n && seat.d === Math.sign(d) ? "Give it back" : `Take row ${row}, seat ${n * 2 - (d < 0 ? 1 : 0)}`, act: "seat", row, n, d: Math.sign(d), u, v, wide };
  }
  function paint(now = 0) {
    size(); if (!f || !img.complete || !img.naturalWidth) return;
    g.globalCompositeOperation = "source-over"; g.drawImage(img, f.x, f.y, f.w, f.h);
    const r = Math.min(W, H) * 0.34, dark = 0.9 * (1 - s.lit), gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
    for (const [o, a] of [[0, 0], [.35, .08], [.7, .62], [1, 1]]) gr.addColorStop(o, `rgba(7,4,12,${(a * dark).toFixed(3)})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter"; // the lamp is warm, and brighter than the hall's own light
    const w = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); w.addColorStop(0, "rgba(255,190,110,.34)"); w.addColorStop(.5, "rgba(255,160,90,.1)"); w.addColorStop(1, "rgba(255,150,80,0)");
    g.fillStyle = w; g.fillRect(0, 0, W, H);
    if (seat) { const x = f.x + seat.u * f.w, y = f.y + seat.v * f.h, q = Math.max(12, seat.wide * f.w), h = g.createRadialGradient(x, y, 0, x, y, q); h.addColorStop(0, "rgba(255,79,121,.95)"); h.addColorStop(.35, "rgba(255,79,121,.5)"); h.addColorStop(1, "rgba(255,79,121,0)"); g.fillStyle = h; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
    g.globalCompositeOperation = "source-over";
    const it = what(s.x, s.y); if (it.say !== last) word.textContent = last = it.say;
    const cw = chip.offsetWidth; gsap.set(chip, { x: clamp(s.x + 16, 8, W - cw - 8), y: clamp(s.y + 18, 8, H - 40) });
  }
  box.addEventListener("pointermove", (e) => { hover = true; const l = local(e, box); s.tx = l.x; s.ty = l.y; });
  box.addEventListener("pointerleave", () => { hover = false; t0 = performance.now(); });
  box.addEventListener("click", (e) => {
    const l = local(e, box), it = what(l.x, l.y);
    if (it.act === "seat") { const same = it.say === "Give it back"; seat = same ? null : it; note.textContent = same ? "Seat given back" : it.say.replace("Take row", "Yours: row"); }
    if (it.act === "play" || it.act === "wall") { played = !played; note.textContent = played ? "The hall wakes up" : "Lights down"; gsap.to(s, { lit: played ? 1 : 0, duration: reduced ? 0 : 1.6, ease: "inOut" }); }
  });
  img.addEventListener("load", () => { size(); if (!s.x) { s.x = s.tx = W * .5; s.y = s.ty = H * .5; } paint(); });
  const path = [[.507, .5], [.36, .3], [.62, .22], [.72, .74], [.6, .9], [.3, .82]];
  const auto = (t) => { if (!f) return; const k = (Math.max(0, t) / 1.7) % path.length, i = Math.floor(k), e = clamp((k - i) * 1.7, 0, 1), q = e * e * (3 - 2 * e), a = path[i], b = path[(i + 1) % path.length]; s.tx = clamp(f.x + lerp(a[0], b[0], q) * f.w, 30, W - 30); s.ty = clamp(f.y + lerp(a[1], b[1], q) * f.h, 30, H - 30); };
  return {
    start() { t0 = performance.now(); run.frame((now) => { if (!hover) auto(reduced ? 6 : (now - t0) / 1000); s.x += (s.tx - s.x) * 0.15; s.y += (s.ty - s.y) * 0.15; paint(now); }); },
    stop() { run.clear(); },
  };
};

/* ---------------- Transitions: shared element, the picture you press becomes the page ---------------- */
DEMOS.morph = (root) => {
  const gsap = kit();
  const goods = [["radio", "Radio", "€240", "One dial. It stays where you left it."], ["pears", "Pears", "€45", "Two pears in one ink, 50 × 70 cm."], ["letter", "Letter", "€12", "Ten sheets, ten envelopes, one stick of wax."]];
  root.innerHTML = X(`<div class="@mo" data-rb-nodrag><div class="@mo-grid">${goods.map(([p, t, c]) => `<button type="button" class="@mo-tile">${pic(p)}<span><b>${t}</b><em>${c}</em></span></button>`).join("")}</div>
    <div class="@mo-page"><div class="@mo-info"><div><b class="@mo-title"></b><em class="@mo-price"></em></div><p class="@mo-job"></p><button type="button" class="@mo-buy">Put it in the bag</button></div><button type="button" class="@mo-back">Back</button></div><img class="@mo-fly" alt="" draggable="false"></div>`);
  const q = (s) => root.querySelector(C(s));
  const mo = q("@mo"), grid = q("@mo-grid"), tiles = [...root.querySelectorAll(C("@mo-tile"))], page = q("@mo-page"), info = q("@mo-info"), fly = q("@mo-fly"), back = q("@mo-back"), buy = q("@mo-buy");
  let open = -1, busy = false, touched = false;
  const att = ctl(), src = (i) => tiles[i].querySelector("img"), from = (i) => { const r = rel(src(i), mo); return { left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 8 }; };
  const full = () => ({ left: 0, top: 0, width: mo.offsetWidth, height: mo.offsetHeight - info.offsetHeight, borderRadius: 0 });
  function show(i) {
    if (open >= 0 || busy) return; open = i; busy = true;
    const [, t, c, d] = goods[i];
    q("@mo-title").textContent = t; q("@mo-price").textContent = c; q("@mo-job").textContent = d; buy.textContent = "Put it in the bag"; buy.classList.remove("is-on");
    page.style.visibility = "visible"; fly.src = src(i).src; fly.style.visibility = "visible"; src(i).style.visibility = "hidden";
    gsap.fromTo(fly, from(i), { ...full(), duration: reduced ? 0 : 0.65, ease: "inOut", onComplete: () => (busy = false) });
    gsap.to(grid, { opacity: 0, duration: 0.25 });
    gsap.fromTo([...info.children, back], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "out", delay: reduced ? 0 : 0.35, stagger: 0.05 });
  }
  function hide() {
    if (open < 0 || busy) return; const i = open; open = -1; busy = true;
    gsap.to([...info.children, back], { opacity: 0, duration: 0.15 });
    gsap.to(grid, { opacity: 1, duration: 0.3, delay: 0.25 });
    gsap.to(fly, { ...from(i), duration: reduced ? 0 : 0.5, ease: "inOut", onComplete: () => { src(i).style.visibility = ""; fly.style.visibility = "hidden"; page.style.visibility = "hidden"; busy = false; } });
  }
  tiles.forEach((t, i) => t.addEventListener("click", () => show(i)));
  back.addEventListener("click", hide);
  buy.addEventListener("click", () => { const on = buy.classList.toggle("is-on"); buy.textContent = on ? "In the bag" : "Put it in the bag"; });
  touch(root, () => { touched = true; att.clear(); });
  let gi = 0;
  const loop = () => { if (touched) return; show(gi++ % 3); att.after(2400, () => { hide(); att.after(1500, loop); }); };
  return { start() { if (!touched) att.after(700, () => { if (open >= 0) { hide(); att.after(1400, loop); } else loop(); }); }, stop() { att.clear(); } };
};

/* ---------------- Numbers: how long the sun is up, any day of the year ---------------- */
// The figures are worked out, not made up: the sun's height at a latitude, with the usual 0.833° for the air and the sun's edge.
DEMOS.numbers = (root) => {
  const gsap = kit(), LAT = 56.16, rad = Math.PI / 180, YEAR = 365, W = 365, H = 96;
  const minutes = (d) => { const dec = 23.44 * Math.sin(rad * 360 * (d - 80) / 365.25), c = (Math.sin(-0.833 * rad) - Math.sin(LAT * rad) * Math.sin(dec * rad)) / (Math.cos(LAT * rad) * Math.cos(dec * rad)); return (Math.acos(clamp(c, -1, 1)) / Math.PI) * 1440; };
  const today = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1)) / 864e5) % YEAR;
  const name = (d) => new Date(2025, 0, 1 + d).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  const half = (d) => (minutes(d) / 1440) * (H / 2), edge = (m) => Array.from({ length: 74 }, (_, i) => { const d = Math.min(364, i * 5); return `${d} ${(H / 2 - m * half(d)).toFixed(1)}`; });
  root.innerHTML = X(`<div class="@num"><div class="@num-top"><span class="@num-lab"></span><span class="@num-delta"></span></div><div class="@num-big"><span></span><i>h</i><span></span><i>min</i></div><p class="@num-say">of daylight in Aarhus</p>
    <div class="@num-year" data-rb-nodrag role="slider" tabindex="0" aria-label="Day of the year" aria-valuemin="1" aria-valuemax="365"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="@num-day" d="M${edge(1).join("L")}L${edge(-1).reverse().join("L")}Z"/></svg><i class="@num-at"></i><p><span>Jan</span><span>${hint("Move along the year", "Drag along the year")}</span><span>Dec</span></p></div></div>`);
  const q = (s) => root.querySelector(C(s));
  const [hEl, mEl] = q("@num-big").querySelectorAll("span"), hh = odometer(hEl, 2, gsap), mm = odometer(mEl, 2, gsap, true), lab = q("@num-lab"), delta = q("@num-delta"), year = q("@num-year"), at = q("@num-at");
  const o = { d: today }; let touched = false, shownDay = -1, k = 0;
  const att = ctl();
  function paint(animate = true) {
    const d = clamp(Math.round(o.d), 0, 364); at.style.left = ((o.d + 0.5) / YEAR) * 100 + "%";
    if (d === shownDay) return; shownDay = d;
    const m = Math.round(minutes(d)), c = Math.round((minutes(d) - minutes((d + 364) % 365)) * 60), a = Math.abs(c);
    hh.set(Math.floor(m / 60), animate, 0.3); mm.set(m % 60, animate, 0.3);
    lab.textContent = d === today ? `Today, ${name(d)}` : name(d);
    delta.textContent = a < 8 ? "Same as the day before" : `${c > 0 ? "+" : "−"}${a >= 60 ? Math.floor(a / 60) + " min " : ""}${a % 60} s on the day before`;
    year.setAttribute("aria-valuenow", d + 1); year.setAttribute("aria-valuetext", `${name(d)}, ${Math.floor(m / 60)} hours ${m % 60} minutes`);
  }
  const go = (d, dur = 1.6) => gsap.to(o, { d, duration: reduced ? 0 : dur, ease: "inOut", overwrite: true, onUpdate: paint });
  const scrub = (e) => { touched = true; att.clear(); gsap.killTweensOf(o); const l = local(e, year); o.d = clamp((l.x / l.w) * YEAR, 0, 364.4); paint(); };
  year.addEventListener("pointerdown", (e) => { year.setPointerCapture(e.pointerId); scrub(e); });
  year.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) scrub(e); });
  year.addEventListener("keydown", (e) => { const v = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key]; if (!v) return; e.preventDefault(); touched = true; att.clear(); o.d = clamp(Math.round(o.d) + v, 0, 364); paint(); });
  paint(false);
  const stops = [171, 354, 79, today];
  return { start() { if (!touched) att.every(3000, () => go(stops[k++ % stops.length])); }, stop() { att.clear(); } };
};

/* ---------------- States: empty, loading and lost, each with a way on ---------------- */
DEMOS.states = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@st"><div class="@st-tabs" role="radiogroup" aria-label="State" data-rb-nodrag>${["Empty", "Loading", "Lost"].map((t) => `<button type="button" role="radio" aria-checked="false">${t}</button>`).join("")}</div>
    <section class="@st-empty"><div class="@st-frame"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M16 74h88M26 74V20h68v54M26 60l20-18 16 14 12-10 20 16"/></svg>${pic("heron")}</div><p>Nothing saved yet.</p><button type="button" data-rb-nodrag>Save your first picture</button></section>
    <section class="@st-load"><div class="@st-frame">${pic("ridge")}<div class="@st-tiles" aria-hidden="true">${"<i></i>".repeat(24)}</div></div><p><b class="@st-pc"></b><span>of 24 pieces are here</span></p></section>
    <section class="@st-lost" data-rb-nodrag><canvas class="@fall-c" aria-hidden="true"></canvas><div class="@st-msg"><p>This page is gone.</p><button type="button">Back to the pictures</button></div></section></div>`);
  const q = (s) => root.querySelector(C(s));
  const tabs = [...q("@st-tabs").children], views = [q("@st-empty"), q("@st-load"), q("@st-lost")], [empty, , lost] = views, add = empty.querySelector("button"), pcs = [...q("@st-tiles").children], odo = odometer(q("@st-pc"), 2, gsap), leave = lost.querySelector("button");
  let cur = -1, touched = false, live = false;
  const att = ctl(), job = ctl(), fall = falling(lost, lost.querySelector("canvas"), lost.querySelector(C("@st-msg")));
  const order = pcs.map((_, i) => i).sort((a, b) => ((a * 7) % 24) - ((b * 7) % 24));
  function save(on) { empty.classList.toggle("is-full", on); empty.querySelector("p").textContent = on ? "One picture saved." : "Nothing saved yet."; add.textContent = on ? "Take it out again" : "Save your first picture"; }
  add.addEventListener("click", () => save(!empty.classList.contains("is-full")));
  leave.addEventListener("click", () => { touched = true; att.clear(); show(0); });
  function load() { // it only ever counts up, and each step is a piece you can see
    pcs.forEach((p) => p.classList.remove("is-in")); odo.set(0, false);
    if (reduced) { pcs.forEach((p) => p.classList.add("is-in")); return odo.set(24, false); }
    let n = 0; const step = () => { if (n === 24) return; pcs[order[n++]].classList.add("is-in"); odo.set(n); job.after([90, 60, 340, 70, 180, 50][n % 6], step); }; job.after(400, step);
  }
  function show(i) {
    if (i === cur) return; cur = i; job.clear(); fall.stop();
    tabs.forEach((t, k) => { t.classList.toggle("is-on", k === i); t.setAttribute("aria-checked", k === i); }); views.forEach((v, k) => v.classList.toggle("is-on", k === i));
    if (i === 0) save(false); if (i === 1) load(); if (i === 2 && live) fall.start();
  }
  tabs.forEach((t, i) => t.addEventListener("click", () => { touched = true; att.clear(); show(i); }));
  touch(root, () => { touched = true; att.clear(); });
  show(2);
  const loop = () => { if (touched) return; const n = (cur + 1) % 3; show(n); if (n === 0) att.after(1700, () => !touched && save(true)); att.after([4200, 5200, 5600][n], loop); };
  return { start() { live = true; if (cur === 2) fall.start(); if (cur === 1) load(); if (!touched) att.after(5000, loop); }, stop() { live = false; att.clear(); job.clear(); fall.stop(); } };
};
/** 4s and 0s drop into box and pile up; they rest on `floor` (an element in it) too, so they never cover its words. */
function falling(box, cv, floor) {
  const g = cv.getContext("2d"); let W = 0, H = 0, R = 16, dpr = 1, bodies = [], rock = null, ptr = null, t0 = 0, drain = false, lastSpawn = 0, ink = "#f1eee6", acc = "#c8ff2e";
  const run = ctl();
  const MAX = 46;
  function size() {
    W = box.offsetWidth; H = box.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
    const cs = getComputedStyle(box); ink = cs.getPropertyValue("--b").trim() || ink; acc = cs.getPropertyValue("--pop").trim() || acc;
    cv.width = W * dpr; cv.height = H * dpr; R = Math.max(14, Math.min(W, H) * 0.075); rock = rel(floor, box);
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
        // the words are a solid block: a digit that touches it is pushed out along the shortest way
        const cx = clamp(b.x, rock.x, rock.x + rock.w), cy = clamp(b.y, rock.y, rock.y + rock.h), ex = b.x - cx, ey = b.y - cy, e2 = ex * ex + ey * ey;
        if (!drain && e2 < R * R) {
          if (e2 > 0) { const e = Math.sqrt(e2), vn = (b.vx * ex + b.vy * ey) / e; b.x = cx + (ex / e) * R; b.y = cy + (ey / e) * R; if (vn < 0) { b.vx -= 1.3 * vn * ex / e; b.vy -= 1.3 * vn * ey / e; } b.vx += Math.sign(b.x - rock.x - rock.w / 2) * 4; }
          else { b.y = rock.y - R; b.vy = 0; }
        }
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
      if (box.offsetWidth !== W || box.offsetHeight !== H || !rock) { size(); draw(); }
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
}

/* ---------------- Onboarding: draw a zero to begin ---------------- */
DEMOS.draw = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@draw" data-rb-nodrag><svg class="@draw-svg" aria-hidden="true"><circle class="@draw-guide"/><path class="@draw-path"/></svg>
    <p class="@draw-q">Draw a circle to begin</p><p class="@draw-a"><b>That's the whole gesture.</b><span>You'll draw it again to start every project.</span></p></div>`);
  const q = (s) => root.querySelector(C(s));
  const box = q("@draw"), svg = q("@draw-svg"), guide = q("@draw-guide"), path = q("@draw-path"), prompt = q("@draw-q"), ans = q("@draw-a");
  let pts = [], drawing = false, touched = false, busy = false;
  const att = ctl();
  const d = (p) => p.length ? "M" + p.map((x) => x[0].toFixed(1) + " " + x[1].toFixed(1)).join("L") : "";
  function layout() { const W = box.offsetWidth, H = box.offsetHeight; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); guide.setAttribute("cx", W / 2); guide.setAttribute("cy", H * 0.47); guide.setAttribute("r", Math.min(W, H) * 0.26); }
  function reset() { pts = []; path.setAttribute("d", ""); gsap.set(path, { opacity: 1 }); box.classList.remove("is-ok"); prompt.textContent = "Draw a circle to begin"; gsap.set(ans, { opacity: 0, y: 8 }); gsap.set(prompt, { opacity: 1 }); busy = false; }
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
      while (pts.length < o.t * 60) { const a = -Math.PI / 2 - 0.3 + (pts.length / 60) * Math.PI * 2.05, w = 1 + 0.08 * Math.sin(a * 3 + 1); pts.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * r * w * 0.96]); } // the same circle at any frame rate
      if (!touched) path.setAttribute("d", d(pts));
    }, onComplete() { if (!touched) judge(); } });
  };
  requestAnimationFrame(() => { layout(); reset(); });
  return { start() { layout(); if (!touched && !busy) att.after(900, ghost); }, stop() { att.clear(); } };
};

/* ---------------- Logos: the mark in liquid chrome, with a drop that follows you ---------------- */
DEMOS.logo = (root) => {
  const gsap = kit();
  root.innerHTML = X(`<div class="@logo" data-rb-nodrag><div class="@bg-hole"></div><canvas class="@logo-cv" role="img" aria-label="The Taste Atlas mark in liquid chrome"></canvas><p class="@logo-hint">${hint("Lead the drop", "Drag the drop")}</p></div>`);
  const box = root.querySelector(C("@logo")), copy = copier(box.firstElementChild, root.querySelector("canvas"));
  const home = [0.56, -0.5], s = { x: home[0], y: home[1] }, goal = { x: home[0], y: home[1] }, cs = getComputedStyle(root);
  const rgb = (n) => { const h = cs.getPropertyValue(n).trim(); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  let t = null, live = false, hover = false;
  box.addEventListener("pointermove", (e) => { hover = true; const l = local(e, box), k = 2.12 / Math.min(l.w, l.h); goal.x = (l.x - l.w / 2) * k; goal.y = (l.h / 2 - l.y) * k; });
  box.addEventListener("pointerleave", () => (hover = false));
  const uniforms = (time) => {
    if (!hover) { const a = time * 0.55; goal.x = 0.5 * Math.cos(a) + 0.12; goal.y = -0.34 + 0.34 * Math.sin(a * 1.7); }
    s.x += (goal.x - s.x) * 0.07; s.y += (goal.y - s.y) * 0.07;
    return { DROP: [s.x, s.y], C0: rgb("--k2"), C1: rgb("--b"), C2: rgb("--pop") };
  };
  return {
    start() { if (live) return; live = true; copy.begin(); if (!t) t = tile(box.firstElementChild, "chrome-mark", { box: copy.box, after: (d) => live && copy.take(d), uniforms }); t.pause(false); },
    stop() { if (!live) return; live = false; t?.pause(true); },
    dispose() { t?.dispose(); t = null; },
  };
};
