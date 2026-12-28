/* before-after: two full screenshots of the same brief, one over the other, split by a handle you drag.
   What it is: a comparison you do with your thumb, not a diagram. Grab the handle and the split moves with the finger
   from where you grabbed it (no jump); tap or drag on the picture and the split goes to the finger. Writes are
   coalesced into one per frame. Let go within 3 % of an edge and it springs softly to that edge, so "all default" and
   "all skill" are easy to reach. The pictures show only once both are decoded (no empty first frame); the first time
   it scrolls into view it sweeps once from the default side to the middle, starting from what is already shown.
   Inputs: TG.beforeAfter(root) where root contains
     .ba-after (full image, underneath), .ba-before (full image, clipped to the left part), .ba-handle (a button),
     optional [data-ba-label="before"|"after"] labels that fade (then hide) as their side shrinks.
   Returns { set(fraction), dispose() }.
   Phone behaviour: drag anywhere on the picture; vertical swipes still scroll the page (touch-action: pan-y), the
   handle is 52 px and reachable by keyboard (arrow keys, Shift for bigger steps, Home, End).
   Reduced motion: no intro sweep and no edge spring; the split starts in the middle. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.beforeAfter = function (root) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const handle = root.querySelector(".ba-handle");
    const lb = root.querySelector('[data-ba-label="before"]'), la = root.querySelector('[data-ba-label="after"]');
    const START = reduced ? 0.5 : 0.86; // the sweep starts here, so the first thing seen is where it starts
    let f = START, shown = -1, raf = 0, anim = 0, touched = false;
    const label = (el, op) => { if (!el) return; el.style.opacity = op.toFixed(3); el.style.visibility = op > 0 ? "visible" : "hidden"; };
    const write = () => {
      raf = 0; if (f === shown) return; shown = f;
      root.style.setProperty("--ba", (f * 100).toFixed(2) + "%");
      handle.setAttribute("aria-valuenow", String(Math.round(f * 100)));
      handle.setAttribute("aria-valuetext", f < 0.08 ? "Showing the page with the skill" : f > 0.92 ? "Showing the default page" : Math.round(f * 100) + " % default, the rest with the skill");
      label(lb, Math.max(0, Math.min(1, (f - 0.1) / 0.14)));
      label(la, Math.max(0, Math.min(1, (0.9 - f) / 0.14)));
    };
    const set = (x, now) => { f = Math.min(1, Math.max(0, x)); if (now) { cancelAnimationFrame(raf); write(); } else if (!raf) raf = requestAnimationFrame(write); };
    set(START, true);
    // show the pictures only when both are decoded
    const imgs = [...root.querySelectorAll("img")];
    root.classList.add("is-loading");
    let ready = false;
    const decoded = (im) => new Promise((res) => { // the page may set src later (lazily): wait for it, then decode
      const go = () => im.decode().then(res, res);
      if (im.getAttribute("src")) return go();
      const mo = new MutationObserver(() => { if (im.getAttribute("src")) { mo.disconnect(); go(); } }); mo.observe(im, { attributes: true, attributeFilter: ["src"] });
      ac.signal.addEventListener("abort", () => { mo.disconnect(); res(); });
    });
    const whenReady = Promise.all(imgs.map(decoded)).then(() => { ready = true; root.classList.remove("is-loading"); });
    root.style.touchAction = "pan-y";
    let drag = null;
    const fromX = (x) => { const r = root.getBoundingClientRect(); return (x - r.left) / r.width; };
    on(root, "pointerdown", (e) => {
      if (e.button !== 0) return;
      touched = true; cancelAnimationFrame(anim); anim = 0;
      const onHandle = !!e.target.closest(".ba-handle");
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, f0: f, w: root.getBoundingClientRect().width, rel: onHandle, live: e.pointerType === "mouse" || onHandle };
      if (drag.live) { root.setPointerCapture(e.pointerId); root.classList.add("is-dragging"); if (!drag.rel) set(fromX(e.clientX)); }
    });
    on(root, "pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.live) {
        const dx = Math.abs(e.clientX - drag.x0), dy = Math.abs(e.clientY - drag.y0);
        if (dx > 6 && dx > dy) { drag.live = true; root.setPointerCapture(e.pointerId); root.classList.add("is-dragging"); }
        else if (dy > 8) { drag = null; return; }
      }
      if (drag.live) set(drag.rel ? drag.f0 + (e.clientX - drag.x0) / drag.w : fromX(e.clientX));
    });
    // soft detents: released within 3 % of an edge, it springs (critically damped) to the edge
    const toEdge = () => {
      const t = f < 0.03 ? 0 : f > 0.97 ? 1 : null; if (t === null || t === f) return;
      if (reduced) { set(t); return; }
      let v = 0, last = performance.now(); const om = 2 * Math.PI / 0.3;
      const stepE = (now) => { const dt = Math.min(0.032, Math.max(0, (now - last) / 1000)); last = now; v += (-om * om * (f - t) - 2 * om * v) * dt; f += v * dt; if (Math.abs(f - t) < 0.0005) { set(t, true); anim = 0; return; } set(f, true); anim = requestAnimationFrame(stepE); };
      anim = requestAnimationFrame(stepE);
    };
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const wasLive = drag.live; drag = null; root.classList.remove("is-dragging");
      if (!wasLive && e?.type === "pointerup") set(fromX(e.clientX)); // a tap on the picture moves the split there
      if (wasLive || e?.type === "pointerup") requestAnimationFrame(toEdge);
    };
    on(root, "pointerup", end); on(root, "pointercancel", end);
    on(handle, "keydown", (e) => {
      const k = e.key, step = e.shiftKey ? 0.2 : 0.05;
      if (k === "ArrowLeft" || k === "ArrowDown") set(f - step, true); else if (k === "ArrowRight" || k === "ArrowUp") set(f + step, true);
      else if (k === "Home") set(0, true); else if (k === "End") set(1, true); else return;
      touched = true; cancelAnimationFrame(anim); anim = 0; e.preventDefault();
    });
    // one sweep the first time it is seen (and decoded): from the value already shown to the middle
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting || es[0].intersectionRatio < 0.55) return;
      io.disconnect();
      if (reduced || touched) return;
      whenReady.then(() => {
        if (touched || !alive) return;
        const t0 = performance.now() + 120, D = 1500, a = f, b = 0.5;
        const sweep = (t) => { if (touched || !alive) return; const p = Math.max(0, Math.min(1, (t - t0) / D)); const e2 = 1 - Math.pow(1 - p, 3); set(a + (b - a) * e2, true); if (p < 1) anim = requestAnimationFrame(sweep); else anim = 0; };
        anim = requestAnimationFrame(sweep);
      });
    }, { threshold: [0, 0.55, 0.8] });
    io.observe(root);
    let alive = true;
    return { set: (x) => set(x, true), dispose() { alive = false; ac.abort(); io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(anim); root.classList.remove("is-loading"); } };
  };
})();
