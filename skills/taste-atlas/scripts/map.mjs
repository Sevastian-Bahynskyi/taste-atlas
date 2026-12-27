// Runs in the page (verify.mjs map). Reads a page the way a designer would on the first visit: which bands it is made of,
// what each one holds and how it is laid out, then the spacing, type, corners and colours really used.
export function mapPage() {
  const vh = innerHeight, vw = innerWidth;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const shown = (el) => el.checkVisibility({ checkVisibilityCSS: true }) && !el.closest("[hidden], [inert], dialog:not([open])");
  const kids = (el) => [...el.children].filter((e) => !/^(script|style|template|link|noscript)$/i.test(e.localName) && shown(e) && box(e).h > 0);
  const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join("").trim();
  const px = (v) => Math.round(parseFloat(v) || 0);
  const count = (list) => { const m = new Map(); for (const v of list) m.set(v, (m.get(v) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };

  // Bands: go down through wrappers until a level holds several full-width blocks.
  const fixed = (el) => ["fixed", "sticky"].includes(getComputedStyle(el).position) && box(el).h < vh * 0.5;
  const bands = [];
  (function down(el, depth) {
    const inside = kids(el).filter((e) => !["fixed", "absolute"].includes(getComputedStyle(e).position) || box(e).h < vh * 0.5);
    const wide = inside.filter((e) => box(e).w > vw * 0.6 && box(e).h > 40);
    const sections = el.querySelector(":scope section, :scope header, :scope footer, :scope main");
    if (depth < 7 && wide.length && (el === document.body || el.localName === "main" || (sections && !el.matches("section, header, footer, nav, article")) || (wide.length === 1 && inside.length === 1 && box(el).h > vh * 1.5))) return wide.forEach((e) => down(e, depth + 1));
    bands.push(el);
  })(document.body, 0);

  // The largest group of look-alike siblings: cards, rows, slides.
  const groupIn = (el) => {
    let best = null;
    for (const p of [el, ...el.querySelectorAll("*")]) {
      const c = kids(p); if (c.length < 3) continue;
      const same = c.filter((e) => e.localName === c[0].localName && e.className === c[0].className);
      if (same.length < 3 || same.length < c.length * 0.6 || same[0].matches("a, span, br, option, b, i, em, path, circle") && box(same[0]).h < 60) continue;
      const b = same.map(box), area = b.reduce((a, r) => a + r.w * r.h, 0);
      if (best && area <= best.area) continue;
      const row = b.filter((r) => Math.abs(r.y - b[0].y) < 8).length;
      const s = same[0], cs = getComputedStyle(s);
      best = { area, n: same.length, cols: row, scrolls: p.scrollWidth > p.clientWidth + 40 && /auto|scroll/.test(getComputedStyle(p).overflowX), equal: Math.max(...b.map((r) => r.w)) - Math.min(...b.map((r) => r.w)) < 3,
        boxed: cs.borderTopWidth !== "0px" || cs.boxShadow !== "none" || !/rgba\(.*, 0\)/.test(cs.backgroundColor),
        holds: [s.querySelector("img, picture, video, canvas") && "picture", s.querySelector("svg") && "icon", s.querySelector("h2, h3, h4, strong, b") && "title", s.querySelector("p") && "text", /[€$£¥₴]\s?\d|\d\s?[€$£₴]/.test(s.textContent) && "price", s.querySelector("a, button") && "link"].filter(Boolean),
        gap: row > 1 ? Math.round(b[1].x - b[0].x - b[0].w) : b.length > 1 ? Math.round(b[1].y - b[0].y - b[0].h) : 0, pad: [px(cs.paddingTop), px(cs.paddingLeft)], radius: px(cs.borderTopLeftRadius) };
    }
    return best;
  };
  const ground = (el) => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== "none") return s.backgroundImage.startsWith("url") ? "picture" : "gradient"; if (!/rgba\(.*, 0\)|transparent/.test(s.backgroundColor)) return s.backgroundColor; } return "white"; };

  const rows = bands.map((el, i) => {
    const b = box(el), s = getComputedStyle(el), head = el.matches("h1, h2, h3") ? el : el.querySelector("h1, h2, h3");
    const media = [...el.querySelectorAll("img, video, canvas, picture > img, svg")].filter(shown).map((m) => ({ m, r: box(m) }));
    const area = Math.min(100, Math.round(media.filter(({ r }) => r.w > 80 && r.h > 80).reduce((a, { r }) => a + r.w * Math.min(r.h, b.h), 0) / (b.w * b.h || 1) * 100));
    const g = groupIn(el), centred = head && getComputedStyle(head).textAlign === "center";
    const words = (el.innerText ?? "").trim().split(/\s+/).filter(Boolean).length;
    const layout = g ? (g.scrolls ? `${g.n} in a sideways row` : g.cols > 1 ? `${g.n} ${g.equal ? "equal " : ""}${g.boxed ? "cards" : "items"}, ${g.cols} a row` : `list of ${g.n}`) + (g.holds.length ? ` (${g.holds.join(", ")})` : "")
      : area > 45 ? "picture leads" : area > 8 ? "words beside a picture" : "words only";
    const next = bands[i + 1] && box(bands[i + 1]);
    return { n: i + 1, tag: el.localName + (el.id ? "#" + el.id : typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/)[0] : ""), y: Math.round(b.y), screens: +(b.h / vh).toFixed(1), head: head?.innerText.trim().replace(/\s+/g, " ").slice(0, 60) || "", words, layout: (centred ? "centred · " : "") + layout,
      pictures: area, ground: ground(el), pad: `${px(s.paddingTop)}/${px(s.paddingBottom)}`, cards: g && g.boxed ? `gap ${g.gap}, inside ${g.pad.join("×")}, corner ${g.radius}` : g ? `gap ${g.gap}` : "", action: [...el.querySelectorAll("a, button")].filter((a) => shown(a) && /^(button|a)$/.test(a.localName) && box(a).h > 30).map((a) => a.innerText.trim().replace(/\s+/g, " ").slice(0, 24)).filter(Boolean).slice(0, 3), box: { y: b.y, h: b.h }, hole: next ? Math.round(next.y - b.y - b.h) : 0 };
  });

  const all = [...document.body.querySelectorAll("*")].filter((e) => !e.closest("svg") && shown(e));
  const space = [], radii = [], sizes = [], colours = [], edges = [], shadows = [];
  for (const el of all) {
    const s = getComputedStyle(el), r = box(el);
    for (const k of ["paddingTop", "paddingBottom", "paddingLeft", "marginTop", "marginBottom", "rowGap", "columnGap"]) { const v = px(s[k]); if (v > 2 && v < 400) space.push(v); }
    if (px(s.borderTopLeftRadius) > 0) radii.push(px(s.borderTopLeftRadius) > 60 ? "round" : px(s.borderTopLeftRadius));
    if (s.boxShadow !== "none") shadows.push(s.boxShadow);
    if (own(el)) { sizes.push(`${px(s.fontSize)}/${s.fontWeight}`); colours.push(s.color); if (getComputedStyle(el).textAlign !== "center" && r.w > 60) edges.push(Math.round(r.x)); }
  }
  // Same neighbours: two bands in a row with one layout and one ground read as one long section.
  const shape = (r) => r.layout.replace(/\d+ /, "").replace(/\(.*/, "") + r.ground;
  const notes = [];
  rows.forEach((r, i) => { if (i && r.words > 8 && shape(r) === shape(rows[i - 1])) notes.push(`${r.n - 1} and ${r.n} have the same layout on the same ground`); });
  const first = rows.filter((r) => r.y < vh * 0.9), seen = Math.max(0, ...first.map((r) => r.pictures));
  if (seen < 8) notes.push("the first screen shows no picture of the thing");
  const plain = rows.filter((r) => r.pictures < 8 && r.screens > 0.4).length;
  if (rows.length > 2 && plain / rows.length > 0.6) notes.push(`${plain} of ${rows.length} bands have nothing to look at`);
  const boxed = rows.filter((r) => /equal cards/.test(r.layout)).length;
  if (boxed > 1) notes.push(`${boxed} bands are rows of equal cards`);
  const pads = count(rows.filter((r) => r.screens > 0.3).map((r) => r.pad));
  if (pads.length > 4) notes.push(`${pads.length} different section paddings`);
  if (rows.length > 3 && count(rows.filter((r) => r.head).map((r) => r.layout.startsWith("centred"))).length === 1 && rows.some((r) => r.layout.startsWith("centred"))) notes.push("every heading is centred");
  const scale = count(space), odd = scale.filter(([v]) => v % 4).map(([v]) => v);
  if (scale.length > 14) notes.push(`${scale.length} different spacing values${odd.length ? ` (off a 4 px step: ${odd.slice(0, 8).join(", ")})` : ""}`);
  if (count(radii).length > 4) notes.push(`${count(radii).length} different corner sizes`);
  const top = (list, n = 8) => count(list).slice(0, n).map(([v, c]) => `${v}×${c}`).join("  ");
  return { rows, notes, facts: { space: scale.slice(0, 12).map(([v, c]) => `${v}×${c}`).join("  "), type: top(sizes), corners: top(radii), text: top(colours, 5), shadows: count(shadows).length, edges: top(edges, 5), fixed: all.filter(fixed).slice(0, 3).map((e) => e.localName) } };
}
