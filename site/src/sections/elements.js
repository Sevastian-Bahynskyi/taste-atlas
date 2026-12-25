// Elements: the 20 elements wrapped on a barrel (src/lib/barrel.js). The card that comes to rest in front turns into the
// real thing and runs one of its ways live. Press it: it grows into its full sheet (X01 shared-element morph); Esc, Back
// or the browser back reverses it.
// A phone gets none of that: see elements-phone.js.
import { copyFrom } from "../lib/copy.js";
import { gsap, ScrollTrigger, lenis, reduced, opening } from "../lib/motion.js";
import { createBarrel } from "../lib/barrel.js";
import { createDemo } from "./elements-demos.js";
import { paintDom } from "../lib/barrel-raster.js";
import { PHONE } from "../lib/page.js";
import { mountPhone } from "./elements-phone.js";
import "./elements.css";

// Per element: the short poster name, the line on the card (two lines at most, never cut), the demo that runs, the
// way it shows, extra demos for the sheet, and its palette [paper, ink, accent]: each card wears its own 2 + 1, picked
// for what the element is (navigation editorial and warm, buttons candy, forms a clean blue, backgrounds a deep
// gradient). The page around them stays black, bone and lime.
const CFG = {
  "navigation-web": { short: "Navigation", line: "Say where you are, get anywhere in two moves, then step aside.", demo: "nav", way: "Minimal top morph", star: true, pal: ["#f1e6d2", "#2b1d14", "#e4572e"], extras: [["tabs", "Hide on scroll down, show on scroll up"]] },
  "tab-bar": { short: "Tab bar", line: "Three to five places, one thumb, and always where you are.", demo: "tabs", way: "Pill that shrinks on scroll", star: true, pal: ["#5b3df5", "#f6f3ff", "#ffd23f"], extras: [["nav", "Grows into a menu"]] },
  "buttons-controls": { short: "Buttons", line: "Say what happens, react on touch, then show it worked.", demo: "hold", way: "Hold to confirm, drawn tick", star: true, pal: ["#ffa6d5", "#3b0a2e", "#5bf0c0"], extras: [["slide", "Slide to confirm"], ["otp", "Shake on wrong input"]] },
  "toggles-segmented": { short: "Toggles", line: "A few options, one picked, readable at a glance.", demo: "toggle", way: "Sliding pill, rolling value", pal: ["#2349ff", "#f1f4ff", "#ffb800"], extras: [["numbers", "Rolling value, as a figure"]] },
  "forms-inputs": { short: "Forms", line: "Correct input, no surprises. Errors stay put, with the fix.", demo: "otp", way: "Shake on a wrong code", star: true, pal: ["#e6efff", "#0b1e4a", "#2f6bff"], err: "#d93a3f", extras: [["slide", "Hold or slide to confirm"], ["hold", "Pay button that explains its state"]] },
  "hero": { short: "Hero", line: "One screen: what this is, and why it is worth a scroll.", demo: "hero", way: "Minimal hero reveal", star: true, pal: ["#ff5a36", "#fff3e6", "#1c0b33"], extras: [["reveal", "Circular reveal + subtle text animation"]] },
  "steps-how-it-works": { short: "Steps", line: "How it works in a few numbered moves, one idea each.", demo: "steps", way: "Numbered rows that expand", star: true, pal: ["#cff3df", "#0e3b2c", "#ff6b4a"], extras: [["draw", "A gesture that teaches it"]] },
  "lists-sections": { short: "Lists", line: "Rows you scan fast, with a preview that follows you.", demo: "list", way: "Row turns, preview follows", star: true, pal: ["#2a1747", "#f5eeff", "#ff7ad9"], extras: [["steps", "Rows expand sideways, oversized numbers"]] },
  "cards-galleries": { short: "Cards", line: "Self-contained things to browse, compare and throw away.", demo: "deck", way: "A card deck you throw", pal: ["#ffd2b5", "#3a1a0c", "#2e4bff"], extras: [["morph", "Expand to full bleed"]] },
  "sheets-modals": { short: "Sheets", line: "Layers over the page that keep where you came from in view.", demo: "sheet", way: "A sheet with three detents", pal: ["#dcd2ff", "#22104f", "#7448ff"], extras: [["morph", "Grows from its trigger"]] },
  "footer": { short: "Footer", line: "The last screen: where to go next, and a mark that stays.", demo: "footer", way: "Logo under frosted glass", star: true, pal: ["#0f3550", "#e8f5ff", "#ffb547"], extras: [["logo", "A mark that stays put"]] },
  "backgrounds": { short: "Backgrounds", line: "The surface under everything: depth and mood, never noise.", demo: "bg", way: "Eight starred surfaces, live", star: true, pal: ["#140b2e", "#f1ebff", "#ff6fb1"], extras: [] },
  "type-motion": { short: "Type", line: "Letters that move with intent. Body text stays still.", demo: "type", way: "Variable axes, breathing", pal: ["#ffe53b", "#121212", "#ff2e4d"], extras: [["hero", "Line mask reveal after a preloader"]] },
  "scroll-and-pointer-effects": { short: "Scroll FX", line: "Scroll and pointer motion that explains, not decorates.", demo: "reveal", way: "Mask reveal, ring on click", star: true, pal: ["#0e1a3c", "#eaf2ff", "#33e1ff"], extras: [["cursor", "Hover preview with a label"]] },
  "cursor-pointer": { short: "Cursor", line: "A pointer that says what a click will do, before it.", demo: "cursor", way: "Label cursor, magnetic button", pal: ["#ff4f79", "#fff4f6", "#1d0b2e"], extras: [["reveal", "Spotlight that reveals a hidden layer"], ["list", "Image follows the cursor over a list"]] },
  "transitions": { short: "Transitions", line: "Move between views without losing your place.", demo: "morph", way: "The card becomes the page", pal: ["#00a896", "#022824", "#ffe066"], extras: [["sheet", "Sheet push and pop"]] },
  "numbers-data": { short: "Numbers", line: "Figures that roll to their value and show the change.", demo: "numbers", way: "Odometer, delta, sparkline", pal: ["#0f2a1d", "#e2ffee", "#39ff95"], extras: [["toggle", "Odometer on a switch"]] },
  "states-empty-404-loaders": { short: "404", line: "Empty, lost or loading: say what happened and what to do.", demo: "fall", way: "Falling numbers", pal: ["#ff7a00", "#1a0a00", "#fff0dd"], extras: [["otp", "Error in place, with the fix"]] },
  "onboarding": { short: "Onboarding", line: "Teach the product by doing it once, not by reading.", demo: "draw", way: "Draw it to learn it", pal: ["#fff2b8", "#2b2200", "#ff5e3a"], extras: [["steps", "One idea per step"]] },
  "logos-brand-marks": { short: "Logos", line: "A mark that shows up with character, then holds still.", demo: "logo", way: "Liquid chrome mark", star: true, pal: ["#d8dce4", "#111318", "#3846ff"], extras: [["footer", "Huge logo half hidden under the footer blur"]] },
};
// exact atlas way names (prefix match) that the live demo shows; they get the LIVE tag in the sheet
const LIVE = {"navigation-web": ["Minimal top morph"], "tab-bar": ["Shrinks on scroll", "Floating pill"], "buttons-controls": ["Hold to confirm", "Spinner, then check"], "toggles-segmented": ["Sliding pill", "Rolling value"], "forms-inputs": ["Shake on a wrong code"], "hero": ["Minimal hero reveal"], "steps-how-it-works": ["Numbered rows that expand"], "lists-sections": ["Hover turns the row dark", "Image follows the cursor"], "cards-galleries": ["Card deck you throw"], "sheets-modals": ["Bottom sheet with detents", "Sheet push"], "footer": ["Huge logo, half blurred", "Frosted glass"], "backgrounds": ["Fluted glass", "Dithered images", "Contour lines", "Square-dot grids", "Iridescent shapes", "Cloud sky"], "type-motion": ["Approved earlier"], "scroll-and-pointer-effects": ["Image mask reveal", "Ripple distortion"], "cursor-pointer": ["Magnetic button"], "transitions": ["Shared element"], "numbers-data": ["Odometer", "Delta against a baseline", "Sparkline"], "states-empty-404-loaders": ["Falling numbers"], "onboarding": ["A gesture that teaches the product"], "logos-brand-marks": ["Liquid metal logo"]};
const pad2 = (n) => String(n).padStart(2, "0");
// A card's tokens from its 2 + 1: the demos are written against the page tokens (--k paper ... --b ink, --pop the one
// accent), so setting them on the card re-colours the card and its live demo together.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function tones([bg, ink, acc], err) {
  return {
    "--k2": bg, "--k": mixHex(bg, ink, 0.07), "--k3": mixHex(bg, ink, 0.15),
    "--b": ink, "--b2": mixHex(ink, bg, 0.12), "--dim": mixHex(ink, bg, 0.22), "--line": mixHex(bg, ink, 0.24),
    "--pop": acc, "--on-pop": contrast(acc, ink) >= contrast(acc, bg) ? ink : bg, ...(err ? { "--err": err } : {}),
  };
}
const toneStyle = (t) => Object.entries(t).map(([k, v]) => `${k}:${v}`).join(";");
/* The atlas notes where each way was seen, in its own shorthand: demo ids, recipe files, reel timecodes, who said what
   about it. A visitor gets the sentence or the credit, never the shorthand. */
function credit(seen, element) {
  const parts = String(seen ?? "").split(" · ").map((x) => x.replace(/^candidate:\s*/, "like ")).filter((x) => !/^(demos?|recipe)\s|presets?:/.test(x)).map((x) => x
    .replace(/\s*\([^()]*(★|reference|"|“)[^()]*\)/g, "")      // (reference, ★ loved …)
    .replace(/\s*\([^()]*\d:\d\d[^()]*\)/g, "")               // (0:15), (Kopp nav 0:24)
    .replace(/^Dzianis effects [\d:]+ \(([^)]+)\)/, "$1")
    .replace(/^[\d:–]+$/, "").trim()).filter(Boolean);
  if (!parts.length) return "";
  const t = parts.join(", ");
  if (/^[a-z0-9-]+\.[a-z]+\//.test(t)) return "Live at " + t;
  return element === "lists-sections" || (element === "cards-galleries" && !/^like /.test(t)) ? "As on " + t : t.replace(/^like /, "As on ");
}
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// phones get one card across with a sliver of each neighbour; desktops a quarter of the width
const cardWidth = (W) => Math.round(W < 640 ? Math.min(360, W * 0.78) : Math.min(480, Math.max(340, W * 0.27)));
const cardHeight = (W, H) => Math.round(W < 640 ? Math.min(560, Math.max(460, H * 0.66)) : Math.min(680, Math.max(500, H * 0.66)));
const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

export default {
  id: "elements",
  mount(sec, atlas) {
    const { stats } = atlas;
    const els = atlas.elements.map((e) => ({ ...e, cfg: CFG[e.id] || { short: e.title.split(" ")[0], demo: "steps", way: e.ways[0]?.name, pal: ["#f1eee6", "#0b0b0c", "#c8ff2e"], extras: [] } }));
    els.forEach((e) => { e.tones = tones(e.cfg.pal, e.cfg.err); });
    if (PHONE) return mountPhone(sec, atlas, els, { toneStyle, credit, esc });
    const N = els.length;

    sec.innerHTML = `
      <header class="open wrapx elements-head">
        <h2 class="open-h elements-h" aria-label="${stats.elements} elements. ${stats.ways} ways.">
          <span class="open-l" aria-hidden="true"><span><em>${stats.elements}</em> elements.</span></span>
          <span class="open-l open-r" aria-hidden="true"><span><em>${stats.ways}</em> ways.</span></span>
        </h2>
        <div class="open-foot">
          <p class="open-lede">Every part of an interface, with every way the atlas knows to build it, ${stats.stars} of them starred. The card in front runs one of them. It is the real thing, so use it.</p>
          <p class="hint"><span><b>Drag</b> to spin</span><span class="hint-fine"><b>Click</b> to open</span><span class="hint-touch"><b>Tap</b> to open</span></p>
        </div>
      </header>
      <div class="elements-bar wrapx">
        <p class="elements-count" aria-live="polite"><b class="elements-count-n">01</b><span>/ ${pad2(N)}</span><span class="elements-count-t"></span></p>
      </div>
      <div class="elements-barrel" data-land style="--cw:${cardWidth(innerWidth)}px;--ch:${cardHeight(innerWidth, innerHeight)}px"><div class="elements-face"></div></div>
      <div class="elements-rail wrapx" role="tablist" aria-label="Elements">${els.map((e, i) => `<button type="button" class="elements-tick" role="tab" aria-label="${esc(e.title)}" title="${esc(e.cfg.short)}" style="--c:${e.cfg.pal[0]}"><i></i></button>`).join("")}</div>`;

    const $ = (s) => sec.querySelector(s);
    const countN = $(".elements-count-n"), countT = $(".elements-count-t"), ticks = [...sec.querySelectorAll(".elements-tick")];
    const stages = [], titles = [], cards = [];

    // ---------- cards ----------
    const face = $(".elements-face"), barrelEl = $(".elements-barrel");
    const render = (e, i) => {
      const stars = e.ways.filter((w) => w.star).length;
      const card = document.createElement("article");
      card.className = "elements-card";
      card.style.cssText = toneStyle(e.tones);
      card.id = "elements-card-" + i;
      card.setAttribute("role", "option");
      card.setAttribute("aria-label", `${pad2(i + 1)} ${e.title}`);
      card.innerHTML = `
        <header class="elements-card-head"><span>${pad2(i + 1)}</span><span>${e.ways.length} ways${stars ? ` · ★ ${stars}` : ""}</span></header>
        <div class="elements-card-frame"><div class="elements-stage" data-barrel-noselect></div></div>
        <footer class="elements-card-foot">
          <h3 class="elements-card-title rb-split"><span>${esc(e.cfg.short)}</span></h3>
          <p class="elements-card-job">${esc(e.cfg.line || e.job)}</p>
          <p class="elements-card-live"><span>${esc(e.cfg.way)}${e.cfg.star ? " ★" : ""}</span><span class="elements-card-open" aria-hidden="true">Open ↗</span></p>
        </footer>`;
      stages[i] = card.querySelector(".elements-stage");
      titles[i] = card.querySelector(".elements-card-title");
      cards[i] = card;
      face.append(card);
      return card;
    };
    els.forEach(render);

    // ---------- demos: one runs at a time, only on the settled centre card ----------
    // A demo is never reset while its card is hidden: on departure it is paused where it is and the barrel's canvas
    // copy is redrawn from it, so the card that comes back (or is seen on the side) is the card that left.
    const demos = [];
    let running = -1, sheetOpen = false, inView = false, settled = -1, playT = 0;
    const stopDemo = () => { clearTimeout(playT); if (running >= 0) { demos[running]?.pause(); running = -1; } };
    const runDemo = (i) => {
      if (sheetOpen || !inView || i < 0) return;
      if (running === i) return;
      stopDemo(); running = i; demos[i]?.play();
    };
    els.forEach((e, i) => { try { demos[i] = createDemo(e.cfg.demo, stages[i], { atlas, big: false }); } catch (err) { console.error("elements demo", e.id, err); } });

    // ---------- the barrel's texture: each card is the DOM card, painted (src/lib/barrel-raster.js) ----------
    function drawCard(ctx, i) {
      const c = cards[i], v = c.style.visibility;
      c.style.visibility = "visible"; // the face shows one card at a time; the others still lay out
      try { paintDom(ctx, c, ctx.getTransform()); } finally { c.style.visibility = v; }
    }

    // The DOM card shows once the canvas card under it is flat and still; its demo starts once it is fully in, so
    // nothing changes while the two are blended.
    const IN = reduced ? 0 : 200;
    const barrel = createBarrel(barrelEl, {
      count: N, label: `${N} elements`,
      // only the two things that use --v get it: set on the section it restyles every demo in all 20 cards each frame
      varTarget: [sec.querySelector(".elements-h"), countN],
      card: () => ({ w: cardWidth(innerWidth), h: cardHeight(innerWidth, innerHeight), gap: 26 }),
      draw: drawCard,
      fill: (i) => els[i].cfg.pal[0],
      lazy: true,
      ground: () => tok("--k"),
      onFocus(i) {
        countN.textContent = pad2(i + 1); countT.textContent = els[i].title;
        ticks.forEach((t, k) => { t.classList.toggle("is-on", k === i); t.setAttribute("aria-selected", k === i); });
        cards.forEach((c, k) => c.classList.toggle("is-on", k === i));
        barrelEl.setAttribute("aria-activedescendant", "elements-card-" + i);
        settled = -1;
      },
      onSettle(i) { settled = i; clearTimeout(playT); playT = setTimeout(() => { if (settled === i) runDemo(i); }, IN + 30); },
      onDepart(i) { settled = -1; stopDemo(); if (ready) barrel.redrawCard(i); },
      onSelect(i) { openSheet(i); },
    });
    const ribbon = barrel; // the sheet code below speaks to it by this name
    cards[0].classList.add("is-on"); countT.textContent = els[0].title; ticks[0].classList.add("is-on");
    ticks.forEach((t, i) => t.addEventListener("click", () => ribbon.focus(i)));
    // dragging along the rail runs the barrel past, one card per chip
    const rail = $(".elements-rail");
    let scrub = -1;
    rail.addEventListener("pointermove", (e) => {
      if (!(e.buttons & 1)) return;
      const i = ticks.findIndex((t) => { const r = t.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; });
      if (i >= 0 && i !== scrub) { scrub = i; ribbon.focus(i); }
    });
    addEventListener("pointerup", () => { scrub = -1; });

    new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView) { if (settled >= 0) runDemo(settled); } else stopDemo();
    }, { rootMargin: "-10% 0px" }).observe(barrelEl);

    // ---------- titles fill the card at rest (measured once the display font is in) ----------
    const fit = () => {
      const probe = document.createElement("span");
      probe.className = "elements-probe";
      sec.append(probe);
      const avail = cardWidth(innerWidth) - 40;
      titles.forEach((t) => {
        probe.textContent = t.textContent;
        const w = probe.getBoundingClientRect().width || 1;
        t.style.fontSize = Math.min(136, Math.floor((avail / w) * 100)) + "px";
      });
      probe.remove();
    };
    // The canvas copies are painted after the fonts are in and every demo has laid itself out (two frames).
    let ready = false;
    const refit = () => {
      barrelEl.style.setProperty("--cw", cardWidth(innerWidth) + "px"); barrelEl.style.setProperty("--ch", cardHeight(innerWidth, innerHeight) + "px");
      fit();
      requestAnimationFrame(() => requestAnimationFrame(() => { barrel.redraw(); ready = true; }));
    };
    (document.fonts?.ready ?? Promise.resolve()).then(refit);
    addEventListener("atlas:skin", () => setTimeout(() => (document.fonts?.ready ?? Promise.resolve()).then(refit), 900));
    let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(refit, 150); });

    // the menu and the search ask for a card by its number; a named way opens the sheet that lists it
    addEventListener("atlas:focus", ({ detail: d }) => {
      if (d.kind !== "element" || !els[d.index] || sheetOpen) return;
      ribbon.focus(d.index, d.way == null); if (d.way != null) openSheet(d.index);
    });

    // ---------- heading entrance: the lines rise like every opening, and these also widen ----------
    opening($(".open"));
    if (!reduced) {
      gsap.set(sec, { "--hw": 50 });
      ScrollTrigger.create({ trigger: sec, start: "top 78%", once: true, onEnter: () => gsap.to(sec, { "--hw": 100, duration: 1.6, ease: "out", delay: 0.1 }) });
    }

    // ================= X01: card → sheet =================
    const sheet = document.createElement("div");
    sheet.className = "elements-sheet";
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "elements-sheet-title");
    sheet.innerHTML = `
      <div class="elements-sheet-bg"></div>
      <div class="elements-sheet-in">
        <div class="elements-sheet-top">
          <button type="button" class="elements-sheet-close"><span aria-hidden="true">←</span> Back <kbd>Esc</kbd></button>
          <span class="elements-sheet-crumb"></span>
          <span class="elements-sheet-nav"><button type="button" class="elements-sheet-prev" aria-label="Previous element">←</button><button type="button" class="elements-sheet-next" aria-label="Next element">→</button></span>
        </div>
        <div class="elements-sheet-left">
          <h2 class="elements-sheet-title" id="elements-sheet-title"></h2>
          <p class="elements-sheet-job"></p>
          <div class="elements-sheet-frame elements-stage"></div>
          <p class="elements-sheet-cap"></p>
        </div>
        <div class="elements-sheet-right" data-lenis-prevent>
          <div class="elements-sheet-rule"></div>
          <ol class="elements-sheet-ways"></ol>
          <div class="elements-sheet-extras"></div>
        </div>
      </div>`;
    document.body.append(sheet);
    const S = (s) => sheet.querySelector(s);
    const sBg = S(".elements-sheet-bg"), sTitle = S(".elements-sheet-title"), sFrame = S(".elements-sheet-frame"), sJob = S(".elements-sheet-job"), sCap = S(".elements-sheet-cap");
    const sWays = S(".elements-sheet-ways"), sRule = S(".elements-sheet-rule"), sExtras = S(".elements-sheet-extras"), sCrumb = S(".elements-sheet-crumb"), sClose = S(".elements-sheet-close");
    const chrome = () => [S(".elements-sheet-top"), sJob, sCap, S(".elements-sheet-right")];
    let cur = -1, sheetDemos = [], busy = false, pushed = false, lastFocus = null;

    /** What to paste to an agent to get this one way built. */
    const askFor = (e, w) => `Build this in my project: ${w.name} (${e.title.toLowerCase()})${w.desc ? ", " + w.desc : ""}. Use the taste-atlas skill and read elements/${e.id}.md first.`;
    sWays.addEventListener("click", (ev) => { const b = ev.target.closest(".elements-way-copy"); if (b) copyFrom(b, askFor(els[cur], els[cur].ways[+b.dataset.k])); });
    function fill(i) {
      const e = els[i], c = e.cfg;
      sCrumb.textContent = `${pad2(i + 1)} / ${pad2(N)} · ${e.title}`;
      sTitle.innerHTML = `<span>${esc(c.short)}</span>`;
      sJob.textContent = e.job.charAt(0).toUpperCase() + e.job.slice(1);
      sCap.innerHTML = `Running here: ${esc(c.way)}${c.star ? " ★" : ""}`;
      sRule.innerHTML = `<span class="elements-sw">${c.pal.map((h) => `<i style="background:${h}"></i>`).join("")}</span><p><b>2 + 1.</b> ${esc(e.twoPlusOne || "two colours do the work; the third on one thing.")} <span class="elements-sw-hex">This card: ${c.pal.join(" · ").toUpperCase()}.</span></p>`;
      const liveNames = (LIVE[e.id] || []).map((x) => x.toLowerCase());
      sWays.innerHTML = e.ways.map((w, k) => {
        const live = liveNames.some((x) => w.name.toLowerCase().startsWith(x));
        const seen = credit(w.seen, e.id);
        return `<li class="elements-way${w.star ? " is-star" : ""}${live ? " is-live" : ""}"><span class="elements-way-n">${pad2(k + 1)}</span><div><b>${esc(w.name)}${w.star ? ' <em aria-label="starred">★</em>' : ""}${live ? ' <small>running here</small>' : ""}</b>${w.desc ? `<p>${esc(w.desc)}</p>` : ""}${seen ? `<p class="elements-way-seen">${esc(seen)}</p>` : ""}</div><button type="button" class="elements-way-copy" data-k="${k}" aria-label="Copy the ask for ${esc(w.name)}">Copy</button></li>`;
      }).join("");
      sFrame.innerHTML = ""; sFrame.className = "elements-sheet-frame elements-stage"; sFrame.style.cssText = toneStyle(e.tones);
      sExtras.innerHTML = c.extras.length ? `<p class="elements-sheet-h">Also running</p>` : "";
      sheetDemos.forEach((d) => { d?.stop(); d?.dispose?.(); });
      sheetDemos = [];
      sheetDemos.push(createDemo(c.demo, sFrame, { atlas, big: true }));
      for (const [k, label] of c.extras) {
        const fig = document.createElement("figure");
        fig.className = "elements-extra";
        fig.innerHTML = `<div class="elements-extra-stage elements-stage"></div><figcaption>${esc(label)}</figcaption>`;
        sExtras.append(fig);
        fig.firstElementChild.style.cssText = toneStyle(e.tones);
        sheetDemos.push(createDemo(k, fig.firstElementChild, { atlas, big: true }));
      }
      S(".elements-sheet-right").scrollTop = 0;
    }

    // the frame starts as the card's stage: same centre, uniform cover-scale, clipped to the stage's shape
    function frameFrom(cs, fr) {
      const s = Math.max(cs.width / fr.width, cs.height / fr.height);
      const dx = (fr.width * s - cs.width) / 2 / s, dy = (fr.height * s - cs.height) / 2 / s;
      return { x: cs.left + cs.width / 2 - (fr.left + fr.width / 2), y: cs.top + cs.height / 2 - (fr.top + fr.height / 2), scale: s, clipPath: `inset(${dy}px ${dx}px ${dy}px ${dx}px round ${10 / s}px)` };
    }
    function titleFrom(ct, st) {
      const s = ct.height / st.height;
      return { x: ct.left - st.left, y: ct.top - st.top, scale: s };
    }
    function insetFor(r) { return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 22px)`; }
    function neighbours() { return []; } // the barrel's other cards live on the canvas; the sheet simply covers them

    function openSheet(i, { push = true } = {}) {
      if (busy || sheetOpen) return;
      busy = true; sheetOpen = true; cur = i; lastFocus = document.activeElement;
      stopDemo();
      ribbon.focus(i, false); // pressed mid-glide: pin the ribbon so the card it morphs from (and back into) stays put
      if (ready) barrel.redrawCard(i); // the canvas card it returns to shows the demo as it was left
      fill(i);
      const card = cards[i], cs = stages[i].getBoundingClientRect(), cr = card.getBoundingClientRect(), ct = titles[i].querySelector("span").getBoundingClientRect();
      sheet.hidden = false;
      document.documentElement.classList.add("elements-locked");
      lenis?.stop();
      barrel.pause(true);
      const fr = sFrame.getBoundingClientRect(), st = sTitle.querySelector("span").getBoundingClientRect();
      const dur = reduced ? 0 : 0.8;
      gsap.set(sTitle, { transformOrigin: "0 0" }); gsap.set(sFrame, { transformOrigin: "50% 50%" });
      const tl = gsap.timeline({ onComplete: () => { busy = false; afterOpen(); } });
      if (reduced) {
        tl.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      } else {
        tl.fromTo(sBg, { clipPath: insetFor(cr), backgroundColor: els[i].cfg.pal[0] }, { clipPath: "inset(0px 0px 0px 0px round 0px)", backgroundColor: tok("--k2"), duration: dur, ease: "out" }, 0)
          .fromTo(sTitle, { ...titleFrom(ct, st), color: els[i].cfg.pal[1] }, { x: 0, y: 0, scale: 1, color: tok("--b"), duration: dur, ease: "out" }, 0)
          .fromTo(sFrame, frameFrom(cs, fr), { x: 0, y: 0, scale: 1, clipPath: "inset(0px 0px 0px 0px round 10px)", duration: dur, ease: "out" }, 0)
          .fromTo(chrome(), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "out", stagger: 0.06 }, 0.3);
        for (const [c, dir] of neighbours(i)) tl.to(c, { x: dir * 180, opacity: 0, duration: 0.5, ease: "out" }, 0);
        tl.to(sec.querySelectorAll(".elements-head, .elements-bar, .elements-rail"), { opacity: 0, duration: 0.3, ease: "out" }, 0);
      }
      tl.call(() => { card.style.visibility = "hidden"; }, null, 0);
      if (push) { history.pushState({ elementsSheet: els[i].id }, "", "#element-" + els[i].id); pushed = true; }
    }
    function afterOpen() {
      sClose.focus({ preventScroll: true });
      if (els[cur].cfg.demo === "bg") hole(true);
      sheetDemos.forEach((d) => d?.start());
    }
    function hole() {} // (the backgrounds demo copies its shader into its own canvas; no window onto the page needed)

    function closeSheet() {
      if (!sheetOpen || busy) return;
      busy = true;
      sheetDemos.forEach((d) => d?.stop());
      hole(false);
      const i = cur, card = cards[i];
      card.style.visibility = ""; gsap.set(card, { opacity: 0 });
      const cs = stages[i].getBoundingClientRect(), cr = card.getBoundingClientRect(), ct = titles[i].querySelector("span").getBoundingClientRect();
      gsap.set([sTitle, sFrame], { x: 0, y: 0, scale: 1 });
      const fr = sFrame.getBoundingClientRect(), st = sTitle.querySelector("span").getBoundingClientRect();
      const dur = reduced ? 0 : 0.5;
      const done = () => {
        sheet.hidden = true; gsap.set(sheet, { clearProps: "opacity" }); gsap.set([sBg, sTitle], { clearProps: "backgroundColor,color" });
        sheetDemos.forEach((d) => d?.dispose?.()); sheetDemos = []; sFrame.innerHTML = ""; sExtras.innerHTML = "";
        document.documentElement.classList.remove("elements-locked");
        lenis?.start();
        barrel.pause(false);
        sheetOpen = false; busy = false;
        (lastFocus && lastFocus !== document.body ? lastFocus : ribbon.el).focus({ preventScroll: true, focusVisible: false });
      };
      const tl = gsap.timeline({ onComplete: done });
      if (reduced) {
        tl.to(sheet, { opacity: 0, duration: 0.15 }).set(card, { clearProps: "opacity" }).set(neighbours(i).map(([c]) => c), { x: 0, opacity: 1 }).set(sec.querySelectorAll(".elements-head, .elements-bar, .elements-rail"), { opacity: 1 });
        return;
      }
      tl.to(chrome(), { opacity: 0, y: 8, duration: 0.16, ease: "out" }, 0)
        .to(sBg, { clipPath: insetFor(cr), backgroundColor: els[i].cfg.pal[0], duration: dur, ease: "inOut" }, 0.04)
        .to(sTitle, { ...titleFrom(ct, st), color: els[i].cfg.pal[1], duration: dur, ease: "inOut" }, 0.04)
        .to(sFrame, { ...frameFrom(cs, fr), duration: dur, ease: "inOut" }, 0.04)
        .set(card, { clearProps: "opacity" }, 0.04 + dur)
        .to(sec.querySelectorAll(".elements-head, .elements-bar, .elements-rail"), { opacity: 1, duration: 0.4, ease: "out" }, 0.25);
      for (const [c, dir] of neighbours(i)) tl.fromTo(c, { x: dir * 180, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "out" }, 0.12);
    }
    const requestClose = () => { if (!sheetOpen || busy) return; if (pushed && history.state?.elementsSheet) history.back(); else closeSheet(); };
    addEventListener("popstate", () => { if (sheetOpen) { pushed = false; closeSheet(); } });
    sClose.addEventListener("click", requestClose);
    sheet.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); requestClose(); }
      if (e.key === "Tab") { // keep focus inside the dialog
        const f = [...sheet.querySelectorAll("button, input, [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    // step to the neighbour without closing: the content crossfades, the ribbon follows underneath
    const stepSheet = (d) => {
      if (!sheetOpen || busy) return;
      busy = true;
      const n = (cur + d + N) % N;
      sheetDemos.forEach((x) => x?.stop()); hole(false);
      gsap.to([sTitle, sFrame, ...chrome()], { opacity: 0, x: -d * 24, duration: 0.18, ease: "out", onComplete: () => {
        cards[cur].style.visibility = "";
        cur = n; ribbon.focus(n, false); cards.forEach((c, k) => c.classList.toggle("is-on", k === n)); cards[n].style.visibility = "hidden";
        fill(n);
        gsap.fromTo([sTitle, sFrame, ...chrome()], { opacity: 0, x: d * 24 }, { opacity: 1, x: 0, duration: 0.4, ease: "out", stagger: 0.03, onComplete: () => { busy = false; afterOpen(); } });
        if (pushed) history.replaceState({ elementsSheet: els[n].id }, "", "#element-" + els[n].id);
      } });
    };
    S(".elements-sheet-prev").addEventListener("click", () => stepSheet(-1));
    S(".elements-sheet-next").addEventListener("click", () => stepSheet(1));
    addEventListener("resize", () => { if (sheetOpen && !busy && els[cur].cfg.demo === "bg") hole(true); });

    // deep link: #element-<id> opens that sheet once the page has settled
    const deep = location.hash.match(/^#element-(.+)$/);
    if (deep) {
      const i = els.findIndex((e) => e.id === deep[1]);
      if (i >= 0) setTimeout(() => {
        lenis?.scrollTo(ribbon.el, { offset: -innerHeight * 0.12, immediate: true });
        ribbon.focus(i, false);
        history.replaceState(null, "", location.pathname + location.search);
        setTimeout(() => openSheet(i), 450);
      }, 900);
    }
  },
};
