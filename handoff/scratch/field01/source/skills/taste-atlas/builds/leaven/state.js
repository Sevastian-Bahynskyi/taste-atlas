// The visitor's night, shared by all pages: { open, orders, ovens, hands }. Kept in this browser; a link can carry it too.
import { DOUGHS, LIMITS, START } from "./plan.js";

const KEY = "leaven-night", clamp = (n, [a, b]) => Math.min(b, Math.max(a, n));
const clean = (s) => ({
  open: Math.round(clamp(+s.open || START.open, LIMITS.open) / 5) * 5,
  ovens: clamp(Math.round(+s.ovens) || START.ovens, LIMITS.ovens), hands: clamp(Math.round(+s.hands) || START.hands, LIMITS.hands),
  orders: Object.fromEntries(DOUGHS.map((d) => [d.id, clamp(Math.round(+(s.orders?.[d.id] ?? START.orders[d.id])) || 0, [0, d.max])])),
});
const pack = (s) => [s.open, s.ovens, s.hands, ...DOUGHS.map((d) => s.orders[d.id])].join(".");
const unpack = (text) => { const [open, ovens, hands, ...n] = text.split(".").map(Number); return { open, ovens, hands, orders: Object.fromEntries(DOUGHS.map((d, i) => [d.id, n[i]])) }; };

function read() {
  const linked = /[?&]night=([\d.]+)/.exec(location.search);
  if (linked) return clean(unpack(linked[1]));
  try { return clean(JSON.parse(localStorage.getItem(KEY)) ?? START); } catch { return clean(START); }
}
let now = read();
const listeners = new Set();
export const night = {
  get value() { return now; },
  /** change: any part of the night; orders are merged. */
  set(change) {
    const next = clean({ ...now, ...change, orders: { ...now.orders, ...change.orders } });
    if (pack(next) === pack(now)) return;
    const before = now; now = next;
    try { localStorage.setItem(KEY, JSON.stringify(now)); } catch {}
    listeners.forEach((fn) => fn(now, before));
  },
  watch(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  link: (page = location.href) => { const url = new URL(page, location.href); url.search = `?night=${pack(now)}`; url.hash = ""; return url.href; },
  reset() { this.set(START); },
};
// A link's night becomes this visitor's own at once, so the next page finds it.
if (/[?&]night=/.test(location.search)) { try { localStorage.setItem(KEY, JSON.stringify(now)); } catch {} history.replaceState(null, "", location.pathname + location.hash); }

/** The next opening whose first job has not passed yet. first: minutes before opening. */
export function nextDoors(open, first, at = new Date()) {
  const doors = new Date(at.getFullYear(), at.getMonth(), at.getDate(), 0, open);
  while (doors.getTime() + first * 60000 < at.getTime()) doors.setDate(doors.getDate() + 1);
  return doors;
}
