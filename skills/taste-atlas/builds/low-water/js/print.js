// Puts the page's own words on the ground.
//
// The words stay ordinary HTML: you can select them, zoom them, have them read
// aloud. While the water runs they are see-through, and this file draws the same
// letters at the same places into pictures the water can bend. Three kinds:
// ink on the sand, letters dug into it (data-dig), white paint (data-paint).

export const TILE = 512;       // css px of page height in one picture

export function readWords(root) {
  const items = [], top = root.getBoundingClientRect().top;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node, el = null, st = null;
  const probe = document.createElement("canvas").getContext("2d");
  const metrics = new Map();
  while ((node = walk.nextNode())) {
    const text = node.nodeValue;
    if (!text.trim()) continue;
    const parent = node.parentElement;
    if (parent.closest("[data-ui], button, select, textarea, script, style, noscript, .vh")) continue;
    if (parent !== el) {
      el = parent;
      if (!el.offsetParent && getComputedStyle(el).position !== "fixed") { st = null; continue; }
      const c = getComputedStyle(el);
      if (c.visibility === "hidden") { st = null; continue; }
      const font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      if (!metrics.has(font)) { probe.font = font; const m = probe.measureText("Hx"); metrics.set(font, [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent]); }
      const [up, down] = metrics.get(font);
      st = {
        font, up, down, size: parseFloat(c.fontSize),
        ink: parseFloat(c.getPropertyValue("--ink-strength")) || 1,
        kind: el.closest("[data-dig]") ? "dig" : el.closest("[data-paint]") ? "paint" : "ink",
        colour: c.getPropertyValue("--paint").trim() || "#fff",
        line: !!el.closest("a") && c.getPropertyValue("--bare") !== "1",
        upper: c.textTransform === "uppercase",
      };
    }
    if (!st) continue;
    for (const m of text.matchAll(/\S+/g)) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      for (const r of range.getClientRects()) {
        if (!r.width) continue;
        const y = r.top - top;
        items.push({ ...st, text: st.upper ? m[0].toUpperCase() : m[0], x: r.left, base: y + (r.height * st.up) / (st.up + st.down), w: r.width, y0: y - st.size * 0.3, y1: y + r.height + st.size * 0.3 });
        break;               // a word is never broken here
      }
    }
  }
  return items;
}

/** Draws one strip of the page: `mask` holds ink (red), dug letters (green), height of things (blue); `paint` holds colour. */
export class Printer {
  constructor(width, dpr) {
    this.w = width; this.dpr = dpr; this.words = []; this.things = [];
    const make = () => { const c = document.createElement("canvas"); c.width = Math.round(width * dpr); c.height = Math.round(TILE * dpr); return c; };
    this.mask = make(); this.paint = make(); this.tmp = make();
    [this.m, this.p, this.t] = [this.mask, this.paint, this.tmp].map((c) => c.getContext("2d", { willReadFrequently: false }));
  }
  strip(index) {
    const { m, p, t, dpr } = this, y0 = index * TILE, y1 = y0 + TILE;
    const reset = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.shadowColor = "transparent"; };
    const page = (c) => c.setTransform(dpr, 0, 0, dpr, 0, -y0 * dpr);
    reset(m); m.fillStyle = "#000"; m.fillRect(0, 0, this.mask.width, this.mask.height);
    reset(p); p.clearRect(0, 0, this.paint.width, this.paint.height);

    for (const thing of this.things) {
      if (thing.y1 < y0 || thing.y0 > y1) continue;
      if (!thing.tall) { page(p); p.save(); thing.draw(p); p.restore(); continue; }
      reset(t); t.clearRect(0, 0, this.tmp.width, this.tmp.height); page(t); t.save(); thing.draw(t); t.restore();
      reset(p); p.drawImage(this.tmp, 0, 0);
      reset(t); t.globalCompositeOperation = "source-in"; t.fillStyle = `rgb(0,0,${Math.round(thing.tall * 255)})`; t.fillRect(0, 0, this.tmp.width, this.tmp.height);
      reset(m); m.globalCompositeOperation = "lighten"; m.drawImage(this.tmp, 0, 0);
    }
    for (const w of this.words) {
      if (w.y1 < y0 || w.y0 > y1) continue;
      if (w.kind === "paint") { reset(p); page(p); p.font = w.font; p.fillStyle = w.colour; p.globalAlpha = w.ink; p.fillText(w.text, w.x, w.base); continue; }
      reset(m); page(m); m.globalCompositeOperation = "lighter"; m.font = w.font;
      if (w.kind === "dig") {
        // a soft-edged letter: its own shadow, thrown in from far outside the picture
        m.shadowColor = "rgb(0,255,0)"; m.shadowBlur = Math.max(2, w.size * 0.045) * dpr; m.shadowOffsetX = 9000 * dpr; m.shadowOffsetY = 0;
        m.fillStyle = "#000"; m.fillText(w.text, w.x - 9000, w.base);
      } else {
        m.fillStyle = `rgba(255,0,0,${w.ink})`; m.fillText(w.text, w.x, w.base);
        if (w.line) m.fillRect(w.x, w.base + w.size * 0.14, w.w + w.size * 0.02, Math.max(1, w.size * 0.06));
      }
    }
  }
  free() { for (const c of [this.mask, this.paint, this.tmp]) c.width = c.height = 1; }
}
