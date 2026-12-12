// Velocity Ribbon: a horizontal track of DOM cards that lean, stretch and split with speed, coast on release,
// then spring-land the nearest card in the centre. Shared by the elements and styles sections.
//
// createRibbon(el, { items, render(item, i) -> HTMLElement, kind, cardWidth, gap, loop, start, intro, varTarget,
//                    label, onFocus(i), onSettle(i, { user }), onSelect(i, slot), onVelocity(v, vs) })
//   -> { focus(i, animate = true), refresh(), destroy(), get index, get velocity, slots, el }
//
// Exposes on varTarget (default el): --v (0..1 eased speed), --vs (-1..1 signed, + = content moving left) and the
// class .is-moving while it moves. Inside a card, .rb-split gets a bounded chromatic split; titles can map
// --v to an axis, e.g. font-variation-settings: "wdth" calc(70 + var(--v) * 80).
// Slots get .is-focus (nearest the centre) and .is-settled (focused and at rest). Elements marked
// [data-rb-nodrag] inside the focused card don't start a drag; side cards are inert to the pointer (a click focuses).
// Keys when the ribbon itself is focused: ArrowLeft/Right, Home/End, Enter/Space selects. A window CustomEvent
// "atlas:focus" with detail { kind, index } focuses item `index` when kind matches.
import { onFrame, reduced, lenis } from "./motion.js";
import "../styles/ribbon.css";

/** Release speed from the last ~80 ms of samples; a finger that stopped before lifting gives zero. */
function releaseVelocity(win = 80) {
  let s = [];
  return {
    reset() { s = []; },
    add(v, t) { s.push([t, v]); while (s.length > 2 && t - s[0][0] > win * 2.5) s.shift(); },
    release(t) {
      let w = s.filter((x) => t - x[0] <= win);
      // slow devices deliver sparse moves: fall back to the last two samples if the finger was still moving
      if (w.length < 2) { if (s.length < 2 || t - s[s.length - 1][0] > 50) return 0; w = s.slice(-2); }
      const a = w[0], b = w[w.length - 1];
      if ((b[0] - a[0]) / 1000 <= 0.004) return 0;
      let n = 0, mt = 0, mv = 0; for (const [ti, vi] of w) { n++; mt += ti; mv += vi; } mt /= n; mv /= n;
      let num = 0, den = 0; for (const [ti, vi] of w) { num += (ti - mt) * (vi - mv); den += (ti - mt) ** 2; }
      const v = den > 0 ? (num / den) * 1000 : 0;
      const gap = t - b[0];
      return gap > 40 ? v * Math.max(0, 1 - (gap - 40) / win) : v;
    },
  };
}

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const IGNORE_KEYS = "input, textarea, select, [contenteditable], [data-rb-keys]";

export function createRibbon(el, opts) {
  const {
    items, render, kind, onFocus, onSettle, onSelect, onVelocity,
    cardWidth = 420, gap = 28, start = 0, intro = true, varTarget = el, label = "Carousel",
  } = opts;
  const n = items.length;
  const ac = new AbortController();
  const on = (t, ev, fn, o = {}) => t.addEventListener(ev, fn, { signal: ac.signal, ...o });

  el.classList.add("rb");
  el.tabIndex = 0;
  el.setAttribute("role", "region");
  el.setAttribute("aria-roledescription", "carousel");
  el.setAttribute("aria-label", label);
  const track = document.createElement("div");
  track.className = "rb-track";
  el.append(track);
  const slots = items.map((item, i) => {
    const s = document.createElement("div");
    s.className = "rb-slot";
    s.setAttribute("role", "group");
    s.setAttribute("aria-roledescription", "slide");
    s.setAttribute("aria-label", `${i + 1} of ${n}`);
    s.dataset.index = i;
    const card = render(item, i);
    card.classList.add("rb-card");
    s.append(card);
    track.append(s);
    return s;
  });

  // ---------- layout (cached; never read inside the frame loop) ----------
  let W = 0, cw = 0, step = 1, loop = false;
  const measure = () => {
    W = el.clientWidth || innerWidth;
    cw = typeof cardWidth === "function" ? cardWidth(W) : cardWidth;
    step = cw + gap;
    loop = opts.loop ?? n * step > W + 3 * step;
    for (const s of slots) s.style.width = cw + "px";
    el.style.setProperty("--rb-w", cw + "px");
  };

  // ---------- state ----------
  // pos: px the track has travelled; card k is centred when pos = k * step.
  let pos = (start - (intro && !reduced ? 3.4 : 0)) * step, prev = null, mom = 0, tgt = 0, mode = "idle", vel = 0;
  let dragging = false, userTurn = false, kfr = 3.2, focused = -1, settledAt = -1, introPending = intro && !reduced;
  const OM = (2 * Math.PI) / 0.62, ZETA = 0.86; // a firm spring with a whisper of overshoot
  const minPos = () => 0, maxPos = () => (n - 1) * step;
  const vt = releaseVelocity();

  const indexAt = (p) => (loop ? mod(Math.round(p / step), n) : clamp(Math.round(p / step), 0, n - 1));

  let coastT = null;
  function startSpring(v, forced = null) {
    if (reduced) { pos = Math.round(pos / step) * step; if (!loop) pos = clamp(pos, minPos(), maxPos()); mom = 0; mode = "idle"; kick(); return; }
    if (forced !== null) { tgt = forced; mom = v; mode = "spring"; kick(); return; }
    let t = Math.round((pos + v / kfr) / step) * step;
    // land ahead of the motion so the spring never has to reverse a flick
    if (Math.abs(v) > 1) { const s = Math.sign(v), need = Math.abs(v) / OM * 0.6; while ((t - pos) * s < need) t += s * step; }
    if (!loop) t = clamp(t, minPos(), maxPos());
    tgt = t; mom = v; mode = "spring"; kick();
  }
  function release(v, touch) {
    kfr = touch ? 2.0 : 3.2;
    if (reduced || Math.abs(v) < 320) return startSpring(reduced ? 0 : v);
    // pick the card the throw would reach, then tune the friction so the coast ends exactly on it:
    // the spring takes over at matching speed and never has to re-accelerate
    let t = Math.round((pos + v / kfr) / step) * step;
    if (!loop) t = clamp(t, minPos(), maxPos());
    const d = t - pos;
    if (Math.sign(d) !== Math.sign(v) || Math.abs(d) < step * 0.25) return startSpring(v);
    kfr = clamp(v / d, 1.2, 9);
    coastT = t; mom = v; mode = "coast"; kick();
  }

  // ---------- pointer ----------
  let downX = 0, lastX = 0, pid = null, moved = false, ptype = "mouse", suppressClick = false;
  on(el, "pointerdown", (e) => {
    if (e.button !== 0) return;
    const slot = e.target.closest(".rb-slot");
    if (slot && slot.classList.contains("is-focus") && e.target.closest("[data-rb-nodrag], input, textarea, select")) return;
    dragging = true; moved = false; suppressClick = false; ptype = e.pointerType; pid = e.pointerId; coastT = null;
    downX = lastX = e.clientX; mom = 0; mode = "drag"; introPending = false;
    vt.reset(); vt.add(pos, e.timeStamp); kick();
  });
  on(el, "pointermove", (e) => {
    if (!dragging || e.pointerId !== pid) return;
    let dx = e.clientX - lastX; lastX = e.clientX;
    if (!moved && Math.abs(e.clientX - downX) > 6) {
      moved = true; suppressClick = true; userTurn = true;
      try { el.setPointerCapture(pid); } catch {}
      el.classList.add("is-dragging");
    }
    if (!moved) return;
    if (!loop && (pos < minPos() || pos > maxPos())) dx *= 0.32; // rubber band past the ends
    pos -= dx;
    vt.add(pos, e.timeStamp); kick();
  });
  const end = (e) => {
    if (!dragging || (e.pointerId != null && e.pointerId !== pid)) return;
    dragging = false; el.classList.remove("is-dragging");
    if (!moved) { mode = "idle"; startSpring(0); return; }
    release(vt.release(e.timeStamp ?? performance.now()), ptype !== "mouse");
  };
  on(el, "pointerup", end); on(el, "pointercancel", end); on(el, "lostpointercapture", end);
  on(el, "click", (e) => {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; return; }
    const slot = e.target.closest(".rb-slot");
    if (!slot) return;
    const i = +slot.dataset.index;
    if (slot.classList.contains("is-focus")) {
      if (e.target.closest("[data-rb-nodrag], button, a, input, textarea, select, label")) return;
      onSelect?.(i, slot);
    } else { userTurn = true; focus(i); }
  }, { capture: true });
  on(el, "dragstart", (e) => e.preventDefault());

  // ---------- wheel: horizontal trackpad and shift-wheel; vertical wheel keeps scrolling the page ----------
  let wheelT = 0;
  on(el, "wheel", (e) => {
    let d = 0;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1) d = e.deltaX;
    else if (e.shiftKey) d = e.deltaY || e.deltaX;
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    if (e.deltaMode === 1) d *= 16;
    introPending = false; userTurn = true;
    if (!loop && (pos < minPos() || pos > maxPos())) d *= 0.3;
    pos += d; mom = 0; mode = "wheel"; kick();
    clearTimeout(wheelT);
    wheelT = setTimeout(() => { if (!dragging && mode === "wheel") startSpring(vel * 0.35); }, 110);
  }, { passive: false });

  // ---------- keys ----------
  on(el, "keydown", (e) => {
    if (e.target.closest?.(IGNORE_KEYS)) return;
    const self = e.target === el;
    let d = 0;
    if (e.key === "ArrowRight") d = 1; else if (e.key === "ArrowLeft") d = -1;
    else if (self && e.key === "Home") { e.preventDefault(); userTurn = true; return focus(0); }
    else if (self && e.key === "End") { e.preventDefault(); userTurn = true; return focus(n - 1); }
    else if (self && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return onSelect?.(focused, slots[focused]); }
    if (!d) return;
    e.preventDefault(); introPending = false; userTurn = true;
    const base = mode === "spring" ? tgt : Math.round(pos / step) * step;
    let t = base + d * step;
    t = clamp(t, pos - 2 * step, pos + 2 * step);
    t = Math.round(t / step) * step;
    if (!loop) t = clamp(t, minPos(), maxPos());
    if (reduced) { pos = t; mode = "idle"; kick(); return; }
    tgt = t; mode = "spring"; kick();
  });
  // tabbing into a side card's controls brings that card to the centre
  on(el, "focusin", (e) => {
    const slot = e.target.closest?.(".rb-slot");
    if (slot && !slot.classList.contains("is-focus")) { userTurn = true; focus(+slot.dataset.index); }
  });

  // ---------- public focus ----------
  function focus(i, animate = true) {
    i = clamp(i | 0, 0, n - 1);
    introPending = false;
    const base = Math.round(pos / step);
    let diff = i - mod(base, n);
    if (loop) { if (diff > n / 2) diff -= n; if (diff < -n / 2) diff += n; } else diff = i - base;
    const t = (base + diff) * step;
    if (!animate || reduced) { pos = t; mom = 0; mode = "idle"; vel = 0; prev = null; kick(); return; }
    tgt = t; mom = mode === "spring" || mode === "coast" ? mom : 0; mode = "spring"; kick();
  }
  on(window, "atlas:focus", (e) => {
    const d = e.detail || {};
    if (!kind || d.kind !== kind || d.index == null) return;
    userTurn = true;
    const r = el.getBoundingClientRect();
    const away = r.bottom < 0 || r.top > innerHeight;
    if (away && lenis) { lenis.scrollTo(el, { offset: -Math.max(0, (innerHeight - r.height) / 2), duration: 1.2, onComplete: () => focus(d.index) }); }
    else focus(d.index);
  });

  // ---------- frame ----------
  let unhook = null, visible = true, lastV = -1, lastVs = 0, moving = false;
  const slotState = slots.map(() => ({ hidden: false }));
  function kick() { if (!unhook && visible) unhook = onFrame(frame); }
  function sleep() { if (unhook) { unhook(); unhook = null; } }

  function settle() {
    const u = userTurn; userTurn = false;
    if (settledAt === focused) return;
    settledAt = focused;
    slots.forEach((s, k) => s.classList.toggle("is-settled", k === focused));
    onSettle?.(focused, { user: u });
  }

  function frame(now, dtMs) {
    const dt = Math.min(0.05, Math.max(0.001, dtMs / 1000));
    if (mode === "coast") {
      pos += mom * dt; mom *= Math.exp(-dt * kfr);
      if (!loop && (pos < minPos() - 40 || pos > maxPos() + 40)) { coastT = null; startSpring(mom * 0.4); }
      else if (Math.abs(mom) < 260 || (coastT !== null && (coastT - pos) * Math.sign(mom) < 2)) { const t = coastT; coastT = null; startSpring(mom, t); }
    } else if (mode === "spring") {
      const sub = 4, h = dt / sub;
      for (let k = 0; k < sub; k++) { mom += (-OM * OM * (pos - tgt) - 2 * ZETA * OM * mom) * h; pos += mom * h; }
      if (Math.abs(pos - tgt) < 0.3 && Math.abs(mom) < 6) { pos = tgt; mom = 0; mode = "idle"; }
    }
    if (prev !== null) { const raw = (pos - prev) / dt; vel += (raw - vel) * Math.min(1, dt * 11); }
    prev = pos;
    const still = !dragging && mode === "idle" && Math.abs(vel) < 4;
    if (still) vel = 0;
    draw();
    if (still) { prev = null; settle(); sleep(); }
  }

  function draw() {
    const raw = reduced ? 0 : clamp(vel / 2100, -1, 1);
    const a = Math.abs(raw), ea = 1 - (1 - a) * (1 - a);
    const vs = Math.sign(raw) * ea;
    if (Math.abs(ea - lastV) > 0.002 || (ea === 0 && lastV !== 0)) {
      varTarget.style.setProperty("--v", ea.toFixed(3));
      varTarget.style.setProperty("--vs", vs.toFixed(3));
      lastV = ea; lastVs = vs;
      onVelocity?.(ea, vs);
    }
    const isMoving = ea > 0.02;
    if (isMoving !== moving) { moving = isMoving; varTarget.classList.toggle("is-moving", moving); el.classList.toggle("is-moving", moving); }

    const half = W / 2, total = n * step;
    const lean = vs * 12, sx = 1 + ea * 0.2, sy = 1 - ea * 0.07, bend = 96 * vs;
    for (let k = 0; k < n; k++) {
      let x = k * step - pos;
      if (loop) x = mod(x + total / 2, total) - total / 2;
      const st = slotState[k], s = slots[k];
      const off = Math.abs(x) > half + cw * 1.2;
      if (off) { if (!st.hidden) { st.hidden = true; s.style.visibility = "hidden"; } continue; }
      if (st.hidden) { st.hidden = false; s.style.visibility = ""; }
      const d = Math.abs(x / step), f = Math.max(0, 1 - d);
      const nx = x / half;
      const y = bend * (nx * nx - 0.3);
      const base = 0.9 + 0.1 * f;
      // the leading card stretches most; cards further out lag a little (feels like a cloth, not a plank)
      const lag = 1 - Math.min(0.35, d * 0.08);
      s.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) skewX(${(-lean * lag).toFixed(2)}deg) scale(${(base * (1 + (sx - 1) * lag)).toFixed(4)},${(base * sy).toFixed(4)})`;
      s.style.opacity = (0.5 + 0.5 * f).toFixed(3);
    }
    const idx = indexAt(pos);
    if (idx !== focused) {
      if (focused >= 0) { slots[focused].classList.remove("is-focus", "is-settled"); }
      focused = idx; settledAt = -1;
      slots[idx].classList.add("is-focus");
      onFocus?.(idx);
    }
  }

  // ---------- visibility, resize, intro ----------
  const io = new IntersectionObserver((es) => {
    const e = es[es.length - 1];
    visible = e.isIntersecting;
    if (visible) {
      if (introPending && e.intersectionRatio > 0.2) { introPending = false; tgt = start * step; mom = 0; mode = "spring"; }
      kick();
    } else sleep();
  }, { threshold: [0, 0.2, 0.5] });
  io.observe(el);
  let lastW = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === lastW) return;
    lastW = el.clientWidth;
    const f = pos / step, t = tgt / step;
    measure();
    pos = (mode === "idle" ? Math.round(f) : f) * step; tgt = t * step;
    prev = null; kick(); draw();
  });
  ro.observe(el);
  measure();
  draw();

  return {
    el, slots,
    focus,
    refresh() { measure(); draw(); },
    get index() { return focused; },
    get velocity() { return lastVs; },
    destroy() {
      ac.abort(); io.disconnect(); ro.disconnect(); sleep(); clearTimeout(wheelT);
      el.classList.remove("rb", "is-moving", "is-dragging"); track.remove();
      varTarget.style.removeProperty("--v"); varTarget.style.removeProperty("--vs");
    },
  };
}
