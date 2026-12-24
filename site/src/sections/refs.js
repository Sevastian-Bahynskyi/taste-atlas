// Places to look: every live reference in the atlas, set as one block of type on bone. It is the page's rest between two
// dark, busy chapters, and it is an index, not a list of cards: point at a name and the others step back while one line
// at the foot says why it is here. Names are set in different widths so the block fills its measure like a poster.
import "./refs.css";
import { gsap, reduced, opening } from "../lib/motion.js";
import { shortTitle } from "../lib/chrome.js";
import thinks from "../data/thinks.json";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const firstSentence = (s) => (String(s).match(/^.+?[.!?](?=\s|$)/) || [s])[0];

export default {
  id: "refs",
  mount(el, atlas) {
    const short = Object.fromEntries(thinks.refs.map((r) => [r.url, r])); // the short lines, where they exist
    const refs = atlas.refs.map((r) => {
      const t = short[r.url];
      return { name: r.title.split(/:\s*/)[0].replace(/\s*\([^)]*\)$/, ""), url: r.url, elements: r.elements, by: (t?.by ?? r.by).split(/,\s*for\s/)[0].replace(/\s*\([^)]*\)/g, ""), why: t?.why ?? firstSentence(r.why), how: (t?.technique ?? firstSentence(r.technique)).replace(/\.$/, "") };
    });
    const name = Object.fromEntries(atlas.elements.map((e) => [e.id, shortTitle(e)])), counts = {};
    for (const r of refs) for (const e of r.elements) counts[e] = (counts[e] ?? 0) + 1;
    const filters = Object.keys(counts).filter((e) => name[e] && counts[e] > 1).sort((a, b) => counts[b] - counts[a]);

    el.innerHTML = `
      <header class="open wrapx">
        <h2 class="open-h"><span class="open-l"><span>${refs.length} places</span></span><span class="open-l open-r"><span>to <em>look.</em></span></span></h2>
        <div class="open-foot"><p class="open-lede">Live sites and apps, picked by hand. The agent opens them, names the trigger, the timing and the states, and rebuilds the mechanism from free parts. It never copies their code, pictures or fonts.</p></div>
      </header>
      <div class="refs-filters wrapx" role="group" aria-label="Show the places that are good at">
        <button type="button" aria-pressed="true" data-f="">Everything</button>${filters.map((f) => `<button type="button" aria-pressed="false" data-f="${f}">${esc(name[f])}</button>`).join("")}
      </div>
      <p class="refs-wall wrapx">${refs.map((r, i) => `<a href="${esc(r.url)}" target="_blank" rel="noopener" data-i="${i}" style="--w:${[104, 72, 128, 88, 60, 116, 80][i % 7]}">${esc(r.name)}</a>`).join(" ")}</p>
      <div class="refs-line wrapx" aria-live="polite"><div class="refs-line-in"><p class="refs-why"></p><p class="refs-how"></p><a class="refs-go" target="_blank" rel="noopener"></a></div></div>`;
    opening(el.querySelector(".open"));

    const links = [...el.querySelectorAll(".refs-wall a")], fs = [...el.querySelectorAll(".refs-filters button")], wall = el.querySelector(".refs-wall");
    const why = el.querySelector(".refs-why"), how = el.querySelector(".refs-how"), go = el.querySelector(".refs-go");
    let cur = -1;
    function say(i) {
      if (i === cur) return; cur = i;
      const r = refs[i];
      why.textContent = r.why; how.textContent = `${r.how}. By ${r.by}.`; go.textContent = `Open ${r.name}`; go.href = r.url;
      links.forEach((a, k) => a.classList.toggle("is-on", k === i));
      if (!reduced) gsap.fromTo([why, how], { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "out", stagger: 0.04, overwrite: true });
    }
    links.forEach((a, i) => {
      a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { wall.classList.add("is-pointing"); say(i); } });
      a.addEventListener("focus", () => say(i));
      a.addEventListener("click", (e) => { if (matchMedia("(hover: none)").matches && cur !== i) e.preventDefault(); wall.classList.add("is-pointing"); say(i); }); // a finger reads first, then opens
    });
    wall.addEventListener("pointerleave", () => wall.classList.remove("is-pointing"));
    fs.forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset.f;
      fs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      links.forEach((a, i) => { const off = !!f && !refs[i].elements.includes(f); a.classList.toggle("is-off", off); a.tabIndex = off ? -1 : 0; });
      wall.classList.remove("is-pointing"); say(Math.max(0, refs.findIndex((r) => !f || r.elements.includes(f))));
    }));
    say(0);
  },
};
