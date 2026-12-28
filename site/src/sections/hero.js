// Hero: the pitch, performed. The first frame is the average: ten grey cards and one grey sentence, painted by
// index.html before this script arrives. Then a wave crosses the wall twice: first every letter is set in the site's own
// hand, and TASTE ATLAS stands there in bone on black; then each lands in a named style of its own while the second
// sentence rises. After that one letter changes every couple of seconds, a letter comes forward under the hand, and
// pressing one makes the whole page wear its style. Scrolling on turns the ten letters into one finished site.
import "./hero.css";
import { gsap, onFrame, reduced, view, D } from "../lib/motion.js";
import { SHORT } from "../lib/page.js";
import { place } from "../lib/place.js";
import { INSTALL, copyFrom } from "../lib/copy.js";
import { initChrome, goTo } from "../lib/chrome.js";
import { POSTERS, poster, readable } from "../lib/letters.js";
import { wearStyle, takeOff, isSkinnable, worn } from "../lib/skin.js";

const WORD = [..."TASTEATLAS"], HOME = "Kinetic Typography";
// The opening wall, chosen by eye: no two neighbours share a ground, and the site's own style is one of the ten.
const CAST = ["Swiss Style", "Psychedelic", "Art Deco", "Memphis", "Blueprint / Technical", "Cut-paper", "Pixel Art", "Bauhaus", HOME, "Vaporwave"];
const SEEN = "ta-intro-seen";
const BEAT = 2400; // ms between two changes at rest
const AVERAGE_FOR = D.ui, STEP = D.stagger, SECOND = D.move; // s: how long the average stands, the wave's step, the second wave's start

/** "Blueprint / Technical" is a filing name; people say "Blueprint". */
const say = (name) => name.split(" / ")[0];

export default {
  id: "hero",
  mount(el, atlas) {
    const away = !!place || location.hash.length > 1;
    initChrome(atlas);
    const styleAt = new Map(atlas.styles.map((x, i) => [x.name, i]));
    const names = Object.keys(POSTERS).filter((n) => styleAt.has(n) && isSkinnable(n));

    el.innerHTML = `
      <h1 class="sr">Taste Atlas</h1>
      <div class="hero-hold"><div class="hero-first">
        <div class="hero-wall is-average" role="toolbar" aria-label="Taste Atlas, each letter in a named style. Press one to wear it.">
          ${WORD.map((l, i) => `<button type="button" class="hero-t" data-cursor="Wear it" tabindex="${i ? -1 : 0}"><span class="hero-n" aria-hidden="true"></span></button>`).join("")}
        </div>
        <div class="hero-foot wrapx">
          <div>
            <p class="hero-claim is-average"><span><i>Your agent ships <br>the average.</i></span><span class="hero-claim-b"><i>This gives it taste.</i></span></p>
            <ol class="hero-steps"><li>Paste one line into a terminal.</li><li>Open your AI coding tool.</li><li class="hero-ask">Ask. “Make it <a href="#styles">Bauhaus</a>.”</li></ol>
          </div>
          <div class="hero-side">
            <p class="hero-sub">A free folder of design knowledge for Claude Code, Codex, Cursor and other AI coding tools. With it they build whole websites and apps that look like somebody meant them.</p>
            <div class="hero-ctas">
              ${SHORT ? `<a class="btn go hero-install" href="#install">Install</a>` : `<button type="button" class="btn go hero-install" title="${INSTALL}">Copy install command</button>`}
              <a class="btn" href="#builds">${SHORT ? "See builds" : "See what comes out"}</a>
            </div>
          </div>
        </div>
        <div class="hero-site" aria-hidden="true">${WORD.map((_, i) => `<i style="--c:${i % 5};--r:${Math.floor(i / 5)}"></i>`).join("")}</div>
        <p class="hero-out"><span>The same agent, with this.</span></p>
      </div></div>`;

    const wall = el.querySelector(".hero-wall"), claim = el.querySelector(".hero-claim"), ask = el.querySelector(".hero-ask a");
    const tiles = [...wall.querySelectorAll(".hero-t")].map((t, i) => ({ el: t, L: WORD[i], name: null, label: t.querySelector(".hero-n") }));
    let aspect = 1, hot = -1;

    // ---------- the way out: letter by letter the wall becomes one finished site, and that fills the screen
    const hold = el.querySelector(".hero-hold"), pieces = [...el.querySelectorAll(".hero-site i")], out = el.querySelector(".hero-out"), first1 = el.querySelector(".hero-first"), foot = el.querySelector(".hero-foot");
    let far0 = null, shown = -1, pictured = false;
    onFrame(() => {
      const far = Math.max(1, far0 ?? (far0 = hold.offsetHeight - first1.offsetHeight)), p = Math.min(1, Math.max(0, view.y / far));
      if (p === shown) return; shown = p;
      if (p > 0 && !pictured) { pictured = true; first1.classList.add("has-site"); } // the picture is fetched with the first scroll
      pieces.forEach((n, i) => { const at = (i % 5) * 0.07 + Math.floor(i / 5) * 0.16, k = Math.min(1, Math.max(0, (p - 0.06 - at) / 0.3)), e = 1 - (1 - k) ** 3; n.style.clipPath = k < 1 ? `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)` : "none"; // a finished piece has no edge left to show
      n.style.setProperty("--lift", ((1 - e) * 22).toFixed(2) + "%"); });
      foot.inert = p > 0.3; wall.inert = p > 0.5;
      out.style.opacity = Math.min(1, Math.max(0, (p - 0.72) / 0.14)).toFixed(3);
    });
    const refar = () => { far0 = null; shown = -1; };
    addEventListener("resize", refar); document.fonts?.ready.then(refar);

    // ---------- one tile, one style
    function set(i, name, animate = true) {
      const t = tiles[i];
      t.name = name;
      const old = [...t.el.querySelectorAll(".hero-art")];
      const art = document.createElement("span");
      art.className = "hero-art";
      art.innerHTML = poster(name, t.L, aspect);
      t.el.insertBefore(art, t.label);
      const drop = () => old.forEach((o) => o.remove());
      const flood = POSTERS[name]?.flood;
      if (!animate || reduced || !old.length || flood === "cut") drop();
      else {
        art.classList.add("is-in", "in-" + flood);
        art.addEventListener("animationend", () => { drop(); art.className = "hero-art"; }, { once: true });
      }
      const real = name !== "average";
      t.label.textContent = real ? say(name) : "";
      t.el.setAttribute("aria-label", real ? `${t.L}, ${name}. Wear it.` : t.L);
    }
    const speak = (name) => { name = worn() ?? name; // while the page wears a style, that is the one it asks for
       ask.textContent = say(name); ask.dataset.i = styleAt.get(name); };
    // With a terminal at hand the command is one press away; on a phone the button goes to the install block.
    const install = el.querySelector("button.hero-install");
    install?.addEventListener("click", () => copyFrom(install, INSTALL, "Paste it in a terminal"));
    ask.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); goTo("style", +ask.dataset.i); });

    /** The tile's shape decides the drawing: letters are fitted to it, not cropped. */
    function shape() {
      const r = wall.getBoundingClientRect(), next = Math.max(0.3, Math.min(2.2, (r.width / 5) / Math.max(1, r.height / 2)));
      if (Math.abs(next / aspect - 1) < 0.06) return false;
      aspect = next; return true;
    }

    // ---------- the opening
    let live = false, seen = false;
    try { seen = sessionStorage.getItem(SEEN) === "1"; sessionStorage.setItem(SEEN, "1"); } catch { /* private mode: play it */ }
    // The first frame leaves once this one, which looks the same, has been laid out.
    const first = document.getElementById("first");
    const settle = () => { // may be called twice: at the end of the timeline and by its clock
      el.classList.remove("is-opening"); wall.classList.remove("is-average"); claim.classList.remove("is-average");
      if (shape()) tiles.forEach((t, i) => set(i, t.name, false));
      if (live) return;
      speak("Bauhaus"); live = true;
      window.__atlasOpened = true; dispatchEvent(new Event("atlas:opened")); // main.js mounts the sections below now
    };
    const skip = seen || reduced || away;
    el.classList.toggle("is-opening", !skip); // before anything is measured, so nothing fades out first
    shape();
    if (skip) {
      wall.classList.add("is-instant");
      CAST.forEach((n, i) => set(i, n, false));
      settle(); first?.remove();
      requestAnimationFrame(() => wall.classList.remove("is-instant"));
    } else {
      tiles.forEach((_, i) => set(i, "average", false));
      first?.remove();
      const at = (i) => (i % 5 + Math.floor(i / 5) * 1.6) * STEP; // from the top left
      const tl = gsap.timeline({ paused: true, onComplete: settle });
      tl.add(() => wall.classList.remove("is-average"), AVERAGE_FOR);
      tiles.forEach((_, i) => tl.add(() => set(i, HOME), AVERAGE_FOR + at(i)).add(() => { shape(); set(i, CAST[i]); }, AVERAGE_FOR + SECOND + at(i) * 1.5));
      tl.add(() => {
        claim.classList.remove("is-average");
        gsap.from(claim.querySelectorAll("i"), { yPercent: 105, duration: D.move, ease: "out", stagger: 0.07 });
      }, AVERAGE_FOR + 0.12);
      tl.add(() => el.classList.remove("is-opening"), AVERAGE_FOR + SECOND + 0.35);
      tl.to({}, { duration: 0.5 });
      // Stepped by hand with a capped step: while the sections below mount, frames are long, and a wave that skips
      // frames is a cut. It may finish a little late; it never jumps.
      const off = onFrame((_, dt) => { tl.time(Math.min(tl.duration(), tl.time() + Math.min(dt, 40) / 1000)); if (tl.time() >= tl.duration()) { off(); settle(); } });
    }

    // ---------- at rest: one letter changes at a time, never next to its own kind, never the one under the hand
    const near = (i) => [i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1, i - 5, i + 5].map((k) => tiles[k]).filter(Boolean);
    const tone = (n) => POSTERS[n]?.tone;
    let queue = [], lastTile = -1, visible = true;
    function next() {
      if (!live || !visible || document.hidden) return;
      if (!queue.length) queue = gsap.utils.shuffle(names.slice());
      const free = tiles.map((_, i) => i).filter((i) => i !== hot && i !== lastTile);
      for (const name of queue) {
        if (tiles.some((t) => t.name === name)) continue;
        const spots = free.filter((i) => readable(name, tiles[i].L, aspect) && near(i).every((t) => tone(t.name) !== tone(name)));
        if (!spots.length) continue;
        const i = gsap.utils.random(spots);
        queue.splice(queue.indexOf(name), 1); lastTile = i;
        set(i, name); if (hot < 0) speak(name);
        return;
      }
      queue = [];
    }
    if (!reduced) setInterval(next, BEAT);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 }).observe(wall);

    // ---------- the hand
    function heat(i) {
      if (i === hot || !live) return;
      tiles[hot]?.el.classList.remove("is-hot");
      hot = i;
      tiles[i]?.el.classList.add("is-hot");
      if (i >= 0) speak(tiles[i].name);
    }
    wall.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") heat(tiles.findIndex((t) => t.el.contains(e.target))); });
    wall.addEventListener("pointerleave", () => heat(-1));
    wall.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) heat(tiles.findIndex((t) => t.el === e.target)); });
    wall.addEventListener("focusout", () => heat(-1));
    wall.addEventListener("click", (e) => {
      const t = tiles.find((x) => x.el.contains(e.target));
      if (!t || !live) return;
      if (t.name !== HOME) wearStyle(t.name, { from: t.el });
      else if (worn()) takeOff({ to: t.el });
      else next();
    });
    // one tab stop; the arrows walk the letters
    wall.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 }[e.key];
      const i = tiles.findIndex((t) => t.el === document.activeElement);
      if (!d || i < 0) return;
      e.preventDefault();
      const j = (i + d + 10) % 10;
      tiles[i].el.tabIndex = -1; tiles[j].el.tabIndex = 0; tiles[j].el.focus({ preventScroll: true });
    });

    let rt = 0;
    const refit = () => { clearTimeout(rt); rt = setTimeout(() => { if (live && shape()) tiles.forEach((t, i) => set(i, t.name, false)); }, 160); };
    addEventListener("resize", refit);
    addEventListener("atlas:skin", refit);
  },
};
