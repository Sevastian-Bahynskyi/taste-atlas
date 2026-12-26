// checkout.js: one page, six fields, no card, and the lantern you chose on the table between the form and the bill.
// The order goes nowhere: `send` waits half a second, hangs up the receipt and turns the light on.
import form from "../../../kit/js/form.js";
import { motion, store } from "../../../kit/js/env.js";
import { euro, PARTS, COLOURS } from "./parts.js";
import { cart, SHIP, shipping, when, render } from "./cart.js";
const $ = (s) => document.querySelector(s), country = $("#country"), main = $("#counter");
country.value = SHIP[store.get("lomme-to")] ? store.get("lomme-to") : "DK";
const colour = (document.documentElement.dataset.colour = cart.lines.find((l) => l.colour)?.colour ?? "tomato"), total = () => cart.sum + shipping(country.value);
const scene = { lumens: 45, bare: 0, part: null, placed: false }; let show = () => {};

function summary() {
  if (!cart.count) { main.innerHTML = `<h1>Checkout</h1><p class="arrives">Your basket is empty.</p><p>A lantern is €129. Spare parts start at €4.</p><p><a class="btn" data-size="l" href="index.html"><span>Back to the lantern</span></a></p>`; return; }
  render($("#lines"), { editable: false }); const s = SHIP[country.value];
  $("#totals").innerHTML = `<dt>Goods</dt><dd>${euro(cart.sum)}</dd><dt>Delivery</dt><dd>${euro(shipping(country.value))}</dd><dt class="big">Total</dt><dd class="big">${euro(total())}</dd>`;
  $("#when").textContent = `With you ${when(country.value)}. Tax included. ${s.note ?? ""}`; $("#pay").textContent = `Place demo order, ${euro(total())}`;
}
summary();
country.addEventListener("change", () => { store.set("lomme-to", country.value); summary(); });
if (cart.count) form($("#order"), {
  async send(data) {
    await new Promise((r) => setTimeout(r, 500));
    const lines = $("#lines").outerHTML.replace('id="lines"', ""), sum = euro(total()), no = String(Date.now()).slice(-5), at = when(country.value), first = cart.lines.find((l) => l.id === "lantern") ? null : cart.lines[0].id;
    const box = document.createElement("div"); box.className = "slip-hang done"; box.innerHTML = `<div class="slip"><h1 tabindex="-1">Order placed</h1><p class="arrives"></p><p class="who"></p>${lines}<dl class="totals"><dt class="big">Total, not charged</dt><dd class="big">${sum}</dd></dl><p>A real shop would now mail you the receipt and the repair card. This one is a demo, so that was all.</p><a class="btn" data-size="l" href="index.html?colour=${colour}"><span>Back to the lantern</span></a></div>`;
    box.querySelector(".arrives").textContent = `Thank you, ${String(data.get("name")).trim().split(" ")[0]}. It would be with you ${at}.`; box.querySelector(".who").textContent = `Demo order ${no}, to ${data.get("street")}, ${data.get("zip")} ${data.get("city")}.`;
    main.replaceChildren(box); document.body.toggleAttribute("data-placed", true); scrollTo(0, 0); box.querySelector("h1").focus({ preventScroll: true }); cart.clear();
    Object.assign(scene, { placed: true, lumens: first ? 225 : 180, part: first, bare: first ? 1 : 0 }); show();
  },
});

// ---- the same room as on the shop page. Without WebGL the printed night picture stays. ----
async function open() {
  const el = $("#stage"); await document.fonts.load("900 80px Gabarito", "Lomme"); const { createSet, shot, LAMP, WALL_Z, TIMES } = await import("./set.js"), small = innerWidth < 760, set = createSet(el, { colour, small, maxDpr: small ? 1.5 : 1.75 }); if (!set.ok) return;
  const S = set.S, L = LAMP[0], now = { lumens: 0, bare: 0, in: 0 }; let raf = 0, prev = 0; Object.assign(S, { day: 0, word: 0, spin: 0.2, aside: [[104, 24], [-96, -56]] });
  function frame(t) {
    raf = 0; const dt = Math.min(0.05, (t - prev) / 1000 || 0.016), a = el.clientWidth / el.clientHeight, tall = a < 0.85; prev = t; let busy = false;
    const to = { lumens: scene.lumens, bare: scene.bare, in: scene.part && (motion.reduced || now.bare > 0.6) ? 1 : 0 }; for (const k in to) { const gap = to[k] - now[k]; if (motion.reduced || Math.abs(gap) < (k === "lumens" ? 0.4 : 0.002)) now[k] = to[k]; else { now[k] += gap * (1 - Math.exp(-dt * 3.2)); busy = true; } }
    if (scene.part) { // a spare was bought: its shadow is on the wall, and the camera stands back to show it
      const w = tall ? 640 : Math.max(1150, 780 * a), k = el.clientWidth / w, y = tall ? 0.34 : 0.72, x = tall ? L + 90 : L - 0.02 * w; S.shot = shot({ eye: [x, 260, 1900], z: WALL_Z, at: [x, ((y - 0.5) * el.clientHeight) / k], w });
      S.rail = PARTS.findIndex((p) => p.id === scene.part); S.shadowAt = tall ? (scene.part === "handle" ? [x + 80, (0.135 * el.clientHeight) / k] : [x + 40, (0.17 * el.clientHeight) / k]) : [L + 0.25 * w, 262]; S.times = tall ? Object.fromEntries(PARTS.map((p) => [p.id, Math.min(p.id === "handle" ? 1.7 : 2.6, TIMES[p.id])])) : Object.fromEntries(PARTS.map((p) => [p.id, Math.min(p.id === "handle" ? 2.5 : 3.5, TIMES[p.id])])); S.railIn = now.in; S.props = 1 - now.in;
    } else { const foot = tall ? 0.36 : 0.84, h = tall ? 700 : 300, w = h * a, f = tall ? 0.5 : scene.placed ? 0.7 : (0.04 + 0.96 - 420 / el.clientWidth + 540 / el.clientWidth) / 2; S.shot = shot({ eye: [L, 300, 1700], z: 150, at: [L - (f - 0.5) * w, (foot - 0.5) * h], w }); }
    S.lumens = Math.max(5, now.lumens); S.bare = now.bare; S.notch = ((S.lumens - 5) / 235 - 0.5) * 1.7; set.draw(); if (busy && !document.hidden) wake();
  }
  const wake = () => { raf ||= requestAnimationFrame(frame); }; show = wake; new ResizeObserver(wake).observe(el); document.addEventListener("visibilitychange", wake); wake(); window.lomme = { set, scene, COLOURS };
}
const gl = (() => { try { const g = document.createElement("canvas").getContext("webgl2"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch { return false; } })();
if (gl) requestAnimationFrame(() => setTimeout(() => open().catch((e) => console.warn("The room did not open, the picture stays.", e)), 60));
