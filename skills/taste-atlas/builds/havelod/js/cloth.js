// Tonight's harvest and what becomes of it. The day changes the picture; a pressed heap goes to the table by the gate.
import { act, amount, crops, day, listen, undo } from "./garden.js";

const place = document.querySelector(".ripe"), text = place.querySelector(".day-words"), said = place.querySelector(".said"), back = place.querySelector(".undo"), heaps = [...place.querySelectorAll(".heap")];
const days = [
  "Tonight all of it is right. Press a heap to put it on the table for the others.",
  "One night later the courgettes are a hand longer. The rest can wait.",
  "The beans are stringy and the dahlias drop their first petals.",
  "Five marrows, seeds for next year, and petals on the cloth. The beetroots are still good for soup.",
];
const late = { courgette: ["", "a hand longer", "too big to fry", "marrows"], tomato: ["", "still fine", "soft", "for sauce"], beetroot: ["", "still fine", "still fine", "for soup"], bean: ["", "still fine", "stringy", "only for seed"], dahlia: ["", "wide open", "dropping petals", "faded"] };
let at = 0, garden;

function show() {
  place.dataset.day = at; text.textContent = days[at];
  for (const li of heaps) {
    const bed = garden.beds.find((b) => b.crop === li.dataset.crop), c = crops[bed.crop], b = li.querySelector("button"), gone = !bed.ripe;
    li.classList.toggle("gone", gone); b.toggleAttribute("aria-disabled", gone || at > 0);
    b.innerHTML = gone ? `<b>${c.name}</b> all picked` : `<b>${amount(bed.ripe, [c.one, c.many])}</b>${late[bed.crop][at] ? ` ${late[bed.crop][at]}` : ""}`;
    b.setAttribute("aria-label", gone ? `${c.name}, all picked` : at ? `${amount(bed.ripe, [c.one, c.many])}, ${day(at).weekday}: ${late[bed.crop][at]}` : `${amount(bed.ripe, [c.one, c.many])}. Put them on the table for the others`);
  }
}
/** The three later days are fetched when you get here. */
function fetchDays() { for (const p of place.querySelectorAll(".days .js-only")) { const s = p.querySelector("source"), i = p.querySelector("img"); s.srcset = s.dataset.srcset; i.src = i.dataset.src; } }
export function start() {
  new IntersectionObserver(([s], o) => { if (s.isIntersecting) { o.disconnect(); fetchDays(); } }, { rootMargin: "30%" }).observe(place);
  place.querySelectorAll("input[name=day]").forEach((i, n) => i.addEventListener("change", () => { at = n; show(); }));
  for (const li of heaps) li.querySelector("button").addEventListener("click", () => {
    const bed = garden.beds.find((b) => b.crop === li.dataset.crop), c = crops[bed.crop], n = bed.ripe;
    if (!n) return; if (at) { said.textContent = `That is how it looks on ${day(at).weekday}. Go back to tonight to put them on the table.`; return; }
    const done = act({ type: "pick", bed: bed.id, count: n, to: "table" });
    said.textContent = `${amount(n, [c.one, c.many])} on the table by the gate, from you.`; back.hidden = false; back.onclick = () => { undo(done.id); back.hidden = true; said.textContent = "Back on the plant."; };
  });
  listen((g) => { garden = g; show(); });
}
