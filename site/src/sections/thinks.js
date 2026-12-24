// How it thinks (Builder E), one tight section: the ask box (pick an element; three running options build
// themselves under their kind: adopt / adapt / invent, each naming what it grew from), the A08 problem picker
// (before / after of the same screen) and the T06 craft lab.
import "./thinks.css";
import { gsap, reduced, opening } from "../lib/motion.js";
import thinks from "../data/thinks.json";
import { make } from "./thinks-demos.js";
import { mountProblems, mountLab } from "./thinks-lab.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const WDTH = { adopt: 50, adapt: 100, invent: 150 };
const KINDS = [
  ["adopt", "A known way fits as it is. Reinventing a solved pattern is not creativity."],
  ["adapt", "Take the mechanism from a reference and move it onto your content."],
  ["invent", "Combine two references, or change one thing until it is new."],
];

/** "…text https://x.y/z more" → text with short live links (open in a new tab). */
export function linkify(s) {
  const parts = String(s).split(/(https?:\/\/[^\s),]+)/g);
  return parts.map((p, i) => {
    if (!/^https?:\/\//.test(p)) return esc(p);
    const u = p.replace(/[.;]$/, "");
    let label = u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    const reel = /instagram\.com\/reel\/([^/]+)/.exec(u);
    if (reel) label = (/reel\s*$/.test(parts[i - 1] ?? "") ? "" : "reel ") + reel[1];
    else if (label.length > 34) label = label.split("/")[0];
    return `<a href="${esc(u)}" target="_blank" rel="noopener" data-cursor="Open">${esc(label)}</a>`;
  }).join("");
}

const askKey = (a) => (a.element === "Loader" ? a.elementId + "@loader" : a.elementId);
const fileOf = (a) => `elements/${a.elementId}.md`;

export default {
  id: "thinks",
  mount(el, atlas) {
    el.innerHTML = `
      <header class="open wrapx">
        <h2 class="open-h"><span class="open-l"><span>It thinks</span></span><span class="open-l open-r"><span><em>first.</em></span></span></h2>
        <div class="open-foot"><p class="open-lede">Every ask comes back as three options of different kinds, running, each naming what it grew from. At least one is adapted or invented. You pick.</p></div>
      </header>

      <div class="thinks-ask wrapx" aria-label="The ask box">
        <div class="thinks-ask-top">
          <div class="thinks-chips" role="group" aria-label="Pick an element">
            ${thinks.ask.map((a, i) => `<button type="button" class="thinks-chip" data-i="${i}" aria-pressed="false" data-cursor="Ask">${esc(a.element)}</button>`).join("")}
          </div>
          <p class="thinks-prompt" aria-live="polite"><span class="thinks-prompt-q">Pick an element. The atlas shows its options.</span><span class="thinks-prompt-r"></span></p>
        </div>
        <div class="thinks-opts">
          ${KINDS.map(([k, def], i) => `
            <article class="thinks-opt is-empty" data-kind="${k}">
              <header class="thinks-opt-head">
                <h3 class="thinks-opt-kind" aria-label="${k}" data-cursor="${k === "adopt" ? "As is" : k === "adapt" ? "Moved" : "Fused"}">${[...k.toUpperCase()].map((ch) => `<span aria-hidden="true">${ch}</span>`).join("")}</h3>
              </header>
              <p class="thinks-opt-def">${def}</p>
              <div class="thinks-stage-wrap"><div class="thinks-stage"></div><i class="thinks-scan" aria-hidden="true"></i><i class="thinks-grid" aria-hidden="true"></i></div>
              <h4 class="thinks-opt-name">&nbsp;</h4>
              <p class="thinks-opt-what"></p>
              <p class="thinks-opt-from"><span class="label">Grew from:</span> <span class="thinks-opt-src"></span></p>
              <div class="thinks-acts"><button type="button" class="thinks-pick" aria-pressed="false">Pick this one</button><button type="button" class="thinks-rerun">Run it again</button></div>
            </article>`).join("")}
        </div>
      </div>

      <div class="thinks-problems wrapx"></div>
      <div class="thinks-lab wrapx"></div>`;

    opening(el.querySelector(".open"));
    mountAsk(el);
    mountProblems(el.querySelector(".thinks-problems"), thinks.problems);
    mountLab(el.querySelector(".thinks-lab"), thinks.craft);
  },
};

/* ------------------------------------------------------------ the kind words act out their kind on hover */
function actOut(spans, kind, done) {
  const L = spans.map((s) => ({ s, w: WDTH[kind], g: 800, y: 0 }));
  const paint = () => L.forEach((l) => { l.s.style.fontVariationSettings = `"wdth" ${l.w.toFixed(1)}, "wght" ${l.g.toFixed(0)}`; l.s.style.transform = l.y ? `translateY(${l.y.toFixed(2)}px)` : ""; });
  const tl = gsap.timeline({ onUpdate: paint, onComplete: () => { paint(); done(); } });
  if (kind === "adopt") {
    // kept as it is: the whole word moves as one block, nothing inside changes
    tl.to(L, { y: -8, duration: 0.14, ease: "out" }).to(L, { y: 0, duration: 0.5, ease: "snap" });
  } else if (kind === "adapt") {
    // the mechanism travels across the letters
    tl.to(L, { w: 150, duration: 0.22, ease: "out", stagger: 0.05 }).to(L, { w: 100, duration: 0.5, ease: "snap", stagger: 0.05 }, 0.18);
  } else {
    // two references fused: the letters split into two widths, then lock together
    tl.to(L, { w: (i) => (i % 2 ? 50 : 150), g: (i) => (i % 2 ? 300 : 900), duration: 0.24, ease: "out" })
      .to(L, { w: 150, g: 800, duration: 0.6, ease: "snap", stagger: { each: 0.03, from: "center" } }, "+=0.12");
  }
  return tl;
}

/* ------------------------------------------------------------ the ask box */
function mountAsk(el) {
  const chips = [...el.querySelectorAll(".thinks-chip")];
  const opts = [...el.querySelectorAll(".thinks-opt")];
  const q = el.querySelector(".thinks-prompt-q"), r = el.querySelector(".thinks-prompt-r");
  const box = el.querySelector(".thinks-opts");
  let cur = -1, demos = [], visible = false, touched = false, token = 0;

  const kindSpans = opts.map((o) => [...o.querySelectorAll(".thinks-opt-kind span")]);
  const setKind = (i, w, g = 800) => kindSpans[i].forEach((s) => { s.style.fontVariationSettings = `"wdth" ${w}, "wght" ${g}`; });
  opts.forEach((o, i) => setKind(i, WDTH[o.dataset.kind]));

  function stopAll() { demos.forEach((d) => d.stop()); }
  function startAll() { if (visible) demos.forEach((d) => d.start()); }

  function pick(i, { auto = false } = {}) {
    if (i === cur) return;
    if (!auto) touched = true;
    cur = i;
    choose(-1);
    const my = ++token;
    const ask = thinks.ask[i];
    chips.forEach((c, j) => c.setAttribute("aria-pressed", String(i === j)));
    const name = ask.element.toLowerCase();
    // the prompt types like an ask to an agent, then names the file it opens
    q.textContent = "";
    r.textContent = "";
    const line = `> options for ${/^(a|an) /.test(name) ? "" : /^[aeiou]/.test(name) ? "an " : "a "}${name}`;
    if (reduced) { q.textContent = line; r.textContent = `  reading ${fileOf(ask)}`; }
    else {
      gsap.to(q, { duration: Math.min(0.5, line.length * 0.018), scrambleText: { text: line, chars: "lowercase", speed: 1, revealDelay: 0 }, ease: "none", overwrite: true });
      gsap.delayedCall(0.35, () => { if (my === token) gsap.to(r, { duration: 0.4, scrambleText: { text: `  reading ${fileOf(ask)}`, chars: "./_-abcdefghij", speed: 1 }, overwrite: true }); });
    }

    // old options leave fast
    stopAll();
    const stages = opts.map((o) => o.querySelector(".thinks-stage"));
    const outs = opts.map((o) => o.querySelectorAll(".thinks-opt-name, .thinks-opt-what, .thinks-opt-from"));
    const enter = () => {
      if (my !== token) return;
      demos = ask.options.map((op, k) => make(`${askKey(ask)}/${op.kind}`, stages[k]));
      ask.options.forEach((op, k) => {
        const o = opts[k];
        o.classList.remove("is-empty");
        o.dataset.kind = op.kind;
        o.querySelector(".thinks-opt-kind").setAttribute("aria-label", op.kind);
        o.querySelector(".thinks-opt-name").textContent = op.name;
        o.querySelector(".thinks-opt-what").textContent = op.what;
        o.querySelector(".thinks-opt-src").innerHTML = linkify(op.from);
        build(o, k, op, demos[k], my);
      });
    };
    if (reduced || stages.every((s) => !s.childElementCount)) enter();
    else {
      gsap.to(opts.map((o) => o.querySelector(".thinks-stage-wrap")), { clipPath: "inset(0 0 100% 0)", duration: 0.2, ease: "inOut", overwrite: true });
      gsap.to(outs.flatMap((n) => [...n]), { opacity: 0, y: -6, duration: 0.16, overwrite: true });
      gsap.delayedCall(0.22, enter);
    }
  }

  // The build: kind word grows into its width, a lime scan line draws the stage, the demo boots mid-sweep.
  function build(o, k, op, demo, my) {
    const wrap = o.querySelector(".thinks-stage-wrap"), scan = o.querySelector(".thinks-scan"), grid = o.querySelector(".thinks-grid");
    const name = o.querySelector(".thinks-opt-name");
    const rest = o.querySelectorAll(".thinks-opt-what, .thinks-opt-from");
    const delay = k * 0.16;
    if (reduced) {
      gsap.set(wrap, { clipPath: "inset(0 0 0% 0)" }); gsap.set([name, ...rest], { opacity: 1, y: 0 });
      if (visible) demo.start();
      return;
    }
    const kw = { w: 50, g: 200 };
    const tl = gsap.timeline({ delay });
    tl.fromTo(kw, { w: 50, g: 200 }, { w: WDTH[op.kind], g: 800, duration: 0.7, ease: "snap", onUpdate: () => setKind(k, kw.w.toFixed(1), kw.g.toFixed(0)) }, 0)
      .fromTo(kindSpans[k], { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: "out", stagger: 0.03 }, 0)
      .set(grid, { opacity: 1 }, 0.05)
      .fromTo(wrap, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.75, ease: "inOut" }, 0.05)
      .fromTo(scan, { yPercent: 0, opacity: 1 }, { yPercent: 100, duration: 0.75, ease: "inOut" }, 0.05)
      .add(() => { if (my === token && visible) demo.start(); }, 0.4)
      .to(grid, { opacity: 0, duration: 0.5 }, 0.7)
      .to(scan, { opacity: 0, duration: 0.2 }, 0.8)
      .fromTo(name, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: "out" }, 0.35)
      .fromTo(rest, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: "out", stagger: 0.06 }, 0.45);
    name.dataset.text = op.name;
    tl.to(name, { duration: 0.6, scrambleText: { text: op.name, chars: "upperCase", speed: 1 } }, 0.35);
  }

  // Your pick: the others step back and the prompt says what happens next.
  function choose(k) {
    box.classList.toggle("is-picked", k >= 0);
    opts.forEach((o, j) => { o.classList.toggle("is-pick", j === k); const b = o.querySelector(".thinks-pick"); b.setAttribute("aria-pressed", String(j === k)); b.textContent = j === k ? "Picked" : "Pick this one"; });
    if (k >= 0) { gsap.killTweensOf([q, r]); q.textContent = `> ${opts[k].querySelector(".thinks-opt-name").dataset.text ?? opts[k].querySelector(".thinks-opt-name").textContent}`; r.textContent = "  building it, with every state"; }
  }
  opts.forEach((o, k) => o.querySelector(".thinks-pick").addEventListener("click", () => { touched = true; choose(o.classList.contains("is-pick") ? -1 : k); }));

  chips.forEach((c, i) => c.addEventListener("click", () => pick(i)));
  opts.forEach((o, k) => o.querySelector(".thinks-rerun").addEventListener("click", () => {
    const d = demos[k]; if (!d) return;
    d.stop();
    const wrap = o.querySelector(".thinks-stage-wrap");
    if (!reduced) gsap.fromTo(wrap, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.5, ease: "inOut" });
    d.start();
  }));

  // Hovering a kind word acts out its kind (once the build has settled).
  opts.forEach((o, k) => {
    const word = o.querySelector(".thinks-opt-kind");
    let busy = false;
    word.addEventListener("pointerenter", () => {
      if (reduced || busy || o.classList.contains("is-empty")) return;
      busy = true;
      actOut(kindSpans[k], o.dataset.kind, () => { busy = false; });
    });
  });

  // Live only on screen; the first visit picks for you as the box arrives (the build plays while it scrolls in), never empty.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && cur < 0 && !touched) pick(3, { auto: true });
  }, { rootMargin: "0px 0px 10% 0px" }).observe(box);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) startAll(); else stopAll();
  }, { threshold: 0.12 }).observe(box);
}
