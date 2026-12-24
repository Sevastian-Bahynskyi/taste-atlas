// import { toast } from "./toast.js"; toast("Crossing saved"); toast("Crossing removed", { action: "Undo", onAction: restore });
// For things that already happened. Errors people must act on belong next to the field or button, not here.
let region;

export function toast(text, { action, onAction, seconds = action ? 8 : 4 } = {}) {
  region ??= Object.assign(document.createElement("div"), { className: "toasts", popover: "manual", role: "status" });
  const host = document.querySelector("dialog:modal") ?? document.body;
  if (region.parentElement !== host) host.append(region);
  if (region.matches(":popover-open")) region.hidePopover();      // re-open: always on top of the newest layer
  region.showPopover();
  while (region.children.length > 2) region.firstElementChild.remove();

  const el = Object.assign(document.createElement("div"), { className: "toast" });
  el.append(Object.assign(document.createElement("span"), { textContent: text }));
  let timer;
  const close = () => {
    clearTimeout(timer);
    el.dataset.leaving = "";
    setTimeout(() => { el.remove(); if (!region.children.length && region.isConnected && region.matches(":popover-open")) region.hidePopover(); }, 250);
  };
  const count = () => { timer = setTimeout(close, seconds * 1000); };
  if (action) el.append(Object.assign(document.createElement("button"), { type: "button", textContent: action, onclick() { onAction?.(); close(); } }));
  // reading or reaching for the button stops the clock
  el.addEventListener("pointerenter", () => clearTimeout(timer));
  el.addEventListener("pointerleave", count);
  el.addEventListener("focusin", () => clearTimeout(timer));
  el.addEventListener("focusout", count);
  region.append(el);
  count();
  return close;
}
