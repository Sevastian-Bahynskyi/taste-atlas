// Bakes the light of colour-house: node colour-house.bake.mjs [samples]   → colour-house.light.png (about 1 minute on two cores)
// A small path tracer over the boxes of colour-house.plan.js. It stores sky light and bounced sunlight per texel; the sun itself stays
// live in the scene (crisp shadows from a shadow map). Run it again after any change to the plan: a pink wall must tint the floor.
import { deflateSync } from "node:zlib"; import { writeFileSync } from "node:fs"; import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads"; import { cpus } from "node:os"; import { fileURLToPath } from "node:url";
import { BOXES, SUN, sky, CANOPY, ATLAS, faces } from "./colour-house.plan.js";

const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), N = BOXES.length, B = new Float64Array(N * 6), COL = BOXES.map((b) => lin(b[7])), LEAF = [0.1, 0.2, 0.04];
BOXES.forEach((b, i) => [b[1], b[2], b[3], b[4], b[5], b[6]].forEach((v, j) => (B[i * 6 + j] = v)));
const sl = Math.hypot(...SUN.dir), S = SUN.dir.map((v) => v / sl), hit = { t: 0, i: 0, a: 0, s: 0, ball: null };
function trace(ox, oy, oz, dx, dy, dz, any) {
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let best = 1e9; hit.i = -1; hit.ball = null;
  for (let k = 0, j = 0; k < N; k++, j += 6) {
    let a = (B[j] - ox) * ix, b = (B[j + 1] - ox) * ix, ax = 0, lo, hi; if (a > b) { const t = a; a = b; b = t; } lo = a; hi = b;
    a = (B[j + 2] - oy) * iy; b = (B[j + 3] - oy) * iy; if (a > b) { const t = a; a = b; b = t; } if (a > lo) { lo = a; ax = 1; } if (b < hi) hi = b; if (lo > hi) continue;
    a = (B[j + 4] - oz) * iz; b = (B[j + 5] - oz) * iz; if (a > b) { const t = a; a = b; b = t; } if (a > lo) { lo = a; ax = 2; } if (b < hi) hi = b; if (lo > hi || lo < 1e-5 || lo >= best) continue;
    if (any) return true; best = lo; hit.i = k; hit.a = ax; hit.s = ax === 0 ? -Math.sign(dx) : ax === 1 ? -Math.sign(dy) : -Math.sign(dz);
  }
  for (const c of CANOPY) { const x = ox - c[0], y = oy - c[1], z = oz - c[2], b = x * dx + y * dy + z * dz, q = b * b - (x * x + y * y + z * z - c[3] * c[3]); if (q <= 0) continue; const t = -b - Math.sqrt(q); if (t < 1e-4 || t >= best || Math.random() < 0.3) continue; if (any) return true; best = t; hit.i = 0; hit.ball = c; } // leaves let a third through
  hit.t = best; return hit.i >= 0;
}
function gather(p, n, samples) { // mean incoming light × π, without the sun hitting p directly
  let R = 0, G = 0, Bl = 0;
  for (let q = 0; q < samples; q++) {
    let [x, y, z] = p, [nx, ny, nz] = n, r = 1, g = 1, b = 1;
    for (let bounce = 0; bounce < 5; bounce++) {
      const u = (q + Math.random()) / samples, th = Math.random() * 6.283185, c = Math.sqrt(1 - (bounce ? Math.random() : u)), s = Math.sqrt(1 - c * c), a = Math.cos(th) * s, e = Math.sin(th) * s; // cosine-weighted
      const tx = Math.abs(nx) > 0.9 ? 0 : 1, ty = tx ? 0 : 1; let ux = ty * nz, uy = -tx * nz, uz = tx * ny - ty * nx; const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l; const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
      const dx = ux * a + vx * e + nx * c || 1e-9, dy = uy * a + vy * e + ny * c || 1e-9, dz = uz * a + vz * e + nz * c || 1e-9;
      if (!trace(x, y, z, dx, dy, dz)) { const k = sky(dy); R += r * k[0]; G += g * k[1]; Bl += b * k[2]; break; }
      const h = hit.t, ball = hit.ball, col = ball ? LEAF : COL[hit.i]; x += dx * h; y += dy * h; z += dz * h; if (ball) { nx = (x - ball[0]) / ball[3]; ny = (y - ball[1]) / ball[3]; nz = (z - ball[2]) / ball[3]; } else { nx = hit.a === 0 ? hit.s : 0; ny = hit.a === 1 ? hit.s : 0; nz = hit.a === 2 ? hit.s : 0; }
      x += nx * 2e-4; y += ny * 2e-4; z += nz * 2e-4; r *= col[0]; g *= col[1]; b *= col[2];
      const d = nx * S[0] + ny * S[1] + nz * S[2]; if (d > 0 && !trace(x, y, z, S[0], S[1], S[2], true)) { const k = (SUN.power * d) / Math.PI; R += r * k * SUN.color[0]; G += g * k * SUN.color[1]; Bl += b * k * SUN.color[2]; }
      if (bounce > 1) { const k = Math.max(r, g, b); if (Math.random() > k) break; r /= k; g /= k; b /= k; }
    }
  }
  const k = Math.PI / samples; return [R * k, G * k, Bl * k];
}
const srgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const inside = (p) => BOXES.some((b) => p[0] > b[1] + 1e-6 && p[0] < b[2] - 1e-6 && p[1] > b[3] + 1e-6 && p[1] < b[4] - 1e-6 && p[2] > b[5] + 1e-6 && p[2] < b[6] - 1e-6);
function bakeFace(f, samples) {
  const out = new Float32Array(f.w * f.h * 4), n = [0, 0, 0]; n[f.a] = f.s;
  for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const p = [0, 0, 0], e = 0.012; p[f.a] = (f.s > 0 ? f.hi : f.lo)[f.a] + f.s * 2e-4; p[f.u] = Math.min(f.hi[f.u] - e, Math.max(f.lo[f.u] + e, f.lo[f.u] + ((f.hi[f.u] - f.lo[f.u]) * i) / (f.w - 1))); p[f.v] = Math.min(f.hi[f.v] - e, Math.max(f.lo[f.v] + e, f.lo[f.v] + ((f.hi[f.v] - f.lo[f.v]) * j) / (f.h - 1))); if (inside(p)) continue; out.set([...gather(p, n, samples), 1], (j * f.w + i) * 4); }
  // fill texels buried in a neighbour from their edge, then one gentle blur that stays inside the face
  for (let pass = 0; pass < 6; pass++) { const src = out.slice(); for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const k = (j * f.w + i) * 4; if (src[k + 3]) continue; const s = [0, 0, 0, 0]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b, q = (y * f.w + x) * 4; if (x < 0 || y < 0 || x >= f.w || y >= f.h || !src[q + 3]) continue; for (let c = 0; c < 4; c++) s[c] += src[q + c]; } if (s[3]) for (let c = 0; c < 4; c++) out[k + c] = s[c] / s[3]; } }
  const src = out.slice(); for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const s = [0, 0, 0]; let w = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= f.w || y >= f.h) continue; const q = (y * f.w + x) * 4, k = (2 - Math.abs(a)) * (2 - Math.abs(b)) * src[q + 3]; for (let c = 0; c < 3; c++) s[c] += src[q + c] * k; w += k; } if (w) for (let c = 0; c < 3; c++) out[(j * f.w + i) * 4 + c] = s[c] / w; } return out;
}
if (!isMainThread) { const F = faces(); parentPort.on("message", (i) => parentPort.postMessage({ i, data: bakeFace(F[i], workerData) })); }
else {
  const samples = +(process.argv[2] ?? 1500), F = faces(), px = new Uint8Array(ATLAS * ATLAS * 3), order = F.map((f, i) => [f.w * f.h, i]).sort((a, b) => b[0] - a[0]).map((q) => q[1]); let left = F.length;
  const store = ({ i, data }) => { const f = F[i]; for (let j = -1; j <= f.h; j++) for (let k = -1; k <= f.w; k++) { const q = (Math.min(f.h - 1, Math.max(0, j)) * f.w + Math.min(f.w - 1, Math.max(0, k))) * 4, o = ((f.y + j) * ATLAS + f.x + k) * 3; for (let c = 0; c < 3; c++) px[o + c] = Math.round(255 * srgb(Math.min(1, data[q + c] / 6))); } }; // E / 6 with the sRGB curve, so the browser decodes it for free
  const done = () => { const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (b) => { let c = ~0; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(ATLAS, 0); head.writeUInt32BE(ATLAS, 4); head.set([8, 2, 0, 0, 0], 8); const raw = Buffer.alloc(ATLAS * (ATLAS * 3 + 1)); for (let y = 0; y < ATLAS; y++) raw.set(px.subarray(y * ATLAS * 3, (y + 1) * ATLAS * 3), y * (ATLAS * 3 + 1) + 1); const out = fileURLToPath(new URL("./colour-house.light.png", import.meta.url)); writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))])); console.log("wrote", out); process.exit(0); };
  for (let k = 0; k < Math.min(8, cpus().length); k++) { const w = new Worker(new URL(import.meta.url), { workerData: samples }); const next = () => { const i = order.shift(); if (i != null) w.postMessage(i); }; w.on("message", (m) => { store(m); if (!--left) done(); else next(); }); next(); }
}
