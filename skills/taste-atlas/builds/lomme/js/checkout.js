// checkout.js: one page, five fields, no card. The order goes nowhere: `send` waits half a second and shows the receipt.
import form from "../../../kit/js/form.js";
import { euro } from "./parts.js";
import { cart, SHIP, shipping, arrives, render } from "./cart.js";
const $ = (s) => document.querySelector(s), country = $("#country"), main = $("#counter");
try { country.value = localStorage.getItem("lomme-to") ?? "DK"; } catch {}
document.documentElement.dataset.colour = cart.lines.find((l) => l.colour)?.colour ?? "tomato";
const total = () => cart.sum + shipping(country.value);
function summary() {
  if (!cart.count) { main.innerHTML = `<h1>Checkout</h1><div class="done"><p class="arrives">Your basket is empty.</p><p>A lantern is €129. Spare parts start at €4.</p><a class="btn" data-size="l" href="index.html"><span>Back to the lantern</span></a></div>`; return; }
  render($("#lines"), { editable: false }); const [a, b] = arrives(country.value), s = SHIP[country.value];
  $("#totals").innerHTML = `<dt>Goods</dt><dd>${euro(cart.sum)}</dd><dt>Delivery</dt><dd>${euro(shipping(country.value))}</dd><dt class="big">Total</dt><dd class="big">${euro(total())}</dd>`;
  $("#when").textContent = `With you between ${a} and ${b}. Tax included. ${s.note ?? ""}`; $("#pay").textContent = `Place demo order, ${euro(total())}`;
}
summary();
country.addEventListener("change", () => { try { localStorage.setItem("lomme-to", country.value); } catch {} summary(); });
if (cart.count) form($("#order"), { // an empty basket has no form
  async send(data) {
    await new Promise((r) => setTimeout(r, 500));
    const [a, b] = arrives(country.value), lines = $("#lines").outerHTML.replace('id="lines"', ""), sum = euro(total()), no = String(Date.now()).slice(-5);
    const box = document.createElement("div"); box.className = "done"; box.innerHTML = `<p class="arrives"></p><p class="who"></p>${lines}<dl class="totals"><dt class="big">Total, not charged</dt><dd class="big">${sum}</dd></dl><p>A real shop would now mail you the receipt and the repair card. This one is a demo, so that was all.</p><a class="btn" data-size="l" href="index.html"><span>Back to the lantern</span></a>`;
    box.querySelector(".arrives").textContent = `Thank you, ${String(data.get("name")).trim().split(" ")[0]}. It would be with you between ${a} and ${b}.`; box.querySelector(".who").textContent = `Demo order ${no}, to ${data.get("street")}, ${data.get("zip")} ${data.get("city")}.`;
    const h = Object.assign(document.createElement("h1"), { textContent: "Order placed", tabIndex: -1 }); main.replaceChildren(h, box); h.focus(); scrollTo(0, 0); cart.clear();
  },
});
