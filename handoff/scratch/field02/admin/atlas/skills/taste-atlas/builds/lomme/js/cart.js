// cart.js: the basket. Kept in this browser only; the shop page and the checkout page read the same one.
import { PARTS, PRICE, COLOURS, byId, euro } from "./parts.js";
const pageColour = () => document.documentElement.dataset.colour;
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
const nb = "\u00a0", fmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }), say = (d) => fmt.format(d).replace(",", "").replaceAll(" ", nb);
/** Dates as words that never break in the middle: ["Tue 5 Jan", "Wed 6 Jan"]. Sent the next working day, then the carrier's days. */
export function arrives(to, now = new Date()) { return SHIP[to].days.map((n) => say(next(new Date(now), 1 + n))); }
/** "on Tue 5 Jan" or "between Tue 5 Jan and Thu 7 Jan" */
export function when(to, now) { const [a, b] = arrives(to, now); return a === b ? `on ${a}` : `between ${a} and ${b}`; }
const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, open = (d) => d.getDay() % 6 !== 0 && !shut.has(`${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
/** The weeks from the one we send in to the one it arrives in: [{ n, month, name, kind }], kind = "shut" | "open" | "sent" | "here". */
export function calendar(to, now = new Date()) {
  const sent = next(new Date(now), 1), [a, b] = SHIP[to].days.map((n) => next(new Date(now), 1 + n)), d = new Date(sent), out = []; d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); d.setHours(12, 0, 0, 0); const last = new Date(b); last.setHours(23);
  while (out.length % 7 || d <= last || out.length < 14) { const at = new Date(d), noon = (q) => { const c = new Date(q); c.setHours(12, 0, 0, 0); return c; }; out.push({ n: d.getDate(), month: !out.length || d.getDate() === 1 ? d.toLocaleDateString("en-GB", { month: "short" }) : "", name: say(at), kind: !open(at) ? "shut" : key(at) === key(sent) ? "sent" : at >= noon(a) && at <= noon(b) ? "here" : "open" }); d.setDate(d.getDate() + 1); }
  return out;
}

/** A picture of the lantern or one part, photographed from the 3D model in the chosen colour (make-pictures.mjs prints the sheets). */
const ORDER = ["lantern", ...PARTS.map((p) => p.id)];
export const photo = (id, colour = "tomato") => `<span class="photo" style="--n:${ORDER.indexOf(id)};background-image:url(img/parts-${colour}.webp)" aria-hidden="true"></span>`;

/** Lines with pictures, a stepper and a remove button. */
export function render(el, { onRemove, editable = true } = {}) {
  el.replaceChildren(...lines.map((l, i) => {
    const li = document.createElement("li"); li.className = "line";
    li.innerHTML = `<div class="line-pic">${photo(l.id, l.colour ?? pageColour())}</div><div class="line-what"><b>${title(l)}</b><span>${euro(price(l.id) * l.qty)}</span></div>${editable ? `<div class="line-edit"><div class="stepper" role="group" aria-label="How many"><button type="button" aria-label="One less" ${l.qty < 2 ? "disabled" : ""}>−</button><output>${l.qty}</output><button type="button" aria-label="One more" ${l.qty > 8 ? "disabled" : ""}>+</button></div><button type="button" class="linkish">Remove</button></div>` : `<span class="line-qty">${l.qty} ×</span>`}`;
    if (editable) { const [less, more, gone] = li.querySelectorAll("button"); less.onclick = () => { cart.set(i, l.qty - 1); el.children[i]?.querySelector("button:not(:disabled)")?.focus(); }; more.onclick = () => { cart.set(i, l.qty + 1); el.children[i]?.querySelectorAll("button")[1]?.focus(); }; gone.onclick = () => { const undo = cart.remove(i); onRemove?.(l, undo); }; }
    return li;
  }));
}
export { PARTS };
