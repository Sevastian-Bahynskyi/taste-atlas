// The header wears the ground of the section under it, and steps aside while you read on. It comes back the moment you scroll up.
const bar = document.querySelector(".top"), grounds = [...document.querySelectorAll(".ground")]; let last = scrollY, raf = 0;
function look() {
  raf = 0; const y = scrollY, h = bar.offsetHeight, under = grounds.find((g) => { const b = g.getBoundingClientRect(); return b.top <= h / 2 && b.bottom > h / 2; });
  const live = under?.querySelector(".back-stage"), style = under && getComputedStyle(live ?? under);
  bar.style.backgroundColor = style?.backgroundColor ?? ""; bar.style.color = live ? (live.hasAttribute("data-dark") ? "var(--flour)" : "") : style?.color ?? "";
  bar.toggleAttribute("data-pale", (live ? live.hasAttribute("data-dark") : under?.classList.contains("is-night")) ?? false);
  if (Math.abs(y - last) > 6 || y < h) { bar.toggleAttribute("data-away", y > last && y > h && !bar.contains(document.activeElement)); last = y; }
}
addEventListener("scroll", () => { raf ||= requestAnimationFrame(look); }, { passive: true }); addEventListener("resize", look); bar.addEventListener("focusin", () => bar.removeAttribute("data-away")); look();
