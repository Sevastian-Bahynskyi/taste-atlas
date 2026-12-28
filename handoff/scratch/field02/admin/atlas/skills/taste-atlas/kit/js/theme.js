// <button data-theme-toggle>, <button data-motion-toggle>. Both remember, both can return to the system setting.
// Put this line in <head> so a remembered theme never flashes:
//   <script>try{document.documentElement.style.colorScheme=localStorage.theme||""}catch{}</script>
import { listen, motion, store } from "./env.js";
const root = document.documentElement;
// what is really shown: a skin may be dark by default, whatever the system says
export const isDark = () => { const used = getComputedStyle(root).colorScheme; return used === "dark" || (used.includes("dark") && used !== "only light" && matchMedia("(prefers-color-scheme: dark)").matches); };

export function setTheme(theme) {                    // "light", "dark", or null for the system setting
  store.set("theme", theme);
  root.classList.add("still");                       // everything changes at once, not each button at its own speed
  root.style.colorScheme = theme ?? "";
  // browser chrome follows the real background, whatever the skin is
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => { meta.removeAttribute("media"); meta.content = getComputedStyle(document.body).backgroundColor; });
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("still")));
}

export default function mount(el) {
  const { on, off } = listen();
  if (el.matches("[data-theme-toggle]")) {
    const show = () => el.setAttribute("aria-pressed", isDark());
    on(el, "click", () => { setTheme(isDark() ? "light" : "dark"); show(); });
    show();
  }
  if (el.matches("[data-motion-toggle]")) {
    const show = () => el.setAttribute("aria-pressed", motion.reduced);
    on(el, "click", () => motion.set(motion.reduced ? "full" : "reduced"));
    const stop = motion.onChange(show);
    show();
    return { destroy() { off(); stop(); } };
  }
  return { destroy: off };
}
