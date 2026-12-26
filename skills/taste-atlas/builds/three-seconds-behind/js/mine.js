// The last screen. The speaker has gone; these words belong to the interpreter and take exactly three seconds.
import { Row, wordsOf } from "./row.js";
import { live, timeline, whenSeen } from "./time.js";

export function lastScreen() {
  if (!live) return { layout() {} };
  const stage = document.getElementById("mine-stage"), play = timeline();
  let rows = [], cut = "", started = false;
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight, m = Math.max(w * .012, 9.6);
    // a wide window takes three lines, a tall one takes one word per line. Both fill it
    const lines = w / h > 1.15 ? ["These three", "seconds", "are mine."] : ["These", "three", "seconds", "are", "mine."];
    if (cut !== lines.join()) {
      cut = lines.join(); stage.textContent = "";
      rows = lines.map(t => new Row(wordsOf(t, { wt: 900 }), { lang: "en", voice: "interpreter" }));
      stage.append(...rows.map(r => r.el));
      if (started) rows.forEach(r => r.say(r.words.length, 0, true));
    }
    const step = h / (rows.length + .06);
    rows.forEach((r, i) => { r.layout(step / .86, w - 2 * m); r.place(i * step + (step - r.fs * .92) / 2); });
  }
  const start = () => { started = true; rows.forEach(r => r.hush()); play(rows.map((r, i) => [i * 3000 / rows.length, () => r.say(r.words.length, 0)])); };
  whenSeen(stage, start, .6);
  return { layout };
}
