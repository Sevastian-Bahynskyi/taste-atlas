// The pictures on the gallery cards: twelve of the atlas's named styles as posters, painted on a 2D canvas at any card
// shape (portrait, square for the round plates, landscape for the wide ones). Each poster wears its style's own
// palette from skins.json and a motif drawn in code; the name is set in the site's Anybody, stretched per style.
// Painting is cheap (shapes and type, a tiled grain on top), so a layout with a new card shape paints in a frame or two.
import SKINS from "../../data/skins.json";

export const POSTER_STYLES = [
  ["Swiss Style", "swiss", "normal", 800], ["Bauhaus", "bauhaus", "semi-expanded", 700], ["Memphis", "memphis", "expanded", 900],
  ["Risograph", "riso", "condensed", 900], ["Vaporwave", "vapor", "expanded", 800], ["Art Deco", "deco", "condensed", 500],
  ["Psychedelic", "psych", "semi-condensed", 900], ["Pixel Art", "pixel", "expanded", 900], ["Brutalism", "brutal", "normal", 900],
  ["Japandi / Quiet Minimal", "enso", "semi-condensed", 300], ["Acid Graphics", "acid", "ultra-expanded", 900], ["Glitch Art", "glitch", "extra-expanded", 900],
];

const SPRITE = ["..X.....X..", "...X...X...", "..XXXXXXX..", ".XX.XXX.XX.", "XXXXXXXXXXX", "X.XXXXXXX.X", "X.X.....X.X", "...XX.XX..."];
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  const c = document.createElement("canvas"); c.width = c.height = 192;
  const x = c.getContext("2d"), d = x.createImageData(192, 192), r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  return (grainTile = c);
}

/**
 * list: [{ name, family, idx, total, words }] in POSTER_STYLES order (from the atlas). Returns picture(k, W, H) → canvas.
 */
export function posterPainter(list) {
  return function picture(k, W, H) {
    const st = POSTER_STYLES[k % POSTER_STYLES.length], meta = list[k % list.length];
    const T = (SKINS[st[0]] || SKINS["Swiss Style"]).tokens;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    const m = Math.min(W, H), u = m / 100, asp = W / H;
    const bg = T["--k"], fg = T["--b"], pop = T["--pop"], bg2 = T["--k2"];
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    // where the figure and the type go, per card shape
    const shape = asp > 1.05 ? "wide" : asp > 0.95 ? "round" : "tall";
    const fig = shape === "tall" ? { x: 0, y: H * 0.1, w: W, h: H * 0.5 } : shape === "wide" ? { x: W * 0.44, y: 0, w: W * 0.56, h: H } : { x: W * 0.1, y: H * 0.08, w: W * 0.8, h: H * 0.56 };
    x.save(); x.beginPath(); x.rect(fig.x, fig.y, fig.w, fig.h); x.clip();
    motif(x, st[1], fig, { bg, fg, pop, bg2, u, seed: k + 3 });
    x.restore();

    // type
    const tf = T["--display-transform"], up = (s) => (tf === "uppercase" ? s.toUpperCase() : tf === "lowercase" ? s.toLowerCase() : s);
    const label = up(st[0].split(" / ")[0]);
    const words = label.split(" ");
    const lines = words.length > 1 && label.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [label];
    const setFont = (px) => { x.font = `${st[3]} ${px}px Anybody`; if ("fontStretch" in x) x.fontStretch = st[2]; };
    setFont(100);
    const widest = Math.max(...lines.map((l) => x.measureText(l).width));
    const box = shape === "tall" ? { x: W * 0.07, w: W * 0.86, base: H * 0.835, max: 10.5 * u } : shape === "wide" ? { x: W * 0.05, w: W * 0.38, base: H * 0.8, max: 13 * u } : { x: W * 0.16, w: W * 0.68, base: H * 0.78, max: 11 * u };
    const px = Math.min(box.max * (lines.length > 1 ? 0.8 : 1) * 1.6, (box.w / widest) * 100);
    setFont(px);
    x.fillStyle = fg; x.textBaseline = "alphabetic";
    x.textAlign = shape === "round" ? "center" : "left";
    const tx = shape === "round" ? W / 2 : box.x;
    lines.forEach((l, i) => x.fillText(l, tx, box.base - (lines.length - 1 - i) * px * 0.9));
    if ("fontStretch" in x) x.fontStretch = "normal";

    // meta (mono): number and family on top, prompt words at the foot
    const small = Math.max(9, 2.7 * u);
    x.font = `500 ${small}px "Geist Mono", ui-monospace, monospace`;
    x.fillStyle = fg; x.globalAlpha = 0.78;
    const num = `${String(meta.idx + 1).padStart(2, "0")}/${meta.total}`;
    if (shape === "round") { x.textAlign = "center"; x.fillText(num, W / 2, H * 0.86); }
    else {
      x.textAlign = "left"; x.fillText(num, W * 0.06, H * 0.06 + small);
      if (shape === "tall") { x.textAlign = "right"; x.fillText(meta.family.toUpperCase(), W * 0.94, H * 0.06 + small); }
      else x.fillText(meta.family.toUpperCase(), W * 0.05, H * 0.06 + small * 2.4);
      // the style's prompt words, as many as fit on one line
      x.textAlign = "left"; x.globalAlpha = 0.62;
      const avail = shape === "tall" ? W * 0.88 : W * 0.38;
      let say = "";
      for (const w of String(meta.words).split(", ")) { const next = say ? say + ", " + w : w; if (x.measureText(next).width > avail) break; say = next; }
      x.fillText(say, shape === "tall" ? W * 0.06 : W * 0.05, H * 0.92);
      // three swatches
      if (shape === "tall") { const s = 2.6 * u; [bg2, fg, pop].forEach((col, i) => { x.globalAlpha = 1; x.fillStyle = col; x.fillRect(W * 0.94 - (3 - i) * s * 1.35, H * 0.86 - s, s, s); }); }
    }
    x.globalAlpha = 1;
    // film grain over everything, light: overlay keeps blacks and whites clean
    x.globalCompositeOperation = "overlay"; x.globalAlpha = 0.16;
    x.fillStyle = x.createPattern(grain(), "repeat"); x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    return c;
  };
}

function motif(x, kind, b, { bg, fg, pop, bg2, u, seed }) {
  const r = rng(seed), cx = b.x + b.w / 2, cy = b.y + b.h / 2, s = Math.min(b.w, b.h);
  const circle = (X, Y, R, col) => { x.fillStyle = col; x.beginPath(); x.arc(X, Y, R, 0, Math.PI * 2); x.fill(); };
  switch (kind) {
    case "swiss": {
      x.strokeStyle = fg; x.globalAlpha = 0.12; x.lineWidth = Math.max(1, u * 0.2);
      for (let i = 1; i < 6; i++) { const X = b.x + (b.w * i) / 6; x.beginPath(); x.moveTo(X, b.y); x.lineTo(X, b.y + b.h); x.stroke(); }
      x.globalAlpha = 1;
      circle(b.x + b.w * 0.66, b.y + b.h * 0.44, s * 0.34, pop);
      x.fillStyle = fg; x.fillRect(b.x + b.w * 0.16, b.y + b.h * 0.08, b.w * 0.07, b.h * 0.84);
      x.fillRect(b.x + b.w * 0.16, b.y + b.h * 0.84, b.w * 0.5, b.h * 0.035);
      break;
    }
    case "bauhaus": {
      circle(b.x + b.w * 0.36, b.y + b.h * 0.42, s * 0.26, pop);
      x.fillStyle = "#1F4E9C"; x.fillRect(b.x + b.w * 0.5, b.y + b.h * 0.3, s * 0.36, s * 0.36);
      x.fillStyle = "#F2B51A"; x.beginPath(); x.moveTo(b.x + b.w * 0.2, b.y + b.h * 0.95); x.lineTo(b.x + b.w * 0.45, b.y + b.h * 0.55); x.lineTo(b.x + b.w * 0.7, b.y + b.h * 0.95); x.fill();
      x.fillStyle = fg; x.fillRect(b.x + b.w * 0.08, b.y + b.h * 0.14, b.w * 0.84, s * 0.025);
      break;
    }
    case "memphis": {
      x.fillStyle = fg; for (let i = 0; i < 70; i++) { const X = b.x + r() * b.w, Y = b.y + r() * b.h; x.fillRect(X, Y, u * 0.9, u * 0.9); }
      x.fillStyle = pop; x.fillRect(b.x + b.w * 0.5, b.y + b.h * 0.12, b.w * 0.36, b.h * 0.3);
      x.fillStyle = "#1FB5A8"; x.beginPath(); x.moveTo(b.x + b.w * 0.12, b.y + b.h * 0.86); x.lineTo(b.x + b.w * 0.34, b.y + b.h * 0.36); x.lineTo(b.x + b.w * 0.52, b.y + b.h * 0.86); x.fill();
      x.strokeStyle = fg; x.lineWidth = u * 1.6; x.lineCap = "round"; x.beginPath();
      for (let i = 0; i <= 40; i++) { const t = i / 40, X = b.x + b.w * (0.5 + 0.42 * t), Y = b.y + b.h * (0.62 + 0.06 * Math.sin(t * 18)); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
      x.stroke();
      circle(b.x + b.w * 0.22, b.y + b.h * 0.2, s * 0.07, fg);
      x.strokeStyle = pop; x.lineWidth = u * 1.2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(b.x + b.w * (0.62 + i * 0.05), b.y + b.h * 0.78); x.lineTo(b.x + b.w * (0.66 + i * 0.05), b.y + b.h * 0.92); x.stroke(); }
      break;
    }
    case "riso": {
      x.globalCompositeOperation = "multiply";
      const dots = (X, Y, R, col, off) => { x.fillStyle = col; const step = u * 1.6; for (let yy = Y - R; yy < Y + R; yy += step) for (let xx = X - R; xx < X + R; xx += step) { const d = Math.hypot(xx - X, yy - Y); if (d > R) continue; const k = 0.35 + 0.6 * (1 - d / R); x.beginPath(); x.arc(xx + off, yy, step * 0.5 * k, 0, 7); x.fill(); } };
      circle(b.x + b.w * 0.42, b.y + b.h * 0.46, s * 0.3, pop);
      circle(b.x + b.w * 0.6, b.y + b.h * 0.56, s * 0.3, fg);
      dots(b.x + b.w * 0.42, b.y + b.h * 0.46, s * 0.42, pop, u * 0.4);
      x.globalCompositeOperation = "source-over";
      break;
    }
    case "vapor": {
      const sunY = b.y + b.h * 0.52, R = s * 0.36;
      const g = x.createLinearGradient(0, sunY - R, 0, sunY + R); g.addColorStop(0, "#FFD86B"); g.addColorStop(0.55, pop); g.addColorStop(1, "#7A2BD6");
      x.save(); x.beginPath(); x.arc(b.x + b.w / 2, sunY, R, 0, 7); x.clip(); x.fillStyle = g; x.fillRect(b.x, sunY - R, b.w, R * 2);
      x.fillStyle = bg; for (let i = 0; i < 6; i++) { const yy = sunY + R * (0.1 + i * 0.16); x.fillRect(b.x, yy, b.w, R * 0.03 * (i + 1)); }
      x.restore();
      const hz = b.y + b.h * 0.7; x.fillStyle = bg; x.fillRect(b.x, hz, b.w, b.h);
      x.strokeStyle = "#33E1FF"; x.lineWidth = Math.max(1, u * 0.35); x.globalAlpha = 0.9;
      for (let i = 0; i < 7; i++) { const yy = hz + (b.h - (hz - b.y)) * Math.pow(i / 6, 1.8); x.beginPath(); x.moveTo(b.x, yy); x.lineTo(b.x + b.w, yy); x.stroke(); }
      for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(b.x + b.w / 2 + i * b.w * 0.04, hz); x.lineTo(b.x + b.w / 2 + i * b.w * 0.24, b.y + b.h); x.stroke(); }
      x.globalAlpha = 1;
      break;
    }
    case "deco": {
      const ox = cx, oy = b.y + b.h * 0.98; x.strokeStyle = pop; x.lineWidth = Math.max(1, u * 0.45);
      for (let i = 0; i <= 22; i++) { const a = Math.PI + (Math.PI * i) / 22; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a) * s * 0.95, oy + Math.sin(a) * s * 0.95); x.stroke(); }
      x.fillStyle = bg; x.beginPath(); x.arc(ox, oy, s * 0.42, 0, 7); x.fill();
      for (let i = 0; i < 5; i++) { x.lineWidth = Math.max(1, u * (i === 0 ? 0.9 : 0.35)); x.beginPath(); x.arc(ox, oy, s * (0.2 + i * 0.055), Math.PI, 0); x.stroke(); }
      x.strokeStyle = pop; x.lineWidth = Math.max(1, u * 0.3); x.strokeRect(b.x + 4 * u, b.y + 4 * u, b.w - 8 * u, b.h - 4 * u);
      break;
    }
    case "psych": {
      const cols = [pop, fg, "#FF3D7F", fg];
      for (let i = 14; i >= 0; i--) {
        x.fillStyle = cols[i % 4]; x.beginPath();
        for (let a = 0; a <= 120; a++) { const t = (a / 120) * Math.PI * 2, R = s * (0.06 + i * 0.05) * (1 + 0.08 * Math.sin(t * 6 + i * 0.7)); const X = cx + Math.cos(t) * R, Y = cy + Math.sin(t) * R * 1.05; a ? x.lineTo(X, Y) : x.moveTo(X, Y); }
        x.fill();
      }
      break;
    }
    case "pixel": {
      const px = Math.floor(s / 15); const w = SPRITE[0].length * px, h = SPRITE.length * px;
      x.fillStyle = fg; for (let i = 0; i < 26; i++) x.fillRect(b.x + Math.floor(r() * b.w / px) * px, b.y + Math.floor(r() * b.h / px) * px, px * 0.4, px * 0.4);
      x.fillStyle = pop; SPRITE.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === "X") x.fillRect(Math.round(cx - w / 2) + xx * px, Math.round(cy - h / 2) + yy * px, px, px); }));
      x.fillStyle = "#FF004D"; x.fillRect(Math.round(cx - px / 2), Math.round(cy + h / 2 + px * 1.6), px, px * 2);
      break;
    }
    case "brutal": {
      x.fillStyle = fg; x.fillRect(b.x, b.y + b.h * 0.08, b.w, b.h * 0.44);
      x.fillStyle = bg; x.font = `700 ${s * 0.13}px "Geist Mono", monospace`; x.textAlign = "left";
      x.fillText("<h1>", b.x + b.w * 0.06, b.y + b.h * 0.34);
      x.font = `400 ${Math.max(9, s * 0.05)}px "Geist Mono", monospace`; x.fillStyle = pop;
      x.fillText("click here", b.x + b.w * 0.06, b.y + b.h * 0.66); x.fillRect(b.x + b.w * 0.06, b.y + b.h * 0.675, s * 0.3, Math.max(1, u * 0.3));
      x.fillStyle = fg; x.fillText("index.html", b.x + b.w * 0.06, b.y + b.h * 0.78);
      break;
    }
    case "enso": {
      x.strokeStyle = fg; x.lineCap = "round";
      const R = s * 0.3;
      for (let i = 0; i < 90; i++) { const t = i / 90, a0 = -1.2 + t * 5.6, a1 = a0 + 0.08; x.lineWidth = u * (0.8 + 5 * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (0.7 + 0.3 * r())); x.globalAlpha = 0.85 - t * 0.25; x.beginPath(); x.arc(cx, cy, R + Math.sin(t * 9) * u * 0.6, a0, a1); x.stroke(); }
      x.globalAlpha = 1; x.fillStyle = pop; x.fillRect(b.x + b.w * 0.78, b.y + b.h * 0.8, s * 0.06, s * 0.06);
      break;
    }
    case "acid": {
      x.strokeStyle = pop; x.lineWidth = Math.max(1, u * 0.35);
      for (let i = 1; i < 12; i++) { x.beginPath(); x.ellipse(cx, cy, s * 0.04 * i, s * 0.04 * i * 0.62, -0.3, 0, 7); x.stroke(); }
      x.fillStyle = fg; x.beginPath();
      for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2, R = i % 2 ? s * 0.07 : s * 0.3; const X = cx + Math.cos(a) * R, Y = cy + Math.sin(a) * R; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
      x.fill();
      const g = x.createLinearGradient(cx, cy - s * 0.3, cx, cy + s * 0.3); g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#8c8c8c"); g.addColorStop(0.52, "#2a2a2a"); g.addColorStop(1, "#e8e8e8");
      x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(cx - s * 0.3, cy - s * 0.3, s * 0.6, s * 0.6); x.globalCompositeOperation = "source-over";
      break;
    }
    case "glitch": {
      for (let i = 0; i < 16; i++) { const Y = b.y + r() * b.h, h = u * (0.6 + r() * 6), X = b.x + r() * b.w * 0.4; x.fillStyle = [pop, "#FF2A6D", fg][i % 3]; x.globalAlpha = 0.85; x.fillRect(X, Y, b.w * (0.2 + r() * 0.6), h); }
      x.globalAlpha = 1;
      x.font = `900 ${s * 0.36}px Anybody`; x.textAlign = "center"; x.textBaseline = "middle";
      x.globalCompositeOperation = "lighter";
      x.fillStyle = "#00FFFF"; x.fillText("404", cx - u * 1.6, cy); x.fillStyle = "#FF2A6D"; x.fillText("404", cx + u * 1.6, cy);
      x.globalCompositeOperation = "source-over"; x.textBaseline = "alphabetic";
      x.fillStyle = bg; x.globalAlpha = 0.35; for (let yy = b.y; yy < b.y + b.h; yy += u * 1.2) x.fillRect(b.x, yy, b.w, u * 0.5);
      x.globalAlpha = 1;
      break;
    }
  }
}
