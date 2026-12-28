// The ride: ninety seconds, 312 metres. Every word has the moment at which it is true, so the text can drive the shaft:
// either you read at your own pace and the rock goes past as you scroll, or the lift leaves and the words light up on time.
const RIDE = 90, DEEP = 312;

/** Metres below ground after t seconds: the cage pulls away gently and settles gently. */
const metres = (t) => { const v = DEEP / (RIDE - 10), x = Math.min(RIDE, Math.max(0, t)); return x < 10 ? (v * x * x) / 20 : x > RIDE - 10 ? DEEP - (v * (RIDE - x) ** 2) / 20 : v * (x - 5); };

export function ride({ calm, bell, rumble, moved }) {
  const box = document.getElementById("ride"), text = document.getElementById("ride-text"), go = document.getElementById("ride-go"), clock = document.getElementById("ride-clock");
  let words, frame = 0, from = 0, t = 0, follow = false, stopped = false;
  const said = text.textContent.trim();
  function prepare() {
    const parts = said.split(/\s+/), weight = parts.map((w) => 2 + w.length + (/[.:?]$/.test(w) ? 9 : /,$/.test(w) ? 4 : 0)), sum = weight.reduce((a, b) => a + b);
    const spoken = Object.assign(document.createElement("span"), { className: "sr-only", textContent: said }), shown = document.createElement("span"); shown.ariaHidden = "true"; text.replaceChildren(spoken, shown); let at = 0;
    words = parts.map((w, i) => { const s = document.createElement("span"); s.textContent = w; shown.append(s, " "); const q = { s, at: (at / sum) * RIDE }; at += weight[i]; return q; });
    stopped = false;
  }
  const end = (done) => { cancelAnimationFrame(frame); frame = 0; rumble(false); delete box.dataset.riding; go.firstElementChild.textContent = done ? "Ride down again" : "Ride down"; clock.textContent = done ? `${DEEP} m in ${RIDE} s` : ""; moved(); };
  const step = (now) => {
    t = (now - from) / 1000; if (t >= RIDE) return end(true);
    let lit; for (const w of words) { const on = w.at <= t; w.s.classList.toggle("lit", on); if (on) lit = w.s; }
    if (!stopped && lit?.textContent === "stop.") { stopped = true; bell(1); } // one means stop
    clock.textContent = `${Math.floor(t)} s, ${Math.round(metres(t))} m`;
    if (follow && lit && !calm) { const b = lit.getBoundingClientRect(), off = b.top - innerHeight * 0.42; if (off > 4) scrollBy({ top: Math.min(off * 0.05, 6), behavior: "instant" }); } // the page keeps the word in view, until you take over
    moved(); frame = requestAnimationFrame(step);
  };
  go.addEventListener("click", () => {
    if (frame) return end(false);
    if (!words) prepare(); words.forEach((w) => w.s.classList.remove("lit")); stopped = false; follow = true; box.dataset.riding = ""; go.firstElementChild.textContent = "Stop the lift";
    text.scrollIntoView({ block: "start", behavior: calm ? "instant" : "smooth" }); bell(3); rumble(true); from = performance.now() + (calm ? 0 : 900); frame = requestAnimationFrame(step);
  });
  for (const e of ["wheel", "touchmove", "keydown"]) addEventListener(e, () => (follow = false), { passive: true });
  return {
    riding: () => !!frame,
    /** While the lift runs the clock decides; otherwise the line you are reading does. */
    depth() { if (frame) return metres(t); const b = text.getBoundingClientRect(); return metres(RIDE * Math.min(1, Math.max(0, (innerHeight * 0.55 - b.top) / b.height))); },
  };
}
