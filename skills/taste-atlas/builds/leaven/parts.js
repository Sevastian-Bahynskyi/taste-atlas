// Pieces shared by the pages, as markup: the wall sheet, the ovens, the breads that waited.
import { BY_ID, DOUGHS, clock, gap, span } from "./plan.js";
import { breadBig, fallen } from "./breads.js";
import { heatColour } from "./chart.js";
import { jobs } from "./words.js";

export function sheet(plan, open, title = "") {
  if (!plan) return "<p>Nothing to bake.</p>";
  const list = jobs(plan, open), first = 14;
  return `<header><p>Doors ${clock(open, 0)}</p><p>${title}</p></header><table style="--rows:${list.length}"><caption class="sr-only">Tonight in order</caption><thead class="sr-only"><tr><th>Done</th><th>Time</th><th>Job</th><th>Who</th></tr></thead><tbody>${list.map((j, i) => `<tr class="is-${j.kind}${i >= first ? " rest" : ""}"><td class="box"><i></i></td><th scope="row">${j.time}</th><td class="what"><b>${j.job}</b> ${j.what} <span class="note">${j.note}</span></td><td class="who">Person ${j.person}</td></tr>`).join("")}</tbody></table>${list.length > first ? `<button class="btn whole" data-whole><span>Show the whole night, ${list.length - first} more jobs</span></button>` : ""}`;
}
globalThis.document?.addEventListener("click", (e) => { const b = e.target.closest("[data-whole]"); if (b) { b.closest(".sheet").classList.add("is-whole"); b.closest(".sheet").querySelector(".rest th").parentElement.scrollIntoView({ block: "nearest" }); } });

/** Each oven as its own long mouth: what stands on the stone, for how long, and how hot. The right edge is the open door of the shop. */
export function decks(plan, open) {
  if (!plan) return "";
  const from = Math.min(...plan.ovens.flat().map((b) => b.from)), all = -from, at = (t) => ((t - from) / all) * 100;
  return plan.ovens.map((bakes, i) => `<section class="deck"><h3>Oven ${i + 1}</h3><ol role="list">${bakes.map((b, k) => {
    const d = BY_ID[b.load.dough], prev = bakes[k - 1], wait = prev ? b.from - prev.to : 0, change = prev && prev.heat !== b.heat && wait <= gap(prev.heat, b.heat) + 10 ? (b.heat > prev.heat ? "to heat up" : "to cool down") : "to the next";
    const turn = prev ? `<li class="turn" style="left:${at(prev.to)}%;width:${(wait / all) * 100}%"><span>${span(wait)} <span class="long">${change}</span></span></li>` : "";
    return `${turn}<li style="left:${at(b.from)}%;width:${((b.to - b.from) / all) * 100}%;--heat:${heatColour(b.heat)}"><time>${clock(open, b.from)}</time><span class="stone" style="background-image:url(img/breads/${d.id}-0-s.webp)"></span><span>${b.load.pieces} ${d.short ?? d.many}</span><b>${b.heat}°</b></li>`;
  }).join("")}<li class="door"><span>Doors ${clock(open, 0)}</span></li></ol></section>`).join("");
}

/** Every bread after the oven kept it waiting. What each can take is the window of its last proof. */
const state = (d, late) => { const p = d.steps.at(-1), left = p.max - p.min - late, stage = fallen(-left); return { stage, text: left > 0 ? `${span(left)} left` : left === 0 ? "Load it now" : `${span(-left)} too late. ${["", "It will not spring.", "Low and pale.", "It has fallen."][stage]}` }; };
export const loaves = (late) => DOUGHS.map((d) => { const { stage, text } = state(d, late); return `<li data-stage="${stage}"><span class="stages">${[0, 1, 2, 3].map((n) => breadBig(d.id, n, `loading="lazy"${n === stage ? " data-on" : ""}`)).join("")}</span><h3>${d.name}</h3><p>${text}</p></li>`; }).join("");
export function setLoaves(list, late) {
  DOUGHS.forEach((d, i) => { const li = list.children[i], { stage, text } = state(d, late); li.dataset.stage = stage; li.querySelector("p").textContent = text; li.querySelectorAll("img").forEach((img, n) => img.toggleAttribute("data-on", n === stage)); });
}
