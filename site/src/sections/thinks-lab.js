// How it thinks, part two: the problem picker. The same app screen, broken before and taking the atlas's moves
// after, split by a line you drag. It lives inside #thinks.
import { gsap, reduced } from "../lib/motion.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* ====================================================================== A08 problem picker */

// Each move in problems.md maps to one visible change on the sample card.
const MOVE_KEYS = [
  [/product working|live demo/, "live", "Live demo in the hero"],
  [/gesture/, "gesture", "One gesture"],
  [/scroll story/, "story", "A story in steps"],
  [/fewer words/, "fewer", "One concrete line"],
  [/name a style/, "style", "Named style: Kinetic"],
  [/2 \+ 1 palette/, "palette", "2 + 1"],
  [/real typeface/, "type", "Anybody + Geist Mono"],
  [/signature element/, "sig", "Signature list"],
  [/imagery or a textured/, "tex", "Texture, not flat"],
  [/third colour on what's pressed|third colour only/, "third", "Lime on the action only"],
  [/^a texture/, "tex", "Grain and dither"],
  [/light and depth/, "light", "Light and depth"],
  [/motion on one/, "motion", "Motion on one thing"],
  [/index navigation/, "index", "Index rows"],
  [/accordions/, "acc", "Accordion, real content"],
  [/pinned story/, "pinned", "Pinned, three beats"],
  [/tabs or a segmented/, "tabs", "Segmented switch"],
  [/say what happens/, "label", "The label says what happens"],
  [/state on the button/, "state", "State on the button"],
  [/move it to the thumb/, "thumb", "Thumb zone"],
  [/sticky CTA/, "sticky", "Sticky, footer absorbs"],
  [/native components/, "native", "Native first"],
  [/haptics/, "hapt", "Haptic tick"],
  [/springs/, "spring", "Springs, not fades"],
  [/shared-element|shared element/, "shared", "Shared element"],
  [/press feedback/, "press", "Press: scale .97"],
  [/sheets that push/, "sheet", "Sheet pushes the page"],
  [/skeletons/, "skel", "Skeleton in the final layout"],
  [/optimistic/, "opt", "Optimistic: paid, now"],
  [/progress that can't/, "prog", "Progress never goes back"],
  [/something to look at/, "prev", "A live preview"],
  [/delta against/, "delta", "Delta vs a baseline"],
  [/rolling digits/, "roll", "Rolling digits"],
  [/sparkline/, "spark", "Sparkline"],
  [/one big number/, "big", "One big number"],
  [/morphing navigation/, "mnav", "Morphing nav"],
  [/unusual list/, "ulist", "Rows widen sideways"],
  [/footer reveal/, "foot", "Footer reveal"],
  [/3D carousel/, "carousel", "Cards in depth"],
  [/liquid-metal/, "liquid", "Liquid-metal mark"],
  [/background with a job/, "bgjob", "Background with a job"],
  [/game made of the page/, "game", "A game made of the page"],
  [/one sentence/, "sentence", "One sentence + the fix"],
  [/error in place/, "err", "Error in place, with the fix"],
];
const keyOf = (m) => MOVE_KEYS.find(([re]) => re.test(m)) ?? [null, "motion", m];

// Small pictures for the tiles: an icon on a tinted block, so every tile has an image, not a grey slab.
const IMG = {
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/><path d="M8 14h2M12 14h2M16 14h0M8 17h2"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12.5" rx="2.5"/><path d="M3 10.5h18M6.5 15h4"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/></svg>',
};
const TILES = [
  ["cal", "Recurring invoices", "Bill the same client every month, untouched.", "12 active"],
  ["card", "Card and bank", "Paid by card, by bank, or by link.", "3 methods"],
  ["bell", "Late reminders", "Polite, then firm, then a phone call.", "2 due"],
];
const INVOICES = [["Mila Studio", "€ 2,400", "Paid", "MS"], ["Oskar & Co", "€ 860", "Due Fri", "OC"], ["North Print", "€ 1,150", "Draft", "NP"]];

/** The sample screen: an invoicing app, the same content in both the before and the after. */
function card(cls = "") {
  return `
    <div class="thinks-p-card ${cls}" aria-hidden="true">
      <div class="thinks-p-bg"></div>
      <div class="thinks-p-marq"><span>Paid · Paid · Paid · Paid · Paid · Paid · Paid · Paid · Paid · Paid · Paid · Paid ·</span></div>
      <div class="thinks-p-prog"><i></i></div>
      <nav class="thinks-p-nav"><b class="thinks-p-logo">Tidewater</b><span class="thinks-p-links"><i>Product</i><i>Pricing</i><i>Log in</i></span></nav>
      <div class="thinks-p-hero">
        <div class="thinks-p-rail"><i></i><i></i><i></i></div>
        <h4 class="thinks-p-h">Invoices that get paid.</h4>
        <p class="thinks-p-p">The all-in-one invoicing platform that helps small studios get paid faster with powerful features.</p>
        <div class="thinks-p-live"><span>Invoice total</span><b class="thinks-p-live-v">€ 2,400</b><i class="thinks-p-live-track"><i></i></i></div>
        <div class="thinks-p-num"><b class="thinks-p-n"><span class="thinks-p-n-static">1,204</span><span class="thinks-p-n-roll"></span></b><span class="thinks-p-n-l">studios paid this month</span>
          <em class="thinks-p-delta">+18 % vs Oct</em><svg class="thinks-p-spark" viewBox="0 0 100 30"><path pathLength="1" d="M0 24 L12 20 L24 22 L36 14 L48 16 L60 9 L72 12 L84 5 L100 3"/></svg></div>
        <div class="thinks-p-cta"><span class="thinks-p-btn"><span class="thinks-p-btn-t">Get started</span><i class="thinks-p-spin"></i>${TICK}</span><span class="thinks-p-swipe"><i></i><span>Slide to send</span></span></div>
      </div>
      <div class="thinks-p-seg"><i class="is-on">Invoices</i><i>Clients</i><i>Reports</i></div>
      <ul class="thinks-p-list">
        ${TILES.map(([img, t, d, n], i) => `<li><i class="thinks-p-img" data-img="${img}">${IMG[img]}</i><b>0${i + 1}</b><span>${t}</span><em>${d}</em><small>${n}</small><i class="thinks-p-tog${i === 1 ? " is-on" : ""}"></i></li>`).join("")}
      </ul>
      <div class="thinks-p-detail">
        <i class="thinks-p-img" data-img="card">${IMG.card}</i><span class="thinks-p-detail-t">Card and bank</span><em>Paid by card, by bank, or by link.</em>
        <div class="thinks-p-detail-more"><p><span>Visa ···· 4242</span><b>Default</b></p><p><span>SEPA · Nordea</span><b>On</b></p><p><span>Pay by link</span><b>On</b></p><span class="thinks-p-detail-btn">Add a method</span></div>
      </div>
      <div class="thinks-p-toast">${TICK}<span>Invoice 0142 · paid</span></div>
      <div class="thinks-p-carousel">${INVOICES.map(([c, v, st, ini]) => `<i><u class="thinks-p-img thinks-p-ava">${ini}</u><b>${c}</b><span>${v}</span><em>${st}</em></i>`).join("")}</div>
      <div class="thinks-p-preview"><b class="thinks-p-pv-h">Invoice 0142</b><span>Mila Studio</span><p><span>Design sprint</span><span>€ 1,800</span></p><p><span>Copy edits</span><span>€ 600</span></p><p class="thinks-p-pv-t"><span>Total</span><span>€ 2,400</span></p></div>
      <div class="thinks-p-field"><span>Email</span><b>mila@studio</b><em>Missing “.com”. <u>Add it</u></em></div>
      <div class="thinks-p-sheet"><i></i><b>Send invoice 0142</b><span>To Mila Studio · € 2,400</span><span class="thinks-p-sheet-b">Send now</span></div>
      <div class="thinks-p-skel">
        <div class="thinks-p-sk-nav"><i></i><i></i><i></i><i></i></div>
        <div class="thinks-p-sk-hero"><i></i><i></i><i></i><i></i></div>
        <div class="thinks-p-sk-list">${"<div><i></i><i></i><i></i></div>".repeat(3)}</div>
      </div>
      <div class="thinks-p-wait"><i></i><span>Loading…</span></div>
      <div class="thinks-p-ball"></div>
      <div class="thinks-p-sentence"><p>This invoice was deleted a minute ago.</p><span>Restore it</span></div>
      <div class="thinks-p-footer"><b>TIDEWATER</b></div>
      <div class="thinks-p-sticky"><span>Ready when you are</span><span class="thinks-p-sticky-b">Get paid</span></div>
    </div>`;
}

export function mountProblems(root, problems) {
  root.innerHTML = `
    <div class="thinks-p-left">
      <h3 class="thinks-p-title kick">Start from the problem.</h3>
      <p class="thinks-p-body">Name what is wrong. The same screen, before and after the atlas's moves.</p>
      <ol class="thinks-p-probs" role="list">
        ${problems.map((p, i) => `<li><button type="button" class="thinks-p-prob" data-i="${i}" aria-pressed="false" data-cursor="Fix it"><span class="thinks-p-q">“${esc(p.problem)}”</span><small>${p.moves.length}</small></button></li>`).join("")}
      </ol>
    </div>
    <div class="thinks-p-right">
      <p class="thinks-p-cmp" aria-hidden="true"><span class="thinks-p-cmp-b">Before</span><span class="thinks-p-cmp-h">Drag to compare</span><span class="thinks-p-cmp-a">After</span></p>
      <div class="thinks-p-stage" style="--split: 100%">
        ${card("thinks-p-after")}
        ${card("thinks-p-before is-before")}
        <span class="thinks-p-split" role="slider" tabindex="0" aria-label="Before and after. Arrow keys move the line." aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" data-cursor="Drag"><i></i></span>
      </div>
      <div class="thinks-p-moves">
        <p class="thinks-p-moves-h"><span class="label">Moves, not a fix</span><span class="thinks-p-count label"></span></p>
        <ol class="thinks-p-mlist" aria-live="polite"></ol>
        <p class="thinks-p-pages label"></p>
        <p class="thinks-p-closer">Removing things alone is never the answer.</p>
      </div>
    </div>`;

  const btns = [...root.querySelectorAll(".thinks-p-prob")];
  const stage = root.querySelector(".thinks-p-stage"), splitEl = root.querySelector(".thinks-p-split");
  const cardEl = root.querySelector(".thinks-p-after"), beforeEl = root.querySelector(".thinks-p-before");
  const list = root.querySelector(".thinks-p-mlist"), count = root.querySelector(".thinks-p-count"), pages = root.querySelector(".thinks-p-pages");
  const p = cardEl.querySelector(".thinks-p-p"), btnT = cardEl.querySelector(".thinks-p-btn-t"), h = cardEl.querySelector(".thinks-p-h");
  const roll = cardEl.querySelector(".thinks-p-n-roll");
  roll.innerHTML = [..."1,204"].map((ch) => (ch === "," ? "<i>,</i>" : `<span class="thinks-p-col"><span>${[..."0123456789"].map((d) => `<span>${d}</span>`).join("")}</span></span>`)).join("");
  const strips = [...roll.querySelectorAll(".thinks-p-col > span")];
  const ORIG = { p: p.textContent, btn: btnT.textContent, h: h.textContent };
  let timers = [], cur = -1, loops = [], onScreen = false;
  // a move's loop only ticks while the card is on screen (its CSS loops pause with .is-off)
  const loop = (fn, ms) => loops.push(setInterval(() => { if (onScreen) fn(); }, ms));

  const clear = () => { timers.forEach(clearTimeout); timers = []; loops.forEach(clearInterval); loops = []; };
  const later = (ms, fn) => timers.push(setTimeout(fn, reduced ? 0 : ms));
  const swapText = (node, text) => { if (reduced) { node.textContent = text; return; } gsap.to(node, { duration: 0.5, scrambleText: { text, chars: "lowercase", speed: 1 }, overwrite: true }); };

  /* ---- before / after: one line splits the stage; the before card is clipped to its left side */
  const split = { v: 100 };
  let dragged = false;
  const paintSplit = () => {
    stage.style.setProperty("--split", split.v.toFixed(2) + "%");
    splitEl.setAttribute("aria-valuenow", String(Math.round(split.v)));
    root.classList.toggle("is-b", split.v > 66);
    root.classList.toggle("is-a", split.v < 34);
  };
  const toSplit = (v, dur = 0.8) => gsap.to(split, { v, duration: reduced ? 0 : dur, ease: "inOut", overwrite: true, onUpdate: paintSplit, onComplete: paintSplit });
  const dragTo = (x) => { const r = stage.getBoundingClientRect(); dragged = true; gsap.killTweensOf(split); split.v = clamp(((x - r.left) / r.width) * 100, 0, 100); paintSplit(); };
  splitEl.addEventListener("pointerdown", (e) => { splitEl.setPointerCapture(e.pointerId); root.classList.add("is-drag"); dragTo(e.clientX); });
  splitEl.addEventListener("pointermove", (e) => { if (splitEl.hasPointerCapture(e.pointerId)) dragTo(e.clientX); });
  splitEl.addEventListener("pointerup", () => root.classList.remove("is-drag"));
  // a mouse can grab anywhere on the stage; touch keeps the handle so the page still scrolls
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.target.closest(".thinks-p-split")) return;
    dragTo(e.clientX);
    const mv = (ev) => dragTo(ev.clientX), up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); root.classList.remove("is-drag"); };
    root.classList.add("is-drag");
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  });
  splitEl.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -10 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 10 : 0;
    if (!d) return;
    e.preventDefault(); dragged = true; gsap.killTweensOf(split); split.v = clamp(split.v + d, 0, 100); paintSplit();
  });

  /* ---- shared element: the "Card and bank" tile itself grows into its detail, from where it sits */
  const detail = cardEl.querySelector(".thinks-p-detail"), tile = cardEl.querySelectorAll(".thinks-p-list li")[1];
  const measure = () => {
    let x = 0, y = 0, n = tile;
    while (n && n !== cardEl) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    const cs = getComputedStyle(tile);
    detail.style.cssText = `--x0:${x}px;--y0:${y}px;--w0:${tile.offsetWidth}px;--h0:${tile.offsetHeight}px;--r0:${cs.borderRadius};--bg0:${cs.backgroundColor === "rgba(0, 0, 0, 0)" ? "var(--cl)" : cs.backgroundColor}`;
  };
  new ResizeObserver(() => { if (cardEl.classList.contains("thinks-m-shared")) measure(); }).observe(cardEl);

  const HOOK = {
    fewer: () => swapText(p, "Send invoice 0142. Paid in two days."),
    label: () => swapText(btnT, "Send my first invoice"),
    roll: () => {
      const go = () => { "1204".split("").forEach((d, i) => gsap.fromTo(strips[i], { yPercent: 0 }, { yPercent: -d * 10, duration: reduced ? 0 : 1.2, ease: "out", delay: reduced ? 0 : i * 0.08 })); };
      go(); loop(go, 4200);
    },
    state: () => {
      const b = cardEl.querySelector(".thinks-p-btn");
      const cyc = () => { b.dataset.s = "load"; setTimeout(() => { b.dataset.s = "done"; }, 900); setTimeout(() => { b.dataset.s = ""; }, 2400); };
      cyc(); loop(cyc, 3200);
    },
    story: () => {
      const T = ["Draft it.", "Send it.", "Get paid."]; let k = 0;
      const step = () => { cardEl.dataset.step = k % 3; swapText(h, T[k % 3]); k++; };
      step(); loop(step, 1500);
    },
    pinned: () => { let k = 0; const step = () => { cardEl.dataset.pin = k++ % 3; }; step(); loop(step, 1300); },
    tabs: () => { const tabs = cardEl.querySelectorAll(".thinks-p-seg i"); let k = 0; const step = () => { k = (k + 1) % 3; tabs.forEach((t, i) => t.classList.toggle("is-on", i === k)); cardEl.dataset.tab = k; }; loop(step, 1400); },
    // measured after the class lands, so the tile's box is the one the earlier moves made
    shared: () => requestAnimationFrame(measure),
  };

  function reset() {
    clear();
    cardEl.className = "thinks-p-card thinks-p-after";
    delete cardEl.dataset.step; delete cardEl.dataset.pin; delete cardEl.dataset.tab;
    cardEl.querySelector(".thinks-p-btn").dataset.s = "";
    cardEl.querySelectorAll(".thinks-p-seg i").forEach((t, i) => t.classList.toggle("is-on", i === 0));
    gsap.killTweensOf([p, btnT, h]);
    p.textContent = ORIG.p; btnT.textContent = ORIG.btn; h.textContent = ORIG.h;
  }

  const BEFORE_MS = 1400, WIPE = 0.8, STEP = 1250;
  function pick(i) {
    cur = i;
    btns.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    const pr = problems[i];
    reset();
    beforeEl.dataset.p = i;
    dragged = false;
    // the broken screen first, then the line wipes across to the same screen taking the moves
    gsap.killTweensOf(split); split.v = 100; paintSplit();
    later(BEFORE_MS, () => { if (cur === i && !dragged) toSplit(0, WIPE); });
    list.innerHTML = pr.moves.map((m, k) => `<li class="thinks-p-move"><b>${String(k + 1).padStart(2, "0")}</b><span>${esc(m)}</span><i><i></i></i></li>`).join("");
    pages.textContent = "Opens " + pr.pages.join(" · ");
    const items = [...list.children];
    const t0 = BEFORE_MS + WIPE * 1000;
    pr.moves.forEach((m, k) => {
      later(t0 + k * STEP, () => {
        if (cur !== i) return;
        const [, key] = keyOf(m);
        cardEl.classList.add("thinks-m-" + key);
        HOOK[key]?.();
        items.forEach((it, j) => it.classList.toggle("is-now", j === k));
        items[k].classList.add("is-in");
        count.textContent = `${k + 1} / ${pr.moves.length}`;
        if (k === pr.moves.length - 1) later(STEP, () => {
          items.forEach((it) => it.classList.remove("is-now")); root.classList.add("is-done");
          if (!dragged) toSplit(50, 0.9); // rest on the comparison
        });
      });
    });
    root.classList.remove("is-done");
    count.textContent = `0 / ${pr.moves.length}`;
  }

  btns.forEach((b, i) => b.addEventListener("click", () => pick(i)));
  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; pick(1); }
    onScreen = e.isIntersecting;
    cardEl.classList.toggle("is-off", !onScreen); beforeEl.classList.toggle("is-off", !onScreen);
  }, { threshold: 0.25 }).observe(stage);
}
