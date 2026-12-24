import { mountTime } from "./time.js";
import { night } from "./state.js";
import { heatColour } from "./chart.js";
import { inWords } from "./words.js";
import { bread } from "./breads.js";

const WORDS = ["", "one", "two", "three", "four", "five", "six", "seven"], FIRST = 24, NEXT = 12, NIGHTS = 26, MOST = 8;
const $ = (s) => document.querySelector(s), tower = $("[data-tower]"), sum = mountTime($("[data-sum]"));
let ovens = night.value.ovens;
const euro = (n, cents = 0) => n.toLocaleString("en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: cents, maximumFractionDigits: cents });

// what is seen through the glass of one deck: tonight's bread on the stone, the light behind it
const ON = ["country", "baguette", "croissant", "bun", "rye"], HEAT = [235, 245, 190, 210, 220];
function glass(i) {
  const k = i % 5; let out = `<rect x="-400" y="-300" width="1300" height="400" fill="${heatColour(HEAT[k])}"/><rect x="-400" y="86" width="1300" height="14" fill="#7c330d"/>`;
  for (let j = -4; j < 8; j++) out += `<g transform="translate(${j * 120} 10)">${bread(ON[k])}</g>`;
  return `<svg viewBox="0 0 480 100" preserveAspectRatio="xMidYMax meet">${out}</svg>`;
}
function show() {
  const yearly = $("[name=pay]:checked").value === "year", month = FIRST + (ovens - 1) * NEXT, price = yearly ? month * 10 : month;
  $("[data-n]").textContent = ovens;
  sum.set(euro(price).replace(",", ""));
  const rest = ovens - 1, split = ovens === 1 ? "" : ` €${FIRST} for the first and €${NEXT} for ${rest === 1 ? "the other" : `each of the other ${WORDS[rest]}`}.`;
  $("[data-line]").textContent = yearly ? `a year for ${inWords(ovens, "oven")}. Twelve months for the price of ten, so you save ${euro(month * 2)}. VAT comes on top.` : `a month for ${inWords(ovens, "oven")}.${split} VAT comes on top.`;
  $("[data-per]").textContent = `That is ${euro(price / (yearly ? 12 * NIGHTS : NIGHTS), 2)} a night if you bake ${NIGHTS} nights a month.`;
  document.querySelectorAll("[data-ovens]").forEach((b) => { b.disabled = b.dataset.ovens < 0 ? ovens <= 1 : ovens >= MOST; });
  tower.toggleAttribute("data-many", ovens > 4);
  const decks = [...tower.querySelectorAll(".deckfront")];
  if (!tower.querySelector(".feet")) tower.insertAdjacentHTML("beforeend", '<div class="feet"></div>');
  for (let i = decks.length; i < ovens; i++) {                 // a new deck is set on top of the others
    const el = Object.assign(document.createElement("div"), { className: "deckfront new", innerHTML: `<div class="glass">${glass(i)}</div><b>€${i ? NEXT : FIRST}</b>` });
    tower.prepend(el); if (decks.length || i) { el.getBoundingClientRect(); } el.classList.remove("new");
  }
  decks.slice(0, Math.max(0, decks.length - ovens)).forEach((el) => el.remove());
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-ovens]"); if (!b) return; ovens = Math.min(MOST, Math.max(1, ovens + +b.dataset.ovens)); if (ovens <= 4) night.set({ ovens }); show(); });
document.querySelectorAll("[name=pay]").forEach((r) => { r.onchange = show; });
show();
