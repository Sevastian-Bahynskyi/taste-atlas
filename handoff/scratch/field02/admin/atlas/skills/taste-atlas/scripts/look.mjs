export function overflow() {
  const root = document.documentElement;
  const x = getComputedStyle(root).overflowX;
  if (["clip", "hidden"].includes(x === "visible" ? getComputedStyle(document.body).overflowX : x)) return 0;
  return Math.max(0, root.scrollWidth - innerWidth);
}

export async function measureInk(page) {
  const style = "* { -webkit-text-fill-color: transparent !important; text-shadow: none !important }";
  const shot = async style => (await page.screenshot({ scale: "css", style })).toString("base64");
  await page.evaluate(sampleContrast, [await shot(), await shot(style)]);
}

// Removing only the ink keeps sibling pictures, gradients and canvas layers.
async function sampleContrast([normal, paper]) {
  async function pixels(png) {
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(png) : Uint8Array.from(atob(png), c => c.charCodeAt(0));
    const img = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const ctx = new OffscreenCanvas(img.width, img.height).getContext("2d");
    ctx.drawImage(img, 0, 0);
    img.close();
    return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  const { data, width, height } = await pixels(paper);
  const ink = (await pixels(normal)).data;
  const ctx = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
  const lum = c => [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const v = c[i] / 255;
    return sum + weight * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  }, 0);
  window.__contrast ??= new WeakMap();
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const el = node.parentElement;
    if (!node.data.trim() || el.closest("svg, script, style, noscript, template, :disabled, [aria-disabled=true]")) continue;
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()].filter(r => r.width > 2 && r.right > 0 && r.left < width && r.top >= 0 && r.bottom <= height && r.height > 2);
    if (!lines.length || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    const s = getComputedStyle(el);
    if (s.backgroundClip === "text" || s.textShadow !== "none" || parseFloat(s.webkitTextStrokeWidth)) continue;
    let opacity = 1;
    for (let e = el; e; e = e.parentElement) {
      const css = getComputedStyle(e);
      if (css.mixBlendMode !== "normal" || css.filter !== "none" || css.clipPath === "inset(50%)" ||
          css.clip === "rect(0px, 0px, 0px, 0px)" || (+css.opacity < 1 && e.getAnimations().some(a => a.playState === "running"))) {
        opacity = 0;
        break;
      }
      opacity *= +css.opacity;
    }
    if (opacity < .05) continue;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = s.webkitTextFillColor || s.color;
    ctx.fillRect(0, 0, 1, 1);
    const fg = ctx.getImageData(0, 0, 1, 1).data, alpha = opacity * fg[3] / 255;
    // A canvas can paint its own copy of the words behind a transparent text layer.
    if (!alpha && [...document.querySelectorAll("canvas")].some(canvas => {
      const box = canvas.getBoundingClientRect();
      return lines.some(r => r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom);
    })) continue;
    const ratios = [];
    for (const r of lines) for (const f of [.1, .3, .5, .7, .9]) {
      const x = Math.floor(r.left + f * r.width), y = Math.floor(r.top + r.height / 2);
      const hit = document.elementFromPoint(x, y);
      if (!hit || x < 0 || x >= width || (!el.contains(hit) && !(hit.matches("img") && hit.parentElement === el.parentElement))) continue;
      const i = 4 * (y * width + x), bg = data.subarray(i, i + 3);
      const a = lum(bg) + .05, b = lum(Array.from(bg, (v, k) => v + alpha * (fg[k] - v))) + .05;
      ratios.push(Math.max(a, b) / Math.min(a, b));
    }
    if (ratios.length < 3) continue;
    // Require a poor reading across the line, even at the best stop during a fade.
    let ratio = ratios.sort((a, b) => a - b)[Math.floor(.75 * ratios.length)];
    // A clipped copy or a second layer can paint the words in another colour.
    if (ratio < 4.5) {
      let total = 0, clear = 0;
      for (const r of lines) for (let y = Math.ceil(r.top); y < r.bottom; y++) {
        for (let x = Math.max(0, Math.ceil(r.left)); x < Math.min(width, r.right); x++) {
          const i = 4 * (y * width + x);
          total++;
          if (ink[i] === data[i] && ink[i + 1] === data[i + 1] && ink[i + 2] === data[i + 2]) continue;
          const a = lum(data.subarray(i, i + 3)) + .05, b = lum(ink.subarray(i, i + 3)) + .05;
          if (Math.max(a, b) / Math.min(a, b) >= (parseFloat(s.fontSize) >= 24 ? 3 : 4.5)) clear++;
        }
      }
      if (clear > total * .02) ratio = 4.5;
    }
    if (ratio > (window.__contrast.get(el)?.ratio || 0)) {
      const box = el.getBoundingClientRect();
      window.__contrast.set(el, { ratio, x: Math.max(0, Math.round(box.left)), y: Math.round(box.top + scrollY) });
    }
  }
}

// Runs in the page (verify.mjs audit). Reads the rendered result, so it works for any stack.
// Returns { broken, generic, facts }: broken = fix it; generic = a pattern that makes pages look alike, judge it in context.
export function inspectLook(phone = false) {
  const broken = [], generic = [];
  const shown = (el) => (el.checkVisibility({ checkVisibilityCSS: true }) || getComputedStyle(el).display === "contents") && !el.closest('[aria-hidden="true"], dialog:not([open]), [hidden], [inert]');
  const where = (el) => {
    const r = el.getBoundingClientRect();
    return `${el.localName} at ${Math.round(r.left + scrollX)},${Math.round(r.top + scrollY)}`;
  };
  const list = (out, name, els) => { if (els.length) out.push(`${els.length} × ${name}: ${els.slice(0, 3).map(where).join("; ")}`); };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join("").trim();

  // any CSS colour (oklch, color-mix, named) to sRGB bytes, by letting the canvas parse it
  const cx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (css) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
  const hue = ([r, g, b]) => {
    const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
    if (d < 40) return null; // too grey to have a hue
    return ((mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
  };
  const texts = [...document.body.querySelectorAll("*")].filter((el) => !el.closest("svg, script, style, noscript, template") && ownText(el) && shown(el));
  const headings = texts.length ? [...document.querySelectorAll("h1, h2, h3")].filter(shown) : [];

  // --- broken ---
  const faint = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o < 0.05; };
  const inTurn = el => {
    const step = el.closest("[data-step]");
    if (step?.querySelector("button") && el.classList.length && step.getElementsByClassName(el.className).length > 1) return true;
    for (let e = el; e.parentElement; e = e.parentElement) {
      if (e.id && document.querySelector(`[aria-controls~="${CSS.escape(e.id)}"][aria-expanded=false]`)) return true;
      const style = getComputedStyle(e);
      if (style.visibility === "hidden") return true;
      if (+style.opacity >= .05 && style.gridArea === "auto") continue;
      const r = e.getBoundingClientRect();
      for (const peer of e.parentElement.children) {
        if (peer === e || peer.localName !== e.localName || (!window.__seen?.has(peer) && +getComputedStyle(peer).opacity < .5)) continue;
        const p = peer.getBoundingClientRect();
        // Rotating panels often share a grid cell or an absolute position.
        if (Math.abs(p.left - r.left) < 3 && Math.min(p.bottom, r.bottom) > Math.max(p.top, r.top)) return true;
        if (peer.matches("[aria-current=true], [aria-selected=true]")) return true;
      }
    }
    return false;
  };
  const labels = [...headings, ...texts.filter(e => e.matches("p, li, a, button, label, [role=heading], [role=button]"))];
  list(broken, "text still invisible after scrolling past it", labels.filter(e => faint(e) && !window.__seen?.has(e) && !inTurn(e)));
  const low = [], tiny = [], wide = [];
  for (const el of texts) {
    const s = getComputedStyle(el), px = parseFloat(s.fontSize);
    if (px > 0 && px < 11 && (!faint(el) || window.__seen?.has(el))) tiny.push(el);
    if (el.matches("p, li, dd, blockquote") && ownText(el).length > 160 && el.clientWidth / px > 42) wide.push(el);
    const sample = window.__contrast?.get(el);
    if (sample && sample.ratio < (px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5)) {
      low.push(`${el.localName} at ${sample.x},${sample.y} (${sample.ratio.toFixed(2)}:1)`);
    }
  }
  if (low.length) broken.push(`${low.length} × low contrast text: ${low.slice(0, 3).join(", ")}`);
  list(broken, "text under 11 px", tiny);
  list(generic, "line longer than about 85 characters", wide);
  if (phone) list(broken, "tap target under 24 px", [...document.querySelectorAll("a, button, input, select, summary, [role=button]")].filter((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const inline = el.localName === "a" && s.display === "inline" && (el.closest("p, blockquote, dd") || ownText(el.parentElement));
    if (inline || s.clipPath === "inset(50%)" || s.clip === "rect(0px, 0px, 0px, 0px)") return false;
    if ([...el.labels || []].some(l => l.offsetWidth >= 24 && l.offsetHeight >= 24)) return false;
    return shown(el) && !faint(el) && r.width && r.height && el.type !== "hidden" && !el.matches(":disabled") && (r.width < 24 || r.height < 24);
  }));
  list(broken, "image without alt", [...document.images].filter((i) => !i.hasAttribute("alt")));
  for (const [name, ok] of [["title", document.title.trim()], ["lang", document.documentElement.lang], ["description", document.querySelector('meta[name="description" i]')?.content]]) if (!ok?.trim()) broken.push(`missing ${name}`);

  // --- generic ---
  const h2s = headings.filter((h) => h.localName !== "h3");
  const eyebrows = h2s.filter((h) => {
    const p = h.previousElementSibling; if (!p || !shown(p)) return false;
    const s = getComputedStyle(p), px = parseFloat(s.fontSize);
    return (p.innerText ?? "").trim().length < 40 && px <= 15 && (s.textTransform === "uppercase" || parseFloat(s.letterSpacing) > 0.4 || /mono/i.test(s.fontFamily));
  });
  if (eyebrows.length > 1) list(generic, "small label above a heading", eyebrows);
  list(generic, "gradient text", texts.filter((el) => { const s = getComputedStyle(el); return s.backgroundClip === "text" && s.backgroundImage.includes("gradient"); }));
  list(generic, "purple gradient", [...document.body.querySelectorAll("*")].filter((el) => {
    const img = getComputedStyle(el).backgroundImage; if (!img.includes("gradient") || !shown(el)) return false;
    const hues = (img.match(/(?:rgba?|oklch|oklab|hsla?|color)\([^()]*\)|#[0-9a-f]{3,8}/gi) || []).map((c) => hue(rgba(c))).filter((h) => h !== null);
    return hues.filter((h) => h > 245 && h < 300).length >= 1 && hues.length >= 2;
  }));
  const centred = h2s.filter((h) => getComputedStyle(h).textAlign === "center");
  if (h2s.length > 3 && centred.length / h2s.length > 0.7) generic.push(`${centred.length} of ${h2s.length} section headings are centred`);
  // rows of equal cards that each hold icon + heading + sentence
  const trios = [...document.body.querySelectorAll("*")].filter((el) => {
    const kids = [...el.children].filter(shown); if (kids.length < 3 || kids.length > 6) return false;
    const w = kids.map((k) => Math.round(k.getBoundingClientRect().width));
    return Math.max(...w) - Math.min(...w) < 3 && kids.every((k) => {
      const pic = [...k.querySelectorAll("img, video, canvas, svg")].some((m) => m.getBoundingClientRect().width > 64);
      return !pic && k.querySelector("h3, h4, strong") && k.innerText.length > 12 && k.innerText.length < 260;
    });
  });
  list(generic, "row of equal cards with no picture", trios);
  const emoji = texts.filter((el) => /^\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*$/u.test(ownText(el)) || (el.matches("a, button, h1, h2, h3, h4, li, [class*=logo i], [class*=brand i]") && /^\p{Extended_Pictographic}/u.test(ownText(el)) && !/^[©®™]/.test(ownText(el))));
  list(generic, "emoji as an icon", emoji);
  // a headline, a sentence and two buttons, all in the middle
  const h1 = headings.find((h) => h.localName === "h1");
  if (h1 && getComputedStyle(h1).textAlign === "center") {
    const near = [...(h1.closest("section, header, main, div") || document.body).querySelectorAll("a, button")].filter((b) => shown(b) && b.getBoundingClientRect().height > 30);
    if (near.length === 2) generic.push("centred headline over two buttons: the default first screen");
  }
  const stats = [...document.body.querySelectorAll("*")].filter((el) => { const k = [...el.children].filter(shown); return k.length >= 3 && k.length <= 5 && k.every((c) => /^[<>~$€£]?\d[\d.,]*\s?[%kKmMxX+]*\+?\s/.test((c.innerText ?? "").trim() + " ") && (c.innerText ?? "").length < 48); });
  list(generic, "row of big numbers (keep only if each is true and checkable)", stats);
  const said = (document.body.innerText.match(/\b(elevate|seamless(?:ly)?|unlock|unleash|supercharge|empower|effortless(?:ly)?|curated|crafted with|cutting.edge|next.level|game.chang\w+|revolutioni[sz]\w+|transform your|reimagin\w+|where \w+ meets|everything you(?:r \w+)? needs?|trusted by|ready to (?:get|go|start)\w*|get started today)\b/gi) || []).map((w) => w.toLowerCase());
  if (said.length) generic.push(`stock phrases: ${[...new Set(said)].slice(0, 6).join(", ")}`);
  const sizes = new Map(), families = new Map();
  for (const el of texts) {
    const s = getComputedStyle(el), n = ownText(el).length, f = s.fontFamily.split(",")[0].replace(/["']/g, "");
    sizes.set(Math.round(parseFloat(s.fontSize)), (sizes.get(Math.round(parseFloat(s.fontSize))) || 0) + n);
    families.set(f, (families.get(f) || 0) + n);
  }
  const ranked = [...families].sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  if (ranked.length && ranked.every((f) => /^(inter|geist|geist mono|roboto|arial|helvetica|system-ui|ui-sans-serif|-apple-system)$/i.test(f))) generic.push(`only default typefaces (${ranked.join(", ")})`);
  const reading = [...sizes.keys()].filter((px) => px < 40).length; // large type may fit its line; small type should follow one scale
  if (reading > 9) generic.push(`${reading} font sizes under 40 px`);
  const bg = rgba(getComputedStyle(document.body).backgroundColor), [r, g, b] = bg;
  if (r > 235 && r - b > 8 && r - b < 45 && g > b && headings[0] && /serif|garamond|playfair|fraunces|instrument|cormorant|newsreader/i.test(getComputedStyle(headings[0]).fontFamily.replace(/sans-serif/gi, "")))
    generic.push("cream ground with a display serif: the current default look");
  const big = Math.max(0, ...headings.map((h) => parseFloat(getComputedStyle(h).fontSize)));
  const body = [...sizes].sort((a, b) => b[1] - a[1])[0]?.[0] || 16;
  return { broken, generic, facts: { fonts: ranked.slice(0, 4), sizes: sizes.size, bodyPx: body, largestHeadingPx: Math.round(big), ratio: +(big / body).toFixed(1), screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(1) } };
}

// Runs in the page at every stop on the way down. Text that shows while it is on screen may fade when it leaves.
export function noteSeen() {
  window.__seen ??= new WeakSet();
  for (const el of document.querySelectorAll("h1, h2, h3, p, li, a, button, label, [role=heading], [role=button]")) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
      let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
      if (o > 0.5) window.__seen.add(el);
    }
  }
}

// Check the arriving section. Words entering behind a bottom bar can still scroll into view until the end.
export function covered({ end = true, anchor } = {}) {
  return [...document.querySelectorAll("h1, h2, h3, p, div, span, button, a, label, li")].filter((h) => {
    if (![...h.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) || h.closest("[aria-hidden=true], [inert]")) return false;
    const r = h.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.width <= 1 || r.height <= 1 || !h.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    for (let e = h; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.clipPath === "inset(50%)" || s.clip === "rect(0px, 0px, 0px, 0px)" || +s.opacity < .5) return false;
    }
    const target = document.getElementById(anchor);
    if (target && !target.contains(h) && !end) return false;
    const words = document.createRange();
    const lines = [...h.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim()).flatMap(n => {
      words.selectNodeContents(n);
      return [...words.getClientRects()];
    });
    return lines.some((l) => [0.1, 0.3, 0.5, 0.7, 0.9].some((f) => {
      if (l.width < 2 || l.height < 2) return false;
      let e = document.elementFromPoint(l.left + l.width * f, l.top + l.height / 2);
      if (!e || h.contains(e) || e.contains(h)) return false;
      const paints = (x) => { const s = getComputedStyle(x); return s.backgroundImage !== "none" || !/rgba\(.*, 0\)|transparent/.test(s.backgroundColor); };
      let solid = false;
      for (; e && !e.contains(h); e = e.parentElement) {
        solid ||= paints(e);
        if (solid && ["fixed", "sticky"].includes(getComputedStyle(e).position)) {
          const bar = e.getBoundingClientRect();
          return (bar.top < innerHeight / 2 || end) && bar.height < innerHeight * .5;
        }
      }
      return false;
    }));
  }).map(h => `${h.localName} at ${Math.round(h.getBoundingClientRect().left)},${Math.round(h.getBoundingClientRect().top + scrollY)}`);
}

// Runs in a page with the frames of a story as data URLs. Per frame: how colourful it is (Hasler and Suesstrunk),
// how much of it holds something, and how different it is from the frame one screen (`apart` frames) earlier.
export async function readFrames([urls, apart]) {
  const out = [], seen = [];
  for (const url of urls) {
    const img = new Image(); img.src = url; await img.decode();
    const at = (w, h) => {
      const c = new OffscreenCanvas(w, h), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data; return Array.from({ length: w * h }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
    };
    const W = 140, H = 88, px = at(W, H), light = px.map((p) => (p[0] + p[1] + p[2]) / 3);
    const stats = (v) => { const m = v.reduce((a, b) => a + b, 0) / v.length; return [m, Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length)]; };
    const [rm, rs] = stats(px.map((p) => p[0] - p[1])), [ym, ys] = stats(px.map((p) => (p[0] + p[1]) / 2 - p[2]));
    let filled = 0; // cells of a 10 by 8 grid with some detail in them
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 10; gx++) {
      let e = 0;
      for (let y = gy * 11; y < gy * 11 + 10; y++) for (let x = gx * 14; x < gx * 14 + 13; x++) { const i = y * W + x; e += Math.abs(light[i + 1] - light[i]) + Math.abs(light[i + W] - light[i]); }
      if (e / 130 > 4) filled++;
    }
    const small = at(16, 10).flat(), last = seen[seen.length - apart];
    out.push({ colour: Math.round(Math.hypot(rs, ys) + 0.3 * Math.hypot(rm, ym)), filled: Math.round(filled / 0.8), change: last ? Math.round(small.reduce((a, v, i) => a + Math.abs(v - last[i]), 0) / small.length) : null });
    seen.push(small);
  }
  return out;
}
