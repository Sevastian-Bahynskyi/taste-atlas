import { mountTime } from "./time.js";
import { night } from "./state.js";
import { heatColour } from "./chart.js";
import { plural } from "./words.js";
import "./top.js";

const FIRST = 24, NEXT = 12, NIGHTS = 26, MOST = 8;
const $ = (s) => document.querySelector(s), tower = $("[data-tower]"), sum = mountTime($("[data-sum]"));
let ovens = night.value.ovens;                               // starts from the plan, but counting prices never changes the plan
const euro = (n, cents = 0) => n.toLocaleString("en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: cents, maximumFractionDigits: cents });

// One deck as you stand before it: a steel door with a long window, tonight's bread behind it, a handle, a dial and what the deck costs.
const ON = ["country", "baguette", "croissant", "bun", "rye"], HEAT = [235, 245, 190, 210, 220];
const front = (i) => `<div class="glass" style="--heat:${heatColour(HEAT[i % 5])};background-image:url(img/breads/${ON[i % 5]}-0.webp)"></div><div class="panel-side"><i style="--turn:${(HEAT[i % 5] - 180) * 3 - 110}deg"></i><b>€${i ? NEXT : FIRST}</b></div>`;
function show() {
  const yearly = $("[name=pay]:checked").value === "year", month = FIRST + (ovens - 1) * NEXT, price = yearly ? month * 10 : month;
  $("[data-n]").textContent = ovens;
  sum.set(euro(price).replace(",", ""));
  const rest = ovens - 1, split = ovens === 1 ? "" : ` €${FIRST} for the first and €${NEXT} for ${rest === 1 ? "the other" : `each of the other ${rest}`}.`;
  $("[data-line]").textContent = yearly ? `a year for ${plural(ovens, "oven")}. Twelve months for the price of ten, so you save ${euro(month * 2)}. VAT comes on top.` : `a month for ${plural(ovens, "oven")}.${split} VAT comes on top.`;
  $("[data-per]").textContent = `That is ${euro(price / (yearly ? 12 * NIGHTS : NIGHTS), 2)} a night if you bake ${NIGHTS} nights a month.`;
  document.querySelectorAll("[data-ovens]").forEach((b) => { b.disabled = b.dataset.ovens < 0 ? ovens <= 1 : ovens >= MOST; });
  $("[data-more]").hidden = ovens <= 4;
  const decks = [...tower.querySelectorAll(".deckfront")];
  if (!decks.length) tower.innerHTML = '<div class="hood"></div><div class="feet"></div>';
  for (let i = decks.length; i < ovens; i++) {                 // a new deck slides in under the hood, on top of the others
    const el = Object.assign(document.createElement("div"), { className: "deckfront new", innerHTML: front(i) });
    tower.firstElementChild.after(el); el.getBoundingClientRect(); el.classList.remove("new");
  }
  decks.slice(0, Math.max(0, decks.length - ovens)).forEach((el) => el.remove());
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ovens]"); if (!b) return; ovens = Math.min(MOST, Math.max(1, ovens + +b.dataset.ovens)); show(); });
document.querySelectorAll("[name=pay]").forEach((r) => { r.onchange = show; });
show();
