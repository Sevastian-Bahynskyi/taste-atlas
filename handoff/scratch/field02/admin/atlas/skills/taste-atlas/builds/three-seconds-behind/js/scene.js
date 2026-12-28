// A scene fills the window and stays in it until the late voice has finished. It is only "position: sticky":
// the page scrolls as always, and whoever wants to pass, passes.
const top = () => document.querySelector(".top").offsetHeight;

export const isWide = width => width >= 1000;
export const windowHeight = () => innerHeight - top();

export class Scene {
  constructor(act, track) {
    this.act = act; this.el = act.querySelector(".scene"); this.say = this.el.querySelector(".say"); this.track = track;
  }
  /** Put the text into its pocket beside the big lines. False if it does not fit there: then it stands above them. */
  pocket(x, y, w, h) {
    this.el.classList.add("wide");
    Object.assign(this.say.style, { left: x + "px", top: y + "px", width: w + "px" });
    if (this.say.offsetHeight <= h) return true;
    this.stack();
    return false;
  }
  stack() { this.el.classList.remove("wide"); this.say?.removeAttribute("style"); }
  /** After the content has its size: how long the scene holds, and where. A scene taller than the window scrolls through first. */
  pin() {
    const h = this.el.offsetHeight, bar = top();
    this.act.style.height = h + this.track * windowHeight() + "px";
    this.el.style.top = Math.min(bar, innerHeight - h) + "px";
  }
  /** How far the reader is through the scene, 0 to 1. It starts when the scene is halfway in. */
  get progress() {
    const start = innerHeight * .6;
    return (start - this.act.getBoundingClientRect().top) / (start + this.track * windowHeight() * .66);
  }
}

/** Steps on a clock: [seconds, function]. Scrolling on pushes the clock forward, so every scene is finished before it leaves. */
export function beat(scene) {
  let steps = [], next = 0, t0 = null, length = 1, pushed = true;
  return {
    load(list, { restart = false } = {}) {
      steps = [...list].sort((a, b) => a[0] - b[0]); next = 0; length = steps.at(-1)[0];
      t0 = restart ? performance.now() : null; pushed = !restart;
    },
    tick(now) {
      if (next >= steps.length) return false;
      const p = scene.progress;
      if (t0 === null) { if (p < 0) return false; t0 = now; }
      const t = Math.max((now - t0) / 1000, pushed ? Math.min(1, p) * length : 0);
      while (next < steps.length && steps[next][0] <= t) steps[next++][1]();
      return next < steps.length;
    },
  };
}
