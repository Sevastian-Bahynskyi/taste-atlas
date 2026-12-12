// W01, the network. DOM nodes (crisp type, real buttons) over one 2D canvas (lines, beams, the 37-tick dial).
// Every node hangs on a spring at its home and on the lines to its neighbours, so a drag tugs the network and
// a fast scroll swings it. Six jobs are scripted from the skill's own routing table; a run sends labelled
// packets along the lines, wakes each skill it reaches and writes the log beside it. Nothing moves for show:
// with no run, no drag and no pointer, the canvas stops drawing.
import { gsap, onFrame, reduced, view } from "../lib/motion.js";
import { COL, NODES, EDGES, JOBS } from "./works-data.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeO = (t) => 1 - Math.pow(1 - t, 3);
const PHONE = matchMedia("(max-width: 700px)");
// Per-frame style writes go through here: an unchanged value is never written, so a still node costs nothing.
const put = (el, k, v) => { if (el["_" + k] !== v) { el["_" + k] = v; el.style[k] = v; } };

// Element order for the dial: references sit grouped by their first element, so a job lights an arc, not noise.
const DIAL_ORDER = ["hero", "navigation-web", "onboarding", "cards-galleries", "scroll-and-pointer-effects", "steps-how-it-works",
  "backgrounds", "type-motion", "toggles-segmented", "tab-bar", "buttons-controls", "transitions", "sheets-modals", "numbers-data",
  "forms-inputs", "states-empty-404-loaders", "cursor-pointer", "logos-brand-marks"];

export function markupNet() {
  return `
    <canvas class="works-cv" aria-hidden="true"></canvas>
    <div class="works-refl" aria-hidden="true">${"<span></span>".repeat(5)}</div>
    ${NODES.map((n) => n.center
      ? `<button type="button" class="wn wn-atlas" data-id="${n.id}" style="--c:${COL[n.id]}" aria-label="Taste Atlas">
          <b class="wn-name">Taste<br>Atlas</b><small class="wn-read">20 elements · 37 refs</small></button>`
      : `<button type="button" class="wn wn-${n.id}" data-id="${n.id}" style="--c:${COL[n.id]}">
          <i class="wn-dot"></i><b class="wn-name"><span class="wn-full">${esc(n.name)}</span><span class="wn-short">${esc(n.short)}</span></b>
          <small class="wn-role">${esc(n.role)}</small><i class="wn-bar"></i></button>`).join("")}
    <div class="works-ask" aria-live="polite"><p class="works-ask-k">You ask</p><p class="works-ask-t"></p><div class="works-ask-o"></div></div>
    <div class="works-pk" aria-hidden="true">${"<span><b></b></span>".repeat(5)}</div>
    <div class="works-card" hidden></div>`;
}

export function mountNet(el, refs) {
  const map = el.querySelector(".works-map");
  const cv = map.querySelector(".works-cv");
  const ctx = cv.getContext("2d");
  const side = el.querySelector(".works-side");
  const jobBtns = [...el.querySelectorAll(".works-job")];
  const jobBars = jobBtns.map((b) => b.querySelector(".wj-p"));
  const logEl = el.querySelector(".works-log");
  const hopEl = el.querySelector(".works-hop");
  const replay = el.querySelector(".works-replay");
  const card = map.querySelector(".works-card");
  const ask = { el: map.querySelector(".works-ask"), t: map.querySelector(".works-ask-t"), o: map.querySelector(".works-ask-o") };
  const packets = [...map.querySelectorAll(".works-pk > span")].map((e) => ({ e, t: e.firstElementChild, hop: null }));
  const refLabels = [...map.querySelectorAll(".works-refl span")];
  const precRows = [...el.querySelectorAll(".works-prec li")];
  const pop = getComputedStyle(document.documentElement).getPropertyValue("--pop").trim() || COL.project;
  const col = (id) => (id === "project" ? pop : COL[id] ?? COL.bone);

  /* ---------------------------------------------------------------- model */
  const N = Object.fromEntries(NODES.map((d) => [d.id, {
    ...d, el: map.querySelector(`.wn[data-id="${d.id}"]`), x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, s: 1, sv: 0,
    born: Infinity, shown: false, lit: false, busy: 0,
  }]));
  const NL = Object.values(N);
  NL.forEach((n) => { n.roleEl = n.el.querySelector(".wn-role, .wn-read"); n.role0 = n.roleEl.textContent; n.bar = n.el.querySelector(".wn-bar"); });
  const roleFor = (n) => (n.center ? n.role0 : phone ? n.rs : n.role);
  const E = EDGES.map((e) => ({ ...e, A: N[e.a], B: N[e.b], cx: 0, cy: 0, cvx: 0, cvy: 0, rest: 0, heat: 0, hc: COL.bone }));
  const edgeOf = (a, b) => E.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));

  // the dial: 37 references, grouped by element, clockwise from the top
  const R = refs.map((r) => ({ ...r, k: DIAL_ORDER.indexOf(r.elements[0]) })).map((r) => ({ ...r, k: r.k < 0 ? 99 : r.k }));
  R.sort((a, b) => a.k - b.k);
  {
    let slots = 0, prev = null;
    R.forEach((r) => { if (prev !== null && r.k !== prev) slots += 0.9; r.slot = slots; slots += 1; prev = r.k; });
    R.forEach((r) => { r.ang = -Math.PI / 2 + (r.slot / slots) * Math.PI * 2; r.len = 0; r.lv = 0; r.lit = 0; r.near = 0; });
  }
  const refById = Object.fromEntries(R.map((r) => [r.id, r]));

  /* ---------------------------------------------------------------- layout */
  let phone = PHONE.matches, BW = 1000, BH = 640, u = 1, W = 0, H = 0, dpr = 1, RC = 86;
  let mapTop = 0, mapLeft = 0; // client rect, refreshed on pointer events
  const layout = () => {
    phone = PHONE.matches;
    BW = phone ? 400 : 1000; BH = phone ? 780 : 640; RC = phone ? 58 : 86;
    W = map.clientWidth; H = map.clientHeight; u = W / BW;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    map.style.setProperty("--u", u.toFixed(4));
    map.style.setProperty("--rc", RC);
    for (const n of NL) {
      if (!n.center && !n.roleEl.classList.contains("is-cmd")) n.roleEl.textContent = roleFor(n);
      const dot = n.el.querySelector(".wn-dot");
      n.dotDy = dot && u ? (n.el.offsetHeight / 2 - (dot.offsetTop + dot.offsetHeight / 2)) / u : 0;
      const [hx, hy] = phone ? n.ph : n.at;
      n.hx = hx; n.hy = hy;
      if (assembled || reduced) { n.x = hx; n.y = hy; n.vx = n.vy = 0; }
    }
    for (const e of E) { e.rest = Math.hypot(e.B.hx - e.A.hx, e.B.hy - e.A.hy); const [ix, iy] = idealCp(e); e.cx = ix; e.cy = iy; }
    dirty = true;
  };
  // Where a line meets a node: its centre, or, for a short line between two labels on the phone, its dot
  // (both ends would otherwise hide under the label boxes and leave a stub floating between them).
  const dotEnd = (e) => phone && e.dot;
  const ey = (e, n) => (dotEnd(e) ? n.y - n.dotDy : n.y);
  const idealCp = (e) => {
    const ay = ey(e, e.A), by = ey(e, e.B), bend = phone && e.pbend != null ? e.pbend : e.bend;
    const mx = (e.A.x + e.B.x) / 2, my = (ay + by) / 2, dx = e.B.x - e.A.x, dy = by - ay;
    return [mx - dy * bend, my + dx * bend];
  };

  /* ---------------------------------------------------------------- state */
  let vis = false, assembled = false, dialT = -1, dirty = true, idle = 0;
  let ptr = null; // pointer in box units while over the map
  let drag = null;
  let hover = null; // hovered node id
  let hoverRef = null;
  let run = null;
  let auto = !reduced, autoAt = 0, jobIx = -1, clock = 0, lastY = view.y;

  /* ---------------------------------------------------------------- runs */
  const hopColor = (a, b) => {
    for (const id of [b, a]) if (!["you", "agent", "atlas", "refs"].includes(id)) return col(id);
    return COL.bone;
  };
  const plan = (job) => {
    let t = 0, prevStart = 0;
    return job.hops.map(([a, b, say, log, o = {}], i) => {
      const start = o.par ? prevStart : t;
      const len = a === b ? 0 : b === "refs" ? 140 : Math.hypot(N[b].hx - N[a].hx, N[b].hy - N[a].hy);
      const travel = a === b ? 0 : b === "refs" ? 560 : 360 + len * 0.72;
      const hold = o.hold ?? 170;
      prevStart = start;
      const h = { i, a, b, say, log, o, start, end: start + travel, free: start + travel + hold, travel, hold, edge: b === "refs" || a === b ? null : edgeOf(a, b), c: hopColor(a, b), st: 0 };
      t = Math.max(t, h.free);
      return h;
    });
  };

  const resetRun = () => {
    for (const n of NL) { n.lit = false; n.busy = 0; n.el.classList.remove("is-lit", "is-busy"); setRole(n, roleFor(n), false); }
    for (const e of E) { e.heat = 0; e.hc = COL.bone; }
    for (const r of R) r.lit = 0;
    packets.forEach((p) => { p.hop = null; p.e.classList.remove("is-on"); put(p.e, "opacity", ""); });
    refLabels.forEach((l) => l.classList.remove("is-on"));
    logEl.innerHTML = "";
    ask.o.innerHTML = ""; ask.t.textContent = ""; ask.el.classList.remove("is-on");
    map.classList.remove("is-done");
  };

  const start = (ix, byHand) => {
    if (byHand) auto = false;
    jobIx = ix;
    const job = JOBS[ix];
    resetRun();
    run = { job, hops: plan(job), rt: 0, done: false };
    run.total = run.hops.reduce((m, h) => Math.max(m, h.free), 0);
    jobBtns.forEach((b, i) => { b.setAttribute("aria-pressed", String(i === ix)); put(jobBars[i], "transform", "scaleX(0)"); });
    hopEl.textContent = `00 / ${String(run.hops.length).padStart(2, "0")}`;
    map.classList.add("is-running");
    dirty = true;
    if (reduced) { // the whole route at once, no travel
      run.hops.forEach((h) => { onStart(h, true); onArrive(h, true); onFree(h); });
      finish();
    }
  };

  const setRole = (n, text, on) => {
    if (n.roleEl.textContent === text) return;
    n.roleEl.textContent = text;
    n.roleEl.classList.toggle("is-cmd", !!on);
  };

  const addLog = (h, instant) => {
    const li = document.createElement("li");
    const who = (id) => id === "refs" ? `<i style="--c:${COL.bone}">refs</i>` : `<i style="--c:${col(id)}">${esc(N[id].short)}</i>`;
    li.innerHTML = `<span class="wl-t">${(h.start / 1000).toFixed(1)}s</span><span class="wl-r">${who(h.a)}${h.a === h.b ? "" : `<b>→</b>${who(h.b)}`}</span><span class="wl-m">${esc(h.log)}</span>`;
    logEl.append(li);
    while (logEl.children.length > 8) logEl.firstElementChild.remove();
    if (!instant) requestAnimationFrame(() => li.classList.add("is-in")); else li.classList.add("is-in");
  };

  const onStart = (h, instant) => {
    h.st = 1;
    addLog(h, instant);
    hopEl.textContent = `${String(h.i + 1).padStart(2, "0")} / ${String(run.hops.length).padStart(2, "0")}`;
    if (h.o.ask) typeAsk(run.job.ask, instant);
    if (h.a !== h.b) { N[h.a].sv -= 1.2; }
    if (h.a === h.b) wake(h);
    if (h.say && h.a !== h.b && !instant) {
      const p = packets.find((q) => !q.hop) ?? packets[0];
      p.hop = h; p.t.textContent = h.say; h.hx = undefined; p.e.style.setProperty("--c", h.c);
    }
  };
  const wake = (h) => {
    const n = N[h.b];
    n.sv += 3.2; n.lit = true; n.el.classList.add("is-lit");
    if (h.o.cmd || h.a === h.b) { n.busy = h.hold; n.el.classList.add("is-busy"); n.el.style.setProperty("--hold", `${h.hold}ms`); }
    if (h.o.cmd) setRole(n, h.o.cmd, true);
  };
  const onArrive = (h, instant) => {
    h.st = 2;
    packets.forEach((p) => { if (p.hop === h) { p.hop = null; p.e.classList.remove("is-on"); put(p.e, "opacity", ""); } });
    if (h.b === "refs") {
      (h.o.refs || []).forEach((id) => { const r = refById[id]; if (r) { r.lit = 1; r.lv += instant ? 0 : 160; } });
      showRefLabels(h.o.refs || []);
      N.atlas.sv += 1.2;
    } else if (h.a !== h.b) {
      wake(h);
      if (h.edge) { h.edge.heat = 1; h.edge.hc = h.c; }
    }
    if (h.o.read) setRole(N.atlas, h.o.read.replace(/\//g, "/\u200b"), true); // paths break after a slash
    if (h.o.opts) showOpts(h.o.opts);
    if (h.o.pick !== undefined) pickOpt(h.o.pick);
  };
  const onFree = (h) => {
    h.st = 3;
    const n = N[h.b];
    if (n && (h.o.cmd || h.a === h.b)) { n.el.classList.remove("is-busy"); if (h.b !== "atlas") setRole(n, roleFor(n), false); }
  };
  const finish = () => {
    run.done = true;
    map.classList.add("is-done");
    map.classList.remove("is-running");
    if (jobBars[jobIx]) put(jobBars[jobIx], "transform", "scaleX(1)");
    jobBtns[jobIx]?.classList.add("is-seen");
    autoAt = clock + 2800;
  };

  const typeAsk = (text, instant) => {
    ask.el.classList.add("is-on");
    ask.o.innerHTML = "";
    if (instant) { ask.t.textContent = text; return; }
    const st = { n: 0 };
    gsap.to(st, { n: text.length, duration: Math.min(0.9, text.length * 0.022), ease: "none", overwrite: true,
      onUpdate: () => { ask.t.textContent = text.slice(0, Math.round(st.n)); } });
    ask.t.textContent = "";
  };
  const showOpts = (opts) => {
    ask.o.innerHTML = opts.map((o) => `<span>${esc(o)}</span>`).join("");
    if (!reduced) gsap.fromTo(ask.o.children, { opacity: 0, y: 8, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "snap", stagger: 0.07 });
  };
  const pickOpt = (i) => {
    [...ask.o.children].forEach((c, k) => c.classList.toggle(k === i ? "is-pick" : "is-drop", true));
  };
  const showRefLabels = (ids) => {
    refLabels.forEach((l, k) => {
      const r = refById[ids[k]];
      l.classList.toggle("is-on", !!r);
      if (!r) return;
      l.textContent = r.title.split(":")[0];
      l.dataset.ang = r.ang;
      l.classList.toggle("is-l", Math.cos(r.ang) < -0.2);
      l.classList.toggle("is-c", Math.abs(Math.cos(r.ang)) <= 0.2);
      l.style.transitionDelay = reduced ? "0s" : `${k * 70}ms`;
    });
    placeRefLabels();
  };
  // Lit reference names sit just outside their ticks; names on the same side are pushed apart vertically.
  const placeRefLabels = () => {
    const a = N.atlas, rr = RC + (phone ? 38 : 50), gap = (phone ? 14 : 17) / u;
    const on = refLabels.filter((l) => l.classList.contains("is-on")).map((l) => {
      const ang = +l.dataset.ang, cs = Math.cos(ang);
      return { l, x: a.x + cs * rr, y: a.y + Math.sin(ang) * rr, side: cs < -0.2 ? -1 : cs > 0.2 ? 1 : 0 };
    });
    for (const side of [-1, 0, 1]) {
      const g = on.filter((o) => o.side === side).sort((p, q) => p.y - q.y);
      for (let i = 1; i < g.length; i++) if (g[i].y - g[i - 1].y < gap) g[i].y = g[i - 1].y + gap;
    }
    for (const o of on) {
      put(o.l, "transform", `translate3d(${(o.x * u).toFixed(1)}px, ${(o.y * u).toFixed(1)}px, 0)`);
      put(o.l, "maxWidth", `${Math.round((o.side < 0 ? o.x * u - 4 : o.side > 0 ? W - o.x * u - 4 : W) / 8) * 8}px`);
    }
  };

  /* ---------------------------------------------------------------- info card */
  // The card docks over the run log (a card beside a node covered its neighbours, and on phone the nodes
  // you would tap next). Hover shows it, a click or tap pins it.
  let cardFor = null, pinned = null, hideT = 0;
  const tapWord = matchMedia("(hover: none)").matches ? "Tap" : "Click";
  const runBox = el.querySelector(".works-run");
  runBox.append(card);
  const jobsFor = (id) => JOBS.map((j, i) => [j, i]).filter(([j]) => j.hops.some(([a, b]) => a === id || b === id));
  const focusOn = (id) => {
    hover = id;
    map.classList.toggle("is-focus", !!id);
    for (const m of NL) m.el.classList.toggle("is-dim", !!id && m.id !== id && !edgeOf(id, m.id));
    precRows.forEach((r) => r.classList.toggle("is-hot", r.dataset.id === id));
    dirty = true;
  };
  const reveal = () => {
    card.hidden = false;
    if (!reduced) gsap.fromTo(card.children, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "out", stagger: 0.03, overwrite: true });
  };
  const showCard = (id) => {
    clearTimeout(hideT);
    if (pinned && pinned !== id) return;
    focusOn(id);
    if (cardFor === id) return;
    cardFor = id;
    const n = N[id];
    const jobs = id === "you" || id === "agent" || id === "atlas" ? [] : jobsFor(id);
    const line = E.find((e) => (e.a === id || e.b === id) && (e.a === "atlas" || e.b === "atlas")) ?? E.find((e) => e.a === id || e.b === id);
    card.style.setProperty("--c", col(id));
    card.classList.remove("is-ref");
    card.innerHTML = `<p class="label wc-k">${esc(n.kick)}</p><p class="wc-n">${esc(n.name)}</p><p class="wc-d">${esc(n.does)}</p>
      ${line ? `<p class="label wc-l">Along the line</p><p class="wc-e">${esc(line.say)}</p>` : ""}
      ${n.cmds ? `<p class="wc-cmds">${n.cmds.map((c) => `<span>${esc(c)}</span>`).join("")}</p>` : ""}
      ${jobs.length ? `<p class="label wc-l">Called for</p><p class="wc-jobs">${jobs.map(([j, i]) => `<button type="button" data-job="${i}">${esc(j.name)}</button>`).join("")}</p>` : ""}
      <p class="wc-x">${pinned ? `Pinned. ${tapWord} outside to close.` : `${tapWord} to pin.`}</p>`;
    reveal();
  };
  const showRefCard = (r) => {
    if (pinned) return;
    clearTimeout(hideT);
    focusOn(null);
    cardFor = "ref:" + r.id;
    const [main, sub] = r.title.split(/:\s*/);
    card.style.setProperty("--c", COL.bone);
    card.classList.add("is-ref");
    card.innerHTML = `<p class="label wc-k">Reference ${String(R.indexOf(r) + 1).padStart(2, "0")} / ${R.length}</p><p class="wc-n">${esc(main)}</p>${sub ? `<p class="wc-sub">${esc(sub)}</p>` : ""}<p class="wc-d">${esc(r.short)}</p><p class="wc-by">${esc(r.by)}</p><p class="wc-x">${tapWord} ${tapRef ? "it again" : "the tick"} to open it live \u2197</p>`;
    reveal();
  };
  const hideCard = (now) => {
    const go = () => { cardFor = null; pinned = null; tapRef = null; card.hidden = true; focusOn(null); };
    clearTimeout(hideT);
    if (pinned && !now) return;
    if (now) go(); else hideT = setTimeout(go, 140);
  };
  const pin = (id) => { pinned = null; cardFor = null; showCard(id); pinned = id; const x = card.querySelector(".wc-x"); if (x) x.textContent = `Pinned. ${tapWord} outside to close.`; };
  card.addEventListener("pointerenter", () => clearTimeout(hideT));
  card.addEventListener("pointerleave", () => hideCard());
  card.addEventListener("click", (e) => { const b = e.target.closest("[data-job]"); if (b) { hideCard(true); start(+b.dataset.job, true); } });

  /* ---------------------------------------------------------------- pointer: hover, drag, the dial */
  const toBox = (e) => [(e.clientX - mapLeft) / u, (e.clientY - mapTop) / u];
  const measure = () => { const r = map.getBoundingClientRect(); mapLeft = r.left; mapTop = r.top; };
  map.addEventListener("pointerenter", measure);
  map.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" && !drag) return;
    measure();
    ptr = toBox(e);
    if (drag) {
      const n = N[drag.id];
      const [x, y] = ptr;
      const now = performance.now(), dt = Math.max(1, now - drag.t);
      const nx = x - drag.ox, ny = y - drag.oy;
      drag.vx = drag.vx * 0.6 + ((nx - n.x) / dt) * 1000 * 0.4; drag.vy = drag.vy * 0.6 + ((ny - n.y) / dt) * 1000 * 0.4;
      drag.t = now;
      if (Math.hypot(x - drag.sx, y - drag.sy) > 4 / u) { drag.moved = true; map.classList.add("is-dragging"); }
      n.x = clamp(nx, -40, BW + 40); n.y = clamp(ny, -40, BH + 40);
    }
    dirty = true;
  });
  map.addEventListener("pointerleave", () => { ptr = null; if (hoverRef) { hoverRef = null; map.removeAttribute("data-cursor"); if (cardFor?.startsWith("ref:")) hideCard(); } dirty = true; });
  // Touch has no hover: the first tap on the dial reads a reference, a second tap on the same tick opens it.
  let tapRef = null;
  map.addEventListener("click", (e) => {
    if (e.target.closest(".wn, .works-card")) return;
    if (hoverRef) { window.open(hoverRef.url, "_blank", "noopener"); return; }
    measure();
    const r = refAt(...toBox(e), 1.6);
    if (!r) { if (cardFor) hideCard(true); return; }
    if (tapRef === r) { window.open(r.url, "_blank", "noopener"); return; }
    tapRef = r; pinned = null; showRefCard(r); refLit(r);
  });

  NL.forEach((n) => {
    const b = n.el;
    b.dataset.cursor = "Drag";
    b.addEventListener("pointerenter", (e) => { if (!drag && e.pointerType !== "touch") showCard(n.id); });
    b.addEventListener("pointerleave", (e) => { if (!drag && e.pointerType !== "touch") hideCard(); });
    b.addEventListener("focus", () => showCard(n.id));
    b.addEventListener("blur", () => hideCard());
    b.addEventListener("pointerdown", (e) => {
      if (reduced || e.button) return;
      measure();
      const [x, y] = toBox(e);
      drag = { id: n.id, ox: x - n.x, oy: y - n.y, sx: x, sy: y, t: performance.now(), vx: 0, vy: 0, moved: false };
      b.setPointerCapture(e.pointerId);
      dirty = true;
    });
    const up = () => {
      if (!drag || drag.id !== n.id) return;
      const moved = drag.moved;
      n.vx = clamp(drag.vx, -1600, 1600); n.vy = clamp(drag.vy, -1600, 1600);
      drag = null; map.classList.remove("is-dragging");
      if (moved) auto = false;
      else if (pinned === n.id) hideCard(true); else pin(n.id);
    };
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("click", (e) => { if (e.detail === 0) pin(n.id); }); // keyboard
  });
  document.addEventListener("pointerdown", (e) => { if (cardFor && !map.contains(e.target) && !e.target.closest(".works-card")) hideCard(true); });

  /* ---------------------------------------------------------------- side: jobs, replay, precedence */
  jobBtns.forEach((b, i) => b.addEventListener("click", () => start(i, true)));
  replay.addEventListener("click", () => start(Math.max(0, jobIx), true));
  precRows.forEach((r) => {
    r.addEventListener("pointerenter", () => showCard(r.dataset.id));
    r.addEventListener("pointerleave", () => hideCard());
  });

  /* ---------------------------------------------------------------- visibility, assembly */
  new IntersectionObserver(([e]) => {
    vis = e.isIntersecting;
    if (vis && e.intersectionRatio >= 0.3 && !assembled) assemble();
    dirty = true;
  }, { threshold: [0, 0.3] }).observe(map);
  new ResizeObserver(() => layout()).observe(map);
  document.fonts?.ready.then(() => layout()); // label heights, and so the dot offsets, change once the faces load
  PHONE.addEventListener?.("change", () => { layout(); placeRefLabels(); });

  const assemble = () => {
    assembled = true;
    const a = N.atlas;
    a.x = a.hx; a.y = a.hy;
    if (reduced) {
      for (const n of NL) { n.x = n.hx; n.y = n.hy; n.born = 0; n.shown = true; n.el.classList.add("is-in"); }
      dialT = -1e9;
      start(0);
      return;
    }
    const order = NL.sort((p, q) => Math.hypot(p.hx - a.hx, p.hy - a.hy) - Math.hypot(q.hx - a.hx, q.hy - a.hy));
    order.forEach((n, i) => { n.x = a.hx; n.y = a.hy; n.vx = n.vy = 0; n.s = n.center ? 0.6 : 0.2; n.born = clock + 80 + i * 70; });
    dialT = clock + 260;
    autoAt = clock + 1500;
  };

  /* ---------------------------------------------------------------- frame */
  const step = (dt) => {
    const sub = 2, h = dt / sub;
    const sv = clamp((view.y - lastY) / Math.max(dt * 1000, 1), -4, 4); // px per ms
    lastY = view.y;
    for (let k = 0; k < sub; k++) {
      for (const n of NL) {
        if (!n.shown) continue;
        if (drag && drag.id === n.id) { n.vx = n.vy = 0; continue; }
        let tx = n.hx, ty = n.hy;
        if (ptr && !drag) { // lean toward the pointer, a little
          const dx = ptr[0] - n.hx, dy = ptr[1] - n.hy, d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / 200);
          tx += dx * 0.07 * f * f / (n.center ? 2 : 1); ty += dy * 0.07 * f * f / (n.center ? 2 : 1);
        }
        const kk = 80 / n.mass, c = 2 * 0.42 * Math.sqrt(kk);
        let ax = -kk * (n.x - tx) - c * n.vx, ay = -kk * (n.y - ty) - c * n.vy;
        n.ax = ax; n.ay = ay;
      }
      for (const e of E) { // lines pull neighbours along when a node is dragged away
        if (!e.A.shown || !e.B.shown) continue;
        const dx = e.B.x - e.A.x, dy = e.B.y - e.A.y, d = Math.hypot(dx, dy) || 1, f = (d - e.rest) * 14 / d;
        if (!(drag && drag.id === e.a)) { e.A.ax += (dx * f) / e.A.mass; e.A.ay += (dy * f) / e.A.mass; }
        if (!(drag && drag.id === e.b)) { e.B.ax -= (dx * f) / e.B.mass; e.B.ay -= (dy * f) / e.B.mass; }
      }
      for (const n of NL) {
        if (!n.shown || (drag && drag.id === n.id)) continue;
        n.vx += n.ax * h; n.vy += n.ay * h;
        n.x += n.vx * h; n.y += n.vy * h;
      }
      for (const e of E) { // each line's bow lags behind its ends, so lines swing like rope
        const [ix, iy] = idealCp(e), kk = 60, c = 2 * 0.28 * Math.sqrt(kk);
        e.cvx += (-kk * (e.cx - ix) - c * e.cvx) * h; e.cvy += (-kk * (e.cy - iy) - c * e.cvy) * h;
        e.cx += e.cvx * h; e.cy += e.cvy * h;
      }
    }
    if (sv) { // the page moved under the network: it hangs back for a moment
      for (const n of NL) n.vy += (sv * 12) / n.mass;
      for (const e of E) e.cvy += sv * 20;
    }
    // scale springs (wake bounce)
    for (const n of NL) { const kk = 320, c = 2 * 0.3 * Math.sqrt(kk); n.sv += (-kk * (n.s - 1) - c * n.sv) * dt; n.s += n.sv * dt; }
    // ticks
    for (const r of R) {
      const target = r.lit ? 30 : r.near ? 10 + 14 * r.near : 9;
      const kk = 260, c = 2 * 0.35 * Math.sqrt(kk);
      r.lv += (-kk * (r.len - target) - c * r.lv) * dt; r.len += r.lv * dt;
    }
    for (const e of E) if (e.heat > 0.4) e.heat = Math.max(0.4, e.heat - dt * 0.8);
  };

  let energy = 1;
  const settled = () => {
    let s = 0;
    for (const n of NL) s += Math.abs(n.vx) + Math.abs(n.vy) + Math.abs(n.x - n.hx) * 0.5 + Math.abs(n.y - n.hy) * 0.5 + Math.abs(n.sv) * 20 + Math.abs(n.s - 1) * 50;
    for (const e of E) s += Math.abs(e.cvx) + Math.abs(e.cvy);
    for (const r of R) s += Math.abs(r.lv);
    return s < 1.5;
  };

  const sprites = new Map();
  const sprite = (c) => {
    if (sprites.has(c)) return sprites.get(c);
    const s = document.createElement("canvas"); s.width = s.height = 64;
    const g = s.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "#fff"); gr.addColorStop(0.16, c); gr.addColorStop(0.45, c + "55"); gr.addColorStop(1, c + "00");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    sprites.set(c, s); return s;
  };
  const qp = (e, t, rev) => {
    const A = rev ? e.B : e.A, B = rev ? e.A : e.B, v = 1 - t;
    return [v * v * A.x + 2 * v * t * e.cx + t * t * B.x, v * v * ey(e, A) + 2 * v * t * e.cy + t * t * ey(e, B)];
  };

  const draw = () => {
    ctx.setTransform(dpr * u, 0, 0, dpr * u, 0, 0);
    ctx.clearRect(0, 0, BW, BH);
    ctx.lineCap = "round";
    const px = 1 / u;
    const focus = hover;
    // lines
    for (const e of E) {
      if (!e.A.shown || !e.B.shown) continue;
      const on = focus && (e.a === focus || e.b === focus);
      const dim = focus && !on ? 0.35 : 1;
      ctx.beginPath(); ctx.moveTo(e.A.x, ey(e, e.A)); ctx.quadraticCurveTo(e.cx, e.cy, e.B.x, ey(e, e.B));
      if (e.win) { ctx.strokeStyle = pop; ctx.globalAlpha = dim; ctx.lineWidth = 2.4 * px; ctx.stroke(); }
      else {
        ctx.strokeStyle = COL.bone; ctx.globalAlpha = 0.2 * dim; ctx.lineWidth = 1.2 * px; ctx.stroke();
        if (on) { ctx.strokeStyle = col(e.a === focus ? e.b : e.a) === COL.bone ? col(focus) : col(e.a === focus ? e.b : e.a); ctx.globalAlpha = 0.75; ctx.lineWidth = 1.6 * px; ctx.stroke(); }
        if (e.heat > 0) { ctx.strokeStyle = e.hc; ctx.globalAlpha = (0.2 + 0.6 * e.heat) * dim; ctx.lineWidth = (1.2 + 1.4 * e.heat) * px; ctx.stroke(); }
      }
    }
    // the dial: 37 ticks around the atlas
    const a = N.atlas, dialN = dialT < 0 ? 0 : clamp(Math.floor(((clock - dialT) / 760) * R.length), 0, R.length);
    const r0 = RC + (phone ? 9 : 13);
    ctx.lineWidth = (phone ? 1.6 : 2) * px;
    for (let i = 0; i < dialN; i++) {
      const r = R[i], cs = Math.cos(r.ang), sn = Math.sin(r.ang), len = Math.max(2, r.len) * (phone ? 0.75 : 1);
      ctx.strokeStyle = r.lit ? COL.bone : COL.bone;
      ctx.globalAlpha = r.lit ? 1 : 0.3 + 0.6 * r.near;
      ctx.beginPath(); ctx.moveTo(a.x + cs * r0, a.y + sn * r0); ctx.lineTo(a.x + cs * (r0 + len), a.y + sn * (r0 + len)); ctx.stroke();
    }
    // beams
    if (run && !run.done) {
      for (const h of run.hops) {
        if (h.st !== 1 || h.a === h.b) continue;
        let p = easeIO(clamp((run.rt - h.start) / h.travel, 0, 1));
        if (h.b === "refs") {
          (h.o.refs || []).forEach((id, k) => {
            const r = refById[id]; if (!r) return;
            const q = easeO(clamp((run.rt - h.start - k * 60) / (h.travel - 180), 0, 1));
            const cs = Math.cos(r.ang), sn = Math.sin(r.ang), r1 = RC + (r0 - RC) * 0.2, rr = r1 + (r0 + 30 - r1) * q;
            ctx.strokeStyle = COL.bone; ctx.globalAlpha = 0.9 * (1 - q * 0.6); ctx.lineWidth = 1.6 * px;
            ctx.beginPath(); ctx.moveTo(a.x + cs * r1, a.y + sn * r1); ctx.lineTo(a.x + cs * rr, a.y + sn * rr); ctx.stroke();
          });
          continue;
        }
        const e = h.edge; if (!e) continue;
        // the beam runs from rim to rim: it leaves the atlas at its dial, not from under the disc
        const len = Math.hypot(e.B.x - e.A.x, e.B.y - e.A.y) || 1, rim = (id) => (id === "atlas" ? RC + 10 : 14) / len;
        const t0 = rim(h.a), t1 = 1 - rim(h.b);
        p = t0 + (t1 - t0) * p;
        const rev = e.a !== h.a, tail = 0.34, segs = 16;
        ctx.strokeStyle = h.c;
        // the whole line lights the moment the message leaves, then the beam runs it
        ctx.globalAlpha = 0.3 * Math.min(1, (run.rt - h.start) / 160); ctx.lineWidth = 1.6 * px;
        ctx.beginPath(); ctx.moveTo(e.A.x, ey(e, e.A)); ctx.quadraticCurveTo(e.cx, e.cy, e.B.x, ey(e, e.B)); ctx.stroke();
        for (let k = 0; k < segs; k++) {
          const t0 = p - tail * (1 - k / segs), t1 = p - tail * (1 - (k + 1) / segs);
          if (t1 <= 0) continue;
          const [x0, y0] = qp(e, Math.max(0, t0), rev), [x1, y1] = qp(e, t1, rev);
          ctx.globalAlpha = ((k + 1) / segs) ** 1.3; ctx.lineWidth = (0.8 + 3.4 * (k + 1) / segs) * px;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
        const [hx, hy] = qp(e, p, rev), sz = 46 * px;
        // the label rides clear of the atlas disc and fades into the node it reaches
        const da = Math.hypot(hx - a.x, hy - a.y) - RC, S = N[h.a], D = N[h.b];
        const ds = Math.hypot(hx - S.x, hy - S.y), de = Math.hypot(hx - D.x, hy - D.y);
        h.fade = Math.min(clamp(da / 50 - 0.3, 0, 1), clamp((ds - 26) / 36, 0, 1), clamp((de - 26) / 36, 0, 1));
        ctx.globalAlpha = 1; ctx.drawImage(sprite(h.c), hx - sz / 2, hy - sz / 2, sz, sz);
        h.hx = hx; h.hy = hy;
      }
    }
    ctx.globalAlpha = 1;
  };

  const place = () => {
    for (const n of NL) {
      if (!n.shown) continue;
      put(n.el, "transform", `translate3d(${(n.x * u).toFixed(1)}px, ${(n.y * u).toFixed(1)}px, 0) translate(-50%, -50%) scale(${n.s.toFixed(3)})`);
    }
    const y = N.you;
    put(ask.el, "transform", `translate3d(${(y.x * u).toFixed(1)}px, ${(y.y * u).toFixed(1)}px, 0)`);
    for (const p of packets) {
      if (!p.hop || p.hop.hx === undefined) continue;
      if (!p.e.classList.contains("is-on")) p.e.classList.add("is-on");
      put(p.e, "opacity", p.hop.fade.toFixed(2));
      put(p.e, "transform", `translate3d(${(p.hop.hx * u).toFixed(1)}px, ${(p.hop.hy * u).toFixed(1)}px, 0)`);
    }
    placeRefLabels();
  };

  // nearest tick to a point, with how near each tick is (for the proximity swell); slack widens it for a finger
  const refAt = (x, y, slack = 1, mark) => {
    let best = null, bn = 0;
    const a = N.atlas, dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    for (const r of R) {
      const da = Math.abs(((ang - r.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const near = d > RC && d < RC + 90 * slack ? Math.max(0, 1 - (da * d) / (26 * slack)) : 0;
      if (mark) r.near = near;
      if (d > RC + 4 && d < RC + 52 * slack && near > 0.55 / slack && near > bn) { best = r; bn = near; }
    }
    return best;
  };
  const refLit = (r) => { R.forEach((q) => { q.near = q === r ? 1 : 0; }); dirty = true; };
  const dialHover = () => {
    let best = null;
    if (ptr && !drag && assembled) best = refAt(ptr[0], ptr[1], 1, true);
    else if (!tapRef) R.forEach((r) => { r.near = 0; });
    if (best !== hoverRef) {
      hoverRef = best;
      if (best) { map.dataset.cursor = "Open"; showRefCard(best); }
      else { map.removeAttribute("data-cursor"); if (cardFor?.startsWith("ref:")) hideCard(true); }
    }
  };

  layout();
  if (reduced) { for (const n of NL) { n.shown = true; n.el.classList.add("is-in"); } }

  onFrame((now, dtMs) => {
    if (!vis) return;
    const dt = Math.min(dtMs, 50) / 1000;
    clock += dt * 1000;
    // births
    for (const n of NL) if (!n.shown && clock >= n.born) { n.shown = true; n.el.classList.add("is-in"); n.sv = 2; }
    if (run && !run.done && !reduced) {
      run.rt += dt * 1000;
      for (const h of run.hops) {
        if (h.st === 0 && run.rt >= h.start) onStart(h);
        if (h.st === 1 && run.rt >= h.end) onArrive(h);
        if (h.st === 2 && run.rt >= h.free) onFree(h);
      }
      const bar = jobBars[jobIx];
      if (bar) put(bar, "transform", `scaleX(${Math.min(1, run.rt / run.total).toFixed(3)})`);
      if (run.rt >= run.total + 300) finish();
      dirty = true;
    }
    // autopilot plays each job once, in order, then rests on the last route
    if (auto && assembled && clock >= autoAt && (!run || run.done) && !drag) { if (jobIx + 1 < JOBS.length) start(jobIx + 1); else auto = false; }
    if (reduced) { if (dirty) { place(); draw(); dirty = false; } return; }
    const dialing = dialT >= 0 && clock - dialT < 900;
    dialHover();
    const scrolled = Math.abs(view.y - lastY) > 0.5;
    if (!scrolled) lastY = view.y;
    if (!dirty && !dialing && !drag && !ptr && !scrolled && settled() && idle > 2) return;
    step(dt);
    place();
    draw();
    idle = dirty || dialing || drag || ptr || !settled() ? 0 : idle + 1;
    dirty = false;
  });
}
