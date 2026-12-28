// Ties the page to the hall: which passage you are reading decides the picture; touching the wall plays it.
// The captions and the still pictures work on their own. The live hall is fetched afterwards and may fail without harm.
import { echo, mine, SEATS, place, lampAt, liftOf, liftTime, find, fmt } from "./season.js";
import { ride } from "./ride.js";
import * as sound from "./sound.js";

const LAST = lampAt(15, 15); // the attendant's own lamp: the last one out when you have no booking
const clamp = (x) => Math.min(1, Math.max(0, x));

/** The same moments as finished pictures: what everyone sees first, and all that is seen without WebGL. */
function pictures(el) {
  const none = () => {}, box = el.querySelector("picture"); let now = 0;
  const turn = (n) => { if (n === now) return; now = n; for (const q of box.children) for (const a of ["srcset", "src"]) if (q.hasAttribute(a)) q.setAttribute(a, q.getAttribute(a).replace(/hall-\d/, `hall-${n}`)); };
  return { ok: false, state: 0, lamps: none, crowd: none, strike: none, over: none, pick: () => null, park: none,
    go(s) { const n = Math.round(s); el.style.opacity = 1; turn(n); },
    visit(where, _, light = 1) { turn(where === "shaft" ? 7 : 8); el.style.opacity = light; } };
}

export function play() {
  const $ = (id) => document.getElementById(id), el = $("stage"), beats = [...document.querySelectorAll(".beat")], last = $("last"), shaft = $("ride"), chamber = $("mine"), hallBox = document.querySelector(".hall");
  const coats = $("coats"), dial = $("dial"), label = $("coats-label"), tag = $("lamp-tag"), toggles = [...document.querySelectorAll("[data-sound]")], panel = [...document.querySelectorAll(".play :is(h2, p, .cluster), .dial")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, booked = mine.get(); let hall = pictures(el);

  // ---- a booking made earlier: the block we look at closely is yours ----
  if (booked) {
    const c = find(booked.c), n = booked.lamps.length, list = booked.lamps.length < 2 ? booked.lamps[0] : `${booked.lamps.slice(0, -1).join(", ")} and ${booked.lamps.at(-1)}`;
    $("yours-h").textContent = n === 1 ? "This one is yours" : `These ${["", "", "two", "three", "four", "five", "six"][n]} are yours`;
    if (c) $("yours-p").textContent = `${n === 1 ? "Lamp" : "Lamps"} ${list}. You go down at ${liftTime(c, booked.lift)} on ${fmt(c.date, { day: "numeric", month: "long" })}, for ${c.who.replaceAll("\u00ad", "")}. Blue is only ever you.`;
  }

  // ---- scroll → picture ----
  const says = beats.map((b) => b.querySelector(".say")), STILL = [0, 1, 2.2, 3, 4.3, 5], farewell = last.firstElementChild; // reduced motion: one good picture for each thought, no travelling
  const all = new Set(Array.from({ length: SEATS }, (_, i) => i + 1)); let rung = false, shown = false, mode = "";
  const bar = shaft.querySelector(".ride-bar");
  const down = ride({ calm, bell: sound.bell, rumble: sound.rumble, moved: () => read() });
  const read = () => {
    const vh = innerHeight, box = (q) => q.getBoundingClientRect(), e = box(last), r = box(shaft), m = box(chamber);
    if (e.top < vh) { // the last lift goes when you reach the bottom; if you have a booking, your lamp is the last on the wall
      const q = clamp((vh * 0.3 - e.top) / (e.height - vh * 0.8)), gone = Math.floor(q * 12.99);
      farewell.style.opacity = clamp((q - 0.45) / 0.2);
      if (mode !== "up" + gone) { const left = new Set([...all].filter((n) => Math.ceil(n / 40) > gone || booked?.lamps.includes(n))); hall.lamps(gone >= 12 && !booked ? new Set([LAST]) : left, booked?.lamps); mode = "up" + gone; }
      return hall.go(6);
    }
    if (mode) { hall.lamps("all", booked?.lamps); mode = ""; }
    bar.style.opacity = clamp((r.bottom - vh * 0.75) / (vh * 0.2)); bar.inert = r.bottom < vh * 0.8;
    if (r.top < vh && r.bottom > vh * 0.5) return hall.visit("shaft", down.depth(), clamp((vh * 0.95 - r.top) / (vh * 0.4)) * clamp((r.bottom - vh * 0.5) / (vh * 0.4))); // the cage arrives in the dark
    if (m.top < vh && m.bottom > 0) return hall.visit("mine", calm ? 26 : 135 * clamp((vh * 0.1 - m.top) / (m.height - vh * 0.9)), clamp((vh * 0.45 - m.top) / (vh * 0.4)));
    if (box(hallBox).bottom < 0) return hall.park(5);

    const tops = beats.map((b) => box(b).top), i = Math.max(0, tops.findLastIndex((t) => t <= 1)), next = tops[i + 1], s = i + (next === undefined ? 0 : -tops[i] / (next - tops[i]));
    if (hall.ok && s > 4.93 && !shown && !calm) { shown = true; [214, 298, 265].forEach((n, i) => setTimeout(() => hall.state > 4.6 && hall.state < 5.4 && hit(n), 500 + i * 900)); } // it shows you how, once
    if (s > 3.3 && !rung) { rung = true; sound.strike(3, 0, 1.2); } if (s < 3) rung = false;
    beats[0].style.opacity = 1 - clamp((s - 0.18) / 0.4);
    says.forEach((w, k) => { if (!w || k === 5) return; // the caption over the wall leaves before the wall fills the frame; the one on a plate needs no fading out
      const b = box(w), rise = k === 2 ? clamp((b.top - 64) / 40) : 1 - (vh - b.bottom - 56) / (vh * 0.12), leave = k === 1 ? (1.27 - s) / 0.12 : 1, o = clamp(Math.min((s - k + [0, 0.32, 0.32, 0.12, 0.62][k]) / 0.12, leave, rise)); w.style.opacity = calm ? Math.ceil(o - 0.05) : o; w.style.visibility = o > 0 ? "" : "hidden"; });
    for (const q of panel) q.style.opacity = clamp((box(q).top - 60) / 50); // on its way out nothing slides through the menu
    hall.crowd(s > 4.3 ? +coats.value : SEATS); hall.go(calm ? STILL[Math.min(5, Math.round(s))] : Math.min(5, s));
  };
  addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);

  // ---- the wall as an instrument ----
  const T = () => echo(+coats.value); let next = 0, held = null;
  const hit = (lamp) => { const { col, row } = place(lamp); hall.strike(lamp, T()); sound.strike(row, (col - 11.5) / 11.5); };
  const playing = () => hall.ok && hall.state > 4.6 && hall.state < 5.5, control = "a, button, input, label, .top";
  const under = (e) => (playing() && !e.target.closest(control) ? hall.pick(e.clientX, e.clientY) : null);
  const point = (e) => { // say which block you are over, so it is clear the wall can be touched
    const n = e.pointerType === "mouse" ? under(e) : null; hall.over(n); document.body.classList.toggle("on-wall", !!n); tag.hidden = !n; if (!n) return;
    tag.textContent = n === 333 ? "Number 333, blue all the way through" : `Lamp ${n}, lift ${liftOf(n)}`; tag.style.translate = `${Math.min(e.clientX + 16, innerWidth - tag.offsetWidth - 12)}px ${e.clientY + 18}px`;
  };
  addEventListener("pointerdown", (e) => { const n = under(e); if (n) { held = n; hit(n); } });
  addEventListener("pointermove", (e) => { point(e); if (held && e.pointerType === "mouse" && e.buttons) { const n = under(e); if (n && n !== held) { held = n; hit(n); } } });
  addEventListener("pointerup", () => (held = null)); tag.hidden = true;
  const TUNE = [214, 298, 183, 340, 265, 96, 392]; // for the button: a slow broken chord, one block at a time
  $("strike").addEventListener("click", () => hit(TUNE[next++ % TUNE.length]));

  toggles.forEach((b) => b.addEventListener("click", async () => {
    const want = !sound.on(); if (want) { await sound.open(T()); down.riding() ? sound.rumble(true) : b.closest(".play") && hit(214); } else { sound.close(); }
    for (const q of toggles) { q.setAttribute("aria-pressed", want); q.firstElementChild.textContent = want ? "Turn sound off" : "Turn sound on"; }
  }));
  const show = () => { const n = +coats.value; dial.innerHTML = `${T().toFixed(1)}<small> s</small>`; label.textContent = n === 0 ? "An empty hall" : n === SEATS ? "480 people in coats, a full house" : `${n} ${n === 1 ? "person in a coat" : "people in coats"}`; coats.setAttribute("aria-valuetext", `${n} people, the note lasts ${T().toFixed(1)} seconds`); if (hall.state > 4.3) hall.crowd(n); };
  coats.addEventListener("input", show); coats.addEventListener("change", () => { sound.tune(T()); hit(214); }); show(); read();

  // ---- the live hall, once the page has been drawn ----
  const live = () => import("./hall.js").then(({ mount }) => { const h = mount(el, booked ? { focus: booked.lamps[0] } : {}); if (!h.ok) return; hall = h; el.dataset.live = ""; el.style.opacity = ""; mode = ""; if (booked) hall.lamps("all", booked.lamps); read(); }).catch((e) => console.warn("hall: the still pictures stay", e));
  "requestIdleCallback" in window ? requestIdleCallback(live, { timeout: 1200 }) : setTimeout(live, 300);
}
