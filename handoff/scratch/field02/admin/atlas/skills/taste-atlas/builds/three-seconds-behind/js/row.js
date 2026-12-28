// One line of speech. Words arrive one by one: the first has the whole width, every next one pushes in.
import { measure, fit } from "./fit.js";

const WEIGHT = 760;

/** Cut a span from the page (or a plain string) into words. <b> is a stressed word: heavier and wider. */
export function wordsOf(source, { laugh, chars, wt, two } = {}) {
  const out = [];
  const add = (text, stress) => {
    const parts = laugh ? text.match(/ha/gi) : chars ? [...text] : text.match(/\S+\s*/g) || [];
    parts.forEach(p => out.push({ text: p, wt: wt ?? (stress ? 900 : WEIGHT), mod: stress ? 1.35 : 1, stress, two }));
  };
  if (typeof source === "string") add(source, false);
  else source.childNodes.forEach(n => {
    // keep the space between "drei" and "Sekunden" on the word before it
    const t = n.textContent, lead = t.match(/^\s+/);
    if (lead && out.length) { out.at(-1).text += " "; }
    add(t.trimStart(), n.nodeName === "B");
  });
  if (laugh) out.forEach((w, i) => { w.mod = [1, 1.9, .8, 1.5, .6, 2.2][i % 6]; w.wt = [900, 500, 900, 300, 800, 900][i % 6]; });
  if (out.length) out.at(-1).text = out.at(-1).text.trimEnd();
  return out;
}

export class Row {
  constructor(words, { lang, voice = "speaker", kind, by, size } = {}) {
    this.words = words; this.size = size; this.kind = kind;
    this.said = 0; this.times = [];
    this.el = document.createElement("div");
    this.el.className = `row ${voice === "speaker" ? "s" : "i"} ${kind || ""} ${by || ""}`;
    this.el.lang = lang;
    this.spans = words.map(w => {
      const s = document.createElement("span");
      s.textContent = w.text;
      if (w.stress) s.className = "b";
      if (w.wt !== WEIGHT && !w.stress) s.style.fontWeight = w.wt;
      this.el.append(s);
      return s;
    });
  }
  /** Work out the letter widths for every state, from one word to all of them. */
  layout(fs, room, most) {
    measure(this.words);
    const all = fit(this.words, room / fs, most);
    this.fs = fs * all.scale;
    this.steps = this.words.map((_, k) => k + 1 === this.words.length ? all.stretch : fit(this.words.slice(0, k + 1), room / this.fs).stretch);
    this.el.style.fontSize = this.fs + "px";
    if (this.said) this.set(this.said, true);
  }
  place(y) { this.y = y; this.el.style.top = y + "px"; }
  set(k, now) {
    this.el.classList.toggle("now", !!now);
    const step = this.steps?.[k - 1];
    this.spans.forEach((s, i) => {
      if (i < k && !s.classList.contains("on")) { s.classList.add("on"); s.style.fontStretch = "50%"; }
      if (i >= k) s.classList.remove("on");
    });
    if (!now) this.el.offsetWidth; // new words start narrow, then push
    if (step) this.spans.forEach((s, i) => { if (i < k) s.style.fontStretch = step[i].toFixed(1) + "%"; });
  }
  /** Say the first k words. Remembers when each word was said: the late voice needs that. */
  say(k, time, now) {
    if (k <= this.said) return;
    while (this.times.length < k) this.times.push(time);
    this.said = k;
    this.set(k, now);
  }
  hush() { this.said = 0; this.mark = undefined; this.times = []; this.set(0, true); this.el.classList.remove("struck", "gone"); }
  get done() { return this.said >= this.words.length; }
}
