// Footer (Builder A): Fo01 curtain with the giant wordmark half behind frosted glass, Fo02 letters stretch down
// as you scroll, Fo03 sitemap as an index, credits. Easter eggs: type `slop` or `invent` anywhere.
import "./footer.css";
import { gsap, ScrollTrigger, onFrame, reduced } from "../lib/motion.js";
import { tile } from "../lib/stage.js";
import { SECTIONS, families, scramble, goTo, shortTitle } from "../lib/chrome.js";

const REPO = "https://github.com/Sevastian-Bahynskyi/taste-atlas";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// How far each letter of TASTE ATLAS drops (scaleY − 1), an uneven drip rather than a wave.
const DRIP = [0.55, 1.35, 0.3, 0.95, 1.7, 0, 0.8, 1.9, 0.45, 1.2, 0.65];

export default {
  id: "footer",
  mount(el, atlas) {
    const fams = families(atlas);
    const row = (href, label, meta, data = "") =>
      `<li><a class="footer-row" href="${href}" ${data} data-cursor="Go"><span class="footer-row-t">${esc(label)}</span><span class="footer-row-m">${esc(meta)}</span></a></li>`;
    el.innerHTML = `
      <div class="footer-curtain">
        <div class="footer-panel">
          <div class="footer-top wrapx">
            <h2 class="footer-say kick">Stop shipping<br>the average.</h2>
            <div class="footer-act">
              <p class="footer-act-t">One folder in your agent's skills. It reads the atlas before it writes a line of UI.</p>
              <div class="footer-btns">
                <a class="btn go" href="#install" data-cursor="Install">Install the skill</a>
                <a class="btn footer-gh" href="${REPO}" target="_blank" rel="noopener" data-cursor="Open">GitHub</a>
              </div>
            </div>
          </div>
          <nav class="footer-index wrapx" aria-label="Site index">
            <div class="footer-col"><h3 class="footer-h">Page</h3><ol>${SECTIONS.map(([id, label], i) => row("#" + id, label, String(i + 1).padStart(2, "0"))).join("")}</ol></div>
            <div class="footer-col footer-col-el"><h3 class="footer-h">${atlas.elements.length} elements</h3><ol>${atlas.elements.map((e, i) => row("#elements", shortTitle(e), e.ways.length + " ways", `data-kind="element" data-index="${i}"`)).join("")}</ol></div>
            <div class="footer-col"><h3 class="footer-h">${fams.length} style families</h3><ol>${fams.map((f) => row("#styles", f.name, String(f.count), `data-kind="style" data-index="${f.first}"`)).join("")}</ol></div>
          </nav>
          <p class="footer-credits wrapx">Taste Atlas is MIT. Reels by Kevin Kopp, Dzianis Kravchu, Arshan Adili, Diego Aranda and others taught it. <a href="${REPO}" target="_blank" rel="noopener" data-cursor="Open">Read the source</a>.</p>
          <div class="footer-markwrap" aria-hidden="true">
            <div class="footer-mark">${[..."TASTE ATLAS"].map((c) => `<span class="footer-ch${c === " " ? " footer-sp" : ""}">${c === " " ? "&nbsp;" : c}</span>`).join("")}</div>
          </div>
          <div class="footer-glass">
            <span>© 2026 Taste Atlas</span>
            <span class="footer-hint">Type <kbd>slop</kbd>. Or <kbd>invent</kbd>.</span>
            <a href="#top" data-cursor="Top">Back to the top</a>
          </div>
        </div>
      </div>`;

    /* Fo03 rows: scramble on hover; element/style rows focus their card. */
    for (const r of el.querySelectorAll(".footer-row")) {
      const t = r.querySelector(".footer-row-t");
      r.addEventListener("pointerenter", () => scramble(t));
      r.addEventListener("focus", () => scramble(t));
      if (r.dataset.kind) r.addEventListener("click", (e) => { e.preventDefault(); goTo(r.dataset.kind, +r.dataset.index); });
    }

    /* Fo01 curtain: the bone layer is revealed from under the page, moving slower than the scroll. */
    const panel = el.querySelector(".footer-panel");
    const chars = [...el.querySelectorAll(".footer-ch")];
    /* Fit the wordmark to the width, and pin each letter's stretch to its cap line. */
    const markEl = el.querySelector(".footer-mark");
    function fit() {
      const wrap = markEl.parentElement;
      const pad = parseFloat(getComputedStyle(markEl).paddingLeft) || 0;
      const W = wrap.clientWidth - pad * 2;
      markEl.style.fontSize = "100px";
      const sum = chars.reduce((t, c) => t + c.getBoundingClientRect().width, 0);
      const fsz = Math.floor((W / sum) * 100 * 0.985);
      markEl.style.fontSize = fsz + "px";
      wrap.style.height = Math.round(el.querySelector(".footer-glass").offsetHeight + fsz * 0.46) + "px";
      const cx = document.createElement("canvas").getContext("2d");
      cx.font = `860 ${fsz}px Anybody`;
      const m = cx.measureText("T");
      const lh = fsz * 0.78, asc = m.fontBoundingBoxAscent || fsz * 0.95, desc = m.fontBoundingBoxDescent || fsz * 0.25;
      const capTop = (lh - (asc + desc)) / 2 + asc - (m.actualBoundingBoxAscent || fsz * 0.7);
      markEl.style.setProperty("--cap", Math.max(0, capTop).toFixed(1) + "px");
      ScrollTrigger.refresh();
    }
    fit();
    document.fonts?.ready.then(fit);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fit, 150); });

    if (!reduced) {
      // The curtain follows the footer's live box (0 when its top meets the screen's foot, 1 when its foot does),
      // not trigger positions: sections above change height after the last refresh, and the panel then stopped
      // short of the page end (at 390, 7 px of black under the glass).
      let near = false, last = -1;
      panel.style.transform = "translate3d(0,-28%,0)";
      new IntersectionObserver(([e]) => { near = e.isIntersecting; }).observe(el);
      onFrame(() => {
        if (!near) return;
        const r = el.getBoundingClientRect();
        let p = Math.round(Math.min(1, Math.max(0, (innerHeight - r.top) / r.height)) * 1e4) / 1e4;
        if (p > 0.999) p = 1;
        if (p === last) return;
        last = p;
        panel.style.transform = p === 1 ? "none" : `translate3d(0,${(-28 * (1 - p)).toFixed(3)}%,0)`;
      });
      /* Fo02 drip: each letter stretches down its own length, from the top edge, scrubbed by scroll. */
      const drip = gsap.timeline({ scrollTrigger: { trigger: el.querySelector(".footer-markwrap"), start: "top bottom", end: () => `+=${Math.max(200, el.offsetHeight * 0.55)}`, scrub: 0.6, invalidateOnRefresh: true } });
      chars.forEach((c, i) => drip.fromTo(c, { scaleY: 1, fontVariationSettings: '"wdth" 112, "wght" 860' }, { scaleY: 1 + DRIP[i], fontVariationSettings: `"wdth" ${112 - DRIP[i] * 26}, "wght" 860`, ease: "none", duration: 1 }, 0));
    }

    initEggs();
  },
};

/* ------------------------------------------------------------------ easter eggs */

function initEggs() {
  let buf = "";
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    buf = (buf + e.key.toLowerCase()).slice(-10);
    if (buf.endsWith("slop")) { buf = ""; slop(); }
    else if (buf.endsWith("invent")) { buf = ""; invent(); }
  });
}

let slopTimer = 0;
/** Six seconds of what agents ship without taste, then snap back. */
function slop() {
  const html = document.documentElement;
  clearTimeout(slopTimer);
  document.querySelector(".slop-banner")?.remove();
  const b = document.createElement("div");
  b.className = "slop-banner";
  b.setAttribute("role", "status");
  b.innerHTML = `<strong>This is what agents ship without taste.</strong><span>Back in 6 s</span><i></i>`;
  document.body.append(b);
  html.classList.add("ta-slop");
  ScrollTrigger.refresh();
  let n = 6;
  const tick = setInterval(() => { n--; const s = b.querySelector("span"); if (s) s.textContent = `Back in ${n} s`; }, 1000);
  slopTimer = setTimeout(() => {
    clearInterval(tick);
    html.classList.remove("ta-slop");
    html.classList.add("ta-unslop");
    b.remove();
    ScrollTrigger.refresh();
    setTimeout(() => html.classList.remove("ta-unslop"), 420);
  }, 6000);
}

let inventing = null;
/** Eight seconds of an aura shader trail on the pointer. */
function invent() {
  if (inventing) { inventing.extend(); return; }
  const SIZES = [56, 72, 92, 116, 148]; // tail → head; the head is added last so it draws on top
  const nodes = SIZES.map((s) => {
    const d = document.createElement("div");
    d.className = "invent-node";
    d.setAttribute("aria-hidden", "true");
    d.style.width = d.style.height = s + "px";
    document.body.append(d);
    return { d, s, x: innerWidth / 2, y: innerHeight / 2, t: tile(d, "aura", { speed: 1 + s / 200 }) };
  });
  let px = innerWidth / 2, py = innerHeight / 2;
  const move = (e) => { px = e.clientX; py = e.clientY; };
  addEventListener("pointermove", move, { passive: true });
  const head = nodes.length - 1;
  for (const n of nodes) { n.x = px; n.y = py; }
  const off = onFrame((now, dt) => {
    const k = 1 - Math.exp(-dt / 40);
    for (let i = head; i >= 0; i--) {
      const n = nodes[i], tx = i === head ? px : nodes[i + 1].x, ty = i === head ? py : nodes[i + 1].y;
      const kk = i === head ? k : 1 - Math.exp(-dt / 70);
      n.x += (tx - n.x) * kk; n.y += (ty - n.y) * kk;
      n.d.style.transform = `translate3d(${(n.x - n.s / 2).toFixed(1)}px,${(n.y - n.s / 2).toFixed(1)}px,0) scale(${n.k ?? 1})`;
    }
  });
  if (!reduced) for (const n of nodes) { n.k = 0.4; gsap.to(n, { k: 1, duration: 0.5, ease: "out" }); }
  let timer;
  const end = () => {
    inventing = null;
    gsap.to(nodes, { k: 0.05, duration: reduced ? 0 : 0.3, ease: "inOut", stagger: 0.03, onComplete() {
      off(); removeEventListener("pointermove", move);
      for (const n of nodes) { n.t.dispose(); n.d.remove(); }
    } });
  };
  inventing = { extend() { clearTimeout(timer); timer = setTimeout(end, 8000); } };
  inventing.extend();
}

