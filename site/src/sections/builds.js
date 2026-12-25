// Whole builds: complete sites made with the skill, shown live and one at a time behind a door.
//
// A dark wall, one door, and light in the colour of the build falling through it onto the floor. The build itself is on the
// other side at its real size, so walking in is only the camera moving: the frame grows faster than what is behind it (two
// planes at two depths, see walk()) until the frame has passed you and you are standing in the site, which you can use.
// Scrolling along the wall takes you from door to door. Only the build behind the current door is loaded.
//
// Fill src/data/builds.json and the section appears (sections/index.js leaves it out while the file is empty):
//   { "slug": "leaven", "name": "Leaven", "for": "Bakeries that plan the night", "idea": "One sentence.", "ground": "#e8f0d8", "kind": "site" }
//   kind "app" puts the page in a phone-wide window. `page` replaces index.html when the way in is another file.
// ?build=<slug> shows any one folder of skills/taste-atlas/builds/ without an entry, for looking at a build while it is made.
import "./builds.css";
import { gsap, onFrame, view, reduced, opening, lenis, D } from "../lib/motion.js";
import entries from "../data/builds.json";

const asked = new URLSearchParams(location.search).get("build");
export const list = asked && /^[a-z0-9-]+$/.test(asked)
  ? [entries.find((b) => b.slug === asked) ?? { slug: asked, name: asked.replace(/-/g, " "), for: "Not listed yet", idea: "Opened by its folder name.", ground: "#d9e2ea", kind: "site" }]
  : entries;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const urlOf = (b) => new URL(`gallery/skills/taste-atlas/builds/${b.slug}/${b.page ?? ""}`, document.baseURI).href;

// A phone can't hold a second 3D site inside this one: it shows a still behind the door, and walking in opens the build itself.
const small = matchMedia("(pointer: coarse)").matches || !!window.__lite;

export default {
  id: "builds",
  mount(el) {
    const N = list.length;
    el.style.setProperty("--n", N);
    el.innerHTML = `
      <header class="open wrapx">
        <h2 class="open-h"><span class="open-l"><span>${NUM[N] ?? N} ${N === 1 ? "door." : "doors."}</span></span><span class="open-l open-r"><span>Walk <em>in.</em></span></span></h2>
        <div class="open-foot"><p class="open-lede">Whole sites, made by an agent that had a brief and this skill. Not pictures of them: each one is running behind its door.</p></div>
      </header>
      <div class="bd-track"><div class="bd-stage">
        <div class="bd-set" aria-hidden="true"><div class="bd-floor"></div><div class="bd-frame"></div></div>
        <div class="bd-site"><div class="bd-room"></div></div>
        <div class="bd-leafs" aria-hidden="true"><div class="bd-leaf"><b></b></div></div>
        <div class="bd-say"><p class="bd-n"></p><h3 class="bd-name"></h3><p class="bd-for"></p><p class="bd-idea"></p>
          <p class="bd-acts"><button type="button" class="btn go bd-in">Walk in</button><a class="bd-tab" target="_blank" rel="noopener">Open in a tab</a></p></div>
        <button type="button" class="btn go bd-out" hidden>Back to the atlas</button>
      </div></div>`;
    const $ = (q) => el.querySelector(q);
    opening($(".open"));
    const track = $(".bd-track"), stage = $(".bd-stage"), set = $(".bd-set"), site = $(".bd-site"), room = $(".bd-room"), leafs = $(".bd-leafs"), leaf = $(".bd-leaf"), say = $(".bd-say"), enter = $(".bd-in"), out = $(".bd-out"), tab = $(".bd-tab");
    const S = { i: -1, e: 0, side: 0, near: false, on: false, inside: false, W: 1, H: 1, top: 0 };

    // the door at rest, in stage px: a real door's proportions, standing on the floor line
    const door = () => { const phone = S.W < 760, h = S.H * (phone ? 0.46 : 0.66), w = Math.min(h * 0.62, S.W * 0.62); return { w, h, x: phone ? S.W / 2 : S.W * 0.68, y: phone ? S.H * 0.35 : S.H * 0.51 }; };

    /** Put the camera e of the way through the door (0 on the wall, 1 inside), side px along the wall. */
    function walk() {
      const d = door(), { W, H } = S, e = ease(clamp(S.e));
      const K = Math.max(W / d.w, H / d.h) * 1.04, k = 1 / lerp(1, 1 / K, e); // steady steps: distance, not size, falls evenly
      const s0 = Math.max(d.h / H, d.w / W) * 1.02, g = (s0 - 1 / K) / (1 - s0), s = Math.max((s0 * (1 + g)) / (1 / k + g), Math.min(1, (d.h * k) / H), Math.min(1, (d.w * k) / W)); // the room stands g door-distances further back, and always fills the frame
      const cx = lerp(d.x, W / 2, e) + S.side * (1 - e), cy = lerp(d.y, H / 2, e), hw = (d.w * k) / 2, hh = (d.h * k) / 2;
      set.style.transform = leafs.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${k.toFixed(4)})`;
      set.style.setProperty("--dw", d.w + "px"); set.style.setProperty("--dh", d.h + "px"); leafs.style.setProperty("--dw", d.w + "px"); leafs.style.setProperty("--dh", d.h + "px");
      site.style.clipPath = e >= 1 ? "none" : `inset(${Math.max(0, cy - hh).toFixed(1)}px ${Math.max(0, W - cx - hw).toFixed(1)}px ${Math.max(0, H - cy - hh).toFixed(1)}px ${Math.max(0, cx - hw).toFixed(1)}px)`;
      room.style.transform = `translate3d(${(cx - W / 2).toFixed(1)}px,${(cy - H / 2).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
      const words = clamp(1 - S.e * 4) * clamp(1 - Math.abs(S.side) / (W * 0.22)); say.style.opacity = words.toFixed(3); say.style.visibility = words < 0.02 ? "hidden" : "";
    }
    function put(i) { // stand in front of door i
      if (i === S.i) return; S.i = i; const b = list[i];
      el.style.setProperty("--ground", b.ground);
      $(".bd-n").textContent = N > 1 ? `${i + 1} of ${N}` : ""; $(".bd-name").textContent = b.name; $(".bd-for").textContent = b.for; $(".bd-idea").textContent = b.idea; $(".bd-leaf b").textContent = b.name; tab.href = urlOf(b);
      enter.setAttribute("aria-label", `Walk into ${b.name}`);
      load();
    }
    function load() {
      room.replaceChildren(); if (!S.near || S.i < 0) return;
      const b = list[S.i];
      if (small && !asked) { const still = new Image(); still.src = `doors/${b.slug}.webp`; still.alt = ""; still.decoding = "async"; room.append(still); return; }
      const f = document.createElement("iframe");
      f.title = b.name; f.src = urlOf(b); f.tabIndex = -1; f.inert = true; f.className = b.kind === "app" ? "is-app" : "";
      room.append(f);
    }

    function measure() { S.W = stage.clientWidth; S.H = stage.clientHeight; S.top = track.getBoundingClientRect().top + scrollY; walk(); }
    new ResizeObserver(measure).observe(stage);
    new IntersectionObserver(([e]) => { if (e.isIntersecting === S.near) return; S.near = e.isIntersecting; if (S.i < 0) put(0); else load(); }, { rootMargin: "60% 0px" }).observe(el);
    new IntersectionObserver(([e]) => { S.on = e.isIntersecting; if (S.on) measure(); }).observe(track);
    onFrame(() => {
      if (!S.on || S.inside) return;
      const x = clamp((view.y - S.top) / view.h / 1.2, 0, N - 1), i = Math.min(N - 1, Math.round(x)), off = x - i; // one door per 1.2 screens
      if (i !== S.i) put(i);
      // stop between two doors and the nearer one comes to you, so nobody is left in front of a bare wall
      S.rest = reduced ? 1 : clamp((S.rest ?? 0) + (view.y === S.y ? 0.04 : -0.12)); S.y = view.y;
      const slide = Math.sign(off) * ease(clamp((Math.abs(off) - 0.3) / 0.2)) * (1 - ease(S.rest)), side = -slide * S.W * 0.9;
      const open = (view.y - S.top) / view.h > -0.35 && Math.abs(slide) < 0.6; leaf.classList.toggle("is-open", open);
      if (side !== S.side) { S.side = side; walk(); }
    });

    const root = document.documentElement;
    function go(inside) {
      if (inside === S.inside) return;
      const f = room.querySelector("iframe");
      if (inside) { measure(); S.inside = true; lenis.scrollTo(S.top + S.i * 1.2 * view.h, { immediate: true, force: true }); lenis.stop(); root.classList.add("is-inside"); leaf.classList.add("is-open"); }
      else { out.hidden = true; if (f) { f.inert = true; f.tabIndex = -1; } }
      gsap.to(S, { e: inside ? 1 : 0, side: 0, duration: reduced ? 0 : inside ? 1.3 : 0.8, ease: "inOut", overwrite: true, onUpdate: walk, onComplete: () => {
        walk();
        if (inside && small && !asked) { S.inside = false; S.e = 0; root.classList.remove("is-inside"); lenis.start(); location.href = urlOf(list[S.i]); return; }
        if (inside) { if (f) { f.inert = false; f.tabIndex = 0; } out.hidden = false; out.focus({ preventScroll: true }); }
        else { S.inside = false; root.classList.remove("is-inside"); lenis.start(); enter.focus({ preventScroll: true }); }
      } });
    }
    enter.addEventListener("click", () => go(true)); out.addEventListener("click", () => go(false));
    site.addEventListener("click", () => go(true));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && S.inside) go(false); });
  },
};
