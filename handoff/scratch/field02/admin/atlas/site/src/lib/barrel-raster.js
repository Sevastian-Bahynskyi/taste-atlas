// DOM -> 2D canvas, for the barrel's cards (src/lib/barrel.js). The barrel paints its cards on the page's WebGL canvas
// and lays the real DOM card over the front one once it rests; for that swap to be invisible, both must show the same
// pixels, including whatever state the card's live demo was left in. This walks an element's subtree and paints what
// the cards use: boxes (background colour, per-side borders, radii, box shadows, backdrop blur), text (word by word,
// placed where the browser placed it), pictures, input values, inline SVG shapes, <canvas>, opacity, any 2D transform, and
// clips (overflow, clip-path inset, a radial-gradient circle mask). It is synchronous and never writes to the DOM.
//
//   paintDom(ctx, root, base)   base: DOMMatrix from root's border box (CSS px, origin top-left) to ctx's pixels
//
// Layout positions come from the centres of getBoundingClientRect boxes: the centre of a transformed box is the
// transform applied to its untransformed centre, so local offsets can be solved for any affine chain without
// switching transforms off (which would restart CSS transitions).

const num = (v) => parseFloat(v) || 0;
const STRETCH = [[50, "ultra-condensed"], [62.5, "extra-condensed"], [75, "condensed"], [87.5, "semi-condensed"], [100, "normal"], [112.5, "semi-expanded"], [125, "expanded"], [150, "extra-expanded"], [200, "ultra-expanded"]];
const canFilter = (() => { try { const c = document.createElement("canvas").getContext("2d"); return "filter" in c; } catch { return false; } })();

function axis(fvs, tag) { const m = new RegExp(`"${tag}"\\s+(-?[\\d.]+)`).exec(fvs || ""); return m ? +m[1] : null; }
function len(v, ref) { v = String(v).trim(); if (v.endsWith("%")) return (parseFloat(v) / 100) * ref; return num(v); }
/** A CSS length that may be a simple calc() of % and px terms. */
function calcLen(v, ref) {
  v = String(v).trim();
  if (!v.startsWith("calc(")) return len(v, ref);
  let s = 0;
  for (const m of v.slice(5, -1).matchAll(/([+-]?\s*[\d.]+)(%|px)?/g)) s += m[2] === "%" ? (parseFloat(m[1].replace(/\s/g, "")) / 100) * ref : parseFloat(m[1].replace(/\s/g, ""));
  return s;
}
function radii(cs, w, h) {
  return [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => {
    const p = String(v).split(" ")[0];
    return Math.max(0, p.endsWith("%") ? (parseFloat(p) / 100) * Math.min(w, h) : num(p));
  });
}
function shape(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (r.some((k) => k > 0)) ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), r.map((k) => Math.max(0, Math.min(k, w / 2, h / 2))));
  else ctx.rect(x, y, w, h);
}
function transparent(c) { return !c || c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c); }

/** The element's own transform (individual properties, then transform), about its transform-origin. */
function ownMatrix(cs, w, h) {
  const T = cs.transform, tr = cs.translate, ro = cs.rotate, sc = cs.scale;
  const on = (v) => v && v !== "none";
  if (!on(T) && !on(tr) && !on(ro) && !on(sc)) return null;
  const [ox, oy] = cs.transformOrigin.split(" ").map(num);
  let m = new DOMMatrix().translate(ox, oy);
  if (on(tr)) { const [a, b = "0px"] = tr.split(" "); m = m.translate(len(a, w), len(b, h)); }
  if (on(ro)) m = m.rotate(parseFloat(ro.split(" ").pop()));
  if (on(sc)) { const [a, b = a] = sc.split(" ").map(Number); m = m.scale(a, b); }
  if (on(T)) m = m.multiply(new DOMMatrix(T));
  return m.translate(-ox, -oy);
}

function parseShadows(v) {
  if (!v || v === "none") return [];
  const out = [];
  for (const m of v.matchAll(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|[a-z]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+(-?[\d.]+)px)?(?:\s+(-?[\d.]+)px)?(\s+inset)?/gi)) {
    out.push({ c: m[1], x: +m[2], y: +m[3], b: +(m[4] || 0), s: +(m[5] || 0), inset: !!m[6] });
  }
  return out;
}

function setFont(ctx, cs) {
  const wght = axis(cs.fontVariationSettings, "wght") ?? cs.fontWeight;
  const wdth = axis(cs.fontVariationSettings, "wdth") ?? (parseFloat(cs.fontStretch) || 100);
  ctx.font = `${cs.fontStyle === "normal" ? "" : cs.fontStyle} ${wght} ${cs.fontSize} ${cs.fontFamily}`;
  let best = STRETCH[4];
  for (const s of STRETCH) if (Math.abs(s[0] - wdth) < Math.abs(best[0] - wdth)) best = s;
  ctx.fontStretch = best[1];
  ctx.fontKerning = "normal";
  ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
}
const caseOf = (cs, t) => (cs.textTransform === "uppercase" ? t.toUpperCase() : cs.textTransform === "lowercase" ? t.toLowerCase() : t);

export function paintDom(ctx, root, base = new DOMMatrix()) {
  const R = root.getBoundingClientRect();
  const range = document.createRange();
  ctx.save();
  walk(root, new DOMMatrix(), 1, true);
  ctx.restore();
  range.detach?.();

  function local(M, r) {
    const p = M.inverse().transformPoint({ x: r.left + r.width / 2 - R.left, y: r.top + r.height / 2 - R.top });
    return p;
  }
  function apply(M) { const m = base.multiply(M); ctx.setTransform(m.a, m.b, m.c, m.d, m.e, m.f); }
  function scaleOf(M) { const m = base.multiply(M); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1; }

  // Clip to an element's clip-path inset or circle mask (applies to itself and its children).
  function clipSelf(cs, w, h) {
    const cp = cs.clipPath;
    if (cp && cp.startsWith("inset(")) {
      const inner = cp.slice(6, -1), [box, rnd] = inner.split(/\s+round\s+/);
      const v = box.match(/calc\([^)]*\)|[^\s]+/g) || ["0"];
      const [t, r = t, b = t, l = r] = v;
      const T = calcLen(t, h), Rr = calcLen(r, w), B = calcLen(b, h), L = calcLen(l, w);
      const rad = rnd ? len(rnd.split(" ")[0], Math.min(w, h)) : 0;
      shape(ctx, L, T, w - L - Rr, h - T - B, [rad, rad, rad, rad]);
      ctx.clip();
    }
    const mk = cs.maskImage || cs.webkitMaskImage;
    const m = mk && /radial-gradient\((?:circle\s+)?([\d.]+)px\s+at\s+(-?[\d.]+)(px|%)\s+(-?[\d.]+)(px|%)/.exec(mk);
    if (m) {
      const x = m[3] === "%" ? (+m[2] / 100) * w : +m[2], y = m[5] === "%" ? (+m[4] / 100) * h : +m[4];
      ctx.beginPath(); ctx.arc(x, y, +m[1], 0, Math.PI * 2); ctx.clip();
    }
  }

  function walk(el, P, alpha, isRoot = false) {
    const cs = getComputedStyle(el);
    if (cs.display === "none") return;
    const a = alpha * num(cs.opacity);
    if (a < 0.003) return;
    const svg = el instanceof SVGSVGElement;
    const w = svg ? el.clientWidth || num(cs.width) : el.offsetWidth, h = svg ? el.clientHeight || num(cs.height) : el.offsetHeight;
    const own = ownMatrix(cs, w, h);
    let M;
    if (isRoot) M = own ? own : new DOMMatrix();
    else {
      if (Math.abs(P.a * P.d - P.b * P.c) < 1e-6) return; // scaled to nothing
      const c = local(P, el.getBoundingClientRect()), oc = own ? own.transformPoint({ x: w / 2, y: h / 2 }) : { x: w / 2, y: h / 2 };
      M = P.translate(c.x - oc.x, c.y - oc.y);
      if (own) M = M.multiply(own);
    }
    ctx.save();
    apply(M);
    ctx.globalAlpha = a;
    clipSelf(cs, w, h);
    const r = radii(cs, w, h);
    if (cs.visibility === "visible") {
      box(el, cs, M, w, h, r, a);
      if (el instanceof HTMLCanvasElement) { if (el.width && el.height) ctx.drawImage(el, 0, 0, w, h); }
      else if (el instanceof HTMLImageElement) picture(el, cs, w, h, r);
      else if (el instanceof HTMLInputElement) input(el, cs, w, h);
      else if (svg) { svgPaint(el, M, w, h, a); ctx.restore(); return; }
    }
    // children: text and in-flow boxes in order, then positioned ones by z-index
    if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
      const bl = num(cs.borderLeftWidth), bt = num(cs.borderTopWidth), br = num(cs.borderRightWidth), bb = num(cs.borderBottomWidth);
      shape(ctx, bl, bt, w - bl - br, h - bt - bb, r.map((k) => Math.max(0, k - Math.max(bl, bt))));
      ctx.clip();
    }
    const flow = [], pos = [];
    let order = 0;
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { if (n.data.trim()) flow.push([n, null]); continue; }
      if (n.nodeType !== 1) continue;
      const k = getComputedStyle(n);
      if (k.display === "none") continue;
      if (k.position === "static") flow.push([n, k]);
      else { const z = k.zIndex === "auto" ? 0 : +k.zIndex; pos.push([n, z, order++]); }
    }
    pos.sort((x, y) => x[1] - y[1] || x[2] - y[2]);
    for (const [n, z] of pos) if (z < 0) walk(n, M, a);
    for (const [n] of flow) { if (n.nodeType === 3) { if (cs.visibility === "visible") text(n, cs, M, a); } else walk(n, M, a); }
    for (const [n, z] of pos) if (z >= 0) walk(n, M, a);
    ctx.restore();
  }

  /** An <img>, placed the way object-fit and object-position place it. */
  function picture(el, cs, w, h, r) {
    if (!el.complete || !el.naturalWidth) return;
    const k = (cs.objectFit === "contain" ? Math.min : Math.max)(w / el.naturalWidth, h / el.naturalHeight), iw = el.naturalWidth * k, ih = el.naturalHeight * k;
    const [px = "50%", py = "50%"] = cs.objectPosition.split(" ");
    ctx.save(); shape(ctx, 0, 0, w, h, r); ctx.clip();
    ctx.drawImage(el, len(px, w - iw), len(py, h - ih), iw, ih);
    ctx.restore();
  }

  function box(el, cs, M, w, h, r, a) {
    const bg = cs.backgroundColor;
    const sh = parseShadows(cs.boxShadow).filter((s) => !s.inset);
    if (sh.length) {
      const k = scaleOf(M);
      for (const s of sh.reverse()) {
        ctx.save();
        if (!s.b) { ctx.fillStyle = s.c; shape(ctx, s.x - s.s, s.y - s.s, w + 2 * s.s, h + 2 * s.s, r.map((q) => q + s.s)); ctx.fill("evenodd"); }
        else {
          // the classic offset trick: the shape is drawn far away and only its shadow lands here
          const far = 10000 / k;
          ctx.shadowColor = s.c; ctx.shadowBlur = s.b * k;
          const m = base.multiply(M);
          ctx.shadowOffsetX = far * m.a + s.x * k; ctx.shadowOffsetY = far * m.b + s.y * k;
          ctx.fillStyle = "#000";
          shape(ctx, -far - s.s, -s.s, w + 2 * s.s, h + 2 * s.s, r.map((q) => Math.max(0, q + s.s)));
          ctx.fill();
        }
        ctx.restore();
      }
    }
    const bf = /blur\(([\d.]+)px\)/.exec(cs.backdropFilter || cs.webkitBackdropFilter || "");
    if (bf && canFilter && +bf[1] > 0) {
      ctx.save();
      shape(ctx, 0, 0, w, h, r); ctx.clip();
      const m = base.multiply(M), k = scaleOf(M), pad = +bf[1] * 2 * k;
      const pts = [[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => m.transformPoint({ x, y }));
      const x0 = Math.floor(Math.min(...pts.map((p) => p.x)) - pad), y0 = Math.floor(Math.min(...pts.map((p) => p.y)) - pad);
      const x1 = Math.ceil(Math.max(...pts.map((p) => p.x)) + pad), y1 = Math.ceil(Math.max(...pts.map((p) => p.y)) + pad);
      const cv = ctx.canvas, sx = Math.max(0, x0), sy = Math.max(0, y0), sw = Math.min(cv.width, x1) - sx, sh2 = Math.min(cv.height, y1) - sy;
      if (sw > 0 && sh2 > 0) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.filter = `blur(${+bf[1] * k}px)`;
        ctx.globalAlpha = 1;
        ctx.drawImage(cv, sx, sy, sw, sh2, sx, sy, sw, sh2);
      }
      ctx.restore();
    }
    if (!transparent(bg)) { ctx.fillStyle = bg; shape(ctx, 0, 0, w, h, r); ctx.fill(); }
    const bw = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(num);
    const bc = [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor];
    const st = [cs.borderTopStyle, cs.borderRightStyle, cs.borderBottomStyle, cs.borderLeftStyle];
    if (bw.every((x) => !x)) return;
    if (bw.every((x) => x === bw[0]) && bc.every((x) => x === bc[0]) && st.every((x) => x === "solid")) {
      if (transparent(bc[0])) return;
      const b = bw[0];
      ctx.strokeStyle = bc[0]; ctx.lineWidth = b;
      shape(ctx, b / 2, b / 2, w - b, h - b, r.map((q) => Math.max(0, q - b / 2)));
      ctx.stroke();
      return;
    }
    const sides = [[0, 0, w, bw[0]], [w - bw[1], 0, bw[1], h], [0, h - bw[2], w, bw[2]], [0, 0, bw[3], h]];
    sides.forEach((s, i) => { if (bw[i] && st[i] !== "none" && !transparent(bc[i])) { ctx.fillStyle = bc[i]; ctx.fillRect(...s); } });
  }

  function text(node, cs, M, a) {
    const t = node.data;
    setFont(ctx, cs);
    const fill = cs.webkitTextFillColor || cs.color, sw = num(cs.webkitTextStrokeWidth);
    if (transparent(fill) && !sw) return;
    const axisAligned = Math.abs(M.b) < 1e-6 && Math.abs(M.c) < 1e-6;
    const inv = M.inverse();
    for (const m of t.matchAll(/\S+/g)) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      const rects = range.getClientRects();
      if (!rects.length) continue;
      const rc = rects[0];
      if (!rc.width) continue;
      const word = caseOf(cs, m[0]);
      const mt = ctx.measureText(word), A = mt.fontBoundingBoxAscent, D = mt.fontBoundingBoxDescent;
      const c = inv.transformPoint({ x: rc.left + rc.width / 2 - R.left, y: rc.top + rc.height / 2 - R.top });
      const lw = axisAligned ? rc.width / Math.abs(M.a) : mt.width, lh = axisAligned ? rc.height / Math.abs(M.d) : A + D;
      const x = c.x - lw / 2, y = c.y - lh / 2 + (lh - (A + D)) / 2 + A;
      const k = mt.width > 0 ? lw / mt.width : 1;
      ctx.save();
      ctx.translate(x, y);
      if (Math.abs(k - 1) > 0.002) ctx.scale(k, 1);
      if (!transparent(fill)) { ctx.fillStyle = fill; ctx.fillText(word, 0, 0); }
      if (sw) { ctx.strokeStyle = cs.webkitTextStrokeColor; ctx.lineWidth = sw; ctx.strokeText(word, 0, 0); }
      ctx.restore();
    }
  }

  function input(el, cs, w, h) {
    if (!el.value) return;
    setFont(ctx, cs);
    ctx.fillStyle = cs.color;
    const mt = ctx.measureText(el.value), A = mt.fontBoundingBoxAscent, D = mt.fontBoundingBoxDescent;
    const pl = num(cs.paddingLeft) + num(cs.borderLeftWidth), pr = num(cs.paddingRight) + num(cs.borderRightWidth);
    const x = cs.textAlign === "center" ? (w - mt.width) / 2 : cs.textAlign === "right" || cs.textAlign === "end" ? w - pr - mt.width : pl;
    ctx.fillText(el.value, x, (h - (A + D)) / 2 + A);
  }

  function svgPaint(el, M, w, h, a) {
    const vb = el.viewBox?.baseVal;
    let V = M;
    if (vb && vb.width && vb.height) {
      const par = el.getAttribute("preserveAspectRatio") || "";
      if (par.startsWith("none")) V = M.scale(w / vb.width, h / vb.height).translate(-vb.x, -vb.y);
      else { const s = Math.min(w / vb.width, h / vb.height); V = M.translate((w - vb.width * s) / 2, (h - vb.height * s) / 2).scale(s).translate(-vb.x, -vb.y); }
    }
    svgKids(el, V, a);
  }
  function svgKids(el, V, a) {
    for (const n of el.children) {
      const tag = n.tagName.toLowerCase();
      if (tag === "defs" || tag === "title") continue;
      const cs = getComputedStyle(n);
      if (cs.display === "none") continue;
      const o = a * num(cs.opacity);
      if (o < 0.003) continue;
      let N = V;
      const tl = n.transform?.baseVal;
      if (tl && tl.numberOfItems) { const t = tl.consolidate(); if (t) N = V.multiply(DOMMatrix.fromMatrix(t.matrix)); }
      if (tag === "g") { svgKids(n, N, o); continue; }
      if (cs.visibility !== "visible") continue;
      const p = new Path2D(), g = (k) => n[k]?.baseVal?.value ?? num(n.getAttribute(k));
      if (tag === "path") { const d = n.getAttribute("d"); if (!d) continue; p.addPath(new Path2D(d)); }
      else if (tag === "circle") { const r = g("r"); if (!(r > 0)) continue; p.arc(g("cx"), g("cy"), r, 0, Math.PI * 2); }
      else if (tag === "rect") p.rect(g("x"), g("y"), g("width"), g("height"));
      else if (tag === "line") { p.moveTo(g("x1"), g("y1")); p.lineTo(g("x2"), g("y2")); }
      else if (tag === "polyline" || tag === "polygon") {
        const pts = (n.getAttribute("points") || "").trim().split(/[\s,]+/).map(Number);
        for (let i = 0; i + 1 < pts.length; i += 2) i ? p.lineTo(pts[i], pts[i + 1]) : p.moveTo(pts[i], pts[i + 1]);
        if (tag === "polygon") p.closePath();
      } else continue;
      ctx.save();
      apply(N);
      ctx.globalAlpha = o;
      if (cs.fill !== "none" && !cs.fill.startsWith("url")) { ctx.fillStyle = cs.fill; ctx.globalAlpha = o * num(cs.fillOpacity ?? 1); ctx.fill(p); }
      const sw = num(cs.strokeWidth);
      if (cs.stroke !== "none" && !cs.stroke.startsWith("url") && sw > 0) {
        ctx.globalAlpha = o * num(cs.strokeOpacity ?? 1);
        ctx.strokeStyle = cs.stroke; ctx.lineWidth = sw; ctx.lineCap = cs.strokeLinecap; ctx.lineJoin = cs.strokeLinejoin;
        const da = cs.strokeDasharray;
        ctx.setLineDash(da && da !== "none" ? da.split(/[\s,]+/).map(num) : []);
        ctx.lineDashOffset = num(cs.strokeDashoffset);
        ctx.stroke(p);
      }
      ctx.restore();
    }
  }
}
