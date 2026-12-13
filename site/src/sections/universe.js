// Universe: the atlas as one galaxy, told in five scroll chapters.
//   01 The atlas as a universe: the whole galaxy turning, three arms (elements, styles, effects).
//   02 Names: the camera dives low over the styles arm; families gather in clusters and the stars carry names.
//   03 Pairs: from above, an element lights up with the effects and styles that suit it, joined like a constellation.
//   04 The average: at the galaxy's edge a ray-marched black hole swallows generic defaults.
//   05 Escape: the camera pulls out until the whole universe fits the frame, then the ice shard comes into view.
// Every entry is a star: hover to read it and see its pairs, click to fly to it and open its card, or search for
// one and fly there. Drag turns the sky; the pointer leans the camera. The sky is src/shaders-site/cosmos.frag.
import "./universe.css";
import { mountIce } from "../lib/ice/ice.js";
import { gsap, onFrame, reduced, view, lenis } from "../lib/motion.js";
import { tile } from "../lib/stage.js";
import { goTo, shortTitle, familyName } from "../lib/chrome.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
const clip = (s, n = 118) => { s = String(s ?? "").trim(); return s.length > n ? s.slice(0, s.lastIndexOf(" ", n)) + "…" : s; };

/* World. Must match cosmos.frag: KW winding, the galaxy's spin ROT, the hole's place, size and disk tilt. */
const KW = 2.35;
const BH = [15, 5.2, -6]; // high enough that its marching sphere never reaches the galaxy plane
const RS = 0.4;
const BHN = norm([0.0, 1.0, 0.06]);
const SLOP = ["Purple-to-blue gradient", "Inter at 16 px", "Three feature cards", "Rounded-2xl everything", "Sparkle emoji headings", "Centered hero, two buttons", "Glass card, drop shadow", "Lorem ipsum testimonials"];
const FEATURED = "hero";

/* Which element pairs with which effects and styles: words in the effect's "fits" and the style's notes. */
const PAIR = {
  "navigation-web": /\bmenu|\bnav/, "tab-bar": /tab bar|bottom bar|app nav/, "buttons-controls": /button|\bcta\b|call to action|press/,
  "toggles-segmented": /toggle|switch|picker|segment/, "forms-inputs": /\bform|input|field|sign.?up|search/, hero: /hero|first screen|landing|splash/,
  "steps-how-it-works": /steps|how it works|process|sequence/, "lists-sections": /\blist|feature|services|index/,
  "cards-galleries": /card|gallery|carousel|tile|thumbnail|portfolio/, "sheets-modals": /modal|sheet|drawer|overlay|popover/,
  footer: /footer|end of (the )?page/, backgrounds: /background|backdrop|surface|wallpaper/, "type-motion": /headline|title|\btype|word|letter/,
  "scroll-and-pointer-effects": /scroll|pointer|parallax|hover|mouse/, "cursor-pointer": /cursor|pointer|mouse/, transitions: /transition|page change|reveal|wipe/,
  "numbers-data": /number|figure|stat|data|score|chart|balance/, "states-empty-404-loaders": /loading|loader|404|empty|error|wait/,
  onboarding: /onboarding|first run|welcome|intro/, "logos-brand-marks": /logo|brand/,
};
const TECH = ["grain", "noise", "glass", "halftone", "dither", "crt", "scanline", "glow", "neon", "blur", "chrome", "metal", "liquid", "particle", "grid", "pixel", "ascii", "glitch", "holo", "iridescen", "riso", "aura", "caustic", "water", "smoke", "3d", "vhs", "film", "duotone", "mesh", "terminal", "starfield", "ink"];
const techOf = (s) => TECH.filter((w) => s.toLowerCase().includes(w));

/* Chapters: where each one's copy shows on the scroll (0..1 through the pinned part). */
const CH = [
  { id: "universe", name: "Universe", a: 0.0, b: 0.15 },
  { id: "names", name: "Names", a: 0.21, b: 0.37 },
  { id: "pairs", name: "Pairs", a: 0.44, b: 0.59 },
  { id: "average", name: "The average", a: 0.67, b: 0.83 },
  { id: "escape", name: "Escape", a: 0.91, b: 1.01 },
];
const chapterAt = (p) => { let i = 0; for (let k = 0; k < CH.length; k++) if (p >= CH[k].a - 0.035) i = k; return i; };

function norm(v) { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function scl(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function roty(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c]; }
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
const gauss = (R) => { const u = Math.max(1e-6, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };

/** The crest of arm k at radius r, as an angle in the galaxy's own frame (matches the shader's arm phase). */
const crest = (k, r) => (2 * Math.PI * k) / 3 - KW * Math.log(r + 0.3);
/** Own frame (x, z) -> world, with the galaxy turned by rot. The shader turns world back by ROT. */
const toWorld = (x, z, y, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return [x * c - z * s, y, x * s + z * c]; };

export default {
  id: "universe",
  mount(el, atlas) {
    const effects = atlas.effects;
    const elems = atlas.elements, styles = atlas.styles;

    /* ---------------------------------------------------------------- the galaxy's layout */
    const R = rng(11);
    const stars = [], knots = [];
    const mk = (kind, i, t, d, fam, x, z, y, size) => ({ kind, i, t, d, fam, x, z, y, size, rel: [], sx: 0, sy: 0, sz: 0, on: false });
    // Elements: one bright star each along the elements arm, sitting in its own knot (richer for more ways).
    elems.forEach((e, i) => {
      // Irregular spacing along the arm, and a little off its crest (across the arm is the radial direction).
      const ra = 2.3 + ((i + (R() - 0.5) * 0.9) / (elems.length - 1)) * 8.6, th = crest(0, ra) + (R() - 0.5) * 0.06;
      const r = ra + gauss(R) * 0.4;
      const x = r * Math.cos(th), z = r * Math.sin(th);
      knots.push([x, z, 0.2 + Math.min(0.22, e.ways.length * 0.015), 0 * 10 + Math.min(9, e.ways.length / 2)]);
      stars.push(mk("element", i, shortTitle(e), cap(e.job), `${e.ways.length} ways`, x, z, (R() - 0.5) * 0.1, 0.85 + Math.min(0.3, e.ways.length * 0.02)));
    });
    // Styles and effects: each family is a cluster on its arm; members scatter around it, along the arm more than across.
    const clusters = (kind, k, list, famOf, rFrom, rTo) => {
      const fams = [...new Set(list.map(famOf))];
      fams.forEach((f, j) => {
        const members = list.map((x, i) => [x, i]).filter(([x]) => famOf(x) === f);
        const rc = rFrom + (j / Math.max(1, fams.length - 1)) * (rTo - rFrom);
        const sig = 0.28 + 0.07 * Math.sqrt(members.length);
        const tc = crest(k, rc);
        knots.push([rc * Math.cos(tc), rc * Math.sin(tc), sig * 1.25, (kind === "style" ? 1 : 2) * 10 + Math.min(9, members.length)]);
        for (const [x, i] of members) {
          // A blob around the cluster's centre: across the arm (radius) and along it (angle at that radius).
          const r = rc + gauss(R) * sig * 0.85, th = tc + (gauss(R) * sig * 1.6) / rc;
          stars.push(mk(kind, i, kind === "style" ? x.name : x.name, kind === "style" ? x.marks?.[0] ?? x.words : x.what,
            kind === "style" ? familyName(x.family) : x.family, r * Math.cos(th), r * Math.sin(th), (R() - 0.5) * 0.12, 0.55 + 0.45 * Math.pow(R(), 2)));
        }
      });
    };
    clusters("style", 1, styles, (s) => s.family, 2.4, 10.6);
    clusters("effect", 2, effects, (e) => e.family, 2.2, 10.4);
    const KN = new Float32Array(42 * 4);
    for (let i = 0; i < 42; i++) KN.set([1e4, 1e4, 1, 0], i * 4); // unused knots sit far away
    knots.slice(0, 42).forEach((k, i) => KN.set(k, i * 4));

    /* Pairs: element -> effects and styles that fit it; style -> effects that share its technique. Symmetric. */
    const byKey = new Map(stars.map((s) => [s.kind + s.i, s]));
    const link = (a, b) => { if (a && b && a !== b && !a.rel.includes(b)) { a.rel.push(b); b.rel.push(a); } };
    elems.forEach((e, i) => {
      const re = PAIR[e.id]; if (!re) return;
      const src = byKey.get("element" + i);
      effects.map((f, j) => [j, re.test(f.fits.toLowerCase()) ? 2 : re.test(f.what.toLowerCase()) ? 1 : 0]).filter(([, w]) => w).sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([j]) => link(src, byKey.get("effect" + j)));
      styles.map((s, j) => [j, re.test(((s.fits || []).join(" ") + " " + (s.web || "")).toLowerCase())]).filter(([, w]) => w).slice(0, 3).forEach(([j]) => link(src, byKey.get("style" + j)));
    });
    styles.forEach((s, i) => {
      const t = techOf((s.web || "") + " " + (s.marks || []).join(" "));
      if (!t.length) return;
      effects.map((f, j) => [j, techOf(f.name + " " + f.what).filter((w) => t.includes(w)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(([j]) => link(byKey.get("style" + i), byKey.get("effect" + j)));
    });
    for (const s of stars) s.rel = s.rel.slice(0, 8);
    const featured = byKey.get("element" + Math.max(0, elems.findIndex((e) => e.id === FEATURED)));

    // Dust lanes cross some stars: those sit dimmer and warmer, as if seen through the lane (fixed: they turn with it).
    for (const s of stars) {
      const r = Math.hypot(s.x, s.z), ph = Math.atan2(s.z, s.x) + KW * Math.log(r + 0.3);
      const lane = Math.pow(0.5 + 0.5 * Math.cos(3 * ph - 0.75), 8) * smooth(0.8, 2.6, r) * (1 - smooth(6, 13.5, r));
      s.dim = 1 - 0.6 * lane;
    }

    /* ---------------------------------------------------------------- DOM */
    const touch = matchMedia("(hover: none)").matches;
    const counts = [["element", "Elements", elems.length], ["style", "Styles", styles.length], ["effect", "Effects", effects.length]];
    el.innerHTML = `
      <div class="uni-pin">
        <div class="uni-flight" data-cursor="Drag">
        <div class="uni-sky" aria-hidden="true"></div>
        <svg class="uni-lines" aria-hidden="true">${"<line/>".repeat(10)}</svg>
        <div class="uni-marks"></div>
        <div class="uni-slop" aria-hidden="true">${SLOP.map((s) => `<span class="uni-slop-w">${esc(s)}</span>`).join("")}</div>
        <div class="uni-copy wrapx" data-ch="0">
          <h2 class="uni-h kick">The atlas,<br>as a universe.</h2>
          <p class="uni-p">${elems.length} elements, ${styles.length} styles and ${effects.length} effects. Each one is a star, and families gather into clusters on their own arm.</p>
        </div>
        <div class="uni-copy wrapx" data-ch="1">
          <h2 class="uni-h kick">Every name<br>is a star.</h2>
          <p class="uni-p">Down in the styles arm: ten families, each a cluster of stars. ${touch ? "Tap one to read it." : "Hover one to read it. Drag to look around."}</p>
        </div>
        <div class="uni-copy wrapx" data-ch="2">
          <h2 class="uni-h kick">Pairs<br>light up.</h2>
          <p class="uni-p">${esc(featured.t)} and the effects and styles that suit it, joined like a constellation. ${touch ? "Tap" : "Hover"} any star to see its own.</p>
        </div>
        <div class="uni-copy uni-copy-top wrapx" data-ch="3">
          <h2 class="uni-h kick">The average.</h2>
          <p class="uni-p">Purple gradients, Inter at 16, three feature cards. Every default ends up here, and nothing comes back out.</p>
        </div>
        <div class="uni-copy uni-copy-top wrapx" data-ch="4">
          <h2 class="uni-h kick">Escape it.</h2>
          <p class="uni-p">All of this is one folder your agent reads before it writes a line of UI.</p>
          <a class="btn go uni-go" href="#install" data-cursor="Install">Install the skill</a>
        </div>
        <div class="uni-arms" aria-hidden="true">${counts.map(([k, l, n]) => `<span class="uni-arm uni-arm-${k}"><i></i>${l}<b>${n}</b></span>`).join("")}<span class="uni-arm uni-arm-hole">The average</span></div>
        <ol class="uni-rail" aria-label="Chapters">${CH.map((c, i) => `<li><button type="button" data-i="${i}" data-cursor="Go"><b>${String(i + 1).padStart(2, "0")}</b><span>${c.name}</span></button></li>`).join("")}</ol>
        <div class="uni-find">
          <label class="sr" for="uni-q">Find a star</label>
          <input id="uni-q" class="uni-q" type="search" placeholder="Find a star" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="uni-sug" aria-autocomplete="list">
          <ul id="uni-sug" class="uni-sug" role="listbox"></ul>
        </div>
        <ul class="uni-key" aria-hidden="true">${counts.map(([k, l, n]) => `<li class="uni-key-${k}"><i></i>${l} <b>${n}</b></li>`).join("")}</ul>
        <div class="uni-card" role="status" aria-live="polite"><span class="uni-card-k"></span><strong class="uni-card-t"></strong><span class="uni-card-d"></span><span class="uni-card-p"></span></div>
        </div>
        <button class="uni-ice" type="button" data-cursor="Hold" aria-label="Hold to thaw the ice and reveal the gallery" disabled>
          <span class="uni-hold">Hold to thaw</span>
        </button>
      </div>`;

    const flight = el.querySelector(".uni-flight"), button = el.querySelector(".uni-ice");
    const ice = mountIce(button);
    const pin = el.querySelector(".uni-pin"), sky = el.querySelector(".uni-sky"), layer = el.querySelector(".uni-marks");
    const copies = [...el.querySelectorAll(".uni-copy")], rail = el.querySelector(".uni-rail"), railBtns = [...rail.querySelectorAll("button")];
    const key = el.querySelector(".uni-key"), armsEl = el.querySelector(".uni-arms"), find = el.querySelector(".uni-find");
    const armLabs = [...armsEl.querySelectorAll(".uni-arm")];
    const lines = [...el.querySelectorAll(".uni-lines line")];
    const card = el.querySelector(".uni-card"), q = el.querySelector(".uni-q"), sug = el.querySelector(".uni-sug");
    const slop = [...el.querySelectorAll(".uni-slop-w")].map((w, i) => ({ w, ph: i / SLOP.length }));

    for (const s of stars) {
      const b = document.createElement("button");
      b.type = "button"; b.tabIndex = -1; b.dataset.cursor = "Open";
      b.className = `uni-star k-${s.kind}${s.kind === "element" || R() < 0.22 ? " spiky" : ""}`;
      b.style.setProperty("--s", s.size.toFixed(2)); b.style.setProperty("--a", s.dim.toFixed(2));
      b.setAttribute("aria-label", `${s.t}: ${s.d}`);
      b.innerHTML = "<i></i>";
      const n = document.createElement("span");
      n.className = `uni-name k-${s.kind}`; n.textContent = s.t; n.setAttribute("aria-hidden", "true");
      layer.append(b, n);
      s.b = b; s.n = n; s.nw = s.t.length * 7.3 + 14;
      b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") show(s); });
      b.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") hide(s); });
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        // Touch: the first tap reads the star, a second tap on it goes there.
        if (e.pointerType === "touch" && hot !== s) { show(s); flyTo(s); return; }
        flyTo(s, () => (s.kind === "effect" ? goTo("shaders") : goTo(s.kind, s.i)));
      });
    }

    /* ---------------------------------------------------------------- hover card + pairs */
    let hot = null, cardW = 320, cardH = 120;
    function show(s) {
      if (hot && hot !== s) hot.b.classList.remove("hot");
      hot = s;
      card.querySelector(".uni-card-k").textContent = `${s.kind === "element" ? "Element" : s.kind === "style" ? "Style" : "Effect"} · ${s.fam}`;
      card.querySelector(".uni-card-t").textContent = s.t;
      card.querySelector(".uni-card-d").textContent = clip(s.d);
      card.querySelector(".uni-card-p").textContent = s.rel.length ? "Pairs with " + s.rel.slice(0, 3).map((r) => r.t).join(", ") + (s.rel.length > 3 ? ` and ${s.rel.length - 3} more` : "") : "";
      card.dataset.kind = s.kind;
      card.classList.add("on");
      s.b.classList.add("hot");
      cardW = card.offsetWidth; cardH = card.offsetHeight;
      place();
    }
    function hide(s) { if (hot !== s || focus.s === s) return; hot = null; card.classList.remove("on"); s.b.classList.remove("hot"); }
    function place() {
      if (!hot) return;
      if (view.w < 768) { card.style.transform = `translate3d(16px,${(view.h - cardH - 24).toFixed(0)}px,0)`; return; }
      const left = hot.sx < view.w * 0.6;
      const y = Math.min(view.h - cardH - 16, Math.max(80, hot.sy + 26));
      card.style.transform = `translate3d(${(left ? hot.sx + 40 : hot.sx - 40 - cardW).toFixed(0)}px,${y.toFixed(0)}px,0)`;
    }

    /* ---------------------------------------------------------------- scroll, drag, lean, focus */
    let prog = 0, active = false, behindIce = false, lastApproach = -1;
    let edgeT = 1, edgeB = 0;
    const flightLength = () => 3 * view.h;
    // On screen or not comes from the section's own box, not from trigger positions: those go stale when the page
    // above changes height or the scroll jumps, and the sky then drew in the section's first strip with a camera
    // that had never been placed (a white band under Works, the arm labels piled at the corner).
    new IntersectionObserver(([e]) => { active = e.isIntersecting; if (!active) { ice.reset(); if (hot) hide(hot); } }).observe(el);
    // The sky dissolves at its leading edge as the section slides in and out, so it never cuts across the page.
    const edges = () => {
      const top = el.getBoundingClientRect().top;
      edgeT = Math.min(1, Math.max(0, 3 * top / view.h));
      prog = Math.min(1, Math.max(0, -top / flightLength()));
      const approach = reduced ? 1 : smooth(0, 1, (-top - flightLength()) / view.h);
      edgeB = reduced ? 0 : approach;
      ice.enter(approach);
      if (reduced || approach === lastApproach) return;
      lastApproach = approach;
      const hidden = approach === 1;
      if (hidden !== behindIce) { behindIce = hidden; sh.pause(hidden); }
      flight.inert = approach > 0.35;
      flight.style.opacity = 1 - smooth(0, 0.45, approach);
    };
    const pAt = (p) => el.getBoundingClientRect().top + window.scrollY + p * flightLength();
    railBtns.forEach((b) => b.addEventListener("click", () => { const c = CH[+b.dataset.i]; lenis.scrollTo(pAt(Math.min(1, (c.a + c.b) / 2)), { duration: 1.4 }); }));

    const orbit = { yaw: 0, pitch: 0, vy: 0, vp: 0, drag: false, moved: 0 };
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    let lx = 0, ly = 0, lt = 0;
    pin.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.pointerType === "touch" || e.target.closest(".uni-star, a, button, input, .uni-sug")) return;
      orbit.drag = true; orbit.moved = 0; orbit.vy = orbit.vp = 0; lx = e.clientX; ly = e.clientY; lt = performance.now();
      pin.setPointerCapture(e.pointerId); pin.classList.add("dragging");
    });
    pin.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      lean.tx = e.clientX / view.w - 0.5; lean.ty = e.clientY / view.h - 0.5;
      if (!orbit.drag) return;
      const now = performance.now(), dt = Math.max(8, now - lt);
      const dy = -(e.clientX - lx) * 0.005, dp = (e.clientY - ly) * 0.004;
      orbit.moved += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
      orbit.yaw += dy; orbit.pitch = Math.max(-0.5, Math.min(0.6, orbit.pitch + dp));
      orbit.vy = (dy / dt) * 16; orbit.vp = (dp / dt) * 16;
      lx = e.clientX; ly = e.clientY; lt = now;
    });
    const up = () => {
      if (orbit.drag && orbit.moved < 4 && focus.s) release(); // a click on empty sky lets go of a star
      orbit.drag = false; pin.classList.remove("dragging");
    };
    pin.addEventListener("pointerup", up); pin.addEventListener("pointercancel", up);

    /* Fly to a star: the camera eases from its scroll pose to a close pose on the star, and holds there. */
    const focus = { s: null, f: 0, p: 0, tw: null };
    function starWorld(s, rot) { return toWorld(s.x, s.z, s.y, rot); }
    function flyTo(s, then) {
      focus.s = s; focus.p = prog;
      show(s);
      focus.tw?.kill();
      focus.tw = gsap.to(focus, { f: 1, duration: reduced ? 0 : 1.15, ease: "inOut", onComplete: () => { if (then) setTimeout(() => { then(); setTimeout(() => release(true), 900); }, reduced ? 0 : 180); } });
    }
    function release(now) {
      if (!focus.s) return;
      focus.tw?.kill();
      focus.tw = gsap.to(focus, { f: 0, duration: now || reduced ? 0 : 0.9, ease: "inOut", onComplete: () => { const s = focus.s; focus.s = null; if (s && hot === s) hide(s); } });
    }
    addEventListener("keydown", (e) => { if (e.key === "Escape" && focus.s && active) release(); });

    /* Search: type, pick, fly. */
    const pool = stars.map((s) => ({ s, k: (s.t + " " + s.fam).toLowerCase() }));
    let found = [], sel = 0;
    function renderSug() {
      sug.innerHTML = found.map((s, i) => `<li role="option" id="uni-o${i}" aria-selected="${i === sel}" data-i="${i}" class="k-${s.kind}"><i></i><span>${esc(s.t)}</span><em>${esc(s.fam)}</em></li>`).join("");
      q.setAttribute("aria-expanded", found.length ? "true" : "false");
      if (found.length) q.setAttribute("aria-activedescendant", "uni-o" + sel); else q.removeAttribute("aria-activedescendant");
    }
    q.addEventListener("input", () => {
      const v = q.value.trim().toLowerCase();
      found = v ? pool.filter((p) => p.k.includes(v)).sort((a, b) => a.k.indexOf(v) - b.k.indexOf(v)).slice(0, 6).map((p) => p.s) : [];
      sel = 0; renderSug();
    });
    q.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (found.length) { sel = (sel + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length; renderSug(); } }
      else if (e.key === "Enter" && found[sel]) { e.preventDefault(); pick(found[sel]); }
      else if (e.key === "Escape") { q.value = ""; found = []; renderSug(); q.blur(); }
    });
    sug.addEventListener("pointerdown", (e) => { const li = e.target.closest("li"); if (li) { e.preventDefault(); pick(found[+li.dataset.i]); } });
    function pick(s) { q.value = s.t; found = []; renderSug(); q.blur(); flyTo(s); }

    /* ---------------------------------------------------------------- camera */
    // Keyframes. Chapters 02 and 03 ride with the galaxy (their poses turn with it), so their framing holds.
    const styleArm = (r) => { const t = crest(1, r); return [r * Math.cos(t), 0, r * Math.sin(t)]; };
    const C1 = styleArm(6.4), C1o = norm([C1[0], 0, C1[2]]); // a styles cluster mid-arm
    const KEYS = [
      { p: 0.0, pos: [-15, 13, 14], tgt: [-2.5, 3.2, -1.5], z: 0.92, subj: [0, 0, 0] },
      { p: 0.12, pos: [-16, 12.4, 12.6], tgt: [-2.5, 3.2, -1.5], z: 0.92, subj: [0, 0, 0] },
      { p: 0.27, pos: add(C1, [C1o[0] * 4.2, 3.4, C1o[2] * 4.2]), tgt: add(C1, [-C1o[0] * 0.8, 0, -C1o[2] * 0.8]), z: 0.9, co: 1 },
      { p: 0.35, pos: add(C1, [C1o[0] * 3.8 + C1o[2] * 1.2, 3.0, C1o[2] * 3.8 - C1o[0] * 1.2]), tgt: add(C1, [-C1o[0] * 0.8 + C1o[2] * 0.6, 0, -C1o[2] * 0.8 - C1o[0] * 0.6]), z: 0.9, co: 1 },
      { p: 0.49, pos: [12, 21, -3], tgt: [-1.5, 0, 0.5], z: 0.95 },
      { p: 0.57, pos: [12.6, 20.4, -2.2], tgt: [-1.5, 0, 0.5], z: 0.95 },
      { p: 0.72, pos: add(BH, [4.6, 1.4, 9.6]), tgt: add(BH, [-2.3, -0.7, 0]), z: 0.88, subj: BH },
      { p: 0.82, pos: add(BH, [3.1, 1.0, 7.9]), tgt: add(BH, [-2.1, -0.35, 0.2]), z: 0.86, subj: BH },
      { p: 0.94, pos: [24, 17, 33], tgt: [3, 4.5, -1], z: 0.9, subj: [7.5, 1.5, -3] },
      { p: 1.0, pos: [25.5, 18, 34.5], tgt: [3, 4.5, -1], z: 0.9, subj: [7.5, 1.5, -3] },
    ];
    // Between keys the camera eases in and out (no spline overshoot), so every chapter settles into its picture.
    function along(p, rot) {
      let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
      // Portrait screens aim at each chapter's subject instead of leaving room for copy beside it.
      const tall = view.w / view.h < 1 ? 0.75 : 0;
      const w = (k) => { k = k.co ? { ...k, pos: roty(k.pos, rot), tgt: roty(k.tgt, rot) } : k; return tall && k.subj ? { ...k, tgt: mix3(k.tgt, k.subj, tall) } : k; };
      const a = w(KEYS[i]), b = w(KEYS[i + 1]);
      let t = Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p)));
      t = t * t * t * (t * (t * 6 - 15) + 10);
      return { pos: mix3(a.pos, b.pos, t), tgt: mix3(a.tgt, b.tgt, t), z: a.z + (b.z - a.z) * t };
    }
    const cam = { pos: [0, 0, 0], f: [0, 0, -1], r: [1, 0, 0], u: [0, 1, 0], z: 0.9 };
    // Entry hook for the dive from 01 (average.js drives arrive.v from 1 to 0): the camera starts far back on its line
    // of sight and comes in to the opening pose. at() is where the core sits on screen when the arrival starts.
    const arrive = { v: 0, pin, at: () => { const v = arrive.v; arrive.v = 1; camera(0, 0, 0); arrive.v = v; return project([0, 0, 0]); } };
    el.__arrive = arrive;
    function camera(p, rot, t) {
      const k = along(p, rot);
      if (arrive.v > 0) k.pos = add(k.tgt, scl(sub(k.pos, k.tgt), 1 + 6 * arrive.v));
      if (focus.f > 0 && focus.s) {
        // A close pose on the star: a little outside it and above, looking back toward the core.
        const P = starWorld(focus.s, rot), out = norm([P[0] || 0.01, 0, P[2] || 0.01]);
        const e = focus.f * focus.f * (3 - 2 * focus.f);
        k.pos = mix3(k.pos, add(P, [out[0] * 3.4, 2.5, out[2] * 3.4]), e);
        k.tgt = mix3(k.tgt, add(P, [-out[0] * 0.8, -0.2, -out[2] * 0.8]), e);
        k.z = k.z + (0.86 - k.z) * e;
      }
      // A slow hand-held drift so the opening never freezes.
      const drift = reduced ? 0 : 0.035 * Math.sin(t * 0.11);
      const yaw = orbit.yaw + lean.x * 0.07 + drift, pitch = orbit.pitch - lean.y * 0.05;
      let o = sub(k.pos, k.tgt);
      o = roty(o, yaw);
      const ax = norm(cross(o, [0, 1, 0])), co = cross(ax, o), cp = Math.cos(pitch), sp = Math.sin(pitch);
      o = [o[0] * cp + co[0] * sp, o[1] * cp + co[1] * sp, o[2] * cp + co[2] * sp];
      // Never let a drag lay the galaxy edge-on (it is a thin disk) or flip the camera under the hole.
      const d = Math.hypot(...o), el = Math.asin(o[1] / d);
      const lo = Math.min(p < 0.62 ? 0.17 : -0.2, Math.asin((k.pos[1] - k.tgt[1]) / Math.hypot(...sub(k.pos, k.tgt))));
      if (el < lo) {
        const hz = Math.hypot(o[0], o[2]) || 1, c = (Math.cos(lo) * d) / hz;
        o = [o[0] * c, Math.sin(lo) * d, o[2] * c];
        if (!orbit.drag) orbit.vp = Math.max(0, orbit.vp);
        orbit.pitch += lo - el;
      }
      cam.pos = add(k.tgt, o);
      cam.f = norm(sub(k.tgt, cam.pos));
      cam.r = norm(cross(cam.f, [0, 1, 0]));
      cam.u = cross(cam.r, cam.f);
      // Portrait screens see less sideways; widen the lens there so every chapter's picture still fits.
      cam.z = k.z * Math.max(1, Math.pow(1.45 / (view.w / view.h), 0.55));
    }
    function project(w) {
      const qv = sub(w, cam.pos), z = dot(qv, cam.f);
      if (z < 0.25) return null;
      return [view.w / 2 + (dot(qv, cam.r) / z / cam.z) * view.h, view.h / 2 - (dot(qv, cam.u) / z / cam.z) * view.h, z];
    }

    /* ---------------------------------------------------------------- the sky tile */
    const t0 = performance.now();
    const U = { CP: [0, 0, 0], CF: [0, 0, -1], CR: [1, 0, 0], CU: [0, 1, 0], Z: 0.9, ROT: 0, BH, BHN, RS, EX: 1, ET: 0, EB: 0, KN };
    // The opening pose is in place before the sky's first draw, whatever runs first.
    camera(reduced ? 0.02 : 0, 0, 0);
    Object.assign(U, { CP: cam.pos, CF: cam.f, CR: cam.r, CU: cam.u, Z: cam.z, ET: 1 });
    const sh = tile(sky, "cosmos", { uniforms: () => U });
    el.__sky = sh; // handle for checks (render scale)

    /* ---------------------------------------------------------------- per frame */
    let q8 = 1, ema = 16.7, seen = 0, chap = -1, copyRect = null;
    const fades = new Map();
    const setFade = (node, v) => {
      const o = fades.get(node);
      if (o !== undefined && Math.abs(o - v) < 0.004) return;
      fades.set(node, v);
      node.style.opacity = v.toFixed(3);
      node.style.visibility = v < 0.01 ? "hidden" : "visible";
    };
    const placed = [];
    const overlaps = (x, y, w, h) => {
      if (copyRect && x < copyRect.r && x + w > copyRect.l && y < copyRect.b && y + h > copyRect.t) return true;
      for (const b of placed) if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return true;
      return false;
    };
    const named = new Set();

    function frame(now, dt) {
      if (!active) return;
      edges();
      if (behindIce) return;
      ema += (Math.min(dt, 100) - ema) * 0.05;
      if (++seen > 90 && ema > 21 && q8 > 0.55) { q8 = Math.max(0.55, q8 - 0.15); sh.scale(q8); seen = 0; ema = 16.7; }
      const t = (now - t0) / 1000;
      // The galaxy turns visibly but within a bounded sweep, so the chapters that ride with it stay composed.
      const rot = reduced ? 0 : 0.6 * Math.sin(t * (0.012 / 0.6));
      if (!orbit.drag) {
        const k = Math.pow(0.92, dt / 16.7);
        orbit.yaw += orbit.vy; orbit.pitch = Math.max(-0.5, Math.min(0.6, orbit.pitch + orbit.vp));
        orbit.vy *= k; orbit.vp *= k;
      }
      const lk = 1 - Math.exp(-dt / 220);
      lean.x += (lean.tx - lean.x) * lk; lean.y += (lean.ty - lean.y) * lk;
      const p = reduced ? 0.02 : prog;
      if (focus.s && !reduced && Math.abs(p - focus.p) > 0.025 && focus.f > 0.5 && !focus.tw?.isActive()) release();
      camera(p, rot, t);
      U.CP = cam.pos; U.CF = cam.f; U.CR = cam.r; U.CU = cam.u; U.Z = cam.z; U.ROT = rot; U.ET = edgeT; U.EB = edgeB;

      /* Chapter copy: each fades in and out over its own stretch of the scroll. */
      const ci = reduced ? 0 : chapterAt(p);
      copies.forEach((c, i) => {
        const v = reduced ? (i === 0 ? 1 : 0) : (i === 0 ? 1 : smooth(CH[i].a - 0.04, CH[i].a + 0.02, p)) * (1 - smooth(CH[i].b - 0.02, CH[i].b + 0.03, p));
        setFade(c, v * (1 - focus.f)); // a star in focus takes the stage
        const y = (1 - v) * (p < CH[i].a ? 36 : -36);
        if (v > 0.01) c.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      });
      if (ci !== chap) {
        chap = ci;
        railBtns.forEach((b, i) => b.classList.toggle("on", i === ci));
        const c = copies[ci], r = c.querySelector(".uni-h").getBoundingClientRect(), pr = c.querySelector(".uni-p").getBoundingClientRect();
        copyRect = { l: 0, r: Math.max(r.right, pr.right) + 24, t: Math.min(r.top, pr.top) - 24 + (c.style.transform ? 0 : 0), b: Math.max(r.bottom, pr.bottom) + 24 };
      }

      /* Galaxy layers: stars through chapter 03 (and whenever a star is in focus), arm labels in 01, names in 02-03. */
      const galaxyOn = reduced ? 1 : 1 - smooth(0.6, 0.68, p);
      const m = Math.max(galaxyOn, focus.f) * (1 - edgeB);
      setFade(layer, m); setFade(key, reduced ? 1 : galaxyOn * (1 - smooth(0.36, 0.44, p)));
      setFade(find, view.w < 768 ? 0 : m);
      const armsOn = reduced ? 1 : (1 - smooth(0.12, 0.2, p)) * (1 - focus.f);
      setFade(armsEl, armsOn);
      const lit = hot ?? focus.s ?? (smooth(0.43, 0.48, p) * (1 - smooth(0.58, 0.62, p)) > 0.5 ? featured : null);
      const namesOn = focus.f > 0.3 || (!reduced && p > 0.17 && p < 0.41);

      if (m > 0.01) {
        for (const s of stars) {
          const P = project(starWorld(s, rot));
          if (!P || P[0] < -60 || P[0] > view.w + 60 || P[1] < -60 || P[1] > view.h + 60) { if (s.on) { s.b.style.visibility = "hidden"; s.on = false; } s.sz = 0; continue; }
          if (!s.on) { s.b.style.visibility = ""; s.on = true; }
          s.sx = P[0]; s.sy = P[1]; s.sz = P[2];
          const sc = Math.max(0.45, Math.min(1.6, 20 / P[2]));
          s.b.style.transform = `translate3d(${P[0].toFixed(1)}px,${P[1].toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
        }
        /* Names: the stars nearest the middle of the frame (and the lit constellation) get labels, never overlapping. */
        placed.length = 0;
        const want = new Set();
        if (namesOn || lit) {
          const cx = view.w * 0.55, cy = view.h * 0.5;
          const cand = stars.filter((s) => s.on && s.sz > 0 && (namesOn || s === lit || lit?.rel.includes(s)));
          for (const s of cand) s.score = Math.hypot(s.sx - cx, s.sy - cy) / view.h + s.sz * 0.012 - (s === lit ? 9 : lit?.rel.includes(s) ? 5 : 0) - (s.kind === "element" ? 0.1 : 0);
          cand.sort((a, b) => a.score - b.score);
          const max = view.w < 768 ? 6 : 16;
          for (const s of cand) {
            if (want.size >= max) break;
            const x = s.sx + 12, y = s.sy - 9, w = s.nw, h = 18;
            if (x + w > view.w - 8 || overlaps(x, y, w, h)) continue;
            placed.push([x - 4, y - 3, w + 8, h + 6]); want.add(s);
            s.n.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
          }
        }
        for (const s of named) if (!want.has(s)) { s.n.classList.remove("on"); named.delete(s); }
        for (const s of want) { if (!named.has(s)) { s.n.classList.add("on"); named.add(s); } s.n.classList.toggle("lit", s === lit || !!lit?.rel.includes(s)); }

        /* Arm names at each arm's outer end, nudged apart if they meet. */
        if (armsOn > 0.01) {
          const boxes = [];
          for (let k = 0; k < 3; k++) {
            // The arm's outer end, or further in if that end is off screen or under the copy.
            let P = null;
            for (const ra of [11.6, 10.2, 8.8, 7.4]) {
              const c = project(toWorld(ra * Math.cos(crest(k, ra)), ra * Math.sin(crest(k, ra)), 0, rot));
              if (!c || c[0] < 90 || c[0] > view.w - 90 || c[1] < 90 || c[1] > view.h - 90) continue;
              if (copyRect && c[0] - 80 < copyRect.r && c[1] + 16 > copyRect.t && c[1] - 16 < copyRect.b) continue;
              P = c; break;
            }
            let x = P ? P[0] : -999, y = P ? P[1] : -999;
            for (const b of boxes) if (Math.abs(b[0] - x) < 150 && Math.abs(b[1] - y) < 30) y = b[1] + 32;
            if (view.w >= 1024 && x > view.w - 330 && Math.abs(y - view.h / 2) < 130) x = view.w - 330; // clear of the chapter rail
            boxes.push([x, y]);
            armLabs[k].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
          }
          const H = project(add(BH, [0, RS * 8, 0]));
          armLabs[3].style.transform = H ? `translate3d(${H[0].toFixed(1)}px,${H[1].toFixed(1)}px,0)` : "translate3d(-999px,0,0)";
        }
        place();
      }

      /* Constellation lines from the lit star to its pairs. */
      const rel = lit && m > 0.01 && lit.on ? lit.rel.filter((r) => r.on) : [];
      lines.forEach((ln, i) => {
        const r = rel[i];
        if (!r) { if (ln.__on) { ln.style.opacity = "0"; ln.__on = false; } return; }
        ln.setAttribute("x1", lit.sx.toFixed(1)); ln.setAttribute("y1", lit.sy.toFixed(1));
        ln.setAttribute("x2", r.sx.toFixed(1)); ln.setAttribute("y2", r.sy.toFixed(1));
        if (!ln.__on) { ln.style.opacity = "1"; ln.__on = true; }
      });
      for (const s of stars) { const on = !!lit && (s === lit || lit.rel.includes(s)); if (on !== !!s.litOn) { s.litOn = on; s.b.classList.toggle("lit", on); } }

      /* Defaults spiral into the hole, stretched and shrinking as they go; they only show near it. */
      const sv = reduced ? 0 : smooth(0.62, 0.74, p) * (1 - smooth(0.86, 0.92, p)) * (1 - edgeB);
      const e1 = norm(cross(BHN, [0, 0, 1])), e2 = cross(BHN, e1);
      const C = project(BH), shadow = C ? ((2.8 * RS) / C[2] / cam.z) * view.h : 0;
      for (const s of slop) {
        if (sv < 0.01) { if (s.vis !== false) { s.w.style.opacity = "0"; s.vis = false; } continue; }
        s.vis = true;
        const life = (t / 11 + s.ph) % 1;
        const r = RS * (11 * Math.pow(1 - life, 1.5) + 2.7);
        const ang = s.ph * 6.283 + 7 * Math.pow(life, 1.8) + t * 0.05;
        const at = (a) => add(BH, add(scl(e1, r * Math.cos(a)), scl(e2, r * Math.sin(a))));
        const w = at(ang), P = project(w);
        if (!P) { s.w.style.opacity = "0"; continue; }
        const nx = project(at(ang + 0.05));
        let deg = nx ? Math.atan2(nx[1] - P[1], nx[0] - P[0]) * 57.3 : 0;
        if (deg > 90) deg -= 180; else if (deg < -90) deg += 180; // always readable
        deg = Math.max(-30, Math.min(30, deg));
        const stretch = 1 + 2.2 * Math.pow(life, 3), thin = 1 - 0.75 * Math.pow(life, 2.5);
        const sc = Math.min(1.4, 9 / P[2]) * (1 - 0.6 * life);
        const behind = dot(sub(w, BH), cam.f);
        const off = C ? Math.hypot(P[0] - C[0], P[1] - C[1]) : 1e9;
        const op = sv * smooth(0, 0.12, life) * (1 - smooth(0.7, 0.92, life)) * (1 - smooth(-RS, RS * 2, behind)) * smooth(shadow * 1.3, shadow * 2.1, off) * (1 - smooth(view.w - 380, view.w - 300, P[0]));
        s.w.style.opacity = op.toFixed(3);
        s.w.style.transform = `translate3d(${P[0].toFixed(1)}px,${P[1].toFixed(1)}px,0) translate(-50%,-50%) rotate(${deg.toFixed(1)}deg) scale(${(sc * stretch).toFixed(3)},${(sc * thin).toFixed(3)})`;
      }
    }
    onFrame(frame);
  },
};
