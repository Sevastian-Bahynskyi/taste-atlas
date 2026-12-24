// Shared by every part: the one decision about motion, safe storage, and "is it on screen".
const root = document.documentElement;
const system = matchMedia("(prefers-reduced-motion: reduce)");
const listeners = new Set();

export const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch {} },
};

// data-motion on <html> is "full" or "reduced"; CSS and JS read only that.
export const motion = {
  get reduced() { return root.dataset.motion === "reduced"; },
  set(choice) { store.set("motion", choice); apply(); },          // "full", "reduced", or null for the system setting
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};
function apply() {
  const next = store.get("motion") ?? (system.matches ? "reduced" : "full");
  if (root.dataset.motion === next) return;
  root.dataset.motion = next;
  listeners.forEach((fn) => fn(next === "reduced"));
}
root.classList.add("js");
apply();
system.addEventListener("change", apply);

export const mouse = matchMedia("(hover: hover) and (pointer: fine)");
export const clamp = (min, value, max) => Math.min(max, Math.max(min, value));
export const rtl = (el) => getComputedStyle(el).direction === "rtl";

// onView(el, seen => …): called with true or false each time the element enters or leaves the screen.
export function onView(el, fn, options) {
  const io = new IntersectionObserver((entries) => fn(entries.at(-1).isIntersecting, entries.at(-1)), options);
  io.observe(el);
  return () => io.disconnect();
}

// Listeners that go away together: const { on, off } = listen(); on(el, "click", fn); off();
export function listen() {
  const stop = new AbortController();
  return { on: (target, type, fn, options) => target.addEventListener(type, fn, { ...options, signal: stop.signal }), off: () => stop.abort() };
}
