// Elements: the 20 elements wrapped on a barrel (src/lib/barrel.js). The card that comes to rest in front turns into the
// real thing and runs one of its ways live. Press it: it grows into its full sheet (X01 shared-element morph); Esc, Back
// or the browser back reverses it.
import { gsap, ScrollTrigger, lenis, reduced } from "../lib/motion.js";
import { createBarrel } from "../lib/barrel.js";
import { DEMOS } from "./elements-demos.js";
import "./elements.css";

// Per element: the short poster name, the demo that runs, which way it shows, and extra demos for the sheet.
const CFG = {
  "navigation-web": { short: "Navigation", demo: "nav", way: "Minimal top morph", star: true, extras: [["tabs", "Hide on scroll down, show on scroll up"]] },
  "tab-bar": { short: "Tab bar", demo: "tabs", way: "Floating pill that shrinks on scroll", star: true, extras: [["nav", "Grows into a menu"]] },
  "buttons-controls": { short: "Buttons", demo: "hold", way: "Hold to confirm, then a drawn tick", star: true, extras: [["slide", "Slide to confirm"], ["otp", "Shake on wrong input"]] },
  "toggles-segmented": { short: "Toggles", demo: "toggle", way: "Sliding pill with a rolling value", extras: [["numbers", "Rolling value, as a figure"]] },
  "forms-inputs": { short: "Forms", demo: "otp", way: "Shake on a wrong code", star: true, extras: [["slide", "Hold or slide to confirm"], ["hold", "Pay button that explains its state"]] },
  "hero": { short: "Hero", demo: "hero", way: "Minimal hero reveal", star: true, extras: [["reveal", "Circular reveal + subtle text animation"]] },
  "steps-how-it-works": { short: "Steps", demo: "steps", way: "Numbered rows that expand", star: true, extras: [["draw", "A gesture that teaches it"]] },
  "lists-sections": { short: "Lists", demo: "list", way: "Hover turns the row, the image follows", star: true, extras: [["steps", "Rows expand sideways, oversized numbers"]] },
  "cards-galleries": { short: "Cards", demo: "deck", way: "Card deck you throw", extras: [["morph", "Expand to full bleed"]] },
  "sheets-modals": { short: "Sheets", demo: "sheet", way: "Bottom sheet with detents, page pushed back", extras: [["morph", "Grows from its trigger"]] },
  "footer": { short: "Footer", demo: "footer", way: "Huge logo, half blurred by frosted glass", star: true, extras: [["logo", "A mark that stays put"]] },
  "backgrounds": { short: "Backgrounds", demo: "bg", way: "Eight of the starred surfaces, live", star: true, extras: [] },
  "type-motion": { short: "Type", demo: "type", way: "Variable-axis specimen, breathing", extras: [["hero", "Line mask reveal after a preloader"]] },
  "scroll-and-pointer-effects": { short: "Scroll FX", demo: "reveal", way: "Image mask reveal, a ring on click", star: true, extras: [["cursor", "Hover preview with a label"]] },
  "cursor-pointer": { short: "Cursor", demo: "cursor", way: "Label cursor and a magnetic button", extras: [["reveal", "Spotlight that reveals a hidden layer"], ["list", "Image follows the cursor over a list"]] },
  "transitions": { short: "Transitions", demo: "morph", way: "Shared element: the card becomes the page", extras: [["sheet", "Sheet push and pop"]] },
  "numbers-data": { short: "Numbers", demo: "numbers", way: "Rolling digits, delta, sparkline", extras: [["toggle", "Odometer on a switch"]] },
  "states-empty-404-loaders": { short: "404", demo: "fall", way: "Falling numbers", extras: [["otp", "Error in place, with the fix"]] },
  "onboarding": { short: "Onboarding", demo: "draw", way: "A gesture that teaches the product", extras: [["steps", "One idea per step"]] },
  "logos-brand-marks": { short: "Logos", demo: "logo", way: "Liquid metal logo, bone and black", star: true, extras: [["footer", "Huge logo half hidden under the footer blur"]] },
};
// exact atlas way names (prefix match) that the live demo shows; they get the LIVE tag in the sheet
const LIVE = {"navigation-web": ["Minimal top morph"], "tab-bar": ["Shrinks on scroll", "Floating pill"], "buttons-controls": ["Hold to confirm", "Spinner, then check"], "toggles-segmented": ["Sliding pill", "Rolling value"], "forms-inputs": ["Shake on a wrong code"], "hero": ["Minimal hero reveal"], "steps-how-it-works": ["Numbered rows that expand"], "lists-sections": ["Hover turns the row dark", "Image follows the cursor"], "cards-galleries": ["Card deck you throw"], "sheets-modals": ["Bottom sheet with detents", "Sheet push"], "footer": ["Huge logo, half blurred", "Frosted glass"], "backgrounds": ["Fluted glass", "Dithered images", "Contour lines", "Square-dot grids", "Iridescent shapes", "Cloud sky"], "type-motion": ["Approved earlier"], "scroll-and-pointer-effects": ["Image mask reveal", "Ripple distortion"], "cursor-pointer": ["Magnetic button"], "transitions": ["Shared element"], "numbers-data": ["Odometer", "Delta against a baseline", "Sparkline"], "states-empty-404-loaders": ["Falling numbers"], "onboarding": ["A gesture that teaches the product"], "logos-brand-marks": ["Liquid metal logo"]};
const pad2 = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const cardWidth = (W) => Math.round(Math.min(420, Math.max(320, W * 0.25)));
const cardHeight = (H) => Math.round(Math.min(600, Math.max(500, H * 0.64)));

export default {
  id: "elements",
  mount(sec, atlas) {
    const { stats } = atlas;
    const els = atlas.elements.map((e) => ({ ...e, cfg: CFG[e.id] || { short: e.title.split(" ")[0], demo: "steps", way: e.ways[0]?.name, extras: [] } }));
    const N = els.length;

    sec.innerHTML = `
      <header class="elements-head wrapx">
        <h2 class="elements-h" aria-label="${stats.elements} elements. ${stats.ways} ways.">
          <span class="elements-h-line" aria-hidden="true"><span class="elements-h-in"><em>${stats.elements}</em> elements.</span></span>
          <span class="elements-h-line elements-h-line--r" aria-hidden="true"><span class="elements-h-in"><em>${stats.ways}</em> ways.</span></span>
        </h2>
        <p class="elements-lede">Every part of an interface, with every way the atlas knows to build it. ${stats.stars} of them starred. Each card below runs one of them, live. Drag it. Flick it. Press the one in the middle.</p>
      </header>
      <div class="elements-bar wrapx">
        <p class="elements-count" aria-live="polite"><b class="elements-count-n">01</b><span>/ ${pad2(N)}</span><span class="elements-count-t"></span></p>
        <p class="elements-keys" aria-hidden="true">Drag · Rest near an edge · ← → · Enter opens</p>
      </div>
      <div class="elements-barrel" style="--cw:${cardWidth(innerWidth)}px;--ch:${cardHeight(innerHeight)}px"><div class="elements-face"></div></div>
      <div class="elements-rail wrapx" role="tablist" aria-label="Elements">${els.map((e, i) => `<button type="button" class="elements-tick" role="tab" aria-label="${esc(e.title)}" title="${esc(e.cfg.short)}"><i></i></button>`).join("")}</div>`;

    const $ = (s) => sec.querySelector(s);
    const countN = $(".elements-count-n"), countT = $(".elements-count-t"), ticks = [...sec.querySelectorAll(".elements-tick")];
    const stages = [], titles = [], cards = [];

    // ---------- cards ----------
    const face = $(".elements-face"), barrelEl = $(".elements-barrel");
    const render = (e, i) => {
      const stars = e.ways.filter((w) => w.star).length;
      const card = document.createElement("article");
      card.className = "elements-card" + (e.cfg.demo === "bg" ? " is-hole" : "");
      card.id = "elements-card-" + i;
      card.setAttribute("role", "option");
      card.setAttribute("aria-label", `${pad2(i + 1)} ${e.title}`);
      card.innerHTML = `
        <header class="elements-card-head"><span>${pad2(i + 1)}</span><span>${e.ways.length} ways${stars ? ` · ★ ${stars}` : ""}</span></header>
        <div class="elements-card-frame"><div class="elements-stage" data-barrel-noselect></div></div>
        <footer class="elements-card-foot">
          <h3 class="elements-card-title rb-split"><span>${esc(e.cfg.short)}</span></h3>
          <p class="elements-card-job">${esc(e.job)}</p>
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
    const demos = [];
    let running = -1, sheetOpen = false, inView = false, settled = -1;
    const stopDemo = () => { if (running >= 0) { demos[running]?.stop(); running = -1; } };
    const runDemo = (i) => {
      if (sheetOpen || !inView || i < 0) return;
      if (running === i) return;
      stopDemo(); running = i; demos[i]?.start();
    };

    // ---------- the barrel's texture: each card drawn as the DOM card looks, measured from it ----------
    const tok = () => { const cs = getComputedStyle(document.documentElement); return (n) => cs.getPropertyValue(n).trim(); };
    function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    // Text is placed the way CSS places it: the font's ascent/descent centred in the line box, so the canvas card and
    // the DOM card that replaces it at rest line up to the pixel. Fonts and tokens are read from the DOM, so a worn
    // skin repaints in its own type.
    function setFont(ctx, el) {
      const cs = getComputedStyle(el);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.fontStretch = /"wdth" 75/.test(cs.fontVariationSettings) ? "condensed" : "normal";
      ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
      return cs;
    }
    const caseOf = (cs, t) => (cs.textTransform === "uppercase" ? t.toUpperCase() : cs.textTransform === "lowercase" ? t.toLowerCase() : t);
    function baseline(ctx, top, h) { const m = ctx.measureText("Hg"); const a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; return top + (h - (a + d)) / 2 + a; }
    function ellipsis(ctx, text, maxW) {
      if (ctx.measureText(text).width <= maxW) return text;
      let lo = 0, hi = text.length;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (ctx.measureText(text.slice(0, mid) + "…").width <= maxW) lo = mid; else hi = mid - 1; }
      return text.slice(0, lo).trimEnd() + "…";
    }
    // word wrap like the browser (break at spaces and after hyphens); the last line ends in an ellipsis when clamped
    function wrapLines(ctx, text, maxW, max) {
      const parts = String(text).match(/[^\s-]+-?|\s+/g) || [], out = [];
      let line = "";
      for (let n = 0; n < parts.length; n++) {
        const w = parts[n], t = line + w;
        if (/^\s+$/.test(w)) { line = t; continue; }
        if (ctx.measureText(t.trimEnd()).width > maxW && line.trim()) {
          out.push(line.trimEnd()); line = w;
          if (out.length === max) { out[max - 1] = ellipsis(ctx, out[max - 1] + "…", maxW).replace(/……$/, "…"); return out; }
        } else line = t;
      }
      if (line.trim()) out.push(line.trimEnd());
      return out;
    }
    function drawCard(ctx, i, w, h) {
      const v = tok(), card = cards[i], R0 = card.getBoundingClientRect();
      const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - R0.left, y: r.top - R0.top, w: r.width, h: r.height }; };
      ctx.fillStyle = v("--k2"); rr(ctx, 0.5, 0.5, w - 1, h - 1, 22); ctx.fill();
      ctx.strokeStyle = v("--line"); ctx.lineWidth = 1; ctx.stroke();
      // head
      for (const sp of card.querySelectorAll(".elements-card-head span")) {
        const cs = setFont(ctx, sp), r = rel(sp); ctx.fillStyle = cs.color;
        ctx.fillText(sp.textContent, r.x, baseline(ctx, r.y, r.h));
      }
      // frame: the live demo runs here once the card is in front; on the barrel it shows its number
      const fr = rel(stages[i]);
      ctx.fillStyle = v("--k"); rr(ctx, fr.x + 0.5, fr.y + 0.5, fr.w - 1, fr.h - 1, 10); ctx.fill(); ctx.strokeStyle = v("--line"); ctx.stroke();
      ctx.save(); rr(ctx, fr.x, fr.y, fr.w, fr.h, 10); ctx.clip();
      setFont(ctx, titles[i]);
      ctx.font = `900 ${Math.round(fr.h * 0.62)}px ${getComputedStyle(titles[i]).fontFamily}`; ctx.fontStretch = "condensed"; ctx.letterSpacing = "0px";
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 1.2; ctx.strokeStyle = v("--line");
      ctx.strokeText(pad2(i + 1), fr.x + fr.w / 2, fr.y + fr.h / 2 + fr.h * 0.04);
      ctx.restore();
      // title
      const tsp = titles[i].querySelector("span"), tr = rel(tsp), tcs = setFont(ctx, titles[i]);
      ctx.fillStyle = tcs.color;
      ctx.fillText(caseOf(tcs, tsp.textContent), tr.x, baseline(ctx, tr.y, tr.h));
      // job, two lines
      const job = card.querySelector(".elements-card-job"), jr = rel(job), jcs = setFont(ctx, job), lh = parseFloat(jcs.lineHeight) || 17.4;
      ctx.fillStyle = jcs.color;
      wrapLines(ctx, job.textContent, jr.w, 2).forEach((l, n) => ctx.fillText(l, jr.x, baseline(ctx, jr.y + n * lh, lh)));
      // live row
      const live = card.querySelector(".elements-card-live"), lr = rel(live);
      ctx.fillStyle = v("--line"); ctx.fillRect(lr.x, lr.y, lr.w, 1);
      const sp = live.querySelector("span"), sr = rel(sp), scs = setFont(ctx, sp);
      ctx.fillStyle = scs.color;
      ctx.fillText(ellipsis(ctx, sp.textContent, sr.w + 0.5), sr.x, baseline(ctx, sr.y, sr.h));
    }

    const barrel = createBarrel(barrelEl, {
      count: N, label: `${N} elements`,
      // only the two things that use --v get it: set on the section it restyles every demo in all 20 cards each frame
      varTarget: [sec.querySelector(".elements-h"), countN],
      card: () => ({ w: cardWidth(innerWidth), h: cardHeight(innerHeight), gap: 26 }),
      draw: drawCard,
      ground: () => tok()("--k"),
      onFocus(i) {
        countN.textContent = pad2(i + 1); countT.textContent = els[i].title;
        ticks.forEach((t, k) => { t.classList.toggle("is-on", k === i); t.setAttribute("aria-selected", k === i); });
        cards.forEach((c, k) => c.classList.toggle("is-on", k === i));
        barrelEl.setAttribute("aria-activedescendant", "elements-card-" + i);
        if (running !== i) stopDemo();
        settled = -1;
      },
      onSettle(i) { settled = i; runDemo(i); },
      onSelect(i) { openSheet(i); },
    });
    const ribbon = barrel; // the sheet code below speaks to it by this name
    cards[0].classList.add("is-on"); countT.textContent = els[0].title; ticks[0].classList.add("is-on");
    els.forEach((e, i) => { try { demos[i] = DEMOS[e.cfg.demo](stages[i], { atlas, big: false }); } catch (err) { console.error("elements demo", e.id, err); } });
    ticks.forEach((t, i) => t.addEventListener("click", () => ribbon.focus(i)));

    new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView) { if (settled >= 0) runDemo(settled); } else stopDemo();
    }, { rootMargin: "-10% 0px" }).observe(barrelEl);

    // ---------- titles fill the card at rest (measured once the display font is in) ----------
    const fit = () => {
      const probe = document.createElement("span");
      probe.className = "elements-probe";
      sec.append(probe);
      const avail = cardWidth(innerWidth) - 48;
      titles.forEach((t) => {
        probe.textContent = t.textContent;
        const w = probe.getBoundingClientRect().width || 1;
        t.style.fontSize = Math.min(118, Math.floor((avail / w) * 100)) + "px";
      });
      probe.remove();
    };
    const refit = () => { barrelEl.style.setProperty("--cw", cardWidth(innerWidth) + "px"); barrelEl.style.setProperty("--ch", cardHeight(innerHeight) + "px"); fit(); barrel.redraw(); };
    fit(); barrel.redraw();
    document.fonts?.ready.then(refit);
    addEventListener("atlas:skin", () => setTimeout(() => (document.fonts?.ready ?? Promise.resolve()).then(refit), 900));
    let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(refit, 150); });

    // ---------- heading entrance ----------
    const ins = sec.querySelectorAll(".elements-h-in");
    if (!reduced) {
      gsap.set(ins, { yPercent: 108 });
      gsap.set(sec, { "--hw": 50 });
      ScrollTrigger.create({
        trigger: sec, start: "top 78%", once: true,
        onEnter: () => {
          gsap.to(ins, { yPercent: 0, duration: 1.1, ease: "out", stagger: 0.12 });
          gsap.to(sec, { "--hw": 100, duration: 1.6, ease: "out", delay: 0.1 });
        },
      });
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

    function fill(i) {
      const e = els[i], c = e.cfg;
      sCrumb.textContent = `${pad2(i + 1)} / ${pad2(N)} · ${e.title}`;
      sTitle.innerHTML = `<span>${esc(c.short)}</span>`;
      sJob.textContent = e.job.charAt(0).toUpperCase() + e.job.slice(1);
      sCap.innerHTML = `Running here: ${esc(c.way)}${c.star ? " ★" : ""}`;
      sRule.innerHTML = `<span class="elements-sw"><i></i><i></i><i></i></span><p><b>2 + 1.</b> ${esc(e.twoPlusOne || "black and bone do the work; the third colour on one thing.")}</p>`;
      const liveNames = (LIVE[e.id] || []).map((x) => x.toLowerCase());
      sWays.innerHTML = e.ways.map((w, k) => {
        const live = liveNames.some((x) => w.name.toLowerCase().startsWith(x));
        const seen = /^\d+:\d+/.test(w.seen || "") ? `in the reel at ${w.seen}` : w.seen;
        return `<li class="elements-way${w.star ? " is-star" : ""}${live ? " is-live" : ""}"><span class="elements-way-n">${pad2(k + 1)}</span><div><b>${esc(w.name)}${w.star ? ' <em aria-label="starred">★</em>' : ""}${live ? ' <small>live</small>' : ""}</b>${w.desc ? `<p>${esc(w.desc)}</p>` : ""}${seen ? `<p class="elements-way-seen">${esc(seen)}</p>` : ""}</div></li>`;
      }).join("");
      sFrame.innerHTML = ""; sFrame.className = "elements-sheet-frame elements-stage" + (c.demo === "bg" ? " is-hole" : "");
      sExtras.innerHTML = c.extras.length ? `<p class="elements-sheet-h">Also running</p>` : "";
      sheetDemos.forEach((d) => { d?.stop(); d?.dispose?.(); });
      sheetDemos = [];
      sheetDemos.push(DEMOS[c.demo](sFrame, { atlas, big: true }));
      for (const [k, label] of c.extras) {
        const fig = document.createElement("figure");
        fig.className = "elements-extra";
        fig.innerHTML = `<div class="elements-extra-stage elements-stage"></div><figcaption>${esc(label)}</figcaption>`;
        sExtras.append(fig);
        sheetDemos.push(DEMOS[k](fig.firstElementChild, { atlas, big: true }));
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
        tl.fromTo(sBg, { clipPath: insetFor(cr) }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: dur, ease: "out" }, 0)
          .fromTo(sTitle, titleFrom(ct, st), { x: 0, y: 0, scale: 1, duration: dur, ease: "out" }, 0)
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
    // backgrounds: the page canvas sits under everything, so the sheet opens a window onto it while it's settled
    function hole(on) {
      document.documentElement.classList.toggle("elements-holed", on);
      if (!on) { sBg.style.mask = sBg.style.webkitMask = ""; return; }
      const r = sFrame.getBoundingClientRect();
      const m = `linear-gradient(#000 0 0) 0 0 / 100% 100% no-repeat, linear-gradient(#000 0 0) ${r.left}px ${r.top}px / ${r.width}px ${r.height}px no-repeat`;
      sBg.style.webkitMask = m; sBg.style.webkitMaskComposite = "xor";
      sBg.style.mask = m; sBg.style.maskComposite = "exclude";
    }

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
        sheet.hidden = true; gsap.set(sheet, { clearProps: "opacity" });
        sheetDemos.forEach((d) => d?.dispose?.()); sheetDemos = []; sFrame.innerHTML = ""; sExtras.innerHTML = "";
        document.documentElement.classList.remove("elements-locked");
        lenis?.start();
        barrel.pause(false);
        sheetOpen = false; busy = false;
        (lastFocus && lastFocus !== document.body ? lastFocus : ribbon.el).focus({ preventScroll: true, focusVisible: false });
        runDemo(ribbon.index);
      };
      const tl = gsap.timeline({ onComplete: done });
      if (reduced) {
        tl.to(sheet, { opacity: 0, duration: 0.15 }).set(card, { clearProps: "opacity" }).set(neighbours(i).map(([c]) => c), { x: 0, opacity: 1 }).set(sec.querySelectorAll(".elements-head, .elements-bar, .elements-rail"), { opacity: 1 });
        return;
      }
      tl.to(chrome(), { opacity: 0, y: 8, duration: 0.16, ease: "out" }, 0)
        .to(sBg, { clipPath: insetFor(cr), duration: dur, ease: "inOut" }, 0.04)
        .to(sTitle, { ...titleFrom(ct, st), duration: dur, ease: "inOut" }, 0.04)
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
