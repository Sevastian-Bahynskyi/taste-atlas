// Ties the page to the hall: which beat you are reading decides the picture; touching the wall plays it.
import { mount, STAFF } from "./hall.js";
import { echo, mine, SEATS, place, lampAt } from "./season.js";
import * as sound from "./sound.js";

const LAST = lampAt(15, 15); // the attendant's own lamp: the last one out when you have no booking

/** Without WebGL: the same six moments as finished pictures. */
function pictures(el) {
  const none = () => {}, box = el.querySelector("picture"); let now = 0;
  return { ok: false, state: 0, lamps: none, crowd: none, park: none, strike: none, pick: () => null, go(s) { const n = Math.round(s) === 4 ? 3 : Math.round(s); if (n === now) return; now = n; for (const q of box.children) for (const a of ["srcset", "src"]) if (q.hasAttribute(a)) q.setAttribute(a, q.getAttribute(a).replace(/hall-\d/, `hall-${n}`)); } };
}

export function play() {
  const el = document.getElementById("stage"), beats = [...document.querySelectorAll(".beat")], last = document.getElementById("last"), live = mount(el), hall = live.ok ? live : pictures(el);
  const strike = document.getElementById("strike"), toggle = document.getElementById("sound"), coats = document.getElementById("coats"), dial = document.getElementById("dial"), label = document.getElementById("coats-label");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (hall.ok) el.dataset.live = "";

  // ---- scroll → state. A beat is reached when its top meets the top of the screen; the way up counts lifts, not metres ----
  const says = beats.map((b) => b.querySelector(".say")), STILL = [0, 1, 2.2, 3, 3.5, 5], farewell = last.firstElementChild, hallBox = document.querySelector(".hall"); // reduced motion: one good picture for each thought, no travelling
  const head = document.getElementById("top"); let rung = false, shown = false, mode = "";
  const yours = mine.get(), all = new Set(Array.from({ length: SEATS }, (_, i) => i + 1));
  const read = () => {
    const vh = innerHeight, e = last.getBoundingClientRect(), up = e.top < vh;
    if (up) { // the last lift goes when you reach the bottom; if you have a booking, your lamp is the last on the wall
      farewell.style.opacity = Math.min(1, Math.max(0, (vh * 1.12 - e.bottom) / (vh * 0.1)));
      const q = Math.min(1, Math.max(0, (vh * 0.55 - e.top) / (e.height - vh * 0.6))), gone = Math.floor(q * 12.99), left = new Set([...all].filter((n) => Math.ceil(n / 40) > gone || (yours?.lamps.includes(n))));
      if (mode !== "up" + gone) { hall.lamps(gone >= 12 && !yours ? new Set([LAST]) : left, yours?.lamps); mode = "up" + gone; } return hall.go(6);
    }
    if (mode) { hall.lamps("all", yours?.lamps); mode = ""; }
    if (hallBox.getBoundingClientRect().bottom < 0) return hall.park(5);
    const tops = beats.map((b) => b.getBoundingClientRect().top); let i = tops.findLastIndex((t) => t <= 1); i = Math.max(0, i); const next = tops[i + 1], q = next === undefined ? 0 : -tops[i] / (next - tops[i]), s = i + q;
    const glow = s > 1.25 && s < 2.95; head.dataset.over !== undefined && (head.dataset.over = glow ? "light" : "hall");
    if (hall.ok && s > 4.93 && !shown && !calm) { shown = true; [214, 298, 265].forEach((n, i) => setTimeout(() => hall.state > 4.6 && hall.state < 5.4 && hit(n), 500 + i * 900)); } // it shows you how, once
    if (s > 3.05 && !rung) { rung = true; sound.strike(3, 0, 1.2); } if (s < 2.8) rung = false;
    beats[0].style.opacity = Math.max(0, 1 - Math.max(0, s - 0.18) / 0.4);
    says.forEach((w, k) => { if (!w || k === 5) return; const b = w.getBoundingClientRect(), rise = 1 - (vh - b.bottom) / (vh * 0.14); // two captions keep out of the light: the first leaves before the wall fills the frame, the note's waits until its light has passed
      const arrive = k === 4 ? s - k : s - k + 0.32, leave = k === 1 ? (1.27 - s) / 0.12 : 1, o = Math.max(0, Math.min(1, arrive / 0.22, leave, rise)); w.style.opacity = calm ? Math.ceil(o - 0.05) : o; });
    hall.crowd(s > 4.3 ? +coats.value : SEATS); hall.go(calm ? STILL[Math.min(5, Math.round(s))] : Math.min(5, s));
  };
  addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);

  // ---- the wall as an instrument ----
  const T = () => echo(+coats.value); let next = 0;
  const hit = (lamp) => { const { col, row } = place(lamp); hall.strike(lamp, T()); sound.strike(row, (col - 11.5) / 11.5); };
  const playing = () => hall.ok && hall.state > 4.6 && hall.state < 5.5;
  let held = null;
  const at = (e) => { if (!playing() || e.target.closest("button, a, input, label")) return; const n = hall.pick(e.clientX, e.clientY); if (n && n !== held) { held = n; hit(n); } };
  addEventListener("pointerdown", (e) => { held = null; at(e); }); addEventListener("pointermove", (e) => held && e.pointerType === "mouse" && e.buttons && at(e)); addEventListener("pointerup", () => (held = null));
  const TUNE = [214, 298, 183, 340, 265, 96, 392]; // for the button: a slow broken chord, one block at a time
  strike.addEventListener("click", () => hit(TUNE[next++ % TUNE.length]));

  toggle.addEventListener("click", async () => {
    const want = toggle.getAttribute("aria-pressed") !== "true"; toggle.setAttribute("aria-pressed", want); toggle.firstElementChild.textContent = want ? "Turn sound off" : "Turn sound on";
    want ? (await sound.open(T()), hit(STAFF)) : sound.close();
  });
  const show = () => { const n = +coats.value; dial.innerHTML = `${T().toFixed(1)}<small> s</small>`; label.textContent = n === 0 ? "An empty hall" : n === SEATS ? "480 people in coats, a full house" : `${n} ${n === 1 ? "person in a coat" : "people in coats"}`; coats.setAttribute("aria-valuetext", `${n} people, the note lasts ${T().toFixed(1)} seconds`); if (hall.state > 4.3) hall.crowd(n); };
  coats.addEventListener("input", show); if (yours) hall.lamps("all", yours.lamps); read(); coats.addEventListener("change", () => { sound.tune(T()); hit(STAFF); }); show();
  return hall;
}
