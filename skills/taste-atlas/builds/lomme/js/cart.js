// cart.js: the basket. Kept in this browser only; the shop page and the checkout page read the same one.
import { PARTS, PRICE, COLOURS, byId, euro } from "./parts.js";
import { picture } from "./drawing.js";
const KEY = "lomme-basket", listeners = new Set();
let lines = []; try { lines = (JSON.parse(localStorage.getItem(KEY)) ?? []).filter((l) => l.id === "lantern" || byId(l.id)); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} listeners.forEach((f) => f()); };
addEventListener("storage", (e) => { if (e.key === KEY) { lines = JSON.parse(e.newValue ?? "[]"); listeners.forEach((f) => f()); } });

export const coloured = (id) => id === "lantern" || !!byId(id)?.coloured;
export const price = (id) => (id === "lantern" ? PRICE : byId(id).price);
export const title = (l) => `${l.id === "lantern" ? "Lomme lantern" : byId(l.id).name}${l.colour ? `, ${COLOURS[l.colour].name.toLowerCase()}` : ""}`;
export const cart = {
  get lines() { return lines; }, get count() { return lines.reduce((n, l) => n + l.qty, 0); }, get sum() { return lines.reduce((n, l) => n + l.qty * price(l.id), 0); },
  onChange(f) { listeners.add(f); f(); },
  add(id, colour) { const c = coloured(id) ? colour : undefined, old = lines.find((l) => l.id === id && l.colour === c); if (old) old.qty = Math.min(9, old.qty + 1); else lines.push({ id, colour: c, qty: 1 }); save(); },
  set(i, qty) { lines[i].qty = Math.min(9, Math.max(1, qty)); save(); },
  remove(i) { const [gone] = lines.splice(i, 1); save(); return () => { lines.splice(i, 0, gone); save(); }; },
  clear() { lines = []; save(); },
};

// ---- delivery ----
export const SHIP = { DK: { name: "Denmark", price: 5, days: [1, 2] }, EU: { name: "Another EU country", price: 9, days: [3, 5] }, NO: { name: "Norway, Switzerland or the UK", price: 14, days: [4, 7], note: "Import tax is not included. The carrier asks you for it." } };
const letter = (id) => !["lantern", "globe", "battery"].includes(id);
export const shipping = (to, list = lines) => (!list.length ? 0 : list.every((l) => letter(l.id)) ? 3 : SHIP[to].price);
const shut = new Set(["12-24", "12-25", "12-26", "12-31", "01-01"]); // the workshop's fixed holidays
const next = (d, n) => { while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !shut.has(`${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)) n--; } return d; };
/** "Tue 5 Jan": sent the next working day, then the carrier's days. */
export function arrives(to, now = new Date()) { const f = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }), day = (n) => f.format(next(new Date(now), 1 + n)).replace(",", ""); return SHIP[to].days.map(day); }

/** Lines with pictures, a stepper and a remove button. */
export function render(el, { onRemove, editable = true } = {}) {
  el.replaceChildren(...lines.map((l, i) => {
    const li = document.createElement("li"), c = COLOURS[l.colour ?? "tomato"], k = l.id === "lantern" ? 0.42 : Math.min(0.62, 48 / (l.id === "handle" ? 130 : 78));
    li.className = "line"; li.style.cssText = `--a:${c.a};--b:${c.b}`;
    li.innerHTML = `<div class="line-pic">${picture(l.id, k)}</div><div class="line-what"><b>${title(l)}</b><span>${euro(price(l.id) * l.qty)}</span></div>${editable ? `<div class="line-edit"><div class="stepper" role="group" aria-label="How many"><button type="button" aria-label="One less" ${l.qty < 2 ? "disabled" : ""}>−</button><output>${l.qty}</output><button type="button" aria-label="One more" ${l.qty > 8 ? "disabled" : ""}>+</button></div><button type="button" class="linkish">Remove</button></div>` : `<span class="line-qty">${l.qty} ×</span>`}`;
    if (editable) { const [less, more, gone] = li.querySelectorAll("button"); less.onclick = () => { cart.set(i, l.qty - 1); el.children[i]?.querySelector("button:not(:disabled)")?.focus(); }; more.onclick = () => { cart.set(i, l.qty + 1); el.children[i]?.querySelectorAll("button")[1]?.focus(); }; gone.onclick = () => { const undo = cart.remove(i); onRemove?.(l, undo); }; }
    return li;
  }));
}
export { PARTS };
