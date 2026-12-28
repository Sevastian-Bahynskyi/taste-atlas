// The table by the gate: the same things as in the app, the same number, the same last day.
import { act, amount, listen, me, onTable, undo, who } from "./garden.js";

const place = document.querySelector(".gifts"), plates = [...place.querySelectorAll(".plate")], more = place.querySelector(".more"), said = place.querySelector(".said"), back = place.querySelector(".undo");
const looks = { apple: 4, jar: 2, lettuce: 2, tomato: 2, dahlia: 4 };
const till = (t) => (t.until === "tonight" ? "till tonight" : `till ${t.until}`);
/** Where things lie on a plate, in hundredths of it: a ring, and one in the middle when there are many. */
function spots(n) {
  if (n === 1) return [[0, 0]]; if (n === 2) return [[-19, 4], [19, -3]]; if (n === 3) return [[-20, 9], [19, 12], [1, -17]];
  const ring = n > 5 ? Math.min(n - 3, 8) : n, out = Array.from({ length: ring }, (_, i) => [Math.cos((i / ring) * 6.283 + 0.4) * 29, Math.sin((i / ring) * 6.283 + 0.4) * 24]);
  return out.concat([[-9, 3], [10, 5], [1, -10], [2, 12], [-4, -2]].slice(0, n - ring));
}
export function start() {
  let shown = [];
  plates.forEach((li, i) => li.querySelector("button").addEventListener("click", () => {
    const t = shown[i]; if (!t) return; const done = act({ type: "take", thing: t.id, count: 1 });
    if (!done) { said.textContent = "Somebody was faster."; return; }
    said.textContent = `One ${t.unit[0]} is yours. ${t.count > 1 ? `${t.count - 1} left for the others.` : "The plate is empty."}${t.note ? ` ${t.note}` : ""}`; navigator.vibrate?.(8);
    back.hidden = false; back.onclick = () => { undo(done.id); back.hidden = true; said.textContent = "Back on the plate."; };
  }));
  listen((g) => {
    // Everything keeps its plate: the three that were there first, then what you brought.
    const first = ["t1", "t2", "t3"].map((id) => g.table.find((t) => t.id === id)), new_ = onTable(g).filter((t) => !first.includes(t));
    shown = [...first, ...new_.slice(-2)];
    plates.forEach((li, i) => {
      const t = shown[i], food = li.querySelector(".food"), b = li.querySelector("button"); li.classList.toggle("none", !t); if (!t) return;
      const n = Math.min(t.count, 11), many = looks[t.kind] ?? 1, size = n === 1 ? 74 : n <= 3 ? 56 : n <= 5 ? 46 : 38;
      if (food.dataset.is !== `${t.id}${t.kind}`) { food.dataset.is = `${t.id}${t.kind}`; food.innerHTML = spots(n).map(([x, y], k) => `<img src="pictures/${t.kind}-${k % many}.webp" alt="" width="300" height="300" loading="lazy" style="--px:${x.toFixed(1)};--py:${y.toFixed(1)};--ps:${size};--pr:${((k * 37) % 24) - 12}deg">`).join(""); }
      [...food.children].forEach((img, k) => img.classList.toggle("gone", k >= n));
      li.querySelector("strong").textContent = t.name; li.querySelector("small").textContent = t.count ? `${amount(t.count, t.unit)}, ${till(t)}` : "All gone";
      li.querySelector("em").textContent = t.from === me ? "from you" : `from ${who(t.from).name}`; b.disabled = !t.count; b.setAttribute("aria-label", `Take one ${t.unit[0]}. ${t.name}, ${amount(t.count, t.unit)}, from ${t.from === me ? "you" : who(t.from).name}, ${till(t)}`);
    });
    const rest = new_.slice(0, -2); more.textContent = rest.length ? `Under the table: ${rest.map((t) => amount(t.count, t.unit)).join(", ")}.` : "";
  });
}
