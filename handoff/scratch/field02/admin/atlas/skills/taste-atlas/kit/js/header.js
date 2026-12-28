// <header class="header" data-header>: leaves while you read down, comes back when you scroll up, tab into it, or reach the top.
import { listen } from "./env.js";

export default function mount(el, { after = 160, turn = 6 } = {}) {
  const { on, off } = listen();
  let last = scrollY;
  const update = () => {
    const y = Math.max(0, scrollY), moved = y - last;
    el.toggleAttribute("data-stuck", y > 4);
    if (y < after || el.contains(document.activeElement)) el.removeAttribute("data-away");
    else if (Math.abs(moved) > turn) el.toggleAttribute("data-away", moved > 0);
    if (Math.abs(moved) > turn || y < after) last = y;
  };
  on(window, "scroll", update, { passive: true });
  on(el, "focusin", () => el.removeAttribute("data-away"));
  update();
  return { destroy: off };
}
