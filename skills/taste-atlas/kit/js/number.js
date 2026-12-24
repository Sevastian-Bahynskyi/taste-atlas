// <output data-roll>€48.50</output>: when the text changes, the digits that changed roll to their new value.
// Set it with roll(el, "€61.00"). Use it for numbers that change under the reader's hands, not to dress up a static one.
import { motion } from "./env.js";

export function roll(el, text) {
  const old = el.dataset.value ?? el.textContent;
  el.dataset.value = text;
  const plain = Object.assign(document.createElement("span"), { className: "sr-only", textContent: text });
  const show = Object.assign(document.createElement("span"), { className: "roll", ariaHidden: "true" });
  const before = [...old].reverse(), columns = [];
  // digits are matched from the right, so units roll to units when the length changes
  [...text].reverse().forEach((char, i) => {
    if (!/\d/.test(char)) return show.prepend(char);
    const box = Object.assign(document.createElement("span"), { className: "roll-digit" }), strip = document.createElement("span");
    for (let d = 0; d < 10; d++) strip.append(Object.assign(document.createElement("span"), { textContent: d }));
    strip.style.setProperty("--d", /\d/.test(before[i] ?? "") && !motion.reduced ? before[i] : char);
    columns.push([strip, char]);
    box.append(strip);
    show.prepend(box);
  });
  el.replaceChildren(plain, show);
  requestAnimationFrame(() => requestAnimationFrame(() => columns.forEach(([strip, char]) => strip.style.setProperty("--d", char))));
}

export default function mount(el) {
  const text = el.dataset.value ?? el.textContent.trim();      // a script may have set it already
  roll(el, text);
  return { destroy() { el.textContent = el.dataset.value ?? text; } };
}
