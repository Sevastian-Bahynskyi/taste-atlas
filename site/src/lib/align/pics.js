// The pictures of the fifteen AlignCanvas layouts, as the approved Carousel Review showed them: the atlas's own
// stand-ins from library/demos/showpieces/_align-pics.js (ten painted posters and photos), copied here unchanged.
// Hand-written (not generated): the stand-in pictures of the r11-align-* demos. Ten painted posters and photos
// (type posters, a leaf, a tree at dusk, a stone still life, a speaker grille, a red profile, a glass capsule, dunes),
// drawn on a 2D canvas at any size, so each layout can ask for its own card shape. Original drawings; no images,
// names or fonts from the reference. Cached per kind and size.
import { rng, noise3, fbm } from "./lib/kit-show.js";

export const PICS = 10;
const cache = new Map();

export function picture(kind, W, H) {
  const key = `${kind % PICS}:${W}x${H}`;
  if (!cache.has(key)) cache.set(key, paint(kind % PICS, W, H));
  return cache.get(key);
}

function paint(k, W, H) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true }), r = rng(k * 31 + 7), n3 = noise3(k + 11);
  const m = Math.min(W, H), u = m / 100; // 1u = 1 % of the short side
  const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rad = (cx, cy, r0, r1, stops) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const fill = (s) => { x.fillStyle = s; x.fillRect(0, 0, W, H); };
  const type = (lines, px, x0, y0, col, lh = 0.86, weight = 600) => {
    x.fillStyle = col; x.font = `${weight} ${px}px "Geist", "Helvetica Neue", sans-serif`; x.letterSpacing = `${-px * 0.045}px`; x.textBaseline = "alphabetic";
    lines.forEach((ln, i) => x.fillText(ln, x0, y0 + i * px * lh)); x.letterSpacing = "0px";
  };
  const small = (s, x0, y0, col, px = 2.6 * u) => { x.fillStyle = col; x.font = `500 ${px}px "Geist Mono", monospace`; x.letterSpacing = `${px * 0.08}px`; x.fillText(s, x0, y0); x.letterSpacing = "0px"; };

  if (k === 0) { // blue type poster with a pink halftone
    fill(lin(0, 0, W, H, [[0, "#2a5bff"], [1, "#1438e0"]]));
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) {
      const cx = W * 0.5 + i * 6.2 * u, cy = H * 0.07 + j * 6.2 * u, rr = 2.5 * u * (0.35 + 0.65 * Math.min(1, (i + 1) / 5)) * (1 - j / 14);
      if (cx < W - 2 * u) { x.fillStyle = "#ff5fd2"; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill(); }
    }
    type(["THE", "SHAPE", "OF", "LIGHT"], 17 * u, 6 * u, H * 0.58, "#f4f6ff");
    small("VOL. 04", 6 * u, H - 5 * u, "rgba(240,244,255,.7)"); small("2026", W - 14 * u, H - 5 * u, "rgba(240,244,255,.7)");
  } else if (k === 1) { // stone bowl on a pedestal, warm studio light
    fill(lin(0, 0, 0, H, [[0, "#cdb59b"], [0.55, "#e9d9c4"], [1, "#a98c70"]]));
    x.fillStyle = rad(W * 0.6, H * 0.25, 0, m * 0.9, [[0, "rgba(255,246,232,.75)"], [1, "rgba(255,246,232,0)"]]); x.fillRect(0, 0, W, H);
    const cx = W * 0.5, top = H * 0.48;
    x.fillStyle = lin(cx - 9 * u, 0, cx + 9 * u, 0, [[0, "#5d4b3c"], [0.45, "#8d7765"], [1, "#3a2e25"]]);
    x.beginPath(); x.moveTo(cx - 7 * u, H); x.bezierCurveTo(cx - 8 * u, H * 0.75, cx - 5 * u, top + 12 * u, cx - 4 * u, top + 8 * u); x.lineTo(cx + 4 * u, top + 8 * u); x.bezierCurveTo(cx + 5 * u, top + 12 * u, cx + 8 * u, H * 0.75, cx + 7 * u, H); x.fill();
    x.fillStyle = lin(cx - 16 * u, 0, cx + 16 * u, 0, [[0, "#b9a38c"], [0.4, "#efe3d2"], [1, "#8d7762"]]);
    x.beginPath(); x.ellipse(cx, top + 4 * u, 17 * u, 9 * u, 0, 0, Math.PI); x.fill();
    x.fillStyle = "#d9c8b3"; x.beginPath(); x.ellipse(cx, top + 4 * u, 17 * u, 2.6 * u, 0, 0, 7); x.fill();
    x.strokeStyle = "#4f6a3a"; x.lineWidth = 0.9 * u; x.beginPath(); x.moveTo(cx - 2 * u, top + 3 * u); x.quadraticCurveTo(cx + 6 * u, top - 10 * u, cx + 20 * u, top - 16 * u); x.stroke();
    for (let i = 0; i < 16; i++) { const t = i / 16, px = cx - 2 * u + t * 22 * u, py = top + 3 * u - t * 19 * u + t * t * 4 * u; x.fillStyle = i % 2 ? "#6f8f52" : "#58763f"; x.beginPath(); x.ellipse(px, py, 3.2 * u, 0.9 * u, (i % 2 ? -0.9 : 0.5), 0, 7); x.fill(); }
    small("STILL LIFE · 07", 6 * u, 7 * u, "rgba(60,45,35,.6)");
  } else if (k === 2) { // a branching tree at dusk, a grey caption band
    fill(lin(0, 0, 0, H, [[0, "#5f7290"], [0.7, "#a9b5c6"], [1, "#c9ced6"]]));
    const br = (x0, y0, a, len, w, d) => { if (d > 9 || len < 1.2 * u) return; const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
      x.strokeStyle = d < 3 ? "#7a2d14" : "#c2522a"; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      if (d > 4) for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(${30 + r() * 30},${40 + r() * 30},${25 + r() * 20},.75)`; x.beginPath(); x.arc(x1 + (r() - 0.5) * 6 * u, y1 + (r() - 0.5) * 6 * u, (1 + r() * 2.2) * u, 0, 7); x.fill(); }
      br(x1, y1, a - 0.35 - r() * 0.3, len * (0.7 + r() * 0.12), w * 0.68, d + 1); br(x1, y1, a + 0.3 + r() * 0.3, len * (0.66 + r() * 0.12), w * 0.66, d + 1); };
    br(W * 0.5, H * 1.02, -Math.PI / 2, H * 0.24, 7 * u, 0);
    x.fillStyle = "rgba(208,212,220,.96)"; x.fillRect(0, H * 0.74, W, H * 0.26);
    type(["NORD", "HOUSE"], 13 * u, 5 * u, H * 0.74 + 13 * u, "#ffffff");
  } else if (k === 3) { // leaf macro: a lit midrib and veins
    fill(lin(0, 0, W, H, [[0, "#0d2a12"], [0.5, "#2f6a24"], [1, "#0c2410"]]));
    const mid = (t) => W * (0.32 + 0.36 * t) + Math.sin(t * 3) * 3 * u;
    for (let i = 0; i < 26; i++) { const t = i / 26, y0 = H * (1 - t), x0 = mid(t), side = i % 2 ? 1 : -1;
      x.strokeStyle = `rgba(170,230,140,${0.22 + r() * 0.2})`; x.lineWidth = 0.8 * u; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + side * 16 * u, y0 - 10 * u, x0 + side * 45 * u, y0 - 26 * u); x.stroke(); }
    for (let i = 0; i < 900; i++) { const px = r() * W, py = r() * H, v = fbm(n3, px / (9 * u), py / (9 * u), 1); if (v > 0.12) { x.fillStyle = `rgba(160,220,120,${(v - 0.12) * 0.5})`; x.fillRect(px, py, 0.7 * u, 0.7 * u); } }
    x.strokeStyle = lin(0, H, 0, 0, [[0, "#f3ffd8"], [1, "#b9e48c"]]); x.lineWidth = 3 * u; x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; x.lineTo(mid(t), H * (1 - t)); } x.stroke();
    x.fillStyle = "rgba(20,26,20,.55)"; x.beginPath(); x.roundRect(W / 2 - 24 * u, H * 0.5 - 4 * u, 48 * u, 8 * u, 4 * u); x.fill();
    small("field notes · on growth", W / 2 - 19 * u, H * 0.5 + 1.1 * u, "rgba(240,248,236,.9)", 2.4 * u);
  } else if (k === 4) { // black type poster with a cyan arc
    fill("#0e0f11");
    x.strokeStyle = "#22d3f0"; x.lineWidth = 13 * u; x.beginPath(); x.arc(W * 0.5, H * 0.55, 26 * u, Math.PI * 0.05, Math.PI * 0.95, true); x.stroke();
    x.fillStyle = "#0e0f11"; x.fillRect(W * 0.5 - 4 * u, H * 0.55 + 16 * u, 8 * u, 20 * u);
    type(["FIELD", "NOTES"], 17 * u, 5 * u, 19 * u, "#f2f2f2");
    small("fieldnotes.studio", 5 * u, H - 5 * u, "rgba(240,240,240,.55)");
  } else if (k === 5) { // perforated speaker grille, a dark sweep
    fill(lin(0, 0, W, H, [[0, "#9ea2a8"], [1, "#575b61"]]));
    for (let j = -10; j < 40; j++) for (let i = -10; i < 40; i++) { const px = i * 5 * u + j * 1.2 * u, py = j * 5 * u; const d = (px - W * 0.2) * 0.6 + (py - H * 0.3); if (d < 0) continue;
      x.fillStyle = "rgba(25,27,30,.85)"; x.beginPath(); x.ellipse(px, py, 1.1 * u * (1 + d / m * 0.6), 1.3 * u * (1 + d / m * 0.6), -0.5, 0, 7); x.fill(); }
    x.fillStyle = lin(W * 0.2, 0, W * 0.55, H * 0.4, [[0, "rgba(8,9,11,0)"], [0.4, "rgba(8,9,11,.95)"], [0.7, "rgba(8,9,11,.95)"], [1, "rgba(8,9,11,0)"]]);
    x.beginPath(); x.moveTo(W * 0.15, 0); x.lineTo(W * 0.55, 0); x.lineTo(W * 1.1, H); x.lineTo(W * 0.75, H); x.closePath(); x.fill();
    x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 0.6 * u; x.beginPath(); x.moveTo(W * 0.53, 0); x.lineTo(W * 1.08, H); x.stroke();
    type(["MEET", "QUIET", "AUDIO"], 7 * u, 6 * u, H * 0.38, "#f4f4f4", 1, 500);
  } else if (k === 6) { // red-orange profile in haze
    fill(rad(W * 0.62, H * 0.42, 0, m * 1.1, [[0, "#ff7a3d"], [0.5, "#e3401c"], [1, "#7c1206"]]));
    x.filter = `blur(${2.2 * u}px)`; x.fillStyle = "#120504";
    x.beginPath(); x.moveTo(W * 0.15, H); x.bezierCurveTo(W * 0.1, H * 0.7, W * 0.2, H * 0.52, W * 0.33, H * 0.48); x.bezierCurveTo(W * 0.3, H * 0.4, W * 0.32, H * 0.28, W * 0.45, H * 0.24);
    x.bezierCurveTo(W * 0.6, H * 0.2, W * 0.66, H * 0.32, W * 0.6, H * 0.42); x.bezierCurveTo(W * 0.66, H * 0.48, W * 0.6, H * 0.5, W * 0.58, H * 0.54); x.bezierCurveTo(W * 0.7, H * 0.62, W * 0.75, H * 0.8, W * 0.8, H); x.fill(); x.filter = "none";
    small("ECLIPSE · SERIES", 6 * u, H - 6 * u, "rgba(255,220,200,.75)");
  } else if (k === 7) { // a glossy blue capsule on navy
    fill(lin(0, 0, 0, H, [[0, "#050a24"], [1, "#0b1a5c"]]));
    x.fillStyle = rad(W * 0.5, H * 0.5, 0, m * 0.7, [[0, "rgba(60,110,255,.45)"], [1, "rgba(60,110,255,0)"]]); x.fillRect(0, 0, W, H);
    x.save(); x.translate(W * 0.5, H * 0.52); x.rotate(-0.2);
    x.fillStyle = lin(-20 * u, 0, 20 * u, 0, [[0, "#0d2bd6"], [0.35, "#4f86ff"], [0.6, "#2a5cff"], [1, "#071a8a"]]); x.beginPath(); x.roundRect(-17 * u, -30 * u, 34 * u, 60 * u, 17 * u); x.fill();
    x.fillStyle = lin(-12 * u, 0, -2 * u, 0, [[0, "rgba(255,255,255,0)"], [0.5, "rgba(220,235,255,.85)"], [1, "rgba(255,255,255,0)"]]); x.beginPath(); x.roundRect(-11 * u, -24 * u, 7 * u, 44 * u, 4 * u); x.fill();
    x.restore(); small("ORBIT ONE", 6 * u, 8 * u, "rgba(200,215,255,.8)"); small("— 01", W - 12 * u, 8 * u, "rgba(200,215,255,.8)");
  } else if (k === 8) { // pale poster with a lime marker stroke
    fill("#d9dbe0");
    x.strokeStyle = "rgba(214,255,64,.95)"; x.lineWidth = 6 * u; x.lineCap = "round"; x.beginPath(); x.moveTo(5 * u, H * 0.42); x.bezierCurveTo(W * 0.4, H * 0.36, W * 0.6, H * 0.5, W - 6 * u, H * 0.42); x.stroke();
    type(["MADE", "TO", "WANDER"], 15 * u, 5 * u, H * 0.3, "#ffffff", 0.88, 700);
    x.strokeStyle = "#111"; x.lineWidth = 0.5 * u; x.strokeRect(5 * u, H - 13 * u, W - 10 * u, 7 * u); small("TRAVEL GOODS  ·  AW26", 7 * u, H - 8.4 * u, "#111");
  } else { // dunes at noon
    fill(lin(0, 0, 0, H, [[0, "#f6c79c"], [1, "#fde8d0"]]));
    x.fillStyle = rad(W * 0.3, H * 0.25, 0, m * 0.3, [[0, "rgba(255,255,245,.95)"], [1, "rgba(255,255,245,0)"]]); x.fillRect(0, 0, W, H);
    ["#e6a06a", "#cd7d48", "#b16135", "#8b4523", "#61290f"].forEach((col, i) => { const base = H * (0.42 + i * 0.13); x.beginPath(); x.moveTo(0, H);
      for (let j = 0; j <= W; j += Math.max(2, W / 160)) { const t = j / W; x.lineTo(j, base - 9 * u * Math.sin(t * (2 + i) + i * 1.3) - 4 * u * fbm(n3, t * 3, i, 1)); }
      x.lineTo(W, H); x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = "rgba(255,232,205,.35)"; x.lineWidth = 0.4 * u; x.stroke(); });
    small("DUNE HOTEL · 2026", 6 * u, 8 * u, "rgba(90,40,15,.7)");
  }
  // film grain
  const img = x.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const g = (r() - 0.5) * 9; d[i] += g; d[i + 1] += g; d[i + 2] += g; }
  x.putImageData(img, 0, 0);
  return c;
}
