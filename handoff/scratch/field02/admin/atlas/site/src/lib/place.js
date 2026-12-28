// Where the visitor was. The browser remembers a number of pixels, but this page is built section by section after it
// loads, so those pixels point somewhere else by then. We remember the section and how far into it, one note per history
// entry (history.state), so a reload, Back from the Mobile tab and Back from a build all land where they left.
import { lenis, view } from "./motion.js";

const KEY = "atlasPlace";
let resizing = false;
const top = (el) => el.getBoundingClientRect().top + scrollY;
history.scrollRestoration = "manual";
/** The place a build's way back brings along (builds/way-back.js), used once. */
function brought() { try { const p = JSON.parse(sessionStorage.getItem("atlas:return")); sessionStorage.removeItem("atlas:return"); return p; } catch { return null; } }

const type = performance.getEntriesByType?.("navigation")[0]?.type;
/** The place to go back to, or null on a fresh visit. After a reload the note wins over a #section in the address: it is more exact. */
export const place = brought() ?? (type === "reload" || type === "back_forward" ? history.state?.[KEY] ?? null : null);
/** Remember this visit before leaving for a build's own page. */
export function leaving() { note(); try { sessionStorage.setItem("atlas:from", JSON.stringify({ url: location.href, place: history.state?.[KEY] })); } catch { /* private window */ } }

export function note() { // also called by a build just before it takes over the screen
  if (lenis.isStopped || resizing) return; // inside a build or an open sheet the page behind stands still
  const y = scrollY, on = [...document.querySelectorAll("[data-section]")].findLast((s) => top(s) <= y + 1);
  if (on) try { history.replaceState({ ...history.state, [KEY]: { id: on.id, into: Math.round(y - top(on)), h: on.offsetHeight } }, ""); } catch { /* not allowed here: nothing to keep */ }
}

/** Call once all sections are mounted. Heights still settle for a moment (fonts, pictures), so it holds the place until they do. */
export function returnTo(p, then = watch) {
  const el = document.getElementById(p.id); if (!el) return then();
  let still = 0, tries = 0;
  const go = () => {
    const y = Math.round(top(el) + (p.h === el.offsetHeight ? p.into : (p.into / p.h) * el.offsetHeight));
    if (Math.abs(scrollY - y) > 2) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); view.y = y; still = 0; } else still++;
    if (still > 4 || ++tries > 25) stop();
  };
  const stop = () => { clearInterval(t); for (const ev of HANDS) removeEventListener(ev, stop); then(); };
  const t = setInterval(go, 120), HANDS = ["wheel", "touchstart", "keydown", "pointerdown"];
  for (const ev of HANDS) addEventListener(ev, stop, { once: true, passive: true });
  go();
}

/** Start remembering. */
export function watch() {
  let t; addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(note, 180); }, { passive: true });
  addEventListener("pagehide", note);
  // A new width gives every section a new height, so the same pixels are another section: go back to the noted place.
  // On touch only the width counts, because the address bar changes the height all the time.
  let w = innerWidth, wait; const touch = matchMedia("(pointer: coarse)").matches;
  addEventListener("resize", () => {
    if (touch && innerWidth === w) return;
    if (lenis.isStopped) { w = innerWidth; return; }
    w = innerWidth; resizing = true; clearTimeout(wait);
    wait = setTimeout(() => { const p = history.state?.[KEY]; p ? returnTo(p, () => { resizing = false; }) : resizing = false; }, 220);
  });
}
