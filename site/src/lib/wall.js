// The wall: an endless field of cards (after Phantom). It wraps in both directions, so you never reach an edge.
// Drag it anywhere, flick it and it coasts; scrolling the page glides it while the section is pinned. The field is
// wrapped on a sphere seen from outside (one shared perspective, so the edges bow away like a lens), it leans with its
// speed and sinks back a little while held. It settles with the card nearest the centre exactly in the middle; that
// card is the focused one.
//
//   const w = createWall(el, { items, render(item, i, copy) → element, size: () => ({ w, h, gap }), onFocus(k), onSettle(k, cardEl), onSelect(k, cardEl) })
//   w.focus(k)  w.setItems(items)  w.index  w.visible()  w.destroy()
import { gsap, ScrollTrigger, onFrame, reduced } from "./motion.js";

const COAST = 3;        // a flick travels about v / COAST px before it lands
const PERSP = 1150;     // px, the shared perspective
const BULGE = 0.92;     // sphere radius as a share of the wall's width: smaller bows harder

export function createWall(el, { items, render, size, label = "", scrollDistance = 1.25, onFocus, onSettle, onSelect }) {
  el.classList.add("wall");
  el.tabIndex = 0;
  el.setAttribute("role", "listbox");
  el.setAttribute("aria-label", label);
  el.dataset.cursor = "Drag";
  const field = document.createElement("div");
  field.className = "wall-field";
  field.style.perspective = PERSP + "px";
  el.append(field);

  let list = items, S = size(), cols = 0, rows = 0, slots = [], WW = 0, WH = 0, VW = 0, VH = 0;
  // ox/oy: the field's offset (drag, glides); sx/sy: the part the page scroll adds while pinned
  let ox = 0, oy = 0, vx = 0, vy = 0, sx = 0, sy = 0, focusK = -1, focusSlot = null, settled = false, dragging = false, held = false;
  let glide = null, inView = false, dirty = true, idle = 0, depth = 0, lean = 0, drop = 0, px = 0, py = 0;

  function layout() {
    S = size();
    VW = el.clientWidth || innerWidth; VH = el.clientHeight || innerHeight;
    const pw = S.w + S.gap, ph = S.h + S.gap, n = list.length;
    // the sphere pulls the edges in, so keep a wider ring of cards than the flat viewport needs
    const minC = Math.ceil(VW / pw) + 3, minR = Math.ceil(VH / ph) + 3;
    cols = Math.max(minC, Math.ceil(Math.sqrt(n * 1.5)));
    if (n > cols && n % cols === 0) cols++;
    rows = Math.max(minR, Math.ceil(n / cols));
    WW = cols * pw; WH = rows * ph;
    field.replaceChildren();
    const seen = new Set();
    slots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      // every item once before any repeats (an odd column count keeps repeats out of the same column)
      const k = (r * cols + c) % n;
      const copy = seen.has(k);
      seen.add(k);
      const slot = document.createElement("div");
      slot.className = "wall-slot";
      slot.style.width = S.w + "px"; slot.style.height = S.h + "px";
      slot.append(render(list[k], k, copy));
      field.append(slot);
      slots.push({ el: slot, k, bx: c * pw, by: r * ph, vis: true, t: "", o: "" });
    }
    // the first item starts in the middle, so nothing has to glide when the wall first shows
    ox = oy = 0;
    const [X, Y] = rel(slots[0]); ox -= X; oy -= Y;
    dirty = true;
  }

  const wrapC = (v, m) => ((v % m) + m) % m;
  // where a slot's centre sits relative to the viewport centre, wrapped to the nearest copy
  function rel(s, X = ox + sx, Y = oy + sy) {
    const pw = S.w + S.gap, ph = S.h + S.gap;
    return [wrapC(s.bx + pw / 2 + X - VW / 2 + WW / 2, WW) - WW / 2, wrapC(s.by + ph / 2 + Y - VH / 2 + WH / 2, WH) - WH / 2];
  }
  layout();

  function place() {
    const hx = VW / 2, hy = VH / 2, R = Math.max(VW, 900) * BULGE;
    let best = null, bd = Infinity;
    for (const s of slots) {
      const [X, Y] = rel(s);
      const d = X * X + Y * Y;
      if (d < bd) { bd = d; best = s; }
      let x = X, y = Y, z = 0, ay = 0, ax = 0, o = 1;
      if (!reduced) {
        // on a sphere: arc length -> angle; the shared perspective then shrinks what turns away
        ay = X / R; ax = Y / R;
        x = R * Math.sin(ay); y = R * Math.sin(ax) * Math.cos(ay * 0.5);
        z = R * (Math.cos(ay) * Math.cos(ax) - 1) - depth * 110;
        const sc = PERSP / (PERSP - z);
        // cull on the projected box (a card's half diagonal is enough slack for the tilt)
        if (Math.abs(x * sc) - S.w * 0.6 > hx || Math.abs(y * sc) - S.h * 0.6 > hy || ay > 1.45 || ay < -1.45) { hide(s); continue; }
        // cards fade as they sink and as they turn edge-on, so the rim never piles up into slivers
        const turn = Math.max(Math.abs(ay), Math.abs(ax));
        o = Math.max(0, Math.min(1, 1.25 + z / 420, 1 - (turn - 0.8) / 0.4));
        if (o < 0.02) { hide(s); continue; }
      } else if (Math.abs(X) > hx + S.w || Math.abs(Y) > hy + S.h) { hide(s); continue; }
      if (!s.vis) { s.el.style.visibility = ""; s.vis = true; }
      const t = `translate3d(${(hx + x - S.w / 2).toFixed(1)}px,${(hy + y - S.h / 2).toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(ay + lean).toFixed(4)}rad) rotateX(${(-ax - drop).toFixed(4)}rad)`;
      if (t !== s.t) { s.el.style.transform = t; s.t = t; }
      const os = o.toFixed(2);
      if (os !== s.o) { s.el.style.opacity = os; s.o = os; }
    }
    if (best && best !== focusSlot) {
      focusSlot?.el.classList.remove("is-focus");
      focusSlot = best; best.el.classList.add("is-focus");
      // every change of card counts, also between two copies of the same item (the lit poster must follow)
      focusK = best.k; onFocus?.(focusK);
    }
  }
  function hide(s) { if (s.vis) { s.el.style.visibility = "hidden"; s.vis = false; } }

  function setSettled(on) {
    if (settled === on) return;
    settled = on;
    el.classList.toggle("is-settled", on);
    el.classList.toggle("is-moving", !on);
    if (on && focusSlot) onSettle?.(focusK, focusSlot.el.firstElementChild);
  }

  /**
   * Glide the field to (tx, ty), leaving at velocity (v0x, v0y) and arriving at rest: a cubic Hermite curve per axis
   * sharing one duration. When the velocity points at the target and T = 3·distance / speed it is a cubic ease-out that
   * starts at the release speed, so a flick only slows down and lands without a separate snap.
   */
  function glideTo(tx, ty, v0x = 0, v0y = 0, T = 0) {
    const Dx = tx - ox, Dy = ty - oy, D = Math.hypot(Dx, Dy), v = Math.hypot(v0x, v0y);
    if (reduced || (D < 0.5 && v < 30)) { ox = tx; oy = ty; glide = null; vx = vy = 0; dirty = true; return; }
    if (!T) T = v > 60 && Dx * v0x + Dy * v0y > 0 ? 3 * D / v : 0.4 + D / 2600;
    T = Math.max(0.32, Math.min(1.3, T));
    glide = { x0: ox, y0: oy, Dx, Dy, mx: v0x * T, my: v0y * T, T, t0: performance.now() };
    idle = 0;
  }
  /** The offset that brings slot s to the middle, measured as if the field stood at (X, Y). */
  function centreOf(s, X = ox, Y = oy) { const [rx, ry] = rel(s, X + sx, Y + sy); return [X - rx, Y - ry]; }
  /** A release at (v0x, v0y): coast, then land on whichever card is nearest the middle there. */
  function land(v0x, v0y) {
    const cap = 7000, v = Math.hypot(v0x, v0y), f = v > cap ? cap / v : 1;
    v0x *= f; v0y *= f;
    const px = ox + v0x / COAST, py = oy + v0y / COAST;
    let best = null, bd = Infinity;
    for (const s of slots) { const [X, Y] = rel(s, px + sx, py + sy), d = X * X + Y * Y; if (d < bd) { bd = d; best = s; } }
    const [tx, ty] = centreOf(best, px, py);
    glideTo(tx, ty, v0x, v0y);
  }
  function center(s) { const [tx, ty] = centreOf(s); glideTo(tx, ty, vx, vy); }

  let last = performance.now(), lastX = 0, lastY = 0;
  const off = onFrame(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!inView) return;
    if (dragging || held) {
      // ox/oy follow the pointer or the wheel (see below)
    } else if (glide) {
      const g = glide, u = Math.min(1, (now - g.t0) / 1000 / g.T), u2 = u * u, u3 = u2 * u;
      const h1 = 3 * u2 - 2 * u3, h2 = u3 - 2 * u2 + u;
      ox = g.x0 + g.Dx * h1 + g.mx * h2; oy = g.y0 + g.Dy * h1 + g.my * h2;
      dirty = true;
      if (u >= 1) { glide = null; idle = 1; }
    } else if (!settled) {
      idle += dt;
      // after the page scroll stops (or a resize), the nearest card glides home
      if (idle > 0.16 && focusSlot) { const [X, Y] = rel(focusSlot); if (Math.abs(X) > 0.5 || Math.abs(Y) > 0.5) center(focusSlot); else setSettled(true); }
    }
    // speed of the whole field (drag, glide and page scroll alike) drives the lean
    const tx = ox + sx, ty = oy + sy, fvx = (tx - lastX) / Math.max(dt, 1e-3), fvy = (ty - lastY) / Math.max(dt, 1e-3);
    lastX = tx; lastY = ty;
    if (!reduced) {
      const k = 1 - Math.exp(-dt * 10);
      const wl = Math.max(-1, Math.min(1, fvx / 2600)) * 0.16, wd = Math.max(-1, Math.min(1, fvy / 2600)) * 0.12;
      lean += (wl - lean) * k; drop += (wd - drop) * k;
      depth += ((dragging ? 1 : 0) - depth) * (1 - Math.exp(-dt * (dragging ? 7 : 5)));
      if (Math.abs(lean) < 1e-4) lean = 0; if (Math.abs(drop) < 1e-4) drop = 0; if (depth < 1e-3) depth = 0;
      if (lean || drop || depth) dirty = true;
    }
    if (dragging || held || glide) setSettled(false);
    if (dirty) { place(); dirty = false; }
  });

  // ---------- pointer ----------
  let down = null, samples = [];
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("[data-wall-nodrag]")) return;
    down = { x: e.clientX, y: e.clientY, ox, oy, moved: false, id: e.pointerId, caught: !!glide };
    samples = [[performance.now(), ox, oy]];
    glide = null; vx = vy = 0;
    if (down.caught) held = true; // a touch catches it mid-glide
  });
  const move = (e) => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) > 6) { down.moved = true; dragging = true; el.setPointerCapture?.(e.pointerId); el.classList.add("is-dragging"); setSettled(false); }
    if (!dragging) return;
    ox = down.ox + dx; oy = down.oy + dy; dirty = true;
    samples.push([performance.now(), ox, oy]); if (samples.length > 8) samples.shift();
  };
  const up = (e) => {
    if (!down || e.pointerId !== down.id) return;
    held = false;
    if (dragging) {
      dragging = false; el.classList.remove("is-dragging");
      const now = performance.now(), s = samples.filter(([t]) => now - t < 100);
      let v0x = 0, v0y = 0;
      if (s.length > 1 && now - s.at(-1)[0] < 60) { const T = Math.max(8, s.at(-1)[0] - s[0][0]) / 1000; v0x = (s.at(-1)[1] - s[0][1]) / T; v0y = (s.at(-1)[2] - s[0][2]) / T; }
      vx = v0x; vy = v0y; land(v0x, v0y);
    } else if (down.caught) {
      land(0, 0);
    } else {
      const slotEl = e.target.closest(".wall-slot");
      const s = slots.find((x) => x.el === slotEl);
      if (s) {
        if (s === focusSlot && settled) onSelect?.(s.k, s.el.firstElementChild, e);
        else center(s);
      }
    }
    down = null;
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
  // sideways wheel or trackpad swipe: the field follows 1:1 and lands when the swipe stops
  let wheelT = 0, wheelIdle = 0, wv = 0;
  el.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical wheel scrolls the page (and glides the wall)
    e.preventDefault();
    const now = performance.now(), gap = Math.max(8, Math.min(60, now - wheelT)); wheelT = now;
    const d = e.deltaMode === 1 ? e.deltaX * 40 : e.deltaX;
    held = true; glide = null;
    ox -= d; dirty = true;
    wv += (-d / gap * 1000 - wv) * 0.5;
    clearTimeout(wheelIdle);
    wheelIdle = setTimeout(() => { held = false; land(wv * 0.5, 0); wv = 0; }, 90);
  }, { passive: false });
  el.addEventListener("keydown", (e) => {
    const step = { ArrowRight: [-1, 0], ArrowLeft: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key];
    if (step && focusSlot) {
      e.preventDefault();
      const pw = S.w + S.gap, ph = S.h + S.gap;
      // from where it is heading, so quick presses add up
      const bx = glide ? glide.x0 + glide.Dx : ox, by = glide ? glide.y0 + glide.Dy : oy;
      glideTo(bx + step[0] * pw, by + step[1] * ph, vx, vy, 0.5);
    }
    if ((e.key === "Enter" || e.key === " ") && e.target === el && focusSlot) { e.preventDefault(); onSelect?.(focusK, focusSlot.el.firstElementChild, e); }
  });

  // ---------- page scroll glides the wall while the section is pinned ----------
  // The path is whole cards (one column, a few rows), so the wall rests centred where the pin starts and ends.
  let st = null, scrollLock = false;
  const fromScroll = (p) => { const ph = S.h + S.gap, rowsGone = Math.max(2, Math.round(innerHeight * scrollDistance / ph)); sx = -p * (S.w + S.gap); sy = -p * ph * rowsGone; };
  if (!reduced) {
    st = ScrollTrigger.create({
      trigger: el, start: "center center", end: () => "+=" + innerHeight * scrollDistance, pin: true, pinSpacing: true,
      onUpdate: (self) => {
        if (scrollLock) return;
        fromScroll(self.progress); dirty = true; idle = 0;
        setSettled(false);
      },
    });
  }

  const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) dirty = true; }, { rootMargin: "20% 0px" });
  io.observe(el);
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { const k = focusK; layout(); focusK = -1; focusSlot = null; place(); api.focus(Math.max(0, k), false); }, 150); };
  addEventListener("resize", onResize);

  const api = {
    el,
    get index() { return focusK; },
    get settled() { return settled; },
    /**
     * Ignore the pin's progress while the page changes under it (a skin swaps fonts and heights, so the scroll position
     * jumps before ScrollTrigger refreshes). Unlocking takes the progress as it is now; focus the kept card after.
     */
    lockScroll(on) { scrollLock = on; if (!on && st) { fromScroll(st.progress); dirty = true; } },
    /** Bring the copy of item k nearest the middle to the middle. */
    focus(k, animate = true) {
      let s = null, bd = Infinity;
      for (const x of slots) if (x.k === k) { const [X, Y] = rel(x), d = X * X + Y * Y; if (d < bd) { bd = d; s = x; } }
      if (!s) return;
      vx = vy = 0; held = false;
      const [tx, ty] = centreOf(s);
      if (animate) glideTo(tx, ty, 0, 0, 0.5 + Math.min(0.5, Math.sqrt(bd) / 3000));
      else { glide = null; ox = tx; oy = ty; dirty = true; idle = 1; }
    },
    /** New items (a filter): the field is rebuilt and fades in from the middle out. */
    setItems(next) {
      list = next; focusK = -1; focusSlot = null; settled = false; el.classList.remove("is-settled"); glide = null;
      layout(); place();
      if (!reduced) {
        const vis = slots.filter((s) => s.vis).map((s) => [s, Math.hypot(...rel(s))]).sort((a, b) => a[1] - b[1]);
        gsap.fromTo(vis.map(([s]) => s.el.firstElementChild), { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.6, ease: "out", stagger: 0.018, clearProps: "opacity,transform" });
      }
      idle = 1;
    },
    /** Items whose cards are on screen now (for lazy fonts). */
    visible() { return [...new Set(slots.filter((s) => s.vis).map((s) => s.k))]; },
    cardsOf(k) { return slots.filter((s) => s.k === k).map((s) => s.el.firstElementChild); },
    destroy() { off(); io.disconnect(); st?.kill(); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("resize", onResize); field.remove(); },
  };
  return api;
}
