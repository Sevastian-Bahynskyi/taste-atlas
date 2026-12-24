// A paint fan you throw with your thumb. The browser owns the movement: an ordinary horizontal scroller with snap points.
// We only draw its position as a fan, paint the room when a new strip reaches the middle, and tick on phones that allow it.
const colours = [
  ["Chalk line", "#ecebe4"], ["Oat milk", "#ddd3bf"], ["Flour sack", "#cdbb97"], ["Rapeseed", "#e2bf3f"], ["Ferry funnel", "#e58a2b"], ["Brick dust", "#c65f3d"],
  ["Rosehip", "#b23a34"], ["Beetroot", "#7a2340"], ["Old plaster", "#dba99a"], ["Ham sandwich", "#e8c2bb"], ["Heather", "#a88a9e"], ["Harbour at five", "#4d5f86"],
  ["School jumper", "#23365f"], ["Enamel jug", "#3f7fa8"], ["Rainwater", "#a4bfc6"], ["Swim cap", "#5bb3b0"], ["Sea glass", "#9fc7ae"], ["Lichen", "#a9b06a"],
  ["Garden hose", "#4f8a4c"], ["Bottle bank", "#1f5140"], ["Wet slate", "#48525a"], ["Pencil", "#33343a"], ["Boot rack", "#5b4636"], ["Milk tooth", "#f3f1ea"],
];
const light = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.299 + g * 0.587 + b * 0.114 > 140; };
const STEP = 58; // width of one snap stop, as in the CSS

export function mount(app, { start = 11, onChange } = {}) {
  const $ = (s) => app.querySelector(s);
  const track = $(".track"), strips = $(".strips"), title = $("h1"), code = $(".name p"), button = $(".light");
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), off = new AbortController(), on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: off.signal, ...o });
  let now = -1, frame = 0;
  strips.innerHTML = colours.map(([name, c], i) => `<div class="strip" style="--c:${c};--t:${light(c) ? "#161616" : "#fff"}"><i></i><b>${String(i + 1).padStart(2, "0")}</b></div>`).join("");
  track.innerHTML = "<span></span>".repeat(colours.length);
  track.setAttribute("aria-valuemax", colours.length);
  const els = [...strips.children];

  function draw() {
    frame = 0;
    const at = track.scrollLeft / STEP;
    els.forEach((el, i) => {
      const d = i - at, near = Math.max(0, 1 - Math.abs(d)); // 1 for the strip in the middle, 0 for its neighbours and beyond
      const shown = Math.abs(d) < 7;
      el.style.visibility = shown ? "" : "hidden";
      if (!shown) return;
      // Neighbours open a little wider around the middle, the way a real fan does when you hold one strip out.
      el.style.transform = `rotate(${d * 8.4 + Math.sign(d) * Math.min(1, Math.abs(d)) * 5}deg) translateY(${-near * 14 + Math.abs(d) * 1.5}px)`;
      el.style.zIndex = 100 - Math.round(Math.abs(d) * 10);
    });
    pick(Math.min(colours.length - 1, Math.max(0, Math.round(at))));
  }
  function pick(i) {
    if (i === now) return;
    const first = now < 0;
    now = i;
    const [name, c] = colours[i];
    app.style.setProperty("--wall", c); app.style.setProperty("--on", light(c) ? "#161616" : "#ffffff");
    title.textContent = name; code.textContent = `Number ${i + 1}, matt`;
    track.setAttribute("aria-valuenow", i + 1); track.setAttribute("aria-valuetext", name);
    if (!first) navigator.vibrate?.(6); // Android only. iOS has no web API for this; the snap has to carry it.
    onChange?.({ name, colour: c });
  }
  const go = (i) => track.scrollTo({ left: Math.max(0, Math.min(colours.length - 1, i)) * STEP, behavior: calm.matches ? "instant" : "smooth" });

  on(track, "scroll", () => { frame ||= requestAnimationFrame(draw); }, { passive: true });
  on(track, "keydown", (e) => {
    const to = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 0, End: colours.length - 1, PageUp: now + 5, PageDown: now - 5 }[e.key];
    if (to !== undefined) { e.preventDefault(); go(to); }
  });
  on(track, "click", (e) => { // tap a strip beside the middle to bring it in
    const box = track.getBoundingClientRect(), angle = Math.atan2(e.clientX - box.left - box.width / 2, 496 - (e.clientY - box.top)) * 57.3;
    go(now + Math.round(angle / 9));
  });
  on(button, "click", () => { const e = app.classList.toggle("is-evening"); button.setAttribute("aria-pressed", e); button.textContent = e ? "Morning" : "Evening"; });
  track.scrollTo({ left: start * STEP, behavior: "instant" });
  draw();
  return { go, destroy() { off.abort(); cancelAnimationFrame(frame); strips.innerHTML = track.innerHTML = ""; } };
}
