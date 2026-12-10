/* card-deck: a stack of cards you throw aside one at a time; the ones underneath wait in depth.
   What it is: the r4-stacking-cards-depth idea turned sideways. The front card follows the finger 1:1; let go and it
   flies off to the left (or comes back) with the flick's speed, while every card behind steps forward on a spring
   (response 0.5 s, damping 0.86, velocity handed over from the finger). Cards underneath peek out to the right in
   clear steps, a little smaller and darker; only the front card casts a soft contact shadow. The position is one
   continuous number, so a half-thrown card shows a half-advanced stack. A flick moves one card at most, like paging
   on iOS, and the ends stretch with the iOS rubber-band curve.
   Inputs: TG.cardDeck(root, { onChange(index) }) where root contains .deck-card elements (in order, each with an
     aria-label naming it) and optional button[data-deck="prev"] / button[data-deck="next"]. Cards get --i and
     data-state="front|back|gone". root becomes role="region"; a visually hidden polite line says "Skill 2 of 4: name"
     when the front card changes (set opts.noun to change "Skill").
   Returns { go(index), dispose() }.
   Phone behaviour: horizontal drag anywhere on the front card, vertical swipes scroll the page (touch-action: pan-y);
   prev/next buttons are 48 px; arrow keys work when the deck has focus.
   Reduced motion: no spring, cards jump to place; dragging still follows the finger. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.cardDeck = function (root, opts = {}) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...root.querySelectorAll(".deck-card")], N = cards.length;
    const prev = root.querySelector('[data-deck="prev"]'), next = root.querySelector('[data-deck="next"]');
    // a11y: a real role for the roledescription, and one polite line for the front card
    root.setAttribute("role", "region"); root.removeAttribute("aria-roledescription");
    const live = document.createElement("p"); live.className = "vh deck-live"; live.setAttribute("aria-live", "polite"); root.append(live);
    let liveT = 0;
    const noun = opts.noun || "Skill";
    let pos = 0, vel = 0, target = 0, drag = null, raf = 0, shown = -1, announced = 0;
    const k = (2 * Math.PI / 0.5) ** 2, c = 4 * Math.PI * 0.86 / 0.5; // spring: response 0.5 s, damping 0.86
    const vt = TG.releaseVelocity();
    let w = 300, narrow = false;
    const measure = () => { w = cards[0].offsetWidth || 300; narrow = innerWidth < 760; };
    const prevStyle = cards.map(() => ({}));
    const put = (i, key, val) => { const p = prevStyle[i]; if (p[key] === val) return; p[key] = val; if (key[0] === "-") cards[i].style.setProperty(key, val); else cards[i].style[key] = val; };

    const paint = () => {
      const peek = narrow ? 26 : 54;
      for (let i = 0; i < N; i++) {
        const el = cards[i], d = i - pos;
        let tx, s, rot, op, dim, sh;
        if (d < 0) { // thrown: flies left and turns slightly
          const t = Math.min(1, -d);
          tx = d * w * 1.08; s = 1 - t * 0.04; rot = d * 7; op = 1 - Math.max(0, -d - 0.6) * 2.5; dim = 0; sh = 1 - t;
        } else { // waiting: tucked right in clear steps, 3 % smaller each, darker
          const dd = Math.min(d, 3.2);
          tx = dd * peek + Math.max(0, d - 3.2) * 6; s = 1 - dd * (narrow ? 0.03 : 0.05); rot = 0; op = d > 3.6 ? 0 : 1; dim = Math.min(0.62, dd * 0.2); sh = Math.max(0, 1 - d);
        }
        put(i, "transform", `translate3d(${tx.toFixed(1)}px,0,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`);
        put(i, "opacity", Math.max(0, op).toFixed(2));
        put(i, "--dim", dim.toFixed(2));
        put(i, "--shadow", sh.toFixed(2));
        put(i, "zIndex", String(100 - i));
        const st = Math.abs(d) < 0.5 ? "front" : d < 0 ? "gone" : "back";
        if (el.dataset.state !== st) { el.dataset.state = st; el.inert = st !== "front"; el.setAttribute("aria-hidden", st === "front" ? "false" : "true"); }
      }
      const idx = Math.round(Math.min(N - 1, Math.max(0, pos)));
      if (idx !== shown) {
        const first = shown < 0; shown = idx; opts.onChange?.(idx);
        if (prev) prev.disabled = idx <= 0; if (next) next.disabled = idx >= N - 1;
        if (!first) { clearTimeout(liveT); liveT = setTimeout(() => { if (announced !== shown) { announced = shown; live.textContent = `${noun} ${shown + 1} of ${N}: ${cards[shown].getAttribute("aria-label") || ""}`; } }, 350); }
      }
    };
    const loop = (t0) => {
      let last = t0;
      const step = (t) => {
        const dt = Math.min(0.032, Math.max(0, (t - last) / 1000)); last = t;
        if (!drag) {
          if (reduced) { pos = target; vel = 0; }
          else { const n = 4; for (let i = 0; i < n; i++) { const h = dt / n; vel += (-k * (pos - target) - c * vel) * h; pos += vel * h; } }
          if (Math.abs(pos - target) < 0.0005 && Math.abs(vel) < 0.002) { pos = target; vel = 0; paint(); raf = 0; return; }
        }
        paint(); raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const kick = () => { if (!raf) loop(performance.now()); };
    const go = (i) => { target = Math.min(N - 1, Math.max(0, i)); kick(); };

    root.style.touchAction = "pan-y";
    on(root, "pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("button")) return;
      measure();
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos, base: Math.round(target), live: e.pointerType === "mouse" };
      vt.reset(); vt.add(pos, e.timeStamp);
      if (drag.live) root.setPointerCapture(e.pointerId);
    });
    // iOS rubber band: d * (1 - 1 / (x * 0.55 / d + 1)), d = the stretch limit (here half a card)
    const band = (x) => { const d = 0.5; return d * (1 - 1 / ((x * 0.55) / d + 1)); };
    on(root, "pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.live) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { drag.live = true; drag.x0 = e.clientX; root.setPointerCapture(e.pointerId); }
        else if (Math.abs(dy) > 8) { drag = null; return; } else return;
      }
      root.classList.add("is-dragging");
      let p = drag.p0 - (e.clientX - drag.x0) / w;
      if (p < 0) p = -band(-p); if (p > N - 1) p = N - 1 + band(p - N + 1);
      pos = p; vt.add(pos, e.timeStamp);
      kick();
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const d = drag; drag = null; root.classList.remove("is-dragging");
      if (!d.live) return;
      const v = vt.release(e?.timeStamp ?? performance.now());
      vel = reduced ? 0 : v;
      // projected landing, then at most one card from where the drag began (paging, not a slot machine)
      let t = Math.round(pos + v * 0.18);
      t = Math.max(d.base - 1, Math.min(d.base + 1, t));
      target = Math.min(N - 1, Math.max(0, t));
      kick();
    };
    on(root, "pointerup", end); on(root, "pointercancel", end); on(root, "lostpointercapture", (e) => { if (e.target === root) end(e); }); // not the implicit touch capture moving to root
    if (prev) on(prev, "click", () => go(Math.round(target) - 1));
    if (next) on(next, "click", () => go(Math.round(target) + 1));
    on(root, "keydown", (e) => {
      if (e.key === "ArrowRight") { go(Math.round(target) + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { go(Math.round(target) - 1); e.preventDefault(); }
    });
    on(window, "resize", () => { measure(); paint(); });
    measure(); paint();
    return { go, dispose() { ac.abort(); cancelAnimationFrame(raf); clearTimeout(liveT); live.remove(); } };
  };
})();
