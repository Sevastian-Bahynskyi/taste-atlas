// The same tide without a graphics card: ground and water worked out dot by dot
// on a small picture, stretched to the screen. Nothing moves by itself. The
// words stay ordinary text and fade where the water is deep. The "No water"
// button uses it too, with the sea taken out.

export function startFlat(canvas, noWater) {
  const c = canvas.getContext("2d"); let g, view, list = [], tmp = document.createElement("canvas");
  const grain = Float32Array.from({ length: 128 * 128 }, (_, i) => { let n = Math.imul(i + 1, 2654435761); n = Math.imul(n ^ (n >>> 15), 2246822519); return ((n ^ (n >>> 13)) >>> 0) / 4294967296; });
  return {
    flat: true,
    lay(ground, words, things) { g = ground; list = things; },
    size(w, h, dpr) { view = { w, h, dpr: Math.min(dpr, 1.5) }; canvas.width = w * view.dpr; canvas.height = h * view.dpr; canvas.style.width = w + "px"; canvas.style.height = h + "px"; },
    reprint() {}, sprite(s) { this.guest = s; }, stop() {},
    draw({ y, level, light, since, car }) {
      if (noWater) { level = -99; since = () => 40; }
      const { w, h, dpr } = view, s = 3, W = Math.ceil(w / s), H = Math.ceil(h / s); if (tmp.width !== W || tmp.height !== H) { tmp.width = W; tmp.height = H; }
      const t = tmp.getContext("2d"), im = t.createImageData(W, H), L = light, lit = [0, 1, 2].map((i) => Math.min(1.08, L.sky[i] * 0.62 + L.sun[i] * 0.6));
      const high = Float32Array.from({ length: 65 }, (_, i) => since(i / 10));
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const x = i * s, py = y + j * s, m = g.at(x, py), k = Math.round((py / g.cell)) * g.nx + Math.round(x / g.cell), side = Math.abs(g.data[Math.min(g.data.length - 3, k * 4 + 1)]);
        const slope = (g.at(x + 6, py) - g.at(x - 6, py)) * L.x + (g.at(x, py + 6) - g.at(x, py - 6)) * L.y, d = level - m, speck = (grain[((j + Math.round(y / s)) & 127) * 128 + (i & 127)] - 0.5) * 0.045;
        const road = side < g.half && py < g.roadEnd + 20; let col = road ? [0.89, 0.875, 0.845] : m > 5.3 ? [0.73, 0.75, 0.55] : [0.87, 0.835, 0.815];
        const wet = m < 5 && high[Math.min(64, Math.max(0, Math.round(m * 10)))] < 5 ? 0.84 : 1, sh = (1 - Math.max(-0.35, Math.min(0.35, slope * (road ? 0 : 0.9))) + speck) * wet;
        col = col.map((v, q) => v * sh * Math.pow(lit[q], 0.45));
        if (d > 0) { const f = 1 - Math.exp(-d * 1.15), deep = [0.02, 0.36, 0.31].map((v, q) => v * Math.pow(lit[q], 0.45)); col = col.map((v, q) => v * [0.80, 0.97, 0.91][q] * (1 - f) + deep[q] * f); if (d < 0.05 && !road) col = col.map((v) => v + (0.98 - v) * 0.85); }
        const o = (j * W + i) * 4; im.data[o] = col[0] * 255; im.data[o + 1] = col[1] * 255; im.data[o + 2] = col[2] * 255; im.data[o + 3] = 255;
      }
      t.putImageData(im, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(tmp, 0, 0, W * s, H * s);
      for (const o of list) { if (o.y1 < y || o.y0 > y + h) continue; const deep = level - g.at(Math.min(g.W - 1, o.x ?? 0), (o.y0 + o.y1) / 2); if (!o.tall && o.shell && deep > 0.9) continue; c.save(); c.translate(0, -y); if (!o.tall && o.shell && deep > 0) c.globalAlpha = Math.max(0, 1 - deep); o.draw(c); c.restore(); }
      if (car && this.guest) { c.save(); c.translate(car.x, car.y - y); c.rotate(car.a); c.drawImage(this.guest, -15 * car.s, -26 * car.s, 30 * car.s, 52 * car.s); c.restore(); }
    },
  };
}
