// Elements on a phone. The names are the wheel: one live demo on a stage that never moves, and under it the element names in
// giant type, a row the browser scrolls and snaps. The name that lands on the left edge picks the demo and the colour of the
// whole block. So a sideways swipe never fights a demo that is itself dragged sideways, a vertical swipe always scrolls the
// page, and only one demo exists at a time. No canvas barrel, no textures, no cards.
// Nine elements are on the wheel, the ones worth holding in a hand. All twenty are in the sheet, each with its demo on top: it is built when opened and
// emptied when closed, and it closes by its button, a swipe down, Back or Escape.
import { lenis, reduced, opening } from "../lib/motion.js";
import { createDemo } from "./elements-demos.js";
import "./elements-phone.css";

// starred ones first, then three that only make sense under a thumb
const PICKS = ["buttons-controls", "tab-bar", "cards-galleries", "navigation-web", "forms-inputs", "steps-how-it-works", "sheets-modals", "toggles-segmented", "numbers-data"];
const OWN_X = new Set(["deck", "slide", "draw", "type"]); // these demos need the sideways drag themselves

export function mountPhone(sec, atlas, els, { toneStyle, credit, esc }) {
  const N = els.length, picks = PICKS.map((id) => els.findIndex((e) => e.id === id)).filter((i) => i >= 0);
  sec.classList.add("eph");
  sec.innerHTML = `
    <header class="open wrapx">
      <h2 class="open-h"><span class="open-l"><span>${N} elements.</span></span></h2>
      <div class="open-foot"><p class="open-lede">Swipe the names. Each one really runs, so press it. A star ★ marks the ways we would pick first.</p></div>
    </header>
    <div class="eph-block" data-land>
      <div class="eph-stage elements-stage" role="tabpanel" id="eph-stage"></div>
      <div class="eph-wheel" role="tablist" aria-label="Elements">${picks.map((i, k) => `<button type="button" role="tab" id="eph-tab-${k}" aria-controls="eph-stage" aria-selected="false" tabindex="-1">${esc(els[i].cfg.short)}</button>`).join("")}<button type="button" class="eph-more" tabindex="-1">${N - picks.length} more</button></div>
      <p class="eph-line"></p>
      <div class="eph-acts"><button type="button" class="eph-ways"></button><button type="button" class="eph-all">All ${N}</button></div>
    </div>`;
  const $ = (s) => sec.querySelector(s);
  opening($(".open"));
  const block = $(".eph-block"), stage = $(".eph-stage"), wheel = $(".eph-wheel"), names = [...wheel.querySelectorAll("[role=tab]")], line = $(".eph-line"), ways = $(".eph-ways");
  let cur = -1, demo = null, shown = -1, near = false, seen = false, rest = 0;

  // ---------- the one demo ----------
  function drop() { demo?.stop(); demo?.dispose?.(); demo = null; shown = -1; stage.replaceChildren(); }
  function play() { // the demo of the name at rest: built when it is needed, gone when the block is far away or the sheet is up
    if (!near || isOpen) return drop();
    if (shown !== cur) { drop(); shown = cur; demo = createDemo(els[picks[cur]].cfg.demo, stage, { atlas, big: false }); stage.classList.remove("is-out"); }
    if (seen) demo.start(); else demo.stop();
  }
  function pick(k) { // colour and words follow the finger at once; the demo waits until the wheel rests
    if (k === cur) return; cur = k;
    const e = els[picks[k]];
    names.forEach((b, j) => { b.setAttribute("aria-selected", j === k); b.tabIndex = j === k ? 0 : -1; });
    block.style.cssText = toneStyle(e.tones); stage.classList.add("is-out"); stage.setAttribute("aria-labelledby", "eph-tab-" + k);
    line.textContent = e.cfg.line; ways.textContent = `${e.ways.length} ways to build it`;
  }

  // ---------- the wheel ----------
  const left = (k) => names[k].offsetLeft - names[0].offsetLeft;
  const nearest = () => names.reduce((a, _, k) => (Math.abs(left(k) - wheel.scrollLeft) < Math.abs(left(a) - wheel.scrollLeft) ? k : a), 0);
  const spin = (k, jump) => wheel.scrollTo({ left: left(Math.min(names.length - 1, Math.max(0, k))), behavior: jump || reduced ? "instant" : "smooth" });
  const settle = () => { clearTimeout(rest); play(); };
  wheel.addEventListener("scroll", () => { pick(nearest()); clearTimeout(rest); rest = setTimeout(settle, 150); }, { passive: true });
  names.forEach((b, k) => b.addEventListener("click", () => (k === cur ? open(picks[k]) : spin(k))));
  wheel.addEventListener("keydown", (e) => {
    const k = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: names.length - 1 }[e.key]; if (k === undefined || !names[k]) return;
    e.preventDefault(); spin(k, true); pick(k); names[k].focus({ preventScroll: true });
  });
  // A sideways swipe on the demo turns the wheel too, one to one, unless that demo is dragged sideways itself.
  let t = null;
  stage.addEventListener("touchstart", (e) => { t = e.touches.length === 1 && !OWN_X.has(els[picks[cur]].cfg.demo) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, s: wheel.scrollLeft, k: cur, on: false } : null; }, { passive: true });
  stage.addEventListener("touchmove", (e) => {
    if (!t) return; const dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
    if (!t.on) { if (Math.hypot(dx, dy) < 10) return; if (Math.abs(dy) > Math.abs(dx)) { t = null; return; } t.on = true; wheel.classList.add("is-held"); }
    t.dx = dx; wheel.scrollLeft = t.s - dx;
  }, { passive: true });
  const lift = () => { if (t?.on) { wheel.classList.remove("is-held"); spin(Math.abs(t.dx) > 44 ? t.k - Math.sign(t.dx) : t.k); } t = null; };
  stage.addEventListener("touchend", lift); stage.addEventListener("touchcancel", lift);

  new IntersectionObserver(([e]) => { near = e.isIntersecting; play(); }, { rootMargin: "40% 0px" }).observe(block);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (demo) play(); }, { threshold: 0.35 }).observe(stage);
  // turned on its side the stage has a new size: build the demo again in it
  let w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; spin(cur, true); drop(); settle(); });

  // ================= the sheet: all twenty, or the ways of one =================
  // The browser drags it: a scroller that snaps, whose content is one empty screen and then the sheet. Scrolled back to the
  // empty screen it is closed. The page behind stays where it is.
  let isOpen = false, sheet = null, sheetDemo = null, view = null, depth = 0, opener = null, sleep = 0;
  const q = (s) => sheet.querySelector(s);
  function build() {
    sheet = document.createElement("div"); sheet.className = "eph-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-labelledby", "eph-title"); sheet.setAttribute("data-lenis-prevent", ""); // a stopped Lenis swallows every touch but these
    sheet.innerHTML = `<div class="eph-shade"></div><div class="eph-scroll"><div class="eph-gap"></div><div class="eph-panel">
      <div class="eph-bar"><i aria-hidden="true"></i><button type="button" class="eph-list">All ${N}</button><button type="button" class="eph-x" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16"/></svg></button></div>
      <div class="eph-body"></div></div></div>`;
    document.body.append(sheet);
    const sc = q(".eph-scroll");
    sc.addEventListener("scroll", () => { q(".eph-shade").style.opacity = Math.min(1, sc.scrollTop / sc.clientHeight).toFixed(3); clearTimeout(sleep); sleep = setTimeout(() => { sc.style.scrollSnapType = ""; if (isOpen && sc.scrollTop < 4) closed(); }, 140); }, { passive: true });
    q(".eph-gap").addEventListener("click", shut); q(".eph-x").addEventListener("click", shut); q(".eph-list").addEventListener("click", () => open("all"));
    sheet.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); shut(); }
      if (e.key !== "Tab") return;
      const f = [...sheet.querySelectorAll("button, summary, input")].filter((x) => x.offsetParent), a = f[0], z = f.at(-1);
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  const way = (e) => (w) => `<li${w.star ? ' class="is-star"' : ""} data-way="${e.ways.indexOf(w)}"><b>${esc(w.name)}${w.star ? ' <em aria-label="starred">★</em>' : ""}${e.cfg.shows.includes(w.name) ? " <small>running here</small>" : ""}</b>${w.desc ? `<p>${esc(w.desc)}</p>` : ""}${credit(w.seen, e.id) ? `<p class="eph-seen">${esc(credit(w.seen, e.id))}</p>` : ""}</li>`;
  function render(v, at) { // v: "all" or an element's number
    view = v; sheetDemo?.stop(); sheetDemo?.dispose?.(); sheetDemo = null;
    const panel = q(".eph-panel"), body = q(".eph-body");
    q(".eph-list").hidden = v === "all";
    if (v === "all") {
      panel.style.cssText = "";
      body.innerHTML = `<h2 class="sr" id="eph-title" tabindex="-1">All ${N} elements</h2><ol class="eph-index">${els.map((e, i) => `<li><button type="button" data-i="${i}" style="background:${e.cfg.pal[0]};color:${e.cfg.pal[1]}"><b>${esc(e.cfg.short)}</b><span>${e.ways.length} ways</span></button></li>`).join("")}</ol>`;
      body.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => open(+b.dataset.i)));
    } else {
      const e = els[v], runs = (w) => e.cfg.shows.includes(w.name), best = e.ways.filter((w) => w.star), pick = best.length ? best : e.ways.slice(0, 4), top = [...e.ways.filter(runs), ...pick.filter((w) => !runs(w))], more = e.ways.filter((w) => !top.includes(w)), next = (v + 1) % N;
      panel.style.cssText = toneStyle(e.tones);
      body.innerHTML = `<h2 class="eph-title" id="eph-title" tabindex="-1" style="--len:${e.cfg.short.length}">${esc(e.cfg.short)}</h2><p class="eph-job">${esc(e.cfg.line || e.job)}</p>
        <div class="eph-live elements-stage"></div>
        <h3>Ways to build it</h3><ol class="eph-list-ways">${top.map(way(e)).join("")}</ol>
        ${more.length ? `<details><summary>${more.length} more</summary><ol class="eph-list-ways">${more.map(way(e)).join("")}</ol></details>` : ""}
        <button type="button" class="eph-next">Next: ${esc(els[next].cfg.short)}</button>`;
      q(".eph-next").addEventListener("click", () => open(next));
      sheetDemo = createDemo(e.cfg.demo, q(".eph-live"), { atlas, big: false }); requestAnimationFrame(() => sheetDemo?.start());
      const li = at != null && q(`[data-way="${at}"]`); if (li) { const d = li.closest("details"); if (d) d.open = true; li.classList.add("is-asked"); }
    }
  }
  /** Show v in the sheet, raising it if it is down. Every view is one step of Back. */
  function open(v, { at, push = true } = {}) {
    if (!sheet) build();
    if (push && isOpen && v === view) return;
    const sc = q(".eph-scroll"), rise = !isOpen;
    if (rise) { isOpen = true; opener = document.activeElement; sheet.hidden = false; lenis.stop(); play(); }
    render(v, at);
    if (push) history.pushState({ elementsSheet: v, depth: ++depth }, "", v === "all" ? location.pathname + location.search : "#element-" + els[v].id);
    const asked = q(".is-asked"), y = sc.clientHeight + (asked ? asked.offsetTop - 120 : 0);
    if (asked) sc.style.scrollSnapType = "none"; // on its way to a line in the middle it must not stop at the top
    if (rise && !reduced) { sc.scrollTop = 1; sc.scrollTo({ top: y, behavior: "smooth" }); } else sc.scrollTop = y;
    q("#eph-title").focus({ preventScroll: true });
  }
  function shut() { if (!isOpen) return; if (reduced) closed(); else q(".eph-scroll").scrollTo({ top: 0, behavior: "smooth" }); }
  function closed() { // down: nothing of it stays in memory
    isOpen = false; clearTimeout(sleep); sheetDemo?.stop(); sheetDemo?.dispose?.(); sheetDemo = null; view = null; sheet.remove(); sheet = null;
    lenis.start(); play();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    if (depth) { const d = depth; depth = 0; history.go(-d); }
  }
  addEventListener("popstate", (e) => {
    const st = e.state; if (!isOpen) return;
    if (st?.elementsSheet == null) { depth = 0; shut(); } else { depth = st.depth; open(st.elementsSheet, { push: false }); }
  });
  ways.addEventListener("click", () => open(picks[cur])); for (const b of [$(".eph-all"), $(".eph-more")]) b.addEventListener("click", () => open("all"));

  // The menu and the search ask for an element by its number: one on the wheel turns up on the stage, the others (and any
  // single way) open the sheet.
  addEventListener("atlas:focus", ({ detail: d }) => {
    if (d.kind !== "element" || !els[d.index]) return;
    const k = picks.indexOf(d.index); if (k >= 0) spin(k);
    if (k < 0 || d.way != null) open(d.index, { at: d.way });
  });
  pick(0);
  // deep link: #element-<id>
  const i = els.findIndex((e) => location.hash === "#element-" + e.id);
  if (i >= 0) setTimeout(() => { lenis.resize(); lenis.scrollTo(sec, { immediate: true, force: true }); history.replaceState(null, "", location.pathname + location.search); spin(Math.max(0, picks.indexOf(i)), true); open(i); }, 900);
}
