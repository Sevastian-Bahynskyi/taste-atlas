// One job, start to finish. The skill's own method, used once on an invented client (nine cabins on a mountain lake), with the
// thing each step leaves behind shown at full size: the average answer, the facts, the ideas and why two were refused, the
// score, the hard part alone, the quiet rest, the marked-up screenshots, and then the page itself, which opens to fill the
// screen and runs from dawn to night under the scroll. It ends under stars and simply scrolls away.
import "./works.css";
import { onFrame, view, reduced, lenis, D } from "../lib/motion.js";
import { recipeUrl, recipeFonts } from "../lib/recipes.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const FILES = "https://github.com/Sevastian-Bahynskyi/taste-atlas/blob/main/skills/taste-atlas/";

// name, what happens, the page of the skill it comes from as [title, path], and the hour the lake shows meanwhile
const STEPS = [
  { name: "The ask", say: "“A site for nine cabins on a mountain lake.” The first draft could be any lodge.", hour: 13 },
  { name: "Ten facts", say: "First it collects what only this place has: hours, temperatures, one boat. Four of them turn out to be the site.", read: ["Making a page", "make.md"], hour: 13 },
  { name: "One idea", say: "Three directions in plain words. Two are refused, with the reason. You can overrule it.", read: ["Finding the picture", "make.md#2-find-the-picture-that-makes-people-want-it"], hour: 13 },
  { name: "The day", say: "Each colour is an hour. Each strip lasts as long as that part of the story.", read: ["Motion over a whole page", "techniques/choreography.md"], hour: 13 },
  { name: "The hard part first", say: "First the lake, drawn in code. The boat, the steam and the lights keep time. The words come last.", read: ["The code of the lake", "../../site/src/sections/lake.js"], hour: 13 },
  { name: "Look, mark, fix", say: "It takes its own screenshots and marks them up. Three faults at noon, three fixes.", read: ["Look, compare, fix", "bar.md"], hour: 12.6 },
];
const FACTS = [["9", "cabins, each facing its own way"], ["08:10", "the boat arrives", 1], ["17:40", "the boat leaves", 1], ["82°", "in the sauna"], ["6°", "in the lake, in May"], ["23:00", "lamps out, all of them", 1], ["1", "rowing boat, shared"], ["October", "the road closes"], ["0", "bars of signal past the jetty"], ["05:20", "mist, most mornings", 1]];
const IDEAS = [["A catalogue of cabins with prices.", "Any lodge could run it."], ["A guest book in many hands.", "There are no real guests to quote yet, and inventing them would be a lie."], ["One day at the lake. The scroll is the clock.", ""]];
// the plan: hour, beat, words, length in screens, sky at that hour (from the drawing's own table)
const SCORE = [["05:20", "Opening", "The lake is still asleep.", 1.2, "#e8a99b", "#ffd39a"], ["08:10", "Arrival", "The first boat.", 1, "#a5cfe4", "#eaf0dd"], ["12:00", "Rest", "", 0.5, "#8cc4e6", "#d8ecee"], ["15:00", "Plain facts", "Sauna at 82°.", 1, "#a3cbdc", "#efe9d0"], ["17:40", "The turn", "The boat leaves. You don’t.", 0.8, "#bcd0cf", "#ffe2ac"], ["20:20", "Peak", "Nine lamps come on.", 1.6, "#d0708a", "#ff9d5c"], ["23:00", "Ending", "Lights out.", 0.8, "#14224a", "#2a3b68"]];
const DAY = [
  [5.33, "05:20", "Mist on the water."], [8.17, "08:10", "The first boat ties up."],
  [12, "12:00", "Lunch on the jetty."], [15, "15:00", "Sauna at 82°. Lake at 6°."],
  [17.67, "17:40", "The boat leaves. You stay."], [20.33, "20:20", "Nine lamps, nine cabins."],
  [23, "23:00", "Lights out."],
];
const FAULTS = [["White on a pale sky. Nobody can read this at noon.", "Shade behind the type."], ["The button covers the sauna.", "Moved under the thumb."], ["Boat times at 11 px.", "Large enough to read."]];

const STEP = 0.45, GROW = 0.5, HOLD = 0.06, RUN = 2.45; // in screens of scroll

export default {
  id: "works",
  mount(el) {
    el.style.setProperty("--len", (STEP * STEPS.length + GROW + HOLD + RUN + 1).toFixed(2));
    el.innerHTML = `
      <div class="job-track"><div class="job-stage">
        <div class="job-side">
        <h2 class="job-h">One job, start to finish</h2>
        <p class="job-lede">One brief for a fictional lodge. Scroll to spend a day there.</p>
        <ol class="job-steps">${STEPS.map((s, i) => `<li><button type="button" data-i="${i}"><span class="job-name">${s.name}</span></button><div class="job-more"><div><p>${s.say}</p>${s.read ? `<a href="${new URL(s.read[1], FILES).href}" target="_blank" rel="noopener">${s.read[0]}</a>` : ""}</div></div></li>`).join("")}</ol>
        <p class="job-count" aria-hidden="true"></p></div>
        <div class="job-frame"></div>
        <div class="job-page" data-step="0">
          <div class="jl jl-avg is-on" data-l="0"><p class="avg-nav"><b>Vesletarn</b><span>Home&ensp; About&ensp; Contact</span></p><h3>Welcome to Your Perfect Getaway</h3><p>Experience the ultimate escape in nature with our luxury cabins.</p><span class="avg-btn">Book Now</span>
            <div class="avg-cards">${["Comfort", "Nature", "Relax"].map((t, i) => `<div><i><svg viewBox="0 0 24 24">${['<path d="M4 11l8-7 8 7v9H4z"/>', '<path d="M12 3l6 9h-4l4 6H6l4-6H6z"/><path d="M12 18v3"/>', '<circle cx="12" cy="12" r="8"/><path d="M8 14c2 3 6 3 8 0"/>'][i]}</svg></i><b>${t}</b><span>We provide the best quality for our guests.</span></div>`).join("")}</div></div>
          <div class="jl jl-facts" data-l="1"><ul>${FACTS.map(([b, t, hot]) => `<li${hot ? ' class="is-hot"' : ""}><b>${b}</b><span>${t}</span></li>`).join("")}</ul></div>
          <div class="jl jl-ideas" data-l="2"><ol>${IDEAS.map(([t, no]) => `<li class="${no ? "is-no" : "is-yes"}"><span>${t}</span>${no ? `<em>${no}</em>` : ""}</li>`).join("")}</ol></div>
          <div class="jl jl-score" data-l="3">${SCORE.map(([h, b, w, len, a, c]) => `<div style="--n:${len};--a:${a};--c:${c}" class="${h === "23:00" ? "is-dark" : ""}"><b>${h}</b><i>${b}</i><span>${w}</span></div>`).join("")}</div>
          <div class="jl jl-lake" data-l="4"><img src="${recipeUrl("posters/day-lake.webp")}" alt="" loading="lazy"><div class="job-lake"></div></div>
          <div class="job-ui">
            <div class="ui-say">
              <p class="ui-brand"><svg viewBox="0 0 42 36" aria-hidden="true"><path d="M1 22 15 3l7 10L28 5l13 17H1Zm6 5h28m-22 5h16M15 22l7-9"/></svg>Vesletarn</p>
              <p class="ui-line">${DAY[0][2]}</p>
              <p class="ui-caption">Nine cabins on a mountain lake</p>
            </div>
            <div class="ui-clock"><p class="ui-hour">05:20</p>
              <div class="ui-dial" role="group" aria-label="Time of day">${DAY.map(([, time, words], i) => `<button type="button" aria-label="${time} ${words}" data-beat="${i}">${time}</button>`).join("")}</div>
            </div>
            <div class="ui-foot"><p class="ui-times"><span>Boat <b>08:10</b> and <b>17:40</b></span><span>Sauna <b>15:00</b> to <b>21:00</b></span><span>Lamps out <b>23:00</b></span></p><p class="ui-contact" hidden>This is a demo. Vesletarn is an invented lodge.</p><button type="button" class="ui-ask" aria-expanded="false">Ask for a cabin</button></div>
          </div>
          <div class="job-marks" aria-hidden="true">${FAULTS.map(([bad, fix], i) => `<div class="mark mark-${i}"><svg viewBox="0 0 300 120" preserveAspectRatio="none"><path pathLength="1" d="M34 70C20 22 118 6 188 10c70 4 104 26 98 56-7 34-82 46-152 43C70 106 22 92 30 58c5-20 40-38 84-42"/></svg><p><b>${bad}</b><span>${fix}</span></p></div>`).join("")}</div>
          <div class="job-night"></div>
        </div>
      </div></div>`;
    const $ = (q) => el.querySelector(q);
    const track = $(".job-track"), stage = $(".job-stage"), frame = $(".job-frame"), page = $(".job-page"), night = $(".job-night"), stepsEl = $(".job-steps"), count = $(".job-count");
    const items = [...stepsEl.children], layers = [...el.querySelectorAll(".jl")], hourEl = $(".ui-hour"), lineEl = $(".ui-line"), ask = $(".ui-ask");
    const dial = $(".ui-dial"), stops = [...dial.children];
    ask.addEventListener("click", () => {
      const open = ask.getAttribute("aria-expanded") !== "true";
      ask.setAttribute("aria-expanded", String(open));
      ask.textContent = open ? "Close" : "Ask for a cabin";
      $(".ui-times").hidden = open;
      $(".ui-contact").hidden = !open;
    });

    /* ---------- the lake: loaded when near, asleep while it is covered or away */
    let lake = null, near = false, hour = -1;
    new IntersectionObserver(async ([e]) => {
      if (e.isIntersecting === near) return; near = e.isIntersecting;
      if (!near) { lake?.destroy(); lake = null; $(".job-lake").replaceChildren(); return; }
      recipeFonts();
      try {
        const { mountLake } = await import("./lake.js");
        if (!near || lake) return;
        lake = mountLake($(".job-lake"));
        hour = -1;
        paint(true);
      }
      catch (err) { console.warn("lake:", err.message); } // the still picture behind it stays
    }, { rootMargin: "45% 0px" }).observe($(".job-track"));

    /* ---------- one number drives it all: x, in screens scrolled past the pin */
    let top = 0, on = false, step = -1, sub = -1, lastX = null, box = { x: 0, y: 0, s: 1 }, beat = -1, unit = 1, priorGrowth = -1;
    const measure = () => {
      top = track.getBoundingClientRect().top + scrollY;
      unit = (track.offsetHeight - stage.offsetHeight) / (STEP * STEPS.length + GROW + HOLD + RUN);
      const r = $(".job-frame").getBoundingClientRect(), s = stage.getBoundingClientRect();
      box = { x: r.left - s.left, y: r.top - s.top, s: r.width / s.width };
      paint(true);
    };
    new ResizeObserver(measure).observe(stage);
    document.fonts?.ready.then(measure);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) measure(); }).observe(track);

    function paint(force) {
      if (!view.h) return; // a hidden tab can report no height
      const x = (view.y - top) / unit;
      if (!force && x === lastX) return; lastX = x;
      const last = STEPS.length, at = clamp(Math.floor(x / STEP), 0, last), grown = reduced ? (at === last ? 1 : 0) : ease(clamp((x - STEP * last) / GROW));
      if (at !== step || force) {
        step = at; page.dataset.step = at; el.classList.toggle("is-done", at === last);
        items.forEach((li, i) => {
          li.classList.toggle("is-on", i === at);
          li.classList.toggle("is-past", i < at);
          li.querySelector("button").setAttribute("aria-expanded", String(i === at));
          li.querySelector(".job-more").inert = i !== at;
        });
        layers.forEach(l => {
          l.classList.toggle("is-on", +l.dataset.l <= at);
          l.setAttribute("aria-hidden", String(+l.dataset.l !== Math.min(at, 4)));
        });
        count.textContent = at < last ? `${at + 1} of ${last}` : "";
      }
      const words = at > 4 || (at === 4 && x / STEP - 4 > 0.5) ? "1" : "0";
      if (page.dataset.words !== words) page.dataset.words = words; // the lake is alone first, then the words come
      const inner = clamp(x / STEP - 5), marks = at < 5 ? 0 : at > 5 ? 4 : 1 + Math.min(3, Math.floor(inner * 4)); // the marks land first, then each fix in turn
      if (marks !== sub || force) { sub = marks; page.dataset.fixed = Math.max(0, marks - 1); }
      const sc = lerp(box.s, 1, grown);
      if (force || grown !== priorGrowth) {
        priorGrowth = grown;
        page.style.transform = `translate3d(${lerp(box.x, 0, grown).toFixed(2)}px,${lerp(box.y, 0, grown).toFixed(2)}px,0) scale(${sc.toFixed(5)})`;
        page.style.borderRadius = `${((1 - grown) * 14 / sc).toFixed(1)}px`;
      }
      const run = clamp((x - STEP * last - GROW - HOLD) / RUN);
      // which hour it is: each step has its own; alone on the page the lake runs a day; at the end the scroll is the clock
      const position = run * DAY.length;
      const b = at === last ? Math.min(DAY.length - 1, Math.floor(position)) : 2;
      const h = at === last ? (grown < 1 ? lerp(12.6, DAY[0][0], grown)
        : lerp(DAY[b][0], DAY[Math.min(b + 1, DAY.length - 1)][0], reduced ? 0 : ease(clamp((position - b - .25) / .75))))
        : at === 4 && !reduced ? lerp(5.33, 12.6, clamp((x / STEP - 4) * 1.6)) : STEPS[at].hour;
      if (h !== hour) { hour = h; lake?.seek(h); }
      if (b !== beat || force) {
        beat = b; hourEl.textContent = DAY[b][1]; lineEl.textContent = DAY[b][2];
        stops.forEach((button, i) => button.setAttribute("aria-pressed", String(b === i)));
      }
      night.style.opacity = clamp((run - 0.8) / 0.2).toFixed(3);
    }
    onFrame(() => { if (on) paint(); });
    dial.addEventListener("click", e => {
      const button = e.target.closest("button"); if (!button) return;
      const offset = STEP * STEPS.length + GROW + HOLD + (+button.dataset.beat + .1) * RUN / DAY.length;
      lenis.scrollTo(top + offset * unit, { duration: D.move, immediate: reduced });
    });
    stepsEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) lenis.scrollTo(top + (+b.dataset.i * STEP + STEP * 0.4) * unit, { duration: D.move, immediate: reduced }); });
  },
};
