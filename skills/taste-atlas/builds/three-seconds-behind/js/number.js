// "We hold the number": digits land in the order they are heard, so 27 starts with the seven.
import { Row, wordsOf } from "./row.js";
import { sizes } from "./score.js";
import { Scene, beat, isWide, windowHeight } from "./scene.js";
import { speak, readNumber } from "./words.js";
import { live } from "./time.js";

export function numberAct(wake) {
  const stage = document.getElementById("number-stage"), form = document.getElementById("number-form"), act = stage.closest(".act");
  const input = form.number, hint = document.getElementById("number-hint");
  const scene = new Scene(act, 1.25), play = beat(scene);
  let value = 27843, rows = null;

  function build() {
    const s = speak(value), wide = isWide(stage.clientWidth);
    stage.textContent = "";
    const heard = s.de.map(g => new Row(wordsOf(g.text), { lang: "de" }));
    const digits = new Row(wordsOf(value.toLocaleString("en-US"), { chars: true, wt: 900 }), { lang: "x", voice: "interpreter", kind: "digits" });
    const said = (wide ? [s.whole.en] : s.en).map(t => new Row(wordsOf(t), { lang: "en", voice: "interpreter" }));
    rows = { s, heard, digits, said, wide };
    stage.append(...heard.map(r => r.el), digits.el, ...said.map(r => r.el));
    score();
  }

  function layout() {
    if (!live) return;
    scene.el.style.top = "";
    if (!rows || rows.wide !== isWide(stage.clientWidth)) { const said = rows?.digits.said; build(); if (said) finish(); }
    const width = stage.clientWidth, z = sizes(width, innerHeight), full = windowHeight(), { heard, digits, said } = rows;
    if (rows.wide) {
      // text left, German right, and the figure across everything at the bottom
      const x = width * .39, lead = Math.min(width * .1, full * .5 / heard.length);
      heard.forEach((r, i) => { r.layout(lead, width - x - z.m); r.place(i * lead + lead * .1); r.el.style.left = x + "px"; });
      said[0].layout(Math.min(width * .07, full * .12), z.room, 1.2);
      const foot = full - said[0].fs * 1.02;
      said[0].place(foot); said[0].el.style.left = z.m + "px";
      let left = z.m, room = z.room, size = Math.min(width * .36, full * .66);
      // the figure takes what the text leaves: the lower it is, the wider its letters get
      scene.pocket(z.m, full * .02, width * .35, 1e4);
      size = Math.min(size, (foot - scene.say.offsetHeight - full * .03) / .84);
      if (size < width * .15) { // a low window: figure and text stand side by side
        left = x; room = width - x - z.m; size = Math.min(width * .25, (foot - heard.length * lead) / .87);
      }
      digits.layout(size, room, 1); digits.place(foot - digits.fs * .87); digits.el.style.left = left + "px";
      stage.style.height = full + "px";
    } else {
      scene.stack();
      heard.forEach((r, i) => { r.layout(z.fs, z.room); r.place(i * z.lead); r.el.style.left = z.m + "px"; });
      digits.layout(Math.min(z.room * .34, innerHeight * .62), z.room);
      const y = Math.max(0, heard.length - 1.6) * z.lead;
      digits.place(y); digits.el.style.left = z.m + "px";
      const below = y + digits.fs * .86;
      said.forEach((r, i) => { r.layout(z.fs, z.room); r.place(below + i * z.lead); r.el.style.left = z.m + "px"; });
      stage.style.height = below + said.length * z.lead + z.lead * .3 + "px";
    }
    scene.pin();
  }

  const land = i => rows.digits.spans[i].classList.add("in");
  function finish() {
    const { heard, digits, said } = rows;
    [...heard, digits, ...said].forEach(r => r.say(r.words.length, 0, true)); digits.spans.forEach((_, i) => land(i));
  }

  function score(restart) {
    const { s, heard, digits, said } = rows;
    // the whole figure has its place from the start; what has not been heard yet is a hole
    digits.layout(100, 1000); digits.say(digits.words.length, 0, true);
    const at = []; // position from the right, without the comma, to position in the row
    [...digits.words].reverse().forEach((w, i) => { if (/\d/.test(w.text)) at.push(digits.words.length - 1 - i); });
    const steps = [];
    s.de.forEach((g, i) => {
      steps.push([i, () => heard[i].say(1, 0)]);
      g.hear.forEach((h, j) => steps.push([i + 3 + j * .65, () => land(at[h.at])]));
    });
    const end = s.de.length + 3;
    // zeros are never said. They are what is left, and so is the comma
    steps.push([end - .2, () => digits.spans.forEach((_, i) => land(i))]);
    said.forEach((r, i) => r.words.forEach((_, k) => steps.push([end + i * .6 + k * .2, () => r.say(k + 1, 0)])));
    play.load(steps, { restart });
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const n = readNumber(input.value);
    if (n === null) { hint.textContent = "Please type a whole number from 0 to 999,999."; input.focus(); return; }
    value = n; input.value = n.toLocaleString("en-US");
    const { whole } = speak(n);
    hint.innerHTML = `<span lang="de"></span>`; hint.firstChild.textContent = whole.de;
    // the plain sentence: read by screen readers, and by everybody when the page does not move
    const plain = act.querySelector(".plain");
    plain.firstElementChild.textContent = whole.de; plain.lastChild.textContent = " " + whole.en;
    if (!live) return;
    build(); layout(); score(true); wake();
    const box = stage.getBoundingClientRect();
    if (box.top > innerHeight * .45) scrollBy({ top: box.top - innerHeight * .28, behavior: "smooth" });
  });
  return { layout, tick: now => rows ? play.tick(now) : false };
}
