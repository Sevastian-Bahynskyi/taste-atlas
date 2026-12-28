// The four apps side by side, on their own colours, behind one word: START with their first screens, FINISH with their last.
// The word is one line across all four; every column shows its slice in its own ink, so it stays whole while the columns move.
import { roomy } from "./journey.js";

const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v) => Math.min(1, Math.max(0, v));

export function four(el, { opens = false } = {}) {
  const row = el.querySelector(".four-row"), cols = [...row.querySelectorAll(".col")], words = cols.map((c) => c.querySelector(".col-word"));
  const wide = matchMedia("(min-width: 700px) and (aspect-ratio > 1/1)"), hover = cols.map(() => 0);
  let hot = -1, frame = 0, seen = false, W = 0, lift = 0;

  /** As tall as there is room for, and exactly from gutter to gutter: the size sets the height, the font's width axis the rest. */
  function fit() {
    W = row.clientWidth;
    const pad = parseFloat(getComputedStyle(words[0]).paddingLeft), w = words[0], span = w.firstChild;
    const tall = wide.matches ? row.clientHeight * 0.6 : cols[0].clientHeight * 0.66, room = W - pad * 2;
    let size = tall / 0.74, lo = 50, hi = 150;
    const measure = (s, wd) => { w.style.fontSize = s + "px"; w.style.fontVariationSettings = `"wdth" ${wd}, "wght" 900`; return span.offsetWidth; };
    if (measure(size, 50) > room) size *= room / measure(size, 50);
    else for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (measure(size, m) > room) hi = m; else lo = m; }
    size *= room / measure(size, lo); // the last few pixels
    for (const x of words) { x.style.fontSize = size + "px"; x.style.fontVariationSettings = `"wdth" ${lo}, "wght" 900`; x.style.width = W + "px"; }
    place();
  }
  function place() {
    if (opens) {
      if (!wide.matches || !roomy.matches) lift = 0;
      el.style.setProperty("--lift", lift.toFixed(3));
      el.querySelector(".four-foot").inert = lift > 0.25;
      cols.slice(1).forEach((col) => { col.inert = lift > 0.86; });
    }
    if (!wide.matches) { cols.forEach((c, i) => { c.style.left = c.style.width = ""; words[i].style.transform = `translateX(${-c.offsetLeft}px)`; }); return; }
    // the hand widens a column; leaving the page's top, the first one takes the whole screen and becomes the first journey
    const grow = cols.map((_, i) => (1 + hover[i] * 0.3) * (i ? 1 - lift : 1 + lift * 0.001)), sum = grow.reduce((a, b) => a + b); let x = 0;
    cols.forEach((c, i) => { const w = (grow[i] / sum) * W; c.style.left = x + "px"; c.style.width = w + 1 + "px"; words[i].style.transform = `translateX(${-x}px)`; x += w; });
  }
  function tick() {
    frame = 0; let moving = false;
    if (opens) lift = 0;
    if (opens && roomy.matches) { const h = innerHeight; lift = clamp((scrollY - h * 0.04) / (h * 0.52)); lift = lift * lift * (3 - 2 * lift); }
    hover.forEach((v, i) => { const to = hot === i && wide.matches && !still.matches ? 1 : 0; if (Math.abs(to - v) > 0.002) { hover[i] = still.matches ? to : v + (to - v) * 0.14; moving = true; } else hover[i] = to; });
    place();
    if (moving && seen) frame = requestAnimationFrame(tick);
  }
  const wake = () => { if (!frame && seen) frame = requestAnimationFrame(tick); };

  // Under the hand an app walks through its screens, each pushing the last one out, the way the app itself does it.
  let timer = 0;
  function walk(col) {
    clearInterval(timer);
    const stack = col.querySelector(".col-phone"), shots = JSON.parse(col.dataset.shots); let i = opens ? 0 : shots.length - 1;
    if (still.matches) return;
    timer = setInterval(() => {
      i = (i + 1) % shots.length;
      const next = new Image(), last = stack.lastElementChild, shot = shots[i]; next.src = shot.src; next.alt = "";
      next.decode().then(() => {
        if (cols[hot] !== col || !seen || still.matches) return;
        col.dataset.at = shot.id;
        col.setAttribute("aria-label", shot.label);
        stack.append(next);
        const t = { duration: 350, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "forwards" };
        next.animate([{ transform: "translateX(100%)" }, { transform: "none" }], t);
        last.animate([{ transform: "none" }, { transform: "translateX(-28%)" }], t).finished.then(() => last.remove());
      }).catch(() => {});
    }, 1250);
  }
  if (matchMedia("(hover: hover)").matches) cols.forEach((c, i) => {
    const original = c.querySelector("img"), at = c.dataset.at, label = c.getAttribute("aria-label");
    c.addEventListener("pointerenter", () => { hot = i; wake(); walk(c); });
    c.addEventListener("pointerleave", () => {
      if (hot === i) hot = -1;
      clearInterval(timer);
      if (c.dataset.at !== at) {
        c.dataset.at = at;
        c.setAttribute("aria-label", label);
        c.querySelector(".col-phone").replaceChildren(original.cloneNode());
      }
      wake();
    });
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else clearInterval(timer); }).observe(el);
  if (opens) addEventListener("scroll", wake, { passive: true });
  roomy.addEventListener("change", wake);
  addEventListener("resize", fit); document.fonts.ready.then(fit); fit();
}
