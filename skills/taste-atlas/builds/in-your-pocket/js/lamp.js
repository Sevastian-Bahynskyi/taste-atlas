// The lamp. Every picture comes with a map that says, for each pixel, which point of the lamp it mirrors.
// So the shine is drawn here, live: turn the lamp once and every shine in the shop turns with it.
export const HUNG = 2.5, calm = matchMedia("(prefers-reduced-motion: reduce)");
export const lamp = { turn: HUNG, x: 0, y: 0, size: 1.25 };

// The lamp's outline, once, as distances from its edge. The same shape that lit the pictures.
const N = 512, R = 1.45, edge = new Float32Array(N * N);
{
  const ell = (x, y, a, b) => { const k = Math.hypot(x / a, y / b), l = Math.hypot(x / a / a, y / b / b); return k * (k - 1) / Math.max(l, 1e-4); };
  const min = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  const spin = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i / N * 2 - 1) * R, y = (j / N * 2 - 1) * R - 0.12; let d = ell(x, y + 0.42, 0.47, 0.4);
    let [a, b] = spin(x + 0.21, y - 0.1, -0.13); d = min(d, ell(a, b - 0.34, 0.135, 0.5), 0.07);
    [a, b] = spin(x - 0.2, y - 0.05, 0.16); d = min(d, ell(a, b - 0.22, 0.135, 0.36), 0.07);
    [a, b] = spin(a - 0.03, b - 0.5, 1.05); edge[j * N + i] = min(d, ell(a, b - 0.17, 0.12, 0.26), 0.05);
  }
}

const maps = new Map(), scratch = document.createElement("canvas");
// Unpack a map into lists: which pixels can mirror the lamp at all, where, how sharply, how strongly.
const unpack = (src, step) => {
  const key = src + step; if (maps.has(key)) return maps.get(key);
  const made = (async () => {
    const im = new Image(); im.src = src; await im.decode();
    const W = im.naturalWidth, H = im.naturalHeight; scratch.width = W; scratch.height = H;
    const c = scratch.getContext("2d", { willReadFrequently: true }); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, W, H).data; scratch.width = scratch.height = 1;
    const w = Math.floor(W / step), h = Math.floor(H / step), at = [], u = [], v = [], soft = [], s = [];
    const U = (o) => ((d[o] << 2) | (d[o + 2] >> 6)) / 256 - 2, V = (o) => ((d[o + 1] << 2) | (d[o + 2] >> 4 & 3)) / 256 - 2;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const o = (y * step * W + x * step) * 4, k = d[o + 2] & 15; if (!k) continue; const a = U(o), b = V(o); if (a * a + b * b > 3.6) continue;
      const r = o + 4 * step, l = o - 4 * step, t = o - 4 * W * step, m = o + 4 * W * step; let f = 0;           // how far the next pixel sees: that is how soft the edge must be
      for (const q of [r, l, t, m]) if (d[q + 2] & 15) f = Math.max(f, Math.min(Math.abs(U(q) - a) + Math.abs(V(q) - b), 0.5));
      at.push((y * w + x) * 4 + 3); u.push(a); v.push(b); soft.push(1 / Math.max(f * 1.3, 0.012)); s.push(Math.min(255, k * 22));
    }
    return { w, h, at: Uint32Array.from(at), u: Float32Array.from(u), v: Float32Array.from(v), soft: Float32Array.from(soft), s: Uint8Array.from(s) };
  })();
  maps.set(key, made); made.catch(() => maps.delete(key)); return made;
};

const buffers = new Map();                                    // one buffer for each size, shared by all pictures of that size
const shines = [], near = new IntersectionObserver((es) => { for (const e of es) { const s = e.target.shine; s.near = e.isIntersecting; if (s.near) s.wake(); else s.sleep(); } }, { rootMargin: "40% 0px" });
class Shine {
  constructor(canvas) { this.c = canvas; canvas.shine = this; this.step = +(canvas.dataset.step ?? 1); this.glide = canvas.dataset.glide === "0" ? 0 : 1; shines.push(this); near.observe(canvas); }
  async wake() { this.map ??= await unpack(this.c.dataset.map, this.step).catch(() => null); if (!this.map || !this.near) return; if (this.c.width !== this.map.w) { this.c.width = this.map.w; this.c.height = this.map.h; } this.last = null; lampChanged(); }
  sleep() { this.c.width = this.c.height = 0; }                // a phone gets the memory back
  draw() {
    const m = this.map; if (!m || !this.near || !this.c.width) return; const r = this.c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
    // The lamp hangs in the room, not on the page: a thing further down the screen sees it higher up.
    const X = lamp.x - this.glide * ((r.left + r.width / 2) / innerWidth - 0.5) * 0.3, Y = lamp.y + this.glide * ((r.top + r.height / 2) / innerHeight - 0.5) * 0.55;
    const key = `${lamp.turn.toFixed(3)} ${X.toFixed(3)} ${Y.toFixed(3)}`; if (key === this.last) return; this.last = key;
    const id = m.w + "x" + m.h; let b = buffers.get(id); if (!b) { b = new ImageData(m.w, m.h); new Uint32Array(b.data.buffer).fill(0x00ffffff); buffers.set(id, b); }
    const px = b.data, { at, u, v, soft, s } = m, c = Math.cos(lamp.turn) / lamp.size, n = Math.sin(lamp.turn) / lamp.size, g = N / 2 / R, half = N / 2;
    for (let i = 0; i < at.length; i++) {
      const a = u[i] - X, e = v[i] - Y, x = (a * c - e * n) * g + half | 0, y = (a * n + e * c) * g + half | 0; let k = 0;
      if (x >= 0 && y >= 0 && x < N && y < N) { k = 0.5 - edge[y * N + x] * soft[i]; k = k <= 0 ? 0 : k >= 1 ? s[i] : k * s[i]; }
      px[at[i]] = k;
    }
    this.c.getContext("2d").putImageData(b, 0, 0);
    for (let i = 0; i < at.length; i++) px[at[i]] = 0;
  }
}
let asked = false, aimX = 0, aimY = 0;
const frame = () => {
  asked = false; const dx = aimX - lamp.x, dy = aimY - lamp.y;  // the lamp hangs on a wire: it follows late
  if (Math.abs(dx) + Math.abs(dy) > 0.002) { lamp.x += dx * 0.09; lamp.y += dy * 0.09; lampChanged(); }
  for (const s of shines) s.draw();
};
export const lampChanged = () => { if (!asked) { asked = true; requestAnimationFrame(frame); } };
export const light = (root) => { for (const c of root.querySelectorAll("canvas[data-map]")) if (!c.shine) new Shine(c); };
addEventListener("scroll", lampChanged, { passive: true }); addEventListener("resize", lampChanged);
if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { if (calm.matches) return; aimX = (e.clientX / innerWidth - 0.5) * 0.5; aimY = -(e.clientY / innerHeight - 0.5) * 0.4; lampChanged(); }, { passive: true });

let going = 0;                                                 // turn by hand (a button), with a little swing at the end
export const turnTo = (to) => { cancelAnimationFrame(going); if (calm.matches) { lamp.turn = to; lampChanged(); return; } let v = 0, t = performance.now(); const run = (n) => { const dt = Math.min((n - t) / 1000, 1 / 30); t = n; v += ((to - lamp.turn) * 42 - v * 7) * dt; lamp.turn += v * dt; lampChanged(); if (Math.abs(to - lamp.turn) + Math.abs(v) > 0.004) going = requestAnimationFrame(run); else lamp.turn = to; }; going = requestAnimationFrame(run); };
