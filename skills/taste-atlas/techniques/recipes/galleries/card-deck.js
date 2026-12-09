/* card-deck: a stack of cards you throw aside one at a time; the ones underneath wait in depth.
   What it is: the r4-stacking-cards-depth idea turned sideways. The front card follows the finger 1:1; let go and it
   flies off to the left (or comes back) with the flick's speed, while every card behind steps forward: it grows,
   lightens and slides into place on a spring. Cards underneath shrink, tuck right and darken, so the pile reads
   as depth. The position is one continuous number, so a half-thrown card shows a half-advanced stack.
   Inputs: TG.cardDeck(root, { onChange(index) }) where root contains .deck-card elements (in order) and optional
     button[data-deck="prev"] / button[data-deck="next"]. Cards get --i (index) and data-state="front|back|gone".
   Returns { go(index), dispose() }.
   Phone behaviour: horizontal drag with momentum anywhere on the front card, vertical swipes scroll the page
   (touch-action: pan-y); prev/next buttons are 44 px; arrow keys work when the deck has focus.
   Reduced motion: no spring, cards jump to place; dragging still follows the finger. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.cardDeck = function (root, opts = {}) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...root.querySelectorAll(".deck-card")], N = cards.length;
    const prev = root.querySelector('[data-deck="prev"]'), next = root.querySelector('[data-deck="next"]');
    let pos = 0, vel = 0, target = 0, drag = null, raf = 0, shown = -1;
    const k = (2 * Math.PI / 0.5) ** 2, c = 4 * Math.PI * 0.86 / 0.5; // spring: response 0.5 s, damping 0.86
    const W = () => cards[0].offsetWidth || 300;

    const paint = () => {
      const w = W(), narrow = innerWidth < 760, peek = narrow ? 16 : 54;
      cards.forEach((el, i) => {
        const d = i - pos;
        let tx, s, rot, op, dim;
        if (d < 0) { // thrown: flies left and turns slightly
          const t = Math.min(1, -d);
          tx = d * w * 1.08; s = 1 - t * 0.04; rot = d * 7; op = 1 - Math.max(0, -d - 0.6) * 2.5; dim = 0;
        } else { // waiting: tucked right, smaller, darker
          const dd = Math.min(d, 3.2);
          tx = dd * peek + Math.max(0, d - 3.2) * 6; s = 1 - dd * 0.065; rot = 0; op = d > 3.6 ? 0 : 1; dim = Math.min(0.62, dd * 0.21);
        }
        el.style.transform = `translate3d(${tx.toFixed(1)}px,0,0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        el.style.opacity = Math.max(0, op).toFixed(3);
        el.style.setProperty("--dim", dim.toFixed(3));
        el.style.zIndex = String(100 - i);
        const st = Math.abs(d) < 0.5 ? "front" : d < 0 ? "gone" : "back";
        if (el.dataset.state !== st) { el.dataset.state = st; el.inert = st !== "front"; el.setAttribute("aria-hidden", st === "front" ? "false" : "true"); }
      });
      const idx = Math.round(Math.min(N - 1, Math.max(0, pos)));
      if (idx !== shown) { shown = idx; opts.onChange?.(idx); if (prev) prev.disabled = idx <= 0; if (next) next.disabled = idx >= N - 1; }
    };
    const loop = (t0) => {
      let last = t0;
      const step = (t) => {
        const dt = Math.min(0.032, (t - last) / 1000); last = t;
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
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos, live: e.pointerType === "mouse", s: [] };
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
      let p = drag.p0 - dx / W();
      if (p < 0) p *= 0.3; if (p > N - 1) p = N - 1 + (p - N + 1) * 0.3; // rubber band at the ends
      pos = p; const t = performance.now(); drag.s.push([t, pos]); while (drag.s.length > 2 && t - drag.s[0][0] > 100) drag.s.shift();
      kick();
    });
    const end = (e) => {
      if (!drag) return;
      const wasLive = drag.live, s = drag.s; drag = null; root.classList.remove("is-dragging");
      if (!wasLive) return;
      const t = performance.now(), a = s[0], b = s[s.length - 1];
      const v = a && b && b[0] > a[0] ? (b[1] - a[1]) / ((b[0] - a[0]) / 1000) : 0;
      vel = v;
      const proj = pos + v * 0.18;
      target = Math.min(N - 1, Math.max(0, Math.round(proj)));
      kick();
    };
    on(root, "pointerup", end); on(root, "pointercancel", end);
    if (prev) on(prev, "click", () => go(Math.round(target) - 1));
    if (next) on(next, "click", () => go(Math.round(target) + 1));
    on(root, "keydown", (e) => {
      if (e.key === "ArrowRight") { go(Math.round(target) + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { go(Math.round(target) - 1); e.preventDefault(); }
    });
    on(window, "resize", paint);
    paint();
    return { go, dispose() { ac.abort(); cancelAnimationFrame(raf); } };
  };
})();
