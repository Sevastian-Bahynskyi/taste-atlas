// Every way to show work: each gallery and carousel the atlas keeps, one at a time, full size, on its own ground.
// The section is a tall track with a sticky full-screen stage. Scrolling first moves the gallery on screen (it turns,
// glides or steps with the scroll), then, past its stretch, the next one takes over with a wipe; after the last
// one the page carries on. A family strip says where you are and jumps to a family's first gallery.
//
// Only the gallery on screen runs. The AlignCanvas layouts share one WebGL engine (lib/align/engine.js), so a
// switch between two of them is the engine's own cross-fade; every other gallery is mounted when it is next (in a
// still moment) and torn down when it is two away. Nothing exists while the section is far from the screen.
// Near a boundary the scroll settles softly onto a gallery. Reduced motion: no scrubbed motion, plain cuts.
import "./ways.css";
import { gsap, onFrame, reduced, lenis, view, opening } from "../lib/motion.js";
import { FAMS, WAYS, mountWay } from "../lib/align/ways.js";
import { LAYOUTS } from "../lib/align/presets.js";
import { createAlignStage } from "../lib/align/engine.js";
import { picture, PICS } from "../lib/align/pics.js";

const pad = (n) => String(n).padStart(2, "0");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const N = WAYS.length;
const famOf = (id) => FAMS.find((f) => f.id === id);
const firstOf = (fid) => WAYS.findIndex((w) => w.fam === fid);
const preset = (w) => LAYOUTS.find((x) => x.id === w.align);
const GROUND = "#f4f4f4", HAZE = "#ffffff"; // the reference's room: light grey ground, white glass mist
const FONTS = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap";

export default {
  id: "ways",
  mount(el) {
    el.innerHTML = `
      <header class="open wrapx">
        <h2 class="open-h" aria-label="Every way to show work.">
          <span class="open-l" aria-hidden="true"><span>Every way</span></span>
          <span class="open-l open-r" aria-hidden="true"><span><em>to show</em> work.</span></span>
        </h2>
        <div class="open-foot">
          <p class="open-lede">Ask an agent for a gallery and you get a grid. Here are ${N} other answers: a ring, a globe, a wall, a stream, steps and lenses. The skill has 23.</p>
          <p class="hint"><span><b>Scroll</b> to turn each one</span></p>
        </div>
      </header>
      <div class="ways-track">
        <div class="ways-stage" role="region" aria-roledescription="gallery" aria-label="Galleries, one at a time">
          <div class="ways-gl" aria-hidden="true"></div>
          <div class="ways-slots"></div>
          <div class="ways-ui">
            <p class="ways-now" aria-live="polite"><span class="ways-num"><b>01</b> / ${pad(N)}</span><span class="ways-name"></span><span class="ways-line"></span></p>
            <nav class="ways-fams" aria-label="Gallery families">${FAMS.map((f) => `<button type="button" class="ways-fam" data-f="${f.id}">${esc(f.name)}</button>`).join("")}</nav>
          </div>
        </div>
      </div>`;

    const track = el.querySelector(".ways-track"), stage = el.querySelector(".ways-stage"), glHost = el.querySelector(".ways-gl"), slotsEl = el.querySelector(".ways-slots");
    const numB = el.querySelector(".ways-num b"), nameEl = el.querySelector(".ways-name"), lineEl = el.querySelector(".ways-line");
    const famBtns = [...el.querySelectorAll(".ways-fam")];

    opening(el.querySelector(".open"));

    // ---- geometry: each gallery owns `seg` px of the track; the stage is pinned for N * seg
    let seg = 600, top0 = 0, vh = innerHeight;
    const measure = () => {
      vh = stage.clientHeight || innerHeight;
      seg = Math.round(vh * (innerWidth < 700 ? 0.66 : 0.72));
      track.style.height = `${N * seg + vh}px`;
      top0 = track.getBoundingClientRect().top + view.y;
    };
    measure();
    addEventListener("resize", () => { measure(); for (const s of slots.values()) s.stale = true; });
    const at = (y) => clamp((y - top0) / seg, 0, N - 1e-4); // gallery index + q

    // ---- what the strip says
    function paint(i) {
      const w = WAYS[i];
      numB.textContent = pad(i + 1); nameEl.textContent = w.name; lineEl.textContent = w.line;
      stage.classList.toggle("is-dark", w.tone === "dark");
      famBtns.forEach((b) => { const on = b.dataset.f === w.fam; b.classList.toggle("is-on", on); on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); });
      // keep the family in view on a narrow strip, without moving the page
      const fb = famBtns.find((b) => b.dataset.f === w.fam), strip = fb.parentElement;
      if (strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({ left: fb.offsetLeft - (strip.clientWidth - fb.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
      stage.setAttribute("aria-label", `${w.name}, ${famOf(w.fam).name}, ${i + 1} of ${N}. ${w.line}`);
    }
    paint(0);

    // ---- the shared engine for the AlignCanvas layouts
    let eng = null, engOn = false;
    // No WebGL: the same pictures as a plain row that moves with the scroll, a step to the left for each gallery.
    function plainRow() {
      glHost.innerHTML = `<div class="ways-still"></div>`;
      const row = glHost.firstElementChild;
      for (let k = 0; k < PICS * 2; k++) { const c = document.createElement("canvas"); c.width = 480; c.height = 600; c.getContext("2d").drawImage(picture(k % PICS, 480, 600), 0, 0); row.append(c); }
    }
    const engine = () => {
      if (eng === null) { // false once it has failed: ask once, not every frame
        try { eng = createAlignStage(glHost, { picture, pics: PICS, ground: GROUND, haze: HAZE, reduced }); }
        catch (err) { console.warn("ways:", err.message); eng = false; plainRow(); }
      }
      return eng || null;
    };

    // ---- slots: one mounted gallery each (not the align ones)
    const slots = new Map(); // i -> { el, inst, ready }
    const ctxNow = () => ({ reduced, W: stage.clientWidth, H: stage.clientHeight });
    function slot(i) {
      let s = slots.get(i);
      if (s) return s;
      const w = WAYS[i];
      const box = document.createElement("div");
      box.className = "ways-slot"; box.dataset.way = w.id; box.style.background = w.bg || "";
      box.hidden = true;
      slotsEl.append(box);
      s = { i, el: box, inst: null, ready: null, dead: false };
      slots.set(i, s);
      return s;
    }
    // mounting builds a demo's pictures and scene in one go: it only happens while the scroll is calm (see tick)
    function mountSlot(s) {
      if (s.ready) return;
      const w = WAYS[s.i], box = s.el;
      s.ready = mountWay(w, box, ctxNow()).then((inst) => { if (s.dead) { inst.destroy(); return null; } s.inst = inst; box.classList.add("is-ready"); return inst; })
        .catch((err) => { console.warn("ways:", w.id, err?.message || err); box.classList.add("is-failed"); return null; });
    }
    function drop(i) {
      const s = slots.get(i); if (!s) return;
      s.dead = true; s.inst?.destroy(); s.el.remove(); slots.delete(i);
    }

    // ---- switching: cur is on screen; a wipe brings the next one up (or the last one down)
    const rushing = () => speed > vh * 0.12; // px a frame: a fling or a jump
    let cur = -1, anim = null, lastX = 0, engWant = -1, engShown = -1, engFade = 0;
    function show(i, dir) {
      if (i === cur) return;
      anim?.progress(1);
      const prev = cur, pw = WAYS[prev], w = WAYS[i];
      cur = i; paint(i);
      const z = (s, v) => { s.el.style.zIndex = v; };
      if (w.kind === "align") {
        engWant = i; engFade = pw?.kind === "align" && engShown >= 0 ? 0.6 : 0; // shown by tick once the scroll is calm
        engOn = true; glHost.hidden = false;
        if (pw && pw.kind !== "align") {
          // the old gallery wipes away (up when going on), the engine is underneath
          const s = slots.get(prev);
          if (s && !reduced && !rushing()) {
            z(s, 3);
            anim = gsap.fromTo(s.el, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: dir > 0 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)", duration: 0.75, ease: "inOut",
              onComplete: () => { s.el.hidden = true; s.el.style.clipPath = ""; anim = null; } });
            gsap.fromTo(glHost, { yPercent: dir > 0 ? 6 : -6 }, { yPercent: 0, duration: 0.75, ease: "out" });
          } else if (s) s.el.hidden = true;
        }
      } else {
        const s = slot(i);
        s.el.hidden = false; z(s, 4);
        for (const o of slots.values()) if (o !== s && !o.el.hidden) z(o, 2);
        const done = () => {
          anim = null;
          for (const o of slots.values()) if (o !== s) { o.el.hidden = true; o.el.style.clipPath = ""; }
          if (WAYS[cur].kind !== "align") { engOn = false; glHost.hidden = true; }
        };
        if (reduced || prev < 0 || rushing()) { s.el.style.clipPath = ""; done(); } // a fast run cuts instead of wiping
        else {
          anim = gsap.fromTo(s.el, { clipPath: dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75, ease: "inOut", onComplete: done });
          gsap.fromTo(s.el, { "--ty": dir > 0 ? "10vh" : "-10vh" }, { "--ty": "0vh", duration: 0.75, ease: "out" });
        }
      }
    }

    // ---- the frame: where the scroll is, what moves, what gets ready
    let live = false, lastY = -1, still = 0, dirY = 1, jumping = false, speed = 0;
    function tick(now, dt) {
      const y = view.y;
      const dy = lastY >= 0 ? Math.abs(y - lastY) : 0;
      speed += (dy - speed) * 0.25; // px a frame, followed
      if (y !== lastY) { if (lastY >= 0) dirY = Math.sign(y - lastY) || dirY; lastY = y; still = 0; } else still += dt;
      const calm = speed < vh * 0.05;
      const x = at(y), i = Math.min(N - 1, Math.floor(x)), q = x - i;
      // the stage grows to the full frame as it arrives
      const enter = clamp((y - top0) / vh + 1);
      stage.style.setProperty("--in", (1 - enter).toFixed(4));
      if (!jumping && i !== cur) show(i, i > cur ? 1 : -1);
      const w = WAYS[cur];
      const dq = x - lastX; lastX = x;
      if (w.kind === "align") { if (eng && !reduced) eng.drive(x * w.span); else if (eng === false) glHost.firstElementChild.style.transform = `translateX(${(-x / N * 50).toFixed(2)}%)`; }
      else { const s = slots.get(cur); s?.inst?.drive(clamp(x - cur), cur === i ? dq : 0, dt / 1000); }
      if (engOn && eng) eng.frame(now, dt);
      for (const s of slots.values()) if (s.inst && !s.el.hidden) s.inst.frame(now, dt);
      // the one on screen mounts once the scroll is calm (a fast run or a jump shows its ground only); the next one
      // gets ready in a still moment, or once the scroll is well into this one; the rest are let go
      if (calm && !jumping) {
        const sc = slots.get(cur); if (sc && WAYS[cur].kind !== "align") mountSlot(sc);
        if (engWant >= 0 && engWant !== engShown && engine()) { engShown = engWant; eng.show(preset(WAYS[engWant]).make(), { gsap, fade: engFade, idle: 0.35 }); }
        if (still > 150 || (q > 0.35 && q < 0.65)) {
          const want = q > 0.5 || dirY > 0 ? cur + 1 : cur - 1;
          if (want >= 0 && want < N && WAYS[want].kind !== "align") mountSlot(slot(want));
          else if (!eng && (WAYS[want]?.kind === "align")) engine();
        }
      }
      for (const k of [...slots.keys()]) if (Math.abs(k - cur) > 1 && !(anim && k === cur)) { const s = slots.get(k); if (s.el.hidden) drop(k); }
      for (const s of slots.values()) if (s.stale && s.i !== cur && s.el.hidden) drop(s.i);
      snap(y, x, i, q);
    }

    // ---- soft snap: stopped near a boundary, finish the move onto the gallery in the direction you were going
    let snapping = false, touching = false;
    function snap(y, x, i, q) {
      if (reduced || snapping || jumping || touching || still < 220 || still > 2000) return;
      if (y <= top0 || y >= top0 + N * seg) return;
      if ((i === 0 && q < 0.5) || (i === N - 1 && q > 0.5)) return;
      const edge = 0.16;
      let to = null;
      if (q > 1 - edge) to = dirY > 0 ? i + 1.5 : i + 0.5;
      else if (q < edge) to = dirY > 0 ? i + 0.5 : i - 0.5;
      if (to === null) return;
      snapping = true;
      lenis.scrollTo(top0 + to * seg, { duration: 0.7, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete: () => { snapping = false; still = 2001; } });
      setTimeout(() => { snapping = false; }, 900);
    }
    addEventListener("touchstart", () => {
      touching = true;
      if (snapping) { snapping = false; lenis.scrollTo(window.scrollY, { immediate: true, force: true }); } // a finger takes over at once
    }, { passive: true });
    addEventListener("touchend", () => { touching = false; still = 0; }, { passive: true });
    addEventListener("wheel", () => { still = 0; }, { passive: true });

    // ---- the family strip jumps to a family's first gallery
    famBtns.forEach((b) => b.addEventListener("click", () => {
      const i = firstOf(b.dataset.f); if (i < 0) return;
      measure();
      const to = top0 + (i + 0.5) * seg;
      jumping = true; show(i, i > cur ? 1 : -1);
      lenis.scrollTo(to, { duration: reduced ? 0 : 1.1, immediate: reduced, force: true, onComplete: () => { jumping = false; lastX = at(view.y); } });
      setTimeout(() => { jumping = false; }, 1600);
    }));

    // ---- alive only near the screen
    let off = null, fontsAsked = false;
    function wake() {
      if (live) return; live = true;
      if (!fontsAsked) { fontsAsked = true; const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; document.head.append(l); }
      measure();
      lastX = at(view.y); cur = -1;
      show(Math.min(N - 1, Math.floor(lastX)), 1);
      off = onFrame(tick);
    }
    function sleep() {
      if (!live) return; live = false;
      off?.(); off = null; anim?.kill(); anim = null;
      for (const k of [...slots.keys()]) drop(k);
      if (eng) { eng.destroy(); eng = null; } engOn = false; cur = -1; engWant = engShown = -1;
    }
    new IntersectionObserver((es) => { for (const e of es) e.isIntersecting ? wake() : sleep(); }, { rootMargin: "40% 0px" }).observe(track);
    addEventListener("pagehide", sleep);

    // a handle for checks: the ways, where each one starts on the page
    el.__ways = { WAYS, go: (i) => top0 + (i + 0.5) * seg, state: () => ({ cur, seg, top0, slots: [...slots.keys()], eng: !!eng }) };
  },
};
