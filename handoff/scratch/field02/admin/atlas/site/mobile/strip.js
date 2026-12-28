// A row wider than the screen: a finger swipes it, a mouse drags it, and two buttons move it by most of a screen.
export function strip(row, buttons = []) {
  let from = null, left = 0, moved = false;
  row.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; from = e.clientX; left = row.scrollLeft; moved = false; });
  addEventListener("pointermove", (e) => {
    if (from == null) return;
    if (!moved && Math.abs(e.clientX - from) > 6) { moved = true; row.classList.add("is-dragged"); }
    if (moved) row.scrollLeft = left + from - e.clientX;
  });
  addEventListener("pointerup", () => { if (from == null) return; from = null; row.classList.remove("is-dragged"); });
  row.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); // a drag is not a press
  row.addEventListener("dragstart", (e) => e.preventDefault());
  const say = () => { const max = row.scrollWidth - row.clientWidth; buttons.forEach((b, i) => { b.disabled = i ? row.scrollLeft > max - 4 : row.scrollLeft < 4; b.parentElement.hidden = max < 8; }); };
  buttons.forEach((b, i) => b.addEventListener("click", () => row.scrollBy({ left: (i ? 1 : -1) * row.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })));
  row.addEventListener("scroll", say, { passive: true }); new ResizeObserver(say).observe(row);
  return say;
}
