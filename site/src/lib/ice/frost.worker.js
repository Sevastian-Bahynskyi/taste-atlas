import { rng, noise3, fbm, clamp, smooth } from "./kit-show.js";

// Frost maps: a height field of Voronoi crack veins + fine noise -> normal map, and a roughness map (G channel).
function frostMaps(seed, S = 256) {
  const r = rng(seed), n3 = noise3(seed + 11), pts = [];
  for (let i = 0; i < 7; i++) pts.push([r(), r()]);
  const H = new Float32Array(S * S), R = new Uint8ClampedArray(S * S * 4), Nn = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S + fbm(n3, x / S * 3, y / S * 3, 4.2, 3) * 0.09, v = y / S + fbm(n3, x / S * 3, y / S * 3, 8.7, 3) * 0.09; let f1 = 9, f2 = 9; // warped, so veins curve
    for (const [px, py] of pts) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const d = Math.hypot(u - px - ox, v - py - oy); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    const vein = (1 - smooth(clamp((f2 - f1) / 0.008))) * (0.45 + 0.55 * smooth(clamp(fbm(n3, u * 5, v * 5, 6.6, 2) * 2 + 0.5))), grain = fbm(n3, u * 26, v * 26, 0.5, 3), cloud = fbm(n3, u * 4 + 7, v * 4, 2.1, 3);
    H[y * S + x] = vein * 0.4 + grain * 0.14 + cloud * 0.5;
    const rough = clamp(0.5 + cloud * 0.55 + vein * 0.35 + grain * 0.15, 0.12, 1);
    const o = (y * S + x) * 4; R[o] = (1 - clamp((f2 - f1) / 0.034)) * 255; // distance to the crack, so the shader can draw it sharp at any size
     R[o + 1] = rough * 255; R[o + 2] = 255; R[o + 3] = 255;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const h = (xx, yy) => H[((yy + S) % S) * S + ((xx + S) % S)];
    const dx = (h(x + 1, y) - h(x - 1, y)) * 2.2, dy = (h(x, y + 1) - h(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1);
    const o = (y * S + x) * 4; Nn[o] = (-dx / l * 0.5 + 0.5) * 255; Nn[o + 1] = (dy / l * 0.5 + 0.5) * 255; Nn[o + 2] = (1 / l * 0.5 + 0.5) * 255; Nn[o + 3] = 255;
  }
  return { S, Nn, R };
}

const maps = frostMaps(7);
self.postMessage(maps, [maps.Nn.buffer, maps.R.buffer]);
self.close();
