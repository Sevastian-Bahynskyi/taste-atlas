// How it thinks, part two: A08 problem picker (a sample card takes the atlas's moves one by one) and
// T06 craft lab (the atlas's rules as six toys). Both live inside #thinks.
import { gsap, Draggable, reduced } from "../lib/motion.js";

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

function card() {
  return `
    <div class="thinks-p-card" aria-hidden="true">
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
        <li><b>01</b><span>Recurring invoices</span><em>Bill the same client every month, untouched.</em><i class="thinks-p-tog"></i></li>
        <li><b>02</b><span>Card and bank</span><em>Paid by card, by bank, or by link.</em><i class="thinks-p-tog is-on"></i></li>
        <li><b>03</b><span>Late reminders</span><em>Polite, then firm, then a phone call.</em><i class="thinks-p-tog"></i></li>
      </ul>
      <div class="thinks-p-toast">${TICK}<span>Invoice 0142 · paid</span></div>
      <div class="thinks-p-thumbimg"></div>
      <div class="thinks-p-carousel"><i></i><i></i><i></i></div>
      <div class="thinks-p-preview"><i></i><i></i><i></i><b>€ 2,400</b></div>
      <div class="thinks-p-field"><span>Email</span><b>mila@studio</b><em>Missing “.com”. <u>Add it</u></em></div>
      <div class="thinks-p-sheet"><i></i><b>Send invoice 0142</b><span>To Mila Studio · € 2,400</span></div>
      <div class="thinks-p-skel"><i></i><i></i><i></i><i></i></div>
      <div class="thinks-p-ball"></div>
      <div class="thinks-p-sentence"><p>This invoice was deleted a minute ago.</p><span>Restore it</span></div>
      <div class="thinks-p-footer"><b>TIDEWATER</b></div>
      <div class="thinks-p-sticky"><span>Ready when you are</span><span class="thinks-p-sticky-b">Get paid</span></div>
    </div>`;
}

export function mountProblems(root, problems) {
  root.innerHTML = `
    <div class="thinks-p-left">
      <h3 class="thinks-p-title kick">Start from<br>the problem.</h3>
      <p class="thinks-p-body">Name what is wrong. The atlas offers moves from different rows. Pick one and watch the card take them.</p>
      <ol class="thinks-p-probs" role="list">
        ${problems.map((p, i) => `<li><button type="button" class="thinks-p-prob" data-i="${i}" aria-pressed="false" data-cursor="Fix it"><span class="thinks-p-q">“${esc(p.problem)}”</span><small>${p.moves.length} moves</small></button></li>`).join("")}
      </ol>
    </div>
    <div class="thinks-p-right">
      <div class="thinks-p-stage">${card()}</div>
      <ol class="thinks-p-tags" aria-hidden="true"></ol>
      <div class="thinks-p-moves">
        <p class="thinks-p-moves-h"><span class="label">Moves, not a fix</span><span class="thinks-p-count label"></span></p>
        <ol class="thinks-p-mlist" aria-live="polite"></ol>
        <p class="thinks-p-pages label"></p>
        <p class="thinks-p-closer">Removing things alone is never the answer.</p>
      </div>
    </div>`;

  const btns = [...root.querySelectorAll(".thinks-p-prob")];
  const cardEl = root.querySelector(".thinks-p-card"), list = root.querySelector(".thinks-p-mlist"), count = root.querySelector(".thinks-p-count"), pages = root.querySelector(".thinks-p-pages"), tags = root.querySelector(".thinks-p-tags");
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
  };

  function reset() {
    clear();
    cardEl.className = "thinks-p-card";
    delete cardEl.dataset.step; delete cardEl.dataset.pin; delete cardEl.dataset.tab;
    cardEl.querySelector(".thinks-p-btn").dataset.s = "";
    cardEl.querySelectorAll(".thinks-p-seg i").forEach((t, i) => t.classList.toggle("is-on", i === 0));
    gsap.killTweensOf([p, btnT, h]);
    p.textContent = ORIG.p; btnT.textContent = ORIG.btn; h.textContent = ORIG.h;
    tags.innerHTML = "";
  }

  function pick(i) {
    cur = i;
    btns.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    const pr = problems[i];
    reset();
    if (!reduced) gsap.fromTo(cardEl, { scale: 0.985, opacity: 0.6 }, { scale: 1, opacity: 1, duration: 0.35, ease: "out" });
    list.innerHTML = pr.moves.map((m, k) => `<li class="thinks-p-move"><b>${String(k + 1).padStart(2, "0")}</b><span>${esc(m)}</span><i><i></i></i></li>`).join("");
    pages.textContent = "Opens " + pr.pages.join(" · ");
    const items = [...list.children];
    const STEP = 1250;
    pr.moves.forEach((m, k) => {
      later(350 + k * STEP, () => {
        if (cur !== i) return;
        const [, key, tag] = keyOf(m);
        cardEl.classList.add("thinks-m-" + key);
        HOOK[key]?.();
        items.forEach((it, j) => it.classList.toggle("is-now", j === k));
        items[k].classList.add("is-in");
        count.textContent = `${k + 1} / ${pr.moves.length}`;
        const t = document.createElement("li");
        t.innerHTML = `<b>+</b>${esc(tag)}`;
        tags.append(t);
        if (!reduced) gsap.fromTo(t, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35, ease: "out" });
        if (k === pr.moves.length - 1) later(STEP, () => { items.forEach((it) => it.classList.remove("is-now")); root.classList.add("is-done"); });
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
    cardEl.classList.toggle("is-off", !onScreen);
  }, { threshold: 0.25 }).observe(root.querySelector(".thinks-p-stage"));
}

/* ====================================================================== T06 craft lab */

export function mountLab(root, craft) {
  const by = Object.fromEntries(craft.map((c) => [c.name, c]));
  const cell = (name, cls, body, cap) => `
    <article class="thinks-l-toy ${cls}">
      <header><h4>${esc(name)}</h4><p>${esc(cap)}</p></header>
      <div class="thinks-l-play">${body}</div>
    </article>`;
  root.innerHTML = `
    <div class="thinks-l-head">
      <h3 class="thinks-l-title kick">Craft lab.</h3>
      <p class="thinks-l-body">The rules, as toys. Break them and watch.</p>
    </div>
    <div class="thinks-l-grid">
      ${cell("2 + 1", "thinks-l-21", `
        <div class="thinks-l-21-screen">
          <span class="thinks-l-21-t thinks-l-drop" data-n="title">Quarterly report</span>
          <span class="thinks-l-21-n thinks-l-drop" data-n="number">€ 48,200</span>
          <span class="thinks-l-21-a thinks-l-drop" data-n="link">See every invoice</span>
          <span class="thinks-l-21-b thinks-l-drop" data-n="button">Send it</span>
        </div>
        <div class="thinks-l-21-bar"><span class="thinks-l-sw thinks-l-sw-k" title="Black"></span><span class="thinks-l-sw thinks-l-sw-b" title="Bone"></span><span class="thinks-l-sw-slot"><span class="thinks-l-sw thinks-l-sw-p" tabindex="0" role="button" aria-label="Lime swatch. Drag it onto one thing, or press Enter to place it on the button." data-cursor="Drag"></span></span><span class="thinks-l-21-meter"><b>100</b> / <b>0</b></span></div>
        <p class="thinks-l-msg" aria-live="polite">Drag the third colour onto one thing.</p>`, by["2 + 1"]?.rule ?? "")}
      ${cell("Nested corners", "thinks-l-nc", `
        <div class="thinks-l-nc-box"><div class="thinks-l-nc-out"><div class="thinks-l-nc-in"></div></div></div>
        <div class="thinks-l-nc-ctl">
          <label><span>Gap</span><input type="range" min="0" max="32" step="1" value="12" aria-label="Gap between the cards"></label>
          <code class="thinks-l-nc-f">inner = 28 − 12 = <b>16</b></code>
          <button type="button" class="thinks-l-pill" aria-pressed="false" data-cursor="Break it">Same radius</button>
        </div>`, by["Nested corners"]?.rule ?? "")}
      ${cell("Spacing ruler", "thinks-l-sp", `
        <div class="thinks-l-sp-box">
          <div class="thinks-l-sp-ruler" aria-hidden="true">${[4, 8, 12, 16, 24, 32].map((v, k) => `<i style="--k:${k}" data-v="${v}"><span>${v}</span></i>`).join("")}</div>
          <div class="thinks-l-sp-stack">
            <div class="thinks-l-sp-card">Brief</div><div class="thinks-l-sp-gap" data-g="0"><span class="thinks-l-sp-h" tabindex="0" role="slider" aria-label="Gap one" aria-valuemin="4" aria-valuemax="32" data-cursor="Drag"></span><b>16</b></div>
            <div class="thinks-l-sp-card">Design</div><div class="thinks-l-sp-gap" data-g="1"><span class="thinks-l-sp-h" tabindex="0" role="slider" aria-label="Gap two" aria-valuemin="4" aria-valuemax="32" data-cursor="Drag"></span><b>16</b></div>
            <div class="thinks-l-sp-card">Build</div><div class="thinks-l-sp-gap" data-g="2"><span class="thinks-l-sp-h" tabindex="0" role="slider" aria-label="Gap three" aria-valuemin="4" aria-valuemax="32" data-cursor="Drag"></span><b>16</b></div>
            <div class="thinks-l-sp-card">Ship</div>
          </div>
        </div>
        <p class="thinks-l-msg thinks-l-sp-count" aria-live="polite">Gap sizes on screen: <b>2</b> of 3</p>`, by["Spacing ruler"]?.rule ?? "")}
      ${cell("Press", "thinks-l-pr", `
        <div class="thinks-l-pr-row">
          <div class="thinks-l-pr-col"><button type="button" class="thinks-l-pr-btn" data-w="bad" data-cursor="Press">Open</button><div class="thinks-l-pr-card" data-w="bad">From 0</div><small>Wrong: scale 0</small></div>
          <div class="thinks-l-pr-col"><button type="button" class="thinks-l-pr-btn" data-w="good" data-cursor="Press">Open</button><div class="thinks-l-pr-card" data-w="good">From .95</div><small>Right: .95 + fade</small></div>
        </div>
        <button type="button" class="thinks-l-pill thinks-l-pr-replay" data-cursor="Replay">Replay both</button>`, by["Press"]?.rule ?? "")}
      ${cell("Shake", "thinks-l-sh", `
        <label class="thinks-l-sh-field"><span>Code from the email</span><span class="thinks-l-sh-row"><input inputmode="numeric" maxlength="4" autocomplete="off" placeholder="····" aria-describedby="thinks-l-sh-m"><span class="thinks-l-sh-tick">${TICK}</span></span></label>
        <p class="thinks-l-msg" id="thinks-l-sh-m" aria-live="polite">The code is 2486. Try 1111 first.</p>`, by["Shake"]?.rule ?? "")}
      ${cell("Tick", "thinks-l-tk", `
        <div class="thinks-l-tk-num" aria-live="polite"></div>
        <div class="thinks-l-tk-ctl"><button type="button" class="thinks-l-tk-b" data-d="-1" aria-label="Minus" data-cursor="Hold">−</button><button type="button" class="thinks-l-tk-b" data-d="1" aria-label="Plus" data-cursor="Hold">+</button>
        <button type="button" class="thinks-l-pill" aria-pressed="false" data-cursor="Break it">Jumping</button></div>`, by["Tick"]?.rule ?? "")}
    </div>
    <p class="thinks-l-credit label">Rules from Diego Aranda, Arshan Adili, Dzianis Kravchu. Motion depth: Emil Kowalski's skill.</p>`;

  toy21(root.querySelector(".thinks-l-21"));
  toyCorners(root.querySelector(".thinks-l-nc"));
  toySpacing(root.querySelector(".thinks-l-sp"));
  toyPress(root.querySelector(".thinks-l-pr"));
  toyShake(root.querySelector(".thinks-l-sh"));
  toyTick(root.querySelector(".thinks-l-tk"));
}

function shake(el) {
  if (reduced) return;
  gsap.fromTo(el, { x: 0 }, { keyframes: { x: [0, -9, 8, -6, 4, -2, 0] }, duration: 0.42, ease: "none", clearProps: "x" });
}

function toy21(t) {
  const sw = t.querySelector(".thinks-l-sw-p"), slot = t.querySelector(".thinks-l-sw-slot"), msg = t.querySelector(".thinks-l-msg");
  const meter = t.querySelectorAll(".thinks-l-21-meter b");
  const drops = [...t.querySelectorAll(".thinks-l-drop")];
  let owner = null;
  const setOwner = (d) => {
    drops.forEach((x) => x.classList.toggle("is-pop", x === d));
    owner = d;
    meter[0].textContent = d ? "90" : "100"; meter[1].textContent = d ? "10" : "0";
    t.classList.toggle("is-set", !!d);
    msg.textContent = d ? `Lime is on the ${d.dataset.n}. Everything else stays black and bone.` : "Drag the third colour onto one thing.";
  };
  const home = () => gsap.to(sw, { x: 0, y: 0, duration: reduced ? 0 : 0.6, ease: "snap" });
  const hit = (x, y) => drops.find((d) => { const r = d.getBoundingClientRect(); return x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6; });
  Draggable.create(sw, {
    type: "x,y", zIndexBoost: true,
    onPress() { t.classList.add("is-drag"); },
    onDrag(e) { const d = hit(e.clientX ?? this.pointerX, e.clientY ?? this.pointerY); drops.forEach((x) => x.classList.toggle("is-hover", x === d)); },
    onRelease(e) {
      t.classList.remove("is-drag");
      const d = hit(e.clientX ?? this.pointerX, e.clientY ?? this.pointerY);
      drops.forEach((x) => x.classList.remove("is-hover"));
      if (d && owner && d !== owner) {
        shake(d); msg.textContent = `One thing only. The ${owner.dataset.n} already has it.`;
      } else if (d) setOwner(d === owner ? null : d);
      home();
    },
  });
  sw.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const b = drops[3]; setOwner(owner === b ? null : b); } });
  drops.forEach((d) => d.addEventListener("click", () => { if (owner === d) setOwner(null); }));
  void slot;
}

function toyCorners(t) {
  const inp = t.querySelector("input"), out = t.querySelector(".thinks-l-nc-out"), inn = t.querySelector(".thinks-l-nc-in"), f = t.querySelector(".thinks-l-nc-f"), bad = t.querySelector(".thinks-l-pill");
  const R = 28;
  const upd = () => {
    const g = +inp.value, wrong = bad.getAttribute("aria-pressed") === "true";
    const ir = wrong ? R : Math.max(R - g, 3);
    out.style.padding = g + "px"; out.style.borderRadius = R + "px"; inn.style.borderRadius = ir + "px";
    t.classList.toggle("is-wrong", wrong);
    f.innerHTML = wrong ? `inner = outer = <b>${R}</b>. See the pinch.` : R - g < 3 ? `inner = 28 − ${g} → floor <b>3</b>` : `inner = 28 − ${g} = <b>${R - g}</b>`;
  };
  inp.addEventListener("input", upd);
  bad.addEventListener("click", () => { bad.setAttribute("aria-pressed", String(bad.getAttribute("aria-pressed") !== "true")); upd(); });
  upd();
}

function toySpacing(t) {
  const SCALE = [4, 8, 12, 16, 24, 32];
  const gaps = [...t.querySelectorAll(".thinks-l-sp-gap")];
  const vals = [16, 16, 16];
  const PAD = 16; // card padding counts as a gap size on this screen
  const cnt = t.querySelector(".thinks-l-sp-count");
  const PX = 2.4; // one spacing unit on screen
  const marks = [...t.querySelectorAll(".thinks-l-sp-ruler i")];
  const upd = () => {
    gaps.forEach((g, i) => { g.style.height = vals[i] * PX + "px"; g.querySelector("b").textContent = vals[i]; g.querySelector(".thinks-l-sp-h").setAttribute("aria-valuenow", vals[i]); });
    const n = new Set([...vals, PAD]).size;
    cnt.innerHTML = n > 3 ? `Gap sizes on screen: <b>${n}</b>. One too many.` : `Gap sizes on screen: <b>${n}</b> of 3`;
    t.classList.toggle("is-over", n > 3);
    const used = new Set([...vals, PAD]);
    marks.forEach((m) => m.classList.toggle("is-used", used.has(+m.dataset.v)));
  };
  const snap = (v) => SCALE.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  gaps.forEach((g, i) => {
    const hd = g.querySelector(".thinks-l-sp-h");
    let y0 = 0, v0 = 0;
    hd.addEventListener("pointerdown", (e) => { hd.setPointerCapture(e.pointerId); y0 = e.clientY; v0 = vals[i]; t.classList.add("is-drag"); });
    hd.addEventListener("pointermove", (e) => { if (!hd.hasPointerCapture(e.pointerId)) return; const v = snap(clamp(v0 + (e.clientY - y0) / PX, 4, 32)); if (v !== vals[i]) { vals[i] = v; upd(); } });
    hd.addEventListener("pointerup", () => t.classList.remove("is-drag"));
    hd.addEventListener("keydown", (e) => {
      const k = SCALE.indexOf(vals[i]);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { vals[i] = SCALE[Math.min(SCALE.length - 1, k + 1)]; upd(); e.preventDefault(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { vals[i] = SCALE[Math.max(0, k - 1)]; upd(); e.preventDefault(); }
    });
  });
  upd();
}

function toyPress(t) {
  const cards = t.querySelectorAll(".thinks-l-pr-card");
  const run = (w) => {
    const c = t.querySelector(`.thinks-l-pr-card[data-w="${w}"]`);
    if (reduced) { gsap.set(c, { opacity: 1, scale: 1 }); return; }
    if (w === "bad") gsap.fromTo(c, { scale: 0, opacity: 1 }, { scale: 1, duration: 0.5, ease: "power2.out", overwrite: true });
    else gsap.fromTo(c, { scale: 0.95, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, ease: "out", overwrite: true });
  };
  t.querySelectorAll(".thinks-l-pr-btn").forEach((b) => b.addEventListener("click", () => run(b.dataset.w)));
  t.querySelector(".thinks-l-pr-replay").addEventListener("click", () => { run("bad"); run("good"); });
  gsap.set(cards, { opacity: 0 });
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); setTimeout(() => { run("bad"); run("good"); }, 300); } }, { threshold: 0.6 }).observe(t);
}

function toyShake(t) {
  const inp = t.querySelector("input"), row = t.querySelector(".thinks-l-sh-row"), msg = t.querySelector(".thinks-l-msg"), tick = t.querySelector(".thinks-l-sh-tick path");
  gsap.set(tick, { strokeDashoffset: 1 });
  inp.addEventListener("input", () => {
    inp.value = inp.value.replace(/\D/g, "").slice(0, 4);
    t.classList.remove("is-bad", "is-ok");
    gsap.set(tick, { strokeDashoffset: 1 });
    if (inp.value.length < 4) { msg.textContent = "The code is 2486. Try 1111 first."; return; }
    if (inp.value === "2486") {
      t.classList.add("is-ok"); msg.textContent = "Right. The tick draws; nothing pops.";
      gsap.to(tick, { strokeDashoffset: 0, duration: reduced ? 0 : 0.36, ease: "out" });
    } else {
      t.classList.add("is-bad"); shake(row);
      msg.textContent = "That code is wrong. It is in the email from us: 2486.";
      inp.select();
    }
  });
}

function toyTick(t) {
  const box = t.querySelector(".thinks-l-tk-num"), bad = t.querySelector(".thinks-l-pill");
  const COLS = 3;
  box.innerHTML = Array.from({ length: COLS }, () => `<span class="thinks-l-tk-col"><span>${[..."0123456789"].map((d) => `<span>${d}</span>`).join("")}</span></span>`).join("");
  const strips = [...box.querySelectorAll(".thinks-l-tk-col > span")];
  let v = 128;
  const draw = (anim = true) => {
    const s = String(v).padStart(COLS, "0");
    const jump = bad.getAttribute("aria-pressed") === "true";
    strips.forEach((st, i) => gsap.to(st, { yPercent: -s[i] * 10, duration: !anim || jump || reduced ? 0 : 0.4, ease: "out", overwrite: true }));
    box.setAttribute("aria-label", String(v));
  };
  let hold = 0, rep = 0;
  const step = (d) => { v = clamp(v + d, 0, 999); draw(); };
  t.querySelectorAll(".thinks-l-tk-b").forEach((b) => {
    const d = +b.dataset.d;
    b.addEventListener("pointerdown", () => { step(d); hold = setTimeout(() => { rep = setInterval(() => step(d), 90); }, 380); });
    const end = () => { clearTimeout(hold); clearInterval(rep); };
    b.addEventListener("pointerup", end); b.addEventListener("pointerleave", end);
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(d); } });
  });
  bad.addEventListener("click", () => { bad.setAttribute("aria-pressed", String(bad.getAttribute("aria-pressed") !== "true")); t.classList.toggle("is-jump"); });
  draw(false);
}
