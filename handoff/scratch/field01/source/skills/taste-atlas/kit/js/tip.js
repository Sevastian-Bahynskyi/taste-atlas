// <button aria-label="Swap" data-tip="Swap harbours">: one shared bubble. Waits 500 ms, then is instant for its neighbours.
// Mouse and keyboard only: on touch a tip can't be reached, so never put needed information in one.
import { listen } from "./env.js";
let bubble, wait, warmUntil = 0;

function show(el) {
  bubble ??= Object.assign(document.createElement("div"), { className: "tip", id: "kit-tip", popover: "manual", role: "tooltip" });
  (el.closest("dialog") ?? document.body).append(bubble);
  bubble.textContent = el.dataset.tip;
  el.setAttribute("aria-describedby", "kit-tip");
  bubble.showPopover({ source: el });
  if (!CSS.supports("position-area: block-end")) {
    const at = el.getBoundingClientRect();
    Object.assign(bubble.style, { position: "fixed", margin: 0, left: `${Math.max(8, at.left + at.width / 2 - bubble.offsetWidth / 2)}px`, top: `${Math.max(8, at.top - bubble.offsetHeight - 8)}px` });
  }
}
function hide(el) {
  clearTimeout(wait);
  el.removeAttribute("aria-describedby");
  if (bubble?.matches(":popover-open")) { bubble.hidePopover(); warmUntil = performance.now() + 400; }
}

export default function mount(el) {
  const { on, off } = listen();
  on(el, "pointerenter", (e) => { if (e.pointerType === "mouse") wait = setTimeout(show, performance.now() < warmUntil ? 0 : 500, el); });
  on(el, "pointerleave", () => hide(el));
  on(el, "pointerdown", () => hide(el));
  on(el, "focus", () => el.matches(":focus-visible") && show(el));
  on(el, "blur", () => hide(el));
  on(document, "keydown", (e) => e.key === "Escape" && hide(el));
  return { destroy() { hide(el); off(); } };
}
