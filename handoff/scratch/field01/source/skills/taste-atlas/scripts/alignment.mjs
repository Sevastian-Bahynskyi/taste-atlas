// Runs at rest in the page. Report one example of each near miss, without page text.
export function inspectAlignment() {
  const hints = new Map();
  const px = n => +n.toFixed(2) + "px";
  function report(kind, item, delta, detail) {
    if (hints.has(kind) || Math.abs(delta) < 1 || Math.abs(delta) > 6) return;
    const { el, rect } = item;
    hints.set(kind, `${kind} ${el.localName} at ${Math.round(rect.left + scrollX)},${Math.round(rect.top + scrollY)}: ${detail}`);
  }
  // All but one measurement must agree, allowing for fractional layout.
  function compare(kind, items, values) {
    if (values.length < 3) return;
    const usual = [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
    const odd = values.findIndex(v => Math.abs(v - usual) >= .25);
    if (odd < 0 || values.some((v, i) => i !== odd && Math.abs(v - usual) >= .25)) return;
    const delta = values[odd] - usual;
    const detail = kind === "baseline" ? (delta > 0 ? "lower" : "higher") : `off (${px(values[odd])} vs ${px(usual)})`;
    report(kind, items[odd], delta, `${px(Math.abs(delta))} ${detail}`);
  }
  function steady(el) {
    const s = getComputedStyle(el);
    return !el.matches('[hidden], [inert], [aria-hidden=true]') && s.visibility === "visible" && +s.opacity >= .5 &&
      s.transform === "none" && s.translate === "none" && s.rotate === "none" && s.scale === "none" &&
      s.clipPath === "none" && !el.getAnimations().length;
  }
  function centred(parent, css, item) {
    const grid = css.display.includes("grid"), column = css.flexDirection.startsWith("column");
    // A centred grid item belongs to its track, which may occupy only part of the parent.
    if (grid && (Math.round(parseFloat(css.gridTemplateColumns) + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) !== parent.clientWidth ||
        Math.round(parseFloat(css.gridTemplateRows) + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom)) !== parent.clientHeight)) return;
    const self = item.style.alignSelf === "auto" ? css.alignItems : item.style.alignSelf;
    const x = grid ? (item.style.justifySelf === "auto" ? css.justifyItems : item.style.justifySelf) : column ? self : css.justifyContent;
    const y = grid || !column ? self : css.justifyContent;
    const p = parent.getBoundingClientRect(), r = item.rect;
    if (r.width > p.width || r.height > p.height) return;
    const dx = (r.left + r.right - p.left - p.right) / 2, dy = (r.top + r.bottom - p.top - p.bottom) / 2;
    if (x === "center" && css.paddingLeft === css.paddingRight && css.borderLeftWidth === css.borderRightWidth)
      report("off centre", item, dx, px(Math.abs(dx)) + (dx > 0 ? " right" : " left"));
    if (y === "center" && css.paddingTop === css.paddingBottom && css.borderTopWidth === css.borderBottomWidth)
      report("off centre", item, dy, px(Math.abs(dy)) + (dy > 0 ? " down" : " up"));
  }
  for (const parent of document.querySelectorAll("body, body *")) {
    if (!(parent instanceof HTMLElement) || !parent.childElementCount || parent.childElementCount === 2) continue;
    const css = getComputedStyle(parent);
    const single = parent.childElementCount === 1;
    if (single && !/flex|grid/.test(css.display)) continue;
    if ([...parent.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue;
    if (!parent.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    let ancestor = parent;
    while (ancestor && steady(ancestor)) ancestor = ancestor.parentElement;
    if (ancestor) continue;
    const items = [...parent.children].map(el => ({ el, rect: el.getBoundingClientRect(), style: getComputedStyle(el) }));
    if (!items.every(({ el, rect, style }) => el.localName === items[0].el.localName && steady(el) &&
        ["static", "relative"].includes(style.position) && rect.width && rect.height && rect.right > 0 && rect.left < innerWidth)) continue;
    if (single) {
      if (["::before", "::after"].every(p => getComputedStyle(parent, p).content === "none")) centred(parent, css, items[0]);
      continue;
    }

    const rects = items.map(i => i.rect);
    const row = rects.every((r, i) => !i || (r.left >= rects[i - 1].right && r.top < rects[0].bottom && r.bottom > rects[0].top));
    const col = rects.every((r, i) => !i || (r.top >= rects[i - 1].bottom && r.left < rects[0].right && r.right > rects[0].left));
    if (!row && !col) continue;
    const gaps = rects.slice(1).map((r, i) => row ? r.left - rects[i].right : r.top - rects[i].bottom);
    compare("gap before", items.slice(1), gaps);
    if (col && !/center|end|right/.test(css.alignItems + " " + css.justifyItems) &&
        !rects.every(r => Math.abs(r.left + r.right - rects[0].left - rects[0].right) < .5)) {
      compare("left edge", items, rects.map(r => r.left + scrollX));
    }
    for (const dim of ["width", "height"]) {
      // Ignore intrinsic sizes, e.g. buttons whose labels differ.
      if (items.every(i => i.el.computedStyleMap().get(dim) instanceof CSSUnitValue)) compare(dim, items, rects.map(r => r[dim]));
    }
    // With one line in the same font, text rectangles share a baseline offset.
    if (row && items[0].style.font && items.every(i => i.style.font === items[0].style.font && !i.el.childElementCount && i.el.textContent.trim())) {
      const lines = items.map(({ el }) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects();
      });
      if (lines.every(l => l.length === 1 && l[0].height === lines[0][0].height)) {
        compare("baseline", items, lines.map(l => l[0].bottom + scrollY));
      }
    }
  }
  return [...hints.values()];
}
