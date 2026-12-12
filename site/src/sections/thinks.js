// How it thinks (Builder E): T01 the three kinds as kinetic type, the ask box (pick an element, three running
// options build themselves: adopt / adapt / invent, each naming what it grew from), A08 problem picker, T06 craft lab.
import "./thinks.css";
import { gsap, ScrollTrigger, onFrame, reduced } from "../lib/motion.js";
import thinks from "../data/thinks.json";
import { make } from "./thinks-demos.js";
import { mountProblems, mountLab } from "./thinks-lab.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const WDTH = { adopt: 50, adapt: 100, invent: 150 };
const KINDS = [
  ["adopt", "A known way fits as it is. Reinventing a solved pattern is not creativity.", "Native tabs, kept exactly as the platform made them."],
  ["adapt", "Take the mechanism from a reference and move it onto your content.", "A 404 brick breaker, rebuilt from your own nav and cards."],
  ["invent", "Combine two references, or change one thing until it is new.", "Hold-for-shortcuts fused with animated tab icons."],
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
      <div class="thinks-head wrapx">
        <h2 class="thinks-words" data-kick="own" aria-label="Adopt. Adapt. Invent.">
          ${KINDS.map(([k, def, ex]) => `
            <span class="thinks-row" data-kind="${k}">
              <span class="thinks-w" aria-hidden="true" data-cursor="${k === "adopt" ? "As is" : k === "adapt" ? "Moved" : "Fused"}">${[...k.toUpperCase() + "."].map((ch) => `<span>${ch}</span>`).join("")}</span>
              <span class="thinks-def"><span class="thinks-def-a">${def}</span><span class="thinks-def-b">${ex}</span></span>
            </span>`).join("")}
        </h2>
        <p class="thinks-lede">It thinks first. Every ask comes back as three options of different kinds, each naming what it grew from. You pick.</p>
      </div>

      <div class="thinks-ask wrapx" aria-label="The ask box">
        <div class="thinks-ask-top">
          <p class="label">Pick an element</p>
          <div class="thinks-chips" role="group" aria-label="Elements">
            ${thinks.ask.map((a, i) => `<button type="button" class="thinks-chip" data-i="${i}" aria-pressed="false" data-cursor="Ask">${esc(a.element)}</button>`).join("")}
          </div>
        </div>
        <p class="thinks-prompt" aria-live="polite"><span class="thinks-prompt-q">Pick an element. The atlas shows its options.</span><span class="thinks-prompt-r"></span></p>
        <div class="thinks-opts">
          ${["adopt", "adapt", "invent"].map((k, i) => `
            <article class="thinks-opt is-empty" data-kind="${k}">
              <header class="thinks-opt-head">
                <span class="thinks-opt-kind" aria-label="${k}">${[...k.toUpperCase()].map((ch) => `<span>${ch}</span>`).join("")}</span>
                <span class="thinks-opt-n">${"ABC"[i]}</span>
              </header>
              <div class="thinks-stage-wrap"><div class="thinks-stage"></div><i class="thinks-scan" aria-hidden="true"></i><i class="thinks-grid" aria-hidden="true"></i></div>
              <h3 class="thinks-opt-name">&nbsp;</h3>
              <p class="thinks-opt-what"></p>
              <p class="thinks-opt-from"><span class="label">Grew from</span><span class="thinks-opt-src"></span></p>
              <button type="button" class="thinks-rerun" data-cursor="Run">Run it again</button>
            </article>`).join("")}
        </div>
        <p class="thinks-ask-foot label">At least one is adapted or invented. Links open the live source.</p>
      </div>

      <div class="thinks-problems wrapx"></div>
      <div class="thinks-lab wrapx"></div>`;

    mountWords(el);
    mountAsk(el);
    mountProblems(el.querySelector(".thinks-problems"), thinks.problems);
    mountLab(el.querySelector(".thinks-lab"), thinks.craft);
  },
};

/* ------------------------------------------------------------ T01 three words */
function mountWords(el) {
  const rows = [...el.querySelectorAll(".thinks-row")];
  const words = rows.map((r) => {
    const kind = r.dataset.kind;
    const letters = [...r.querySelectorAll(".thinks-w > span")].map((s) => ({ s, w: 50, g: 800, y: 0, boost: 0 }));
    return { r, kind, letters, w: 50, target: WDTH[kind], busy: false };
  });
  const paint = (L) => { L.s.style.fontVariationSettings = `"wdth" ${L.w.toFixed(1)}, "wght" ${(L.g + L.boost).toFixed(0)}`; L.s.style.transform = L.y ? `translateY(${L.y.toFixed(2)}px)` : ""; };
  const all = words.flatMap((w) => w.letters);
  all.forEach(paint);

  // Scroll: all three start equally narrow; adapt and invent stretch to their kind as the block scrolls in.
  const st = { p: reduced ? 1 : 0 };
  const applyScroll = () => words.forEach((w) => { if (w.busy) return; const v = 50 + (w.target - 50) * st.p; w.letters.forEach((L) => { L.w = v; paint(L); }); });
  applyScroll();
  if (!reduced) {
    ScrollTrigger.create({
      trigger: el.querySelector(".thinks-words"), start: "top 88%", end: "top 30%", scrub: 0.6,
      onUpdate: (self) => { st.p = gsap.parseEase("out")(self.progress); applyScroll(); },
    });
  }

  // Hover: each word acts out its kind.
  for (const w of words) {
    const word = w.r.querySelector(".thinks-w");
    const play = () => {
      w.r.classList.add("is-on");
      if (reduced || w.busy || st.p < 0.95) return;
      w.busy = true;
      const done = () => { w.busy = false; };
      if (w.kind === "adopt") {
        // kept as it is: the whole word moves as one block, nothing inside changes
        gsap.timeline({ onComplete: done })
          .to(w.letters, { y: -10, duration: 0.14, ease: "out", onUpdate: () => w.letters.forEach(paint) })
          .to(w.letters, { y: 0, duration: 0.5, ease: "snap", onUpdate: () => w.letters.forEach(paint) });
      } else if (w.kind === "adapt") {
        // the mechanism travels across the letters
        gsap.timeline({ onComplete: done })
          .to(w.letters, { w: 150, duration: 0.22, ease: "out", stagger: 0.05, onUpdate: () => w.letters.forEach(paint) })
          .to(w.letters, { w: 100, duration: 0.5, ease: "snap", stagger: 0.05, onUpdate: () => w.letters.forEach(paint) }, 0.18);
      } else {
        // two references fused: the letters split into two widths, then lock together wider than before
        gsap.timeline({ onComplete: done })
          .to(w.letters, { w: (i) => (i % 2 ? 50 : 150), g: (i) => (i % 2 ? 300 : 900), duration: 0.24, ease: "out", onUpdate: () => w.letters.forEach(paint) })
          .to(w.letters, { w: 150, g: 800, duration: 0.6, ease: "snap", stagger: { each: 0.03, from: "center" }, onUpdate: () => w.letters.forEach(paint) }, "+=0.12");
      }
    };
    word.addEventListener("pointerenter", play);
    w.r.addEventListener("pointerleave", () => w.r.classList.remove("is-on"));
  }

  // Pointer proximity: letters near the pointer gain weight (bounded: 18 glyphs).
  const head = el.querySelector(".thinks-words");
  let px = -1e4, py = -1e4, live = false, rects = null;
  const measure = () => { rects = all.map((L) => { const b = L.s.getBoundingClientRect(); return [b.left + b.width / 2 + scrollX, b.top + b.height / 2 + scrollY]; }); };
  head.addEventListener("pointerenter", () => { live = true; measure(); });
  head.addEventListener("pointerleave", () => { live = false; px = py = -1e4; });
  head.addEventListener("pointermove", (e) => { px = e.pageX; py = e.pageY; if (!rects) measure(); });
  addEventListener("resize", () => { rects = null; });
  let settle = 0;
  if (!reduced) onFrame(() => {
    if (!live && settle <= 0) return;
    settle = live ? 30 : settle - 1;
    if (live && Math.random() < 0.05) measure(); // widths change while words morph
    all.forEach((L, i) => {
      const r = rects?.[i]; if (!r) return;
      const d = Math.hypot(px - r[0], (py - r[1]) * 1.4);
      const want = live ? Math.max(0, 1 - d / 260) * 100 : 0;
      L.boost += (want - L.boost) * 0.18;
      paint(L);
    });
  });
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

  chips.forEach((c, i) => c.addEventListener("click", () => pick(i)));
  opts.forEach((o, k) => o.querySelector(".thinks-rerun").addEventListener("click", () => {
    const d = demos[k]; if (!d) return;
    d.stop();
    const wrap = o.querySelector(".thinks-stage-wrap");
    if (!reduced) gsap.fromTo(wrap, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.5, ease: "inOut" });
    d.start();
  }));

  // Hovering an option lights its big word above.
  const rows = [...el.querySelectorAll(".thinks-row")];
  opts.forEach((o) => {
    o.addEventListener("pointerenter", () => rows.forEach((r) => r.classList.toggle("is-echo", r.dataset.kind === o.dataset.kind)));
    o.addEventListener("pointerleave", () => rows.forEach((r) => r.classList.remove("is-echo")));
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
