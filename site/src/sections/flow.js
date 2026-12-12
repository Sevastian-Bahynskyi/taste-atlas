// Flow: one page, built in front of you. A single object goes through the five steps while the section is pinned:
// a sketch draws itself, a named style inks over it, the sketch lines turn into real elements and effects land one
// at a time, a picked nav snaps into its slot, then checks mark the page and a hold ships it. Each step ends with the
// visitor's yes (a pick, a button, a hold); plain scrolling takes sensible defaults. States are discrete and played
// as short timed transitions, so the only scrubbed work is the sketch drawing itself.
import "./flow.css";
import { gsap, ScrollTrigger, lenis, reduced } from "../lib/motion.js";
import thinks from "../data/thinks.json";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

const STEPS = [
  { w: "Sketch", line: "Sections first, one line each.", yes: "Looks right" },
  { w: "Style", line: "Three named styles. Pick one.", yes: "This one" },
  { w: "Build", line: "Plain first. Effects one at a time.", yes: "Keep it" },
  { w: "Nav", line: "Three running navs. Tap one into the page.", yes: "This one" },
  { w: "Ship", line: "Audit, polish, one review. Then your hold.", yes: null },
];
const SHIPPED = { w: "Shipped", line: "Live. Nothing went out without your yes." };
const FX = ["+ type with a voice", "+ a texture with a job", "+ numbers that count", "+ a stamp that lands"];
const FX_AT = [2.3, 2.45, 2.6, 2.75];
const STYLES = [
  { k: "swiss", name: "Swiss Style", sw: ["#ffffff", "#111111", "#E30613"] },
  { k: "brut", name: "Neo-brutalism", sw: ["#FFDC58", "#000000", "#FF90E8"] },
  { k: "edit", name: "Editorial Serif", sw: ["#FAF7F0", "#111111", "#B3261E"] },
];
const NAVS = [{ k: "pill", name: "Floating pill" }, { k: "word", name: "Big wordmark" }, { k: "index", name: "Index button" }];
const DEF_STYLE = "swiss", DEF_NAV = "word";
const CARDS = [{ n: 1204, t: "1,204", l: "studios paid" }, { n: 3, t: "3 days", l: "to paid, on average" }, { n: 9, t: "€9", l: "a month, one plan" }];
const FONTS = "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&family=Archivo+Black&family=Space+Grotesk:wght@400;500;700&family=Instrument+Serif:ital@0;1&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap";

const letters = (s) => s.split("|").map((ln) => ln.split(" ").map((w) => `<span class="flow-hw">${[...w].map((c) => `<i>${c}</i>`).join("")}</span>`).join(" ")).join("<br>");
const navHTML = (k) => k === "pill"
  ? `<div class="flow-nv flow-nv-pill"><span><b>TW</b><i>Product</i><i>Pricing</i><em>Start</em></span></div>`
  : k === "word"
    ? `<div class="flow-nv flow-nv-word"><b>TIDEWATER</b><i>Menu</i></div>`
    : k === "index"
      ? `<div class="flow-nv flow-nv-index"><b>Tidewater</b><span>Index <u></u></span></div>`
      : `<div class="flow-nv flow-nv-plain"><b>Tidewater</b><span><i>Product</i><i>Pricing</i><i>Log in</i></span><em>Start</em></div>`;

// One copy of the page. Two copies are stacked so a new style can ink over the old one.
const skin = (cls) => `
  <div class="flow-skin flow-tok ${cls}" data-style="">
    <div class="flow-tex"></div>
    <div class="flow-g">
      <div class="flow-el flow-nav" data-sk="nav" data-o="0"><div class="flow-real">${["", ...NAVS.map((n) => n.k)].map((k) => `<div class="flow-slot" data-k="${k}">${navHTML(k)}</div>`).join("")}</div><svg class="flow-sk"></svg></div>
      <div class="flow-hero">
        <div class="flow-el flow-h" data-sk="head" data-o="1"><p class="flow-real">${letters("Invoices that|get paid.")}</p><svg class="flow-sk"></svg></div>
        <div class="flow-el flow-sub" data-sk="text" data-o="2"><p class="flow-real">Send it Monday. Paid by Friday. For studios of two to twenty.</p><svg class="flow-sk"></svg></div>
        <div class="flow-el flow-btn" data-sk="btn" data-o="3"><span class="flow-real">Send an invoice</span><svg class="flow-sk"></svg></div>
      </div>
      <div class="flow-el flow-inv" data-sk="img" data-o="4"><div class="flow-real">
        <span class="flow-inv-h"><b>Invoice 0412</b><i>Mila Studio</i></span>
        <span class="flow-inv-d">Due Friday, 14 Mar</span>
        <span class="flow-inv-a">€4,200</span>
        <span class="flow-inv-r"><i></i><i></i><i></i></span>
        <span class="flow-stamp">Paid</span>
      </div><svg class="flow-sk"></svg></div>
      <div class="flow-cards">${CARDS.map((c, i) => `<div class="flow-el flow-card" data-sk="card" data-o="${5 + i}"><div class="flow-real"><b data-n="${c.n}">${c.t}</b><span>${c.l}</span></div><svg class="flow-sk"></svg></div>`).join("")}</div>
    </div>
  </div>`;

export default {
  id: "flow",
  mount(el) {
    const words = [...STEPS, SHIPPED];
    el.innerHTML = `
      <div class="flow-head wrapx">
        <h2 class="flow-title kick">Five steps.<br>No skips.</h2>
        <p class="flow-lede">One page, built in front of you. Each step ends with your yes.</p>
      </div>
      <ol class="sr">${thinks.flow.map((s) => `<li>Step ${s.n}, ${esc(s.name)}: ${esc(s.line)}</li>`).join("")}</ol>
      <div class="flow-pin">
        <div class="flow-in wrapx">
          <div class="flow-word" aria-hidden="true">${words.map((s, i) => `<span class="flow-wd" data-i="${i}" data-line="${esc(s.line)}">${[...s.w.toUpperCase()].map((c) => `<b>${c}</b>`).join("")}</span>`).join("")}</div>
          <p class="flow-line" aria-live="polite">${STEPS[0].line}</p>
          <div class="flow-ctls">
            ${STEPS.map((s, i) => `<div class="flow-ctl" data-i="${i}">
              ${i === 1 ? `<div class="flow-chips" role="group" aria-label="Pick a style">${STYLES.map((t) => `<button type="button" class="flow-chip" data-k="${t.k}" aria-pressed="false"><span class="flow-chip-n flow-tok" data-style="${t.k}">${t.name}</span><span class="flow-chip-sw" aria-hidden="true">${t.sw.map((c) => `<i style="background:${c}"></i>`).join("")}</span></button>`).join("")}</div>` : ""}
              ${s.yes ? `<button type="button" class="flow-yes" data-i="${i}"><span>${s.yes}</span>${ARROW}</button>` : `
              <button type="button" class="flow-hold"><span class="flow-hold-fill"></span><span class="flow-hold-t">Hold to ship</span><span class="flow-hold-done">${TICK}<span>Shipped</span></span></button>`}
            </div>`).join("")}
          </div>
          <div class="flow-stage">
            <div class="flow-url" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span></span></div>
            <div class="flow-pg" data-nav="" role="img" aria-label="A landing page for an invoicing app, built step by step">
              <div class="flow-pgw">
                ${skin("is-base")}${skin("is-top")}
                <div class="flow-ink" aria-hidden="true"></div>
                <svg class="flow-marks flow-tok" data-style="" aria-hidden="true"></svg>
                <div class="flow-opts flow-tok" data-style="">
                  ${NAVS.map((n) => `<button type="button" class="flow-opt" data-k="${n.k}"><span class="flow-opt-n">${n.name}</span><span class="flow-opt-b">${navHTML(n.k)}</span></button>`).join("")}
                </div>
              </div>
              <svg class="flow-trace" aria-hidden="true"><rect pathLength="1"/></svg>
              <div class="flow-wave" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="flow-gate wrapx">
        <p class="flow-gate-l kick">Your pick is the gate.</p>
        <p class="flow-gate-b">The agent does not grade its own work, and a Claude judge does not stand in for you.</p>
      </div>`;

    // The three style faces load only as the section gets near.
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      loadFaces();
    }, { rootMargin: "1600px 0px" });
    io.observe(el);

    run(el);
  },
};

/* ------------------------------------------------------------ the style faces */
// Every face that lands in document.fonts makes the browser lay out all the text on the page again. Through a
// stylesheet link a dozen faces arrived one by one while How it thinks scrolled past, each costing a frame. They
// are loaded off the document and added together, so the page re-lays out once. Latin only: the mock is English.
async function loadFaces() {
  try {
    const css = await (await fetch(FONTS)).text();
    const faces = [];
    for (const [, body] of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
      const get = (k) => (body.match(new RegExp(`${k}:\\s*([^;]+);`)) || [])[1]?.trim();
      const range = get("unicode-range") || "", fam = get("font-family")?.replace(/['"]/g, ""), src = get("src");
      if (!fam || !src || (range && !/U\+0000-00FF/i.test(range))) continue;
      faces.push(new FontFace(fam, src, { style: get("font-style") || "normal", weight: get("font-weight") || "400", display: "swap", ...(range ? { unicodeRange: range } : {}) }));
    }
    if (!faces.length) throw new Error("no faces");
    await Promise.all(faces.map((f) => f.load()));
    // That one re-layout waits for the page to rest (no scroll for a moment), and never longer than 4 s.
    let quiet = 0;
    const add = () => { removeEventListener("scroll", wait); clearTimeout(quiet); clearTimeout(cap); faces.forEach((f) => document.fonts.add(f)); };
    const wait = () => { clearTimeout(quiet); quiet = setTimeout(add, 260); };
    const cap = setTimeout(add, 4000);
    addEventListener("scroll", wait, { passive: true }); wait();
  } catch {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS; document.head.appendChild(l);
  }
}

/* ------------------------------------------------------------ rough pencil geometry */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f1 = (n) => Math.round(n * 10) / 10;
function rect(x, y, w, h, R, j) {
  const p = (v) => f1(v + (R() * 2 - 1) * j);
  const pts = [[x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  let d = `M${p(x - j)} ${p(y)}`, px = x, py = y;
  for (const [qx, qy] of pts) { d += ` Q${p((px + qx) / 2)} ${p((py + qy) / 2)} ${p(qx)} ${p(qy)}`; px = qx; py = qy; }
  return d + ` L${p(x + Math.min(w * 0.2, 18))} ${p(y + 1)}`;
}
function scrib(x0, x1, y, a, R) {
  const step = 8 + R() * 5;
  let d = `M${f1(x0)} ${f1(y + (R() - 0.5) * 2)}`, up = 1;
  for (let x = x0; x < x1 - 1; x += step) {
    const nx = Math.min(x + step, x1);
    d += ` Q${f1((x + nx) / 2)} ${f1(y - up * a * (0.6 + R() * 0.7))} ${f1(nx)} ${f1(y + (R() - 0.5) * 1.6)}`; up = -up;
  }
  return d;
}
function zig(x, y, w, h, s) { let d = `M${f1(x)} ${f1(y + h)}`; for (let k = 1; x + k * s <= x + w + 0.1; k++) d += ` L${f1(x + k * s)} ${f1(k % 2 ? y : y + h)}`; return d; }

// Paths for one element's sketch at its pixel size; hatch is the style's accent fill, shown only once inked.
function sketch(kind, w, h, seed) {
  const R = rng(seed), P = [], H = [];
  const box = (j = 1.6) => { P.push(["", rect(2, 2, w - 4, h - 4, R, j)]); };
  if (kind === "nav") {
    box(1.2);
    P.push(["t", scrib(12, 12 + Math.min(90, w * 0.14), h / 2, 3, R)]);
    for (let k = 0; k < 3; k++) { const x = w * 0.42 + k * w * 0.1; P.push(["", scrib(x, x + w * 0.06, h / 2, 1.6, R)]); }
    P.push(["", rect(w - 12 - w * 0.1, h * 0.26, w * 0.1, h * 0.48, R, 1)]);
  } else if (kind === "head") {
    const lh = h / 2;
    P.push(["t", scrib(4, w * 0.94, lh * 0.55, Math.max(3, lh * 0.12), R)]);
    P.push(["t", scrib(4, w * 0.62, lh * 1.5, Math.max(3, lh * 0.12), R)]);
  } else if (kind === "text") {
    P.push(["", scrib(2, w * 0.96, h * 0.3, 1.8, R)]); P.push(["", scrib(2, w * 0.66, h * 0.76, 1.8, R)]);
  } else if (kind === "btn") {
    box(1.2); P.push(["", scrib(w * 0.2, w * 0.8, h / 2, 1.8, R)]);
    H.push(zig(5, 5, w - 10, h - 10, 4.5));
  } else if (kind === "img") {
    box(2); P.push(["", `M${f1(6)} ${f1(6)} L${f1(w - 6 + (R() - 0.5) * 4)} ${f1(h - 6)}`]); P.push(["", `M${f1(w - 6)} ${f1(6)} L${f1(6 + (R() - 0.5) * 4)} ${f1(h - 6)}`]);
    H.push(zig(w * 0.06, h * 0.72, w * 0.36, h * 0.16, 5));
  } else if (kind === "card") {
    box(1.6);
    P.push(["t", scrib(w * 0.1, w * 0.1 + Math.min(w * 0.5, 120), h * 0.38, 3.2, R)]);
    P.push(["", scrib(w * 0.1, w * 0.1 + Math.min(w * 0.7, 160), h * 0.72, 1.6, R)]);
  }
  return P.map(([c, d]) => `<path class="flow-p${c ? " is-" + c : ""}" pathLength="1" d="${d}"/>`).join("")
    + H.map((d) => `<path class="flow-hatch" d="${d}"/>`).join("");
}

/* ------------------------------------------------------------ the film */
function run(el) {
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
  const pin = $(".flow-pin"), stage = $(".flow-stage"), pg = $(".flow-pg"), pgw = $(".flow-pgw");
  const base = $(".flow-skin.is-base"), top = $(".flow-skin.is-top"), ink = $(".flow-ink");
  const opts = $(".flow-opts"), optEls = $$(".flow-opt"), marks = $(".flow-marks");
  const line = $(".flow-line"), wds = $$(".flow-wd"), ctls = $$(".flow-ctl"), chips = $$(".flow-chip");
  const url = $(".flow-url span"), wave = $(".flow-wave"), trace = $(".flow-trace rect");
  const phone = matchMedia("(max-width: 760px)");

  const S = { step: -1, word: -1, style: "", chosenStyle: "", built: false, fx: 0, nav: "", chosenNav: "", opts: false, checks: false, shipped: false, p: -1 };
  let size = { w: 0, h: 0 }, st = null, wipe = null;

  /* sketch geometry and fitted words, measured only on mount and resize */
  const measure = () => {
    const w = pgw.offsetWidth, h = pgw.offsetHeight;
    if (!w || !h) return;
    const sameSize = w === size.w && h === size.h;
    size = { w, h };
    if (!sameSize) {
      const bEls = [...base.querySelectorAll(".flow-el")], tEls = [...top.querySelectorAll(".flow-el")];
      bEls.forEach((e, i) => {
        const ew = e.offsetWidth, eh = e.offsetHeight;
        const svg = sketch(e.dataset.sk, ew, eh, 7 + i * 31);
        for (const x of [e, tEls[i]]) {
          const s = x.querySelector(".flow-sk");
          s.setAttribute("viewBox", `0 0 ${ew} ${eh}`); s.innerHTML = svg;
          x.style.setProperty("--w", ew + "px");
        }
      });
      sketchPaths = [base, top].map((k) => [...k.querySelectorAll(".flow-p")]);
      drawSketch(lastDraw);
      const r = pg.querySelector(".flow-trace");
      r.setAttribute("viewBox", `0 0 ${pg.offsetWidth} ${pg.offsetHeight}`);
      trace.setAttribute("x", 1.5); trace.setAttribute("y", 1.5); trace.setAttribute("width", pg.offsetWidth - 3); trace.setAttribute("height", pg.offsetHeight - 3);
      trace.setAttribute("rx", parseFloat(getComputedStyle(pg).borderTopLeftRadius) || 14);
      buildMarks();
    }
    fitWords();
  };
  const fitWords = () => {
    if (reduced) return;
    const col = $(".flow-word").offsetWidth;
    if (!col) return;
    for (const w of wds) {
      w.style.fontSize = ""; w.style.setProperty("--wd", 100);
      const w100 = w.scrollWidth;
      let wd = Math.max(50, Math.min(150, (100 * col) / w100));
      w.style.setProperty("--wd", wd.toFixed(1));
      const got = w.scrollWidth;
      if (got > col) { wd = Math.max(50, wd * (col / got)); w.style.setProperty("--wd", wd.toFixed(1)); }
      const fin = w.scrollWidth;
      if (fin > col + 1) w.style.fontSize = `calc(var(--fs) * ${(col / fin).toFixed(3)})`;
    }
  };

  /* marks of the check round: two ticks and an alignment fix, drawn in the page's own pixel space */
  let markPaths = [];
  const buildMarks = () => {
    const pr = pgw.getBoundingClientRect();
    const rel = (s) => { const r = base.querySelector(s).getBoundingClientRect(); return { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height }; };
    const hd = rel(".flow-h"), bt = rel(".flow-btn"), c3 = rel(".flow-card:nth-child(3)"), c2 = rel(".flow-card:nth-child(2)");
    const R = rng(99);
    const tick = (x, y, s) => `M${f1(x)} ${f1(y)} q${f1(s * 0.2)} ${f1(s * 0.25)} ${f1(s * 0.4)} ${f1(s * 0.5)} q${f1(s * 0.3)} ${f1(-s * 0.7)} ${f1(s * 0.75)} ${f1(-s * 1.05)}`;
    const hx = Math.min(hd.x + hd.w * 0.98, size.w - 40);
    const ty = c2.y - 10, x3 = c3.x + c3.w * 0.5;
    const d = [
      tick(hx, hd.y + hd.h * 0.2, Math.max(18, hd.h * 0.32)),
      tick(bt.x + bt.w + 14, bt.y + bt.h * 0.3, Math.max(16, bt.h * 0.55)),
      // the bracket over the card row and a caret where the third card sits low
      `M${f1(c2.x)} ${f1(ty + 4)} L${f1(c2.x + (R() - 0.5) * 2)} ${f1(ty)} L${f1(c3.x + c3.w)} ${f1(ty + (R() - 0.5) * 2)} L${f1(c3.x + c3.w)} ${f1(ty + 4)}`,
      `M${f1(x3 - 10)} ${f1(ty - 14)} L${f1(x3)} ${f1(ty - 4)} L${f1(x3 + 10)} ${f1(ty - 14)}`,
    ];
    marks.setAttribute("viewBox", `0 0 ${size.w} ${size.h}`);
    marks.innerHTML = d.map((p) => `<path pathLength="1" d="${p}"/>`).join("");
    markPaths = [...marks.querySelectorAll("path")];
    gsap.set(markPaths, { strokeDashoffset: S.checks ? 0 : 1 });
  };

  /* the sketch draws itself (scrubbed): path i of n draws over its own slice of v, written straight to style */
  let sketchPaths = [[], []], lastDraw = 0;
  const drawSketch = (v) => {
    lastDraw = v;
    for (const list of sketchPaths) {
      const n = list.length;
      list.forEach((path, i) => {
        const a = (i / n) * 0.62, t = Math.max(0, Math.min(1, (v - a) / 0.38));
        path.style.strokeDashoffset = (1 - t).toFixed(3);
        path.style.opacity = t > 0 ? "" : "0"; // an undrawn path still shows its round cap as a dot
      });
    }
  };

  /* step word, line and controls */
  const lettersOf = (i) => [...wds[i].children];
  const setWord = (i, instant) => {
    if (i === S.word) return;
    const prev = S.word; S.word = i;
    wds.forEach((w, k) => w.classList.toggle("is-on", k === i));
    if (instant || prev < 0) { gsap.set(wds.flatMap((_, k) => lettersOf(k)), { yPercent: 110 }); gsap.set(lettersOf(i), { yPercent: 0 }); return; }
    const down = i < prev && i !== 5 && prev !== 5;
    gsap.to(lettersOf(prev), { yPercent: down ? 110 : -110, duration: 0.32, stagger: 0.022, ease: "inOut", overwrite: true });
    gsap.fromTo(lettersOf(i), { yPercent: down ? -110 : 110 }, { yPercent: 0, duration: 0.6, stagger: 0.035, delay: 0.12, ease: "out", overwrite: true });
  };
  let lineText = STEPS[0].line;
  const setLine = (t) => {
    if (t === lineText) return; lineText = t;
    gsap.to(line, { autoAlpha: 0, y: -6, duration: 0.14, ease: "inOut", overwrite: true, onComplete: () => {
      line.textContent = t; gsap.fromTo(line, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: "out" });
    } });
  };
  const setStep = (i) => {
    if (i === S.step) return;
    S.step = i;
    ctls.forEach((c, k) => {
      c.classList.toggle("is-on", k === i);
      c.toggleAttribute("inert", k !== i);
      if (k === i) gsap.fromTo(c.children, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.06, delay: 0.15, ease: "out", overwrite: true });
    });
    el.dataset.step = i;
  };

  /* style: the new style inks over the page from where it was picked */
  const setStyle = (k, origin) => {
    if (k === S.style) return;
    S.style = k;
    opts.dataset.style = k; marks.dataset.style = k;
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.k === k)));
    if (wipe) wipe.progress(1);
    const { w, h } = size;
    const o = origin || (phone.matches ? { x: w / 2, y: h } : { x: 0, y: h * 0.5 });
    const r = Math.hypot(Math.max(o.x, w - o.x), Math.max(o.y, h - o.y)) + 4;
    top.dataset.style = k;
    const acc = STYLES.find((s) => s.k === k)?.sw[2] || "#f1eee6";
    gsap.set(ink, { width: r * 2, height: r * 2, x: o.x - r, y: o.y - r, "--acc": acc, scale: 0, autoAlpha: 1 });
    wipe = gsap.timeline({ onComplete: () => { base.dataset.style = k; gsap.set(top, { autoAlpha: 0, clipPath: "none" }); gsap.set(ink, { autoAlpha: 0 }); wipe = null; } })
      .set(top, { autoAlpha: 1 })
      .fromTo(top, { clipPath: `circle(0px at ${o.x}px ${o.y}px)` }, { clipPath: `circle(${r}px at ${o.x}px ${o.y}px)`, duration: reduced ? 0 : 0.95, ease: "inOut" }, 0)
      .to(ink, { scale: 1, duration: reduced ? 0 : 0.95, ease: "inOut" }, 0)
      .to(ink, { autoAlpha: 0, duration: reduced ? 0 : 0.34, ease: "power2.in" }, reduced ? 0 : 0.36); // gone before the ring reaches the far edge
  };

  /* build: each sketch outline is swept into its real element by one pen edge */
  const elsAll = () => $$(".flow-el:not(.flow-h)");
  const setBuilt = (b, instant) => {
    if (b === S.built) return;
    S.built = b; pg.classList.toggle("is-built", b);
    const t = elsAll();
    gsap.to(t, { "--q": b ? 1 : 0, duration: instant || reduced ? 0 : b ? 0.6 : 0.3, ease: "inOut", overwrite: true,
      delay: (i, e) => (instant || !b ? 0 : +e.dataset.o * 0.07) });
  };

  /* effects, one at a time */
  const setFx = (n, instant) => {
    if (n === S.fx) return;
    const prev = S.fx; S.fx = n;
    for (let k = 1; k <= 4; k++) pg.classList.toggle("fx" + k, n >= k);
    if (n < prev || instant || reduced) { if (n >= 3) countTo(true); return; }
    for (let k = prev + 1; k <= n; k++) land(k);
  };
  const countTo = (instant) => {
    $$(".flow-card b").forEach((b) => {
      const n = +b.dataset.n, fmt = (v) => (n > 999 ? Math.round(v).toLocaleString("en") : n === 3 ? Math.round(v) + " days" : "€" + Math.round(v));
      if (instant) { b.textContent = fmt(n); return; }
      const o = { v: 0 }; gsap.to(o, { v: n, duration: 0.9, ease: "out", onUpdate: () => { b.textContent = fmt(o.v); } });
    });
  };
  const land = (k) => {
    if (k === 1) gsap.fromTo($$(".flow-h i"), { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, stagger: { each: 0.018, from: "start" }, ease: "out", overwrite: true });
    if (k === 2) gsap.fromTo($$(".flow-tex"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "inOut", clearProps: "clipPath" });
    if (k === 3) countTo(false);
    if (k === 4) {
      gsap.fromTo($$(".flow-stamp"), { scale: 2.4, autoAlpha: 0, rotation: -24 }, { scale: 1, autoAlpha: 1, rotation: -11, duration: 0.42, ease: "power4.in", overwrite: true });
      gsap.fromTo(pgw, { x: 0, y: 0 }, { keyframes: [{ x: -3, y: 2, duration: 0.05 }, { x: 2, y: -1, duration: 0.05 }, { x: 0, y: 0, duration: 0.12 }], delay: 0.42, ease: "out" });
    }
  };

  /* nav: three running options over the page; the picked one snaps into its slot */
  const setOpts = (on) => {
    if (on === S.opts) return;
    S.opts = on; opts.classList.toggle("is-on", on);
    optEls.forEach((o) => o.toggleAttribute("disabled", !on));
    if (on) {
      gsap.fromTo(opts, { autoAlpha: 0, "--scrim": 1 }, { autoAlpha: 1, duration: 0.25, overwrite: true });
      gsap.set(el.querySelectorAll(".flow-opt-n"), { autoAlpha: 1 }); gsap.set(el.querySelectorAll(".flow-opt-b"), { clearProps: "transform" });
      gsap.fromTo(optEls, { y: 40, autoAlpha: 0, rotation: (i) => (i - 1) * 2 }, { y: 0, x: 0, scale: 1, autoAlpha: 1, rotation: 0, duration: reduced ? 0 : 0.6, stagger: 0.08, ease: "snap", overwrite: true });
    } else gsap.to(opts, { autoAlpha: 0, duration: 0.2, overwrite: true });
  };
  const setNav = (k) => {
    if (k === S.nav) return;
    S.nav = k;
    const chosen = optEls.find((o) => o.dataset.k === k);
    optEls.forEach((o) => o.classList.toggle("is-pick", o === chosen));
    if (!k) { pg.dataset.nav = ""; return; }
    if (!S.opts || reduced) {
      pg.dataset.nav = k;
      if (!reduced) gsap.fromTo($$(`.flow-slot[data-k="${k}"]`), { yPercent: -60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "snap", clearProps: "all" });
      return;
    }
    // Flip the chosen strip's nav box onto the slot, drop the others.
    const box = chosen.querySelector(".flow-opt-b"), slot = base.querySelector(".flow-nav");
    const a = box.getBoundingClientRect(), b = slot.getBoundingClientRect();
    S.opts = false; opts.classList.remove("is-on"); optEls.forEach((o) => o.setAttribute("disabled", ""));
    const others = optEls.filter((o) => o !== chosen);
    const tl = gsap.timeline({ onComplete: () => {
      pg.dataset.nav = k;
      gsap.set(opts, { autoAlpha: 0 }); gsap.set(box, { clearProps: "transform" });
      gsap.fromTo(pgw.querySelectorAll(".flow-g"), { y: 0 }, { keyframes: [{ y: 5, duration: 0.07 }, { y: 0, duration: 0.3, ease: "snap" }] });
    } });
    tl.to(others, { y: (i) => 90 + i * 30, rotation: (i) => (i ? 7 : -7), autoAlpha: 0, duration: 0.42, ease: "power2.in" }, 0)
      .to(chosen.querySelector(".flow-opt-n"), { autoAlpha: 0, duration: 0.15 }, 0)
      .to(opts, { "--scrim": 0, duration: 0.5 }, 0.1)
      .to(box, { x: b.left - a.left, y: b.top - a.top, scaleX: b.width / a.width, scaleY: b.height / a.height, transformOrigin: "0 0", duration: 0.55, ease: "snap" }, 0.08);
  };

  /* check round */
  const setChecks = (on, instant) => {
    if (on === S.checks) return;
    S.checks = on;
    if (!on) { gsap.to(markPaths, { strokeDashoffset: 1, duration: 0.2, overwrite: true, onComplete: () => pg.classList.remove("is-marks") }); pg.classList.remove("is-fixed"); return; }
    pg.classList.add("is-marks");
    gsap.to(markPaths, { strokeDashoffset: 0, duration: instant || reduced ? 0 : 0.4, stagger: instant || reduced ? 0 : 0.28, delay: instant ? 0 : 0.25, ease: "inOut", overwrite: true,
      onComplete: () => pg.classList.add("is-fixed") });
  };

  /* hold to ship and the finish */
  const ship = () => {
    if (S.shipped) return; S.shipped = true;
    pg.classList.add("is-shipped"); el.classList.add("is-shipped");
    gsap.set(pgw, { scale: 1 }); gsap.to(trace, { opacity: 0, duration: 0.6, delay: 0.5 });
    setWord(5); setLine(SHIPPED.line);
    gsap.to(markPaths, { strokeDashoffset: -1, duration: 0.35, ease: "inOut", overwrite: true, onComplete: () => pg.classList.remove("is-marks") });
    if (reduced) { url.textContent = "tidewater.app"; return; }
    gsap.timeline()
      .to(pgw, { scale: 1.035, duration: 0.16, ease: "out" })
      .to(pgw, { scale: 1, duration: 0.7, ease: "snap" })
      .fromTo(wave, { scale: 1, autoAlpha: 1 }, { scale: 1.16, autoAlpha: 0, duration: 0.9, ease: "out" }, 0.05)
      .to({ n: 0 }, { n: 13, duration: 0.5, ease: "none", onUpdate() { url.textContent = "tidewater.app".slice(0, Math.round(this.targets()[0].n)); } }, 0.35);
  };
  const unship = () => {
    if (!S.shipped) return; S.shipped = false;
    pg.classList.remove("is-shipped"); el.classList.remove("is-shipped"); url.textContent = "";
    hold.reset(); gsap.set(trace, { opacity: 1 });
    if (S.checks) { gsap.set(markPaths, { strokeDashoffset: 0 }); pg.classList.add("is-marks"); }
  };
  const hold = holdButton(el, { progress: (p) => {
    pg.style.setProperty("--hp", p.toFixed(4));
    gsap.set(pgw, { scale: 1 - 0.03 * p });
    trace.style.strokeDashoffset = (1 - p).toFixed(4);
  }, done: ship });

  /* state as a function of pin progress p (0..5) */
  const apply = (p) => {
    S.p = p;
    const step = Math.max(0, Math.min(4, Math.floor(p)));
    if (p < 4) unship();
    setStep(step);
    if (!S.shipped) setWord(step);
    const wantStyle = p < 1 ? "" : S.chosenStyle || (p >= 1.55 ? DEF_STYLE : "");
    setStyle(wantStyle);
    setBuilt(p >= 2.05);
    setFx(FX_AT.filter((a) => p >= a).length);
    if (p < 3) S.chosenNav = "";
    const wantNav = p < 3 ? "" : S.chosenNav || (p >= 3.6 ? DEF_NAV : "");
    setNav(wantNav);
    if (!wantNav) setOpts(p >= 3 && p < 4);
    setChecks(p >= 4.05);
    if (!S.shipped) setLine(step === 2 && S.fx ? FX[S.fx - 1] : STEPS[step].line);
  };

  /* the visitor's yes */
  const goto = (t) => { if (!st) return; lenis.scrollTo(st.start + (st.end - st.start) * (t / 5), { duration: 1.2, easing: (x) => 1 - Math.pow(1 - x, 3) }); };
  chips.forEach((c) => c.addEventListener("click", () => {
    S.chosenStyle = c.dataset.k;
    if (reduced) { setStyle(c.dataset.k); return; }
    const a = c.getBoundingClientRect(), b = pgw.getBoundingClientRect();
    const o = { x: Math.max(0, Math.min(b.width, a.left + a.width / 2 - b.left)), y: Math.max(0, Math.min(b.height, a.top + a.height / 2 - b.top)) };
    if (S.p >= 1) setStyle(c.dataset.k, o);
  }));
  optEls.forEach((o) => o.addEventListener("click", () => { S.chosenNav = o.dataset.k; if (S.p >= 3) setNav(o.dataset.k); }));
  $$(".flow-yes").forEach((y) => y.addEventListener("click", () => {
    const i = +y.dataset.i;
    if (i === 1 && !S.chosenStyle) { S.chosenStyle = S.style || DEF_STYLE; setStyle(S.chosenStyle); }
    if (i === 3 && !S.chosenNav) { S.chosenNav = DEF_NAV; setNav(DEF_NAV); }
    goto(i === 2 ? 3.08 : i + 1.08);
  }));

  new ResizeObserver(() => requestAnimationFrame(measure)).observe(pg);
  document.fonts?.ready.then(() => { size = { w: 0, h: 0 }; measure(); });
  measure();

  if (reduced) {
    // Calm version: no pin, no film. The finished page sits next to the five steps; picks and the hold still work.
    el.classList.add("is-still");
    S.chosenStyle = DEF_STYLE; S.style = DEF_STYLE; base.dataset.style = top.dataset.style = DEF_STYLE; opts.dataset.style = marks.dataset.style = DEF_STYLE;
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.k === DEF_STYLE)));
    ctls.forEach((c) => c.removeAttribute("inert"));
    S.p = 4.5; drawSketch(1); setBuilt(true, true); setFx(4, true); S.nav = DEF_NAV; pg.dataset.nav = DEF_NAV; setChecks(true, true);
    return;
  }

  gsap.set(top, { autoAlpha: 0 }); gsap.set(opts, { autoAlpha: 0 }); gsap.set(ink, { autoAlpha: 0 });
  optEls.forEach((o) => o.setAttribute("disabled", ""));
  ctls.forEach((c) => c.setAttribute("inert", ""));

  st = ScrollTrigger.create({
    trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * 4.8), pin: true, anticipatePin: 1,
    onUpdate: (s) => apply(s.progress * 5),
    onRefresh: (s) => apply(s.progress * 5),
  });
  window.__flowST = st;
  // The sketch draws itself as the page arrives and through the first half of step one.
  ScrollTrigger.create({
    trigger: pin, start: "top 65%", end: () => "+=" + Math.round(innerHeight * (0.65 + 0.5 * 0.96)), scrub: 0.4,
    animation: gsap.timeline().to({}, { duration: 1, onUpdate() { drawSketch(this.progress()); } }),
  });
  apply(0);
}

/* ------------------------------------------------------------ hold to ship */
function holdButton(el, { progress, done }) {
  const btn = el.querySelector(".flow-hold"), fill = el.querySelector(".flow-hold-fill");
  const tick = el.querySelector(".flow-hold-done path");
  const st = { p: 0 };
  let tw = null, finished = false;
  const paint = () => { fill.style.setProperty("--p", st.p.toFixed(4)); progress(st.p); };
  gsap.set(tick, { strokeDasharray: 1, strokeDashoffset: 1, attr: { pathLength: 1 } });
  const start = () => {
    if (finished) return;
    btn.classList.add("is-holding");
    tw?.kill();
    tw = gsap.to(st, { p: 1, duration: reduced ? 0.01 : 1.1 * (1 - st.p), ease: "none", onUpdate: paint, onComplete: finish });
  };
  const cancel = () => {
    if (finished) return;
    btn.classList.remove("is-holding");
    tw?.kill();
    tw = gsap.to(st, { p: 0, duration: 0.25 * st.p + 0.05, ease: "out", onUpdate: paint });
  };
  const finish = () => {
    finished = true; btn.classList.remove("is-holding"); btn.classList.add("is-done");
    gsap.to(tick, { strokeDashoffset: 0, duration: reduced ? 0 : 0.35, ease: "out", delay: 0.05 });
    done();
  };
  btn.addEventListener("pointerdown", (e) => { if (e.button) return; btn.setPointerCapture?.(e.pointerId); start(); });
  btn.addEventListener("pointerup", cancel);
  btn.addEventListener("pointercancel", cancel);
  btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } });
  btn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") cancel(); });
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  return { reset: () => { finished = false; tw?.kill(); st.p = 0; paint(); btn.classList.remove("is-done", "is-holding"); gsap.set(tick, { strokeDashoffset: 1 }); } };
}
