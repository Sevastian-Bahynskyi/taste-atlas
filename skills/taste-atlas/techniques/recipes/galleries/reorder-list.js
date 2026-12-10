/* reorder-list: a short list you put in order by dragging the rows themselves, on a phone as well as with a mouse.
   What it is: the whole row is the handle. With a mouse it lifts as soon as you drag it; on touch you press and hold
   (about a third of a second) and the row lifts under your finger (scale 1.02, the shadow ramps up) so an ordinary
   swipe still scrolls the page. The held row follows the pointer while the others slide out of its way (FLIP with
   the Web Animations API, transform only); on Android each swap ticks the vibration motor. Let go and the row settles
   into its slot on a spring. Up and down buttons appear on the focused or tapped row, for keyboard and switch users;
   arrow keys move a focused row. One polite live region says where a row went. Every change calls onChange(order).
   Inputs: TG.reorderList(ol, { onChange(keys), describe }) where ol holds li[data-k][tabindex] rows with a .ro-t title,
     an optional .ro-n (the number, kept in order) and optional button[data-ro="up"|"down"]. set(keys) reorders from a
     saved list. describe: the id of an element with the instructions (linked by aria-describedby on every row).
   Returns { order(), set(keys), dispose() }.
   Phone behaviour: press and hold to lift, then drag; the page does not scroll while a row is held, and it scrolls
   by itself (time-based, the same speed at 60 and 120 Hz) when you hold the row near the top or bottom edge.
   Reduced motion: rows jump instead of sliding, no lift scale. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.reorderList = function (ol, opts = {}) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = () => [...ol.querySelectorAll(":scope > li[data-k]")];
    const order = () => rows().map((li) => li.dataset.k);
    const title = (li) => (li.querySelector(".ro-t")?.textContent || li.dataset.k).trim();
    // a11y: one live region; the instructions are a description, not the row's name
    const live = document.createElement("p"); live.className = "vh"; live.setAttribute("aria-live", "polite"); ol.after(live);
    if (opts.describe) for (const li of rows()) { li.setAttribute("aria-describedby", opts.describe); if (li.getAttribute("aria-label")?.includes("arrow keys")) li.setAttribute("aria-label", title(li)); }
    let liveT = 0;
    const say = (li) => { clearTimeout(liveT); liveT = setTimeout(() => { const all = rows(); live.textContent = `${title(li)}: moved to position ${all.indexOf(li) + 1} of ${all.length}.`; }, 120); };
    // FLIP: "before" from layout (offsetTop ignores transforms already running), then animate from the old place
    const flip = (fn, skip) => {
      const before = new Map(rows().map((li) => [li, li.offsetTop]));
      fn();
      if (reduced) return;
      for (const li of rows()) {
        if (li === skip) continue;
        const dy = before.get(li) - li.offsetTop; if (!dy) continue;
        // start from where it is on screen now, including a slide that is still running
        const running = li.getAnimations().find((a) => a.id === "ro-flip");
        let from = dy; if (running) { from += new DOMMatrixReadOnly(getComputedStyle(li).transform).m42 || 0; running.cancel(); }
        const a = li.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }); a.id = "ro-flip";
      }
    };
    const refresh = () => rows().forEach((li, i, all) => {
      const up = li.querySelector('[data-ro="up"]'), dn = li.querySelector('[data-ro="down"]');
      if (up) up.disabled = i === 0; if (dn) dn.disabled = i === all.length - 1;
      const n = li.querySelector(".ro-n"); if (n) n.textContent = String(i + 1);
    });
    const changed = () => { refresh(); opts.onChange?.(order()); };
    const set = (keys) => {
      if (!Array.isArray(keys)) return;
      const map = new Map(rows().map((li) => [li.dataset.k, li])), seen = new Set();
      for (const k of keys) { const li = map.get(k); if (li && !seen.has(k)) { ol.append(li); seen.add(k); } }
      for (const li of map.values()) if (!seen.has(li.dataset.k)) ol.append(li);
      refresh();
    };
    const moveUp = (li) => { if (li.previousElementSibling) { flip(() => ol.insertBefore(li.previousElementSibling, li.nextElementSibling)); changed(); say(li); } };
    const moveDown = (li) => { if (li.nextElementSibling) { flip(() => ol.insertBefore(li.nextElementSibling, li)); changed(); say(li); } };
    const open = (li) => rows().forEach((r) => r.classList.toggle("is-open", r === li));
    on(ol, "click", (e) => {
      const b = e.target.closest("button[data-ro]"), li = e.target.closest("li[data-k]"); if (!li) return;
      if (!b) { if (!d && !justDropped) open(li); return; }
      b.dataset.ro === "up" ? moveUp(li) : moveDown(li);
      open(li); (b.disabled ? li.querySelector(`[data-ro="${b.dataset.ro === "up" ? "down" : "up"}"]`) : b)?.focus();
    });
    on(ol, "keydown", (e) => {
      const li = e.target.closest("li[data-k]"); if (!li || e.target !== li) return;
      if (e.key === "ArrowUp") { moveUp(li); li.focus(); e.preventDefault(); }
      else if (e.key === "ArrowDown") { moveDown(li); li.focus(); e.preventDefault(); }
    });
    // ---- drag: mouse lifts on movement, touch lifts after a hold
    let d = null, pend = null, raf = 0, justDropped = false, settleA = null;
    const LIFT = reduced ? 1 : 1.02;
    const lift = (li, id, y) => {
      settleA?.cancel(); settleA = null;
      d = { li, id, y0: y, h: li.offsetHeight, start: order().join(","), lastY: y, t: performance.now(), off: 0 };
      li.classList.add("is-lifted"); ol.classList.add("is-sorting"); open(null);
      li.style.transform = `translateY(0px) scale(${LIFT})`;
      if (!reduced) li.animate([{ transform: "translateY(0px) scale(1)", boxShadow: "0 0 0 rgba(0,0,0,0)" }, { transform: `translateY(0px) scale(${LIFT})`, boxShadow: "0 14px 34px rgba(0,0,0,.55)" }], { duration: 160, easing: "cubic-bezier(.2,.8,.2,1)" });
      try { li.setPointerCapture(id); } catch (e) {}
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    };
    on(ol, "pointerdown", (e) => {
      const li = e.target.closest("li[data-k]"); if (!li || e.button !== 0 || e.target.closest("button")) return;
      pend = { li, id: e.pointerId, x: e.clientX, y: e.clientY, type: e.pointerType, t: 0 };
      if (e.pointerType !== "mouse") { pend.t = setTimeout(() => { if (pend) { lift(pend.li, pend.id, pend.y); pend = null; } }, 340); li.classList.add("is-pressing"); }
    });
    const cancelPend = () => { if (pend) { clearTimeout(pend.t); pend.li.classList.remove("is-pressing"); pend = null; } };
    let lastAS = 0;
    const autoscroll = (now) => {
      raf = 0; if (!d) return;
      const dt = Math.min(0.05, Math.max(0, (now - (lastAS || now)) / 1000)); lastAS = now;
      const edge = 70, y = d.lastY; let v = 0; // px per second, faster the deeper into the edge
      if (y < edge) v = -(edge - y) * 10; else if (y > innerHeight - edge) v = (y - (innerHeight - edge)) * 10;
      if (v) { const dy = v * dt; scrollBy(0, dy); d.y0 -= dy; move(d.lastY); raf = requestAnimationFrame(autoscroll); } else lastAS = 0;
    };
    const place = (y) => { d.li.style.transform = `translateY(${(y - d.y0).toFixed(1)}px) scale(${LIFT})`; };
    const move = (y) => {
      const { li } = d;
      const swap = (fn) => { const n0 = li.offsetTop; flip(fn, li); d.y0 += li.offsetTop - n0; if (navigator.vibrate) try { navigator.vibrate(4); } catch (e) {} };
      // positions from layout, so slides still running never make a row jump
      const mid = li.offsetTop + (y - d.y0) + d.h / 2;
      const prev = li.previousElementSibling, next = li.nextElementSibling;
      // move the neighbour, never the held row: moving it in the DOM would drop the pointer capture
      if (prev && mid < prev.offsetTop + prev.offsetHeight / 2) swap(() => ol.insertBefore(prev, li.nextElementSibling));
      else if (next && mid > next.offsetTop + next.offsetHeight / 2) swap(() => ol.insertBefore(next, li));
      place(y);
    };
    on(ol, "pointermove", (e) => {
      if (pend && e.pointerId === pend.id) {
        const dx = e.clientX - pend.x, dy = e.clientY - pend.y;
        if (pend.type === "mouse") { if (Math.abs(dy) > 4) { const p = pend; pend = null; lift(p.li, p.id, p.y); } }
        else if (Math.hypot(dx, dy) > 8) cancelPend(); // a swipe: let the page scroll
      }
      if (!d || e.pointerId !== d.id) return;
      d.lastY = e.clientY; move(e.clientY);
      if (!raf) raf = requestAnimationFrame(autoscroll);
    });
    // while a row is held the finger must not scroll the page
    on(ol, "touchmove", (e) => { if (d) e.preventDefault(); }, { passive: false });
    on(ol, "contextmenu", (e) => { if (d || pend) e.preventDefault(); });
    const end = (e) => {
      if (pend && (!e || e.pointerId === pend.id)) cancelPend();
      if (!d || (e && e.pointerId !== d.id)) return;
      const { li, start } = d; d = null; cancelAnimationFrame(raf); raf = 0; lastAS = 0;
      const from = li.style.transform;
      li.style.transition = "none"; // the settle below is a WAAPI animation; a CSS transition would win over it
      li.classList.remove("is-lifted", "is-pressing"); ol.classList.remove("is-sorting");
      li.style.transform = "";
      // settle into the slot on a spring (a slightly underdamped curve, sampled into keyframes)
      if (!reduced && from) {
        const m = /translateY\(([-\d.]+)px\)/.exec(from), y0 = m ? +m[1] : 0, kf = [], om = 2 * Math.PI / 0.34, z = 0.78, wd = om * Math.sqrt(1 - z * z);
        for (let i = 0; i <= 24; i++) { const t = (i / 24) * 0.42, env = Math.exp(-z * om * t), x = y0 * env * (Math.cos(wd * t) + (z * om / wd) * Math.sin(wd * t)), s = 1 + (LIFT - 1) * env; kf.push({ transform: `translateY(${x.toFixed(2)}px) scale(${s.toFixed(4)})`, boxShadow: `0 ${(14 * env).toFixed(1)}px ${(34 * env).toFixed(1)}px rgba(0,0,0,${(0.55 * env).toFixed(3)})` }); }
        kf[kf.length - 1] = { transform: "none", boxShadow: "0 0 0 rgba(0,0,0,0)" };
        settleA = li.animate(kf, { duration: 420, easing: "linear" });
        const a = settleA; a.onfinish = a.oncancel = () => { if (!d || d.li !== li) li.style.transition = ""; };
      } else li.style.transition = "";
      justDropped = true; setTimeout(() => (justDropped = false), 50);
      if (order().join(",") !== start) { changed(); say(li); }
    };
    on(ol, "pointerup", end); on(ol, "pointercancel", end); on(ol, "lostpointercapture", (e) => { if (d && e.target === d.li) end(e); }); // not the implicit touch capture moving to the row
    on(document, "pointerdown", (e) => { if (!ol.contains(e.target)) open(null); });
    refresh();
    return { order, set, dispose() { ac.abort(); cancelAnimationFrame(raf); cancelPend(); clearTimeout(liveT); live.remove(); } };
  };
})();
