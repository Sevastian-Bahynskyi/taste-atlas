// Loads only what the page uses: each part is fetched when its attribute is found.
//   import { start } from "./kit/js/kit.js"; start();
// Added markup later? start(thatElement). Leaving the page in a client router? const kit = start(); kit.destroy();
import "./env.js";

const parts = {
  "[data-header]": "header",
  "[data-theme-toggle]": "theme",
  "[data-motion-toggle]": "theme",
  "[commandfor], dialog": "dialog",
  "[data-menu]": "menu",
  "[data-tip]": "tip",
  "[data-tabs]": "tabs",
  "[data-form]": "form",
  "[data-stepper]": "form",
  "[data-hold], [data-copy], [data-why]": "button",
  "[data-reveal], [data-reveal-group]": "reveal",
  "[data-split]": "split",
  "[data-progress]": "progress",
  "[data-pin-x]": "pin",
  "[data-carousel]": "carousel",
  "[data-marquee]": "marquee",
  "[data-roll]": "number",
  "[data-fit]": "fit",
  "[data-video]": "media",
  "[data-magnet], [data-cursor]": "pointer",
  "[data-sound-toggle]": "sound",
  "[data-consent]": "consent",
  "[data-preloader]": "preloader",
  "[data-smooth]": "scroll",
  "a[data-carry]": "transitions",
};
const mounted = new WeakMap();

export function start(scope = document) {
  const made = [];
  for (const [selector, name] of Object.entries(parts)) {
    const found = [...scope.querySelectorAll(selector)];
    if (scope !== document && scope.matches(selector)) found.push(scope);
    if (!found.length) continue;
    import(`./${name}.js`).then(({ default: mount }) => {
      for (const el of found) {
        const done = mounted.get(el) ?? mounted.set(el, new Set()).get(el);
        if (done.has(name)) continue;
        done.add(name);
        made.push({ part: mount(el), forget: () => done.delete(name) });
      }
    }).catch((error) => console.warn(`kit: ${name} did not load, the page works without it`, error));
  }
  return { destroy: () => made.splice(0).forEach(({ part, forget }) => { part?.destroy(); forget(); }) };
}
