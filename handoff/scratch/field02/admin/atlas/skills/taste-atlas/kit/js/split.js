// data-split="lines | words | chars" on a heading or short paragraph. It waits for the web font, plays once in view, and then
// restores the original markup, so resizing, selecting, translating and copying work on real text. Screen readers get the whole
// sentence at every moment. Inline tags (<em>, <a>) survive.
import { motion, onView } from "./env.js";

const joined = /[\u0600-\u06FF\u0750-\u077F\u0590-\u05FF\u0900-\u0DFF]/;    // scripts whose letters connect or combine: never cut into characters
const fonts = Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1200))]);

export default function mount(el, { by = el.dataset.split || "lines" } = {}) {
  const original = [...el.childNodes], text = el.textContent.trim();
  let stop = () => {}, gone = false, timer;
  const below = el.getBoundingClientRect().top > innerHeight * 0.92;
  if (motion.reduced || (!below && performance.now() > 4000)) return { destroy() {} };      // late script: leave the words alone
  if (by === "chars" && joined.test(text)) by = "words";

  const restore = () => { clearTimeout(timer); stop(); if (gone) return; gone = true; el.replaceChildren(...original); el.classList.remove("is-played"); el.style.visibility = ""; };

  fonts.then(() => {
    if (gone) return;
    const show = document.createElement("span"), units = [];
    show.ariaHidden = "true";
    show.append(...original.map((node) => node.cloneNode(true)));
    const lang = el.closest("[lang]")?.lang || undefined;
    const segments = (value, granularity) => [...new Intl.Segmenter(lang, { granularity }).segment(value)].map((s) => s.segment);
    const walker = document.createTreeWalker(show, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const bits = node.data.split(/(\s+)/).filter(Boolean).map((bit) => {
        if (/^\s+$/.test(bit)) return " ";
        const word = Object.assign(document.createElement("span"), { className: "split-word" });
        for (const piece of by === "chars" ? segments(bit, "grapheme") : [bit]) {
          const unit = Object.assign(document.createElement("span"), { className: "split-unit", textContent: piece });
          word.append(unit);
          units.push(unit);
        }
        return word;
      });
      node.replaceWith(...bits);
    }
    el.replaceChildren(Object.assign(document.createElement("span"), { className: "sr-only", textContent: text }), show);

    // "lines": every word knows which line it fell on; words of one line move as one
    let line = -1, top = -1e9;
    units.forEach((unit, i) => {
      if (by !== "lines") return unit.style.setProperty("--i", i);
      const y = unit.parentElement.offsetTop;
      if (Math.abs(y - top) > 4) { line++; top = y; }
      unit.style.setProperty("--i", line);
    });
    const gap = { lines: 90, words: 35, chars: 18 }[by], last = by === "lines" ? line : units.length - 1;
    el.style.setProperty("--step-delay", `${gap}ms`);
    stop = onView(el, (seen) => {
      if (!seen) return;
      stop();
      requestAnimationFrame(() => el.classList.add("is-played"));
      const tempo = parseFloat(getComputedStyle(el).getPropertyValue("--tempo")) || 1;
      timer = setTimeout(restore, last * gap + 820 * tempo + 150);
    }, { rootMargin: "0px 0px -8% 0px" });
  });
  const forget = motion.onChange((reduced) => reduced && restore());
  return { destroy() { forget(); restore(); } };
}
