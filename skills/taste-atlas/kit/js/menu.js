// <button popovertarget="m" data-menu>Options</button> <div id="m" class="menu" popover> buttons or links </div>
// The popover opens, closes and floats by itself; this adds arrow keys, Home, End, type-ahead and the fallback position.
// An item with data-keep (a switch, say) leaves the menu open.
import { listen, rtl } from "./env.js";

export default function mount(button) {
  const { on, off } = listen();
  const menu = document.getElementById(button.getAttribute("popovertarget"));
  const items = () => [...menu.querySelectorAll("a, button:not(:disabled)")];
  const anchored = CSS.supports("position-area: block-end");
  on(menu, "toggle", (e) => {
    const open = e.newState === "open";
    button.setAttribute("aria-expanded", open);
    if (!open) return;
    if (!anchored) {
      const at = button.getBoundingClientRect(), side = rtl(button) ? at.right - menu.offsetWidth : at.left;
      Object.assign(menu.style, { position: "fixed", margin: 0, top: `${at.bottom + 6}px`, left: `${Math.max(8, Math.min(side, innerWidth - menu.offsetWidth - 8))}px` });
    }
    items()[0]?.focus({ preventScroll: true });
  });
  on(menu, "keydown", (e) => {
    const list = items(), at = list.indexOf(document.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[e.key];
    if (next !== undefined) { e.preventDefault(); list.at(next % list.length).focus(); }
    else if (e.key.length === 1 && e.key !== " ") [...list.slice(at + 1), ...list].find((item) => item.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()))?.focus();
  });
  on(menu, "click", (e) => { if (e.target.closest("a, button") && !e.target.closest("[data-keep]")) { menu.hidePopover(); button.focus({ preventScroll: true }); } });
  on(button, "keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); menu.showPopover({ source: button }); } });
  return { destroy: off };
}
