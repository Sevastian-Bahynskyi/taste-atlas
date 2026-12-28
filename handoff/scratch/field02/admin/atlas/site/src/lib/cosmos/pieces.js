// The defaults that fall into the hole: eight pieces of the generic landing page from the top of the site ("Flowly"),
// drawn once onto one sheet. Only 2D canvas calls, so the sheet can be drawn anywhere.
const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
export const SHEET = 2048;
/** Where each piece sits on the sheet (px) and how wide it is in space (hole units: its Schwarzschild radius = 1). */
export const PIECES = [
  { id: "hero", x: 16, y: 16, w: 1120, h: 640, size: 7.4 },
  { id: "cards", x: 16, y: 688, w: 1200, h: 420, size: 7.6 },
  { id: "button", x: 1168, y: 16, w: 560, h: 176, size: 4.2 },
  { id: "glass", x: 1168, y: 224, w: 700, h: 432, size: 5.0 },
  { id: "nav", x: 16, y: 1140, w: 1240, h: 160, size: 7.6 },
  { id: "price", x: 1296, y: 688, w: 480, h: 640, size: 3.4 },
  { id: "quote", x: 16, y: 1332, w: 860, h: 380, size: 6.0 },
  { id: "badge", x: 908, y: 1332, w: 460, h: 140, size: 3.6 },
];

export function drawPieces(x) {
  const box = (l, t, w, h, r, fill, stroke) => { x.beginPath(); x.roundRect(l, t, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 3; x.stroke(); } };
  const text = (s, l, t, size, weight, color, align = "center") => { x.font = `${weight} ${size}px ${SANS}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillText(s, l, t); };
  const grad = (l, t, w, h, ...stops) => { const g = x.createLinearGradient(l, t, l + w, t + h); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
  const spark = (cx, cy, r, color) => { x.fillStyle = color; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill(); };
  const P = Object.fromEntries(PIECES.map((p) => [p.id, p]));

  { const { x: l, y: t, w, h } = P.hero, c = l + w / 2;
    box(l, t, w, h, 48, grad(l, t, w, h, "#8b3dff", "#5b4bff", "#2f7bff"));
    box(c - 130, t + 74, 260, 52, 26, "rgba(255,255,255,.2)"); spark(c - 92, t + 100, 13, "#fff"); text("Now with AI", c + 16, t + 109, 26, 500, "#fff");
    text("Supercharge", c, t + 252, 118, 700, "#fff"); text("your workflow", c, t + 372, 118, 700, "#fff");
    text("The all-in-one platform for modern teams.", c, t + 438, 34, 400, "rgba(255,255,255,.86)");
    box(c - 270, t + 490, 260, 84, 42, "#fff"); text("Get started", c - 140, t + 543, 32, 600, "#5b3dff");
    box(c + 14, t + 490, 250, 84, 42, null, "rgba(255,255,255,.7)"); text("Watch demo", c + 139, t + 543, 32, 600, "#fff"); }

  { const { x: l, y: t, h } = P.cards, W = 384;
    [["Lightning fast", "Blazing performance", "that scales with you.", "#8b5cf6"], ["Built for teams", "Collaborate better", "with powerful tools.", "#3b82f6"], ["Seamless", "Connect all your", "favourite apps.", "#ec4899"]].forEach(([a, b, c, k], i) => {
      const L = l + i * (W + 24); box(L, t, W, h, 36, "#fff");
      box(L + 36, t + 40, 88, 88, 24, k); spark(L + 80, t + 84, 27, "#fff");
      text(a, L + 36, t + 200, 42, 700, "#111827", "left"); text(b, L + 36, t + 262, 30, 400, "#6b7280", "left"); text(c, L + 36, t + 304, 30, 400, "#6b7280", "left");
      text("Learn more", L + 36, t + 370, 28, 600, k, "left"); }); }

  { const { x: l, y: t, w, h } = P.button; box(l, t, w, h, h / 2, grad(l, t, w, 0, "#a855f7", "#6366f1", "#3b82f6")); spark(l + 104, t + h / 2, 30, "#fff"); text("Get started", l + w / 2 + 36, t + h / 2 + 22, 62, 600, "#fff"); }

  { const { x: l, y: t, w, h } = P.glass; box(l + 2, t + 2, w - 4, h - 4, 44, grad(l, t, w, h, "rgba(214,204,255,.62)", "rgba(150,170,255,.34)"), "rgba(255,255,255,.75)");
    text("99.9%", l + 52, t + 190, 150, 700, "#fff", "left"); text("uptime guaranteed", l + 56, t + 252, 38, 500, "rgba(255,255,255,.9)", "left");
    [0.36, 0.5, 0.42, 0.62, 0.56, 0.78, 0.7, 0.95].forEach((v, i) => box(l + 56 + i * 74, t + h - 40 - v * 104, 52, v * 104, 10, "rgba(255,255,255,.72)")); }

  { const { x: l, y: t, w, h } = P.nav; box(l, t, w, h, h / 2, "rgba(255,255,255,.94)");
    x.fillStyle = grad(l + 48, t + 48, 64, 64, "#a855f7", "#3b82f6"); x.beginPath(); x.arc(l + 82, t + h / 2, 33, 0, 7); x.fill();
    text("Flowly", l + 134, t + h / 2 + 15, 44, 700, "#111827", "left");
    ["Product", "Features", "Pricing", "Blog"].forEach((s, i) => text(s, l + 400 + i * 158, t + h / 2 + 12, 33, 500, "#4b5563", "left"));
    box(l + w - 236, t + 32, 204, h - 64, 48, grad(l + w - 236, t, 204, 0, "#8b5cf6", "#6366f1")); text("Sign up", l + w - 134, t + h / 2 + 12, 34, 600, "#fff"); }

  { const { x: l, y: t, w, h } = P.price, c = l + w / 2; box(l + 2, t + 28, w - 4, h - 30, 40, "#fff", "#8b5cf6");
    box(c - 128, t, 256, 58, 29, "#8b5cf6"); text("Most popular", c, t + 39, 29, 600, "#fff");
    text("Pro", c, t + 128, 40, 600, "#6b7280"); text("$29", c, t + 262, 124, 700, "#111827"); text("per user, per month", c, t + 312, 27, 400, "#6b7280");
    ["Unlimited projects", "AI assistant", "Priority support"].forEach((s, i) => { x.fillStyle = "#8b5cf6"; x.beginPath(); x.arc(l + 72, t + 372 + i * 50, 11, 0, 7); x.fill(); text(s, l + 100, t + 382 + i * 50, 29, 400, "#374151", "left"); });
    box(l + 44, t + 528, w - 88, 78, 39, "#8b5cf6"); text("Start free trial", c, t + 578, 31, 600, "#fff"); }

  { const { x: l, y: t, w, h } = P.quote; box(l, t, w, h, 40, "#f5f3ff");
    for (let i = 0; i < 5; i++) spark(l + 76 + i * 56, t + 78, 27, "#f59e0b");
    text("“An absolute game changer", l + 48, t + 170, 46, 600, "#1f2937", "left"); text("for our whole team.”", l + 48, t + 230, 46, 600, "#1f2937", "left");
    x.fillStyle = grad(l + 48, t + 268, 72, 72, "#fbbf24", "#ec4899"); x.beginPath(); x.arc(l + 86, t + 306, 36, 0, 7); x.fill();
    text("Head of Growth", l + 142, t + 317, 31, 500, "#6b7280", "left"); }

  { const { x: l, y: t, w, h } = P.badge; box(l, t, w, h, h / 2, "#ede9fe"); spark(l + 78, t + h / 2, 30, "#7c3aed"); text("AI-powered", l + 126, t + h / 2 + 18, 52, 600, "#5b21b6", "left"); }
}
