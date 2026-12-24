// Pieces shared by the pages, as markup: the wall sheet, the ovens, the loaves that waited.
import { BY_ID, DOUGHS, clock, gap, span } from "./plan.js";
import { breadSvg } from "./breads.js";
import { heatColour } from "./chart.js";
import { jobs } from "./words.js";

export function sheet(plan, open, title = "") {
  if (!plan) return "<p>Nothing to bake.</p>";
  const list = jobs(plan, open), first = 14;
  return `<header><p>Doors ${clock(open, 0)}</p><p>${title}</p></header><table><caption class="sr-only">Tonight in order</caption><thead class="sr-only"><tr><th>Time</th><th>Job</th><th>Who</th></tr></thead><tbody>${list.map((j, i) => `<tr class="is-${j.kind}${i >= first ? " rest" : ""}"><th scope="row">${j.time}</th><td class="what"><b>${j.job}</b> ${j.what} <span class="note">${j.note}</span></td><td class="who">Person ${j.person}</td></tr>`).join("")}</tbody></table>${list.length > first ? `<button class="btn whole" data-whole><span>Show the whole night, ${list.length - first} more jobs</span></button>` : ""}`;
}
globalThis.document?.addEventListener("click", (e) => { const b = e.target.closest("[data-whole]"); if (b) { b.closest(".sheet").classList.add("is-whole"); b.closest(".sheet").querySelector(".rest th").parentElement.scrollIntoView({ block: "nearest" }); } });

export function decks(plan, open) {
  if (!plan) return "";
  const from = Math.min(...plan.ovens.flat().map((b) => b.from)), all = -from;
  return plan.ovens.map((bakes, i) => `<section class="deck"><h3><span>Oven ${i + 1}</span></h3><ol role="list">${bakes.map((b, k) => {
    const d = BY_ID[b.load.dough], prev = bakes[k - 1], left = ((b.from - from) / all) * 100, wide = ((b.to - b.from) / all) * 100, wait = prev ? b.from - prev.to : 0, swing = prev && Math.abs(prev.heat - b.heat) > 0 && wait >= gap(prev.heat, b.heat);
    const turn = prev ? `<li class="turn" style="left:${((prev.to - from) / all) * 100}%;width:${(wait / all) * 100}%"><span>${wait}<span class="long"> min${swing ? ` to ${b.heat > prev.heat ? "heat up" : "cool down"}` : ""}</span></span></li>` : "";
    return `${turn}<li style="left:${left}%;width:${wide}%;height:${56 + ((b.heat - 190) / 55) * 44}%;background:${heatColour(b.heat)}"><time>${clock(open, b.from)}</time><span>${b.load.pieces} ${d.short ?? d.many}</span><b>${b.heat}°</b></li>`;
  }).join("")}</ol></section>`).join("");
}

/** Every bread after the oven kept it waiting. What each can take is the window of its last proof. */
export function loaves(late) {
  return DOUGHS.map((d) => { const p = d.steps.at(-1), left = p.max - p.min - late, fall = Math.min(1, Math.max(0, -left / 45)); return `<li>${breadSvg(d.id, fall)}<h3>${d.name}</h3><p>${left > 0 ? `${span(left)} left` : left === 0 ? "Load it now" : `${span(-left)} too late. ${fall < 0.36 ? "It will not spring." : fall < 0.75 ? "Low and pale." : "It has fallen."}`}</p></li>`; }).join("");
}
