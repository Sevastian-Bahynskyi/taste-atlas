// The app's own drawings as SVG files for a website: bun export-art.ts <target folder>
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { bed, plant, type Plate, type Produce, produce } from "./art/plants";
import { circle, rng, round } from "./art/shapes";
import { households } from "./model";
import { august, MAP, SHED, TABLE } from "./seed";
import { type Inks, inks, thirsty } from "./art/inks";

const out = resolve(process.argv[2] ?? join(import.meta.dir, "../../../builds/havelod/art"));
mkdirSync(out, { recursive: true });
const c = inks(false);
const print = (plates: Plate[], ink: Inks = c) => plates.map((p) => `<path fill="${ink[p.ink]}" d="${p.d}"/>`).join("");
const at = (x: number, y: number, body: string) => `<g transform="translate(${x} ${y})">${body}</g>`;
const save = (name: string, box: string, body: string) => writeFileSync(join(out, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>\n`);

/** The map without words: `wet` is the garden after the can has been round. */
function map(wet: boolean) {
  const beds = august.beds.map((b) => {
    const dry = b.dry && !wet, ink = dry ? thirsty(c) : c, share = b.ripe / b.most;
    const s = dry ? 0.93 : 0.98, planted = `<g transform="translate(${b.w / 2} ${b.h / 2}) scale(${s}) translate(${-b.w / 2} ${-b.h / 2})">${print(bed(b.crop!, b.w, b.h, share), ink)}</g>`;
    const glass = b.glass ? `<path fill="${c.glass}" opacity=".2" d="M0 0H${b.w}V${b.h}H0Z"/><path fill="${c.glass}" d="${Array.from({ length: 6 }, (_, i) => `M${(i * (b.w - 3)) / 5} 0h3v${b.h}h-3Z`).join("")}M0 0H${b.w}v3H0ZM0 ${b.h - 3}H${b.w}v3H0ZM0 ${b.h / 2 - 2}H${b.w}v4H0Z"/>` : "";
    return at(b.x, b.y, `<rect y="5" width="${b.w}" height="${b.h}" rx="11" fill="${c.shade}"/><rect width="${b.w}" height="${b.h}" rx="11" fill="${dry ? c.dust : c.wet}"/>${planted}${glass}`);
  }).join("");
  const boards = Array.from({ length: 6 }, (_, i) => `M${i * 23} 0h10v${SHED.h}h-10Z`).join("");
  const shed = at(SHED.x, SHED.y, `<rect y="5" width="${SHED.w}" height="${SHED.h}" rx="5" fill="${c.shade}"/><rect width="${SHED.w}" height="${SHED.h}" rx="5" fill="${c.plum}"/><path fill="${c.plumLight}" d="${boards}"/><path fill="${c.white}" d="M0 ${SHED.h / 2 - 4}h${SHED.w}v8H0Z${circle(SHED.w - 26, 24, 11)}"/><path fill="${c.dark}" d="${circle(SHED.w - 26, 24, 6)}"/>`);
  let checks = "", corners = "";
  for (let i = 0; i < TABLE.w; i += 26) checks += `M${i} 0h13v${TABLE.h}h-13Z`;
  for (let j = 0; j < TABLE.h; j += 26) { checks += `M0 ${j}h${TABLE.w}v13H0Z`; for (let i = 0; i < TABLE.w; i += 26) corners += `M${i} ${j}h13v13h-13Z`; }
  const plates = august.table.map((t, i) => at(42 + i * 65, 40, `<path fill="${c.white}" d="${circle(0, 0, 27)}"/>${print(produce(t.kind, 20, i + 1))}`)).join("");
  const table = at(TABLE.x, TABLE.y, `<rect y="5" width="${TABLE.w}" height="${TABLE.h}" rx="5" fill="${c.shade}"/><rect width="${TABLE.w}" height="${TABLE.h}" fill="${c.white}"/><path fill="${c.sun}" opacity=".42" d="${checks}"/><path fill="${c.sun}" d="${corners}"/>${plates}`);
  const roll = rng(9);
  const stones = Array.from({ length: 6 }, (_, i) => round(256 + i * 24 + (roll() - 0.5) * 4, 484 + Math.sin(i) * 7 + i * 5, (a) => 9.5 + 1.4 * Math.cos(3 * a + i), 14)).join("");
  return `<path fill="${c.white}" opacity=".75" d="${stones}"/>${shed}${beds}${table}`;
}
save("map-dry", `0 0 ${MAP.width} ${MAP.height}`, map(false));
save("map-wet", `0 0 ${MAP.width} ${MAP.height}`, map(true));

for (const kind of ["tomato", "courgette", "carrot", "beetroot", "cabbage", "bean", "dahlia", "lettuce", "apple", "jar"] as Produce[]) save(kind, "-50 -50 100 100", print(produce(kind, 46, 2)));
save("dahlia-pink", "-50 -50 100 100", print(produce("dahlia", 46, 3)));
save("dahlia-sun", "-50 -50 100 100", print(produce("dahlia", 46, 1)));
for (const h of households) {
  const own = h.flower === "dahlia";
  save(h.id, "-50 -50 100 100", `<path fill="${own ? c.leafDark : c.leafLight}" d="${circle(0, 0, 50)}"/><g transform="scale(.92)">${print(own ? produce("dahlia", 46, h.seed) : plant(h.flower, h.flower === "cabbage" ? 44 : 40, h.seed))}</g>`);
}
