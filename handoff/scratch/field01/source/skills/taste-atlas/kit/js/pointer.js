// data-magnet="0.3"  the element leans toward the mouse by that share of the distance and springs back. One per screen.
// data-cursor="Drag" a small label follows the mouse over the element. It repeats what the page already says; touch never sees it.
import { listen, motion, mouse } from "./env.js";
let label;

export default function mount(el) {
  if (!mouse.matches) return { destroy() {} };
  const { on, off } = listen();
  if (el.dataset.magnet !== undefined) {
    const pull = Number(el.dataset.magnet) || 0.3;
    on(el, "pointermove", (e) => {
      if (motion.reduced) return;
      const box = el.getBoundingClientRect();
      el.style.transition = "transform 120ms ease-out";
      el.style.transform = `translate(${((e.clientX - box.left - box.width / 2) * pull).toFixed(1)}px, ${((e.clientY - box.top - box.height / 2) * pull).toFixed(1)}px)`;
    });
    on(el, "pointerleave", () => { el.style.transition = "transform 600ms var(--spring)"; el.style.transform = ""; });
  }
  if (el.dataset.cursor !== undefined) {
    label ??= document.body.appendChild(Object.assign(document.createElement("div"), { className: "cursor-label", ariaHidden: "true" }));
    const follow = (e) => { label.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`; };
    on(el, "pointerenter", (e) => { label.textContent = el.dataset.cursor; follow(e); label.toggleAttribute("data-on", true); });
    on(el, "pointermove", follow);
    on(el, "pointerleave", () => label.removeAttribute("data-on"));
  }
  return { destroy() { off(); el.style.transform = ""; } };
}
