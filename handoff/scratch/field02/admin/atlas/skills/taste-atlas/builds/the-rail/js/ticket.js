// A ticket with slots cut into it. Here the fence is the paper and stands still, and it is the picture that moves:
// a card inside the ticket carries three lines in one place, and pulling it shows the next one.
import { days } from "./data.js";
import { slice, INK, TURF, LEAN } from "./fence.js";
import { jacket } from "./silks.js";
const $ = (s, el) => el.querySelector(s), $$ = (s, el) => [...el.querySelectorAll(s)];
const NUMBER = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"], PRICE = 14;

export function ticket(el, { onDay, drag }) {
  const box = $(".window", el), c = $("canvas", box), bars = $(".bars", box), tabs = $$(".pull button", el), when = $("select", el), out = $("output", el);
  const [fewer, more] = $$(".count button", el), go = $(".go", el), note = $(".note", el), reads = $(".reads", el), first = note.textContent;
  let people = 1, pitch = 15, now = 0, want = 0, last = 0, held = false, W = 0, H = 0, m;
  days.forEach((d) => when.add(new Option(`${d.long}, ${d.name}`, d.id)));

  const said = () => {
    const d = m.day, line = [`${d.long}, ${d.name}. First race at ${d.first}.`, `The gate opens at ${d.gate}. It is nine minutes from the station.`, `The last train home leaves at ${d.home}.`][((Math.round(want) % 3) + 3) % 3];
    if (reads.textContent !== line) reads.textContent = line;
    tabs.forEach((b, i) => b.setAttribute("aria-pressed", i === ((Math.round(want) % 3) + 3) % 3));
  };
  const pull = (i) => { want = i; said(); m?.ask(); };
  const count = (n) => {
    people = Math.min(8, Math.max(1, n)); out.textContent = people; fewer.disabled = people === 1; more.disabled = people === 8;
    $(".admits", el).textContent = "Admits " + NUMBER[people]; go.textContent = `Keep this ticket, £${people * PRICE}`; note.textContent = first; el.classList.remove("kept");
  };
  tabs.forEach((b, i) => b.addEventListener("click", () => pull(i)));
  fewer.addEventListener("click", () => count(people - 1)); more.addEventListener("click", () => count(people + 1));
  when.addEventListener("change", () => onDay(days.find((d) => d.id === when.value)));
  drag(box, (dx) => { held = true; now = want -= (dx * 0.35) / (pitch / 3); said(); m.ask(); }, () => { held = false; pull(Math.round(want)); });
  box.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pull(Math.round(want) + d); } });
  $(".get", el).addEventListener("submit", (e) => {
    e.preventDefault(); el.classList.add("kept");
    note.textContent = "Punched. This is an example, so no ticket was sold and nothing was sent. Now go and see who won.";
  });

  const place = () => { c.style.transform = `translate3d(${-(((now * pitch) / 3) % pitch)}px,0,0)`; };
  return {
    el,
    show(state) { m = state; when.value = m.day.id; count(people); said(); },
    size(state) {
      m = state; pitch = m.phone ? 12 : 15; box.style.setProperty("--pitch", pitch + "px"); box.style.setProperty("--gap", pitch / 3 + "px");
      W = box.clientWidth + pitch * 2; H = box.clientHeight; c.style.width = W + "px"; c.style.left = -pitch + "px"; c.style.height = H + "px"; now = want; place();
      bars.style.transform = `translate3d(${-pitch}px,0,0) skewX(-6deg)`;
    },
    draw() {
      const g = (c.width = Math.round(W * m.dpr), c.height = Math.round(H * m.dpr), c.getContext("2d")), d = m.day, r = m.follow, side = r ? H * 0.86 : 0;
      g.scale(m.dpr, m.dpr); g.textBaseline = "alphabetic";
      [d.short, "Gate " + d.gate, "Train " + d.home].forEach((t, k) => {
        // counted the other way round from the fence, because now the picture goes to the left and not the bars
        g.save(); g.clip(slice(2 - k, { w: W, h: H, pitch, of: 3 }));
        g.fillStyle = TURF; g.fillRect(0, 0, W, H); g.fillStyle = INK;
        g.font = `700 100px "Rail Numbers", "Arial Black", sans-serif`; const room = W - pitch * 2 - side - 24, size = Math.min(H * 0.98, (100 * room) / g.measureText(t).width);
        g.font = `700 ${size}px "Rail Numbers", "Arial Black", sans-serif`; g.fillText(t, pitch + 12, H / 2 + size * 0.335);
        if (r) { const s = (H * 0.86) / 112; g.translate(W - pitch - 6 - 100 * s, H * 0.05); g.scale(s, s); jacket(g, r.silk, INK, INK); }
        g.restore();
      });
    },
    release() { c.width = 0; },
    frame() {
      const t = performance.now(), dt = Math.min(50, t - last); last = t;
      if (!held) { if (m.calm) now = want; else if (Math.abs(want - now) > 0.003) { now += (want - now) * (1 - Math.exp(-dt / 110)); m.ask(); } else now = want; }
      place();
    },
  };
}
