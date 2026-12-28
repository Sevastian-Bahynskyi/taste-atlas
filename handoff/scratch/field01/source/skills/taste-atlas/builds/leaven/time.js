// A time written in bread or raw dough. The text stays in the page for readers; the numerals are pictures laid over each other's air.
import { motion } from "../../kit/js/env.js";

import { LAP, NAME, WIDE, one, timeHtml } from "./nums.js";

/** The same numerals for a canvas. A row is measured in its own height. */
export const digits = (() => {
  const ready = {}; let asked = null;
  return {
    load: () => (asked ??= Promise.all(["crust", "dough"].flatMap((look) => [..."0123456789:"].map((ch) => new Promise((done) => { const img = new Image(); img.onload = img.onerror = () => { ready[look + ch] = img; done(); }; img.src = `img/${look}/${NAME[ch] ?? ch}${innerWidth < 832 ? "-s" : ""}.webp`; }))))),
    row(ctx, text, look, x, y, h, alpha) { ctx.globalAlpha = alpha; for (const ch of text) { const img = ready[look + ch], w = (WIDE[ch] + 40) / 200; if (img?.naturalWidth) ctx.drawImage(img, x, y, w * h, h); x += (w - LAP) * h; } ctx.globalAlpha = 1; },
  };
})();
export const digitWidth = (text) => [...text].reduce((n, ch) => n + (WIDE[ch] + 40) / 200 - LAP, LAP);

export function mountTime(el) {
  let look = el.dataset.time, text = el.textContent.trim(), last = 0; const sizes = el.dataset.sizes ?? "7rem";
  if (!el.querySelector(".nums")) el.innerHTML = timeHtml(text, look, sizes);
  const label = el.querySelector(".sr-only"), row = el.querySelector(".nums");
  return {
    /** next: the new text. kind: raw or baked, if that changes too. */
    set(next, kind = look, spoken = next) {
      if (next === text && kind === look) return;
      const same = next.length === text.length, all = kind !== look, quick = performance.now() - last < 140; last = performance.now();
      label.textContent = spoken;
      const old = [...row.children], put = document.createElement("template"); put.innerHTML = [...next].map((ch) => one(ch, kind, sizes)).join("");
      [...put.content.children].forEach((img, i) => {
        if (same && !all && next[i] === text[i]) return;
        if (old[i]) old[i].replaceWith(img); else row.append(img);
        if (!motion.reduced && !quick) img.animate([{ transform: "scale(1.09, .76)" }, { transform: "scale(.96, 1.06)", offset: 0.55 }, { transform: "none" }], { duration: 280, easing: "ease-out", delay: i * 18, fill: "backwards" });   // it drops onto the table
      });
      old.slice(next.length).forEach((img) => img.remove());
      text = next; look = kind;
    },
    destroy() {},
  };
}
