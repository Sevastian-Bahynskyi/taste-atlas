/* before-after: two full screenshots of the same brief, one over the other, split by a handle you drag.
   What it is: a comparison you do with your thumb, not a diagram. The split follows the finger directly (no easing
   while dragging); on release it stays where you left it. The first time it scrolls into view it sweeps once from
   the default side to the middle, so the gesture is taught by the thing itself.
   Inputs: TG.beforeAfter(root) where root contains
     .ba-after (full image, underneath), .ba-before (full image, clipped to the left part), .ba-handle (a button),
     optional [data-ba-label="before"|"after"] labels that fade as their side shrinks.
   Returns { set(fraction), dispose() }.
   Phone behaviour: drag anywhere on the picture; vertical swipes still scroll the page (touch-action: pan-y), the
   handle is 44 px and reachable by keyboard (arrow keys, Home, End). Reduced motion: no intro sweep. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.beforeAfter = function (root) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const before = root.querySelector(".ba-before"), handle = root.querySelector(".ba-handle");
    const lb = root.querySelector('[data-ba-label="before"]'), la = root.querySelector('[data-ba-label="after"]');
    let f = 0.5, raf = 0, touched = false;
    const set = (x) => {
      f = Math.min(1, Math.max(0, x));
      root.style.setProperty("--ba", (f * 100).toFixed(2) + "%");
      handle.setAttribute("aria-valuenow", String(Math.round(f * 100)));
      handle.setAttribute("aria-valuetext", f < 0.08 ? "Showing the page with the skill" : f > 0.92 ? "Showing the default page" : Math.round(f * 100) + " % default, the rest with the skill");
      if (lb) lb.style.opacity = String(Math.min(1, f * 4));
      if (la) la.style.opacity = String(Math.min(1, (1 - f) * 4));
    };
    set(0.5);
    root.style.touchAction = "pan-y";
    let drag = null;
    const fromX = (x) => { const r = root.getBoundingClientRect(); return (x - r.left) / r.width; };
    on(root, "pointerdown", (e) => {
      if (e.button !== 0) return;
      touched = true; cancelAnimationFrame(raf);
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, live: e.pointerType === "mouse" || e.target === handle };
      if (drag.live) { root.setPointerCapture(e.pointerId); set(fromX(e.clientX)); root.classList.add("is-dragging"); }
    });
    on(root, "pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.live) {
        const dx = Math.abs(e.clientX - drag.x0), dy = Math.abs(e.clientY - drag.y0);
        if (dx > 6 && dx > dy) { drag.live = true; root.setPointerCapture(e.pointerId); root.classList.add("is-dragging"); }
        else if (dy > 8) { drag = null; return; }
      }
      if (drag.live) set(fromX(e.clientX));
    });
    const end = () => { drag = null; root.classList.remove("is-dragging"); };
    on(root, "pointerup", end); on(root, "pointercancel", end);
    on(handle, "keydown", (e) => {
      const k = e.key, step = e.shiftKey ? 0.2 : 0.05;
      if (k === "ArrowLeft" || k === "ArrowDown") set(f - step); else if (k === "ArrowRight" || k === "ArrowUp") set(f + step);
      else if (k === "Home") set(0); else if (k === "End") set(1); else return;
      touched = true; e.preventDefault();
    });
    // one sweep the first time it is seen: from the default side to the middle, uncovering the skill
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting || es[0].intersectionRatio < 0.55) return;
      io.disconnect();
      if (reduced || touched) return;
      const t0 = performance.now(), D = 1500, a = 0.86, b = 0.5;
      set(a);
      const step = (t) => { if (touched) return; const p = Math.min(1, (t - t0) / D); const e2 = 1 - Math.pow(1 - p, 3); set(a + (b - a) * e2); if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }, { threshold: [0, 0.55, 0.8] });
    io.observe(root);
    return { set, dispose() { ac.abort(); io.disconnect(); cancelAnimationFrame(raf); } };
  };
})();
