// The two places with soil: the first screen, and the beds between the two phones. Beds are pressed, or the can is dragged.
import { act, crops, listen, now, see } from "./garden.js";
import { Can } from "./can.js";
import { Soil } from "./soil.js";

const still = matchMedia("(prefers-reduced-motion: reduce)"), tall = matchMedia("(max-width: 56rem)");
// crop: the piece of the picture that changes; soil: the earth inside the wood; label: where the paper stands
const beds = {
  courgette: { id: "south", art: "courgette", crop: [350, 200, 330, 218], soil: [398, 270, 236, 116], label: [398, 397] },
  tomato: { id: "glass", art: "tomato", crop: [440, 46, 280, 192], soil: [464, 132, 230, 76], label: [462, 217] },
  carrot: { id: "long", art: "carrot", crop: [648, 226, 72, 192], soil: [670, 270, 118, 116], label: [664, 397] },
  courgetteTall: { id: "south", art: "courgette-tall", crop: [0, 288, 280, 198], soil: [22, 342, 236, 118], label: [16, 476] },
  beetroot: { id: "round", art: "beetroot", crop: [178, 58, 188, 174], soil: [204, 104, 128, 98], label: [198, 212] },
  bean: { id: "poles", art: "bean", crop: [178, 222, 246, 222], soil: [204, 306, 176, 104], label: [198, 420] },
};
const places = [
  { el: document.querySelector(".first .plot"), wide: { beds: ["courgette", "tomato", "carrot"], home: [322, 352], size: 132 }, tall: { beds: ["courgetteTall"], home: [186, 504], size: 118 } },
  { el: document.querySelector(".both .plot"), wide: { beds: ["beetroot", "bean"], home: [404, 268], size: 112 }, tall: { beds: ["beetroot", "bean"], home: [420, 268], size: 112 } },
];

let mine = 0; // beds the page is watering itself, so that its own news does not wet them twice
function set(place) {
  place.can?.remove(); place.soils?.forEach((s) => s.remove()); place.labels?.forEach((b) => b.remove());
  const plan = tall.matches ? place.tall : place.wide, g = see();
  place.soils = plan.beds.map((name) => new Soil(place.el, beds[name]));
  place.can = new Can(place.el, { ...plan, soils: place.soils, onSoaked: (id) => soaked(place, id), onMove: () => place.el.classList.add("used") });
  place.labels = plan.beds.map((name, i) => {
    const { id, label } = beds[name], b = document.createElement("button"); b.type = "button"; b.className = "stake at"; b.dataset.bed = id;
    b.style.setProperty("--x", label[0]); b.style.setProperty("--y", label[1]); b.addEventListener("click", () => water(id, place)); place.el.append(b);
    // the bed itself is a larger place to press; the paper is the button for everybody else
    const area = document.createElement("div"); area.className = "press at"; const [x, y, w, h] = beds[name].soil; for (const [k, v] of Object.entries({ x, y, w, h })) area.style.setProperty(`--${k}`, v);
    area.addEventListener("click", () => b.click()); place.el.insertBefore(area, place.can.el); place.soils[i].area = area; return b;
  });
  if (place.on) place.soils.forEach((s) => s.ready);
  follow(g);
}
function soaked(place, id) {
  mine++; const s = place.soils.find((q) => q.id === id); s.up(still.matches); act({ type: "water", beds: [id] }); mine--;
}
export async function water(id, place = places.find((p) => p.soils.some((s) => s.id === id))) {
  const soil = place?.soils.find((s) => s.id === id); if (!soil || soil.wet || soil.coming) return;
  soil.coming = true; place.el.classList.add("used"); await soil.ready;
  if (still.matches) { soil.fill(0); soil.draw(performance.now() + 5000); soaked(place, id); } else await place.can.water(soil);
  soil.coming = false;
}
/** Another phone watered, or somebody pressed Undo: the ground follows. */
function follow(g) {
  for (const place of places) {
    for (const b of place.labels ?? []) {
      const bed = g.beds.find((q) => q.id === b.dataset.bed), name = crops[bed.crop].name;
      b.innerHTML = `<b>${name}</b> ${bed.dry ? "dry" : "watered"}`; b.setAttribute("aria-label", bed.dry ? `Water the ${name.toLowerCase()}` : `${name}, watered`); b.toggleAttribute("aria-disabled", !bed.dry);
    }
    for (const s of place.soils ?? []) {
      const dry = g.beds.find((q) => q.id === s.id).dry;
      if (dry && s.wet) s.dry();
      else if (!dry && !s.wet && !mine) s.ready.then(() => { s.fill(500); s.up(still.matches); place.can.wake(); });
    }
  }
}

export function start() {
  places.forEach(set); listen(follow);
  tall.addEventListener("change", () => places.forEach(set));
  // Pictures of wet soil are fetched when a place comes near.
  places.forEach((place, n) => new IntersectionObserver(([s], o) => { if (!s.isIntersecting) return; o.disconnect(); place.on = true; place.soils.forEach((q) => q.ready); if (!n) open(place); }, { rootMargin: "60%" }).observe(place.el));
}
/** Once, by itself, so that you know what the can is for. On a phone there is one bed, and most of it is left for you. */
async function open(place) {
  if (still.matches || scrollY > innerHeight * 0.5) return;
  await place.soils[0].ready; await new Promise((r) => setTimeout(r, 900));
  if (place.el.classList.contains("used") || !see().beds.find((b) => b.id === "south").dry) return;
  if (tall.matches) { place.can.water(place.soils[0], 0.4); } else water("south", place).then(() => place.el.classList.remove("used"));
}
