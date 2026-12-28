// The watering can. It stands on the grass, comes when you press a bed, and pours while you hold it. Nine pictures from standing
// to pouring; the water is drawn. All places are in the map units of the picture it stands on.
const TIPS = [[0.1357, 0.6282], [0.115, 0.6668], [0.1, 0.7061], [0.0907, 0.7455], [0.0873, 0.7846], [0.0898, 0.823], [0.0982, 0.8602], [0.1124, 0.8957], [0.1323, 0.9293]];
const HOLD = [0.6, 0.6], TALL = 0.92, still = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

export class Can {
  /** `soils` are the beds it can reach, `onSoaked(id)` says that one is wet through. */
  constructor(plot, { home, size, soils, onSoaked, onMove }) {
    Object.assign(this, { plot, home, size, soils, onSoaked, onMove, x: home[0], y: home[1], tx: home[0], ty: home[1], tilt: 0, side: 1, pouring: false, path: null, queue: [], held: false, last: 0, sinceDrop: 0 });
    this.el = document.createElement("div"); this.el.className = "can"; this.el.innerHTML = `<i class="can-shade"></i><i class="can-body"></i><canvas width="360" height="330"></canvas>`;
    this.el.style.setProperty("--size", size); plot.append(this.el);
    [this.shade, this.body, this.rain] = this.el.children; this.g = this.rain.getContext("2d");
    this.body.addEventListener("pointerdown", (e) => this.grab(e));
    this.place(); this.show = new IntersectionObserver(([s]) => { this.seen = s.isIntersecting; if (this.seen) this.wake(); }); this.show.observe(plot);
  }
  css(name) { return Number(getComputedStyle(this.plot).getPropertyValue(name)); }
  get unit() { return this.plot.clientWidth / this.fw; }
  get fx() { return this.css("--fx"); }
  get fy() { return this.css("--fy"); }
  get fw() { return this.css("--fw"); }
  /** From the hand to the ground under the water, when it pours. */
  get reach() { const [x, y] = TIPS[8]; return [(x - HOLD[0] - 0.12) * this.size, ((y - HOLD[1]) * TALL + 0.3) * this.size]; }

  grab(e) {
    if (e.button) return;
    e.preventDefault(); this.body.setPointerCapture(e.pointerId); this.held = true; this.path = null; this.queue = []; this.el.classList.add("held"); this.onMove?.();
    const at = (p) => { const box = this.plot.getBoundingClientRect(), u = this.unit; return [(p.clientX - box.left) / u + this.fx, (p.clientY - box.top) / u + this.fy]; }, [px, py] = at(e), dx = this.x - px, dy = this.y - py;
    const move = (p) => { const [x, y] = at(p); this.tx = x + dx; this.ty = y + dy; this.wake(); };
    const up = () => { this.held = false; this.el.classList.remove("held"); this.body.removeEventListener("pointermove", move); this.rest(); };
    this.body.addEventListener("pointermove", move); this.body.addEventListener("pointerup", up, { once: true }); this.body.addEventListener("pointercancel", up, { once: true });
    this.wake();
  }
  /** Put down on the grass where you let go, but never on a bed. */
  rest() {
    const over = this.soils.some(({ soil: [x, y, w, h] }) => this.tx > x - this.size * 0.5 && this.tx < x + w + this.size * 0.3 && this.ty > y - 10 && this.ty < y + h + this.size * 0.3);
    if (over) [this.tx, this.ty] = this.home; this.wake();
  }

  /** Comes and waters one bed, from side to side in two rows. `part` stops early. */
  water(soil, part = 1) {
    return new Promise((done) => { this.queue.push({ soil, part, done }); this.next(); });
  }
  next() {
    if (this.path || this.held || !this.queue.length) return;
    const { soil, part, done } = this.queue.shift(), [x, y, w, h] = soil.soil, [rx, ry] = this.reach, wide = w > 110;
    const lands = wide ? [[0.86, 0.3], [0.5, 0.24], [0.14, 0.34], [0.16, 0.74], [0.5, 0.7], [0.86, 0.76]] : [[0.6, 0.26], [0.4, 0.5], [0.6, 0.8]];
    this.side = x + w / 2 - rx > this.fx + this.fw + this.size * 0.1 ? -1 : 1;
    const stops = lands.slice(0, Math.max(2, Math.round(lands.length * part))).map(([a, b]) => [x + a * w - rx * this.side, y + b * h - ry]);
    this.path = { soil, done, part, stops: [[this.x, this.y], ...stops], at: 0, go: Math.max(450, Math.hypot(stops[0][0] - this.x, stops[0][1] - this.y) * 3.6), step: wide ? 330 : 420 };
    this.wake();
  }
  finish() {
    const { soil, done, part } = this.path; this.path = null;
    if (part === 1 && !soil.wet) { soil.fill(); this.onSoaked(soil.id); }
    if (!this.queue.length) [this.tx, this.ty] = this.home;
    done(); this.next();
  }

  wake() { if (!this.running && this.seen !== false) { this.running = true; this.last = performance.now(); requestAnimationFrame((t) => this.step(t)); } }
  step(t) {
    const dt = Math.min(50, t - this.last); this.last = t; let want = this.held ? 1 : 0;
    if (this.path) {
      const p = this.path; p.at += dt;
      const { stops, go, step } = p, n = stops.length - 1, late = p.at - go;
      if (late < 0) { const k = ease(p.at / go), [a, b] = stops; this.tx = this.x = a[0] + (b[0] - a[0]) * k; this.ty = this.y = a[1] + (b[1] - a[1]) * k - Math.sin(k * 3.14) * 14; want = k > 0.62 ? 1 : 0; }
      else { const f = Math.min(n - 1, late / step), i = Math.min(n - 2, Math.floor(f)), k = n > 1 ? ease(f - i) : 0, a = stops[i + 1], b = stops[Math.min(n, i + 2)]; this.tx = this.x = a[0] + (b[0] - a[0]) * k; this.ty = this.y = a[1] + (b[1] - a[1]) * k; want = 1; if (late > (n - 1) * step + 160) this.finish(); }
    } else {
      const k = 1 - Math.exp(-dt / (this.held ? 45 : 170)); this.x += (this.tx - this.x) * k; this.y += (this.ty - this.y) * k;
      if (this.held) { const left = this.fx + this.size * 0.42, right = this.fx + this.fw - this.size * 0.3; if (this.x < left) this.side = -1; else if (this.x > right) this.side = 1; }
    }
    this.tilt += (want - this.tilt) * (1 - Math.exp(-dt / 95)); this.pouring = this.tilt > 0.72;
    if (this.pouring && (this.sinceDrop += dt) > 85) {
      this.sinceDrop = 0; const [rx, ry] = this.reach, x = this.x + rx * this.side, y = this.y + ry;
      for (const s of this.soils) { const was = s.wet, share = s.drop(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 12, this.size * 0.17); if (!was && this.held && share > 0.55) { s.fill(); this.onSoaked(s.id); navigator.vibrate?.(12); } }
    }
    let growing = false; for (const s of this.soils) growing = s.draw(t) || growing;
    this.place(); this.pour(t);
    const moving = Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y) > 0.15 || this.tilt > 0.01;
    if ((growing || moving || this.path || this.held) && this.seen !== false) requestAnimationFrame((q) => this.step(q)); else this.running = false;
  }
  place() {
    const n = Math.round(this.tilt * 8), up = Math.max(this.tilt, this.held || this.path ? 0.6 : 0);
    this.el.style.setProperty("--x", this.x.toFixed(2)); this.el.style.setProperty("--y", this.y.toFixed(2)); this.el.style.setProperty("--side", this.side); this.el.style.setProperty("--up", up.toFixed(2));
    const spot = `${(n % 3) * 50}% ${Math.floor(n / 3) * 50}%`; this.body.style.backgroundPosition = spot; this.shade.style.backgroundPosition = spot;
  }
  /** Water: threads that break into drops, and small rings where they land. */
  pour(t) {
    const g = this.g, W = 360, H = 330; g.clearRect(0, 0, W, H); if (!this.pouring || still.matches) return;
    const [tx, ty] = TIPS[Math.round(this.tilt * 8)]; const s = this.side;
    Object.assign(this.rain.style, { left: `${s * (tx - HOLD[0]) * 100}%`, top: `${(ty - HOLD[1]) * 100 - 4}%`, transform: `translate(${-50 - s * 11.1}%, -8%)` });
    const ox = W / 2 + s * 40, oy = 26;
    for (let i = 0; i < 54; i++) {
      const lane = ((i * 21) % 54) / 53, k = (t / 430 + i * 0.381966) % 1, sx = ox - s * (4 + (lane - 0.5) * 6), sy = oy + (lane - 0.5) * 40, vx = -s * (34 + lane * 72), fall = 190 + ((i * 7) % 11) * 5;
      const at = (q) => [sx + vx * q, sy + 22 * q + (fall - 40 - (lane - 0.5) * 30) * q * q]; const [x, y] = at(k), [x0, y0] = at(Math.max(0, k - 0.1));
      g.strokeStyle = i % 3 ? "rgba(236,248,255,.85)" : "rgba(150,205,250,.9)"; g.lineWidth = 1.6 + (i % 4) * 0.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
      if (i % 2 === 0) { const q = (t / 380 + i * 0.27) % 1, [ex, ey] = at(1); g.strokeStyle = `rgba(230,244,255,${0.7 * (1 - q)})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(ex, ey, 2 + q * 15, 1.2 + q * 8, 0, 0, 7); g.stroke(); if (i % 4 === 0) { g.fillStyle = `rgba(240,250,255,${0.9 * (1 - q)})`; g.beginPath(); g.arc(ex + (lane - 0.5) * 34 * q, ey - Math.sin(q * 3.14) * 16, 1.8, 0, 7); g.fill(); } }
    }
  }
  remove() { this.show.disconnect(); this.el.remove(); }
}
