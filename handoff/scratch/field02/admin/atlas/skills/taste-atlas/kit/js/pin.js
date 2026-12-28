// Sideways section: <section class="pin-x" data-pin-x><div class="pin-stage"> … <ul class="pin-track carousel-track">…
// With a mouse, enough width and full motion the page's own scroll moves the track; otherwise it stays the swipeable scroller it is.
import { listen, motion, mouse, rtl } from "./env.js";
import { track } from "./progress.js";

export default function mount(el, { from = 900 } = {}) {
  const { on, off } = listen();
  const row = el.querySelector(".pin-track");
  let untrack;
  const set = () => {
    const wanted = mouse.matches && innerWidth >= from && !motion.reduced;
    if (!wanted) { el.removeAttribute("data-on"); untrack?.(); untrack = null; return; }
    row.scrollLeft = 0;
    el.style.setProperty("--distance", `${Math.max(0, row.scrollWidth - row.clientWidth)}px`);
    el.setAttribute("data-on", "");
    untrack ??= track(el, (p) => el.style.setProperty("--progress", p.toFixed(4)), { held: true });
  };
  // tabbing to a card that is off to the side scrolls the page to where that card is in view
  on(row, "focusin", (e) => {
    if (!el.hasAttribute("data-on")) return;
    row.parentElement.scrollLeft = row.scrollLeft = 0;
    const card = [...row.children].find((child) => child.contains(e.target));
    const aside = rtl(row) ? row.clientWidth - card.offsetLeft - card.offsetWidth : card.offsetLeft;
    scrollTo({ top: el.offsetTop + Math.max(0, aside - row.clientWidth * 0.3), behavior: "auto" });
  });
  const size = new ResizeObserver(set);
  size.observe(document.body);
  on(mouse, "change", set);
  const forget = motion.onChange(set);
  set();
  return { destroy() { off(); size.disconnect(); forget(); untrack?.(); el.removeAttribute("data-on"); } };
}
