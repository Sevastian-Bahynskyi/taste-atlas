// Hero (Builder A): H01 proximity wordmark, claim, H04 "Make it ___", H05 census, H07 dither breath, H08 dock into the nav.
import "./hero.css";
import { gsap, onFrame, reduced, view } from "../lib/motion.js";
import { tile, recipeNames } from "../lib/stage.js";
import { initChrome, styleFaces, loadFaces, goTo } from "../lib/chrome.js";

const WORD = "TASTE ATLAS";
const REST = { wdth: 60, wght: 800 };
const SLOT_PAD = 14; // logo inset inside the pill
const TOP = 96; // wordmark top at scroll 0 (px)
const DOCK_H = 24; // wordmark box height once docked in the pill (px)

export default {
  id: "hero",
  mount(el, atlas) {
    const chrome = initChrome(atlas);
    const faces = styleFaces(atlas);
    loadFaces(faces);
    const s = atlas.stats;
    const census = [[s.elements, "elements"], [s.ways, "ways"], [s.styles, "named styles"], [s.shaders ?? recipeNames.length, "shaders"], [s.refs, "references"]];

    el.innerHTML = `
      <div class="hero-bg" aria-hidden="true"><div class="hero-dither"></div><div class="hero-veil"></div></div>
      <h1 class="sr">Taste Atlas</h1>
      <div class="hero-markspace" aria-hidden="true"></div>
      <div class="hero-body wrapx">
        <p class="hero-make">
          <span class="hero-make-lead">Make it</span>
          <a class="hero-make-name" href="#styles" data-cursor="Open" aria-hidden="true" tabindex="-1"><span class="hero-make-set"></span><span class="hero-make-noise"></span><span class="hero-make-caret"></span></a>
          <span class="sr">Make it Swiss Style, Future Medieval, Vaporwave or any of ${s.styles} named styles.</span>
        </p>
        <div class="hero-side">
          <p class="hero-claim">Your agent ships the average.<br>This gives it taste.</p>
          <p class="hero-sub">A skill for Claude Code and Codex. It names the style instead of describing it, shows you three options, and lets you pick.</p>
          <div class="hero-ctas">
            <a class="btn go hero-install" href="#install" data-cursor="Install">Install</a>
            <a class="btn hero-browse" href="#elements" data-cursor="Open">Browse the atlas</a>
          </div>
        </div>
      </div>
      <ul class="hero-census wrapx" aria-label="What is inside">
        ${census.map(([n, label]) => `<li class="hero-stat"><span class="hero-odo" aria-hidden="true">${String(n).split("").map(() => `<span class="hero-dig"><span class="hero-dig-col">${"0123456789".repeat(2).split("").join("<br>")}</span></span>`).join("")}</span><span class="sr">${n}</span><span class="hero-stat-l">${label}</span></li>`).join("")}
      </ul>`;

    /* ---------- H07: one living background, ordered dither, greyed and veiled to a whisper */
    tile(el.querySelector(".hero-dither"), "ordered-dither", { speed: 0.6, grey: 1, contrast: 1.15 });

    /* ---------- H01 wordmark: fixed layer so it can dock into the nav (H08) */
    const mark = document.createElement("div");
    mark.className = "hero-mark";
    mark.setAttribute("aria-hidden", "true");
    const row = document.createElement("div");
    row.className = "hero-mark-row";
    const letters = [...WORD].map((ch) => {
      const box = document.createElement("span");
      box.className = ch === " " ? "hero-l hero-l-sp" : "hero-l";
      const g = document.createElement("span");
      g.className = "hero-g"; g.textContent = ch;
      box.append(g); row.append(box);
      return { ch, box, g, w: REST.wdth, wg: REST.wght, cw: 0, lw: -1, lg: -1, rest: 0, cx: 0 };
    });
    mark.append(row);
    document.body.append(mark);
    const space = el.querySelector(".hero-markspace");

    // Advance widths per glyph at the axis corners (px at 100px font size), bilinear in between.
    let adv = null, fs = 100, W = 0, markH = 0, sumRest = 0, slot = { x: 0, y: 0 }, dockS = 0.1;
    const A = (ch, w, g) => {
      const c = adv[ch], tw = (w - 50) / 100, tg = (g - 300) / 600;
      const lo = c[0] + (c[1] - c[0]) * tw, hi = c[2] + (c[3] - c[2]) * tw;
      return lo + (hi - lo) * tg;
    };
    function measure() {
      const m = document.createElement("span");
      m.className = "hero-measure";
      document.body.append(m);
      adv = {};
      for (const ch of new Set(WORD)) {
        const out = [];
        for (const [w, g] of [[50, 300], [150, 300], [50, 900], [150, 900]]) {
          m.style.fontVariationSettings = `"wdth" ${w}, "wght" ${g}`;
          m.textContent = ch === " " ? " " : ch;
          out.push(m.getBoundingClientRect().width);
        }
        adv[ch] = out;
      }
      m.remove();
      layout();
    }
    function layout() {
      if (!adv) return;
      const vw = document.documentElement.clientWidth;
      const gut = parseFloat(getComputedStyle(el.querySelector(".hero-body")).paddingLeft) || 40;
      W = vw - gut * 2;
      sumRest = letters.reduce((t, l) => t + A(l.ch, REST.wdth, REST.wght), 0);
      fs = (W / sumRest) * 100 * 0.995;
      markH = fs * 0.8;
      mark.style.left = gut + "px";
      mark.style.width = W + "px";
      mark.style.setProperty("--fs", fs.toFixed(2) + "px");
      el.style.setProperty("--mark-h", markH.toFixed(1) + "px");
      el.style.setProperty("--mark-top", TOP + "px");
      let x = 0;
      for (const l of letters) { l.rest = A(l.ch, REST.wdth, REST.wght) * fs / 100; l.cx = gut + x + l.rest / 2; x += l.rest; l.lw = -1; }
      dockS = DOCK_H / markH;
      const r = chrome.slot.getBoundingClientRect();
      slot = { x: r.left + SLOT_PAD, y: r.top + (r.height - DOCK_H) / 2, gut };
      dirty = true;
    }

    /* ---------- pointer → per-letter axes (width is conserved, so nothing outside the row moves) */
    let px = -1e4, py = -1e4, spx = -1e4, act = 0, hotIdx = -1, dirty = true, lastY = -1, lastMenu = -1, intro = false;
    addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (spx < -1e3) spx = px; }, { passive: true });
    document.addEventListener("pointerleave", () => { px = -1e4; });

    function axes(dt, docked) {
      const inZone = !reduced && intro && !docked && !chrome.menu.open && py > TOP - markH * 0.5 && py < TOP + markH * 1.9 && px > -1e3;
      const kA = 1 - Math.exp(-dt / (inZone ? 160 : 320));
      act += ((inZone ? 1 : 0) - act) * kA;
      if (act < 0.002) act = 0;
      if (px > -1e3) spx += (px - spx) * (1 - Math.exp(-dt / 60));
      const unit = W / letters.length;
      const fy = Math.exp(-Math.pow((py - (TOP + markH * 0.5)) / (markH * 1.25), 2));
      // Desired axes per letter, then shift the cool letters so the row keeps its rest width.
      const I = letters.map((l) => (l.ch === " " ? 0 : Math.exp(-Math.pow((spx - l.cx) / unit, 2) / (2 * 1.2 * 1.2)) * fy * act));
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i], ii = I[i];
        l.w = REST.wdth + ((54 + 88 * ii) - REST.wdth) * act;
        l.wg = REST.wght + ((520 + 380 * ii) - REST.wght) * act;
        if (l.ch === " ") { l.w = REST.wdth; l.wg = REST.wght; }
      }
      for (let it = 0; it < 4 && act > 0; it++) {
        let sum = 0, d = 0;
        for (let i = 0; i < letters.length; i++) {
          const l = letters[i]; sum += A(l.ch, l.w, l.wg);
          if (l.ch !== " " && l.w > 50.01 && l.w < 149.99) d += (1 - I[i]) * (A(l.ch, l.w + 1, l.wg) - A(l.ch, l.w, l.wg));
        }
        const err = sum - sumRest;
        if (Math.abs(err) < 0.05 || d <= 0) break;
        const delta = -err / d;
        for (let i = 0; i < letters.length; i++) { const l = letters[i]; if (l.ch !== " ") l.w = Math.min(150, Math.max(50, l.w + delta * (1 - I[i]))); }
      }
      // Write only what changed; find the letter under the pointer.
      let x = slot.gut, hot = -1;
      const over = act > 0.5 && py > TOP && py < TOP + markH;
      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        l.cw = A(l.ch, l.w, l.wg) * fs / 100;
        if (over && l.ch !== " " && px >= x && px < x + l.cw) hot = i;
        x += l.cw;
        if (Math.abs(l.w - l.lw) > 0.04 || Math.abs(l.wg - l.lg) > 0.4 || dirty) {
          l.lw = l.w; l.lg = l.wg;
          l.g.style.fontVariationSettings = `"wdth" ${l.w.toFixed(2)}, "wght" ${l.wg.toFixed(1)}`;
          l.box.style.width = l.cw.toFixed(2) + "px";
        }
      }
      if (hot !== hotIdx) {
        letters[hotIdx]?.box.classList.remove("is-hot");
        letters[hot]?.box.classList.add("is-hot");
        hotIdx = hot;
      }
    }

    const ease = (p) => 1 - Math.pow(1 - p, 3);
    onFrame((now, dt) => {
      if (!adv) return;
      const sy = view.y;
      const D = Math.max(320, view.h * 0.5);
      const p = Math.min(1, Math.max(0, sy / D));
      const e = ease(p);
      const menuY = chrome.menu.y;
      if (sy !== lastY || menuY !== lastMenu || dirty) {
        lastY = sy; lastMenu = menuY;
        const sc = 1 + (dockS - 1) * e;
        const x = slot.gut + (slot.x - slot.gut) * e;
        const y = TOP + (slot.y - TOP) * e + menuY * (1 - e);
        mark.style.transform = `translate3d(${(x - slot.gut).toFixed(2)}px,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
        // The pill stretches to take the incoming wordmark, then shrinks with it (Minimal top morph).
        const f = Math.min(1, Math.max(0, (e - 0.12) / 0.33)), ff = f * f * (3 - 2 * f);
        chrome.setSlot(ff > 0 ? (W * sc + SLOT_PAD + 6) * ff : 0);
        mark.classList.toggle("is-docked", p >= 1);
      }
      if (act > 0 || px > -1e3 || dirty) axes(Math.min(dt, 50), p > 0.02);
      dirty = false;
    });

    addEventListener("resize", () => layout());
    measure();
    document.fonts?.ready.then(measure);
    // Re-measure only when the wordmark's own face changed (Anybody, or a skin's display face), not for each of the
    // ~70 style specimen fonts arriving: every measure forces 32 synchronous layouts of the whole page.
    let remeasure = 0;
    document.fonts?.addEventListener?.("loadingdone", (e) => {
      const fam = getComputedStyle(letters[0].g).fontFamily.toLowerCase();
      const ours = !e.fontfaces?.length || e.fontfaces.some((f) => fam.includes(f.family.replace(/["']/g, "").toLowerCase()));
      if (ours && !remeasure) remeasure = requestAnimationFrame(() => { remeasure = 0; measure(); });
    });

    /* ---------- intro (after the loader splits) */
    const glyphs = letters.map((l) => l.g);
    const odos = [...el.querySelectorAll(".hero-stat")];
    const fadeIns = el.querySelectorAll(".hero-make, .hero-side > *, .hero-census");
    if (!reduced) {
      gsap.set(glyphs, { yPercent: 112 });
      gsap.set(fadeIns, { opacity: 0, y: 24 });
      row.classList.add("is-masked");
    }
    function playIntro() {
      if (intro) return; intro = true;
      if (reduced) { rollOdos(true); queueMicrotask(startDecoder); return; }
      gsap.to(glyphs, { yPercent: 0, duration: 1.05, ease: "out", stagger: 0.045, onComplete: () => row.classList.remove("is-masked") });
      gsap.to(fadeIns, { opacity: 1, y: 0, duration: 0.9, ease: "out", stagger: 0.08, delay: 0.35 });
      gsap.delayedCall(0.5, () => rollOdos(false));
      gsap.delayedCall(0.6, startDecoder);
    }
    if (window.__atlasIntro) playIntro(); else window.addEventListener("atlas:intro", playIntro, { once: true });
    setTimeout(playIntro, 3200); // never strand the hero if the loader fails

    /* ---------- H05 census odometers */
    function rollOdos(instant) {
      odos.forEach((li, i) => {
        const n = census[i][0];
        [...li.querySelectorAll(".hero-dig-col")].forEach((col, j) => {
          const d = +String(n)[j];
          gsap.fromTo(col, { yPercent: 0 }, { yPercent: -((10 + d) * 5), duration: instant ? 0 : 1.6 + i * 0.12 + j * 0.18, ease: "out" });
        });
      });
    }

    /* ---------- H04 "Make it ___": the blank decodes through real style names, each in its own font */
    const nameEl = el.querySelector(".hero-make-name");
    const setEl = el.querySelector(".hero-make-set"), noiseEl = el.querySelector(".hero-make-noise");
    const NOISE = "abcdefghijklmnopqrstuvwxyz#/*+=<>";
    const rnd = (n) => { let t = ""; for (let i = 0; i < n; i++) t += NOISE[(Math.random() * NOISE.length) | 0]; return t; };
    let fi = 0, visible = true, timer = null, tl = null;
    noiseEl.textContent = "___";
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && intro && !tl?.isActive() && !timer) next(); }).observe(el);
    nameEl.addEventListener("click", (e) => { e.preventDefault(); const f = faces[(fi - 1 + faces.length) % faces.length]; goTo("style", f.index); });
    function show(face) {
      nameEl.style.setProperty("--face", `"${face.family}"`);
      nameEl.style.setProperty("--face-w", face.weight);
      nameEl.style.setProperty("--face-s", face.size);
      nameEl.dataset.cursor = "Open " + face.label;
    }
    function startDecoder() { next(); }
    function next() {
      timer = null;
      if (!visible || document.hidden || !faces.length) return;
      const face = faces[fi % faces.length]; fi++;
      const text = face.label;
      if (reduced) { show(face); setEl.textContent = text; noiseEl.textContent = ""; timer = setTimeout(next, 2600); return; }
      const st = { p: 0, q: 1 };
      const prev = setEl.textContent;
      tl = gsap.timeline({ onComplete: () => { timer = setTimeout(next, 1700); } });
      // Out fast: the old name dissolves into noise from the right.
      if (prev) tl.to(st, { q: 0, duration: 0.24, ease: "none", onUpdate() { const n = Math.round(prev.length * st.q); setEl.textContent = prev.slice(0, n); noiseEl.textContent = rnd(Math.min(prev.length - n, 6)); } });
      tl.add(() => show(face));
      // In slower: noise resolves left to right into the new name, set in its own font.
      tl.to(st, { p: 1, duration: 0.3 + text.length * 0.045, ease: "none", onUpdate() { const n = Math.floor(text.length * st.p); setEl.textContent = text.slice(0, n); noiseEl.textContent = rnd(text.length - n); }, onComplete() { setEl.textContent = text; noiseEl.textContent = ""; } });
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && intro && !timer && !tl?.isActive()) next(); });
  },
};
