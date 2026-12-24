// Dialogs, drawers and the menu overlay are plain HTML: <button commandfor="id" command="show-modal"> and <dialog id="id" closedby="any">.
// This file covers browsers without those attributes, closes a menu when one of its links is followed, and lets a drawer be dragged away.
import { listen } from "./env.js";

export default function mount(el) {
  const { on, off } = listen();
  if (el.matches("[commandfor]") && !("commandForElement" in HTMLButtonElement.prototype)) {
    on(el, "click", () => {
      const target = document.getElementById(el.getAttribute("commandfor"));
      ({ "show-modal": () => target.showModal(), close: () => target.close(), "request-close": () => target.close(), "toggle-popover": () => target.togglePopover() })[el.getAttribute("command")]?.();
    });
  }
  if (el.localName === "dialog") {
    if (!("closedBy" in el) && el.getAttribute("closedby") === "any") on(el, "click", (e) => {
      const box = el.getBoundingClientRect();
      if (e.target === el && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) el.close();
    });
    on(el, "click", (e) => { if (e.target.closest?.('a[href*="#"]')) el.close(); });
    const grip = el.querySelector(".drawer-grip");
    if (grip) {
      let from = 0, at = 0, time = 0;
      on(grip, "pointerdown", (e) => { from = e.clientY; time = e.timeStamp; at = 0; grip.setPointerCapture(e.pointerId); el.dataset.dragging = ""; });
      on(grip, "pointermove", (e) => { if ("dragging" in el.dataset) { at = Math.max(0, e.clientY - from); el.style.setProperty("--drag", `${at}px`); } });
      const drop = (e) => {
        if (!("dragging" in el.dataset)) return;
        delete el.dataset.dragging;
        const flick = at / Math.max(1, e.timeStamp - time) > 0.5;          // px per ms
        if (at > el.offsetHeight * 0.35 || (flick && at > 24)) el.close();
        el.style.removeProperty("--drag");
      };
      on(grip, "pointerup", drop);
      on(grip, "pointercancel", drop);
    }
  }
  return { destroy: off };
}
