// The walk itself: the hour, the dry beds that are left, and what the first button does next.
import { crops, dryBeds, dryWords, listen, now } from "./garden.js";
import { start as cloth } from "./cloth.js";
import { start as first, water } from "./first.js";
import { start as gate } from "./gate.js";
import { start as phones } from "./phones.js";
import { start as table } from "./table.js";
import { start as wall } from "./wall.js";

const clock = document.querySelector(".clock"), left = document.querySelector(".left"), main = document.querySelector("#water");
const places = [...document.querySelectorAll("[data-hour]")].map((el) => ({ el, minutes: el.dataset.hour.split(":").reduce((h, m) => h * 60 + Number(m), 0) }));

/** The phones look at the same clock. */
function tellHour() { for (const f of document.querySelectorAll(".phone iframe")) f.contentWindow?.postMessage({ havelodHour: now.at }, location.origin); }
let due = false;
function hour() {
  due = false; const y = scrollY + innerHeight * 0.4; let m = places[0].minutes;
  const tops = places.map((p) => p.el.offsetTop);
  for (let i = 0; i < places.length; i++) if (y >= tops[i]) { const next = tops[i + 1] ?? document.documentElement.scrollHeight, to = places[i + 1]?.minutes ?? places[i].minutes + 8; m = places[i].minutes + (to - places[i].minutes) * Math.min(1, (y - tops[i]) / (next - tops[i])); }
  if (scrollY < 40) m = places[0].minutes;
  const was = now.at; now.at = `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")}`; clock.textContent = now.at; clock.dateTime = now.at;
  if (now.at !== was) tellHour();
}
addEventListener("message", tellHour); // an app that has just started asks by saying hello
addEventListener("scroll", () => { if (!due) { due = true; requestAnimationFrame(hour); } }, { passive: true }); hour();

for (const run of [first, wall, phones, cloth, table, gate]) run();

// The first button waters the next bed you can see. When they are all wet it sends you on.
const here = () => (matchMedia("(max-width: 56rem)").matches ? ["south"] : ["south", "glass", "long"]);
let next = null;
listen((g) => {
  left.textContent = dryWords(g);
  next = here().map((id) => g.beds.find((b) => b.id === id)).find((b) => b.dry); main.textContent = !next ? "On to the shed" : here().length > 1 ? `Water the ${crops[next.crop].name.toLowerCase()}` : "Water the bed";
});
main.addEventListener("click", (e) => { if (next) { e.preventDefault(); const id = next.id; water(id); } });

// Nothing moves behind a hidden tab or in a place you cannot see.
document.addEventListener("visibilitychange", () => document.documentElement.classList.toggle("away", document.hidden));
const near = new IntersectionObserver((all) => { for (const e of all) { e.target.classList.toggle("away", !e.isIntersecting); if (e.isIntersecting) e.target.classList.add("near"); } }, { rootMargin: "40%" });
for (const p of places) near.observe(p.el);
