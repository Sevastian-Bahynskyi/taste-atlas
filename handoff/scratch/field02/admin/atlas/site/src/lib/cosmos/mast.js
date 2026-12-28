// The masthead lettering of the three title pictures (THE UNIVERSE, THE AVERAGE, and TASTE ATLAS behind the ice): heavy
// letters stretched to fill the measure. One line on a wide screen; two on a tall one, with room between for the object.
export const TALL = 0.9;                                  // narrower than this (w / h) counts as tall

/** Draw text on context x, W by H px. gap: share of the height left free between two lines (tall layout). */
export function drawMast(x, W, H, text, tall, gap = 0.04) {
  const lines = tall ? [text.slice(0, text.indexOf(" ")), text.slice(text.indexOf(" ") + 1)] : [text], h = tall ? (H * (1 - gap)) / 2 : H;
  x.font = '870 320px "Anybody", sans-serif'; x.fillStyle = "#fff";
  lines.forEach((t, i) => {
    const m = x.measureText(t);
    x.save(); x.translate(4, i ? H - 12 : h - 12);
    x.scale((W - 8) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), (h - 24) / m.actualBoundingBoxAscent);
    x.fillText(t, m.actualBoundingBoxLeft, 0); x.restore();
  });
}
