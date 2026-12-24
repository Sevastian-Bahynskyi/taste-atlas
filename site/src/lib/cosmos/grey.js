// The average page: what is left of everything once it has fallen in. This very site, with every default applied and the
// colour averaged out. One canvas drawing, shown flat first and then found frozen on the face of the ice.
export const GREY = "#8b8b8d";
const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';

/** Draw it w x h css px at the canvas's scale k. */
export function drawGrey(cv, w, h, k) {
  cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  const x = cv.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0);
  x.fillStyle = GREY; x.fillRect(0, 0, w, h);
  const phone = w < 768, c = w / 2, ink = "#4b4b4e", soft = "#69696c", face = "#98989a", line = "#7c7c7f";
  const box = (l, t, bw, bh, r, fill, stroke) => { x.beginPath(); x.roundRect(l, t, bw, bh, r); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1; x.stroke(); } };
  const text = (s, l, t, size, weight, color, align = "center") => { x.font = `${weight} ${size}px ${SANS}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillText(s, l, t); };
  // Bar: a round logo, four links, one button.
  const pad = phone ? 20 : Math.max(24, (w - 1120) / 2), top = phone ? 92 : 96;
  x.fillStyle = soft; x.beginPath(); x.arc(pad + 12, top, 12, 0, 7); x.fill();
  text("Taste Atlas", pad + 34, top + 6, 17, 600, ink, "left");
  if (!phone) ["Product", "Features", "Pricing", "Blog"].forEach((s, i) => text(s, c - 138 + i * 92, top + 5, 15, 400, soft));
  box(w - pad - 104, top - 19, 104, 38, 10, soft); text("Sign up", w - pad - 52, top + 5, 14, 500, face);
  // Middle: a badge, a promise, two buttons.
  const H = phone ? 40 : Math.min(64, w * 0.047), y = h * (phone ? 0.33 : 0.36);
  box(c - 74, y - H - 58, 148, 30, 15, face, line); text("New: now with AI", c, y - H - 38, 13, 500, soft);
  text("The average.", c, y, H, 600, ink);
  text(phone ? "The all-in-one platform" : "The all-in-one platform that helps modern teams do more, faster.", c, y + 40, phone ? 16 : 18, 400, soft);
  if (phone) text("for modern teams.", c, y + 64, 16, 400, soft);
  const b = y + (phone ? 96 : 76);
  box(c - 142, b, 136, 46, 10, ink); text("Get started", c - 74, b + 28, 15, 500, face);
  box(c + 6, b, 136, 46, 10, null, soft); text("Learn more", c + 74, b + 28, 15, 500, ink);
  // Below: three cards, all the same.
  const n = phone ? 1 : 3, cw = phone ? w - 40 : Math.min(340, (w - 2 * pad - 48) / 3), ct = b + (phone ? 88 : 108), cl = c - (n * cw + (n - 1) * 24) / 2;
  ["Fast", "Simple", "Powerful"].slice(0, n).forEach((s, i) => {
    const l = cl + i * (cw + 24); box(l, ct, cw, 176, 16, face, line); box(l + 24, ct + 24, 40, 40, 10, line);
    text(s, l + 24, ct + 98, 18, 600, ink, "left"); text("Built to scale with your team", l + 24, ct + 126, 14, 400, soft, "left"); text("and everything you do.", l + 24, ct + 147, 14, 400, soft, "left");
  });
}
