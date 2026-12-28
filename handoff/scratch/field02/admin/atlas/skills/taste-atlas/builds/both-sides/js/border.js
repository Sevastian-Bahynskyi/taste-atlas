// The border. In every section it runs from the top edge to the bottom edge, and the space on both sides of it is the same.
// It is a chain of upright pieces ("at x from y0 to y1") joined by S-curves. An S-curve between two places covers exactly the
// average of the two, so the areas can be kept equal by plain sums; `share` measures the drawn line all the same.
export const calm = matchMedia("(prefers-reduced-motion: reduce)");

export class Border {
  constructor(section) {
    const box = section.querySelector(".pin") ?? section, side = box.querySelector(".side"); this.box = box; this.side = side; this.x = []; this.lines = () => [];
    this.other = side.cloneNode(true); this.other.classList.add("other"); this.other.setAttribute("aria-hidden", "true"); this.other.inert = true; for (const e of this.other.querySelectorAll("[id]")) e.removeAttribute("id"); side.after(this.other);
    this.w = this.h = 0; new ResizeObserver(() => this.measure()).observe(side); this.near = false; new IntersectionObserver((e) => { this.near = e[0].isIntersecting; if (this.near) this.draw(); }, { rootMargin: "20% 0px" }).observe(box); this.measure();
  }
  measure() {
    this.side.style.minHeight = ""; const high = this.side.getBoundingClientRect().height; if (high % 1) this.side.style.minHeight = Math.ceil(high) + "px"; // whole pixels, or a hair of blue shows where two sections meet
    this.w = this.side.offsetWidth; this.h = this.side.offsetHeight; this.onsize?.(); this.draw();
  }
  /** `stops`: [y, x] in shares of the section. The first and the last should be [0, .5] and [1, .5], so that sections join. */
  draw() {
    if (!this.near || !this.w) return; const { w, h } = this, s = this.lines(), p = (n) => n.toFixed(1); let d = `M${p(w)} 0H${p(s[0][1] * w)}`, area = 0;
    for (let i = 1; i < s.length; i++) { const [y0, x0] = s[i - 1], [y1, x1] = s[i], a = y0 * h, b = y1 * h, m = (a + b) / 2; d += x0 === x1 ? `V${p(b)}` : `C${p(x0 * w)} ${p(m)} ${p(x1 * w)} ${p(m)} ${p(x1 * w)} ${p(b)}`; }
    for (let i = 1; i < s.length; i++) for (let k = 0; k < 16; k++) { const t = (k + 0.5) / 16, dy = 3 * (1 - t) * (1 - t) * 0.5 + 3 * t * t * 0.5, x = s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t * t * (3 - 2 * t); area += (1 - x) * dy * (s[i][0] - s[i - 1][0]) / 16; }
    this.share = area; this.set(`path("${d}H${p(w)}Z")`);
  }
  set(shape) { this.other.style.clipPath = shape; }
}

/** One clock for everything that moves. A mover returns true while it still has something to do. */
const movers = new Set(); let on = false;
const tick = (now) => { for (const m of [...movers]) if (!m(now)) movers.delete(m); if (movers.size) requestAnimationFrame(tick); else on = false; };
export const run = (m) => { movers.add(m); if (!on) { on = true; requestAnimationFrame(tick); } };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
