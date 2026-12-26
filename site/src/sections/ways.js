// Show work: the same 24 pieces, hung six ways. One room fills the screen; you turn the gallery with a drag or the arrow
// keys and take a piece in your hand with a click. Choosing another gallery sends every piece flying to its new place.
// Until somebody touches it, it turns by itself and shows the next gallery every few seconds.
// The shapes are the skill's own recipe (techniques/recipes/galleries/forms.js), the drawing in lib/show.js, rooms and words in ways-data.js. The page's scroll is never held.
import "./ways.css";
import { onFrame, reduced } from "../lib/motion.js";
import { goTo } from "../lib/chrome.js";
import { copyFrom } from "../lib/copy.js";
import { PHONE, SHORT } from "../lib/page.js";
import { createShow } from "../lib/show.js";
import { CARDS, PICS } from "../../../skills/taste-atlas/techniques/recipes/galleries/forms.js";
import { WAYS, WORK } from "./ways-data.js";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const STAY = 6.5; // seconds a gallery stays while nobody touches it
const two = (n) => String(n).padStart(2, "0");

export default {
  id: "ways",
  mount(el, atlas) {
    const ei = atlas.elements.findIndex((e) => e.id === "cards-galleries"), more = atlas.elements[ei].ways.length;
    el.innerHTML = `
      <div class="show" data-ink="${WAYS[0].ink}" style="--ground:${WAYS[0].ground}">
        <button type="button" class="show-hit" aria-roledescription="gallery"></button>
        <header class="show-head"><h2>Every way to show work.</h2><p>The same 24 pieces, hung six ways. Drag to turn, ${SHORT ? "tap" : "click"} a piece to hold it.</p></header>
        <p class="show-tag" aria-hidden="true"></p>
        <div class="show-foot">
          <div class="show-now"><p class="show-line"></p><div class="show-does"><button type="button" class="show-ask">Copy prompt</button><button type="button" class="show-more">All ${more} ways</button></div></div>
          <div class="show-tabs" role="group" aria-label="Gallery">${WAYS.map((w, i) => `<button type="button" data-i="${i}" aria-pressed="false">${w.name}</button>`).join("")}</div>
        </div>
        <div class="show-held" hidden><p><b></b> <span></span></p><div><button type="button" data-go="-1">Previous</button><button type="button" data-go="1">Next</button><button type="button" class="x" data-close>Close</button></div></div>
        <p class="sr" aria-live="polite"></p>
      </div>`;
    const $ = (q) => el.querySelector(q);
    const room = $(".show"), hit = $(".show-hit"), tag = $(".show-tag"), held = $(".show-held"), live = $("[aria-live]"), tabs = [...el.querySelectorAll(".show-tabs button")];
    for (const w of WAYS) w.rgb = rgb(w.ground);

    let show = null, near = false, on = false, i = 0, touched = reduced, stay = 0, still = 0; // still: seconds since the last touch
    const v = { s: 0, p: 0 }; // speed, in cards a second
    let box = { left: 0, top: 0 }, mouse = null, press = null;

    function paint() {
      const w = WAYS[i], row = tabs[0].parentElement; tabs.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      row.scrollTo({ left: tabs[i].offsetLeft - (row.clientWidth - tabs[i].offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" }); // a narrow screen cannot show all six
      room.dataset.ink = w.ink; $(".show-line").textContent = w.line;
      hit.setAttribute("aria-label", `${w.name}. ${w.line} Arrow keys turn it, Enter takes the piece in the middle in your hand.`);
    }
    function choose(k, byHand = true) {
      if (byHand) touched = true;
      if (k === i) return;
      drop(); i = k; stay = 0; v.s = v.p = 0; paint(); show?.to(WAYS[i]);
      if (byHand) live.textContent = `${WAYS[i].name}. ${WAYS[i].line}`;
    }

    // ---- one piece in the hand
    const pictures = new Map(); // the large files, fetched when asked for
    function hold(k) {
      const n = k % PICS; touched = true; tag.classList.remove("is-on"); show.hover(-1);
      show.hold(k); room.classList.add("is-held"); held.hidden = false;
      held.querySelector("b").textContent = WORK[n]; held.querySelector("span").textContent = `${n + 1} of ${PICS}`; live.textContent = `${WORK[n]}, ${n + 1} of ${PICS}`;
      if (!pictures.has(n)) { const img = new Image(); img.src = `work/${two(n + 1)}.webp`; pictures.set(n, img.decode().then(() => img, () => null)); }
      pictures.get(n).then((img) => { if (img && show?.held === k) show.hold(k, img); });
    }
    function drop() { if (show && show.held >= 0) { show.hold(-1); room.classList.remove("is-held"); held.hidden = true; } }
    /** The next piece comes from the same copy of the set, so it is one that stands in the gallery now. */
    const turn = (d) => { const k = show.held, n = (k % PICS + d + PICS) % PICS; hold(k - (k % PICS) + n); };

    // ---- the pointer
    const at = (e) => [e.clientX - box.left, e.clientY - box.top];
    hit.addEventListener("pointerdown", (e) => {
      if (!show || e.button) return;
      box = room.getBoundingClientRect(); press = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: 0 }; touched = true; v.s = v.p = 0;
    });
    hit.addEventListener("pointermove", (e) => {
      if (!show) return;
      if (!press) { if (e.pointerType === "mouse") { box = room.getBoundingClientRect(); mouse = at(e); } return; }
      const dx = e.clientX - press.x, dy = e.clientY - press.y, now = performance.now(), dt = Math.max(8, now - press.t) / 1000;
      press.far = Math.max(press.far, Math.hypot(e.clientX - press.x0, e.clientY - press.y0));
      if (press.far > 6 && !press.drag) { press.drag = true; drop(); hit.setPointerCapture(press.id); room.classList.add("is-drag"); tag.classList.remove("is-on"); show.hover(-1); }
      if (press.drag) {
        const one = show.px(), ds = -dx / one, dp = WAYS[i].turn ? (dy / one) * 0.39 : dy / one;
        show.at.s += ds; push(dp); v.s = v.s * 0.6 + (ds / dt) * 0.4; v.p = v.p * 0.6 + (dp / dt) * 0.4; still = 0;
      }
      press.x = e.clientX; press.y = e.clientY; press.t = now;
    });
    const up = (e) => {
      if (!press) return; const p = press; press = null; room.classList.remove("is-drag");
      if (p.drag) { if (performance.now() - p.t > 90 || reduced) v.s = v.p = 0; return; }
      if (e.type !== "pointerup") return;
      if (show.held >= 0) return drop();
      const k = show.pick(...at(e)); if (k >= 0) hold(k);
    };
    hit.addEventListener("pointerup", up); hit.addEventListener("pointercancel", up);
    hit.addEventListener("pointerleave", () => { mouse = null; });
    /** The second direction: a globe stops before its pole. */
    function push(dp) { if (WAYS[i].turn) show.at.p = Math.min(1, Math.max(-1.3, show.at.p + dp)); else show.at.p += dp; }

    // ---- the keyboard
    let aim = null; // where an arrow key is taking it
    hit.addEventListener("keydown", (e) => {
      if (!show) return; const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (by) {
        if (by[1] && !(WAYS[i].turn || WAYS[i].form === "wall")) return; // this one has no up and down, so the page scrolls
        e.preventDefault(); touched = true; if (show.held >= 0) return by[0] && turn(by[0]);
        v.s = v.p = 0; aim ??= [show.at.s, show.at.p]; aim[0] = Math.round(aim[0]) + by[0]; aim[1] = WAYS[i].turn ? Math.min(1, Math.max(-1.3, aim[1] + by[1] * 0.3)) : aim[1] + by[1];
        if (reduced) { [show.at.s, show.at.p] = aim; aim = null; }
      } else if (e.key === "Escape" && show.held >= 0) { e.preventDefault(); drop(); }
    });
    hit.addEventListener("click", (e) => { if (e.detail === 0 && show) show.held >= 0 ? drop() : hold(show.front()); }); // Enter or Space
    held.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.go) turn(+b.dataset.go); else { drop(); hit.focus({ preventScroll: true }); } });
    held.addEventListener("keydown", (e) => { if (e.key === "Escape") { drop(); hit.focus({ preventScroll: true }); } });
    room.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) touched = true; });

    tabs.forEach((b, k) => b.addEventListener("click", () => choose(k)));
    $(".show-ask").addEventListener("click", (e) => { const w = WAYS[i]; copyFrom(e.currentTarget, `Use the taste-atlas skill. Show my work as ${w.ask}. In elements/cards-galleries.md this is "${w.way}"; the positions are in techniques/recipes/galleries/forms.js (FORMS.${w.form}). Use my own pictures. Dragging must keep its speed when I let go, arrow keys must work too, and a click must open a piece large.`); });
    $(".show-more").addEventListener("click", () => goTo("element", ei));

    // ---- every frame, while it is on screen
    function frame(now, ms) {
      if (!on || !show) return;
      const dt = Math.min(0.05, ms / 1000), w = WAYS[i]; still += dt;
      if (aim) { const k = 1 - Math.exp(-dt * 9); show.at.s += (aim[0] - show.at.s) * k; show.at.p += (aim[1] - show.at.p) * k; if (Math.abs(aim[0] - show.at.s) + Math.abs(aim[1] - show.at.p) < 0.003) aim = null; }
      else if (!press && show.held < 0 && !reduced) {
        const slow = Math.exp(-dt * 2.4); show.at.s += v.s * dt; push(v.p * dt); v.s *= slow; v.p *= slow;
        if (w.clicks && Math.abs(v.s) < 0.9) { v.s = 0; const to = Math.round(show.at.s); show.at.s += (to - show.at.s) * (1 - Math.exp(-dt * 8)); } // a record stops upright
        if (!touched) { if (w.clicks) { if (Math.floor(stay / 1.15) !== Math.floor((stay + dt) / 1.15)) aim = [Math.round(show.at.s) + 1, show.at.p]; } else { show.at.s += w.step[0] * dt; push(w.step[1] * dt); } }
      }
      if (!touched) { stay += dt; room.style.setProperty("--stay", Math.min(1, stay / STAY).toFixed(3)); if (stay > STAY) choose((i + 1) % WAYS.length, false); }
      else room.style.setProperty("--stay", 0);
      if (mouse && !press && show.held < 0 && !show.flying) {
        const k = show.pick(...mouse); show.hover(k); hit.style.cursor = k >= 0 ? "pointer" : ""; tag.classList.toggle("is-on", k >= 0);
        if (k >= 0) { tag.textContent = WORK[k % PICS]; tag.style.transform = `translate(${mouse[0] + 16}px, ${mouse[1] + 18}px)`; }
      } else if (!mouse) { show.hover(-1); tag.classList.remove("is-on"); }
      show.step(dt);
      if (show.flying || !frame.done) { room.style.setProperty("--ground", `rgb(${show.ground.map((c) => Math.round(c * 255))})`); frame.done = !show.flying; }
    }
    onFrame(frame);

    // ---- the pictures come when the section is near, and nothing runs while it is away
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || near) return; near = true;
      const sheet = new Image(); sheet.src = `work/${PHONE ? "all-small" : "all"}.webp`;
      sheet.decode().then(() => { show = createShow(room, { sheet, reduced }); show.to(WAYS[0], true); el.__show = { show, choose, hold, drop, WAYS, CARDS }; }).catch(() => room.classList.add("no-gl"));
    }, { rootMargin: "120% 0px" }).observe(room);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on) { drop(); mouse = null; } }, { threshold: 0.2 }).observe(room);
    paint();
  },
};
