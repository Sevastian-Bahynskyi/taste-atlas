// Works with. W01: the network the atlas hands off to (works-net.js): you, the agent, your project skill,
// platform conventions, the atlas with its 37-reference dial, and five skills, each with its own colour. Pick a
// job and watch it route. W02: the references as a typographic index with element filters and live links.
import "./works.css";
import { gsap, Flip, reduced } from "../lib/motion.js";
import { shortTitle } from "../lib/chrome.js";
import thinks from "../data/thinks.json";
import { COL, NODES, JOBS, PRECEDENCE } from "./works-data.js";
import { markupNet, mountNet } from "./works-net.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// Page copy speaks to the reader: no third person for whoever marked the atlas.
const clean = (s) => String(s).replace(/\b(t)he owner's\s+/gi, (m, t) => (t === "T" ? "The " : "the ")).replace(/\bthe owner\b/gi, "you").replace(/\bowner\b/gi, "you");
const firstSentence = (s) => (String(s).match(/^.+?[.!?](?=\s|$)/) || [s])[0];

export default {
  id: "works",
  mount(el, atlas) {
    // All 37 references: the short lines from thinks where they exist, else the atlas's own first sentence.
    const short = Object.fromEntries(thinks.refs.map((r) => [r.url, r]));
    const refs = atlas.refs.map((r) => {
      const t = short[r.url];
      return {
        id: r.id, title: r.title, url: r.url, elements: r.elements,
        by: clean((t?.by ?? r.by).split(/,\s*for\s/)[0]),
        short: clean(t?.why ?? firstSentence(r.why)),
        technique: clean(t?.technique ?? firstSentence(r.technique).replace(/\.$/, "")),
        builtWithClaude: !!t?.builtWithClaude || /claude/i.test(r.title),
      };
    });
    const elTitle = Object.fromEntries(atlas.elements.map((e) => [e.id, shortTitle(e)]));
    const counts = {};
    refs.forEach((r) => r.elements.forEach((e) => { counts[e] = (counts[e] || 0) + 1; }));
    const filters = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    const usedBy = (job) => [...new Set(job.hops.flatMap(([a, b]) => [a, b]))].filter((id) => !["you", "agent", "atlas", "refs"].includes(id));
    const nodeName = Object.fromEntries(NODES.map((n) => [n.id, n.short]));

    el.innerHTML = `
      <div class="works-head wrapx">
        <h2 class="works-title kick">It does not<br>work alone.</h2>
        <p class="works-lede">The atlas widens the options. Other skills check the build. Give it a job and watch the route.</p>
      </div>

      <div class="works-net wrapx">
        <div class="works-map">${markupNet()}</div>
        <aside class="works-side">
          <p class="label works-side-k">Give it a job</p>
          <ol class="works-jobs">
            ${JOBS.map((j, i) => `<li><button type="button" class="works-job" aria-pressed="false" data-cursor="Run">
              <span class="wj-i">${String(i + 1).padStart(2, "0")}</span><span class="wj-n">${esc(j.name)}</span>
              <span class="wj-route" aria-label="Calls ${usedBy(j).map((id) => nodeName[id]).join(", ")}">${usedBy(j).map((id) => `<i style="--c:${COL[id]}"></i>`).join("")}</span>
              <i class="wj-p" aria-hidden="true"></i></button></li>`).join("")}
          </ol>
          <div class="works-run">
            <p class="works-run-h"><span class="label">The run</span><span class="works-hop">00 / 00</span><button type="button" class="works-replay" data-cursor="Replay">Replay ↺</button></p>
            <ol class="works-log"></ol>
          </div>
        </aside>
      </div>

      <div class="works-under wrapx">
        <div class="works-prec">
          <p class="label">When they disagree</p>
          <ol>${PRECEDENCE.map(([id, t], i) => `<li data-id="${id}" style="--c:${COL[id]}"${i === 0 ? ' class="is-win"' : ""}><b>${i + 1}</b><span>${esc(t)}</span></li>`).join("")}</ol>
        </div>
        <p class="works-prec-n">A native pattern is never slop. The lime line always wins. Drag any node; the lines hold. Hover or tap the dial around the atlas to read the references.</p>
      </div>

      <div class="works-refs wrapx">
        <div class="works-refs-head">
          <h3 class="works-refs-title kick"><span class="works-refs-n">${refs.length}</span> places<br>to look.</h3>
          <div class="works-refs-side">
            <p>Hand-picked, live, each filed by quality, context and technique.</p>
            <p class="label">Open it live. Name the trigger, timing, states. Rebuild from free parts.</p>
            <p class="label">Never paste their code, prompts, images, fonts or logos.</p>
          </div>
        </div>
        <div class="works-filters" role="group" aria-label="Filter by element">
          <button type="button" class="works-f" aria-pressed="true" data-f="">All <sup>${refs.length}</sup></button>
          ${filters.map((f) => `<button type="button" class="works-f" aria-pressed="false" data-f="${f}">${esc(elTitle[f] ?? f)} <sup>${counts[f]}</sup></button>`).join("")}
        </div>
        <ol class="works-list">
          ${refs.map((r, i) => {
            const [main, sub] = r.title.split(/:\s*/);
            return `<li class="works-ref" data-els="${r.elements.join(" ")}">
              <a href="${esc(r.url)}" target="_blank" rel="noopener" data-cursor="Open" class="works-ref-a">
                <span class="works-ref-i">${String(i + 1).padStart(2, "0")}</span>
                <span class="works-ref-t"><b>${esc(main)}</b>${sub ? `<em>${esc(sub)}</em>` : ""}</span>
                <span class="works-ref-by">${esc(r.by)}${r.builtWithClaude ? ' <span class="works-claude">built with Claude</span>' : ""}</span>
                <span class="works-ref-els">${r.elements.map((e) => esc(elTitle[e] ?? e)).join(" · ")}</span>
                <span class="works-ref-more"><span><span class="works-ref-why">${esc(r.short)}</span><span class="works-ref-tech">${esc(r.technique)}</span></span></span>
                <i class="works-ref-arrow" aria-hidden="true">↗</i>
              </a></li>`;
          }).join("")}
        </ol>
      </div>`;

    mountNet(el, refs);
    mountRefs(el);
  },
};

/* ------------------------------------------------------------ W02 references */
function mountRefs(el) {
  const fs = [...el.querySelectorAll(".works-f")];
  const rows = [...el.querySelectorAll(".works-ref")];
  const list = el.querySelector(".works-list");
  const n = el.querySelector(".works-refs-n");
  let cur = "";
  fs.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.f;
    if (f === cur) return;
    cur = f;
    fs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const state = Flip.getState(rows, { props: "opacity" });
    let count = 0;
    rows.forEach((r) => { const on = !f || r.dataset.els.split(" ").includes(f); r.hidden = !on; if (on) count++; });
    n.textContent = count;
    if (reduced) return;
    Flip.from(state, {
      duration: 0.5, ease: "out", absolute: false, nested: false, scale: false,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.45, ease: "out", stagger: 0.025 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.15 }),
    });
    list.classList.remove("is-shuffle"); void list.offsetWidth; list.classList.add("is-shuffle");
  }));
}
