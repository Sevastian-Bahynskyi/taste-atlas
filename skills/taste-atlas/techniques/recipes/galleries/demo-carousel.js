/* demo-carousel: a row of heavy live demos where only the one in front is running.
   What it is: slides sit in a native scroll-snap row (so phones get the system's own momentum and snapping), every
   slide aligned to the page's left gutter (a trailing spacer lets the last one align too). The slide at the start is
   "front": on a wide screen it mounts its demo once the row is on screen and the scroll has settled; every other slide
   shows its still, dimmed. Leaving the slide or the section takes the demo down completely (WebGL context, listeners,
   frame callbacks), so at most one demo context is alive. A demo driven by a scroll playhead gets a scrub bar instead
   of an inner scroller, so the page never gets trapped; it plays itself slowly from the poster's own position until
   you touch it. The scrub drives the demo's virtual playhead (ctl.setProgress) on the demo's own frame callback.
   If a demo can't start (offline, no WebGL) the still stays, one line says why and the button resets.
   Inputs: TG.demoCarousel(root, { stage: TG.demoStage }) where root contains .dc-track > .dc-slide[data-demo] with
     .dc-stage (holds .dc-poster), .dc-run (button), optional .dc-scrub (input type=range, its value is where the poster
     was taken) for data-drive slides, and button[data-dc="prev"|"next"]. Per-slide data-minw / data-minw-phone scale
     wide demos to fit; data-crop-phone="layoutW,x,w" shows only a strip of a wide demo, full width, on phones.
     A .dc-dots element is added after the buttons (shown on phones instead of them, by CSS).
   Returns { current(), dispose() }.
   Phone behaviour: swipe with native momentum; demos never start on their own: the still shows until you tap
   "Run the demo" (cheap on battery and data), and the demo is laid out to fit the phone's width.
   Desktop: mouse drag with a flick, prev/next buttons, ArrowLeft / ArrowRight on the focused row.
   Reduced motion: no demo starts by itself and the scrub doesn't play itself. "Stop the demo" always works. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.demoCarousel = function (root, { stage }) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = () => matchMedia("(max-width: 759px), (pointer: coarse) and (max-width: 1024px)").matches;
    const track = root.querySelector(".dc-track"), slides = [...root.querySelectorAll(".dc-slide")];
    const prev = root.querySelector('[data-dc="prev"]'), next = root.querySelector('[data-dc="next"]');
    const S = slides.map((el) => ({ el, id: el.dataset.demo, stageEl: el.querySelector(".dc-stage"), run: el.querySelector(".dc-run"), meta: el.querySelector(".dc-meta"), scrub: el.querySelector(".dc-scrub"), wanted: false, stopped: false, msg: null }));
    for (const s of S) if (s.scrub) s.p0 = +s.scrub.value / 1000;
    // a slide marked data-phone-still shows its still on phones, with a line saying where it runs
    const still = (s) => "phoneStill" in s.el.dataset && phone();
    const notes = S.filter((s) => "phoneStill" in s.el.dataset).map((s) => { const p = document.createElement("p"); p.className = "dc-note"; p.textContent = s.el.dataset.phoneStill || "The live demo needs a wider screen: open this page on a tablet or a computer to run it."; s.meta.append(p); return [s, p]; });
    const layStill = () => { for (const [s, p] of notes) { const on = still(s); p.hidden = !on; s.run.hidden = on; } };
    layStill();
    let active = 0, inView = false, cur = null, settle = 0, raf = 0;
    // position dots (phones)
    const dots = document.createElement("div"); dots.className = "dc-dots"; dots.setAttribute("aria-hidden", "true");
    dots.append(...S.map(() => document.createElement("i")));
    (next?.parentElement || root).append(dots);

    const label = (s) => {
      const running = cur && cur.slide === s, loading = running && !cur.live;
      s.run.textContent = loading ? "Loading the demo" : running ? "Stop the demo" : "Run the demo";
      s.run.setAttribute("aria-pressed", String(!!running));
      s.el.classList.toggle("is-running", !!running);
    };
    const note = (s, text) => {
      if (!text) { s.msg?.remove(); s.msg = null; return; }
      if (!s.msg) { s.msg = document.createElement("p"); s.msg.className = "dc-msg"; s.msg.setAttribute("role", "status"); s.stageEl.append(s.msg); }
      s.msg.textContent = text;
    };
    const stop = () => {
      if (!cur) return;
      const s = cur.slide; cur.mac.abort(); cur.ctl.stop(); cur = null;
      s.el.classList.remove("is-live"); label(s);
    };
    const start = (s) => {
      if (cur?.slide === s) return;
      stop(); note(s, "");
      const minW = phone() ? +(s.el.dataset.minwPhone || 0) : +(s.el.dataset.minw || 0);
      const crop = phone() && s.el.dataset.cropPhone ? s.el.dataset.cropPhone.split(",").map(Number) : null;
      const ctl = stage.mount(s.stageEl, s.id, { minW, crop, drive: "drive" in s.el.dataset });
      const mac = new AbortController(); // listeners that live as long as this mount
      cur = { slide: s, ctl, mac, live: false };
      if (s.scrub) drive(s, ctl, mac.signal);
      label(s);
      ctl.ready.then((ok) => {
        if (cur?.ctl !== ctl || !ok) return;
        cur.live = true; s.el.classList.add("is-live"); label(s);
      }, (err) => {
        if (cur?.ctl !== ctl) return;
        stop(); s.wanted = false; s.stopped = true;
        note(s, err?.kind === "offline" ? "Live demo needs a connection." : err?.kind === "webgl" ? "This demo needs WebGL, which this browser has turned off." : "The demo couldn't start. Reload the page to try again.");
      });
    };
    // scrub bar for a scroll-driven demo: plays itself slowly from where the poster was taken until touched
    const drive = (s, ctl, signal) => {
      let p = +s.scrub.value / 1000, dir = 1, idle = performance.now(), last = performance.now(), shown = -1;
      let unit = 0; // value units per px of thumb travel, measured once the bar is shown
      const apply = (force) => {
        ctl.setProgress(p);
        if (!unit && s.el.classList.contains("is-live")) { const w = s.scrub.getBoundingClientRect().width; if (w) unit = Math.max(1, Math.round(1000 / w)); }
        const v = Math.round(p * 1000); if (v === shown || (!force && Math.abs(v - shown) < (unit || 1))) return; shown = v; // the thumb moves only when it moves a pixel
        s.scrub.value = String(v); s.scrub.setAttribute("aria-valuetext", Math.round(p * 100) + " % through the story");
      };
      const touch = () => { idle = performance.now(); };
      s.scrub.addEventListener("input", () => { p = +s.scrub.value / 1000; touch(); apply(true); }, { signal });
      s.scrub.addEventListener("pointerdown", touch, { signal });
      apply(true);
      ctl.loop((t) => {
        const now = t * 1000, dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
        if (!reduced && now - idle > 2500) { p += dir * dt / 18; if (p >= 1) { p = 1; dir = -1; } if (p <= 0) { p = 0; dir = 1; } apply(); }
      });
    };
    const decide = () => {
      const s = S[active];
      const want = inView && !s.stopped && !still(s) && (s.wanted || (!phone() && !reduced));
      if (want) start(s); else if (cur && (!inView || cur.slide !== s || !want)) stop();
    };
    const padLeft = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const slideLeft = (el) => track.scrollLeft + el.getBoundingClientRect().left - track.getBoundingClientRect().left - padLeft();
    const setFront = (i) => {
      active = i;
      S.forEach((s, k) => { const f = k === active; s.el.classList.toggle("is-front", f); s.meta.inert = !f; });
      [...dots.children].forEach((d, k) => d.classList.toggle("on", k === active));
      if (prev) prev.disabled = active === 0; if (next) next.disabled = active === S.length - 1;
    };
    const measure = () => {
      raf = 0;
      const sl = track.scrollLeft;
      let best = 0, bd = 1e9;
      S.forEach((s, i) => { const d = Math.abs(slideLeft(s.el) - sl); if (d < bd) { bd = d; best = i; } });
      if (best !== active) { setFront(best); if (cur && cur.slide !== S[active]) stop(); }
      clearTimeout(settle); settle = setTimeout(decide, 220);
    };
    on(track, "scroll", () => { if (!raf) raf = requestAnimationFrame(measure); }, { passive: true });
    // the scrub bar is shown on the still too: touching it there starts the demo at that point
    for (const s of S) if (s.scrub) on(s.scrub, "input", () => { if (cur?.slide === s || still(s)) return; s.stopped = false; s.wanted = true; if (S.indexOf(s) === active) start(s); });
    S.forEach((s) => {
      label(s);
      on(s.run, "click", () => {
        const i = S.indexOf(s);
        if (cur?.slide === s) { s.stopped = true; s.wanted = false; stop(); return; }
        s.stopped = false; s.wanted = true;
        if (i !== active) scrollToSlide(i); else start(s);
      });
    });
    const scrollToSlide = (i) => {
      const k = Math.max(0, Math.min(S.length - 1, i));
      track.scrollTo({ left: slideLeft(S[k].el), behavior: reduced ? "auto" : "smooth" });
    };
    if (prev) on(prev, "click", () => scrollToSlide(active - 1));
    if (next) on(next, "click", () => scrollToSlide(active + 1));
    on(track, "keydown", (e) => {
      if (e.target !== track || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault(); scrollToSlide(active + (e.key === "ArrowRight" ? 1 : -1));
    });
    // mouse drag with a flick (touch uses the native scroller)
    let md = null, justDragged = false;
    const vt = TG.releaseVelocity();
    on(track, "pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button, input, .demo")) return;
      md = { x: e.clientX, l: track.scrollLeft, moved: false }; vt.reset(); vt.add(e.clientX, e.timeStamp);
    });
    on(window, "pointermove", (e) => {
      if (!md) return;
      const dx = e.clientX - md.x;
      if (!md.moved && Math.abs(dx) > 5) { md.moved = true; track.classList.add("is-dragging"); track.style.scrollSnapType = "none"; }
      if (md.moved) { track.scrollLeft = md.l - dx; vt.add(e.clientX, e.timeStamp); }
    });
    on(window, "pointerup", (e) => {
      if (!md) return; const m = md; md = null;
      if (!m.moved) return;
      track.classList.remove("is-dragging");
      justDragged = true; setTimeout(() => (justDragged = false), 0); // the click that follows this pointerup is not a click
      const v = vt.release(e.timeStamp) / 1000; // px per ms
      const base = S.findIndex((s, i) => i === active);
      let i = base;
      const nearest = S.reduce((b, s, k) => (Math.abs(slideLeft(s.el) - track.scrollLeft) < Math.abs(slideLeft(S[b].el) - track.scrollLeft) ? k : b), 0);
      if (v < -0.35) i = Math.max(nearest, base + 1); else if (v > 0.35) i = Math.min(nearest, base - 1); else i = nearest;
      track.style.scrollSnapType = "";
      scrollToSlide(i);
    });
    on(track, "click", (e) => { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });
    const io = new IntersectionObserver((es) => { inView = es[0].intersectionRatio > 0.4; clearTimeout(settle); settle = setTimeout(decide, inView ? 260 : 0); }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
    io.observe(track);
    on(window, "resize", () => { layStill(); if (!raf) raf = requestAnimationFrame(measure); });
    setFront(0);
    return { current: () => cur?.slide.id || null, dispose() { ac.abort(); io.disconnect(); clearTimeout(settle); cancelAnimationFrame(raf); stop(); dots.remove(); notes.forEach(([s, p]) => { p.remove(); s.run.hidden = false; }); S.forEach((s) => { note(s, ""); s.meta.inert = false; }); } };
  };
})();
