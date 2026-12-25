// Styles: the 71 named styles as generated posters on an endless wall you drag (S01, src/lib/wall.js), family chips
// that swap the wall's posters (S04), the focused style's sheet with copyable prompt words (S05), "Wear it" that
// re-skins the whole page (S02, src/lib/skin.js), and posters that ignite with their own shader when the wall rests (S03).
import { gsap, ScrollTrigger, lenis, reduced, opening } from "../lib/motion.js";
import { createWall } from "../lib/wall.js";
import { SHORT } from "../lib/page.js";
import { tile, textCanvas } from "../lib/stage.js";
import { familyName, families } from "../lib/chrome.js";
import { SKINS, HOME, skinFonts, fullFamilies, preloadSkin, wearStyle, takeOff, worn } from "../lib/skin.js";
import { mountFitting } from "./styles-fit.js";
import "./styles.css";
import "./styles-fit.css";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pad2 = (n) => String(n).padStart(2, "0");
const cardWidth = (W) => Math.round(Math.min(300, Math.max(236, W * 0.185)));
const cardHeight = (W) => Math.round(cardWidth(W) * 4.1 / 3);
const PAD = 22;
const EMBEDDED = new Set(["Anybody", "Geist Mono"]); // already self-hosted; a Google subset would shadow the variable face
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");

// S03: styles that have a recipe of their own in the atlas
const RECIPE = {
  "Risograph": "risograph", "Halftone Print": "halftone", "Dither / 1-bit": "ordered-dither", "Glitch Art": "glitch",
  "Vaporwave": "vhs-tape", "Cyberpunk": "chromatic-edge", "Pixel Art": "pixel-mosaic", "Liquid Glass": "liquid-glass-lens",
  "Gradient Mesh / Aura": "aura", "Organic / Biophilic": "topographic", "Psychedelic": "ink-in-water",
  "Grainy Gradients": "aura", "Retro-futurism": "star-warp", "Y2K": "iridescent-film",
};

// The poster's figure: one CSS motif primitive per style, so each poster reads as its style at a glance.
const FIG = {
  "Swiss Style": "grid", "Bauhaus": "shapes", "Constructivism": "wedge", "Art Deco": "burst", "Art Nouveau": "arch",
  "Memphis": "confetti", "Psychedelic": "rings", "Mid-century Modern": "orbs", "Swiss Punk": "punk", "Grunge Typography": "grunge", "70s Retro": "arcs",
  "Y2K": "gloss", "Frutiger Aero": "aero", "Vaporwave": "horizon", "Skeuomorphism": "knob", "Flat Design": "flat", "Material Design": "material",
  "Lo-fi Web 1.0": "web1", "Pixel Art": "pixel", "Dither / 1-bit": "dither", "ASCII / Terminal": "term", "Glitch Art": "glitch", "Cyberpunk": "neon", "Retro-futurism": "orbit",
  "Neumorphism": "emboss", "Glassmorphism": "glass", "Liquid Glass": "lens", "Claymorphism": "clay", "Chrome / Liquid Metal": "chrome", "3D Clay / Toy": "clay",
  "Grainy Gradients": "aura", "Gradient Mesh / Aura": "aura",
  "Bento Grid": "bento", "Dark SaaS": "beam", "Blueprint / Technical": "blueprint", "Industrial Minimal": "hazard", "Tech-noir": "scan", "Soft UI Pastel": "emboss",
  "Neo-grotesk Minimal": "hair", "Kinetic Typography": "echo", "Future Medieval": "frame", "Micrographics": "micro", "Blotch": "blot", "Type Collage": "collage",
  "Data-art": "bars", "Corporate Memphis": "blob", "Hand-drawn Doodle": "doodle", "Naive Design": "naive", "Kawaii": "kawaii", "Isometric": "iso",
  "Western / Americana": "badge", "Gothic / Occult": "sigil",
  "Risograph": "riso", "Halftone Print": "halftone", "Photocopy / Xerox": "xerox", "Sticker / Badge": "badge",
  "Editorial Serif": "masthead", "Grid-heavy Swiss Revival": "grid", "Newspaper / Broadsheet": "columns", "Dark Luxury": "lux",
  "Japandi / Quiet Minimal": "enso", "Organic / Biophilic": "leaf", "Folk / Elemental Folk": "folk", "Cut-paper": "torn", "Scrapbook / Collage": "tape",
  "Brutalism": "raw", "Neo-brutalism": "neo", "Anti-design": "anti", "Acid Graphics": "acid", "Maximalism": "max", "Tropical / Y2K Bubble": "bubble",
};
const PICKS = new Set(["Swiss Style", "Bauhaus", "Art Deco", "Memphis", "Psychedelic", "Y2K", "Vaporwave", "Pixel Art", "ASCII / Terminal", "Liquid Glass", "Grainy Gradients", "Blueprint / Technical",
  "Kinetic Typography", "Future Medieval", "Risograph", "Halftone Print", "Editorial Serif", "Dark Luxury", "Hand-drawn Doodle", "Kawaii", "Cut-paper", "Japandi / Quiet Minimal", "Neo-brutalism", "Acid Graphics"]);
// child nodes each figure needs (most motifs are gradients on the figure and its pseudo-elements)
const FIG_KIDS = { shapes: 3, confetti: 5, orbs: 3, collage: 4, bubble: 4, aero: 3, anti: 4, max: 4, tape: 3, glass: 2, clay: 3, bars: 9, material: 3, bento: 5, kawaii: 3, folk: 3, torn: 2, naive: 3, neo: 2, wedge: 2 };
const DOODLE = `<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M38 132c8-30 30-52 58-56s52 14 54 40-22 46-50 44-42-24-30-44 40-18 46 2"/><path d="M150 46l8-16M164 60l16-6M136 38l-2-18"/><path d="M30 64c10-6 20 4 12 12s-18-2-12-12z"/></svg>`;

const SPRITE = ["..X.....X..", "...X...X...", "..XXXXXXX..", ".XX.XXX.XX.", "XXXXXXXXXXX", "X.XXXXXXX.X", "X.X.....X.X", "...XX.XX..."];
const SPRITE_SHADOW = SPRITE.flatMap((row, y) => [...row].map((c, x) => (c === "X" ? `${x * 14}px ${y * 14}px 0 var(--pp)` : null))).filter(Boolean).join(",");
const hexes = (s) => (String(s).match(/#[0-9a-f]{6}\b/gi) || []);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export default {
  id: "styles",
  mount(sec, atlas) {
    const { stats } = atlas;
    const N = atlas.styles.length;
    const fams = families(atlas);
    const styles = atlas.styles.map((s, idx) => {
      const sk = SKINS[s.name] || SKINS[HOME];
      const t = sk.tokens, f = skinFonts(s.name) || skinFonts(HOME);
      const accent = hexes(t["--title-shadow"])[0] || t["--pop"];
      return { ...s, idx, sk, t, f, accent, fig: FIG[s.name] || "grid" };
    });
    const byName = new Map(styles.map((s) => [s.name, s]));

    sec.innerHTML = `
      <header class="open styles-head wrapx">
        <h2 class="open-h" aria-label="${stats.styles} named styles.">
          <span class="open-l" aria-hidden="true"><span>${stats.styles} <em>named</em></span></span>
          <span class="open-l open-r" aria-hidden="true"><span><span class="styles-h-word">styles.</span></span></span>
        </h2>
        <div class="open-foot"><p class="open-lede">“Historic and colourful” gets you the average. Swiss Style gets you Swiss Style. Wear one: this whole page changes clothes.</p><p class="styles-h-set" aria-hidden="true">set in Anybody</p></div>
      </header>
      <div class="styles-chips wrapx" role="toolbar" aria-label="Filter by family">
        <button type="button" class="styles-chip is-on" aria-pressed="true" data-fam="" data-cursor="Pick">${SHORT ? `Picks <small>${PICKS.size}</small>` : `All <small>${N}</small>`}</button>
        ${fams.map((f) => `<button type="button" class="styles-chip" aria-pressed="false" data-fam="${f.family}" data-cursor="Pick">${esc(f.name)} <small>${f.count}</small></button>`).join("")}
      </div>
      <div class="styles-wall">
        <div class="styles-hud" aria-hidden="true">
          <p class="styles-hud-n"><b class="styles-hud-i">01</b> / <span class="styles-hud-of">${N}</span></p>
          <p class="styles-hud-name"></p>
          <p class="hint styles-hud-keys"><span><b>Drag</b> the wall</span><span class="hint-fine"><b>Click</b> the middle one to wear it</span><span class="hint-touch"><b>Tap</b> the middle one to wear it</span></p>
        </div>
      </div>
      <div class="styles-fit wrapx"></div>
      <div class="styles-panel wrapx" aria-live="polite">
        <div class="styles-p-id">
          <p class="styles-p-n"><b class="styles-p-i">01</b><span class="styles-p-of">/ ${N}</span></p>
          <h3 class="styles-p-name"></h3>
          <p class="styles-p-fam"></p>
          <p class="styles-p-note"></p>
          <div class="styles-tape" aria-hidden="true"><i></i><i></i><i></i></div>
          <p class="styles-p-hex"></p>
        </div>
        <div class="styles-p-say">
          <p class="styles-p-k">Say it:</p>
          <p class="styles-p-words"></p>
          <button type="button" class="styles-copy" data-cursor="Copy" data-rb-keys><span class="styles-copy-t">Copy</span></button>
          <dl class="styles-p-fit">
            <div><dt>Fits:</dt><dd class="styles-p-fits"></dd></div>
            <div><dt>Avoid:</dt><dd class="styles-p-avoid"></dd></div>
          </dl>
        </div>
        <div class="styles-p-marks">
          <p class="styles-p-k">Marks</p>
          <ol class="styles-p-ml"></ol>
          <p class="styles-p-k styles-p-k--live">See it live</p>
          <ul class="styles-p-ex"></ul>
        </div>
      </div>
      <p class="styles-foot wrapx">High slop risk means agents fall into this style by themselves. Its page says how to do it well.</p>`;

    const $ = (s) => sec.querySelector(s);
    const ribbonEl = $(".styles-wall");
    const hud = { i: $(".styles-hud-i"), of: $(".styles-hud-of"), name: $(".styles-hud-name") };

    // ---------------------------------------------------------------- posters
    const cards = [], titles = [];
    const splitName = (name) => {
      if (name.includes(" / ")) { const [a, b] = name.split(" / "); return [a + " /", b]; }
      const w = name.split(" ");
      if (name.length <= 11 || w.length === 1) return [name];
      let best = 1, bestD = 1e9;
      for (let k = 1; k < w.length; k++) { const d = Math.abs(w.slice(0, k).join(" ").length - w.slice(k).join(" ").length); if (d < bestD) { bestD = d; best = k; } }
      return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
    };
    function poster(s) {
      const { t, f } = s;
      const card = document.createElement("article");
      card.className = `styles-card styles-L-${s.family} styles-is-${s.fig}`;
      card.dataset.style = s.name;
      card.style.cssText = [
        `--pk:${t["--k"]}`, `--pk2:${t["--k2"]}`, `--pb:${t["--b"]}`, `--pb2:${t["--b2"]}`, `--pp:${t["--pop"]}`, `--pon:${t["--on-pop"]}`, `--pa:${s.accent}`,
        `--pf:${t["--display"]}`, `--pm:${t["--mono"]}`, `--pw:${f.displayWeight}`, `--pt:${t["--display-transform"]}`,
        `--psh:${t["--title-shadow"]}`, `--ptex:${t["--motif"]}`, `--pr:${t["--radius"]}`,
      ].join(";");
      const kids = FIG_KIDS[s.fig] || 0;
      const lines = splitName(s.name);
      card.innerHTML = `
        <div class="styles-bg" aria-hidden="true"></div>
        <div class="styles-shader" aria-hidden="true"></div>
        <div class="styles-fig" aria-hidden="true">${s.fig === "doodle" ? DOODLE : ""}${s.fig === "term" ? `<pre>&gt; taste --style ascii\n&gt; loading ${N} styles\n[##########] ok\n&gt; _</pre>` : ""}${s.fig === "echo" ? `<b>${"TYPE ".repeat(3)}</b><b>${"TYPE ".repeat(3)}</b><b>${"TYPE ".repeat(3)}</b>` : ""}${s.fig === "collage" ? "<i>T</i><i>Y</i><i>P</i><i>E</i>" : s.fig === "pixel" ? `<i style="box-shadow:${SPRITE_SHADOW}"></i>` : "<i></i>".repeat(kids)}</div>
        <header class="styles-meta"><span>${pad2(s.idx + 1)}/${N}</span><span>${esc(familyName(s.family))}</span></header>
        <h3 class="styles-name rb-split">${lines.map((l) => `<span class="styles-name-l">${esc(l)}</span>`).join("")}</h3>
        <p class="styles-say">${esc(s.words)}</p>
        <footer class="styles-pfoot">
          <span class="styles-sw" aria-label="Palette ${esc(t["--k"])}, ${esc(t["--b"])}, ${esc(t["--pop"])}"><i></i><i></i><i></i></span>
          <span class="styles-slop" data-risk="${s.slop}">slop ${s.slop}</span>
          <button type="button" class="styles-wear" data-wall-nodrag data-cursor="Wear" title="Tokens, type and corners. Nothing else changes."><span>Wear it</span></button>
        </footer>`;
      cards[s.idx] = card;
      titles[s.idx] = card.querySelector(".styles-name");
      return card;
    }
    styles.forEach(poster);

    // ---------------------------------------------------------------- lazy fonts per batch, then fit the titles
    const asked = new Set();
    const fitted = new Map();
    // titles are measured on a canvas: no layout reads, so it is safe while the ribbon moves
    const ctx = document.createElement("canvas").getContext("2d");
    const caseOf = (s, txt) => { const t = s.t["--display-transform"]; return t === "uppercase" ? txt.toUpperCase() : t === "lowercase" ? txt.toLowerCase() : txt; };
    function fit(list) {
      const avail = cardWidth(innerWidth) - PAD * 2;
      for (const s of list) {
        ctx.font = `${s.name === HOME ? 860 : s.f.displayWeight} 100px ${s.t["--display"]}`;
        let w = 1;
        const ls = titles[s.idx].querySelectorAll(".styles-name-l");
        for (const l of ls) w = Math.max(w, ctx.measureText(caseOf(s, l.textContent)).width);
        if (s.name === HOME) w *= 0.62; // Anybody at wdth 62 on the poster; the canvas only knows wdth 100
        const px = Math.min(ls.length > 1 ? 74 : 112, Math.floor((avail / w) * 100 * 0.97));
        if (fitted.get(s.idx) !== px) { copiesOf(s).forEach((c) => { c.querySelector(".styles-name").style.fontSize = px + "px"; }); fitted.set(s.idx, px); }
      }
    }
    function loadBatch(list) {
      const fresh = list.filter((s) => !asked.has(s.idx));
      if (!fresh.length) return;
      fresh.forEach((s) => asked.add(s.idx));
      const fam = new Map();
      for (const s of fresh) {
        const f = s.f;
        for (const [name, w, spec] of [[f.display, f.displayWeight, f.displaySpec], [f.body, f.bodyWeight, f.bodySpec]]) {
          if (!spec || EMBEDDED.has(name) || fullFamilies.has(name)) continue;
          const key = name + "|" + w;
          if (!fam.has(key)) fam.set(key, { name, w, q: spec.includes("@") ? `${name.replace(/ /g, "+")}:wght@${w}` : name.replace(/ /g, "+") });
        }
      }
      fit(fresh);
      if (!fam.size) return;
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = `https://fonts.googleapis.com/css2?${[...fam.values()].map((x) => "family=" + x.q).join("&")}&text=${encodeURIComponent(ASCII)}&display=swap`;
      l.onload = () => Promise.allSettled([...fam.values()].map((x) => document.fonts.load(`${x.w} 40px "${x.name}"`, "Aa"))).then(() => fit(fresh));
      document.head.append(l);
    }
    // a poster can be on the wall several times (the wall repeats to stay endless)
    const copiesOf = (s) => [...sec.querySelectorAll(`.styles-card[data-style="${CSS.escape(s.name)}"]`)];
    const onScreen = () => (ribbon ? ribbon.visible().map((k) => list[k]).filter(Boolean) : list.slice(0, 12));
    const near = (i, r = 5) => { const out = []; for (let k = -r; k <= r; k++) out.push(list[(i + k + list.length * 3) % list.length]); return [...new Set(out)]; };

    // ---------------------------------------------------------------- ribbon, filters, panel
    let lazyT = 0;
    let held = false; // while the page reflows into a new skin the wall slides under us: keep what is being shown
    // Touch devices start with a wall of picks; a family chip still brings all of that family.
    const picks = SHORT ? styles.filter((s) => PICKS.has(s.name)) : styles;
    let list = picks.slice(), ribbon = null, active = "", focusedIdx = 0, inView = false;
    const panel = {
      i: $(".styles-p-i"), of: $(".styles-p-of"), name: $(".styles-p-name"), fam: $(".styles-p-fam"), note: $(".styles-p-note"),
      tape: [...sec.querySelectorAll(".styles-tape i")], hex: $(".styles-p-hex"), words: $(".styles-p-words"), fits: $(".styles-p-fits"),
      avoid: $(".styles-p-avoid"), marks: $(".styles-p-ml"), ex: $(".styles-p-ex"), copy: $(".styles-copy"), copyT: $(".styles-copy-t"),
    };
    const hWord = $(".styles-h-word"), hSet = $(".styles-h-set");

    // what the fitting room needs to dress a page: the poster's variables and its figure
    const dressed = new Map();
    const dress = (s) => { if (!dressed.has(s)) { const c = cards[s.idx]; dressed.set(s, { name: s.name, fig: s.fig, vars: c.style.cssText, kids: c.querySelector(".styles-fig").innerHTML }); } return dressed.get(s); };
    const fitting = mountFitting($(".styles-fit"), { onWear: (n, btn) => toggleWear(byName.get(n), btn) });
    function showPanel(s, k) {
      fitting.show(dress(s));
      panel.i.textContent = pad2(k + 1);
      panel.of.textContent = `/ ${pad2(list.length)}`;
      panel.name.textContent = s.name;
      panel.fam.innerHTML = `${esc(familyName(s.family))} <span class="styles-p-risk" data-risk="${s.slop}">slop risk ${s.slop}</span>`;
      panel.note.textContent = s.sk.note || "";
      [s.t["--k"], s.t["--b"], s.t["--pop"]].forEach((c, n) => { panel.tape[n].style.background = c; });
      panel.hex.textContent = `${s.t["--k"]} · ${s.t["--b"]} · ${s.t["--pop"]}`.toUpperCase();
      panel.fits.textContent = s.fits.join(", ");
      panel.avoid.textContent = s.avoid;
      panel.marks.innerHTML = s.marks.map((m) => `<li>${esc(m)}</li>`).join("");
      panel.ex.innerHTML = (s.examples || []).slice(0, 3).map((e) => `<li><a href="${esc(e.url)}" target="_blank" rel="noopener" data-cursor="Open"><span>${esc(e.title)}</span><small>${esc(e.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</small><i aria-hidden="true">↗</i></a></li>`).join("");
    }
    let wordsTw = null;
    function typeWords(s) {
      wordsTw?.kill();
      if (reduced) { panel.words.textContent = s.words; return; }
      wordsTw = gsap.to(panel.words, { duration: Math.min(0.9, 0.25 + s.words.length / 220), scrambleText: { text: s.words, chars: "lowerCase", speed: 1.2, revealDelay: 0.1 }, ease: "none" });
    }
    function setHeadWord(s) {
      hWord.style.fontFamily = `${s.t["--display"]}`;
      hWord.style.fontWeight = s.f.displayWeight;
      hWord.style.fontVariationSettings = s.name === HOME ? "" : "normal";
      hWord.style.textTransform = s.t["--display-transform"] === "none" ? "none" : s.t["--display-transform"];
      hSet.textContent = `Set in ${s.f.display}, from ${s.name}`;
      // keep the word on one line whatever the face is
      hWord.style.fontSize = "";
      const line = hWord.closest(".open-l");
      requestAnimationFrame(() => { const r = line.clientWidth / Math.max(1, hWord.scrollWidth); if (r < 1) hWord.style.fontSize = (r * 0.98).toFixed(3) + "em"; });
    }

    function build() {
      ribbon = createWall(ribbonEl, {
        items: list, label: `${list.length} styles`,
        size: () => ({ w: cardWidth(innerWidth), h: cardHeight(innerWidth), gap: 26 }),
        render: (s, k, copy) => {
          if (!copy) return cards[s.idx];
          const c = cards[s.idx].cloneNode(true);
          c.classList.remove("is-lit", "is-worn");
          return c;
        },
        onFocus(k) {
          const s = list[k];
          if (!s || held) return;
          focusedIdx = s.idx;
          douse();
          panel.i.textContent = pad2(k + 1);
          panel.name.textContent = s.name;
          hud.i.textContent = pad2(k + 1); hud.name.textContent = s.name;
          // the rest waits until the wall slows down: fonts, fitting and the sheet
          clearTimeout(lazyT);
          lazyT = setTimeout(() => { showPanel(s, k); loadBatch(onScreen()); }, 160);
        },
        onSettle(k, cardEl) {
          const s = list[k];
          if (!s || held) return;
          clearTimeout(lazyT); showPanel(s, k); loadBatch(onScreen());
          typeWords(s);
          setHeadWord(s);
          preloadSoon(s);
          ignite(s, cardEl);
        },
        onSelect(k, cardEl) { const s = list[k]; if (s) toggleWear(s, cardEl.querySelector(".styles-wear")); },
      });
      hud.of.textContent = list.length;
    }

    // S04: chips swap the wall's posters
    const chips = [...sec.querySelectorAll(".styles-chip")];
    function filter(fam, { focusIdx = null } = {}) {
      const next = fam ? styles.filter((s) => s.family === fam) : picks.slice();
      active = fam;
      chips.forEach((c) => { const on = c.dataset.fam === fam; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", String(on)); });
      douse();
      list = next;
      ribbon.setItems(next);
      hud.of.textContent = next.length;
      const k = focusIdx == null ? 0 : Math.max(0, next.findIndex((s) => s.idx === focusIdx));
      ribbon.focus(k, false);
      loadBatch(onScreen());
      syncWear();
    }
    chips.forEach((c) => c.addEventListener("click", () => { if (c.dataset.fam !== active) filter(c.dataset.fam); }));

    // search and the index menu send { kind: "style", index } with an index into atlas.styles
    addEventListener("atlas:focus", (e) => {
      const d = e.detail || {};
      if (d.kind !== "style" || d.index == null) return;
      const s = styles[d.index];
      if (!s) return;
      const r = ribbonEl.getBoundingClientRect();
      const bring = () => {
        let k = list.findIndex((x) => x.idx === s.idx);
        if (k < 0) { filter(picks.includes(s) ? "" : s.family, { focusIdx: s.idx }); k = list.indexOf(s); }
        ribbon.focus(k);
      };
      if (r.bottom < 0 || r.top > innerHeight) lenis.scrollTo(ribbonEl, { offset: -Math.max(0, (innerHeight - r.height) / 2), duration: 1.2, onComplete: bring });
      else bring();
    });

    // ---------------------------------------------------------------- S05 copy
    let copyT = 0;
    panel.copy.addEventListener("click", async () => {
      const s = styles[focusedIdx];
      try { await navigator.clipboard.writeText(s.words); } catch {
        const ta = document.createElement("textarea"); ta.value = s.words; ta.style.cssText = "position:fixed;opacity:0"; document.body.append(ta); ta.select();
        try { document.execCommand("copy"); } catch {} ta.remove();
      }
      clearTimeout(copyT);
      panel.copy.classList.add("is-done");
      if (reduced) panel.copyT.textContent = "Copied";
      else gsap.to(panel.copyT, { duration: 0.35, scrambleText: { text: "Copied", chars: "upperCase", speed: 1 } });
      copyT = setTimeout(() => {
        panel.copy.classList.remove("is-done");
        if (reduced) panel.copyT.textContent = "Copy";
        else gsap.to(panel.copyT, { duration: 0.3, scrambleText: { text: "Copy", chars: "lowerCase", speed: 1 } });
      }, 1000);
    });

    // ---------------------------------------------------------------- S02 wear it
    let preT = 0;
    function preloadSoon(s) { clearTimeout(preT); preT = setTimeout(() => preloadSkin(s.name), 500); }
    function syncWear() {
      const w = worn();
      sec.classList.toggle("is-wearing", !!w);
      for (const s of styles) {
        const on = s.name === w || (!w && s.name === HOME);
        const label = on ? (w ? "Take it off" : "Home") : w && s.name === HOME ? "Take it off" : "Wear it";
        for (const c of [cards[s.idx], ...copiesOf(s)]) {
          const b = c.querySelector(".styles-wear span");
          if (b.textContent !== label) b.textContent = label;
          c.classList.toggle("is-worn", on);
        }
      }
    }
    sec.addEventListener("click", (e) => {
      const b = e.target.closest(".styles-wear");
      if (!b) return;
      e.stopPropagation();
      const s = byName.get(b.closest("[data-style]")?.dataset.style);
      if (s) toggleWear(s, b);
    });
    function toggleWear(s, btn) {
      const w = worn();
      douse();
      if (s.name === HOME || s.name === w) { if (w) takeOff({ to: btn }); return; }
      wearStyle(s.name, { from: btn });
    }
    addEventListener("atlas:skin", () => {
      // the page reflows in the new type: hold the wall on the poster it shows until ScrollTrigger has caught up
      const keep = list.findIndex((s) => s.idx === focusedIdx);
      held = true;
      ribbon.lockScroll(true);
      let t = 0;
      const done = () => { clearTimeout(t); ScrollTrigger.removeEventListener("refresh", done); requestAnimationFrame(() => { ribbon.lockScroll(false); held = false; if (keep >= 0) ribbon.focus(keep, false); }); };
      ScrollTrigger.addEventListener("refresh", done);
      t = setTimeout(done, 3000);
      syncWear();
      requestAnimationFrame(() => fit(list.filter((s) => asked.has(s.idx))));
      // the poster under the reader lights up again once the page has changed clothes
      setTimeout(() => { if (settledStyle && styles[focusedIdx] === settledStyle) ignite(settledStyle); }, 1100);
    });

    // ---------------------------------------------------------------- S03 ignite
    let lit = null, settledStyle = null;
    let litCard = null;
    function ignite(s, cardEl = litCard) {
      settledStyle = s; litCard = cardEl;
      const recipe = RECIPE[s.name];
      if (SHORT || !recipe || !inView || !cardEl || lit?.card === cardEl || document.documentElement.classList.contains("skin-vt")) return;
      douse();
      const card = cardEl, host = card.querySelector(".styles-shader");
      const opts = { speed: 0.8 };
      if (recipe === "glitch") opts.texture = textCanvas(s.name.split(" ")[0].toUpperCase(), { w: 1024, h: 1024, font: `900 260px ${s.t["--display"]}` });
      if (recipe === "aura") {
        const pal = [...hexes(s.marks.join(" ")), s.t["--pop"], s.t["--b"], s.t["--k"]];
        const c = [pal[0], pal[1], pal[2] ?? pal[0], s.name === "Grainy Gradients" ? pal[2] : pal[3] ?? pal[1], pal[1]].map(rgb);
        opts.uniforms = { C0: c[3], C1: c[1], C2: c[2], C3: c[0], C4: c[4], SHAPE: s.name === "Grainy Gradients" ? 0 : 1 };
      }
      const t = tile(host, recipe, opts);
      card.classList.add("is-lit");
      lit = { s, t, card };
    }
    function douse() {
      if (!lit) return;
      const { t, card } = lit;
      lit = null;
      card.classList.remove("is-lit");
      setTimeout(() => t.dispose(), 160);
    }

    // ---------------------------------------------------------------- mount
    build();
    new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView) { loadBatch(onScreen()); if (settledStyle && styles[focusedIdx] === settledStyle) ignite(settledStyle); }
      else douse();
    }, { rootMargin: "-8% 0px" }).observe(ribbonEl);
    // the first posters' fonts as the section approaches
    new IntersectionObserver(([en], io) => { if (en.isIntersecting) { loadBatch(near(0, 6)); io.disconnect(); } }, { rootMargin: "120% 0px" }).observe(sec);
    document.fonts?.ready.then(() => fit(list.filter((s) => asked.has(s.idx))));
    let rt = 0;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => fit(list.filter((s) => asked.has(s.idx))), 150); });
    syncWear();

    opening(sec.querySelector(".open"));
  },
};
