// One bed of soil that can get wet. The picture of the dry garden lies underneath; over it lies the same bed, watered, and a
// ragged stain that grows decides how much of it you see. When enough of it is wet the plants come up, the courgettes in three pictures.
const rand = (a, b) => a + Math.random() * (b - a);
const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => null); };

/** A blot with lobes, fingers and a few drops that flew further. Water in dry earth has no clean edge. */
function blot(px = 160) {
  const c = document.createElement("canvas"); c.width = c.height = px;
  const g = c.getContext("2d"), data = g.createImageData(px, px), wave = Array.from({ length: 7 }, (_, k) => [k + 2 + Math.floor(rand(0, 3)), rand(0, 7), rand(0.02, 0.11) / (1 + k * 0.28)]);
  const drops = Array.from({ length: 9 }, () => { const a = rand(0, 6.28), r = rand(0.86, 0.96); return [Math.cos(a) * r, Math.sin(a) * r, rand(0.015, 0.045)]; });
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    const u = (x / px) * 2 - 1, v = (y / px) * 2 - 1, d = Math.hypot(u, v), a = Math.atan2(v, u);
    let edge = 0.7; for (const [f, p, h] of wave) edge += h * Math.sin(a * f + p + d * 2.4);
    let on = Math.min(1, Math.max(0, (edge - d) / 0.09));
    for (const [cx, cy, r] of drops) on = Math.max(on, Math.min(1, Math.max(0, (r - Math.hypot(u - cx, v - cy)) / 0.012)));
    data.data[(y * px + x) * 4 + 3] = on * 255;
  }
  g.putImageData(data, 0, 0);
  return c;
}
let blots;

export class Soil {
  /** `crop` is the piece of the picture that changes, `soil` the earth inside the wood, both in map units. */
  constructor(plot, { id, crop, soil, art }) {
    Object.assign(this, { id, crop, soil, art, wet: false, spots: [], cells: [], pictures: null });
    this.el = document.createElement("div"); this.el.className = "bed at";
    for (const [k, v] of Object.entries({ x: crop[0], y: crop[1], w: crop[2], h: crop[3] })) this.el.style.setProperty(`--${k}`, v);
    this.canvas = this.el.appendChild(document.createElement("canvas")); this.g = this.canvas.getContext("2d"); this.mask = document.createElement("canvas");
    plot.append(this.el);
    for (let y = soil[1] + 8; y < soil[1] + soil[3]; y += 14) for (let x = soil[0] + 8; x < soil[0] + soil[2]; x += 14) this.cells.push([x, y, 0]);
  }
  get ready() {
    return this.pictures ??= Promise.all((this.art.startsWith("courgette") ? ["w0", "w1", "w2", "w3"] : ["w0", "w3"]).map((s) => load(`pictures/${this.art}-${s}.webp`))).then((all) => {
      [this.soaked, ...this.steps] = all;
      this.rise = this.steps.map((img) => { if (img) { img.className = "rise"; img.alt = ""; this.el.append(img); } return img; });
      if (this.soaked) { this.canvas.width = this.soaked.width; this.canvas.height = this.soaked.height; this.mask.width = Math.ceil(this.soaked.width / 3); this.mask.height = Math.ceil(this.soaked.height / 3); }
    });
  }
  /** Water lands here. Says how much of the bed is wet, 0 to 1. */
  drop(x, y, r) {
    const [sx, sy, sw, sh] = this.soil;
    if (this.wet || x < sx - r || x > sx + sw + r || y < sy - r || y > sy + sh + r) return this.share;
    this.spots.push({ x, y, r: r * rand(0.8, 1.2), blot: Math.floor(rand(0, 5)), turn: rand(0, 6.28), born: performance.now() + rand(0, 90) });
    for (const c of this.cells) if (Math.hypot(c[0] - x, (c[1] - y) * 1.15) < r * 0.72) c[2] = 1;
    return this.share;
  }
  get share() { return this.cells.filter((c) => c[2]).length / this.cells.length; }
  /** The rest follows by itself, from the wet part outwards. */
  fill(slow = 620) {
    const [cx, cy] = this.spots.length ? [this.spots.at(-1).x, this.spots.at(-1).y] : [this.soil[0] + this.soil[2] / 2, this.soil[1] + this.soil[3] / 2], t = performance.now();
    for (const c of this.cells) if (!c[2] || Math.random() < 0.12) { this.spots.push({ x: c[0], y: c[1], r: 21, blot: Math.floor(rand(0, 5)), turn: rand(0, 6.28), born: t + Math.min(1, Math.hypot(c[0] - cx, c[1] - cy) / this.soil[2]) * slow }); c[2] = 1; }
  }
  /** Draws the stain; false when it has stopped growing. */
  draw(t) {
    if (!this.soaked || !this.spots.length) return false;
    blots ??= Array.from({ length: 5 }, () => blot());
    const m = this.mask.getContext("2d"), s = this.mask.width / this.crop[2]; let growing = false;
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, this.mask.width, this.mask.height);
    m.beginPath(); m.rect((this.soil[0] - this.crop[0]) * s, (this.soil[1] - this.crop[1]) * s, this.soil[2] * s, this.soil[3] * s); m.save(); m.clip();
    for (const p of this.spots) {
      const age = (t - p.born) / 1500; if (age < 1) growing = true; if (age <= 0) continue;
      const e = 1 - (1 - Math.min(1, age)) ** 3, r = p.r * (0.4 + 0.75 * e) * s;
      m.save(); m.globalAlpha = Math.min(1, age * 5); m.translate((p.x - this.crop[0]) * s, (p.y - this.crop[1]) * s); m.rotate(p.turn); m.drawImage(blots[p.blot], -r, -r, 2 * r, 2 * r); m.restore();
    }
    m.restore();
    const { g, canvas } = this;
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(this.mask, 0, 0, canvas.width, canvas.height); g.globalCompositeOperation = "source-in"; g.drawImage(this.soaked, 0, 0);
    return growing;
  }
  /** The leaves come up, one picture after another, a little too far, and back. */
  async up(still) {
    if (this.wet) return; this.wet = true; await this.ready;
    this.rise.forEach((img, i) => img?.animate([{ opacity: 0 }, { opacity: 1 }], still ? { duration: 200, fill: "both" } : { duration: 420, delay: 380 + i * 300, easing: "ease-in-out", fill: "both" }));
    if (!still) this.rise.at(-1)?.animate([{ transform: "scaleY(0.965)" }, { transform: "scaleY(1.014)", offset: 0.55 }, { transform: "scaleY(0.997)", offset: 0.8 }, { transform: "none" }], { duration: 1250, delay: 900, easing: "ease-out", fill: "backwards" });
  }
  /** Undone: the bed is as dry as before. */
  dry() {
    this.wet = false; this.spots = []; for (const c of this.cells) c[2] = 0;
    this.g.clearRect(0, 0, this.canvas.width, this.canvas.height); for (const img of this.rise ?? []) img?.getAnimations().forEach((a) => a.cancel());
  }
  remove() { this.el.remove(); }
}
