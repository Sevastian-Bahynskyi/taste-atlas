// data-hold="900"      hold to confirm: fires "held" when the press lasted; letting go early cancels
// data-copy="text"     copies the text (or the element it points to with #id), says "Copied" on the button for 1.6 s
// data-why="reason"    on an aria-disabled button: a press explains what is missing instead of doing nothing
import { listen } from "./env.js";
import { toast } from "./toast.js";

// Runs a promise with the button showing it: busy, then a drawn tick, or back to normal so it can be tried again.
export async function busy(button, promise, { done } = {}) {
  const label = button.querySelector("span") ?? button, text = label.textContent;
  button.style.minInlineSize = `${button.offsetWidth}px`;
  button.setAttribute("aria-busy", "true");
  try {
    const result = await promise;
    if (done) { label.textContent = done; button.dataset.done = ""; setTimeout(() => { label.textContent = text; delete button.dataset.done; button.style.minInlineSize = ""; }, 1800); }
    return result;
  } finally { button.removeAttribute("aria-busy"); if (!done) button.style.minInlineSize = ""; }
}

export default function mount(el) {
  const { on, off } = listen();
  if (el.dataset.copy !== undefined) on(el, "click", () => {
    const source = el.dataset.copy.startsWith("#") ? document.querySelector(el.dataset.copy) : null;
    busy(el, navigator.clipboard.writeText(source ? source.textContent.trim() : el.dataset.copy), { done: "Copied" })
      .catch(() => toast("Copying is blocked here. Select the text and copy it by hand."));
  });
  if (el.dataset.why !== undefined) on(el, "click", (e) => {
    if (el.getAttribute("aria-disabled") !== "true") return;
    e.preventDefault(); e.stopImmediatePropagation();
    toast(el.dataset.why);
  }, { capture: true });
  if (el.dataset.hold !== undefined) {
    const need = Number(el.dataset.hold) || 900;
    let started = 0, frame = 0;
    const paint = (now) => {
      const p = Math.min(1, (now - started) / need);
      el.style.setProperty("--progress", p);
      if (p < 1) { frame = requestAnimationFrame(paint); return; }
      stop();
      el.dispatchEvent(new CustomEvent("held", { bubbles: true }));
    };
    const start = () => { if (!started) { started = performance.now(); frame = requestAnimationFrame(paint); } };
    const stop = () => { cancelAnimationFrame(frame); started = 0; el.style.setProperty("--progress", 0); };
    on(el, "pointerdown", start);
    for (const type of ["pointerup", "pointerleave", "pointercancel", "blur"]) on(el, type, stop);
    on(el, "keydown", (e) => { if ([" ", "Enter"].includes(e.key)) { e.preventDefault(); start(); } });
    on(el, "keyup", stop);
    on(el, "contextmenu", (e) => e.preventDefault());         // long press on a phone
  }
  return { destroy: off };
}
