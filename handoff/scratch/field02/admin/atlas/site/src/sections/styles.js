// Styles: one shop, twelve styles (styles-pages.js), told by its own clock. Everything on the stage follows one number,
// the time t in hours: the hour hand points at a style, and as the minute hand goes round once it wipes the next style
// in behind it. Turn a hand, pick a name, or leave it and it ticks by itself until you touch it.
// Under it: one sheet with the words to say, and all named styles to open in that sheet or to wear on the whole page.
import { copyText } from "../lib/copy.js";
import { gsap, reduced } from "../lib/motion.js";
import { familyName, families } from "../lib/chrome.js";
import { SKINS, HOME, preloadSkin, skinFonts, wearStyle, takeOff, worn } from "../lib/skin.js";
import { PAGES } from "./styles-pages.js";
import "./styles.css";
import "./styles-pages.css";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const short = (name) => name.split(" / ")[0];
const mod = (v, n) => ((v % n) + n) % n;
const N = PAGES.length, REST = 3.4, TURN = 1.15; // seconds a style stays, and seconds the hand takes to bring the next
const SLOP = { low: "Low slop risk: agents rarely pick it by themselves.", med: "Some slop risk: agents reach for it often, so be exact.", high: "High slop risk: agents fall into it by themselves. Its page says how to do it well." };

export default {
  id: "styles",
  mount(sec, atlas) {
    const styles = atlas.styles, byName = new Map(styles.map((s, i) => [s.name, i]));
    sec.innerHTML = `
      <header class="st-top wrapx">
        <h2 class="st-h">One shop, twelve styles.</h2>
        <p class="open-lede">The words and the prices stay the same. “Historic and colourful” would get you the average; one of these names gets you this.</p>
      </header>
      <div class="st-room">
        <div class="st-stage" aria-hidden="true"></div>
        <div class="st-bar wrapx">
          <div class="st-names" role="toolbar" aria-label="Twelve styles">${PAGES.map((p, i) => `<button type="button" tabindex="${i ? -1 : 0}" aria-pressed="${!i}"><small>${i || 12}</small>${esc(short(p.name))}</button>`).join("")}<i class="st-at" aria-hidden="true"></i></div>
          <button type="button" class="st-play" aria-label="Pause the clock"><i></i></button>
        </div>
      </div>
      <div class="st-low wrapx">
        <article class="st-sheet" data-land aria-live="polite">
          <header class="st-card"><h3></h3><p></p></header>
          <div class="st-say"><p class="st-words"></p><button type="button" class="btn go st-copy">Copy the words</button><button type="button" class="btn st-wear"></button></div>
          <dl class="st-facts"></dl>
          <p class="st-live"></p>
        </article>
        <details class="st-all" open>
          <summary>All ${styles.length} styles</summary>
          <p class="st-all-h">All ${styles.length}. Pick one to read its words, or wear it: this whole page changes clothes.</p>
          ${families(atlas).map((f) => `<div class="st-fam"><h4>${esc(f.name)}</h4><p>${styles.map((s, i) => s.family === f.family ? `<button type="button" data-i="${i}">${esc(short(s.name))}</button>` : "").join("")}</p></div>`).join("")}
        </details>
      </div>`;
    const $ = (s) => sec.querySelector(s), all = (s) => [...sec.querySelectorAll(s)];
    const stage = $(".st-stage"), names = all(".st-names button"), strip = $(".st-names"), at = $(".st-at"), play = $(".st-play");

    /* ---------- the clock */
    const pages = PAGES.map(() => null), stops = PAGES.map(() => null), asked = new Set();
    const time = { t: 0 };
    let shown = -1, tween = null, rest = 0, running = !reduced, inView = false;

    function fonts(i) {
      i = mod(i, N); if (asked.has(i)) return; asked.add(i);
      const l = document.createElement("link"); l.rel = "stylesheet";
      l.href = `https://fonts.googleapis.com/css2?${PAGES[i].fonts.split("|").map((f) => "family=" + f).join("&")}&display=swap`;
      document.head.append(l);
    }
    function page(i) {
      if (pages[i]) return pages[i];
      const el = document.createElement("div"); el.className = `sp sp-${PAGES[i].key}`; el.innerHTML = PAGES[i].html();
      el.querySelectorAll("button").forEach((b) => { b.tabIndex = -1; }); el.querySelectorAll("[data-clock]").forEach((c) => { c.dataset.cursor = "Turn"; });
      return pages[i] = el;
    }
    /** The middle of a page's clock, in stage pixels. */
    function centre(el) { const a = el.querySelector("[data-clock]").getBoundingClientRect(), b = stage.getBoundingClientRect(); return [a.left + a.width / 2 - b.left, a.top + a.height / 2 - b.top]; }

    /** Draw the time: the page of this hour, and over it the next one, as far as the minute hand has come. */
    function draw() {
      const hour = Math.floor(time.t + 1e-4), k = Math.max(0, time.t - hour), a = mod(hour, N), b = mod(hour + 1, N);
      const want = k > 1e-3 ? [page(a), page(b)] : [page(a)];
      for (let i = 0; i < N; i++) { const on = want.includes(pages[i]); if (!on && pages[i]?.isConnected) { stops[i]?.(); stops[i] = null; pages[i].remove(); } }
      want.forEach((el, z) => { if (stage.children[z] !== el) stage.insertBefore(el, stage.children[z] ?? null); const i = pages.indexOf(el); if (PAGES[i].live && !stops[i]) stops[i] = PAGES[i].live(el); });
      stage.style.setProperty("--h", (time.t * 30).toFixed(2)); stage.style.setProperty("--m", (time.t * 360).toFixed(2));
      want[0].style.maskImage = want[0].style.webkitMaskImage = "none";
      if (want[1]) {
        // the wipe turns around the clock on show, and hands over to the next page's clock on the way
        const [x0, y0] = centre(want[0]), [x1, y1] = centre(want[1]), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, deg = k * 360;
        want[1].style.maskImage = want[1].style.webkitMaskImage = `conic-gradient(at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 ${deg.toFixed(2)}deg, transparent ${(deg + 0.2).toFixed(2)}deg)`;
      }
      const na = names[a], nb = names[b]; at.style.transform = `translateX(${na.offsetLeft + (nb.offsetLeft - na.offsetLeft) * k}px) scaleX(${na.offsetWidth + (nb.offsetWidth - na.offsetWidth) * k})`;
      const near = mod(Math.round(time.t), N);
      if (near !== shown) {
        shown = near; [near - 1, near, near + 1, near + 2].forEach(fonts);
        names.forEach((n, i) => { n.setAttribute("aria-pressed", String(i === near)); n.tabIndex = i === near ? 0 : -1; });
        const n = names[near]; strip.scrollTo({ left: n.offsetLeft - (strip.clientWidth - n.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
        sheet(byName.get(PAGES[near].name));
      }
    }
    function turnTo(t, seconds = TURN, ease = "power2.inOut") {
      tween?.kill(); rest = 0;
      tween = gsap.to(time, { t, duration: reduced ? 0 : seconds, ease, onUpdate: draw, onComplete: draw });
    }
    /** To a style, the short way round. */
    function go(i) { const d = mod(i - Math.round(time.t) + N / 2, N) - N / 2; if (d) turnTo(Math.round(time.t) + d, TURN + Math.abs(d) * 0.12); }
    function run(on) { running = on; rest = 0; play.classList.toggle("is-paused", !on); play.setAttribute("aria-label", on ? "Pause the clock" : "Let the clock run"); }
    gsap.ticker.add((_, dt) => { if (!running || !inView || tween?.isActive() || document.hidden) return; rest += dt / 1000; if (rest > REST) turnTo(Math.round(time.t) + 1); });
    play.addEventListener("click", () => { run(!running); if (running) turnTo(Math.round(time.t) + 1); });

    names.forEach((n, i) => n.addEventListener("click", () => { run(false); go(i); }));
    strip.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); run(false); const i = mod(shown + d, N); go(i); names[i].focus({ preventScroll: true });
    });

    /* ---------- a hand on the clock: the nearer hand is the one you turn. Anywhere else, a sideways drag. */
    let drag = null;
    const angle = (e, [x, y]) => { const r = stage.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - x, -(e.clientY - r.top - y)) * 180 / Math.PI; };
    const gap = (a, b) => Math.abs(mod(a - b + 180, 360) - 180);
    stage.addEventListener("pointerdown", (e) => {
      if (e.button || !e.isPrimary) return;
      const clock = e.target.closest?.("[data-clock]");
      if (!clock && e.pointerType === "mouse") return;
      const c = clock && centre(clock.closest(".sp")), a = c && angle(e, c);
      const perHour = c && gap(a, time.t * 360) < gap(a, time.t * 30) ? 360 : 30;
      drag = { id: e.pointerId, c, a, perHour, x: e.clientX, y: e.clientY, moved: false }; tween?.kill();
      if (clock) stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (drag?.id !== e.pointerId) return;
      if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return; drag.moved = true; drag.x = e.clientX; run(false); stage.setPointerCapture(e.pointerId); }
      if (drag.c) { const a = angle(e, drag.c); time.t += (mod(a - drag.a + 180, 360) - 180) / drag.perHour; drag.a = a; }
      else { time.t -= (e.clientX - drag.x) / stage.clientWidth * 1.3; drag.x = e.clientX; }
      draw();
    });
    const drop = (e) => {
      if (drag?.id !== e.pointerId) return;
      const { moved, c } = drag; drag = null;
      if (moved || e.type === "pointercancel") turnTo(Math.round(time.t), 0.5, "power3.out");
      else if (c || e.target.closest?.(".sp-go")) { run(false); turnTo(Math.round(time.t) + 1); }
    };
    stage.addEventListener("pointerup", drop); stage.addEventListener("pointercancel", drop);
    stage.addEventListener("click", (e) => { if (e.target.closest(".sp-go") && !tween?.isActive()) { run(false); turnTo(Math.round(time.t) + 1); } });

    /* ---------- the sheet */
    let open = -1;
    const card = $(".st-card"), wear = $(".st-wear"), copy = $(".st-copy"), picks = all(".st-fam button");
    function sheet(i) {
      if (i === open || i == null) return; open = i;
      const s = styles[i], k = (SKINS[s.name] || SKINS[HOME]).tokens, f = skinFonts(s.name);
      if (inView || running === false) preloadSkin(s.name);
      card.style.cssText = `background: ${k["--motif"] && k["--motif"] !== "none" ? k["--motif"] + ", " : ""}${k["--k"]}; color: ${k["--b"]}; --pp: ${k["--pop"]}; --pf: ${k["--display"]}; --pw: ${f?.displayWeight ?? 800}; text-transform: ${k["--display-transform"] || "none"};`;
      card.firstElementChild.textContent = short(s.name); card.lastElementChild.textContent = familyName(s.family);
      $(".st-words").textContent = s.words;
      $(".st-facts").innerHTML = `<div><dt>You see</dt><dd>${esc(s.marks.join(". "))}.</dd></div><div><dt>Fits</dt><dd>${esc(s.fits.join(", "))}</dd></div><div><dt>Avoid</dt><dd>${esc(s.avoid)}</dd></div><div><dt>Slop</dt><dd>${SLOP[s.slop] ?? esc(s.slop)}</dd></div>`;
      $(".st-live").innerHTML = (s.examples || []).slice(0, 3).map((e) => `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)} ↗</a>`).join("");
      picks.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
      copy.textContent = "Copy the words"; dress();
    }
    function dress() { const w = worn(), name = styles[open]?.name; wear.textContent = name === (w ?? HOME) ? (w ? "Take it off" : "You are home") : "Wear it"; wear.disabled = !w && name === HOME; }
    picks.forEach((b) => b.addEventListener("click", () => {
      run(false); sheet(+b.dataset.i);
      const p = PAGES.findIndex((x) => x.name === styles[open].name);
      if (p >= 0) go(p);
      const panel = $(".st-sheet");
      if (innerWidth < 900 || panel.getBoundingClientRect().top < parseFloat(getComputedStyle(panel).scrollMarginTop)) {
        panel.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
      }
    }));
    copy.addEventListener("click", async () => { if (await copyText(styles[open].words)) copy.textContent = "Copied"; });
    wear.addEventListener("click", () => { const name = styles[open].name; name === worn() || name === HOME ? takeOff({ to: wear }) : wearStyle(name, { from: wear }); });
    addEventListener("atlas:skin", dress);
    // search and the index send { kind: "style", index }
    addEventListener("atlas:focus", ({ detail: d }) => { if (d?.kind !== "style" || d.index == null) return; run(false); const p = PAGES.findIndex((x) => x.name === styles[d.index]?.name); if (p >= 0) go(p); sheet(d.index); });

    if (innerWidth < 900) $(".st-all").open = false;
    draw(); if (reduced) run(false);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; rest = 0; }, { threshold: 0.55 }).observe(stage);
    new ResizeObserver(draw).observe(stage);
  },
};
