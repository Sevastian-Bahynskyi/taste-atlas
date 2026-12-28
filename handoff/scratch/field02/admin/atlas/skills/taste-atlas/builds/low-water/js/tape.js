// The one control: the hour. A strip of sea level that you pull under a needle.
// It is a slider for keys and screen readers, and a drag or a wheel for hands.

import { level, dry, ROAD, HOUR, DAY } from "./tide.js";
import { sun } from "./light.js";
import { clock, day, midnight, metres } from "./words.js";

export function makeTape(root, { onHour, onSea, start }) {
  root.innerHTML = `
    <div class="now"><b class="at"></b><span class="on"></span><span class="state"></span></div>
    <div class="strip" role="slider" tabindex="0" aria-label="The hour. Left and right arrow keys move ten minutes, page keys a day." aria-valuemin="0" aria-valuemax="672"><canvas></canvas><span class="hint">Drag the hour</span></div>
    <div class="do"><button type="button" class="btn quiet" id="sea-button"></button><a class="btn" href="#book">Book</a></div>`;
  const strip = root.querySelector(".strip"), canvas = strip.querySelector("canvas"), c = canvas.getContext("2d");
  const at = root.querySelector(".at"), on = root.querySelector(".on"), state = root.querySelector(".state"), button = root.querySelector("#sea-button");
  let t = start, w = 0, h = 0, hour = 40, speed = 0, roll = 0, spoken = 0;

  function size() {
    const r = strip.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height; if (!w) return;
    canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); hour = w < 700 ? 25 : 40; draw();
  }
  const Y = (m) => h - 5 - ((m + 0.4) / 6.0) * (h - 14);
  function draw() {
    if (!w) return;
    const X = (v) => w / 2 + ((v - t) / HOUR) * hour, a = t - ((w / 2 + 30) / hour) * HOUR, b = t + ((w / 2 + 30) / hour) * HOUR;
    c.clearRect(0, 0, w, h); c.fillStyle = "#f3f5ee"; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {                                  // night behind the curve
      const n = Math.min(1, Math.max(0, (-sun(t + ((x + 2 - w / 2) / hour) * HOUR).alt - 1) / 8)); if (n) { c.fillStyle = `rgba(112,122,160,${0.42 * n})`; c.fillRect(x, 0, 4.2, h); }
    }
    const surface = () => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 3; x += 3) c.lineTo(x, Y(level(t + ((x - w / 2) / hour) * HOUR))); c.lineTo(w + 3, h); c.closePath(); };
    const y = Y(ROAD);
    c.fillStyle = "#c9b9a8"; c.fillRect(0, y, w, 6); c.fillStyle = "#a89a8c"; c.fillRect(0, y + 6, w, h);   // the road and what is under it
    const g = c.createLinearGradient(0, Y(5.4), 0, h); g.addColorStop(0, "rgba(60,176,146,.86)"); g.addColorStop(0.5, "rgba(12,116,98,.90)"); g.addColorStop(1, "rgba(5,66,58,.96)");
    surface(); c.fillStyle = g; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
    c.textBaseline = "alphabetic"; c.font = `700 ${w < 700 ? 13 : 15}px "National Park", sans-serif`; c.textAlign = "center";
    for (const d of dry(a - 7 * HOUR, b + 7 * HOUR)) { const x0 = X(d.from), x1 = X(d.to); if (x1 < 0 || x0 > w) continue; c.fillStyle = "#0c1f1e"; if (x1 - x0 < 66) continue;
      const text = `${clock(d.from)} to ${clock(d.to)}`, half = c.measureText(text).width / 2 + 8; let m = (x0 + x1) / 2, gap = m - w / 2;   // the needle never crosses the times
      if (Math.abs(gap) < half) m = w / 2 + (gap < 0 ? -half : half) - (gap < 0 ? 4 : -4); c.fillText(text, m, y - 8); }
    c.font = `650 ${w < 700 ? 12 : 14}px "National Park", sans-serif`; c.textAlign = "left";
    for (let m = midnight(a); m < b; m += DAY) { const x = X(m); c.fillStyle = "rgba(12,31,30,.5)"; c.fillRect(x, 0, 1, h); c.fillStyle = "#0c1f1e"; if (x < w - 90) c.fillText(day(m), x + 6, 14); }
    const ny = Y(level(t)); c.fillStyle = "#0c1f1e"; c.fillRect(w / 2 - 1, 0, 2, h); c.fillStyle = "#fff"; c.beginPath(); c.arc(w / 2, ny, 12, 0, 7); c.fill(); c.fillStyle = "#c22d12"; c.beginPath(); c.arc(w / 2, ny, 9, 0, 7); c.fill();
  }
  function words(quiet) {
    const l = level(t), open = l < ROAD; let s;
    if (open) { const d = dry(t - 1e3, t + 8 * HOUR)[0]; s = `Road dry until ${clock(d.to)}`; } else s = `Road ${metres(l - ROAD)} under water`;
    at.textContent = clock(t); on.textContent = day(t); state.textContent = s;
    strip.setAttribute("aria-valuenow", Math.round((t - midnight(start)) / HOUR)); strip.setAttribute("aria-valuetext", `${day(t)}, ${clock(t)}. ${s}.`);
  }
  const set = (v) => { t = v; draw(); words(); };
  const move = (v) => { root.classList.add("used"); onHour(v); };
  const stop = () => { cancelAnimationFrame(roll); roll = 0; speed = 0; };

  let grab = null;
  strip.addEventListener("pointerdown", (e) => { if (e.button) return; stop(); strip.setPointerCapture(e.pointerId); grab = { x: e.clientX, t, at: e.timeStamp, far: 0 }; strip.classList.add("held"); });
  strip.addEventListener("pointermove", (e) => { if (!grab) return; const dx = e.clientX - grab.x, dt = Math.max(1, e.timeStamp - grab.at); grab.far += Math.abs(dx); speed = speed * 0.6 + (dx / dt) * 0.4; grab.x = e.clientX; grab.at = e.timeStamp; move(t - (dx / hour) * HOUR); });
  const drop = (e) => { if (!grab) return; const g = grab; grab = null; strip.classList.remove("held");
    if (g.far < 4 && e.type === "pointerup") { const r = strip.getBoundingClientRect(); return onSea("to", t + ((e.clientX - r.left - w / 2) / hour) * HOUR); }
    if (e.timeStamp - g.at > 60 || matchMedia("(prefers-reduced-motion: reduce)").matches) return stop();
    let last = performance.now(); const go = (n) => { const d = Math.min(40, n - last); last = n; speed *= Math.exp(-d / 260); move(t - ((speed * d) / hour) * HOUR); roll = Math.abs(speed) > 0.02 ? requestAnimationFrame(go) : 0; }; roll = requestAnimationFrame(go); };
  strip.addEventListener("pointerup", drop); strip.addEventListener("pointercancel", drop);
  strip.addEventListener("wheel", (e) => { e.preventDefault(); stop(); move(t + (((e.deltaY + e.deltaX) * (e.deltaMode ? 20 : 1)) / 420) * HOUR); }, { passive: false });
  strip.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; let v;
    if (step) v = t + step * (e.shiftKey ? HOUR : HOUR / 6); else if (e.key === "PageUp") v = t - DAY; else if (e.key === "PageDown") v = t + DAY; else if (e.key === "Home") v = Date.now(); else return;
    e.preventDefault(); stop(); move(v); });
  button.addEventListener("click", () => { stop(); root.classList.add("used"); onSea("press"); });
  new ResizeObserver(size).observe(strip); document.fonts.ready.then(() => draw());
  words();
  return { set, stop, label(text, short, long) { if (innerWidth < 760) text = short; if (button.textContent !== text) { button.textContent = text; button.setAttribute("aria-label", long || text); } } };
}
