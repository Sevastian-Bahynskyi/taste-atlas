// Places to look: every live reference of the atlas on one screen, in four columns by what the place is good at. Point at a
// name and the line at the foot says why it is here.
import "./refs.css";
import thinks from "../data/thinks.json";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const firstSentence = (s) => (String(s).match(/^.+?[.!?](?=\s|$)/) || [s])[0];
const GROUPS = [["First screens", ["hero"]], ["Scroll and pointer", ["scroll-and-pointer-effects"]], ["Cards and backgrounds", ["cards-galleries", "backgrounds"]], ["Everything else", null]];

export default {
  id: "refs",
  mount(el, atlas) {
    const short = Object.fromEntries(thinks.refs.map((r) => [r.url, r])); // the short lines, where they exist
    const refs = atlas.refs.map((r) => {
      const t = short[r.url], by = (t?.by ?? r.by ?? "").split(/,\s*for\s/)[0].replace(/\s*\([^)]*\)/g, "").trim();
      const g = GROUPS.findIndex(([, ids]) => !ids || ids.includes(r.elements[0]));
      return { name: r.title.split(/:\s*/)[0].replace(/\s*\([^)]*\)$/, ""), url: r.url, g, by: /^unknown$/i.test(by) ? "" : by, why: t?.why ?? firstSentence(r.why) };
    });
    el.innerHTML = `
      <div class="wrapx"><header class="refs-head"><h2>${refs.length} places it looks</h2><p>Live sites and apps, picked by hand. The agent studies how they move and rebuilds the idea from free parts. It never copies their code, pictures or fonts.</p></header>
        <div class="refs-cols">${GROUPS.map(([title], g) => `<section><h3>${title}</h3><ul>${refs.map((r, i) => (r.g === g ? `<li><a href="${esc(r.url)}" target="_blank" rel="noopener" data-i="${i}">${esc(r.name)}</a></li>` : "")).join("")}</ul></section>`).join("")}</div>
        <p class="refs-line" aria-live="polite"></p></div>`;
    const links = [...el.querySelectorAll("a[data-i]")], line = el.querySelector(".refs-line");
    function say(i) {
      const r = refs[i]; line.innerHTML = `<b>${esc(r.name)}</b> ${esc(r.why)}${r.by ? ` <span>By ${esc(r.by)}.</span>` : ""}`;
      links.forEach((a) => a.classList.toggle("is-on", +a.dataset.i === i));
    }
    links.forEach((a) => { const i = +a.dataset.i; a.addEventListener("pointerenter", () => say(i)); a.addEventListener("focus", () => say(i)); });
    say(+links[0].dataset.i);
  },
};
