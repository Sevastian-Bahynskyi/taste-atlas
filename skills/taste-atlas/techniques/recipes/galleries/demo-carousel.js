/* demo-carousel: a row of heavy live demos where only the one in front is running.
   What it is: slides sit in a native scroll-snap row (so phones get the system's own momentum and snapping). The slide
   nearest the centre is "front": on a wide screen it mounts its demo as soon as the row is on screen and the scroll has
   settled; every other slide shows a still. Leaving the slide or the section takes the demo down completely (WebGL
   context, listeners, frame callbacks), so at most one demo context is alive. A demo driven by a scroll playhead gets a scrub
   bar instead of an inner scroller, so the page never gets trapped; it plays itself slowly until you touch it.
   Inputs: TG.demoCarousel(root, { stage: TG.demoStage }) where root contains .dc-track > .dc-slide[data-demo] with
     .dc-stage (holds .dc-poster), .dc-run (button), optional .dc-scrub (input type=range) for data-drive slides, and
     button[data-dc="prev"|"next"]. Per-slide data-minw / data-minw-phone scale wide demos to fit; data-crop-phone="layoutW,x,w"
     shows only a strip of a wide demo, full width, on phones.
   Returns { current(), dispose() }.
   Phone behaviour: swipe with native momentum; demos never start on their own: the still shows until you tap
   "Run the demo" (cheap on battery and data), and the demo is laid out to fit the phone's width.
   Desktop: mouse drag with a flick, prev/next buttons, arrow keys on the focused row. "Stop the demo" always works. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.demoCarousel = function (root, { stage }) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = () => matchMedia("(max-width: 759px), (pointer: coarse) and (max-width: 1024px)").matches;
    const track = root.querySelector(".dc-track"), slides = [...root.querySelectorAll(".dc-slide")];
    const prev = root.querySelector('[data-dc="prev"]'), next = root.querySelector('[data-dc="next"]');
    const S = slides.map((el) => ({ el, id: el.dataset.demo, stageEl: el.querySelector(".dc-stage"), run: el.querySelector(".dc-run"), scrub: el.querySelector(".dc-scrub"), wanted: false, stopped: false }));
    let active = 0, inView = false, cur = null, settle = 0, raf = 0;

    const label = (s) => {
      const running = cur && cur.slide === s;
      s.run.textContent = running ? "Stop the demo" : "Run the demo";
      s.run.setAttribute("aria-pressed", String(!!running));
      s.el.classList.toggle("is-running", !!running);
    };
    const stop = () => {
      if (!cur) return;
      const s = cur.slide; cancelAnimationFrame(cur.raf); cur.ctl.stop(); cur = null;
      s.el.classList.remove("is-live"); label(s);
    };
    const start = (s) => {
      if (cur?.slide === s) return;
      stop();
      const minW = phone() ? +(s.el.dataset.minwPhone || 0) : +(s.el.dataset.minw || 0);
      const crop = phone() && s.el.dataset.cropPhone ? s.el.dataset.cropPhone.split(",").map(Number) : null;
      const ctl = stage.mount(s.stageEl, s.id, { minW, crop, drive: "drive" in s.el.dataset });
      cur = { slide: s, ctl, raf: 0 };
      label(s);
      ctl.ready.then(() => { if (cur?.ctl === ctl) { s.el.classList.add("is-live"); if (s.scrub) drive(s, ctl); } });
    };
    // scrub bar for a scroll-driven demo: plays itself slowly until touched, then follows the thumb
    const drive = (s, ctl) => {
      const sc = ctl.scroller; if (!sc) return;
      let p = +s.scrub.value / 1000, dir = 1, idle = performance.now(), last = performance.now();
      const apply = () => { const max = sc.scrollHeight - sc.clientHeight; sc.scrollTop = p * max; sc.dispatchEvent(new Event("scroll")); s.scrub.value = String(Math.round(p * 1000)); s.scrub.setAttribute("aria-valuetext", Math.round(p * 100) + " % through the story"); };
      const touch = () => { idle = performance.now(); };
      s.scrub.oninput = () => { p = +s.scrub.value / 1000; touch(); apply(); };
      s.scrub.onpointerdown = touch;
      apply();
      const step = (t) => {
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (!reduced && t - idle > 2500) { p += dir * dt / 18; if (p >= 1) { p = 1; dir = -1; } if (p <= 0) { p = 0; dir = 1; } apply(); }
        if (cur && cur.ctl === ctl) cur.raf = requestAnimationFrame(step);
      };
      cur.raf = requestAnimationFrame(step);
    };
    const decide = () => {
      const s = S[active];
      const want = inView && !s.stopped && (s.wanted || !phone());
      if (want) start(s); else if (cur && (!inView || cur.slide !== s)) stop();
      else if (cur && !want) stop();
    };
    const measure = () => {
      raf = 0;
      const r = track.getBoundingClientRect(), mid = r.left + r.width / 2;
      let best = 0, bd = 1e9;
      S.forEach((s, i) => { const b = s.el.getBoundingClientRect(); const d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== active) {
        active = best;
        S.forEach((s, i) => s.el.classList.toggle("is-front", i === active));
        if (prev) prev.disabled = active === 0; if (next) next.disabled = active === S.length - 1;
        if (cur && cur.slide !== S[active]) stop();
      }
      clearTimeout(settle); settle = setTimeout(decide, 220);
    };
    on(track, "scroll", () => { if (!raf) raf = requestAnimationFrame(measure); }, { passive: true });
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
      const s = S[Math.max(0, Math.min(S.length - 1, i))].el;
      const left = s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
      track.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
    };
    if (prev) on(prev, "click", () => scrollToSlide(active - 1));
    if (next) on(next, "click", () => scrollToSlide(active + 1));
    // mouse drag with a flick (touch uses the native scroller)
    let md = null;
    on(track, "pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button, input, .demo")) return;
      md = { x: e.clientX, l: track.scrollLeft, s: [[performance.now(), e.clientX]], moved: false };
    });
    on(window, "pointermove", (e) => {
      if (!md) return;
      const dx = e.clientX - md.x;
      if (!md.moved && Math.abs(dx) > 5) { md.moved = true; track.classList.add("is-dragging"); track.style.scrollSnapType = "none"; }
      if (md.moved) { track.scrollLeft = md.l - dx; const t = performance.now(); md.s.push([t, e.clientX]); while (md.s.length > 2 && t - md.s[0][0] > 100) md.s.shift(); }
    });
    on(window, "pointerup", () => {
      if (!md) return; const m = md; md = null;
      if (!m.moved) return;
      track.classList.remove("is-dragging");
      const a = m.s[0], b = m.s[m.s.length - 1], v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
      const w = S[0].el.offsetWidth;
      let i = active; if (v < -0.35) i = Math.max(active, Math.round((track.scrollLeft + w * 0.3) / w)); else if (v > 0.35) i = Math.min(active, Math.round((track.scrollLeft - w * 0.3) / w));
      track.style.scrollSnapType = "";
      scrollToSlide(i);
    });
    on(track, "click", (e) => { if (track.classList.contains("is-dragging")) e.preventDefault(); }, { capture: true });
    const io = new IntersectionObserver((es) => { inView = es[0].intersectionRatio > 0.4; clearTimeout(settle); settle = setTimeout(decide, inView ? 260 : 0); }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] });
    io.observe(track);
    on(window, "resize", () => { if (!raf) raf = requestAnimationFrame(measure); });
    S.forEach((s, i) => s.el.classList.toggle("is-front", i === 0));
    if (prev) prev.disabled = true;
    return { current: () => cur?.slide.id || null, dispose() { ac.abort(); io.disconnect(); clearTimeout(settle); cancelAnimationFrame(raf); stop(); } };
  };
})();
