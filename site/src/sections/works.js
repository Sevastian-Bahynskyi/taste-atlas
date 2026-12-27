// One job, start to finish. The skill's own method, used once on an invented client (nine cabins on a mountain lake), with the
// thing each step leaves behind shown at full size: the average answer, the facts, the ideas and why two were refused, the
// score, the hard part alone, the quiet rest, the marked-up screenshots, and then the page itself, which opens to fill the
// screen and runs from dawn to night under the scroll. It ends under stars and simply scrolls away.
//
// The page being made (.job-page) is always laid out at the size of the screen and only scaled, so every word on it is real
// text and growing it costs one transform. The lake is the skill's own drawing (recipes/svg/day-lake.js), untouched.
import "./works.css";
import { onFrame, view, reduced, lenis } from "../lib/motion.js";
import { recipe, recipeUrl, recipeFonts } from "../lib/recipes.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const FILES = "https://github.com/Sevastian-Bahynskyi/taste-atlas/blob/main/skills/taste-atlas/";

// name, what happens, the page of the skill it comes from as [title, path], and the hour the lake shows meanwhile
const STEPS = [
  { name: "The ask", say: "“A site for nine cabins on a mountain lake.” This is what usually comes back. It could belong to any lodge.", hour: 13 },
  { name: "Ten facts", say: "First it collects what only this place has: hours, temperatures, one boat. Four of them turn out to be the site.", read: ["Making a page", "make.md"], hour: 13 },
  { name: "One idea", say: "Three directions in plain words. Two are refused, with the reason. You can overrule it.", read: ["Finding the picture", "make.md#2-find-the-picture-that-makes-people-want-it"], hour: 13 },
  { name: "The score", say: "The page is planned as time, before any layout: where it is loud, where it rests, what colour the ground is.", read: ["Motion over a whole page", "techniques/choreography.md"], hour: 13 },
  { name: "The hard part first", say: "What people will remember is built alone, on an empty page: a lake that knows the hour. Then the words and one button, and nothing else moves.", read: ["The code of the lake", "techniques/recipes/svg/day-lake.js"], hour: 13 },
  { name: "Look, mark, fix", say: "It takes its own screenshots and marks them up. Three faults at noon, three fixes.", read: ["Look, compare, fix", "bar.md"], hour: 12.6 },
];
const FACTS = [["9", "cabins, each facing its own way"], ["08:10", "the boat arrives", 1], ["17:40", "the boat leaves", 1], ["82°", "in the sauna"], ["6°", "in the lake, in May"], ["23:00", "lamps out, all of them", 1], ["1", "rowing boat, shared"], ["October", "the road closes"], ["0", "bars of signal past the jetty"], ["05:20", "mist, most mornings", 1]];
const IDEAS = [["A catalogue of cabins with prices.", "Any lodge could run it."], ["A guest book in many hands.", "There are no real guests to quote yet, and inventing them would be a lie."], ["One day at the lake. The scroll is the clock.", ""]];
// the score: hour, beat, words, length in screens, sky at that hour (from the drawing's own table)
const SCORE = [["05:20", "Opening", "The lake is still asleep.", 1.2, "#e8a99b", "#ffd39a"], ["08:10", "Arrival", "The first boat.", 1, "#a5cfe4", "#eaf0dd"], ["12:00", "Rest", "", 0.5, "#8cc4e6", "#d8ecee"], ["15:00", "Plain facts", "Sauna, boat, prices.", 1, "#a3cbdc", "#efe9d0"], ["17:40", "The turn", "The boat leaves. You don’t.", 0.8, "#bcd0cf", "#ffe2ac"], ["20:20", "Peak", "Nine lamps come on.", 1.6, "#d0708a", "#ff9d5c"], ["23:00", "Ending", "Lights out.", 0.8, "#14224a", "#2a3b68"]];
const DAY = [[0, "05:20", "The lake is still asleep."], [8, "08:10", "The first boat ties up."], [11.5, "12:00", "Lunch is what the lake gave."], [14.5, "15:00", "Sauna at 82°. Water at 6°."], [17.3, "17:40", "The last boat leaves. You don’t."], [19.6, "20:20", "Nine lamps, nine cabins."], [22.4, "23:00", "Lights out."]];
const FAULTS = [["White on a pale sky. Nobody can read this at noon.", "Ink follows the hour."], ["The button sits on the cabin.", "Moved under the thumb."], ["Boat times at 11 px.", "Set at 20 px."]];

const STEP = 0.45, GROW = 0.5, HOLD = 0.1, RUN = 1.6; // in screens of scroll

export default {
  id: "works",
  mount(el) {
    el.style.setProperty("--len", (STEP * STEPS.length + GROW + HOLD + RUN + 1).toFixed(2));
    el.innerHTML = `
      <div class="job-track"><div class="job-stage">
        <div class="job-side">
        <h2 class="job-h">One job, start to finish</h2>
        <p class="job-lede">The whole method, used once on a client we made up.</p>
        <ol class="job-steps">${STEPS.map((s, i) => `<li><button type="button" data-i="${i}"><span class="job-name">${s.name}</span></button><div class="job-more"><div><p>${s.say}</p>${s.read ? `<a href="${FILES + s.read[1]}" target="_blank" rel="noopener">${s.read[0]}</a>` : ""}</div></div></li>`).join("")}</ol>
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
            <div class="ui-say"><p class="ui-brand">Vesletarn. Nine cabins on a lake.</p><p class="ui-hour">05:20</p><p class="ui-line">${DAY[0][2]}</p></div>
            <div class="ui-foot"><p class="ui-times"><span>Boat <b>08:10</b> and <b>17:40</b></span><span>Sauna <b>15:00</b> to <b>21:00</b></span><span>Lamps out <b>23:00</b></span></p><button type="button" class="ui-ask">Ask for a cabin</button></div>
          </div>
          <div class="job-marks" aria-hidden="true">${FAULTS.map(([bad, fix], i) => `<div class="mark mark-${i}"><svg viewBox="0 0 300 120" preserveAspectRatio="none"><path pathLength="1" d="M34 70C20 22 118 6 188 10c70 4 104 26 98 56-7 34-82 46-152 43C70 106 22 92 30 58c5-20 40-38 84-42"/></svg><p><b>${bad}</b><span>${fix}</span></p></div>`).join("")}</div>
          <div class="job-night"></div>
        </div>
      </div></div>`;
    const $ = (q) => el.querySelector(q);
    const track = $(".job-track"), stage = $(".job-stage"), frame = $(".job-frame"), page = $(".job-page"), night = $(".job-night"), stepsEl = $(".job-steps"), count = $(".job-count");
    const items = [...stepsEl.children], layers = [...el.querySelectorAll(".jl")], hourEl = $(".ui-hour"), lineEl = $(".ui-line"), ask = $(".ui-ask");
    ask.addEventListener("click", () => { ask.textContent = ask.textContent === "Ask for a cabin" ? "Asked. Reply by the next boat." : "Ask for a cabin"; });

    /* ---------- the lake: loaded when near, asleep while it is covered or away */
    let lake = null, near = false, hour = -1;
    new IntersectionObserver(async ([e]) => {
      if (e.isIntersecting === near) return; near = e.isIntersecting;
      if (!near) { lake?.destroy(); lake = null; $(".job-lake").replaceChildren(); return; }
      recipeFonts();
      try { const m = await recipe("svg/day-lake.js"); if (!near || lake) return; lake = m.mount($(".job-lake"), { by: "none", idle: true, start: 13 / 24, damping: 5 }); hour = -1; paint(true); }
      catch (err) { console.warn("lake:", err.message); } // the still picture behind it stays
    }, { rootMargin: "100% 0px" }).observe(el);

    /* ---------- one number drives it all: x, in screens scrolled past the pin */
    let top = 0, on = false, step = -1, sub = -1, lastX = null, box = { x: 0, y: 0, s: 1 }, beat = -1, asleep = true;
    const measure = () => {
      top = track.getBoundingClientRect().top + scrollY;
      const r = $(".job-frame").getBoundingClientRect(), s = stage.getBoundingClientRect();
      box = { x: r.left - s.left, y: r.top - s.top, s: r.width / s.width };
      paint(true);
    };
    new ResizeObserver(measure).observe(stage);
    document.fonts?.ready.then(measure);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) measure(); }).observe(track);

    function paint(force) {
      if (!view.h) return; // a hidden tab can report no height
      const x = (view.y - top) / view.h;
      if (!force && x === lastX) return; lastX = x;
      const last = STEPS.length, at = clamp(Math.floor(x / STEP), 0, last), grown = reduced ? (at === last ? 1 : 0) : ease(clamp((x - STEP * last) / GROW));
      if (at !== step || force) {
        step = at; page.dataset.step = at; el.classList.toggle("is-done", at === last);
        items.forEach((li, i) => { li.classList.toggle("is-on", i === at); li.classList.toggle("is-past", i < at); });
        layers.forEach((l) => l.classList.toggle("is-on", +l.dataset.l <= at));
        count.textContent = at < last ? `${at + 1} of ${last}` : "";
      }
      page.dataset.words = at > 4 || (at === 4 && x / STEP - 4 > 0.5) ? 1 : 0; // the lake is alone first, then the words come
      const inner = clamp(x / STEP - 5), marks = at < 5 ? 0 : at > 5 ? 4 : 1 + Math.min(3, Math.floor(inner * 4)); // the marks land first, then each fix in turn
      if (marks !== sub || force) { sub = marks; page.dataset.fixed = Math.max(0, marks - 1); }
      const sc = lerp(box.s, 1, grown);
      page.style.transform = `translate3d(${lerp(box.x, 0, grown).toFixed(2)}px,${lerp(box.y, 0, grown).toFixed(2)}px,0) scale(${sc.toFixed(5)})`;
      page.style.borderRadius = `${((1 - grown) * 14 / sc).toFixed(1)}px`;
      const run = clamp((x - STEP * last - GROW - HOLD) / RUN);
      // which hour it is: each step has its own; alone on the page the lake runs a day; at the end the scroll is the clock
      const h = at === last ? (grown < 1 && run === 0 ? lerp(12.6, 5, grown) : lerp(5, 23.4, run)) : at === 4 ? lerp(6, 21.4, clamp((x / STEP - 4) * 2)) + (x / STEP > 4.5 ? 8 * clamp((x / STEP - 4.5) * 2) : 0) : STEPS[at].hour;
      if (h !== hour) { hour = h; lake?.seek(h / 24); }
      const covered = at < 4; if (covered !== asleep || force) { asleep = covered; if (covered) lake?.pause(); else lake?.seek(h / 24); }
      const b = DAY.findLastIndex((d) => h % 24 >= d[0]);
      if (b !== beat || force) { beat = b; hourEl.textContent = DAY[b][1]; lineEl.textContent = DAY[b][2]; }
      const pale = h % 24 > 5.9 && h % 24 < 19.3 ? "day" : "low"; if (page.dataset.sky !== pale) page.dataset.sky = pale; // the ink follows the sky that is drawn
      night.style.opacity = clamp((run - 0.8) / 0.2).toFixed(3);
    }
    onFrame(() => { if (on) paint(); });
    stepsEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) lenis.scrollTo(top + (+b.dataset.i * STEP + STEP * 0.4) * view.h, { duration: reduced ? 0 : 0.7, immediate: reduced }); });
  },
};
