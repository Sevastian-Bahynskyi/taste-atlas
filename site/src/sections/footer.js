// The foot of the page. The ending itself is the last screen of the universe: the name, the ice and the command. A phone does
// not get the universe, so it gets that last screen here, as a picture with the command under it. Below it one quiet strip.
import "./footer.css";
import { gsap, ScrollTrigger, onFrame, reduced } from "../lib/motion.js";
import { tile } from "../lib/stage.js";
import { SECTIONS, scrollToTarget } from "../lib/chrome.js";
import { ALL, SHORT } from "../lib/page.js";
import { installMarkup, mountInstall } from "../lib/install.js";

const REPO = "https://github.com/Sevastian-Bahynskyi/taste-atlas";

// what a phone does not get, by its name in the index
const MORE = ALL.filter(([, , short]) => !short).map(([, name]) => `“${name}”`);

export default {
  id: "footer",
  mount(el) {
    el.innerHTML = `
      ${SHORT ? `<div class="foot-end">
        <picture><source media="(max-aspect-ratio: 9/10)" srcset="./universe/5-tall.webp"><img src="./universe/5.webp" alt="The name Taste Atlas, with a block of ice hanging between the two words" loading="lazy"></picture>
        ${installMarkup}
      </div>` : ""}
      <div class="foot wrapx">
        <nav aria-label="Site index"><ul class="foot-links">
          ${SECTIONS.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join("")}
          <li><a href="./mobile/">Mobile Atlas</a></li><li><a href="${REPO}" target="_blank" rel="noopener">Source on GitHub</a></li>
          <li><a href="#top">Back to the top</a></li>
        </ul></nav>
        <div class="foot-says">
          ${SHORT ? `<p>This is the short version. On a computer you also get ${MORE.slice(0, -1).join(", ")} and ${MORE.at(-1)}.</p>` : ""}
          <p>Free, MIT licence. Works in Claude Code, Codex, Cursor and more than 40 other agents. Update it with <code>npx skills update taste-atlas -g</code></p>
          <p>Learned from reels by Kevin Kopp, Dzianis Kravchu, Arshan Adili, Diego Aranda and others.</p>
          <p class="foot-hint">Type <kbd>slop</kbd> to wreck this page for six seconds, or <kbd>invent</kbd> to paint with light.</p>
        </div>
      </div>`;
    if (SHORT) {
      mountInstall(el);
      // Once the footer links take over, leave the command clear all the way to the top.
      new IntersectionObserver(([entry]) => {
        el.classList.toggle("has-links", entry.intersectionRatio >= .5);
      }, { threshold: .5 }).observe(el.querySelector(".foot"));
      document.addEventListener("click", (e) => { if (!e.target.closest?.('a[href="#install"]') || e.metaKey || e.ctrlKey) return; e.preventDefault(); scrollToTarget(el.querySelector(".foot-end")); }, true);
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

