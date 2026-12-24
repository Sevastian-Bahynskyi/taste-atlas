// personalities.js: seven ways for one page to move, as numbers. Pick one for the whole site and take every duration, curve and
// gap from it. See them play the same score: personalities.html. When to use which: ../choreography.md.
//
//   import { PERSONALITIES, score } from "./personalities.js";
//   const m = PERSONALITIES.weighty;
//   card.animate(m.enter("up"), { duration: m.dur.m, easing: m.ease, delay: i * m.stagger, fill: "both" });
//
// dur: s = a line of text or an icon, m = a card or a headline word, l = something that crosses the screen (ms).
// overlap: how far into the previous beat the next one starts (0.7 = when 30 % of it is left… of its length, not its distance).
// exit: exits take this share of the entrance. travel: how far things come from, in % of the shorter screen side.

export const SPRING = "linear(0, 0.006 1%, 0.03 2.3%, 0.068 3.5%, 0.13 5%, 0.256 7.5%, 0.646 14.5%, 0.766 17%, 0.858 19.3%, 0.934 21.5%, 0.993 23.8%, 1.037 26%, 1.069 28.5%, 1.092 32%, 1.092 36.3%, 1.016 52.8%, 0.994 62.5%, 1)"; // 9 % over, settled at 60 %
const DIR = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0], none: [0, 0] };
const shift = (dir, d) => `translate(${DIR[dir][0] * d}cqmin, ${DIR[dir][1] * d}cqmin)`;

export const PERSONALITIES = {
  exact: {
    name: "Exact", says: "Nothing is wasted", like: "a camera shutter, a sharp pencil", dur: { s: 160, m: 240, l: 420 }, ease: "cubic-bezier(.2, 0, 0, 1)", stagger: 24, overlap: 0.6, exit: 0.6, travel: 2.5,
    enter: (dir = "up") => [{ transform: shift(dir, 2.5), opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: "none", opacity: 1 }], idle: null,
  },
  weighty: {
    name: "Weighty", says: "This was built to last", like: "a vault door, a good watch", dur: { s: 520, m: 820, l: 1400 }, ease: "cubic-bezier(.62, -.04, .1, 1)", stagger: 95, overlap: 0.42, exit: 0.75, travel: 14,
    enter: (dir = "up") => [{ transform: shift(dir, 14), clipPath: "inset(0 0 100% 0)" }, { transform: "none", clipPath: "inset(-10% -10% -10% -10%)" }], idle: null,
  },
  springy: {
    name: "Springy", says: "Go on, touch it", like: "a rubber ball, a fridge magnet", dur: { s: 420, m: 640, l: 900 }, ease: SPRING, stagger: 48, overlap: 0.62, exit: 0.4, travel: 10,
    enter: (dir = "up", i = 0) => [{ transform: `${shift(dir, 10)} scale(.55) rotate(${i % 2 ? 9 : -9}deg)`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1 }], idle: { frames: [{ transform: "none" }, { transform: "translateY(-.8cqmin) rotate(-1.2deg)" }, { transform: "none" }], ms: 2600 },
  },
  drifting: {
    name: "Drifting", says: "There is time", like: "a boat at a mooring, breath", dur: { s: 1100, m: 1700, l: 2800 }, ease: "cubic-bezier(.33, 0, .2, 1)", stagger: 190, overlap: 0.74, exit: 0.8, travel: 5,
    enter: (dir = "up") => [{ transform: shift(dir, 5), opacity: 0 }, { transform: "none", opacity: 1 }], idle: { frames: [{ transform: "none" }, { transform: "translate(.6cqmin, -1.4cqmin)" }, { transform: "none" }], ms: 11000 },
  },
  staccato: {
    name: "Staccato", says: "Now. Now. Now.", like: "a drum fill, a sports title", dur: { s: 80, m: 140, l: 260 }, ease: "cubic-bezier(.1, .9, .2, 1)", stagger: 85, overlap: 0, exit: 0, travel: 0,
    enter: (dir = "up") => [{ transform: "scale(1.5)", opacity: 1, visibility: "hidden" }, { transform: "scale(1.42)", visibility: "visible", offset: 0.01 }, { transform: "none", visibility: "visible" }], idle: null, hold: 110,
  },
  filmic: {
    name: "Filmic", says: "Look at this, only this", like: "a dolly shot, a focus pull", dur: { s: 900, m: 1500, l: 2600 }, ease: "cubic-bezier(.6, .02, .18, 1)", stagger: 130, overlap: 0.3, exit: 0.7, travel: 0,
    enter: () => [{ transform: "scale(1.12)", opacity: 0, filter: "blur(1.6cqmin)" }, { opacity: 1, offset: 0.55 }, { transform: "none", opacity: 1, filter: "blur(0)" }], idle: { frames: [{ transform: "none" }, { transform: "scale(1.025)" }], ms: 9000, alternate: true },
  },
  handmade: {
    name: "Handmade", says: "Somebody made this", like: "stop motion, paper moved by a finger", dur: { s: 420, m: 580, l: 1000 }, ease: "steps", stagger: 83, overlap: 0.4, exit: 0.6, travel: 12, fps: 12,
    enter(dir = "up", i = 0, ms = 580) { // twelve pictures a second, each a hair off true: hold frames instead of a curve
      const n = Math.max(3, Math.round((ms / 1000) * 12)), out = (x) => 1 - (1 - x) ** 2.4; return Array.from({ length: n + 1 }, (_, k) => { const u = k / n, left = 1 - out(u), wob = k === n ? 0 : Math.sin((k + 1) * 12.9 + i * 7.7) * (0.5 + 2.2 * left); return { transform: `translate(${(DIR[dir][0] * 12 * left + wob * 0.12).toFixed(2)}cqmin, ${(DIR[dir][1] * 12 * left - wob * 0.1).toFixed(2)}cqmin) rotate(${(wob * 1.3).toFixed(2)}deg)`, opacity: k ? 1 : 0, easing: "steps(1, end)" }; });
    }, idle: { frames: [{ transform: "none", easing: "steps(1, end)" }, { transform: "rotate(.7deg) translate(.15cqmin, 0)", easing: "steps(1, end)" }, { transform: "rotate(-.5deg)", easing: "steps(1, end)" }, { transform: "none" }], ms: 750 },
  },
};

/** Lay beats end to end with this personality's overlap. beats: [{ id, size: "s"|"m"|"l", count?, gap? }] → [{ id, start, ms, each }], total. */
export function score(m, beats) {
  let at = 0, total = 0; const rows = beats.map((b) => { const each = m.dur[b.size], n = b.count ?? 1, ms = each + (n - 1) * m.stagger, start = Math.max(0, at + (b.gap ?? 0)); at = start + ms * (1 - m.overlap) + (m.hold ?? 0); total = Math.max(total, start + ms); return { ...b, start, ms, each, count: n }; }); return { rows, total };
}
