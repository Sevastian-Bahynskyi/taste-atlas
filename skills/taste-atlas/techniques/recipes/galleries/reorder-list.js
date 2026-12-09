/* reorder-list: a short list you put in order by dragging the rows themselves, on a phone as well as with a mouse.
   What it is: the whole row is the handle. With a mouse it lifts as soon as you drag it; on touch you press and hold
   (about a third of a second, the row lifts under your finger) so an ordinary swipe still scrolls the page. The held
   row follows the pointer while the others slide out of its way (FLIP, transform only). Each row keeps only its
   number; up and down buttons appear on the focused or tapped row, for keyboard and switch users. Arrow keys move a
   focused row. Every change calls onChange(order).
   Inputs: TG.reorderList(ol, { onChange(keys) }) where ol holds li[data-k][tabindex] rows with an optional .ro-n
     (the number, kept in order) and optional button[data-ro="up"|"down"]. set(keys) reorders from a saved list.
   Returns { order(), set(keys), dispose() }.
   Phone behaviour: press and hold to lift, then drag; the page does not scroll while a row is held, and it scrolls
   by itself when you hold the row near the top or bottom edge. Reduced motion: rows jump instead of sliding. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.reorderList = function (ol, opts = {}) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = () => [...ol.querySelectorAll(":scope > li[data-k]")];
    const order = () => rows().map((li) => li.dataset.k);
    const flip = (fn) => {
      const before = new Map(rows().map((li) => [li, li.getBoundingClientRect().top]));
      fn();
      if (reduced) return;
      for (const li of rows()) {
        if (li.classList.contains("is-lifted")) continue;
        const dy = before.get(li) - li.getBoundingClientRect().top; if (!dy) continue;
        li.style.transition = "none"; li.style.transform = `translateY(${dy}px)`;
        requestAnimationFrame(() => { li.style.transition = "transform .26s cubic-bezier(.2,.8,.2,1)"; li.style.transform = ""; });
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
    const moveUp = (li) => { if (li.previousElementSibling) { flip(() => ol.insertBefore(li.previousElementSibling, li.nextElementSibling)); changed(); } };
    const moveDown = (li) => { if (li.nextElementSibling) { flip(() => ol.insertBefore(li.nextElementSibling, li)); changed(); } };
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
    let d = null, pend = null, raf = 0, justDropped = false;
    const lift = (li, id, y) => {
      const r = li.getBoundingClientRect();
      d = { li, id, y0: y, h: r.height, start: order().join(","), lastY: y };
      li.classList.add("is-lifted"); ol.classList.add("is-sorting"); open(null);
      try { li.setPointerCapture(id); } catch (e) {}
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    };
    on(ol, "pointerdown", (e) => {
      const li = e.target.closest("li[data-k]"); if (!li || e.button !== 0 || e.target.closest("button")) return;
      pend = { li, id: e.pointerId, x: e.clientX, y: e.clientY, type: e.pointerType, t: 0 };
      if (e.pointerType !== "mouse") { pend.t = setTimeout(() => { if (pend) { lift(pend.li, pend.id, pend.y); pend = null; } }, 340); li.classList.add("is-pressing"); }
    });
    const cancelPend = () => { if (pend) { clearTimeout(pend.t); pend.li.classList.remove("is-pressing"); pend = null; } };
    const autoscroll = () => {
      raf = 0; if (!d) return;
      const edge = 70, y = d.lastY; let v = 0;
      if (y < edge) v = -(edge - y) / 6; else if (y > innerHeight - edge) v = (y - (innerHeight - edge)) / 6;
      if (v) { scrollBy(0, v); d.y0 -= v; move(d.lastY); raf = requestAnimationFrame(autoscroll); }
    };
    const move = (y) => {
      const { li } = d;
      const swap = (fn) => { const n0 = li.offsetTop; flip(fn); d.y0 += li.offsetTop - n0; };
      li.style.transform = `translateY(${y - d.y0}px)`;
      const mid = li.getBoundingClientRect().top + d.h / 2;
      const prev = li.previousElementSibling, next = li.nextElementSibling;
      // move the neighbour, never the held row: moving it in the DOM would drop the pointer capture
      if (prev && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) swap(() => ol.insertBefore(prev, li.nextElementSibling));
      else if (next && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) swap(() => ol.insertBefore(next, li));
      li.style.transform = `translateY(${y - d.y0}px)`;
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
      const { li, start } = d; d = null; cancelAnimationFrame(raf); raf = 0;
      li.classList.remove("is-lifted", "is-pressing"); ol.classList.remove("is-sorting");
      if (!reduced) li.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)";
      li.style.transform = "";
      justDropped = true; setTimeout(() => (justDropped = false), 50);
      if (order().join(",") !== start) changed();
    };
    on(ol, "pointerup", end); on(ol, "pointercancel", end); on(ol, "lostpointercapture", end);
    on(document, "pointerdown", (e) => { if (!ol.contains(e.target)) open(null); });
    refresh();
    return { order, set, dispose() { ac.abort(); cancelAnimationFrame(raf); cancelPend(); } };
  };
})();
