// The barrel: a strip of cards wrapped on a cylinder (src/shaders-site/barrel.frag on the page canvas).
// Drag or flick it, scroll it sideways, rest the pointer near an edge to let it drift that way; it settles on a card.
// The card at rest is 1:1 with a DOM card the caller lays over the centre (the front face flattens as it lands), so
// live content can run on it.
//
//   const b = createBarrel(el, { count, card: () => ({ w, h, gap }), draw(ctx, i, w, h), onFocus, onSettle, onSelect })
//   b.focus(i, animate)  b.index  b.redraw()  b.pause(v)  b.destroy()
import { gsap, onFrame, reduced } from "./motion.js";
import { tile, refresh, pixelRatio } from "./stage.js";

const COLS = 5;          // cards per texture row
const CURVE = 1.22;      // half the arc the viewport sees, radians
const COAST = 3.4;       // a flick travels about v / COAST px before it lands
const DRIFT = 900;       // edge drift speed, px/s
const DWELL = 180;       // ms the pointer rests near an edge before the drift starts
// controls inside the cards keep their own pointer: no drag, no select ([data-rb-nodrag] is what the demos use).
// [data-barrel-noselect] areas drag the barrel but a tap there does not select the card.
const NODRAG = "[data-barrel-nodrag], [data-rb-nodrag], button, a[href], input, textarea, select, [contenteditable]";

export function createBarrel(el, { count: N, card, draw, ground = () => "#000000", label = "", varTarget = el, onFocus, onSettle, onSelect, onHover }) {
  el.classList.add("barrel");
  el.tabIndex = 0;
  el.setAttribute("role", "listbox");
  el.setAttribute("aria-label", label);
  el.dataset.cursor = "Drag";
  const glEl = document.createElement("div");
  glEl.className = "barrel-gl";
  glEl.setAttribute("aria-hidden", "true");
  el.prepend(glEl);

  let C = card(), TS = 2, BG = [0, 0, 0];
  const pitch = () => C.w + C.gap;
  const tex = document.createElement("canvas");
  const ctx = tex.getContext("2d");
  // The texture is drawn at the canvas's own pixel ratio, so the front card samples it 1:1 (crisp, and a quarter
  // of the memory a fixed 2x atlas took); the sides are minified through mipmaps.
  function paint() {
    C = card();
    const g = /^#([0-9a-f]{6})$/i.exec(String(ground()).trim());
    BG = g ? [0, 2, 4].map((i) => parseInt(g[1].slice(i, i + 2), 16) / 255) : [0, 0, 0];
    TS = Math.max(1, pixelRatio() || 1);
    tex.width = Math.ceil(COLS * C.w * TS);
    tex.height = Math.ceil(Math.ceil(N / COLS) * C.h * TS);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, tex.width, tex.height);
    for (let i = 0; i < N; i++) {
      ctx.save();
      ctx.translate((i % COLS) * C.w * TS, Math.floor(i / COLS) * C.h * TS);
      ctx.scale(TS, TS);
      ctx.beginPath(); ctx.rect(0, 0, C.w, C.h); ctx.clip();
      draw(ctx, i, C.w, C.h);
      ctx.restore();
    }
  }
  paint();

  // ---------- state ----------
  // pos: strip px under the centre. target: where it is landing (null while dragged or drifting); glide: the curve there.
  let pos = 0, vel = 0, target = 0, glide = null, flat = 1, dragging = false, held = false, paused = false;
  let hov = -1, idx = 0, settled = false, inView = false, intro = null;
  let edgeWant = 0, edgeAt = 0, edge = 0, edgeBlock = false, ptr = null;
  let size = [1, 1];
  const t = tile(glEl, "barrel", {
    texture: tex, mipmap: true,
    uniforms: () => ({
      POS: pos, VEL: vel, PITCH: pitch(), CARD: [C.w, C.h], NC: N, COLS,
      TEXSZ: [tex.width, tex.height], TCARD: [C.w * TS, C.h * TS],
      CSSZ: size, HOV: hov, CURVE, FLAT: flat, BG,
    }),
  });
  // the shader works in CSS px; the stage renders at its own pixel ratio
  const ro = new ResizeObserver(() => { size = [glEl.clientWidth || 1, glEl.clientHeight || 1]; });
  ro.observe(glEl);
  size = [glEl.clientWidth || 1, glEl.clientHeight || 1];
  const stopIntro = () => { if (intro) { intro.kill(); land(vel); } intro = false; };

  const wrap = (i) => ((i % N) + N) % N;
  const nearest = () => Math.round(pos / pitch());
  function setIndex(k) {
    const i = wrap(k);
    if (i === idx) return;
    idx = i;
    onFocus?.(i);
  }
  function settle(on) {
    if (settled === on) return;
    settled = on;
    el.classList.toggle("is-settled", on);
    el.classList.toggle("is-moving", !on);
    if (ptr) cursorAt(ptr.x, ptr.y);
    if (on) onSettle?.(idx);
  }
  /**
   * Glide to strip position `to`, leaving at speed v and arriving at rest: a cubic Hermite curve. When v points at
   * the target and T = 3·distance / v it is exactly a cubic ease-out that starts at the release speed, so a flick
   * only ever slows down and lands without an exponential crawl.
   */
  function glideTo(to, v = 0, T = 0) {
    const D = to - pos;
    target = to;
    if (Math.abs(D) < 0.5 && Math.abs(v) < 30) { pos = to; glide = null; return; }
    if (!T) T = Math.sign(v) === Math.sign(D) && Math.abs(v) > 60 ? 3 * Math.abs(D) / Math.abs(v) : 0.34 + Math.abs(D) / 2400;
    T = Math.max(0.3, Math.min(1.25, T));
    glide = { p0: pos, D, m0: v * T, T, t0: performance.now() };
  }
  /** A release at speed v: land on the card it would coast to. */
  function land(v) {
    const P = pitch();
    v = Math.max(-9000, Math.min(9000, v));
    glideTo(Math.round((pos + v / COAST) / P) * P, v);
  }

  // ---------- the cylinder's mapping (mirrors barrel.frag): screen offset from the centre -> strip offset ----------
  function stripOff(dx) {
    const half = (size[0] || el.clientWidth) / 2, F = flat * (C.w / 2 + 2), sc = Math.sin(CURVE), rad = (half - F) / sc;
    const a = Math.max(0, Math.abs(dx) - F), th = Math.asin(Math.min(0.999, a / rad));
    return Math.sign(dx) * (Math.min(Math.abs(dx), F) + th * rad);
  }
  let rect = el.getBoundingClientRect();
  const xs = (clientX) => pos + stripOff(clientX - rect.left - rect.width / 2);
  const cardUnder = (clientX) => Math.round(xs(clientX) / pitch());

  // ---------- physics, one step per frame ----------
  let last = performance.now(), lastV = "", dragV = 0, prevPos = 0;
  const off = onFrame(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!inView || paused) return;
    if (!intro) {
      const P = pitch();
      const e0 = edge;
      edge = edgeWant && !edgeBlock && !dragging && !held && !reduced && now - edgeAt > DWELL ? edgeWant : 0;
      if (!e0 !== !edge && ptr) cursorAt(ptr.x, ptr.y);
      if (dragging || held) {
        // pos follows the pointer (see pointermove); the speed is measured for the shader and the release
        dragV += ((pos - prevPos) / Math.max(dt, 1e-3) - dragV) * Math.min(1, dt * 18);
        vel = dragV;
      } else if (edge) {
        // resting near an edge lets it drift, like the atlas barrel marquee
        vel += (edge * DRIFT - vel) * Math.min(1, dt * 2.4);
        pos += vel * dt; target = null; glide = null;
      } else {
        if (target === null) land(vel);
        if (glide && !reduced) {
          const g = glide, u = Math.min(1, (now - g.t0) / 1000 / g.T), u2 = u * u, u3 = u2 * u;
          pos = g.p0 + g.D * (3 * u2 - 2 * u3) + g.m0 * (u3 - 2 * u2 + u);
          vel = (g.D * (6 * u - 6 * u2) + g.m0 * (3 * u2 - 4 * u + 1)) / g.T;
          if (u >= 1) { glide = null; pos = target; vel = 0; }
        } else { pos = target; vel = 0; glide = null; }
      }
      // the front flattens while it lands and bows again once it moves
      const want = !dragging && !held && !edge && target !== null && Math.abs(target - pos) < 0.3 * P && Math.abs(vel) < 700 ? 1 : 0;
      flat = reduced ? want : flat + (want - flat) * (1 - Math.exp(-dt * (want ? 11 : 14)));
      if (Math.abs(flat - want) < 0.004) flat = want;
      if (dragging && down) pos = down.grab - stripOff(down.cx - rect.left - rect.width / 2); // keep the grabbed point under the pointer as the face bows
      prevPos = pos;
    }
    setIndex(nearest());
    settle(!dragging && !held && !edge && !intro && target !== null && pos === target && flat === 1);
    const vv = Math.min(1, Math.abs(vel) / 2400).toFixed(2);
    if (vv !== lastV) { for (const t of [].concat(varTarget)) t.style.setProperty("--v", vv); lastV = vv; }
  });

  // ---------- pointer ----------
  function cursorAt(x, y, under = ptr?.el) {
    const over = y > rect.top && y < rect.bottom && x > rect.left && x < rect.right;
    let c = "Drag";
    if (over) {
      const k = cardUnder(x);
      c = edge ? (edge < 0 ? "←" : "→") : k !== nearest() ? "Spin" : !settled ? "Drag" : under?.closest?.(NODRAG) ? "" : under?.closest?.("[data-barrel-noselect]") ? "Drag" : "Open";
    }
    if (el.dataset.cursor !== c) el.dataset.cursor = c;
  }
  let down = null, samples = [];
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || paused || e.target.closest(NODRAG)) return;
    rect = el.getBoundingClientRect();
    stopIntro();
    // a touch catches it mid-spin (at rest it stays put, so a press on the front card still opens it)
    held = !settled; edgeBlock = true;
    if (held) { vel = 0; target = null; glide = null; }
    down = { x: e.clientX, y: e.clientY, cx: e.clientX, moved: false, id: e.pointerId, grab: 0, caught: held };
    prevPos = pos; dragV = 0;
  });
  addEventListener("pointermove", (e) => {
    ptr = { x: e.clientX, y: e.clientY, el: e.target };
    if (paused) return;
    if (down && e.pointerId === down.id) {
      const dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - down.y)) {
        down.moved = true; dragging = true; el.setPointerCapture?.(e.pointerId); el.classList.add("is-dragging");
        down.grab = xs(down.x); // the strip point that was under the pointer when it went down
      }
      down.cx = e.clientX;
      if (dragging) { pos = down.grab - stripOff(e.clientX - rect.left - rect.width / 2); samples.push([performance.now(), pos]); if (samples.length > 8) samples.shift(); }
      return;
    }
    // edge drift and hover
    rect = el.getBoundingClientRect();
    const over = e.clientY > rect.top && e.clientY < rect.bottom && e.clientX > rect.left && e.clientX < rect.right;
    const zone = Math.max(90, rect.width * 0.14), nx = e.clientX - rect.left;
    const want = !over || reduced ? 0 : nx < zone ? -(1 - nx / zone) : nx > rect.width - zone ? (1 - (rect.width - nx) / zone) : 0;
    if (want && !edgeWant) edgeAt = performance.now();
    if (!want) edgeBlock = false;
    edgeWant = want;
    const h = over ? cardUnder(e.clientX) : null;
    const hv = h === null ? -1 : wrap(h);
    if (hv !== hov) { hov = hv; onHover?.(hv); }
    cursorAt(e.clientX, e.clientY);
  }, { passive: true });
  const up = (e) => {
    if (!down || e.pointerId !== down.id) return;
    held = false;
    if (dragging) {
      const now = performance.now(), s = samples.filter(([t0]) => now - t0 < 100);
      const v = s.length > 1 && now - s.at(-1)[0] < 60 ? (s.at(-1)[1] - s[0][1]) / Math.max(8, s.at(-1)[0] - s[0][0]) * 1000 : 0;
      dragging = false; el.classList.remove("is-dragging");
      vel = v; land(v);
    } else if (down.caught) {
      land(0); // a tap that caught it mid-spin just stops it on the nearest card
    } else {
      const k = cardUnder(e.clientX);
      if (k !== nearest() || !settled) focusK(k, true);
      else if (!e.target.closest("[data-barrel-noselect]")) onSelect?.(idx, e);
      else land(0);
    }
    samples = [];
    down = null;
  };
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  el.addEventListener("pointerleave", () => { if (!down) { edgeWant = 0; if (hov !== -1) { hov = -1; onHover?.(-1); } } });
  // Sideways wheel: a mouse notch steps one card; a trackpad swipe moves the strip 1:1 and lands when it stops.
  // A burst of wheel events keeps the mode its first event set, so a fast swipe never turns into a run of notches.
  let wheelT = 0, wheelIdle = 0, wheelV = 0, notches = false;
  el.addEventListener("wheel", (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!d || paused) return;
    e.preventDefault();
    stopIntro();
    const P = pitch(), now = performance.now(), gap = now - wheelT;
    wheelT = now;
    if (gap > 160) notches = e.deltaMode === 1 || (Math.abs(d) >= 50 && Number.isInteger(d));
    if (notches) {
      const base = target !== null ? Math.round(target / P) : nearest(), k = base + Math.sign(d);
      if (Math.abs(k - pos / P) <= 3) focusK(k, true); // a free-spinning wheel never runs more than three cards ahead
      return;
    }
    held = true; target = null; glide = null;
    pos += d;
    wheelV += (d / Math.max(8, Math.min(gap, 60)) * 1000 - wheelV) * 0.5;
    clearTimeout(wheelIdle);
    wheelIdle = setTimeout(() => { held = false; land(wheelV * 0.5); wheelV = 0; }, 90);
  }, { passive: false });
  el.addEventListener("keydown", (e) => {
    if (paused) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const base = target !== null ? Math.round(target / pitch()) : nearest();
      focusK(base + (e.key === "ArrowRight" ? 1 : -1), true);
    }
    if ((e.key === "Enter" || e.key === " ") && e.target === el) { e.preventDefault(); onSelect?.(idx, e); }
  });

  function focusK(k, animate = true) {
    stopIntro();
    held = false;
    if (!animate || reduced) { pos = target = k * pitch(); glide = null; vel = 0; flat = 1; setIndex(k); return; }
    glideTo(k * pitch(), vel);
  }
  // nearest copy of card i, so a spin takes the short way round
  function focus(i, animate = true) {
    const here = target !== null ? Math.round(target / pitch()) : nearest(), d = ((wrap(i) - wrap(here) + N + N / 2) % N) - N / 2;
    focusK(here + Math.round(d), animate);
  }

  // entrance: the barrel spins in from a blur and lands on the first card
  function enter() {
    if (reduced || intro === false) return;
    const P = pitch(), o = { p: -N * 0.75 * P };
    let prev = o.p, pt = performance.now();
    flat = 0;
    intro = gsap.to(o, {
      p: 0, duration: 1.7, ease: "expo.out",
      onUpdate() { const now = performance.now(); pos = o.p; vel = (o.p - prev) / Math.max(0.001, (now - pt) / 1000); prev = o.p; pt = now; },
      onComplete() { intro = false; pos = target = 0; glide = null; vel = 0; },
    });
  }
  const io = new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    if (inView) { rect = el.getBoundingClientRect(); if (intro === null) enter(); }
    t.pause(!inView || paused);
  }, { rootMargin: "10% 0px" });
  io.observe(el);
  // the rect moves with the page; refresh it on scroll (cheap, no per-frame layout reads)
  const onScroll = () => { if (inView) rect = el.getBoundingClientRect(); };
  addEventListener("scroll", onScroll, { passive: true });

  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { const k = target !== null ? Math.round(target / pitch()) : nearest(); redraw(); pos = target = k * pitch(); glide = null; rect = el.getBoundingClientRect(); }, 150); };
  addEventListener("resize", onResize);
  function redraw() { paint(); refresh(tex); }

  return {
    el,
    focus,
    redraw,
    get index() { return idx; },
    get settled() { return settled; },
    /** Freeze it (a sheet covers it): no physics, no drift, no hover, nothing drawn. */
    pause(v = true) { paused = v; edgeWant = 0; if (v) { held = false; dragging = false; down = null; } t.pause(v || !inView); },
    destroy() { off(); io.disconnect(); ro.disconnect(); t.dispose(); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("resize", onResize); removeEventListener("scroll", onScroll); glEl.remove(); },
  };
}
