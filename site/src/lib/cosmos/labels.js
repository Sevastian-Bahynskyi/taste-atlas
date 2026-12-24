// Where names go. Each label tries a ring of places around its star, close ones first, further ones with a leader line,
// and takes the first that is free. Important labels choose first; a label keeps its place while that place stays free,
// so nothing jitters as the camera drifts. Pure geometry: no DOM.

const GAP = 12, H = 26;
// dx, dy: direction of the label from its star; far > 0: the leader line's length.
const SLOTS = [[1, 0, 0], [-1, 0, 0], [1, -1, 26], [1, 1, 26], [-1, -1, 26], [-1, 1, 26], [1, -1, 58], [1, 1, 58], [-1, -1, 58], [-1, 1, 58], [1, -1, 96], [-1, -1, 96], [1, 1, 96], [-1, 1, 96]];

/** The label's box and its leader for a star at (x, y), text w px wide, in slot k, the thing itself r px in radius. */
function boxAt(x, y, w, k, r) {
  const [dx, dy, far] = SLOTS[k];
  if (!far) return { l: dx > 0 ? x + GAP + r : x - GAP - r - w, t: y - H / 2, line: null };
  x += dx * r * 0.7; y += dy * r * 0.7;
  const ex = x + dx * far * 0.72, ey = y + dy * far * 0.70;
  return { l: dx > 0 ? ex + 6 : ex - 6 - w, t: ey - H / 2, line: [x + dx * 7, y + dy * 7, ex, ey] };
}
const hit = (a, b, m) => a.l < b.r + m && a.r > b.l - m && a.t < b.b + m && a.b > b.t - m;

/**
 * items: [{ id, x, y, w (text width), r (radius of a thing bigger than a star), pri (higher chooses first) }]; frame: { w, h, avoid: [{ l, t, r, b }], max, pad }.
 * last: Map id -> slot from the frame before (updated here). Returns [{ item, l, t, line }].
 */
export function placeLabels(items, frame, last) {
  const pad = frame.pad ?? 14, out = [], taken = [...frame.avoid];
  // A label already on screen counts as a little more important, so two rivals do not swap back and forth.
  const order = [...items].sort((a, b) => b.pri + (last.has(b.id) ? 0.35 : 0) - (a.pri + (last.has(a.id) ? 0.35 : 0)));
  const kept = new Map();
  for (const it of order) {
    if (out.length >= frame.max) break;
    const was = last.get(it.id), tries = was === undefined ? SLOTS.keys() : [was, ...SLOTS.keys()];
    for (const k of tries) {
      const { l, t, line } = boxAt(it.x, it.y, it.w, k, it.r ?? 0), box = { l, t, r: l + it.w, b: t + H };
      if (box.l < pad || box.r > frame.w - pad || box.t < pad || box.b > frame.h - pad || taken.some((b) => hit(box, b, 5))) continue;
      // A leader may not run through another label.
      if (line && out.some((o) => hit({ l: Math.min(line[0], line[2]), r: Math.max(line[0], line[2]), t: Math.min(line[1], line[3]), b: Math.max(line[1], line[3]) }, o.box, 1))) continue;
      taken.push(box); kept.set(it.id, k); out.push({ item: it, l, t, line, box });
      break;
    }
  }
  last.clear(); for (const [id, k] of kept) last.set(id, k);
  return out;
}
