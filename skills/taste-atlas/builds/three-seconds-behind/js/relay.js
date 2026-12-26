// "We pass it on": five languages. German and English go straight across, the others go through English.
// The further right a line starts, the later it comes.
import { Row, wordsOf } from "./row.js";
import { sizes } from "./score.js";
import { Scene, beat, isWide, windowHeight } from "./scene.js";
import { live } from "./time.js";

export function relayAct(wake) {
  if (!live) return { layout() {}, tick: () => false };
  const stage = document.getElementById("relay-stage"), pick = document.getElementById("relay-pick");
  const scene = new Scene(stage.closest(".act"), 1), play = beat(scene);
  const rows = Object.fromEntries([...document.querySelectorAll(".tongues li")].map(li =>
    [li.lang, new Row(wordsOf(li.textContent, { two: !["de", "en"].includes(li.lang) }), { lang: li.lang })]));
  stage.append(...Object.values(rows).map(r => r.el));
  const from = () => pick.querySelector(":checked").value;
  // the speaker first, then English, then everybody who needs it
  const order = () => [...new Set([from(), "en", ...Object.keys(rows)])];

  function layout() {
    scene.el.style.top = "";
    const width = stage.clientWidth, z = sizes(width, innerHeight), full = windowHeight();
    let wide = isWide(width), lead = full / 5.12;
    if (wide) wide = scene.pocket(z.m, lead * 2.2, width * .37, full - lead * 2.2);
    if (!wide) { scene.stack(); lead = Math.max(z.lead, Math.min(width * .2, (full - scene.say.offsetHeight) / 5.2)); }
    order().forEach((l, i) => {
      const x = [0, wide ? .13 : .06, wide ? .41 : .12][Math.min(i, 2)] * width || z.m;
      rows[l].layout(Math.min(lead * 1.02, width * .2), width - x - z.m, 1.2);
      rows[l].place(i * lead + (lead - rows[l].fs) / 2); rows[l].el.style.left = x + "px";
    });
    stage.style.height = lead * 5.1 + "px";
    scene.pin();
  }
  function start(restart) {
    const steps = [];
    order().forEach((l, i) => {
      const r = rows[l], when = i === 0 ? 0 : l === "en" || from() === "en" ? 3 : 6;
      r.hush();
      r.el.className = `row ${i === 0 ? "s" : i === 1 ? "i" : "two"}`;
      r.words.forEach((_, k) => steps.push([when + k / r.words.length * .9, () => r.say(k + 1, 0)]));
    });
    play.load(steps, { restart });
  }
  pick.addEventListener("change", () => { start(true); layout(); wake(); });
  start();
  return { layout, tick: play.tick };
}
