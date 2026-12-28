// <div class="marquee" data-marquee><ul>…</ul></div>: moves by CSS, leans into the page's scroll speed, stops off screen,
// and always has a pause button (moving longer than five seconds needs one). Reduced motion: a plain scroller.
import { clamp, listen, motion, onView } from "./env.js";

export default function mount(el, { pixelsPerSecond = 60, follow = 1 } = {}) {
  const { on, off } = listen();
  const list = el.querySelector("ul"), row = Object.assign(document.createElement("div"), { className: "marquee-row" });
  list.before(row);
  row.append(list);
  const button = el.appendChild(Object.assign(document.createElement("button"), { type: "button", className: "marquee-toggle", textContent: "Pause" }));
  on(button, "click", () => { button.textContent = el.toggleAttribute("data-paused") ? "Play" : "Pause"; });

  const fill = () => {
    while (row.children.length > 1) row.lastChild.remove();
    button.hidden = motion.reduced;
    if (motion.reduced) { el.tabIndex = 0; return el.removeAttribute("data-ready"); }     // now a scroller, so keyboards need to reach it
    el.removeAttribute("tabindex");
    const width = list.offsetWidth;
    for (let n = Math.ceil(el.clientWidth / width); n > 0; n--) { const copy = list.cloneNode(true); copy.ariaHidden = "true"; copy.inert = true; row.append(copy); }
    el.style.setProperty("--loop", `${width}px`);
    el.style.setProperty("--speed", `${width / pixelsPerSecond}s`);
    el.setAttribute("data-ready", "");
  };
  document.fonts.ready.then(fill);
  const size = new ResizeObserver(fill);
  size.observe(el);

  // speed follows the scroll for a moment and settles back; the loop ends itself when it has
  let lastY = scrollY, rate = 1, frame = 0, seen = false;
  const settle = () => {
    const moved = Math.abs(scrollY - lastY);
    lastY = scrollY;
    rate += (1 + clamp(0, moved / 12, 5) * follow - rate) * 0.12;
    const [animation] = row.getAnimations();
    animation?.updatePlaybackRate(rate);
    frame = moved || rate > 1.02 ? requestAnimationFrame(settle) : 0;
  };
  on(window, "scroll", () => { if (seen && !frame && follow && !motion.reduced) { lastY = scrollY - 1; frame = requestAnimationFrame(settle); } }, { passive: true });
  const unsee = onView(el, (now) => { seen = now; row.style.animationPlayState = now ? "" : "paused"; });
  const forget = motion.onChange(fill);
  return { destroy() { off(); size.disconnect(); unsee(); forget(); cancelAnimationFrame(frame); button.remove(); row.replaceWith(list); el.removeAttribute("data-ready"); } };
}
