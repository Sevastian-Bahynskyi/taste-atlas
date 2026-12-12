// The average (Builder D): A01 the blob over the average, T04 velocity statement.
// A01: a generic AI landing page in dead grey; the pointer is a living blob, and inside it a galaxy, with the same page
// rebuilt as Kinetic Typography floating on it. Hold and the blob swallows the whole exhibit.
// The blob and the galaxy are one stage tile (galaxy-blob.frag). The stage canvas sits under the page, so each frame
// the drawn pixels are copied onto a canvas above the grey page, and the type (drawn once from the hidden named page's
// layout) is laid over them with source-atop, so it is cut to the blob's exact shape. No DOM mask, clip or filter changes.
import "./average.css";
import { gsap, ScrollTrigger, onFrame, lenis, reduced, view } from "../lib/motion.js";
import { tile } from "../lib/stage.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* Slop tells, pinned to the grey page. ax/ay: point on the anchor (0..1); dx/dy: label offset from it (px). */
/* m: the same note on a phone, where the page is one column and each label gets its own line of air in it. */
const NOTES = [
  { at: "nav", ax: 1, ay: 0.5, dx: 64, dy: 52, m: { ax: 0.18, ay: 1, dx: 24, dy: 46 }, text: "Glass pill nav. Blur as decoration." },
  { at: "eyebrow", ax: 0, ay: 0.5, dx: -96, dy: -46, m: { ax: 0.04, ay: 0, dx: 28, dy: -18 }, text: "Eyebrow label. Centred everything." },
  { at: "grad", ax: 1, ay: 0.55, dx: 96, dy: 44, m: { ax: 0.5, ay: 0.96, dx: -24, dy: 40 }, text: "Gradient text. Emphasis on autopilot." },
  { at: "purple", ax: 0, ay: 0.6, dx: -112, dy: 64, m: { ax: 0.08, ay: 0, dx: 24, dy: -18 }, text: "Purple gradient. Every model's first colour." },
  { at: "cards", ax: 0.92, ay: 0, dx: 40, dy: -46, m: { ax: 0.88, ay: 0, dx: -24, dy: -22 }, text: "Three identical cards. Why three?" },
  { at: "badge", ax: 1, ay: 0.5, dx: 96, dy: -30, m: { ax: 1, ay: 0.5, dx: 64, dy: -36 }, text: "“AI-powered”. A badge, not a reason." },
];

const ICON = {
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  team: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5M15 14.6c2.6-.3 5 1.3 5.6 4.4"/></svg>',
  plug: '<svg viewBox="0 0 24 24"><path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 2c.6 4.8 2.7 7.2 8 8-5.3.8-7.4 3.2-8 8-.6-4.8-2.7-7.2-8-8 5.3-.8 7.4-3.2 8-8z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
};

function slopPage() {
  const card = (icon, h, p) => `<div class="average-s-card"><span class="average-s-ico">${ICON[icon]}</span><h4>${h}</h4><p>${p}</p></div>`;
  return `
    <div class="average-s-wrap">
      <nav class="average-s-nav" data-note="nav">
        <span class="average-s-logo"><i></i>Flowly</span>
        <span class="average-s-links"><span>Product</span><span>Features</span><span>Pricing</span><span>Log in</span></span>
        <span class="average-s-btn average-s-sm">Get started</span>
      </nav>
      <div class="average-s-hero">
        <span class="average-s-pill" data-note="eyebrow"><b>${ICON.spark}New</b>Now with AI <em>&rarr;</em></span>
        <p class="average-s-h1">Supercharge your <span class="average-s-grad" data-note="grad">workflow</span></p>
        <p class="average-s-sub">The all-in-one platform that helps teams do more, faster, together.</p>
        <div class="average-s-ctas"><span class="average-s-btn" data-note="purple">Get started free</span><span class="average-s-ghost">${ICON.play}Watch demo</span></div>
        <p class="average-s-trust">Trusted by 10,000+ teams worldwide</p>
      </div>
      <div class="average-s-cards" data-note="cards">
        ${card("bolt", "Lightning fast", "Experience blazing-fast performance that scales with your needs.")}
        ${card("team", "Built for teams", "Collaborate effortlessly with powerful tools designed for modern teams.")}
        ${card("plug", "Seamless integrations", "Connect with all your favourite tools in just a few clicks.")}
      </div>
      <div class="average-s-bento">
        <div class="average-s-tile average-s-big">
          <span class="average-s-badge" data-note="badge">${ICON.spark}AI-powered</span>
          <h4>Your AI copilot for everything</h4>
          <p>Smart insights that help you make better decisions, faster.</p>
          <div class="average-s-bars">${[38, 52, 44, 66, 58, 80, 72, 94].map((h) => `<i style="height:${h}%"></i>`).join("")}</div>
        </div>
        <div class="average-s-tile"><b class="average-s-num">10x</b><span>faster workflows</span></div>
        <div class="average-s-tile"><b class="average-s-num">99.9%</b><span>uptime guaranteed</span></div>
        <div class="average-s-tile"><b class="average-s-num">24/7</b><span>world-class support</span></div>
        <div class="average-s-tile"><b class="average-s-num">50+</b><span>native integrations</span></div>
        <div class="average-s-tile average-s-logos"><span>Loved by teams at</span><div>${"<i></i>".repeat(6)}</div></div>
      </div>
    </div>`;
}

function namedPage() {
  return `
    <div class="average-n-top">
      <span class="average-n-logo">Flowly</span>
      <span class="average-n-links"><span>What it does</span><span>Price</span><span>Log in</span><span class="average-n-out">Try it</span></span>
    </div>
    <p class="average-n-h1"><span>Your workflow,</span><span>minus the</span><span>adjectives.</span></p>
    <div class="average-n-row">
      <p class="average-n-sub">One sentence about what it does. Written by someone who knows.</p>
      <div class="average-n-ctas"><span class="average-n-go">Try it</span><span class="average-n-see">See it work</span></div>
      <p class="average-n-spec">Named: Kinetic Typography<br>Bone on deep space, one lime<br>Anybody + Geist Mono</p>
    </div>
    <div class="average-n-cards">
      <div class="average-n-c1"><b>0.2<small>s</small></b><span>Prompt to first draft. Measured on a 2020 laptop, not promised.</span></div>
      <div class="average-n-c2"><b>Teams</b><span>Twelve people, one doc, no meeting about the doc.</span></div>
      <div class="average-n-c3"><span>Plugs into</span><ol><li>Slack</li><li>Linear</li><li>GitHub</li><li>Figma</li></ol></div>
    </div>
    <div class="average-n-foot"><b>99.9</b><span>% up over the last 90 days. The number, not the adjective.</span></div>`;
}

export default {
  id: "average",
  mount(el, atlas) {
    const SAY = ["A MENU", "IS NOT", "TASTE"];

    el.innerHTML = `
      <header class="average-head wrapx">
        <h2 class="average-title kick">The average<br>has a name.</h2>
        <div class="average-lede">
          <p>Move the blob. Same content, rebuilt in a named style.</p>
          <p class="average-hint">Hold anywhere on the page to open all of it.</p>
        </div>
      </header>

      <div class="average-exhibit" data-cursor="Light it" role="img" aria-label="A generic AI-made landing page in grey. Under the blob a galaxy opens, and the same page is rebuilt on it as Kinetic Typography.">
        <div class="average-slop" aria-hidden="true">${slopPage()}</div>
        <svg class="average-leaders" aria-hidden="true"></svg>
        <ul class="average-notes" aria-label="What makes it generic">
          ${NOTES.map((n, i) => `<li class="average-note" data-i="${i}"><span>${esc(n.text)}</span></li>`).join("")}
        </ul>
        <div class="average-named" aria-hidden="true">${namedPage()}</div>
        <canvas class="average-gl" aria-hidden="true"></canvas>
        <div class="average-tag" aria-hidden="true"><span>Kinetic Typography</span></div>
      </div>
      <div class="average-under wrapx">
        <p>Grey is not taste.</p>
        <button class="btn average-all" type="button" aria-pressed="false" data-cursor="Name it">Show all of it</button>
      </div>

      <div class="average-say" data-kick="own">
        <p class="sr">A menu is not taste.</p>
        ${SAY.map((line, i) => `<p class="average-say-line average-say-l${i}" aria-hidden="true">${[...line].map((c) => `<span class="average-say-ch${c === " " ? " average-say-sp" : ""}">${c === " " ? "&nbsp;" : c}</span>`).join("")}</p>`).join("")}
        <div class="average-say-body wrapx">
          <p>Atlas pages are what a well-travelled designer has seen. Not a checklist.</p>
          <p>Read them, then think about this product. The answer is often not on any page.</p>
          <p>The ★ marks are a compass for new ideas, not a list to repeat.</p>
        </div>
      </div>
`;

    torch(el);
    statement(el);
  },
};

/* ------------------------------------------------------------------ A01 the blob */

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
    x.shadowBlur = Math.max(6, Math.min(34, wd.f.size * 0.2)) * dpr;
    put(wd, -FAR);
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

  const geo = { top: 0, left: 0, w: 0, h: 0 };
  let px = -1, py = -1, on = false, seeded = false, baseR = 150;
  // The head springs after the pointer; each drop eases after the one before it, so a fast move leaves a liquid tail
  // that catches up and melts back in. open: 0 the pointer blob .. 1 the whole exhibit, a spring that may overshoot.
  const head = { x: 0, y: 0, vx: 0, vy: 0 };
  const drops = [{ x: 0, y: 0, f: 0.62, tau: 0.045 }, { x: 0, y: 0, f: 0.44, tau: 0.06 }, { x: 0, y: 0, f: 0.3, tau: 0.075 }];
  const vel = { x: 0, y: 0 };
  const open = { v: 0, dv: 0 };
  let held = false, pinned = false, wob = 0, U = null, box = null, tagA = -1;

  const outDpr = () => Math.min(2, devicePixelRatio || 1);
  let typeCv = null, typeDpr = 1;
  function buildType() {
    // ~12 M px at most (a tall exhibit at 2x); the overlay copies it 1:1 when the ratios match
    typeDpr = Math.min(outDpr(), Math.sqrt(12e6 / Math.max(1, geo.w * geo.h)));
    typeCv = typeCv || document.createElement("canvas");
    drawNamed(typeCv, named, typeDpr);
  }

  function measure() {
    const r = ex.getBoundingClientRect();
    geo.top = r.top + scrollY; geo.left = r.left + scrollX; geo.w = r.width; geo.h = r.height;
    baseR = Math.max(110, Math.min(170, geo.w * 0.105));
    if (!seeded) {
      head.x = geo.w * 0.62; head.y = Math.min(geo.h * 0.3, innerHeight * 0.45);
      for (const d of drops) { d.x = head.x; d.y = head.y; }
      seeded = true;
    }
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
    notes.forEach((label, i) => {
      const a = ex.querySelector(`[data-note="${NOTES[i].at}"]`);
      if (!a || !label._lead) return;
      const path = label._lead.querySelector("path"), dots = label._lead.querySelectorAll("circle");
      const tl = gsap.timeline({ paused: true })
        .fromTo(dots, { scale: 0.4, opacity: 0, transformOrigin: "center", transformBox: "fill-box" }, { scale: 1, opacity: 1, duration: 0.25, ease: "out" })
        .to(path, { strokeDashoffset: 0, duration: 0.45, ease: "out" }, 0.05)
        .add(() => label.classList.toggle("is-in", !tl.reversed()), 0.3);
      triggers.push(ScrollTrigger.create({
        trigger: a, start: "top 82%",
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
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    ov.style.visibility = on ? "" : "hidden";
  }, { rootMargin: "120px" }).observe(ex);

  /* Hold anywhere on the page: the blob swallows the whole exhibit. The button pins it open. */
  const setOpen = () => ex.classList.toggle("is-open", held || pinned);
  ex.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    held = true; setOpen();
    if (!reduced && open.v < 0.2) open.dv = -1.1; // a small squeeze before it swells
  });
  const release = () => {
    if (!held) return;
    held = false; setOpen();
    if (!reduced && !pinned) open.dv = Math.min(open.dv, -1.4); // answer the release at once, not after the spring wakes
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  allBtn.addEventListener("click", () => {
    pinned = !pinned;
    allBtn.setAttribute("aria-pressed", String(pinned));
    allBtn.classList.toggle("go", pinned);
    allBtn.textContent = pinned ? "Back to the average" : "Show all of it";
    setOpen();
    if (!reduced && !pinned && !held) open.dv = Math.min(open.dv, -1.4);
  });

  // ---- the stage tile, and the copy of its pixels above the grey page
  let octx = null, dirty = false, rect = null;
  function copy(d) {
    if (!d) { if (dirty) { octx.clearRect(0, 0, ov.width, ov.height); dirty = false; } return; }
    const k = outDpr(), W = Math.round(view.w * k), H = Math.round(view.h * k);
    if (ov.width !== W || ov.height !== H) { ov.width = W; ov.height = H; dirty = false; }
    octx ??= ov.getContext("2d");
    if (dirty) octx.clearRect(0, 0, W, H); // all of it: nothing from the last frame can stay behind
    const s = k / d.dpr, top = d.canvas.height - d.y - d.h;
    octx.drawImage(d.canvas, d.x, top, d.w, d.h, d.x * s, top * s, d.w * s, d.h * s);
    dirty = true;
    if (!typeCv || !rect) return;
    // The type over the sky, only where the sky was drawn (source-atop keeps the blob's own edge and alpha).
    // Whole-pixel offset and a 1:1 scale when the ratios match, so the letters stay as sharp as the DOM's.
    const f = k / typeDpr, ox = Math.round(rect.left * k), oy = Math.round(rect.top * k);
    let x0 = Math.floor(d.x * s), y0 = Math.floor(top * s), x1 = Math.ceil((d.x + d.w) * s), y1 = Math.ceil((top + d.h) * s);
    x0 = Math.max(x0, ox); y0 = Math.max(y0, oy); x1 = Math.min(x1, ox + typeCv.width * f); y1 = Math.min(y1, oy + typeCv.height * f);
    if (x1 <= x0 || y1 <= y0) return;
    octx.globalCompositeOperation = "source-atop";
    octx.drawImage(typeCv, (x0 - ox) / f, (y0 - oy) / f, (x1 - x0) / f, (y1 - y0) / f, x0, y0, x1 - x0, y1 - y0);
    octx.globalCompositeOperation = "source-over";
  }
  tile(ex, "galaxy-blob", {
    uniforms: () => U,
    box: (r) => { rect = r; return box && { left: r.left + box[0], top: r.top + box[1], right: r.left + box[2], bottom: r.top + box[3] }; },
    after: copy,
  });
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
    const want = held || pinned ? 1 : 0;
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
    const ta = Math.max(0, 1 - e01 * 3);
    tag.style.transform = `translate3d(${(head.x + baseR * 0.7).toFixed(1)}px, ${(head.y + baseR * 0.72).toFixed(1)}px, 0)`;
    if (Math.abs(ta - tagA) > 0.004) { tagA = ta; tag.style.opacity = ta.toFixed(3); }
  });
}

/* ------------------------------------------------------------------ T04 velocity statement */

function statement(el) {
  const box = el.querySelector(".average-say");
  const lines = [...box.querySelectorAll(".average-say-line")];
  const chars = lines.map((l) => [...l.children]);
  if (reduced) return;

  // Lines drift against each other with scroll position; letters stretch with scroll speed.
  lines.forEach((l, i) => {
    gsap.fromTo(l, { xPercent: i % 2 ? 6 : -6 }, { xPercent: i % 2 ? -6 : 6, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
  });

  let on = false;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: "80px" }).observe(box);
  const all = chars.flat().map((g, i, arr) => ({ g, v: 0, lv: -1, lag: i / arr.length }));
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
    for (const c of all) {
      // Letters further along the line answer later, so the stretch ripples through the words.
      const tau = (sv > c.v ? 40 : 260) + c.lag * 220;
      c.v += (sv - c.v) * (1 - Math.exp(-Math.max(dt, 1) / tau));
      if (Math.abs(c.v - c.lv) < 0.006) continue;
      c.lv = c.v;
      c.g.style.fontVariationSettings = `"wdth" ${(50 + 100 * c.v).toFixed(1)}, "wght" ${(900 - 120 * c.v).toFixed(0)}`;
      c.g.style.transform = `scaleY(${(1 - 0.14 * c.v).toFixed(3)})`;
    }
  });
}
