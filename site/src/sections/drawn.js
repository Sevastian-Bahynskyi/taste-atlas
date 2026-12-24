// Drawn in code: nineteen drawings and scenes from the skill, each one a text file. The file runs in front of you.
//
// The idea: a recipe of 6 to 18 KB, set small enough, is exactly one screen of characters. So every piece arrives as its
// own source code, each letter lit with the colour of the picture it is about to make. A line reads the file from top to
// bottom; above the line the text has become the living drawing. That one move is the loading state (the text is there
// first), the opening (the scroll pulls the line down), the change from one piece to the next, and the proof.
// Turned down: 1. a picture book whose pages turn. Handsome, but it could hold photographs just as well; nothing in it says
// "code". 2. one endless panorama, sea into lake into forest. It needs every piece alive at once, and six styles of light
// and line do not share a horizon.
//
// One piece is alive at a time. Files load from recipes/ (copied there by scripts/data.mjs) when the section is near.
import "./drawn.css";
import { gsap, onFrame, reduced, view, opening, D } from "../lib/motion.js";

const ORDER = ["paper-dive", "heron", "colour-house", "three-colour-press", "herbarium", "product-turntable", "day-lake", "brew-cutaway", "lido", "exploded",
  "engraving", "ridge-flight", "route-map", "acorn-to-chair", "sealed-letter", "daylight-year", "plaster-relief", "icon-morph", "mark-assembly"];
// one word on a key; a recipe that is new here gets the last word of its id
const WORD = { "paper-dive": "Sea", heron: "Heron", "colour-house": "House", "three-colour-press": "Press", herbarium: "Plants", "product-turntable": "Radio", "day-lake": "Lake",
  "brew-cutaway": "Coffee", lido: "Pool", exploded: "Grinder", engraving: "Pears", "ridge-flight": "Ridge", "route-map": "Map", "acorn-to-chair": "Acorn", "sealed-letter": "Letter",
  "daylight-year": "Year", "plaster-relief": "Plaster", "icon-morph": "Icons", "mark-assembly": "Mark" };
// A very wide view crops what is drawn to cover it: these two show all of themselves instead, and these stay clear of the fixed bar.
const FIT = { heron: { fit: "meet" }, "sealed-letter": { fit: "meet" } }, CLEAR = new Set(["icon-morph", "daylight-year", "three-colour-press", "brew-cutaway", "exploded"]);
const REPO = "https://github.com/Sevastian-Bahynskyi/taste-atlas/blob/main/skills/taste-atlas/techniques/recipes/";
const FONTS = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..800&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&display=swap";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const url = (f) => new URL("recipes/" + f, document.baseURI).href;

/** "0 rest, 0.26 lean, 0.5 coil" → [{ at, name }]. The recipes write their own beats, so the ruler can name them. */
const beatsOf = (story) => story.split(/,\s*/).map((q) => q.match(/(?:^|: )([\d.]+)(?: to ([\d.]+))? (.+)$/)).filter(Boolean).map((m) => ({ at: +m[1], name: m[3] }));

export default {
  id: "drawn",
  mount(el, atlas) {
    const rank = (d) => { const i = ORDER.indexOf(d.id); return i < 0 ? 99 : i; };
    const works = [...(atlas.drawn ?? [])].sort((a, b) => rank(a) - rank(b));
    if (!works.length) return;
    const nDraw = works.filter((w) => w.kind === "svg").length, nScene = works.length - nDraw;
    el.innerHTML = `
      <header class="open wrapx">
        <h2 class="open-h"><span class="open-l"><span>Drawn</span></span><span class="open-l open-r"><span>in <em>code.</em></span></span></h2>
        <div class="open-foot"><p class="open-lede">${nDraw} drawings and ${nScene} scenes. Each is one text file, short enough to fill a screen exactly once. No photos, no models. Scroll, and the file runs.</p></div>
      </header>
      <div class="drawn-track"><div class="drawn-stage">
        <div class="drawn-view"><img class="drawn-poster" alt="" hidden><div class="drawn-live"></div><canvas class="drawn-src" aria-hidden="true"></canvas>
          <div class="drawn-line" aria-hidden="true"><span></span></div></div>
        <div class="drawn-deck">
          <div class="drawn-now" aria-live="polite"><h3 class="drawn-name"></h3><p class="drawn-see"></p></div>
          <div class="drawn-side"><p class="drawn-fact"></p><p class="drawn-touch"></p>
            <div class="drawn-acts"><button class="drawn-code" type="button" aria-pressed="false">Show the code</button><a class="drawn-open" target="_blank" rel="noopener">Open the file</a></div></div>
          <div class="drawn-story"><button class="drawn-play" type="button" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button>
            <div class="drawn-rule" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="drawn-rail"></i><i class="drawn-fill"></i><div class="drawn-beats"></div><i class="drawn-head"></i></div></div>
          <div class="drawn-keys" role="group" aria-label="Choose a piece">${works.map((w, i) => `<button type="button" data-i="${i}" style="--g:${w.ground}" title="${esc(w.name)}"><span>${esc(WORD[w.id] ?? w.id.split("-").pop())}</span></button>`).join("")}</div>
        </div>
      </div></div>`;
    const $ = (q) => el.querySelector(q);
    const track = $(".drawn-track"), viewEl = $(".drawn-view"), live = $(".drawn-live"), src = $(".drawn-src"), line = $(".drawn-line"), lineTag = $(".drawn-line span"), poster = $(".drawn-poster");
    const rule = $(".drawn-rule"), fill = $(".drawn-fill"), head = $(".drawn-head"), beatsEl = $(".drawn-beats"), play = $(".drawn-play"), codeBtn = $(".drawn-code"), keys = [...el.querySelectorAll(".drawn-keys button")];
    opening(el.querySelector(".open"));

    /* ---------- state: which piece, how far its story is, how much of its file has run */
    const S = { i: 0, w: null, h: null, box: null, text: "", lines: 0, p: 0, playing: false, follow: true, run: { v: 1 }, scroll: 0, on: false, near: false, token: 0, shown: -1, code: false };
    const size = { w: 1, h: 1 };
    const texts = new Map();
    const textOf = (w) => { if (!texts.has(w.id)) texts.set(w.id, fetch(url(w.file)).then((r) => (r.ok ? r.text() : "")).catch(() => "")); return texts.get(w.id); };

    /* ---------- the file as a sheet of characters */
    const sheet = src.getContext("2d");
    /** Draw the file so it fills the view once; `pic` (a canvas the size of the view) gives each letter its colour. */
    function setText(pic) {
      const { w, h } = size, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (w * h)));
      src.width = Math.round(w * k); src.height = Math.round(h * k);
      sheet.setTransform(k, 0, 0, k, 0, 0);
      sheet.fillStyle = "#0b0b0c"; sheet.fillRect(0, 0, w, h);
      const t = S.text.replace(/\s+/g, " ");
      if (!t) return;
      const fs = Math.max(6.4, Math.sqrt((w * h) / (t.length * 0.6 * 1.08)) * 0.998), cw = fs * 0.6, lh = fs * 1.08, cols = Math.floor(w / cw), rows = Math.ceil(h / lh);
      const ink = document.createElement("canvas"); ink.width = src.width; ink.height = src.height;
      const x = ink.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0);
      x.font = `700 ${fs}px "Geist Mono", ui-monospace, monospace`; x.textBaseline = "top"; x.fillStyle = pic ? "#fff" : "#8d8a83";
      const step = w / cols; // stretch the last fraction of a letter over the row, so the sheet meets both edges
      x.save(); x.scale(step / cw, 1);
      for (let r = 0; r < rows; r++) x.fillText(t.slice(r * cols, (r + 1) * cols), 0, r * lh + 1);
      x.restore();
      if (pic) {
        x.globalCompositeOperation = "source-in"; x.setTransform(1, 0, 0, 1, 0, 0);
        x.filter = "brightness(1.25) saturate(1.25)"; x.drawImage(pic, 0, 0, ink.width, ink.height); x.filter = "none";
        sheet.globalAlpha = 0.2; sheet.drawImage(pic, 0, 0, w, h); sheet.globalAlpha = 1; // the picture, faint, under its own text
      }
      sheet.setTransform(1, 0, 0, 1, 0, 0); sheet.drawImage(ink, 0, 0);
    }
    /** The current frame of the live piece as a canvas: WebGL first (its buffer only lives until the task ends), then every <svg> and flat sheet in order. */
    async function snapshot() {
      const c = document.createElement("canvas"), r0 = viewEl.getBoundingClientRect(), k = Math.min(1, 1000 / r0.width);
      c.width = Math.max(1, Math.round(r0.width * k)); c.height = Math.max(1, Math.round(r0.height * k));
      const x = c.getContext("2d"), jobs = [];
      x.fillStyle = S.w.ground; x.fillRect(0, 0, c.width, c.height);
      if (S.h?.ok === false || !S.box) { if (poster.complete && poster.naturalWidth) cover(x, poster, c); return c; }
      const place = (n) => { const r = n.getBoundingClientRect(); return [(r.left - r0.left) * k, (r.top - r0.top) * k, r.width * k, r.height * k]; };
      const seen = (b) => b[2] > 0 && b[3] > 0 && b[0] < c.width && b[1] < c.height && b[0] + b[2] > 0 && b[1] + b[3] > 0;
      const gl = S.box.querySelector("canvas");
      if (gl) { S.h.frame?.(S.p); x.drawImage(gl, 0, 0, c.width, c.height); return c; }
      const walk = (n) => {
        for (const m of n.children) {
          const b = place(m);
          if (m.tagName.toLowerCase() === "svg") {
            if (!seen(b)) continue;
            const q = m.cloneNode(true); q.setAttribute("xmlns", "http://www.w3.org/2000/svg"); q.removeAttribute("style"); q.setAttribute("width", m.clientWidth || b[2]); q.setAttribute("height", m.clientHeight || b[3]);
            const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(q));
            jobs.push(im.decode().then(() => () => x.drawImage(im, ...b), () => () => {}));
          } else { const bg = getComputedStyle(m).backgroundColor; if (seen(b) && bg && bg !== "rgba(0, 0, 0, 0)") jobs.push(Promise.resolve(() => { x.fillStyle = bg; x.fillRect(...b); })); walk(m); }
        }
      };
      const own = S.box.style.background; if (own) { x.fillStyle = own; x.fillRect(0, 0, c.width, c.height); }
      walk(S.box);
      for (const draw of await Promise.all(jobs)) draw();
      return c;
    }
    const cover = (x, im, c) => { const s = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; x.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h); };

    /* ---------- one piece at a time */
    function drop() { S.h?.destroy?.(); S.h = null; S.box?.remove(); S.box = null; }
    async function show(i, { first = false } = {}) {
      const mine = ++S.token, w = works[i];
      gsap.killTweensOf(S.run);
      if (!first && S.w && !reduced) { // the running piece turns back into its text
        const pic = await snapshot(); if (mine !== S.token) return;
        setText(pic); S.h?.pause?.();
        await gsap.to(S.run, { v: 0, duration: D.ui, ease: "inOut" }); if (mine !== S.token) return;
      }
      drop();
      S.i = i; S.w = w; S.p = 0; S.playing = false; S.follow = first; S.code = false;
      S.run.v = reduced ? 1 : first ? 1 : 0; // the first piece is run by the scroll, the others by the choice
      S.text = await textOf(w); if (mine !== S.token) return;
      S.lines = S.text.split("\n").length;
      describe(); measure(); setText(null); paint(true);
      poster.src = url(w.poster); poster.hidden = true; viewEl.style.background = w.ground;
      const box = document.createElement("div"); box.className = "drawn-box" + (CLEAR.has(w.id) ? " is-clear" : ""); live.append(box); S.box = box;
      let h = null;
      try {
        const m = await import(/* @vite-ignore */ url(w.file)); if (mine !== S.token) return box.remove();
        await document.fonts?.load("500 20px Archivo").catch(() => {});
        h = await m.mount(box, { ...w.opts, ...(size.w > size.h * 1.3 && FIT[w.id]), by: "none", start: 0 });
      } catch (err) { console.warn(`${w.id}: ${err.message}`); }
      if (mine !== S.token) { h?.destroy?.(); box.remove(); return; }
      S.h = h ?? { ok: false };
      if (S.h.ok === false) { S.box = null; box.remove(); poster.hidden = false; await poster.decode?.().catch(() => {}); }
      if (reduced) { S.p = S.h.progress ?? 1; paint(true); return; }
      S.h.frame?.(0, w.at?.[1] ?? 0);
      const pic = await snapshot(); if (mine !== S.token) return;
      setText(pic); S.h.pause?.();
      if (first) return;
      gsap.to(S.run, { v: 1, duration: D.scene, ease: "inOut", delay: 0.12, onStart: () => S.h?.seek?.(S.p), onComplete: () => { if (mine === S.token) start(); } });
    }
    const canScrub = () => S.w?.scrub && S.h?.ok !== false;
    function start() { if (reduced || !canScrub()) { S.h?.seek?.(0); return; } if (S.p >= 0.999) { S.p = 0; S.h.seek(0, { now: true }); } S.playing = true; S.follow = false; paint(true); }
    function stop() { S.playing = false; paint(true); }
    function describe() {
      const w = S.w, beats = w.scrub ? beatsOf(w.story) : [];
      $(".drawn-name").textContent = w.name; $(".drawn-see").textContent = w.see;
      $(".drawn-fact").innerHTML = `<b>${esc(w.file.split("/").pop())}</b> ${S.lines} lines, ${Math.max(1, Math.round(w.bytes / 1000))} KB`;
      $(".drawn-touch").textContent = w.touch ?? "";
      $(".drawn-open").href = REPO + w.file;
      beatsEl.innerHTML = beats.map((b) => `<span style="left:${b.at * 100}%" data-at="${b.at}" ${b.at > 0.94 ? 'class="is-end"' : ""}>${esc(b.name)}</span>`).join("");
      rule.setAttribute("aria-label", `Move through: ${w.name}`);
      el.classList.toggle("is-free", !w.scrub);
      keys.forEach((k, i) => k.setAttribute("aria-pressed", String(i === S.i)));
      const row = $(".drawn-keys"), k = keys[S.i]; row.scrollTo({ left: k.offsetLeft - (row.clientWidth - k.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
      let edge = -1; // hide a beat's name where the one before it is still being said
      for (const b of beatsEl.children) { b.hidden = false; const l = b.offsetLeft - (b.classList.contains("is-end") ? b.offsetWidth : 0); if (l < edge + 14) b.dataset.tight = ""; else edge = l + b.offsetWidth; }
    }

    /* ---------- what the page shows for the state */
    const ICON = { play: "M8 5v14l11-7z", pause: "M7 5h4v14H7zM13 5h4v14h-4z" };
    let lastP = -1, lastRun = -1, lastPlay = null;
    function paint(force) {
      const run = reduced ? (S.code ? 0 : 1) : Math.min(S.run.v, S.follow ? S.scroll : 1);
      if (run !== lastRun || force) {
        const y = run * size.h;
        src.style.clipPath = `inset(${y.toFixed(1)}px 0 0 0)`; src.style.visibility = run >= 1 ? "hidden" : "";
        line.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; line.style.opacity = run > 0.002 && run < 0.998 ? 1 : 0;
        lineTag.textContent = `line ${Math.max(1, Math.round(run * S.lines))} of ${S.lines}`;
        if (lastRun <= 0.002 && run > 0.002) S.h?.seek?.(S.p); // wake: a covered piece rests
        if (lastRun > 0.002 && run <= 0.002) S.h?.pause?.();
        lastRun = run;
      }
      if (S.p !== lastP || force) {
        fill.style.transform = `scaleX(${S.p.toFixed(4)})`; head.style.left = (S.p * 100).toFixed(2) + "%"; rule.setAttribute("aria-valuenow", Math.round(S.p * 100));
        let now = null; for (const b of beatsEl.children) if (S.p >= +b.dataset.at - 0.012) now = b;
        for (const b of beatsEl.children) b.classList.toggle("is-now", b === now);
        rule.setAttribute("aria-valuetext", now?.textContent ?? "");
        lastP = S.p;
      }
      if (S.playing !== lastPlay || force) { play.firstElementChild.firstElementChild.setAttribute("d", S.playing ? ICON.pause : ICON.play); play.setAttribute("aria-label", S.playing ? "Pause" : "Play"); lastPlay = S.playing; }
      codeBtn.setAttribute("aria-pressed", String(S.code));
    }
    const go = (p, now) => { S.p = clamp(p); S.h?.seek?.(S.p, { now }); };

    /* ---------- hands: keys, ruler, play, code */
    el.querySelector(".drawn-keys").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && (+b.dataset.i !== S.i || S.follow)) show(+b.dataset.i); });
    el.querySelector(".drawn-keys").addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (keys.indexOf(document.activeElement) + d + keys.length) % keys.length; keys[i].focus(); });
    play.addEventListener("click", () => (S.playing ? stop() : start()));
    const at = (e) => { const r = rule.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width); };
    let held = false;
    rule.addEventListener("pointerdown", (e) => { if (!canScrub()) return; held = true; rule.setPointerCapture(e.pointerId); S.follow = false; S.playing = false; go(at(e)); paint(true); });
    rule.addEventListener("pointermove", (e) => { if (held) { go(at(e)); paint(); } });
    for (const t of ["pointerup", "pointercancel"]) rule.addEventListener(t, () => { held = false; });
    rule.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02, PageUp: 0.1, PageDown: -0.1, Home: -1, End: 1 }[e.key];
      if (d == null || !canScrub()) return; e.preventDefault(); S.follow = false; S.playing = false; go(S.p + d); paint(true);
    });
    codeBtn.addEventListener("click", async () => { // back to text, and forward again
      S.code = !S.code; S.playing = false; if (S.follow && S.scroll < 1) S.scroll = 1; S.follow = false; paint(true);
      gsap.killTweensOf(S.run);
      if (S.code) { const mine = S.token, pic = await snapshot(); if (mine !== S.token || !S.code) return; setText(pic); }
      if (reduced) paint(true); else gsap.to(S.run, { v: S.code ? 0 : 1, duration: D.move, ease: "inOut" });
    });

    /* ---------- size, nearness, frame */
    let top = 0, runLen = 1, diveLen = 1;
    function measure() { const r = viewEl.getBoundingClientRect(); size.w = Math.max(1, r.width); size.h = Math.max(1, r.height); const t = track.getBoundingClientRect(); top = t.top + scrollY; runLen = innerHeight * 0.85; diveLen = Math.max(1, track.offsetHeight - innerHeight - runLen); }
    let sizeT = 0;
    new ResizeObserver(() => { clearTimeout(sizeT); sizeT = setTimeout(async () => { if (!S.w) return; measure(); if (lastRun < 1 && S.h) { const mine = S.token, pic = await snapshot(); if (mine === S.token) setText(pic); } paint(true); }, 160); }).observe(viewEl);
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !S.near) {
        S.near = true;
        if (!document.querySelector("link[data-drawn]")) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; l.dataset.drawn = ""; document.head.append(l); }
        show(S.i, { first: true });
      } else if (!e.isIntersecting && S.near) { S.near = false; S.token++; drop(); } // far away: give the memory and the WebGL context back
    }, { rootMargin: "120% 0px" }).observe(el);
    new IntersectionObserver(([e]) => { S.on = e.isIntersecting; if (!S.on) S.playing = false; else measure(); }).observe(track);
    let lastY = view.y;
    onFrame((_, dtMs) => {
      const dy = view.y - lastY; lastY = view.y;
      if (!S.on || !S.w || reduced) return;
      const y = view.y - top; S.scroll = clamp(y / runLen);
      const dive = clamp((y - runLen) / diveLen);
      if (S.follow) { if (S.h && canScrub() && S.p !== dive) go(dive); }
      else if (S.playing) { const s = S.w.kind === "scene" ? 18 : S.w.opts.duration ?? 8; let p = S.p + Math.min(0.05, dtMs / 1000) / s; if (p >= 1) { p = S.w.opts.loop ? p % 1 : 1; if (!S.w.opts.loop) S.playing = false; } go(p); }
      else if (dy && canScrub() && y > 0 && y < runLen + diveLen && S.run.v >= 1) go(S.p + dy / diveLen); // the wheel still turns the story, from wherever the hand left it
      else if (!held && S.h?.progress != null) S.p = S.h.progress; // a piece that plays itself (tap the heron) moves the ruler too
      paint();
    });

    el.__drawn = { S, show, go, works }; // review hook
  },
};
