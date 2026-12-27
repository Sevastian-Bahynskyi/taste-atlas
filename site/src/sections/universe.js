// Universe: the atlas as one galaxy, told in one camera move over about eight screens (the score is in cosmos/path.js).
//   Universe    the galaxy behind its own masthead; at its edge a small black hole already bends the last letters.
//   Names       down among the styles: every entry of the atlas is a star. Hover reads it, a click flies there, F finds it.
//   Pairs       from above: one element, one style, one effect, joined across the arms. Three stars make a brief to copy.
//   The average the hole. Generic interface falls in, is sheared along its orbit and lost in the disk; then you fall too.
//   Escape      inside, everything is average: one grey page. It turns out to be frozen. Hold or scroll to break out of
//               the ice, which then hangs before the wordmark, and thaws.
// The picture is drawn by lib/cosmos/render.js on the page's shared canvas; this file is the words, the input and the clock.
import "./universe.css";
import { mountIce } from "../lib/ice/ice.js";
import { gsap, onFrame, reduced, view, lenis } from "../lib/motion.js";
import { tile, layer, warm, upload } from "../lib/stage.js";
import { goTo, scrollToTarget } from "../lib/chrome.js";
import { installMarkup, mountInstall } from "../lib/install.js";
import { createCosmos } from "../lib/cosmos/render.js";
import { layout, toWorld, crest } from "../lib/cosmos/world.js";
import { pose, facing, SCORE, LENGTH, BH, RS } from "../lib/cosmos/path.js";
import { shotAt, spin, STILLS, STILL_T } from "../lib/cosmos/shot.js";
import { drawPieces, SHEET } from "../lib/cosmos/pieces.js";
import { drawGrey } from "../lib/cosmos/grey.js";
import { drawMast, TALL } from "../lib/cosmos/mast.js";
import { placeLabels } from "../lib/cosmos/labels.js";
import { findMarkup, mountFind } from "../lib/cosmos/find.js";
import { briefMarkup, mountBrief } from "../lib/cosmos/brief.js";
import { add, sub, scl, dot, cross, norm, len, mix, mix3, clamp, smooth, turn } from "../lib/cosmos/vec.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clip = (s, n = 130) => { s = String(s ?? "").trim(); return s.length > n ? s.slice(0, s.lastIndexOf(" ", n)) + "…" : s; };
const FEATURED = "hero";                 // the element Pairs opens with
const REM = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; // text grows with the browser's own size
const CHAR = 8.41 * REM;                     // width of one character of a label (Geist Mono 14 px)

/* Chapters: the rail's names, where each one's words show, and where its button scrolls to (screens). */
const CH = [
  { name: "Universe", from: -1, to: 0.80, go: 0 },
  { name: "Names", from: 1.10, to: 2.12, go: 1.6 },
  { name: "Pairs", from: 2.38, to: 3.36, go: 2.85 },
  { name: "The average", from: 3.85, to: 5.02, go: 4.62 },
  { name: "Escape", from: 6.2, to: 99, go: LENGTH },
];
const chapterAt = (s) => { let k = 0; CH.forEach((c, i) => { if (s >= c.from - 0.1) k = i; }); return k; };

export default {
  id: "universe",
  mount(el, atlas) {
    const world = layout(atlas), { stars, byKey } = world;
    const elems = atlas.elements, styles = atlas.styles, effects = atlas.effects;
    const touch = matchMedia("(hover: none)").matches;
    const featured = byKey.get("element" + Math.max(0, elems.findIndex((e) => e.id === FEATURED)));

    el.innerHTML = `
      <div class="uni-pin">
        <div class="uni-flight" data-cursor="Drag">
          <div class="uni-sky" aria-hidden="true"></div>
          <svg class="uni-lines" aria-hidden="true"><path class="uni-leads"/><g class="uni-strings"></g></svg>
          <div class="uni-names"></div>
          <div class="uni-copy" data-ch="0">
            <h2 class="uni-h uni-h-small kick">The atlas,<br>as a universe.</h2>
            <p class="uni-p">${elems.length} elements, ${styles.length} styles and ${effects.length} effects. Each one is a star, and families gather in clusters on their own arm.</p>
          </div>
          <div class="uni-copy" data-ch="1">
            <h3 class="uni-h kick">Every name<br>is a star.</h3>
            <p class="uni-p">${touch ? "Tap one to read it. Tap again to open it." : "Hover one to read it, click to fly there. Drag to look around."}</p>
          </div>
          <div class="uni-copy" data-ch="2">
            <h3 class="uni-h kick">Three stars<br>make a brief.</h3>
            <p class="uni-p">${touch ? "Tap" : "Pick"} any star to swap a corner. The others move to what suits it.</p>
            ${briefMarkup}
          </div>
          <div class="uni-copy uni-copy-low" data-ch="3">
            <h3 class="sr">The average</h3>
            <p class="uni-p">Purple gradients, three icon cards, Inter at 16. Every default ends up here, and nothing comes back out.</p>
          </div>
          <p class="uni-too">Including this page.</p>
          ${findMarkup}
          <div class="uni-card" role="status" aria-live="polite"><span class="uni-card-k"></span><strong class="uni-card-t"></strong><span class="uni-card-d"></span><span class="uni-card-p"></span></div>
        </div>
        <canvas class="uni-grey" aria-hidden="true"></canvas>
        <button class="uni-ice" type="button" data-cursor="Hold" aria-label="Everything here is average, and frozen. Hold or press to break out of the ice; again to thaw it and see the finished sites inside." disabled>
          <span class="uni-hold">Hold or scroll to break out</span>
        </button>
        <div class="uni-end">
          ${installMarkup}
        </div>
        <ol class="uni-rail" aria-label="Chapters">${CH.map((c, i) => `<li><button type="button" data-i="${i}" data-cursor="Go">${c.name}</button></li>`).join("")}</ol>
      </div>`;
    const $ = (q) => el.querySelector(q), $$ = (q) => [...el.querySelectorAll(q)];
    const pin = $(".uni-pin"), flight = $(".uni-flight"), sky = $(".uni-sky"), names = $(".uni-names"), leads = $(".uni-leads"), strings = $(".uni-strings");
    const copies = $$(".uni-copy"), rail = $(".uni-rail"), railBtns = $$(".uni-rail button"), card = $(".uni-card"), too = $(".uni-too"), end = $(".uni-end");
    const greyCv = $(".uni-grey"), button = $(".uni-ice");

    /* ---------------------------------------------------------------- the picture */
    let cosmos = null, art = null, H = pin.offsetHeight || view.h, quality = 1;
    const phone = () => view.w < 768;
    function loadInter() {                 // the average speaks Inter; the rest of the site does not need it
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";
      l.onload = () => Promise.all([400, 500, 600, 700].map((w) => document.fonts.load(`${w} 20px Inter`))).then(() => { if (art) art.sheet = sheetArt(); paintGrey(); }).catch(() => {});
      document.head.append(l);
    }
    let mastTall = null;
    function setMast() {
      if (!art) return;
      mastTall = view.w / H < TALL;
      for (const [k, w, gap] of [["universe", "THE UNIVERSE", 0.06], ["average", "THE AVERAGE", 0.52]]) { const c = document.createElement("canvas"); c.width = phone() ? 1024 : 2048; c.height = c.width / (mastTall ? 1 : 4); drawMast(c.getContext("2d"), c.width, c.height, w, mastTall, gap); art.words[k] = { tex: upload(c, { mipmap: true }) }; }
    }
    const sheetArt = () => { const c = document.createElement("canvas"), k = phone() ? 0.5 : 1; c.width = c.height = SHEET * k; const x = c.getContext("2d"); x.scale(k, k); drawPieces(x); return { tex: upload(c, { mipmap: true, premultiply: true }) }; };
    const paintGrey = () => drawGrey(greyCv, pin.offsetWidth || view.w, H, Math.min(2, devicePixelRatio || 1));
    // Called on every frame the section is near until everything is there; the galaxy's map is painted a strip at a time.
    function prepare(gl) {
      if (!cosmos) {
        cosmos = createCosmos(gl, world, phone() ? { map: 1024, ring: [512, 256], sky: 6000, field: 11000, layers: 5 } : { map: 2048, ring: [1024, 512], sky: 14000, field: 26000, layers: 7 });
        art = { words: { universe: null, average: null }, sheet: sheetArt() };
        document.fonts.ready.then(setMast);
        loadInter();
      }
      return cosmos.ready || cosmos.prepare();
    }
    let shot = null;
    let sh = null;
    sh = tile(sky, "cosmos", {
      ...(reduced ? { fps: 0.1 } : {}),     // stills: draw when something changes, not sixty times a second
      draw(gl, o) {
        if (!prepare(gl) || !shot || !art.words.universe) { sh?.touch(); return false; }
        const w = Math.max(2, Math.round(o.w * quality)), h = Math.max(2, Math.round(o.h * quality));
        return cosmos.draw(shot(), w, h, { x: Math.round(o.x), y: Math.round(o.y), w: Math.round(o.w), h: Math.round(o.h), scissor: o.scissor });
      },
    });
    el.__sky = sh;                          // for checks
    // Less motion, or no WebGL: the same journey as a row of stills, cut from one to the next. Without WebGL they are
    // pictures of the same scene (public/universe), fetched only then.
    const noGL = sky.classList.contains("no-gl"), stepped = reduced || noGL;
    if (stepped) el.classList.add("uni-stepped");
    if (noGL && !touch) copies[1].querySelector(".uni-p").textContent = "Point at one to read it, click to open it. Or search for it by name.";
    if (noGL) sky.innerHTML = STILLS.slice(0, 5).concat(LENGTH).map((_, i) => `<picture><source media="(max-aspect-ratio: 9/10)" srcset="./universe/${i}-tall.webp"><img src="./universe/${i}.webp" alt="" loading="lazy"></picture>`).join("");

    /* ---------------------------------------------------------------- where the reader is */
    // Inside the hole the site's own bar turns average with the rest, and only there: also on leaving in a jump.
    const average = (on) => document.documentElement.classList.toggle("uni-average", on);
    let S = 0, active = false, fadeTop = 1, fadeEnd = 0;
    new IntersectionObserver(([e]) => { active = e.isIntersecting; if (!active) { ice.reset(); hide(); average(false); } }).observe(el);
    const nearestStill = (s) => STILLS.reduce((b, v, i) => (Math.abs(v - s) < Math.abs(STILLS[b] - s) ? i : b), 0);
    const yAt = (s) => el.getBoundingClientRect().top + lenis.scroll + (stepped ? nearestStill(s) : s) * H;
    const go = (s, o = {}) => lenis.scrollTo(yAt(s), stepped ? { immediate: true } : { duration: 1.6, ...o });
    railBtns.forEach((b, i) => b.addEventListener("click", () => go(CH[i].go, { duration: Math.min(5.5, 1.2 + Math.abs(CH[i].go - S) * 0.9) })));
    // Every "Install" on the page leads to the last screen, where the command is.
    mountInstall(end);
    document.addEventListener("click", (e) => { if (!e.target.closest?.('a[href="#install"]') || e.metaKey || e.ctrlKey) return; e.preventDefault(); scrollToTarget(yAt(LENGTH)); }, true);
    const ice = mountIce(button, {
      webgl: !noGL,
      page: () => greyCv,
      // Holding on the grey page carries you out: slowly while it only cracks, then it gives.
      push: (dt) => { if (stepped) { go(LENGTH); return; } const out = clamp((S - SCORE.escape[0]) / (SCORE.escape[1] - SCORE.escape[0])); lenis.scrollTo(lenis.scroll + H * dt * mix(0.34, 0.85, smooth(0.3, 0.7, out)), { immediate: true, force: true }); },
      freed: (seconds = 1.4) => { if (stepped) go(LENGTH); else lenis.scrollTo(yAt(7.9), { duration: seconds, force: true }); },
    });

    const orbit = { yaw: 0, pitch: 0, vy: 0, vp: 0, drag: false, moved: 0 }, lean = { x: 0, y: 0, tx: 0, ty: 0 };
    let lx = 0, ly = 0, lt = 0;
    flight.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.pointerType === "touch" || e.target.closest("a, button, input, .uni-sug")) return;
      orbit.drag = true; orbit.moved = 0; orbit.vy = orbit.vp = 0; lx = e.clientX; ly = e.clientY; lt = performance.now();
      flight.setPointerCapture(e.pointerId);
    });
    flight.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      lean.tx = e.clientX / view.w - 0.5; lean.ty = e.clientY / view.h - 0.5;
      if (!orbit.drag) { point(e.clientX, e.clientY, e.target); return; }
      const now = performance.now(), dt = Math.max(8, now - lt), dy = -(e.clientX - lx) * 0.0045, dp = (e.clientY - ly) * 0.0035;
      orbit.moved += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
      orbit.yaw += dy; orbit.pitch = clamp(orbit.pitch + dp, -0.5, 0.6); orbit.vy = (dy / dt) * 16; orbit.vp = (dp / dt) * 16;
      lx = e.clientX; ly = e.clientY; lt = now;
      if (orbit.moved > 6) pin.classList.add("dragging");
    });
    flight.addEventListener("pointerleave", () => { if (!orbit.drag) hide(); });
    for (const ev of ["pointerup", "pointercancel"]) flight.addEventListener(ev, () => { orbit.drag = false; pin.classList.remove("dragging"); });
    // A press that did not turn the sky is a click: on a star it chooses it, on empty sky it lets go.
    flight.addEventListener("click", (e) => {
      if (e.target.closest("a, button, input, .uni-sug") || orbit.moved > 6) { orbit.moved = 0; return; }
      const r = pin.getBoundingClientRect(), s = starsOn ? nearest(e.clientX - r.left, e.clientY - r.top, touch ? 34 : 26) : null;
      if (s) choose(s); else if (focus.s) release(); else hide();
    });

    /* ---------------------------------------------------------------- stars: reading, flying, choosing */
    let hot = null, starsOn = false, cardW = 320, cardH = 120;
    const KIND = { element: "Element", style: "Style", effect: "Effect" };
    function nearest(x, y, reach) {
      let best = null, d = reach;
      for (const s of stars) if (s.on) { const q = Math.hypot(s.sx - x, s.sy - y) - (s.kind === "element" ? 4 : 0); if (q < d) { d = q; best = s; } }
      return best;
    }
    function point(cx, cy, target) {
      if (!starsOn || focus.s) return;
      const r = pin.getBoundingClientRect(), over = target.closest?.(".uni-name"), s = over ? over.__star : target.closest("a, button, input, .uni-find") ? null : nearest(cx - r.left, cy - r.top, 24);
      if (s) show(s); else hide();
    }
    function show(s) {
      if (hot === s) return;
      hot = s;
      card.dataset.kind = s.kind;
      card.querySelector(".uni-card-k").textContent = `${KIND[s.kind]} · ${s.fam}`;
      card.querySelector(".uni-card-t").textContent = s.t;
      card.querySelector(".uni-card-d").textContent = clip(s.d);
      card.querySelector(".uni-card-p").textContent = s.rel.length ? "Suits " + s.rel.slice(0, 3).map((r) => r.t).join(", ") : "";
      card.classList.add("on"); flight.dataset.cursor = pairing() ? "Pick" : "Fly";
      cardW = card.offsetWidth; cardH = card.offsetHeight;
    }
    function hide() { if (!hot || focus.s) return; hot = null; card.classList.remove("on"); flight.dataset.cursor = "Drag"; }
    const pairing = () => S > CH[2].from && S < CH[2].to;
    function choose(s) {
      if (pairing() && !focus.s) { brief.pick(s); if (touch) show(s); return; }
      if (touch && hot !== s) { show(s); return; }
      if (focus.s === s || noGL) open(s); else flyTo(s);
    }
    const open = (s) => { const k = s.kind === "effect" ? ["shaders"] : [s.kind, s.i]; release(true); goTo(...k); };

    // Flying to a star: the camera swings to it, leans a little past and settles; the sky dims and the star flares.
    const focus = { s: null, f: 0, at: 0, tw: null };
    function flyTo(s) {
      if (focus.s && focus.s !== s) { focus.from = lastCam; focus.f = 0; }
      show(s); focus.s = s; focus.at = S; focus.tw?.kill(); card.classList.add("deep");
      focus.tw = gsap.to(focus, { f: 1, duration: reduced ? 0 : 1.7, ease: "flight" });
    }
    function release(now) {
      if (!focus.s) return;
      focus.tw?.kill(); focus.from = null; card.classList.remove("deep");
      focus.tw = gsap.to(focus, { f: 0, duration: now || reduced ? 0 : 1.1, ease: "inOut", onComplete: () => { focus.s = null; hide(); } });
    }
    gsap.registerEase("flight", (p) => { const e = p < 1 ? 1 - Math.pow(2, -9 * p) * Math.cos(p * 5.2) * (1 - p) : 1, a = smooth(0, 0.35, p); return e * a; });
    addEventListener("keydown", (e) => {
      if (!active || !focus.s || e.target.closest?.("input")) return;
      if (e.key === "Escape") release();
      else if (e.key === "Enter") open(focus.s);
      else if (e.key.startsWith("Arrow")) {   // from star to star, the way the arrow points
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; let best = null, m = 1e9;
        for (const s of stars) if (s.on && s !== focus.s) { const x = s.sx - focus.s.sx, y = s.sy - focus.s.sy, along = x * d[0] + y * d[1], off = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (along > 12 && along + off * 2.2 < m) { m = along + off * 2.2; best = s; } }
        if (best) { e.preventDefault(); flyTo(best); }
      }
    });
    const find = mountFind(el, stars, { live: () => active && starsOn, pick: (s) => { if (pairing()) brief.pick(s); else if (noGL) open(s); else flyTo(s); } });

    /* ---- the brief's three stars, as strings you can pluck */
    let three = null;
    const STR = Array.from({ length: 3 }, () => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); strings.append(p); return { p, amp: 0, t: 0, side: 0, grow: 0 }; });
    const faint = document.createElementNS("http://www.w3.org/2000/svg", "path"); faint.setAttribute("class", "uni-faint"); strings.prepend(faint);
    const brief = mountBrief(el, stars, featured, (t) => { three = t; STR.forEach((s) => { s.grow = 0; }); });
    flight.addEventListener("pointermove", (e) => {          // crossing a string plucks it
      if (stringsOn < 0.5) return;
      const r = pin.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (const s of STR) {
        if (!s.a) continue;
        const [ax, ay, bx, by] = s.a, L = Math.hypot(bx - ax, by - ay) || 1, t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (L * L), d = ((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / L;
        if (t > 0.06 && t < 0.94 && s.side && Math.sign(d) !== Math.sign(s.side) && Math.abs(d - s.side) < 160) { s.amp = clamp(Math.abs(d - s.side) * 0.5, 5, 22) * Math.sign(s.side - d); s.t = 0; }
        s.side = d;
      }
    });
    let stringsOn = 0;

    /* ---------------------------------------------------------------- the camera */
    // Entry hook for the dive from section 01 (average.js drives v from 1 to 0): the camera starts far back on its line
    // of sight. at(): where the galaxy's heart sits on screen when that arrival starts.
    const arrive = { v: 0, pin, at: () => { const v = arrive.v; arrive.v = 1; const c = camera(0, 0, 0); arrive.v = v; return project([0, 0, 0], c); } };
    el.__arrive = arrive;
    let lastCam = null;
    // In Pairs the camera frames the three stars, whichever they are: near a tight triangle, back from a wide one.
    const frameOn = { c: null, r: 4 };
    function follow(c, w, rot, aspect, dt) {
      const P = [three.element, three.style, three.effect].map((s) => toWorld(s.x, s.z, 0, rot)), mid = scl(add(add(P[0], P[1]), P[2]), 1 / 3), wide = Math.max(2.4, ...P.map((p) => len(sub(p, mid))));
      const k = frameOn.c && !stepped ? 1 - Math.exp(-dt / 420) : 1;
      frameOn.c = frameOn.c ? mix3(frameOn.c, mid, k) : mid; frameOn.r = mix(frameOn.r, wide, k);
      const back = norm(sub(c.pos, c.tgt)), d = frameOn.r * (aspect < TALL ? 2.35 / (c.z * aspect) : 2.75 / c.z), side = aspect < TALL ? 0 : 0.13 * c.z * aspect * d;
      const at = facing(add(frameOn.c, scl(back, d)), frameOn.c), shift = scl(at.r, -side);
      return { pos: mix3(c.pos, add(at.pos, shift), w), tgt: mix3(c.tgt, add(frameOn.c, shift), w) };
    }
    let frameDt = 16;
    function camera(s, rot, t) {
      const aspect = noGL ? art_() : view.w / H; let c = pose(s, rot, aspect);
      const wide = c.z, free = pose(s, rot);               // free: the same pose with the subject in the middle
      const loose = 1 - smooth(4.9, 5.2, s);              // near the hole the view is no longer yours
      const tip = aspect < TALL ? Math.asin(clamp(dot(cross(free.f, c.f), c.r), -1, 1)) : 0;
      const pw = three && !noGL ? smooth(2.2, 2.55, s) * (1 - smooth(3.3, 3.75, s)) : 0;
      if (pw > 0) c = { ...c, ...follow({ ...free, z: wide }, pw, rot, aspect, frameDt) }; else frameOn.c = null;
      let tgt = c.tgt, o = sub(c.pos, tgt), z = wide;
      if (arrive.v > 0) o = scl(o, 1 + 6 * arrive.v);
      if (loose > 0) {
        const drift = reduced ? 0 : 0.03 * Math.sin(t * 0.13), yaw = (orbit.yaw + lean.x * 0.07 + drift) * loose, up = c.near ? c.u : [0, 1, 0];
        o = turn(o, up, -yaw);
        const ax = norm(cross(o, up)), el0 = Math.asin(clamp(dot(o, up) / len(o), -1, 1)), lo = c.near ? -0.3 : 0.2, want = clamp(el0 + (orbit.pitch - lean.y * 0.05) * loose, Math.min(lo, el0), 1.35);
        o = turn(o, ax, want - el0);
        const near = c.near; c = { ...c, ...(near ? aimed(add(tgt, o), tgt, free.u) : facing(add(tgt, o), tgt)) };
        if (tip) { c.f = turn(c.f, c.r, tip); c.u = cross(c.r, c.f); }
      }
      c.z = z;
      if (focus.f !== 0 && focus.s) {
        const P = toWorld(focus.s.x, focus.s.z, focus.s.y, rot), out = norm([P[0] || 0.01, 0, P[2] || 0.01]), f = focus.f, e = clamp(f, 0, 1.2);
        // A close place a little outside the star and above it, looking in; the star sits left of the middle, the card beside it.
        const near = add(P, [out[0] * 1.55 + out[2] * 0.7, 0.62, out[2] * 1.55 - out[0] * 0.7]), base = focus.from && f < 1 ? focus.from : c, side = phone() ? 0 : 0.34;
        const hop = Math.sin(clamp(f) * Math.PI) * 0.10 * len(sub(base.pos, near));
        const pos = add(mix3(base.pos, near, e), [0, hop, 0]), t0 = base.near ? base.tgt : base.tgt ?? add(base.pos, base.f);
        const g = facing(pos, mix3(t0, add(P, scl(norm(cross([0, 1, 0], out)), -side)), clamp(e * 1.25)));
        c = { ...g, z: mix(base.z, 0.86 * (wide / free.z), e) + 0.10 * Math.sin(clamp(f) * Math.PI), near: false };
      }
      return c;
    }
    // Without WebGL the sky is a picture cropped to cover the screen; stars are placed through that picture's own frame.
    const art_ = () => (view.w / H <= 0.9 ? 860 / 1860 : 1.6), tallness = () => (noGL ? Math.max(H, view.w / art_()) : H);
    function aimed(pos, tgt, up) { const f = norm(sub(tgt, pos)), r = norm(cross(f, up)); return { pos, f, r, u: cross(r, f) }; }
    function project(p, c) {
      const q = sub(p, c.pos), z = dot(q, c.f);
      return z < 0.15 ? null : [view.w / 2 + (dot(q, c.r) / z / c.z) * tallness(), H / 2 - (dot(q, c.u) / z / c.z) * tallness(), z];
    }

    /* ---------------------------------------------------------------- names on the sky */
    const pool = [], slots = new Map(), marks = [
      ...[["element", "Elements", elems.length, 0], ["style", "Styles", styles.length, 1], ["effect", "Effects", effects.length, 2]].map(([kind, t, n, k]) => ({ id: "arm" + k, kind, t: `${t} ${n}`, k })),
      { id: "hole", kind: "hole", t: "The average" },
    ];
    function labelNode(i) {
      if (!pool[i]) {
        const b = document.createElement("button"); b.type = "button"; b.className = "uni-name"; b.tabIndex = -1;
        b.addEventListener("click", (e) => { e.stopPropagation(); if (b.__star) choose(b.__star); else if (b.__go != null) go(b.__go); });
        b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch" && b.__star && !focus.s) show(b.__star); });
        names.append(b); pool.push({ b, id: null });
      }
      return pool[i];
    }
    const nodeOf = new Map();
    // Where the masthead stands while the first chapter opens: no name may sit on its letters.
    const mastBox = () => (view.w / H < TALL ? { l: 0, r: view.w, t: H * 0.12, b: H * 0.38 } : { l: 0, r: view.w, t: H * 0.2, b: H * 0.46 });
    function drawLabels(cam, rot, avoid) {
      const wants = [], armsOn = S < 0.95 && !focus.s, namesOn = S > 1.0 && S < 2.3, pairs = stringsOn > 0.4;
      if (armsOn) for (const m of marks) {
        let P = null;
        if (m.k == null) P = project(BH, cam);
        else for (const r of [10.4, 9.2, 8.0, 6.8]) { const a = crest(m.k, r), q = project(toWorld(r * Math.cos(a), r * Math.sin(a), 0, rot), cam); if (q && q[0] > 60 && q[0] < view.w - 60 && q[1] > 90 && q[1] < H - 60 && !avoid.some((b) => q[0] > b.l && q[0] < b.r && q[1] > b.t && q[1] < b.b)) { P = q; break; } }
        if (P && P[0] > 0 && P[0] < view.w) wants.push({ id: m.id, x: P[0], y: P[1], w: m.t.length * CHAR + 4, r: m.k == null ? (11 * RS / P[2] / cam.z) * H : 0, pri: 5, m });
      }
      if (namesOn || pairs || hot) {
        const lit = pairs && three ? [three.element, three.style, three.effect] : [], near = pairs && three ? three.element.rel : [];
        for (const s of stars) {
          if (!s.on) continue;
          const chosen = lit.includes(s), pal = near.includes(s);
          if (focus.s === s || (!(namesOn && !focus.s) && !chosen && !pal && s !== hot)) continue;
          const mid = Math.hypot((s.sx - view.w * 0.56) / view.w, (s.sy - H * 0.5) / H);
          wants.push({ id: s.kind + s.i, x: s.sx, y: s.sy, w: s.t.length * CHAR + 4, pri: s === hot ? 9 : chosen ? 8 : pal ? 4 - mid : 2 - mid * 2 - s.sz * 0.05 + (s.kind === "element" ? 0.3 : 0), s, chosen });
        }
      }
      const placed = placeLabels(wants, { w: view.w, h: H, avoid, max: phone() ? 7 : pairs ? 11 : 18 }, slots);
      // Keep each label in its own node while it lives, so its fade never belongs to someone else.
      const alive = new Set(placed.map((p) => p.item.id));
      for (const [id, n] of nodeOf) if (!alive.has(id)) { n.b.classList.remove("on"); n.id = null; nodeOf.delete(id); }
      let d = "";
      for (const p of placed) {
        const { item, l, t, line } = p; let n = nodeOf.get(item.id);
        if (!n) {
          let i = 0; while (pool[i]?.id) i++;
          n = labelNode(i); n.id = item.id; nodeOf.set(item.id, n);
          const s = item.s; n.b.__star = s; n.b.__go = item.m ? (item.m.k == null ? CH[3].go : CH[1].go) : null;
          n.b.textContent = s ? s.t : item.m.t; n.b.className = `uni-name k-${s ? s.kind : item.m.kind}`; n.b.dataset.cursor = s ? "Fly" : "Go"; n.b.offsetWidth;
        }
        n.b.classList.add("on"); n.b.classList.toggle("lit", !!item.chosen || item.s === hot); n.b.classList.toggle("quiet", stringsOn > 0.4 && !item.chosen && item.s !== hot);
        n.b.style.transform = `translate3d(${l.toFixed(1)}px,${t.toFixed(1)}px,0)`;
        if (line) d += `M${line.map((v) => v.toFixed(1)).join(" ").replace(/^(\S+ \S+) /, "$1L")}`;
      }
      leads.setAttribute("d", d);
    }
    function drawStrings(dt, cam, rot) {
      strings.style.opacity = stringsOn.toFixed(3);
      if (stringsOn < 0.01 || !three) return;
      const at = (s) => project(toWorld(s.x, s.z, s.y, rot), cam), P = [three.element, three.style, three.effect].map(at);
      STR.forEach((s, i) => {
        const a = P[i], b = P[(i + 1) % 3]; if (!a || !b) { s.a = null; s.p.setAttribute("d", ""); return; }
        s.a = [a[0], a[1], b[0], b[1]]; s.grow = Math.min(1, s.grow + dt / 620); s.t += dt / 1000;
        const g = 1 - Math.pow(1 - s.grow, 3), ex = mix(a[0], b[0], g), ey = mix(a[1], b[1], g), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const w = s.amp * Math.exp(-s.t * 2.6) * Math.cos(s.t * 34), mx = (a[0] + ex) / 2 - ((b[1] - a[1]) / L) * w * 2, my = (a[1] + ey) / 2 + ((b[0] - a[0]) / L) * w * 2;
        s.p.setAttribute("d", `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      });
      faint.setAttribute("d", P[0] ? three.element.rel.filter((r) => r !== three.style && r !== three.effect).map((r) => at(r)).filter(Boolean).map((q) => `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("") : "");
    }

    /* ---------------------------------------------------------------- every frame */
    const t0 = performance.now(), fades = new Map();
    const fade = (node, v) => { const o = fades.get(node); if (o !== undefined && Math.abs(o - v) < 0.004 && !(v === 0 && o !== 0)) return; fades.set(node, v); node.style.opacity = v.toFixed(3); node.style.visibility = v < 0.01 ? "hidden" : "visible"; };
    let ema = 16.7, seen = 0, chap = -1, boxes = [], lastF = 0;
    const measure = () => { H = pin.offsetHeight || view.h; paintGrey(); chap = -1; if (art && mastTall !== null && mastTall !== view.w / H < TALL) setMast(); };
    addEventListener("resize", measure);
    function frame(now, dt) {
      if (!active) return;
      const { top, bottom } = el.getBoundingClientRect();
      const was = S; S = stepped ? STILLS[clamp(Math.round(-top / H), 0, STILLS.length - 1)] : clamp(-top / H, 0, LENGTH); fadeTop = clamp((2.2 * top) / H); fadeEnd = 0;
      const t = stepped ? STILL_T : (now - t0) / 1000 + 6, rot = spin(t), awake = S < SCORE.grey[0] + 0.02;
      if (awake) {
        // Keep the frame rate: a slow GPU gets fewer pixels, a step at a time.
        ema += (Math.min(dt, 100) - ema) * 0.05;
        if (!stepped && ++seen > 70 && ema > 21 && quality > 0.5) { quality = Math.max(0.5, quality - 0.12); seen = 0; ema = 16.7; }
        if (!orbit.drag) { const k = Math.pow(0.92, dt / 16.7); orbit.yaw += orbit.vy; orbit.pitch = clamp(orbit.pitch + orbit.vp, -0.5, 0.6); orbit.vy *= k; orbit.vp *= k; if (S > 3.5) { orbit.yaw *= k; orbit.pitch *= k; } }
        const lk = 1 - Math.exp(-dt / 220); lean.x += (lean.tx - lean.x) * lk; lean.y += (lean.ty - lean.y) * lk;
        if (focus.s && Math.abs(S - focus.at) > 0.12 && !focus.tw?.isActive()) release();
        frameDt = Math.min(dt, 100);
        const cam = (lastCam = camera(S, rot, t));
        shot = () => ({ ...shotAt(S, t, view.w / H, art, { cam }), fade: [fadeTop, fadeEnd], expo: 1 - 0.18 * clamp(focus.f), streak: stepped ? 0 : clamp(16.7 / Math.max(dt, 8), 0.3, 1) * 0.8, hero: focus.s ? [focus.s.x, focus.s.y, focus.s.z, clamp(focus.f)] : null });
        if (stepped && (S !== was || focus.tw?.isActive() || focus.f !== lastF || orbit.drag || Math.abs(orbit.vy) > 1e-4)) { lastF = focus.f; sh.touch(); }
        starsOn = S > 0.02 && S < 3.45;
        for (const s of stars) { const P = project(toWorld(s.x, s.z, s.y, rot), cam); s.on = !!P && P[0] > 4 && P[0] < view.w - 4 && P[1] > 4 && P[1] < H - 4; if (P) { s.sx = P[0]; s.sy = P[1]; s.sz = P[2]; } }
        stringsOn = smooth(2.32, 2.5, S) * (1 - smooth(3.3, 3.45, S)) * (1 - clamp(focus.f));
        const ci = chapterAt(S);
        copies.forEach((c, i) => { const { from, to } = CH[i], v = smooth(from - 0.08, from + 0.08, S) * (1 - smooth(to - 0.08, to + 0.06, S)) * (1 - clamp(focus.f)); fade(c, v); if (v > 0.01) c.style.transform = `translate3d(0,${((1 - v) * (S < from + 0.1 ? 28 : -28)).toFixed(1)}px,0)`; });
        if (ci !== chap) {
          chap = ci; railBtns.forEach((b, i) => { b.classList.toggle("on", i === ci); if (i === ci) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
          const p = pin.getBoundingClientRect(), box = (n, m) => { const r = n.getBoundingClientRect(); return { l: r.left - p.left - m, t: r.top - p.top - m, r: r.right - p.left + m, b: r.bottom - p.top + m }; };
          boxes = [...(copies[ci] ? [...copies[ci].children].map((n) => box(n, 14)) : []), box(rail, 10), box(find.box, 10), { l: 0, t: 0, r: view.w, b: 76 }];
        }
        fade(find.box, 1 * (1 - smooth(3.3, 3.45, S)));
        drawLabels(cam, rot, S < 0.6 ? [...boxes, mastBox()] : boxes); drawStrings(stepped ? 1e4 : dt, cam, rot);
        if (noGL) [...sky.children].forEach((n, i) => n.classList.toggle("on", STILLS[i] === S));
        if (hot && hot.on) {
          if (phone()) card.style.transform = `translate3d(16px,${(H - cardH - 88).toFixed(0)}px,0)`;
          else { const y = clamp(hot.sy + (focus.s ? -cardH / 2 : 24), 88, H - cardH - 24), r = hot.sx + 30 + cardW, left = r < view.w - 24 && !(!focus.s && r > view.w - 350 && y + cardH > H - 330); card.style.transform = `translate3d(${(left ? hot.sx + (focus.s ? 64 : 30) : hot.sx - 30 - cardW).toFixed(0)}px,${y.toFixed(0)}px,0)`; }
        }
      }
      fade(too, smooth(5.46, 5.56, S) * (1 - smooth(5.70, 5.78, S)));
      fade(greyCv, noGL && S === LENGTH ? 0 : smooth(6.12, 6.24, S)); if (noGL) { sky.lastChild.classList.toggle("on", S === LENGTH); flight.classList.toggle("is-done", S === LENGTH); }
      average(S > 6.1 && S < SCORE.escape[0] + 0.36 && top <= 0 && top > -(stepped ? STILLS.length - 1 : LENGTH) * H);
      const out = clamp((S - SCORE.escape[0]) / (SCORE.escape[1] - SCORE.escape[0]));
      sh.pause(!awake); flight.inert = S > 5.9; fade(flight, S < 6.15 || (noGL && S === LENGTH) ? 1 : 0);
      ice.enter(out, S > 6.2, clamp(1 - bottom / H));
      fade(end, smooth(7.45, 7.6, S)); fade(rail, (1 - smooth(5.0, 5.3, S)) * (1 - clamp(focus.f)));
      if (S > 5.9) chap = -1;
    }
    onFrame(frame);
    // Everything heavy is made ahead: programs in idle time, the galaxy's map while the section is still two screens away.
    const early = layer((gl) => { if (prepare(gl)) early.on = false; });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { early.on = !cosmos?.ready; io.disconnect(); } }, { rootMargin: "220% 0px" }); io.observe(el);
    const ahead = () => { warm(["cosmos", "cosmos-ring", "cosmos-map", "cosmos-down", "cosmos-up", "cosmos-out"]); };
    setTimeout(() => (window.requestIdleCallback ?? setTimeout)(ahead), 4500);
    paintGrey();
  },
};
