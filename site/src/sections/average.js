// The average, in three beats.
//   1. Crop six designs to their headline and button. Stack the strips and peel them back to the same promise.
//   2. The blob over it: a living hole in the dead grey page. Inside is a galaxy, and on it the same business in a named
//      style (Kinetic Typography). Hold and it swallows the page; keep holding and you fall through the galaxy into the
//      universe further down, one continuous dive. The bar at the foot swaps the brief: grey changes one noun, the
//      other page changes everything it says.
//   3. The verdict, in the widest type on the site.
// The blob and the galaxy are one stage tile (galaxy-blob.frag). The stage canvas sits under the page, so each frame
// the drawn pixels are copied onto a canvas above the grey page, and the type (drawn once from the hidden named page's
// layout) is laid over them with source-atop, so it is cut to the blob's exact shape. No DOM mask, clip or filter changes.
import "./average.css";
import { SECTIONS, SHORT } from "../lib/page.js";
import { gsap, ScrollTrigger, onFrame, lenis, reduced, view, opening, D } from "../lib/motion.js";
import { BRIEFS } from "./average-briefs.js";
import { tile, warm, drewAt } from "../lib/stage.js";

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const NOFR = [-1e5, -1e5, 1e5, 1e5]; // a frame that cuts nothing
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* Slop tells, pinned to the grey page. ax/ay: point on the anchor (0..1); dx/dy: label offset from it (px). */
/* m: the same note on a phone, where the page is one column and each label gets its own line of air in it. */
const NOTES = [
  { at: "nav", ax: 1, ay: 0.5, dx: 64, dy: 52, m: { ax: 0.18, ay: 1, dx: 24, dy: 46 }, text: "Glass menu." },
  { at: "eyebrow", ax: 0, ay: 0.5, dx: -96, dy: -46, m: { ax: 0.04, ay: 0, dx: 28, dy: -18 }, text: "A badge above the title." },
  { at: "grad", ax: 1, ay: 0.55, dx: 96, dy: 44, m: { ax: 0.5, ay: 0.96, dx: -24, dy: 40 }, text: "A promise to do what?" },
  { at: "purple", ax: 0, ay: 0.6, dx: -112, dy: 64, m: { ax: 0.08, ay: 0, dx: 24, dy: -18 }, text: "Get started with what?" },
  { at: "cards", ax: 0.92, ay: 0, dx: 40, dy: -46, m: { ax: 0.88, ay: 0, dx: -24, dy: -22 }, text: "Three matching cards." },
  { at: "badge", ax: 1, ay: 0.5, dx: 96, dy: -30, m: { ax: 1, ay: 0.5, dx: 64, dy: -36 }, text: "Another AI badge." },
];

const ICON = {
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  team: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5M15 14.6c2.6-.3 5 1.3 5.6 4.4"/></svg>',
  plug: '<svg viewBox="0 0 24 24"><path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 2c.6 4.8 2.7 7.2 8 8-5.3.8-7.4 3.2-8 8-.6-4.8-2.7-7.2-8-8 5.3-.8 7.4-3.2 8-8z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
};

const DESIGNS = {
  bakery: (w) => `
    <div class="average-mast"><strong>${w.brand}.</strong>Our story　　 Bakes　　 Visit</div>
    <svg class="average-loaf" viewBox="0 0 200 240" fill="none" stroke="currentColor">
      <path d="M1 239V100a99 99 0 1 1 198 0v139Z" fill="#eac296" stroke="none"/>
      <g transform="rotate(-32 100 130)" stroke-width="2">
        <path fill="#ad4620" d="M9 143C1 93 38 74 105 74c44 0 94 18 86 69-3 20-30 38-92 38-58 0-86-16-90-38Z"/>
        <path fill="#dc793b" d="M11 132c-1-42 46-73 91-73s87 31 88 71c-29 31-140 32-179 2Z"/>
        <path d="M30 154q69 26 141-1M48 167q51 12 95-1" stroke="#e89751"/>
        <g fill="#ffda91" stroke="#8e391d">
          <path d="M71 66Q20 83 37 130q-4-35 34-64Z"/>
          <path d="M112 59Q60 75 71 137q5-47 41-78Z"/>
          <path d="M147 73q-38 7-35 65 8-41 35-65Z"/>
          <path d="M173 94q-23 4-24 36 7-22 24-36Z"/>
        </g>
        <path d="M19 123q37 44 156 14M22 112q40 41 156 15" stroke="#ffc873" stroke-width="4" stroke-dasharray="1 9"/>
      </g>
    </svg><div class="average-seal">Baked<br>daily</div><small>Artisan sourdough</small>`,
  lighthouse: (w) => `
    <div class="average-mast"><strong>◢ ${w.brand}</strong>[ 01 ]　 Signal　　 [ 02 ]　 Access</div>
    <svg class="average-beam" viewBox="0 0 200 240" fill="none" stroke="currentColor">
      <defs><linearGradient id="average-light"><stop stop-color="#ceff00"/><stop offset="1" stop-color="#ceff00" stop-opacity="0"/></linearGradient></defs>
      <circle cx="92" cy="111" r="87"/><circle cx="92" cy="111" r="77" stroke-dasharray="1 4" stroke-width="4"/>
      <path d="M92 0v240M0 111h200M0 0l200 240" opacity=".4"/>
      <path d="M92 91 200 19v69Z" fill="url(#average-light)" stroke="none"/>
      <path d="M48 204h88l-14-14-12-83H74l-12 83Z" fill="#121611" stroke-width="2"/>
      <path d="m72 123 38-13 3 19-44 15zm-6 44 50-17 3 18-56 20zM67 107h50v-5H67zm6-25 19-14 19 14Z" fill="currentColor"/>
      <path d="M78 83v19m28 0V83M53 210h78M74 216h36M92 68V55"/>
      <circle cx="92" cy="92" r="5" fill="#edffb2"/>
    </svg><small>54°12′ N　 01°38′ W</small>`,
  dentist: (w) => `
    <div class="average-mast"><strong>✣ ${w.brand}</strong>Services　　About　　Contact</div>
    <div class="average-tooth">
      <svg viewBox="0 0 120 130">
        <defs><radialGradient id="average-enamel" cx=".3" cy=".2" r=".82">
          <stop stop-color="white"/><stop offset=".48" stop-color="#f8ffff"/><stop offset=".87" stop-color="#9bd1ff"/><stop offset="1" stop-color="#edffff"/>
        </radialGradient></defs>
        <path fill="url(#average-enamel)" d="M58 16C-4-16 0 45 13 61c8 11 8 58 22 58 10 0 11-43 24-43s13 43 23 43c16 0 14-47 23-58 13-16 17-77-47-45Z"/>
        <path fill="#9dd4fa" d="M37 18q18-4 38 9-9 5-38-9"/>
      </svg>✦
    </div>
    <div class="average-score">4.9 ★</div>
    <div class="average-smile">Smile index　↗ <i></i></div>`,
  ferry: (w) => `
    <div class="average-mast"><strong>≋ ${w.brand}</strong>Features　　 Pricing　　 Sign in</div>
    <small>✦　Introducing Ferry AI　→</small><div class="average-orbit"></div>`,
  swordsmith: () => `
    <div class="average-mast">Custom blades　　 The forge <strong>Menu　☰</strong></div>
    <div class="average-cast">FORGE</div><div class="average-slip">Your order<br><b>One blade</b>Steel　　　$480<br>Handle　　 $20<b>Total　　 $500</b></div>
    <div class="average-hills"></div>`,
  monastery: (w) => `
    <div class="average-mast"><strong>❋ ${w.brand}</strong>Solutions　　 Pricing　　 About</div>
    <div class="average-metrics">${[["bolt", "10x", "Faster prayer"], ["team", "50k+", "Happy monks"], ["plug", "99.9%", "Uptime"]].map(([icon, num, caption]) => `<div>${ICON[icon]}<strong>${num}</strong>${caption}</div>`).join("")}</div>`,
};

function specimen({ id, w }) {
  return `<div class="average-page average-${id}" aria-hidden="true">
    <div class="average-decor">${DESIGNS[id](w)}</div>
    <div class="average-pitch"><div>Built for<br><em>what’s next</em></div><b>Get started</b></div>
  </div>`;
}

function slopPage(b, note = false) {
  const w = (k) => `<span class="average-w" data-w="${k}">${b.w[k]}</span>`;
  const tell = (k) => (note ? ` data-note="${k}"` : "");
  const card = (icon, h, p) => `<div class="average-s-card"><span class="average-s-ico">${ICON[icon]}</span><h4>${h}</h4><p>${p}</p></div>`;
  return `
    <div class="average-s-wrap">
      <nav class="average-s-nav"${tell("nav")}>
        <span class="average-s-logo"><i></i>${w("brand")}</span>
        <span class="average-s-links"><span>Product</span><span>Features</span><span>Pricing</span><span>Log in</span></span>
        <span class="average-s-btn average-s-sm">Get started</span>
      </nav>
      <div class="average-s-hero">
        <span class="average-s-pill"${tell("eyebrow")}><b>${ICON.spark}New</b>Now with AI <em>&rarr;</em></span>
        <p class="average-s-h1">Built for<br><span class="average-s-grad"${tell("grad")}>what’s next</span></p>
        <p class="average-s-sub">The all-in-one platform that helps ${w("who")} do more, faster, together.</p>
        <div class="average-s-ctas"><span class="average-s-btn"${tell("purple")}>Get started</span><span class="average-s-ghost">${ICON.play}Watch demo</span></div>
        <p class="average-s-trust">Trusted by 10,000+ ${w("who")} worldwide</p>
      </div>
      <div class="average-s-cards"${tell("cards")}>
        ${card("bolt", "Lightning fast", `Experience blazing-fast ${w("what")} that scales with your needs.`)}
        ${card("team", "Built for teams", `Collaborate effortlessly with powerful tools designed for modern ${w("place")}.`)}
        ${card("plug", "Seamless integrations", "Connect with all your favourite tools in just a few clicks.")}
      </div>
      <div class="average-s-bento">
        <div class="average-s-tile average-s-big">
          <span class="average-s-badge"${tell("badge")}>${ICON.spark}AI-powered</span>
          <h4>Your AI copilot for ${w("what")}</h4>
          <p>Smart insights that help you make better decisions, faster.</p>
          <div class="average-s-bars">${[38, 52, 44, 66, 58, 80, 72, 94].map((h) => `<i style="height:${h}%"></i>`).join("")}</div>
        </div>
        <div class="average-s-tile"><b class="average-s-num">10x</b><span>${w("stat")}</span></div>
        <div class="average-s-tile"><b class="average-s-num">99.9%</b><span>uptime guaranteed</span></div>
        <div class="average-s-tile"><b class="average-s-num">24/7</b><span>world-class support</span></div>
        <div class="average-s-tile"><b class="average-s-num">50+</b><span>native integrations</span></div>
        <div class="average-s-tile average-s-logos"><span>Loved by ${w("place")} at</span><div>${"<i></i>".repeat(6)}</div></div>
      </div>
    </div>`;
}

function namedPage({ n }) {
  return `
    <div class="average-n-top">
      <span class="average-n-logo">${n.logo}</span>
      <span class="average-n-links">${n.links.map((l) => `<span>${l}</span>`).join("")}<span class="average-n-out">${n.out}</span></span>
    </div>
    <p class="average-n-h1">${n.h1.map((l) => `<span>${l}</span>`).join("")}</p>
    <div class="average-n-row">
      <p class="average-n-sub">${n.sub}</p>
      <div class="average-n-ctas"><span class="average-n-go">${n.go}</span><span class="average-n-see">${n.see}</span></div>
      <p class="average-n-spec">Named: Kinetic Typography<br>Bone on deep space, one lime<br>Anybody + Geist Mono</p>
    </div>
    <div class="average-n-cards">
      <div class="average-n-c1"><b>${n.big[0]}<small>${n.big[1]}</small></b><span>${n.bigText}</span></div>
      <div class="average-n-c2"><b>${n.tall}</b><span>${n.tallText}</span></div>
      <div class="average-n-c3"><span>${n.listHead}</span><ol>${n.list.map((l) => `<li>${l}</li>`).join("")}</ol></div>
    </div>
    <div class="average-n-foot"><b>${n.foot}</b><span>${n.footText}</span></div>`;
}

// The fall ends in the universe, which the short version leaves out.
const CAN_FALL = SECTIONS.some(([id]) => id === "universe");

export default {
  id: "average",
  mount(el, atlas) {
    const SAY = ["SAFE", "IS NOT", "A STYLE"];
    const first = BRIEFS.at(-1); // the page the six become

    el.innerHTML = `
      <header class="open wrapx">
        <h2 class="open-h" aria-label="The average looks like this."><span class="open-l" aria-hidden="true"><span>The average</span></span><span class="open-l open-r" aria-hidden="true"><span><em>looks</em> like this.</span></span></h2>
        <div class="open-foot">
          <p class="open-lede">A bakery, a lighthouse, a dentist, a ferry, a swordsmith and a monastery. Ask an agent for a website for each. Read the headlines.</p>
        </div>
      </header>

      <div class="average-six">
        <div class="average-six-stage">
          <p class="average-six-a" aria-hidden="true">Six briefs.</p>
          <div class="average-pages" role="img" aria-label="Six designs, one promise. Built for what’s next. Get started.">
            ${reduced ? "" : `<div class="average-proof average-slop" aria-hidden="true">${slopPage(first)}</div>`}
            ${BRIEFS.map(specimen).join("")}
          </div>
          <div class="average-asks">${BRIEFS.map((b) => `<p><b>${b.id}</b> <span>${b.sign}</span></p>`).join("")}</div>
          <p class="average-six-b" aria-hidden="true">One promise.</p>
        </div>
      </div>

      <div class="average-on">
        <div class="average-exhibit" data-cursor="Hold" role="img" aria-label="The same promise, in grey. Under the blob a galaxy opens, and the same business is rebuilt on it in a named style, Kinetic Typography.">
          <div class="average-slop" aria-hidden="true">${slopPage(first, true)}</div>
          <svg class="average-leaders" aria-hidden="true"></svg>
          <ul class="average-notes" aria-label="What makes it generic">
            ${NOTES.map((n, i) => `<li class="average-note" data-i="${i}"><span>${esc(n.text)}</span></li>`).join("")}
          </ul>
          <div class="average-named" aria-hidden="true">${namedPage(first)}</div>
          <canvas class="average-gl" aria-hidden="true"></canvas>
          <div class="average-tag" aria-hidden="true"><span>Hold to name it</span></div>
        </div>
        <div class="average-bar" data-cursor="">
          <span class="average-bar-ask" id="average-ask">A website for a</span>
          <div class="average-briefs" role="group" aria-labelledby="average-ask">${BRIEFS.map((b) => `<button type="button" aria-pressed="${b === first}" data-id="${b.id}">${b.id}</button>`).join("")}</div>
          <button class="btn go average-all" type="button" aria-pressed="false">Show it named</button>
          ${CAN_FALL ? `<button class="btn average-fall" type="button">Fall in</button>` : ""}
        </div>
      </div>

      <div class="average-say" data-kick="own">
        <p class="sr">Safe is not a style.</p>
        ${SAY.map((line, i) => `<p class="average-say-line average-say-l${i}" aria-hidden="true">${[...line].map((c) => `<span class="average-say-ch${c === " " ? " average-say-sp" : ""}">${c === " " ? "&nbsp;" : c}</span>`).join("")}</p>`).join("")}
        <div class="average-say-body wrapx">
          <p>Describe a look and an agent gives you the middle of everything it has seen. Name one and it knows the type, the grid, the colours and what to leave out.</p>
          <p>So the atlas is a book of names: styles, elements, effects, and the many ways to build each. It is what a well-travelled designer has seen.</p>
          <p>It is not a menu, though. Read it, then think about your own product. The best answer is often on none of its pages.</p>
        </div>
      </div>
`;

    opening(el.querySelector(".open"));
    const blob = torch(el);
    six(el, blob.wake);
    statement(el);
  },
};

/* ------------------------------------------------------------------ six briefs, one page */

function six(el, wake) {
  const track = el.querySelector(".average-six"), stage = el.querySelector(".average-six-stage");
  const pages = [...el.querySelectorAll(".average-page")], asks = [...el.querySelectorAll(".average-asks p")];
  const above = el.querySelector(".average-six-a"), below = el.querySelector(".average-six-b");
  const proof = el.querySelector(".average-proof"), ease = gsap.parseEase("inOut");
  const move = (item, x, y, k = 1) => { item.style.transform = `translate(${x}px, ${y}px) scale(${k})`; };
  let cells, centre, cut;
  const title = proof?.querySelector(".average-s-h1"), cta = proof?.querySelector(".average-s-ctas .average-s-btn");

  function measure() {
    const W = stage.clientWidth, H = reduced ? innerHeight : stage.clientHeight;
    const gut = parseFloat(getComputedStyle(el.querySelector(".open")).paddingLeft);
    const cols = reduced && W < 300 ? 1 : H > W ? 2 : 3, rows = pages.length / cols;
    const top = reduced ? 0 : 84, gap = cols === 2 || H < 560 ? 14 : 24, label = W < 300 && cols === 2 ? 66 : W < 960 || H < 628 || cols === 2 ? 49 : 34;
    const ratio = cols === 2 ? .98 : .64;
    const w = Math.min((W - 2 * gut + gap) / cols - gap, reduced ? W : Math.max(100, ((H - top) / rows - label - gap) / ratio));
    const h = w * ratio, row = h + label + gap;
    const x0 = (W - cols * w - (cols - 1) * gap) / 2;
    const y0 = reduced ? 0 : top + (H - top - row * rows + gap) / 2;
    stage.style.setProperty("--page-w", w + "px");
    stage.style.setProperty("--page-h", h + "px");
    stage.classList.toggle("is-tall", cols === 2);
    if (reduced) stage.style.height = (row * rows - gap) + "px";
    cells = pages.map((page, i) => {
      const x = x0 + i % cols * (w + gap), y = y0 + Math.floor(i / cols) * row + label;
      const pitch = page.querySelector(".average-pitch");
      move(asks[i], x, y - label);
      if (reduced) move(page, x, y);
      return { x, y, w, h, left: pitch.offsetLeft, top: pitch.offsetTop, width: w * .54, height: w * .38 };
    });
    if (reduced) return;
    const width = Math.min(W * .8, (H - top) * .74, 640), height = width * 38 / 54;
    centre = { W, H, tall: cols === 2, x: (W - width) / 2, y: (H + top - height) / 2, width, height };
    above.style.bottom = H - centre.y + 16 + "px";
    below.style.top = centre.y + height + 24 + "px";
    const size = parseFloat(getComputedStyle(title).fontSize) * 54 / 7.2;
    const cy = title.offsetTop + title.offsetHeight / 2 + size * .09;
    cut = { cy, size, depth: proof.offsetHeight - H, dx: (W - cta.offsetWidth) / 2 - cta.offsetLeft, dy: cy + size * .166 - cta.offsetTop - cta.offsetHeight / 2 };
  }

  function apply(p) {
    const crop = sstep(.10, .29, p), open = sstep(.77, 1, p);
    const captions = sstep(.49, .57, p) * (1 - sstep(.77, .83, p));
    above.style.opacity = below.style.opacity = captions;
    stage.classList.toggle("is-aligned", p >= .56);
    stage.style.visibility = p >= 1 ? "hidden" : "";
    wake(p >= 1);
    pages.forEach((page, i) => {
      const c = cells[i], align = ease(Math.max(0, Math.min(1, (p - .30 - i * .013) / .19)));
      const peel = sstep(.57, .67, p - (pages.length - 1 - i) * .018);
      const w = c.w * .94, k = 1 + crop * (w / c.width - 1) + align * (centre.width - w) / c.width;
      const x = c.x + c.w / 2, y = c.y + c.h / 2;
      const cx = x + (centre.x + centre.width / 2 - x) * align;
      const cy = y + (centre.y + centre.height / 2 - y) * (align + (centre.tall ? (1 - align) * crop * .2 : 0));
      const left = c.left * crop, right = c.w - (c.w - c.left - c.width) * crop;
      const top = c.top * crop, bottom = c.h - (c.h - c.top - c.height) * crop;
      move(page, cx - (left + right) * k / 2, cy - (top + bottom) * k / 2, k);
      page.style.clipPath = `polygon(${left + c.width * Math.min(1, peel * 1.18)}px ${top}px,${right}px ${top}px,${right}px ${bottom}px,${left + c.width * Math.max(0, peel * 1.18 - .18)}px ${bottom}px)`;
      page.style.visibility = peel >= 1 ? "hidden" : "";
      asks[i].style.opacity = page.firstElementChild.style.opacity = 1 - sstep(.11, .23, p);
    });
    proof.style.visibility = p < .55 || p >= 1 ? "hidden" : "";
    if (p < .55 || p >= 1) return;
    const k = centre.width / cut.size * (1 - open) + open;
    const mid = centre.y + centre.height / 2, trim = cut.size * 19 / 54;
    move(proof, centre.W * (1 - k) / 2, (mid - cut.cy * centre.width / cut.size) * (1 - open), k);
    proof.style.clipPath = `inset(${(cut.cy - trim) * (1 - open)}px ${(centre.W - cut.size) * .5 * (1 - open)}px ${cut.depth + (centre.H - cut.cy - trim) * (1 - open)}px)`;
    proof.style.setProperty("--add", sstep(.61, .94, open));
    const travel = 1 - sstep(0, .8, open);
    move(cta, cut.dx * travel, cut.dy * travel);
  }

  if (reduced) {
    track.classList.add("is-still");
    measure(); wake(true);
    addEventListener("resize", measure);
    return;
  }
  measure(); apply(0);
  ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: (s) => apply(s.progress), onRefresh: (s) => { measure(); apply(s.progress); } });
}

/* ------------------------------------------------------------------ the blob */

// The type layer: the hidden named page's own layout, drawn once into a canvas (on load, fonts, resize). Canvas text
// has no font-variation-settings, so each word takes the nearest width keyword and is then fitted to its DOM box.
const WDTH = [[50, "ultra-condensed"], [62.5, "extra-condensed"], [75, "condensed"], [87.5, "semi-condensed"], [100, "normal"], [112.5, "semi-expanded"], [125, "expanded"], [150, "extra-expanded"]];
const axis = (fvs, tag) => { const m = new RegExp(`"${tag}"\\s+([\\d.]+)`).exec(fvs || ""); return m ? +m[1] : null; };
const stretchOf = (fvs) => { const w = axis(fvs, "wdth"); if (w == null) return "normal"; return WDTH.reduce((b, e) => (Math.abs(e[0] - w) < Math.abs(b[0] - w) ? e : b))[1]; };
const alphaOf = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return 1; const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? +p[3] : 1; };

function drawNamed(cv, root, dpr) {
  const R = root.getBoundingClientRect();
  cv.width = Math.max(1, Math.round(R.width * dpr)); cv.height = Math.max(1, Math.round(R.height * dpr));
  const x = cv.getContext("2d");
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, R.width, R.height);
  // Rules and pills: bone lines at half strength (they sit on a sky, not on black), the one lime button solid.
  for (const el of root.querySelectorAll("*")) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const L = r.left - R.left, T = r.top - R.top, rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2);
    if (alphaOf(cs.backgroundColor) > 0) { x.fillStyle = cs.backgroundColor; x.beginPath(); x.roundRect(L, T, r.width, r.height, rad); x.fill(); }
    const side = ["Top", "Right", "Bottom", "Left"].map((s) => (cs[`border${s}Style`] !== "none" ? parseFloat(cs[`border${s}Width`]) || 0 : 0));
    if (!side.some(Boolean)) continue;
    x.globalAlpha = 0.6;
    if (rad > 0 && side.every(Boolean)) {
      x.strokeStyle = cs.borderTopColor; x.lineWidth = side[0];
      x.beginPath(); x.roundRect(L + side[0] / 2, T + side[0] / 2, r.width - side[0], r.height - side[0], rad); x.stroke();
    } else {
      const col = ["borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor"];
      const rects = [[L, T, r.width, side[0]], [L + r.width - side[1], T, side[1], r.height], [L, T + r.height - side[2], r.width, side[2]], [L, T, side[3], r.height]];
      rects.forEach((q, i) => { if (side[i]) { x.fillStyle = cs[col[i]]; x.fillRect(...q); } });
    }
    x.globalAlpha = 1;
  }
  // Words, each where the DOM put it. Two passes: a soft dark shadow under all of them first (so the sky behind the
  // letters steps down and they read on the brightest arms), then the letters, so no shadow lands on a letter.
  const words = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n; (n = walk.nextNode()); ) {
    const cs = getComputedStyle(n.parentElement), size = parseFloat(cs.fontSize);
    const font = { font: `${cs.fontStyle} ${axis(cs.fontVariationSettings, "wght") ?? cs.fontWeight} ${size}px ${cs.fontFamily}`, stretch: stretchOf(cs.fontVariationSettings), ls: cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing, color: cs.color, size, vertical: cs.writingMode.startsWith("vertical") };
    const upper = cs.textTransform === "uppercase";
    for (const m of n.data.matchAll(/\S+/g)) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      const rr = range.getBoundingClientRect();
      if (rr.width < 1 || rr.height < 1) continue;
      words.push({ f: font, text: upper ? m[0].toUpperCase() : m[0], l: rr.left - R.left, t: rr.top - R.top, w: rr.width, h: rr.height });
    }
  }
  const put = (wd, dx) => {
    const f = wd.f;
    x.font = f.font; x.fontStretch = f.stretch; x.letterSpacing = f.ls;
    const m = x.measureText(wd.text), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent, w = m.width || 1;
    x.save();
    if (f.vertical) {
      // vertical-rl turned 180deg: reads bottom to top
      x.translate(wd.l + wd.w / 2 + dx, wd.t + wd.h / 2); x.rotate(-Math.PI / 2); x.scale(wd.h / w, 1);
      x.fillText(wd.text, -w / 2, (asc - desc) / 2);
    } else {
      x.translate(wd.l + dx, wd.t + (wd.h - asc - desc) / 2 + asc); x.scale(wd.w / w, 1);
      x.fillText(wd.text, 0, 0);
    }
    x.restore();
  };
  const FAR = 40000; // draw the shape far off the canvas and throw only its shadow back onto it
  x.fillStyle = "#000";
  for (const wd of words) {
    x.shadowColor = "rgba(2, 3, 12, 0.62)"; x.shadowOffsetX = FAR * dpr; x.shadowOffsetY = 0;
    x.shadowBlur = Math.max(12, Math.min(34, wd.f.size * 0.2)) * dpr;
    for (let i = wd.f.size < 30 ? 3 : 1; i--;) put(wd, -FAR); // small words need the sky darker behind them
  }
  x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetX = 0;
  for (const wd of words) { x.fillStyle = wd.f.color; put(wd, 0); }
}

function torch(el) {
  const ex = el.querySelector(".average-exhibit");
  const named = el.querySelector(".average-named");
  const ov = el.querySelector(".average-gl");
  const tag = el.querySelector(".average-tag");
  const svg = el.querySelector(".average-leaders");
  const notes = [...el.querySelectorAll(".average-note")];
  const allBtn = el.querySelector(".average-all");
  const fallBtn = el.querySelector(".average-fall");

  const geo = { top: 0, left: 0, w: 0, h: 0 };
  let px = -1, py = -1, on = false, seeded = false, fullR = 150;
  // The head springs after the pointer; each drop eases after the one before it, so a fast move leaves a liquid tail
  // that catches up and melts back in. open: 0 the pointer blob .. 1 the whole exhibit, a spring that may overshoot.
  const head = { x: 0, y: 0, vx: 0, vy: 0 };
  const drops = [{ x: 0, y: 0, f: 0.62, tau: 0.045 }, { x: 0, y: 0, f: 0.44, tau: 0.06 }, { x: 0, y: 0, f: 0.3, tau: 0.075 }];
  const vel = { x: 0, y: 0 };
  const open = { v: 0, dv: 0 };
  let held = false, pinned = false, wob = 0, U = null, box = null, tagA = -1;
  let tagW = 0, awake = false, born = 0; // the blob opens once the six pages have become this one

  const outDpr = () => Math.min(2, devicePixelRatio || 1);
  let typeCv = null, typeDpr = 1, rest = 1;
  const mid = { x: 0, y: 0 }; // the middle of the named page's headline
  function buildType() {
    // ~12 M px at most (a tall exhibit at 2x); the overlay copies it 1:1 when the ratios match
    typeDpr = Math.min(outDpr(), Math.sqrt((SHORT ? 4e6 : 12e6) / Math.max(1, geo.w * geo.h)));
    typeCv = typeCv || document.createElement("canvas");
    drawNamed(typeCv, named, typeDpr);
    const h = named.querySelector(".average-n-h1").getBoundingClientRect(), n = named.getBoundingClientRect();
    mid.x = geo.w / 2; mid.y = h.top - n.top + h.height * 0.55; rest = Math.min(1, fullR * 1.9 / geo.w);
  }

  function measure() {
    const r = ex.getBoundingClientRect();
    geo.top = r.top + scrollY; geo.left = r.left + scrollX; geo.w = r.width; geo.h = r.height;
    fullR = Math.max(120, Math.min(230, geo.w * 0.145));
    if (!seeded) {
      head.x = geo.w * 0.62; head.y = Math.min(geo.h * 0.3, innerHeight * 0.45);
      for (const d of drops) { d.x = head.x; d.y = head.y; }
      seeded = true;
    }
    tagW = tag.offsetWidth;
    placeNotes(r);
    buildType();
  }

  /* Leader lines: a dot on the tell, a diagonal to the label, then the label's own underline. */
  function placeNotes(er) {
    const NS = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", `0 0 ${er.width} ${er.height}`);
    svg.replaceChildren();
    const phone = er.width < 600;
    NOTES.forEach((n0, i) => {
      const n = phone ? { ...n0, ...n0.m } : n0;
      const a = ex.querySelector(`[data-note="${n.at}"]`);
      const label = notes[i];
      if (!a) return;
      const ar = a.getBoundingClientRect();
      const ax = ar.left - er.left + ar.width * n.ax, ay = ar.top - er.top + ar.height * n.ay;
      const lw = label.offsetWidth, lh = label.offsetHeight;
      // Flip to the other side when the label would leave the page.
      let dx = n.dx;
      if (dx > 0 && ax + dx + lw > er.width - 16) dx = -dx;
      else if (dx < 0 && ax + dx - lw < 16) dx = -dx;
      const left = dx < 0;
      const ky = ay + n.dy;
      // Keep the label inside the page's gutters (on a phone it may be wider than either side); the knee, where the
      // underline starts, moves with it to the label's end nearest the tell.
      const lx = Math.max(16, Math.min(er.width - 16 - lw, left ? ax + dx - lw : ax + dx));
      const nearL = Math.abs(ax - lx) <= Math.abs(ax - (lx + lw));
      const kx = nearL ? lx : lx + lw, ex2 = nearL ? lx + lw : lx;
      label.style.transform = `translate(${lx.toFixed(1)}px, ${(ky - lh - 2).toFixed(1)}px)`;
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "average-lead");
      g.innerHTML = `<circle cx="${ax}" cy="${ay}" r="4"/><path d="M${ax} ${ay} L${kx} ${ky} L${ex2} ${ky}"/>`;
      svg.append(g);
      const path = g.querySelector("path");
      const len = path.getTotalLength();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = reduced ? 0 : len;
      label._lead = g; label._len = len;
    });
  }

  /* Notes draw in as their tell scrolls into view. */
  const triggers = [];
  function wireNotes() {
    triggers.splice(0).forEach((t) => t.kill());
    if (reduced) { notes.forEach((n) => n.classList.add("is-in")); return; }
    const onset = el.querySelector(".average-on"); // the exhibit waits under the six until they have become it
    notes.forEach((label, i) => {
      const a = ex.querySelector(`[data-note="${NOTES[i].at}"]`);
      if (!a || !label._lead) return;
      const path = label._lead.querySelector("path"), dots = label._lead.querySelectorAll("circle");
      const tl = gsap.timeline({ paused: true })
        .fromTo(dots, { scale: 0.4, opacity: 0, transformOrigin: "center", transformBox: "fill-box" }, { scale: 1, opacity: 1, duration: 0.25, ease: "out" })
        .to(path, { strokeDashoffset: 0, duration: 0.45, ease: "out" }, 0.05)
        .add(() => label.classList.toggle("is-in", !tl.reversed()), 0.3);
      triggers.push(ScrollTrigger.create({
        start: () => Math.max(a.getBoundingClientRect().top + scrollY - innerHeight * 0.82, onset.getBoundingClientRect().top + scrollY + 30 + i * 45), end: "max",
        onEnter: () => tl.timeScale(1).play(),
        onLeaveBack: () => { label.classList.remove("is-in"); tl.timeScale(2.2).reverse(); },
      }));
    });
  }

  const relayout = () => { measure(); wireNotes(); ScrollTrigger.refresh(); };
  measure(); wireNotes();
  document.fonts?.ready.then(relayout);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(relayout, 150); });

  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { px = py = -1; });
  let warmed = false;
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    ov.style.visibility = on ? "" : "hidden";
    // the universe's sky links in idle time while this is on screen, so the fall never waits on a compile
    if (on && !warmed) { warmed = true; warm(["cosmos"]); }
  }, { rootMargin: "120px" }).observe(ex);

  /* Hold anywhere on the page: the blob swallows the whole exhibit. The button pins it open. */
  const setOpen = () => ex.classList.toggle("is-open", held || pinned);
  ex.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || fall.mode >= 2) return;
    held = true; setOpen();
    if (!reduced && open.v < 0.2) open.dv = -1.1; // a small squeeze before it swells
  });
  const release = () => {
    // the finger that fell lifts over the universe: its click must not land on a star there
    if (fall.gesture) { fall.gesture = false; swallowUntil = performance.now() + 450; }
    if (!held) return;
    held = false; setOpen();
    if (!reduced && !pinned) open.dv = Math.min(open.dv, -1.4); // answer the release at once, not after the spring wakes
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  let swallowUntil = 0;
  addEventListener("click", (e) => { if (performance.now() < swallowUntil) { e.preventDefault(); e.stopPropagation(); } }, true);
  // a long press on a phone is the hold, never a context menu
  ex.addEventListener("contextmenu", (e) => { if (held || fall.mode) e.preventDefault(); });
  allBtn.addEventListener("click", () => {
    pinned = !pinned;
    allBtn.setAttribute("aria-pressed", String(pinned));
    allBtn.classList.toggle("go", !pinned);
    allBtn.textContent = pinned ? "Back to average" : "Show it named";
    setOpen();
    if (!reduced && !pinned && !held) open.dv = Math.min(open.dv, -1.4);
  });

  // ---- another brief: the grey page changes its nouns, the named one says something else entirely
  const slop = ex.querySelector(".average-slop"), chips = [...el.querySelectorAll(".average-briefs button")];
  const strip = chips[0].parentElement, inStrip = (c) => strip.scrollTo({ left: c.offsetLeft - (strip.clientWidth - c.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" }); // only a phone on its side has to scroll them
  strip.scrollLeft = 1e4; // the chosen one is the last
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const b = BRIEFS.find((x) => x.id === chip.dataset.id);
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    const words = [...slop.querySelectorAll(".average-w")];
    el.querySelectorAll(".average-w").forEach((w) => { w.textContent = b.w[w.dataset.w]; });
    if (!reduced) gsap.fromTo(words, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: D.ui, ease: "out", stagger: 0.03, overwrite: true, clearProps: "transform,opacity" });
    named.innerHTML = namedPage(b);
    inStrip(chip);
    placeNotes(ex.getBoundingClientRect());
    wireNotes();
    buildType();
  }));

  // ---- the stage tile, and the copy of its pixels above the grey page
  // copier(cv, size): copies the pixels a tile just drew onto cv (a canvas over the viewport, above the page) and lays
  // the type over them with source-atop. size() is cv's CSS box; ta the type's alpha (it dissolves on the fall).
  const copier = (cv, size) => {
    let ctx = null, dirty = false;
    return (d, rect, ta = 1, page = [0, 0, 1]) => { // page: where the named page lies in rect, and its scale
      if (!d) { if (dirty) { ctx.clearRect(0, 0, cv.width, cv.height); dirty = false; } return; }
      const k = outDpr(), [cw, ch] = size(), W = Math.round(cw * k), H = Math.round(ch * k);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; dirty = false; }
      ctx ??= cv.getContext("2d");
      if (dirty) ctx.clearRect(0, 0, W, H); // all of it: nothing from the last frame can stay behind
      const s = k / d.dpr, top = d.canvas.height - d.y - d.h;
      ctx.drawImage(d.canvas, d.x, top, d.w, d.h, d.x * s, top * s, d.w * s, d.h * s);
      dirty = true;
      if (!typeCv || !rect || ta <= 0.003) return;
      // The type over the sky, only where the sky was drawn (source-atop keeps the blob's own edge and alpha).
      // Whole-pixel offset and a 1:1 scale when the ratios match, so the letters stay as sharp as the DOM's.
      const f = k / typeDpr * page[2], ox = Math.round((rect.left + page[0]) * k), oy = Math.round((rect.top + page[1]) * k);
      let x0 = Math.floor(d.x * s), y0 = Math.floor(top * s), x1 = Math.ceil((d.x + d.w) * s), y1 = Math.ceil((top + d.h) * s);
      x0 = Math.max(x0, ox); y0 = Math.max(y0, oy); x1 = Math.min(x1, ox + typeCv.width * f); y1 = Math.min(y1, oy + typeCv.height * f);
      if (x1 <= x0 || y1 <= y0) return;
      ctx.globalCompositeOperation = "source-atop"; ctx.globalAlpha = ta; ctx.imageSmoothingQuality = "high";
      ctx.drawImage(typeCv, (x0 - ox) / f, (y0 - oy) / f, (x1 - x0) / f, (y1 - y0) / f, x0, y0, x1 - x0, y1 - y0);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    };
  };
  // At rest the blob holds the whole named page, small enough to see at once; as it opens the page grows to full size.
  const small = () => {
    const k = Math.min(1, Math.max(0, open.v)), z = rest + (1 - rest) * k;
    return [(head.x - mid.x * z) * (1 - k), (head.y - mid.y * z) * (1 - k), z];
  };
  let rect = null;
  const copy = copier(ov, () => [view.w, view.h]);
  // Both tiles below run one clock, so handing the frame from one to the other shows the same picture.
  const t0 = performance.now();
  const exTile = tile(ex, "galaxy-blob", {
    start: t0,
    uniforms: () => U,
    box: (r) => { rect = r; return box && { left: r.left + box[0], top: r.top + box[1], right: r.left + box[2], bottom: r.top + box[3] }; },
    after: (d) => copy(d, rect, reduced ? (fall.mode >= 2 ? 0 : 1 - fall.c) : 1, small()), // calm mode: the type fades as the charge
  });

  /* ---- the fall. A long hold: once the blob has swallowed the exhibit, a charge builds (the galaxy pushes in and
     spills out of the exhibit over the whole screen; let go and it springs back). When it is full you fall: the
     camera rushes into the galaxy, its light passes, stars streak, and under that full-screen sky the page jumps to
     the universe, whose camera arrives from far back while the dive crossfades into it on the same canvas.
     The fall draws on its own viewport-sized tile (the same shader) so it can leave the exhibit's box; until the jump
     its pixels are copied onto .average-dive above the page, after it the stage shows them itself. */
  const CHARGE = 1.3, DIVE = 1.05, ARRIVE = 1.7; // s
  const fall = { gesture: false, mode: 0, c: 0, cs: 0, d: 0, a: 0, wt: 0, auto: false, kb: false, heldAt: 0, jumpAt: 0, V: null, uni: null };
  // mode: 0 idle, 1 charging, 2 diving (still over the average), 3 jumped (waiting for the universe's first frame), 4 arriving
  const dive = document.createElement("canvas");
  dive.className = "average-dive"; dive.setAttribute("aria-hidden", "true");
  document.body.append(dive);
  let DU = null, dbox = null, vr = { width: view.w, height: view.h };
  const dcopy = copier(dive, () => [vr.width, vr.height]);
  const diveTile = tile(dive, "galaxy-blob", {
    start: t0,
    uniforms: () => DU,
    box: (r) => { vr = r; if (DU) { DU.CSSZ[0] = r.width; DU.CSSZ[1] = r.height; } return dbox; },
    after: (d) => (fall.mode < 3 ? dcopy(d, { left: geo.left, top: geo.top - view.y }, reduced ? 0 : 1 - sstep(0, 0.3, fall.cs)) : dcopy(null)),
  });
  diveTile.pause(true);
  ex.__fall = fall; // for checks
  const gl = !ex.classList.contains("no-gl");

  onFrame((now, dtMs) => {
    if (!on || !gl) return;
    const dt = Math.min(0.05, Math.max(0.001, dtMs / 1000)), t = now / 1000;
    const top = geo.top - view.y; // the page never scrolls sideways
    const mx = px - geo.left, my = py - top;
    const inside = px >= 0 && mx >= 0 && mx <= geo.w && my >= 0 && my <= geo.h;
    const v0 = Math.max(0, -top), v1 = Math.max(v0 + 1, Math.min(geo.h, view.h - top)); // rows on screen
    let tx, ty;
    if (inside) { tx = mx; ty = my; }
    else {
      // Never dead: drift on a slow figure through the visible part of the page.
      tx = geo.w * (0.5 + 0.34 * Math.sin(t * 0.41) + 0.08 * Math.sin(t * 1.13));
      ty = (v0 + v1) / 2 + (v1 - v0) * 0.28 * Math.sin(t * 0.67 + 1.3);
    }
    const want = held || pinned || fall.auto || fall.mode >= 2 ? 1 : 0;
    born = reduced ? 1 : born + ((awake ? 1 : 0) - born) * (1 - Math.exp(-dt / (awake ? 0.22 : 0.05)));
    if (!awake && born < 0.02) { box = [0, 0, 0, 0]; if (tagA !== 0) { tagA = 0; tag.style.opacity = "0"; } return; }
    const baseR = fullR * born;
    if (reduced) {
      // Still: the blob sits where the pointer is, a plain reveal, no wobble, no tail, no swell.
      if (inside) { head.x = tx; head.y = ty; }
      for (const d of drops) { d.x = head.x; d.y = head.y; }
      vel.x = vel.y = 0; open.v = want; open.dv = 0; wob = 0;
    } else {
      // Springs, sub-stepped at 240 Hz so a long frame cannot blow them up.
      const K = inside ? 300 : 14, C = 2 * Math.sqrt(K) * (inside ? 0.6 : 1);
      const grow = want > open.v;
      const Ko = want ? 48 : 72, Co = 2 * Math.sqrt(Ko) * (want ? 0.5 : 0.9);
      const n = Math.ceil(dt * 240), h = dt / n;
      for (let i = 0; i < n; i++) {
        head.vx += (K * (tx - head.x) - C * head.vx) * h; head.vy += (K * (ty - head.y) - C * head.vy) * h;
        head.x += head.vx * h; head.y += head.vy * h;
        open.dv += (Ko * (want - open.v) - Co * open.dv) * h; open.v += open.dv * h;
      }
      if (!grow && open.v < -0.1) { open.v = -0.1; open.dv = Math.max(0, open.dv); }
      let prev = head;
      for (const d of drops) { const a = 1 - Math.exp(-dt / d.tau); d.x += (prev.x - d.x) * a; d.y += (prev.y - d.y) * a; prev = d; }
      const a = 1 - Math.exp(-dt / 0.06);
      vel.x += (head.vx - vel.x) * a; vel.y += (head.vy - vel.y) * a;
    }
    const speed = Math.hypot(vel.x, vel.y);
    const e = open.v, e01 = Math.min(1, Math.max(0, e));
    // wobble: a little always (never a circle), more with speed, most while it swells or shrinks
    const wobWant = reduced ? 0 : Math.min(64, baseR * 0.075 + Math.min(16, speed * 0.006) + Math.abs(open.dv) * 16 * (0.3 + e01));
    wob += (wobWant - wob) * (1 - Math.exp(-dt / 0.08));
    // the radius that covers everything on screen from the head, with room for the wobble and the rim's lens
    const far = Math.hypot(Math.max(head.x, geo.w - head.x), Math.max(head.y - v0, v1 - head.y));
    const cover = far + 30 + 1.6 * wob;
    const r0 = e >= 0 ? baseR + (cover - baseR) * e : baseR * (1 + e);
    const full = r0 - 1.6 * wob > far + 14 ? 1 : 0;
    const st = reduced ? 0 : Math.min(0.55, speed / 2800) * (1 - e01);
    const dir = speed > 1 ? [vel.x / speed, vel.y / speed] : [1, 0];
    const fade = 1 - e01; // the tail melts into the swell
    const B = drops.map((d) => [d.x, d.y, Math.max(1, baseR * d.f * fade), 0]);
    // the galaxy: centred on the rows on screen with a little scroll parallax, nudged against the blob for depth
    const midY = (v0 + v1) / 2, gcx = geo.w * 0.54, gcy = midY + (geo.h / 2 - midY) * 0.3;
    const gx = gcx - (head.x - gcx) * 0.035, gy = gcy - (head.y - gcy) * 0.035;
    U = {
      CSSZ: [geo.w, geo.h], B0: [head.x, head.y, Math.max(1, r0), 0], B1: B[0], B2: B[1], B3: B[2],
      STR: [dir[0], dir[1], st], WOB: wob, OPEN: e01, FULL: full,
      GC: [gx, gy], GS: Math.max(geo.w, view.h) * 0.36, ZC: [head.x, head.y], ZOOM: 1 + 0.16 * Math.min(1.15, Math.max(0, e)),
      PAR: [-(head.x - gcx) * 0.06, -(head.y - gcy) * 0.06],
      FR: NOFR, SPILL: 0, GF: 1, WC: [0, 0], WARP: [0, 0],
    };
    // the scissor: the shape's bounds plus the rim's spill, or everything once it covers the screen
    if (full) box = null;
    else {
      const m = 48 + 1.6 * wob + st * r0;
      let x0 = head.x - r0 * (1 + st) - m, y0 = head.y - r0 * (1 + st) - m, x1 = head.x + r0 * (1 + st) + m, y1 = head.y + r0 * (1 + st) + m;
      for (const b of B) { x0 = Math.min(x0, b[0] - b[2] - m); y0 = Math.min(y0, b[1] - b[2] - m); x1 = Math.max(x1, b[0] + b[2] + m); y1 = Math.max(y1, b[1] + b[2] + m); }
      box = [x0, y0, x1, y1];
    }
    // the style's name rides the blob's lower right edge and fades as it opens
    const ta = Math.max(0, 1 - e01 * 3) * born;
    tag.style.transform = `translate3d(${Math.min(geo.w - tagW - 4, head.x + baseR * 0.7).toFixed(1)}px, ${(head.y + baseR * 0.72).toFixed(1)}px, 0)`;
    if (Math.abs(ta - tagA) > 0.004) { tagA = ta; tag.style.opacity = ta.toFixed(3); }
  });

  /* ---- the fall, per frame (after the blob's frame, so U is this frame's) */
  let usingDive = false, diveVis = false, pinA = -1;
  const showDive = (v) => { if (v !== diveVis) { diveVis = v; dive.style.visibility = v ? "visible" : "hidden"; } };
  const setPin = (v) => { if (!fall.uni || (v < 1 && Math.abs(v - pinA) < 0.004)) return; pinA = v; fall.uni.pin.style.opacity = v >= 1 ? "" : v.toFixed(3); };

  function commit() {
    fall.mode = 2; fall.d = 0; fall.gesture = held;
    lenis.stop(); // no wheel or touch scroll fights the fall; the jump below is forced
    fall.uni = document.getElementById("universe")?.__arrive ?? null;
    const at = fall.uni?.at();
    // where the universe's core will sit when its camera starts in: the dive turns towards it
    fall.V = at && at[0] > 0 && at[0] < view.w && at[1] > 0 && at[1] < view.h ? [at[0], at[1]] : [view.w / 2, view.h / 2];
    if (reduced) dive.style.opacity = "0";
  }
  function jump(now) {
    const uni = document.getElementById("universe");
    if (uni) { lenis.scrollTo(uni.getBoundingClientRect().top + view.y, { immediate: true, force: true }); view.y = lenis.scroll; }
    fall.mode = 3; fall.jumpAt = now;
    pinA = -1; setPin(0);
    if (fall.uni) fall.uni.v = 1;
    // From here nothing sits above the stage but the universe's own layer (faded out), so the stage shows the dive
    // itself and the crossfade into the sky happens on one canvas.
    diveTile.front(); dive.style.opacity = ""; showDive(false);
  }
  function finish() {
    diveTile.pause(true); diveTile.alpha(1); usingDive = false; exTile.pause(false);
    if (fall.uni) { fall.uni.v = 0; setPin(1); }
    const kb = fall.kb, uni = fall.uni;
    Object.assign(fall, { mode: 0, c: 0, cs: 0, d: 0, a: 0, auto: false, kb: false, heldAt: 0, uni: null });
    // the average is calm again when you scroll back up to it
    held = false; open.v = 0; open.dv = 0;
    if (pinned) { pinned = false; allBtn.setAttribute("aria-pressed", "false"); allBtn.classList.add("go"); allBtn.textContent = "Show it named"; }
    setOpen();
    lenis.start();
    if (kb) uni?.pin.querySelector(".uni-rail button")?.focus({ preventScroll: true });
  }

  fallBtn?.addEventListener("click", (e) => {
    if (fall.mode >= 2) return;
    if (!gl) { const uni = document.getElementById("universe"); if (uni) lenis.scrollTo(uni, { duration: 1.2 }); return; }
    fall.auto = true; fall.kb = e.detail === 0; // a keyboard press: focus follows to the universe
    setOpen();
  });

  onFrame((now, dtMs) => {
    if (!gl) return;
    const F = fall;
    if (!F.mode && !F.cs && !held && !F.auto) return;
    const dt = Math.min(0.05, Math.max(0.001, dtMs / 1000));
    if (F.mode <= 1) {
      // The charge: only once the blob holds the whole exhibit, and only while held (or asked for by the button).
      const holding = (held || F.auto) && on;
      if (!holding) F.heldAt = 0; else if (!F.heldAt) F.heldAt = now;
      const go = CAN_FALL && holding && now - F.heldAt > (F.auto ? 450 : 650) && (reduced || open.v > 0.85);
      F.c = go ? Math.min(1, F.c + dt / (F.auto ? 1.0 : CHARGE)) : Math.max(0, F.c - dt / 0.4);
      if (!holding) F.auto = false;
      if (F.c >= 1) commit();
    }
    // the shown charge eases after the real one, and keeps rising through the dive
    F.cs = reduced ? F.c : F.cs + ((F.mode >= 2 ? 1 : F.c) - F.cs) * (1 - Math.exp(-dt / 0.11));
    if (F.mode <= 1) { if (F.c <= 0 && F.cs < 0.002) F.cs = 0; F.mode = F.cs > 0 ? 1 : 0; }

    if (F.mode === 2) { F.d = Math.min(1, F.d + dt / (reduced ? 0.2 : DIVE)); if (reduced) dive.style.opacity = F.d.toFixed(3); }
    else if (F.mode === 3) {
      // the universe's sky has drawn a real frame (its program linked, its tile on screen): start the arrival
      const sky = document.querySelector("#universe .uni-sky");
      if (drewAt(sky) > F.jumpAt || now - F.jumpAt > 1500) { F.mode = 4; F.a = 0; }
    } else if (F.mode === 4) F.a = Math.min(1, F.a + dt / (reduced ? 0.35 : ARRIVE));

    // which tile shows the sky: the exhibit's own, or the fall's
    const want = F.mode >= 2 || (!reduced && F.cs > 0);
    if (want !== usingDive) {
      usingDive = want;
      diveTile.pause(!want);
      if (want) diveTile.front();
      exTile.pause(want && !reduced);
    }
    if (reduced && F.mode === 2) exTile.pause(false);
    showDive(usingDive && F.mode < 3);

    if (usingDive) {
      // The exhibit's uniforms moved into viewport space, then the charge and the dive on top.
      const ox = geo.left, oy = geo.top - view.y, vw = vr.width, vh = vr.height;
      const g = reduced ? 0 : sstep(0, 0.45, F.cs);
      const hx = U.B0[0] + ox, hy = U.B0[1] + oy, wob = U.WOB;
      const farV = Math.hypot(Math.max(hx, vw - hx), Math.max(hy, vh - hy));
      const r0 = U.B0[2], r0d = r0 + Math.max(0, farV + 30 + 1.6 * wob - r0) * g;
      const d = F.d, dz = reduced ? 0 : d;
      // The charge turns the camera towards the galaxy (on a phone it may sit low or off screen) and aims the push
      // just off its core; the dive then turns towards where the universe's core will appear.
      const face = reduced ? 0 : sstep(0, 1, F.cs) * 0.85;
      const gc = [U.GC[0] + ox, U.GC[1] + oy];
      const gcv = [gc[0] + (vw * 0.5 - gc[0]) * face, gc[1] + (vh * 0.52 - gc[1]) * face];
      const aim = [gcv[0] + U.GS * 0.22, gcv[1] - U.GS * 0.08];
      const zc0 = [hx + (aim[0] - hx) * face, hy + (aim[1] - hy) * face];
      const turn = sstep(0, 0.7, dz), V = F.V ?? zc0;
      const zc = [zc0[0] + (V[0] - zc0[0]) * turn, zc0[1] + (V[1] - zc0[1]) * turn];
      const warpC = reduced ? 0 : 0.3 * F.cs * F.cs;
      const spd = reduced ? 0 : (0.12 * F.cs + 1.5 * dz * dz) * (F.mode >= 3 ? (F.mode === 4 ? (1 - F.a) * (1 - F.a) : 1) : 1);
      F.wt += spd * dt;
      const t = (B) => [B[0] + ox, B[1] + oy, B[2], 0];
      const full = F.mode >= 2 || r0d - 1.6 * wob > farV + 14 ? 1 : 0;
      DU = {
        CSSZ: [vw, vh], B0: [hx, hy, Math.max(1, r0d), 0], B1: t(U.B1), B2: t(U.B2), B3: t(U.B3),
        STR: U.STR, WOB: wob, OPEN: U.OPEN, FULL: full,
        GC: gcv, GS: U.GS, ZC: zc,
        ZOOM: reduced ? U.ZOOM : U.ZOOM * (1 + 0.45 * Math.pow(F.cs, 1.6)) * Math.pow(28, Math.pow(dz, 2.2)),
        PAR: U.PAR,
        FR: F.mode >= 2 ? NOFR : [ox, oy, ox + geo.w, oy + geo.h], SPILL: g * (Math.hypot(vw, vh) + 60),
        GF: 1 - sstep(0.28, 0.72, dz), WC: zc, WARP: [warpC + (1 - warpC) * sstep(0, 0.5, dz), F.wt],
      };
      // the scissor: the blob's square cut to the spilling frame, or all of it once it covers the screen
      if (full) dbox = null;
      else {
        const R = (r0d + 1.6 * wob) * (1 + U.STR[2]) + 48, sp = DU.SPILL + 40;
        dbox = { left: Math.max(hx - R, ox - sp), top: Math.max(hy - R, oy - sp), right: Math.min(hx + R, ox + geo.w + sp), bottom: Math.min(hy + R, oy + geo.h + sp) };
      }
      if (F.mode === 4) {
        // the arrival: the dive crossfades into the universe's sky while its camera comes in, then its own layer
        const e = 1 - F.a;
        if (F.uni) F.uni.v = reduced ? 0 : e * e * e;
        diveTile.alpha(1 - sstep(0, 0.4, F.a));
        setPin(sstep(reduced ? 0.2 : 0.3, reduced ? 1 : 0.75, F.a));
      }
    }
    if (F.mode === 2 && F.d >= 1) jump(now);
    else if (F.mode === 4 && F.a >= 1) finish();
  });

  return { wake: (v) => { awake = v; } };
}

/* ------------------------------------------------------------------ the verdict */

function statement(el) {
  const box = el.querySelector(".average-say");
  const lines = [...box.querySelectorAll(".average-say-line")];
  if (reduced) return;

  // Lines drift against each other with scroll position; letters stretch with scroll speed.
  lines.forEach((l, i) => {
    gsap.fromTo(l, { xPercent: i % 2 ? 6 : -6 }, { xPercent: i % 2 ? -6 : 6, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
  });

  let on = false;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: "80px" }).observe(box);
  const chars = lines.map((l, i) => {
    const row = [...l.children].map((g) => ({ g, v: 0, lv: -1 }));
    return i === 1 ? row.reverse() : row;
  });
  const all = chars.flat();
  all.forEach((c, i) => { c.lag = i / all.length; });
  function measure() {
    chars.forEach((row, i) => {
      for (const c of row) c.width = c.g.offsetWidth * (i === 1 ? -1 : 1);
    });
  }
  measure();
  document.fonts.ready.then(measure);
  addEventListener("resize", measure);
  let sv = 0, sk = 0, lsk = 0;
  onFrame((now, dt) => {
    if (!on) return;
    const vel = lenis.velocity || 0;
    const want = Math.min(1, Math.max(0, (Math.abs(vel) - 0.6) / 16));
    sv += (want - sv) * (want > sv ? 0.3 : 0.06);
    // Lean into the direction of travel.
    const wsk = Math.max(-1, Math.min(1, vel / 30));
    sk += (wsk - sk) * 0.12;
    if (Math.abs(sk - lsk) > 0.004) { lsk = sk; for (const l of lines) l.style.setProperty("--sk", (-sk * 9).toFixed(2) + "deg"); }
    for (const row of chars) {
      let offset = 0;
      for (const c of row) {
        const tau = (sv > c.v ? 40 : 260) + c.lag * 220;
        c.v += (sv - c.v) * (1 - Math.exp(-Math.max(dt, 1) / tau));
        const stretch = .56 * c.v;
        const shift = offset + c.width * stretch / 2;
        offset += c.width * stretch;
        if (Math.abs(c.v - c.lv) < .003 && Math.abs(shift - c.shift) < .2) continue;
        c.lv = c.v; c.shift = shift;
        c.g.style.transform = `translateX(${shift.toFixed(2)}px) scale(${(1 + stretch).toFixed(3)}, ${(1 - .14 * c.v).toFixed(3)})`;
      }
    }
  });
}
