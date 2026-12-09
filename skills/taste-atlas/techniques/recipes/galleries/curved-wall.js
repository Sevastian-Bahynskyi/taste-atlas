/* curved-wall: rows of small plates wrapped around a cylinder you stand inside; the rows drift at different speeds.
   What it is: the approved r4-curved-shop-wall rebuilt in CSS 3D for real pictures. Every row is a full ring of plates
   around the viewer; only plates within about 70 degrees of the front are drawn. The middle of the wall is farthest
   away and the sides lean in, so it reads as a room. The rows turn slowly on their own (the middle one the other way),
   and a drag, a flick or the page scroll pushes all of them; the push fades back into the idle drift.
   Inputs: TG.curvedWall(root, { items: [{ src, alt, name, group, video? }], onFocus(item, index) })
     root    gets .cw-view > .cw-ring > .cw-panel (give .cw-view a height in CSS)
     items   pictures (any 16:10 still), spread over the rows so neighbours differ; an item with `video` plays its clip
             once while it is the focused plate and the wall is on screen
     onFocus called with the plate nearest the centre of the focus row (the middle row) whenever it changes
   Returns { dispose() }.
   Phone behaviour: two rows of smaller plates; horizontal drag with momentum, vertical swipes scroll the page
   (touch-action: pan-y) and that scroll also turns the wall; arrow keys turn it when focused. Off screen it stops.
   Reduced motion: no idle drift and no momentum; drag and keys still turn it, clips do not play. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.curvedWall = function (root, opts) {
    const items = opts.items, N = items.length;
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view = document.createElement("div"); view.className = "cw-view";
    const ring = document.createElement("div"); ring.className = "cw-ring"; view.append(ring);
    root.prepend(view);
    let G = null, slots = [], ang = 0, push = 0, drag = null, raf = 0, visible = false, focus = -1, lastY = scrollY;
    const DIR = [1, -0.8, 0.85];
    const build = () => {
      const W = root.clientWidth, narrow = W < 760;
      const rows = narrow ? 2 : 3, NC = narrow ? 18 : 24;
      const pw = narrow ? Math.min(250, W * 0.6) : Math.min(340, W * 0.24), ph = pw * 0.625, gap = narrow ? 10 : 16, vg = narrow ? 12 : 18;
      const R = NC * (pw + gap) / (2 * Math.PI), P = narrow ? 900 : 1400, d0 = R * 0.6;
      if (G && G.rows === rows && G.NC === NC && Math.abs(G.pw - pw) < 1) { G.W = W; return; }
      G = { W, rows, NC, pw, ph, R, P, d0, vg, step: 360 / NC };
      view.style.perspective = P + "px";
      ring.replaceChildren(); slots = [];
      for (let r = 0; r < rows; r++) for (let i = 0; i < NC; i++) {
        const idx = (i * rows + r * 5 + (r % 2 ? 11 : 0)) % N; // spread so neighbours (across and down) differ
        const el = document.createElement("figure"); el.className = "cw-panel";
        el.style.width = pw + "px"; el.style.height = ph + "px"; el.style.marginLeft = -pw / 2 + "px"; el.style.marginTop = -ph / 2 + "px";
        const img = new Image(); img.src = items[idx].src; img.alt = ""; img.decoding = "async"; img.draggable = false; el.append(img);
        ring.append(el); slots.push({ el, r, i, idx, vid: null, done: false });
      }
      paint();
    };
    const rowY = (r) => (r - (G.rows - 1) / 2) * (G.ph + G.vg);
    const paint = () => {
      const { R, d0, step, NC } = G, mid = Math.floor((G.rows - 1) / 2);
      ring.style.transform = `translate3d(0,0,${(R - d0).toFixed(1)}px)`;
      let best = null, bd = 1e9;
      for (const s of slots) {
        const rot = ang * DIR[s.r] + s.r * step * 0.5;
        let a = s.i * step - rot; a = ((a % 360) + 540) % 360 - 180;
        const show = Math.abs(a) < 70;
        if (show) {
          s.el.style.transform = `translate3d(0,${rowY(s.r).toFixed(1)}px,0) rotateY(${(-a).toFixed(3)}deg) translate3d(0,0,${(-R).toFixed(1)}px)`;
          s.el.style.setProperty("--lit", (1 - Math.min(1, Math.abs(a) / 70) * 0.6).toFixed(3));
        }
        if (s.el.hidden === show) s.el.hidden = !show;
        if (s.r === mid && Math.abs(a) < bd) { bd = Math.abs(a); best = s; }
      }
      if (best && best !== focus) {
        if (focus && focus.el) focus.el.classList.remove("is-front");
        focus = best; best.el.classList.add("is-front"); opts.onFocus?.(items[best.idx], best.idx); videos();
      }
    };
    const videos = () => {
      for (const s of slots) {
        const it = items[s.idx];
        const want = !reduced && s === focus && visible && it.video && !s.done;
        if (want && !s.vid) {
          const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.src = it.video; v.setAttribute("aria-hidden", "true");
          v.addEventListener("playing", () => s.el.classList.add("is-playing"));
          v.addEventListener("ended", () => { s.el.classList.remove("is-playing"); s.done = true; });
          s.el.append(v); s.vid = v;
        }
        if (s.vid) { if (want) s.vid.play().catch(() => {}); else if (!s.vid.paused) { s.vid.pause(); s.el.classList.remove("is-playing"); } }
        if (s !== focus && s.done) { s.done = false; if (s.vid) s.vid.currentTime = 0; }
      }
    };
    const IDLE = reduced ? 0 : 3.2; // degrees per second
    const loop = () => {
      let last = performance.now();
      const step = (t) => {
        raf = 0;
        if (!visible) return;
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (!drag) { ang += (IDLE + push) * dt; push *= Math.exp(-dt * 2.2); if (reduced) push = 0; }
        paint();
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const kick = () => { if (!raf && visible) loop(); };
    root.style.touchAction = "pan-y";
    on(root, "pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, a0: ang, live: e.pointerType === "mouse", s: [] };
      if (drag.live) root.setPointerCapture(e.pointerId);
    });
    on(root, "pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.live) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { drag.live = true; root.setPointerCapture(e.pointerId); }
        else if (Math.abs(dy) > 8) { drag = null; return; } else return;
      }
      root.classList.add("is-dragging");
      ang = drag.a0 - dx * (G.step / (G.pw * 0.7));
      const t = performance.now(); drag.s.push([t, ang]); while (drag.s.length > 2 && t - drag.s[0][0] > 100) drag.s.shift();
      paint();
    });
    const end = () => {
      if (!drag) return; const d = drag; drag = null; root.classList.remove("is-dragging");
      if (!d.live) return;
      const a = d.s[0], b = d.s[d.s.length - 1];
      push = reduced ? 0 : Math.max(-120, Math.min(120, a && b && b[0] > a[0] ? (b[1] - a[1]) / ((b[0] - a[0]) / 1000) : 0));
      kick();
    };
    on(root, "pointerup", end); on(root, "pointercancel", end);
    on(root, "keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { ang += (e.key === "ArrowRight" ? 1 : -1) * G.step; paint(); e.preventDefault(); } });
    on(window, "scroll", () => { const d = scrollY - lastY; lastY = scrollY; if (visible && !reduced) { push = Math.max(-90, Math.min(90, push + d * 0.35)); } else if (visible) { ang += d * 0.02; paint(); } }, { passive: true });
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; videos(); kick(); }, { rootMargin: "40px" });
    io.observe(root);
    { const ro = new ResizeObserver(build); ro.observe(root); ac.signal.addEventListener("abort", () => ro.disconnect()); }
    build();
    return { dispose() { ac.abort(); io.disconnect(); cancelAnimationFrame(raf); for (const s of slots) if (s.vid) { s.vid.pause(); s.vid.removeAttribute("src"); s.vid.load(); } view.remove(); } };
  };
})();
