// The score. One row is one second. The speaker's rows are said by your scrolling.
// The interpreter's words are said by the clock: each one three seconds after the word it comes from.
import { Row, wordsOf } from "./row.js";
import { Scene, isWide, windowHeight } from "./scene.js";

export const LAG = 3000;
const SAY_AT = .92;    // the speaker talks at this height of the window
const HURRY_AT = .52;  // who scrolls on makes the interpreter hurry: a late line is said before it passes the middle

export function sizes(width, height) {
  // letters: about a tenth of the page wide, and never so tall that fewer than five seconds fit the window
  const share = width < 480 ? .118 : width > 1000 ? .093 : .118 - (width - 480) / 520 * .025;
  const fs = Math.max(width * .074, Math.min(width * share, Math.max(height, 480) * .15));
  const m = Math.max(width * .012, 9.6);
  // narrow letters are fuller, so a phone gets a little more air between the lines
  const lead = fs * (width < 480 ? 1.13 : width > 1000 ? 1.03 : 1.13 - (width - 480) / 5200);
  return { fs, lead, m, room: width - 2 * m };
}

export class Score {
  constructor(both) {
    this.sayAt = +both.dataset.now || SAY_AT;
    this.el = document.createElement("div");
    this.el.className = "score";
    this.el.setAttribute("aria-hidden", "true");
    this.act = both.closest(".act, .desk");
    const inScene = both.closest(".scene");
    this.scene = inScene && new Scene(this.act, +both.dataset.track);
    this.pocket = both.dataset.pocket?.split(" ").map(Number); // left edge, first row, width
    this.fill = +both.dataset.rows || 0;                       // rows that have to fill the window
    this.flip = both.dataset.flip;                             // the late line that turns the ground
    this.clock = -1; // the opening runs by itself for one screen
    const read = (voice) => {
      const p = both.querySelector(`[data-voice="${voice}"]`);
      return [...p.children].map((span, i) => {
        const d = span.dataset;
        const row = new Row(wordsOf(span, { laugh: d.kind === "laugh", wt: d.kind === "think" ? 130 : d.kind === "hold" ? 900 : undefined, two: d.by === "two" }),
          { lang: p.lang, voice, kind: d.kind, by: d.by, size: d.size });
        row.need = d.need !== undefined ? +d.need : i;
        row.lag = d.lag ? d.lag * 1000 : LAG;
        row.until = +d.until;
        row.at = d.at?.split(" ").map(Number);
        return row;
      });
    };
    this.speaker = read("speaker");
    this.late = read("interpreter");
    this.from = both.querySelector('[data-voice="interpreter"]').dataset.from ?? 3;
    for (const r of [...this.speaker, ...this.late]) {
      if (r.kind === "hold") {
        this.hold = r; r.wrap = document.createElement("div"); r.wrap.className = "hold";
        r.wrap.append(r.el); this.el.append(r.wrap);
      } else this.el.append(r.el);
    }
    both.after(this.el);
  }

  layout(width, height) {
    if (this.scene) this.scene.el.style.top = "";
    let z = sizes(width, height), wide = isWide(width) && !!this.pocket;
    const full = windowHeight();
    if (wide) {
      if (this.fill) z.lead = z.fs = Math.min(full / this.fill, width * .1);
      // the text may be as tall as the lines that make room for it
      const [x, first] = this.pocket;
      const rows = this.speaker.filter(r => r.at).length;
      wide = this.scene.pocket(Math.max(x * width, z.m), (first + .14) * z.lead, this.pocket[2] * width - z.m, (rows + .1) * z.lead);
      if (!wide) z = sizes(width, height);
    } else this.scene?.stack();
    if (!wide && this.fill) z.lead = Math.max(z.lead, Math.min((full - this.scene.say.offsetHeight) / this.fill, width * .2));
    const { fs, lead, m, room } = z;
    Object.assign(this, { fs, lead, m, room });

    const stack = (rows, y) => {
      for (const r of rows) {
        const big = r.size ? (r.size.endsWith("x") ? parseFloat(r.size) * fs : r.size * width) : fs;
        const [x, w] = wide && r.at ? r.at : [0, 1];
        r.layout(big, w * width - (x ? m : 2 * m) - (x + w < 1 ? m : 0));
        r.el.style.left = (x ? x * width : m) + "px";
        r.h = r.size ? r.fs * .84 : lead;
        const drop = r.size ? r.fs * .08 : (r.fs - fs) * .42; // short lines are set larger: keep them on their second
        if (r.kind === "hold") {
          // two words held over the whole sentence. The verb then lands on top of the German one
          const end = (r.until - .8) * lead;
          r.place(0); r.el.style.top = r.el.style.left = "";
          r.wrap.style.top = y + "px"; r.wrap.style.height = end + lead - y + "px";
          r.y = y; r.h = end + lead - y;
        } else r.place(y - drop);
        y += r.h;
      }
      return y;
    };
    const a = stack(this.speaker, 0);
    // a half line lower, so both voices can be read while they overlap
    let b;
    if (this.from === "end") {
      const last = this.late.at(-1), rest = wide ? full : full - this.scene.say.offsetHeight;
      b = stack(this.late, 0);
      const y = Math.max(a - lead * .55, rest - b - lead * .12);
      last.place(y); b = y + b;
    } else b = stack(this.late, +this.from * lead + lead * .5);
    this.el.style.height = Math.max(a, b) + lead * (this.scene ? .16 : .1) + "px";
    this.scene?.pin();
  }

  /** Take everything back, for a second hearing. */
  hush() {
    [...this.speaker, ...this.late].forEach(r => r.hush());
    this.act.classList.remove("flip"); this.clock = -1;
  }

  /** @returns true while something is still to be said */
  tick(now, height, first) {
    // Where the score would be if the scene did not hold: while it holds, the speech goes on.
    const y0 = this.scene ? this.act.getBoundingClientRect().top + this.el.offsetTop : this.el.getBoundingClientRect().top;
    if (y0 > height * 1.5) return false;
    const reach = Math.max(height * this.sayAt - y0, this.clock);
    for (const r of this.speaker) {
      if (r.said) r.mark ??= first ? -1e6 : scrollY;
      if (r.done) continue;
      const share = (reach - r.y) / r.h;
      if (share <= 0) break;
      const above = y0 + r.y < -height * .3;
      const k = Math.min(r.words.length, Math.ceil(share * r.words.length));
      // on arrival in the middle of the page, what is above has been said long ago
      r.say(above || first ? r.words.length : k, first ? now - 60000 : now, above || first);
      r.mark ??= first ? -1e6 : scrollY; // where the reader was when it was said
    }
    let waiting = false;
    this.late.forEach((r, i) => { if (r.kind === "think" && this.late[i + 1].said) r.el.classList.add("gone"); });
    for (const r of this.late) {
      if (r.done) continue;
      const src = this.speaker[r.need];
      if (!src.said) continue;
      const y = y0 + r.y, hurry = src.done && y < height * HURRY_AT && scrollY - src.mark > height * .22;
      let k = r.said;
      while (k < r.words.length) {
        const heard = src.times[Math.ceil((k + 1) / r.words.length * src.words.length) - 1];
        if (heard === undefined) break;
        // two words that are held may come early if the speaker is already three lines ahead
        const ahead = r === this.hold && this.speaker[this.from].said;
        if (now < heard + r.lag && !hurry && !ahead) { waiting = true; break; }
        k++;
      }
      r.say(k, now, y < -height * .3);
    }
    if (this.hold?.said) this.pull(height, y0);
    if (this.flip !== undefined && this.late[this.flip].said) this.act.classList.add("flip");
    return waiting;
  }

  // The held words are pulled wide and thin, like a breath, until the verb comes.
  pull(height, y0) {
    const r = this.hold, free = this.late[1].said > 0;
    r.wrap.classList.toggle("free", free);
    const start = r.y + this.lead, end = this.speaker.at(-1).y + this.lead;
    const p = free ? 0 : Math.max(0, Math.min(1, (height * this.sayAt - y0 - start) / (end - start)));
    const full = r.steps.at(-1);
    r.spans.forEach((s, i) => {
      if (i >= r.said) return;
      s.style.fontWeight = free ? 900 : Math.round(900 - 760 * p);
      s.style.fontStretch = free ? full[i] + "%" : 50 + (200 - 50) * p + "%";
    });
  }
}
