// "Now you do it": eight seconds of German, one button. When you press it decides what the English can be.
import { Row, wordsOf } from "./row.js";
import { sizes } from "./score.js";
import { Scene, isWide, windowHeight } from "./scene.js";
import { live } from "./time.js";

const GERMAN = ["Ich möchte Ihnen", "an dieser Stelle", "ausdrücklich", "widersprechen.", "Es waren nicht", "neunzig Gäste,", "sondern", "neunzehn."];
// each line: [words, the earliest second it can be said, because before that nobody has heard it]
const EARLY = [["I would like to", 1], ["thank you very much.", 2], ["Correction:", 4.3], ["to disagree.", 5], ["There were not", 6], ["ninety guests", 7], ["but nineteen.", 8.2]];
const RIGHT = [["I would like to", 3], ["firmly disagree.", 4], ["There were not", 5], ["ninety guests", 6], ["but nineteen.", 8.2]];
const LATE = [["I disagree.", 0], ["There were fewer.", 0]];
const VERB = 3.6, LOST = 6.8, GIVE_UP = 12;

const EMPTY = ["one second", "two seconds", "three seconds", "four seconds", "five seconds", "six seconds", "seven seconds", "eight seconds"];
const LINES = 9.65; // eight German lines, and the last English one half a line lower

export function turnAct() {
  const stage = document.getElementById("turn-stage"), go = document.getElementById("turn-go"), result = document.getElementById("turn-text");
  if (!live) return { layout() {} };
  const scene = new Scene(stage.closest(".act"), .45);
  let german, english = [], z, t0 = 0, raf = 0, pressed = null, plan = [];

  const reset = () => {
    stage.textContent = ""; english = []; pressed = null;
    german = GERMAN.map(t => new Row(wordsOf(t), { lang: "de" }));
    stage.append(...german.map(r => r.el));
    layout();
  };
  function layout() {
    scene.el.style.top = "";
    const wide = isWide(innerWidth), full = windowHeight();
    scene.el.classList.toggle("wide", wide);
    // text, button and all eight seconds have to fit in one window
    z = sizes(stage.clientWidth, innerHeight);
    z.lead = Math.max(32, Math.min(innerWidth * .15, (wide ? full : full - scene.say.offsetHeight - go.offsetHeight - 16) / LINES)); z.fs = z.lead * .98;
    german.forEach((r, i) => { r.layout(z.fs, z.room, 1); r.place((i + .1) * z.lead); });
    english.forEach(r => { r.layout(z.fs, z.room, 1); r.place((r.line + .6) * z.lead); });
    stage.style.height = LINES * z.lead + "px";
    scene.pin();
  }

  function press(t) {
    pressed = t;
    const [lines, kind] = t < VERB ? [EARLY, "early"] : t < LOST ? [RIGHT, "right"] : [LATE, "late"];
    let time = t, line = Math.floor(t) - 1;
    plan = lines.map(([text, earliest]) => {
      time = Math.max(time, earliest); line = Math.max(line + 1, Math.floor(time));
      const r = new Row(wordsOf(text), { lang: "en", voice: "interpreter" });
      r.at = time; r.line = line; time += .95;
      return r;
    });
    const over = Math.max(0, line - 8); // what would run out of the window moves up
    plan.forEach(r => { r.line -= over; });
    plan.kind = kind;
    english = plan; stage.append(...plan.map(r => r.el));
    layout();
  }

  function finish() {
    cancelAnimationFrame(raf); raf = 0;
    go.textContent = "Try again"; go.className = "live-only";
    const s = pressed?.toFixed(1);
    result.textContent = pressed === null ? "You did not start. The speaker has finished, and half the room has heard nothing."
      : plan.kind === "early" ? `You started after ${s} seconds. You said “thank you”, because sentences that begin like this usually end like that. This one did not, and you had to correct yourself.`
      : plan.kind === "right" ? `You started after ${s} seconds. You heard “widersprechen” first, and the number was still fresh. That is the job.`
      : `You started after ${s} seconds. The sense arrived, the numbers did not.`;
    if (plan.kind === "late" && pressed !== null) {
      const a = Object.assign(document.createElement("a"), { href: "https://aclanthology.org/L18-1676.pdf", textContent: "half of the content words were lost" });
      result.append(" In a study of 88 lectures ", a, " when an interpreter fell more than ten seconds behind.");
    }
  }

  function tick(now) {
    const t = (now - t0) / 1000;
    german.forEach((r, i) => { if (t >= i) r.say(Math.min(r.words.length, Math.ceil((t - i) * r.words.length + .01)), now); });
    if (pressed !== null) {
      plan.forEach(r => { if (t >= r.at) r.say(Math.min(r.words.length, Math.ceil((t - r.at) / .8 * r.words.length + .01)), now); });
      if (plan.kind === "early" && plan[2].said) plan[1].el.classList.add("struck");
      if (plan.at(-1).done && german.at(-1).done) return finish();
    } else if (t > GIVE_UP) return finish();
    raf = requestAnimationFrame(tick);
  }

  go.addEventListener("click", () => {
    if (!raf) {
      reset(); go.textContent = "Speak now";
      // hold still while you play: the scene stands exactly in the window
      const off = scene.el.getBoundingClientRect().bottom - innerHeight;
      if (Math.abs(off) > 4) scrollBy({ top: off, behavior: "instant" });
      go.className = "live-only listen";
      t0 = performance.now(); raf = requestAnimationFrame(tick);
    } else if (pressed === null) { press((performance.now() - t0) / 1000); go.textContent = "You are speaking"; go.className = "live-only busy"; }
  });
  // eight empty seconds until the speaker starts
  german = EMPTY.map(t => new Row(wordsOf(t, { wt: 130 }), { lang: "en", kind: "think" }));
  stage.append(...german.map(r => r.el));
  layout(); german.forEach(r => r.say(r.words.length, 0, true));
  return { layout };
}
