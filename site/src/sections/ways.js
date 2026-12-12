// Ways to show work: the atlas's fifteen gallery layouts (r11-align-*, one card engine) on one big stage, one at a
// time. Pick a layout from the list (or ← → on the list, the arrows, a sideways swipe on the chips); the new one
// cross-fades in while its cards re-flow into place. The cards are twelve of the atlas's named styles as posters.
// The stage only exists while it is near the screen: it builds its renderer on the way in and drops it on the way out.
// It never takes the page's wheel: drag it (or swipe sideways on a trackpad), or focus it and use ← →.
import "./ways.css";
import { gsap, onFrame, reduced } from "../lib/motion.js";
import { createAlignStage } from "../lib/align/engine.js";
import { LAYOUTS } from "../lib/align/presets.js";
import { POSTER_STYLES, posterPainter } from "../lib/align/posters.js";
import { familyName } from "../lib/chrome.js";

const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const N = LAYOUTS.length;

export default {
  id: "ways",
  mount(el, atlas) {
    const list = POSTER_STYLES.map(([name]) => {
      const idx = atlas.styles.findIndex((s) => s.name === name), s = atlas.styles[idx] || { family: "", words: "" };
      return { name, idx: Math.max(0, idx), total: atlas.styles.length, family: familyName(s.family), words: s.words || "" };
    });
    const picture = posterPainter(list);

    el.innerHTML = `
      <header class="ways-head wrapx">
        <h2 class="ways-h" aria-label="${N} ways to show work.">
          <span class="ways-h-line" aria-hidden="true"><span class="ways-h-in"><em>${N}</em> ways</span></span>
          <span class="ways-h-line ways-h-line--r" aria-hidden="true"><span class="ways-h-in">to show work.</span></span>
        </h2>
        <p class="ways-lede">A gallery is not a grid. One card engine, ${N} layouts: rows, rings, walls, feeds, glass at the edges of the frame. Rebuilt from watching AlignCanvas, look only. On the cards: ${list.length} of the styles further down.</p>
      </header>
      <div class="ways-body wrapx">
        <div class="ways-stage" tabindex="0" role="region" aria-roledescription="gallery" aria-label="Gallery layout. Drag, or use the arrow keys." data-cursor="Drag">
          <p class="ways-stage-num" aria-hidden="true"><b>01</b>/${N}</p>
        </div>
        <aside class="ways-side">
          <div class="ways-now" aria-live="polite">
            <p class="ways-name"><span class="ways-name-in"></span></p>
            <p class="ways-line"></p>
            <p class="ways-how label"></p>
          </div>
          <div class="ways-pick">
            <ol class="ways-list" role="tablist" aria-label="Layouts">${LAYOUTS.map((L, i) => `
              <li><button type="button" class="ways-opt" role="tab" data-i="${i}" aria-selected="false" tabindex="-1" data-cursor="Show"><span class="ways-opt-n">${pad(i + 1)}</span><span class="ways-opt-t">${esc(L.name)}</span></button></li>`).join("")}
            </ol>
          </div>
          <div class="ways-nav">
            <button type="button" class="ways-arrow" data-d="-1" aria-label="Previous layout" data-cursor="Prev">←</button>
            <button type="button" class="ways-arrow" data-d="1" aria-label="Next layout" data-cursor="Next">→</button>
          </div>
        </aside>
      </div>`;

    const stageEl = el.querySelector(".ways-stage"), numB = el.querySelector(".ways-stage-num b");
    const nameIn = el.querySelector(".ways-name-in"), lineEl = el.querySelector(".ways-line"), howEl = el.querySelector(".ways-how");
    const opts = [...el.querySelectorAll(".ways-opt")], listEl = el.querySelector(".ways-list");
    const head = el.querySelector(".ways-h");

    // ---- the heading widens with how hard the cards are pushed
    let vSm = 0;
    const setV = (v) => { vSm += (Math.min(1, Math.abs(v) / 6) - vSm) * 0.12; el.style.setProperty("--v", vSm.toFixed(3)); };
    if (!reduced) {
      gsap.from(el.querySelectorAll(".ways-h-in"), { yPercent: 105, duration: 1, ease: "out", stagger: 0.08, scrollTrigger: { trigger: head, start: "top 82%", once: true } });
    }

    // ---- which layout
    let cur = 0;
    const howText = (L) => `${L.how} · drag ${L.make().axis === "y" ? "up and down" : "sideways"} · ← →`;
    function paintNow(i, dir) {
      const L = LAYOUTS[i];
      opts.forEach((b, k) => { const on = k === i; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
      numB.textContent = pad(i + 1);
      nameIn.textContent = L.name; lineEl.textContent = L.line;
      howEl.textContent = matchMedia("(pointer: coarse)").matches ? `${L.how} · drag sideways` : howText(L);
      stageEl.setAttribute("aria-label", `${L.name}: ${L.line} Drag, or use the arrow keys.`);
      if (!reduced && dir) {
        gsap.fromTo(nameIn, { yPercent: 70 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "out", overwrite: true });
        gsap.fromTo(lineEl, { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.08, ease: "out", overwrite: true });
        gsap.fromTo(numB, { yPercent: 40 * dir, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.3, ease: "out", overwrite: true });
      }
      // keep the chosen chip in view on the phone strip, without moving the page
      const b = opts[i], sl = listEl.parentElement;
      if (sl.scrollWidth > sl.clientWidth + 2) sl.scrollTo({ left: b.offsetLeft - (sl.clientWidth - b.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    }
    function choose(i, { focus = false } = {}) {
      i = (i + N) % N;
      if (i === cur && stage) return;
      const dir = i > cur ? 1 : -1;
      cur = i;
      paintNow(i, dir);
      if (focus) opts[i].focus({ preventScroll: true });
      stage?.show(LAYOUTS[i].make(), { gsap, fade: 0.55 });
    }
    // the phone strip's edge fades follow its scroll: none at an end it has reached
    const strip = listEl.parentElement;
    const ends = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      strip.classList.toggle("is-off-start", strip.scrollLeft > 4);
      strip.classList.toggle("is-at-end", max <= 4 || strip.scrollLeft >= max - 4);
    };
    strip.addEventListener("scroll", ends, { passive: true });
    addEventListener("resize", ends);
    paintNow(0, 0);
    ends();
    opts.forEach((b) => b.addEventListener("click", () => choose(+b.dataset.i)));
    el.querySelectorAll(".ways-arrow").forEach((b) => b.addEventListener("click", () => choose(cur + +b.dataset.d)));
    listEl.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); choose(cur + d, { focus: true }); }
      else if (e.key === "Home") { e.preventDefault(); choose(0, { focus: true }); }
      else if (e.key === "End") { e.preventDefault(); choose(N - 1, { focus: true }); }
    });
    stageEl.addEventListener("keydown", (e) => {
      const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (s && stage) { e.preventDefault(); stage.step(s); }
    });

    // ---- the stage lives only near the screen
    let stage = null, off = null, loading = null;
    async function build() {
      if (stage || loading) return;
      loading = (async () => {
        await Promise.all([document.fonts.load("900 40px Anybody"), document.fonts.load('500 12px "Geist Mono"')]).catch(() => {});
        if (!near) return;
        try {
          stage = createAlignStage(stageEl, { picture, pics: list.length, ground: "#efece4", haze: "#f7f5ef", reduced });
        } catch (err) {
          console.warn("ways:", err.message); stageEl.classList.add("no-gl"); return;
        }
        off = onFrame((now, dt) => { stage.frame(now, dt); setV(stage.velocity()); });
        stageEl.classList.add("is-live"); stageEl.__stage = stage; // a handle for perf checks
        stage.show(LAYOUTS[cur].make(), { gsap });
      })();
      await loading; loading = null;
    }
    function drop() {
      off?.(); off = null;
      stage?.destroy(); stage = null;
      stageEl.classList.remove("is-live");
      vSm = 0; el.style.setProperty("--v", 0);
    }
    let near = false;
    new IntersectionObserver((es) => {
      for (const e of es) { near = e.isIntersecting; if (near) build(); else drop(); }
    }, { rootMargin: "35% 0px" }).observe(stageEl);
    addEventListener("pagehide", drop);
  },
};
