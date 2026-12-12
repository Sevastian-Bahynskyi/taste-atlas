// Live mini demos for the ask box: 8 elements x adopt / adapt / invent, built from thinks.json `demo` lines.
// Each factory builds into a stage (position:relative, container-type:size) and runs an attract loop until a
// person touches it. Returned by make(key, root): { start(), stop() }. Nothing runs while stopped.
import "./thinks-demos.css";
import { gsap, onFrame, reduced } from "../lib/motion.js";

const X = (s) => s.replace(/@/g, "thinks-d-");
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/** Timers, frame hooks, tweens and listeners that die together. */
function ctl(root) {
  const ids = new Set(), hooks = new Set(), tws = new Set(), offs = [];
  let idle = true, idleT = 0;
  const c = {
    after(ms, fn) { const id = setTimeout(() => { ids.delete(id); fn(); }, reduced ? Math.min(ms, 400) : ms); ids.add(id); return id; },
    every(ms, fn) { const id = setInterval(fn, ms); ids.add(id); return id; },
    frame(fn) { hooks.add(onFrame(fn)); },
    tw(t) { tws.add(t); return t; },
    on(el, type, fn, o) { el.addEventListener(type, fn, o); offs.push(() => el.removeEventListener(type, fn, o)); },
    /** true while nobody has touched the demo for a few seconds */
    get idle() { return idle; },
    clear() {
      ids.forEach((id) => { clearTimeout(id); clearInterval(id); }); ids.clear();
      hooks.forEach((off) => off()); hooks.clear();
      tws.forEach((t) => t.kill()); tws.clear();
      offs.forEach((f) => f()); offs.length = 0;
      clearTimeout(idleT);
      gsap.killTweensOf(root.querySelectorAll("*"));
    },
  };
  const wake = () => { idle = false; clearTimeout(idleT); idleT = setTimeout(() => { idle = true; }, 4200); };
  c.on(root, "pointerdown", wake); c.on(root, "keydown", wake);
  c.on(root, "pointermove", (e) => { if (e.pointerType === "mouse") wake(); });
  return c;
}

/** Digit strips that roll (tabular). */
function odo(el, cols, prefix = "") {
  el.classList.add("thinks-d-odo");
  el.innerHTML = prefix + Array.from({ length: cols }, () => `<span class="thinks-d-odo-col"><span class="thinks-d-odo-strip">${[..."0123456789"].map((d) => `<span>${d}</span>`).join("")}</span></span>`).join("");
  const colEls = [...el.querySelectorAll(".thinks-d-odo-col")], strips = colEls.map((x) => x.firstElementChild);
  return (v, { dur = 0.45, stagger = 0.04 } = {}) => {
    const s = String(v).padStart(cols, "0"), len = String(v).length;
    el.setAttribute("aria-label", prefix.replace(/<[^>]+>/g, "") + v);
    strips.forEach((st, i) => {
      gsap.to(st, { yPercent: -(+s[i]) * 10, duration: reduced ? 0 : dur, ease: "out", delay: reduced ? 0 : i * stagger, overwrite: true });
      colEls[i].classList.toggle("is-off", i < cols - len);
    });
  };
}

const ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/></svg>',
  find: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 3.8-5.5 7-5.5s6 1.5 7 5.5"/></svg>',
};
const TABS = [["home", "Home"], ["bell", "Inbox"], ["find", "Search"], ["user", "You"]];
const FEED = ["Morning run, 6.2 km", "Invoice 0142 paid", "Mila shared a board", "Ferry at 17:40", "Rent reminder", "Oskar liked your set", "Studio booked, Fri", "New tracks, 12", "Groceries list", "Flight AY 1532", "Plant: water today", "Tax form ready"];

function phoneFeed() {
  return `<div class="@phone"><div class="@feed" data-lenis-prevent tabindex="0" aria-label="Feed, scroll it">
    <p class="@feed-h">Today</p>${FEED.map((t, i) => `<div class="@row"><i></i><span><b>${t}</b><em>${["09:12", "10:40", "11:03", "12:30", "13:15", "14:02", "15:47", "16:20", "17:05", "18:30", "19:10", "20:45"][i]}</em></span></div>`).join("")}
  </div></div>`;
}
/** Scroll a feed up and down while idle; returns direction callbacks for the real scroll. */
function feedScroll(c, feed, onDir) {
  let last = feed.scrollTop, dir = 0;
  c.on(feed, "scroll", () => {
    const d = feed.scrollTop - last; last = feed.scrollTop;
    if (Math.abs(d) < 1) return;
    const nd = d > 0 ? 1 : -1;
    if (feed.scrollTop < 8) { if (dir !== -1) { dir = -1; onDir(-1); } return; }
    if (nd !== dir) { dir = nd; onDir(nd); }
  }, { passive: true });
  const max = () => feed.scrollHeight - feed.clientHeight;
  const loop = () => {
    if (!c.idle) { c.after(800, loop); return; }
    const to = feed.scrollTop > max() / 2 ? 0 : max();
    c.tw(gsap.to(feed, { scrollTop: to, duration: reduced ? 0 : 2.4, ease: "inOut", onComplete: () => c.after(900, loop) }));
  };
  c.after(700, loop);
}

/* ======================================================================= demos */
const D = {};

/* ---------- Pricing toggle */
const PLANS = [["Solo", 12, 10], ["Team", 29, 23], ["Studio", 79, 63]];

function seg(labels, cls = "") {
  return `<div class="@seg ${cls}" role="group" aria-label="Billing"><span class="@seg-pill" aria-hidden="true"></span>${labels.map((l, i) => `<button type="button" class="@seg-opt" aria-pressed="${i === 0}" data-i="${i}">${l}</button>`).join("")}</div>`;
}
function wireSeg(c, root, onSet) {
  const box = root.querySelector(".thinks-d-seg"), pill = box.querySelector(".thinks-d-seg-pill"), opts = [...box.querySelectorAll(".thinks-d-seg-opt")];
  let cur = 0;
  const set = (i, anim = true) => {
    cur = i;
    opts.forEach((o, j) => o.setAttribute("aria-pressed", String(j === i)));
    const o = opts[i];
    gsap.to(pill, { x: o.offsetLeft - 4, width: o.offsetWidth, duration: anim && !reduced ? 0.25 : 0, ease: "out" });
    onSet(i, anim);
  };
  opts.forEach((o, i) => c.on(o, "click", () => set(i)));
  c.on(box, "keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); set(cur ? 0 : 1); opts[cur].focus(); } });
  requestAnimationFrame(() => set(0, false));
  const loop = () => { if (c.idle) set(cur ? 0 : 1); c.after(2400, loop); };
  c.after(1600, loop);
  return set;
}

D["toggles-segmented/adopt"] = (root, c) => {
  root.innerHTML = X(`<div class="@pr">
    <div class="@pr-top">${seg(["Monthly", "Yearly"])}<span class="@save">Save 20 %</span></div>
    <div class="@plans">${PLANS.map(([n, m], i) => `<div class="@plan${i === 1 ? " is-rec" : ""}"><span>${n}</span><b>$<i>${m}</i></b><small>per month</small><span class="@plan-btn">${i === 1 ? "Start Team" : "Choose"}</span></div>`).join("")}</div>
  </div>`);
  const nums = [...root.querySelectorAll(".thinks-d-plan i")], smalls = [...root.querySelectorAll(".thinks-d-plan small")];
  wireSeg(c, root, (y, anim) => {
    nums.forEach((n, i) => {
      if (!anim || reduced) { n.textContent = PLANS[i][1 + y]; return; }
      gsap.to(n, { opacity: 0, duration: 0.1, onComplete: () => { n.textContent = PLANS[i][1 + y]; gsap.to(n, { opacity: 1, duration: 0.15 }); } });
    });
    smalls.forEach((s) => { s.textContent = y ? "per month, billed yearly" : "per month"; });
  });
};

D["toggles-segmented/adapt"] = (root, c) => {
  root.innerHTML = X(`<div class="@pr">
    <div class="@pr-top">${seg(["Monthly", "Yearly"])}</div>
    <div class="@plans">${PLANS.map(([n], i) => `<div class="@plan${i === 1 ? " is-rec" : ""}"><span>${n}</span><b class="@roll"></b><small>per month</small></div>`).join("")}</div>
  </div>`);
  const rolls = [...root.querySelectorAll(".thinks-d-roll")].map((el) => odo(el, 2, '<span class="thinks-d-cur">$</span>'));
  wireSeg(c, root, (y, anim) => rolls.forEach((r, i) => r(PLANS[i][1 + y], anim ? {} : { dur: 0 })));
};

D["toggles-segmented/invent"] = (root, c) => {
  root.innerHTML = X(`<div class="@cw" data-billing="m">
    <div class="@cw-card">
      <div class="@cw-head"><span>Team</span>
        <button type="button" class="@sw" role="switch" aria-checked="false" aria-label="Bill yearly"><i></i></button></div>
      <b class="@roll @cw-price"></b>
      <p class="@cw-word">Billed monthly</p>
      <span class="@cw-btn">Start Team</span>
    </div></div>`);
  const cw = root.firstElementChild, sw = root.querySelector(".thinks-d-sw"), word = root.querySelector(".thinks-d-cw-word");
  const roll = odo(root.querySelector(".thinks-d-roll"), 2, '<span class="thinks-d-cur">$</span>');
  let y = 0;
  const set = (v) => {
    y = v; cw.dataset.billing = y ? "y" : "m"; sw.setAttribute("aria-checked", String(!!y));
    word.textContent = y ? "Billed yearly, save $72" : "Billed monthly";
    roll(y ? 23 : 29);
    if (!reduced) gsap.fromTo(sw.firstElementChild, { x: y ? 0 : 22 }, { x: y ? 22 : 0, duration: 0.5, ease: "snap" });
    else gsap.set(sw.firstElementChild, { x: y ? 22 : 0 });
  };
  c.on(sw, "click", () => set(y ? 0 : 1));
  roll(29, { dur: 0 });
  const loop = () => { if (c.idle) set(y ? 0 : 1); c.after(2200, loop); };
  c.after(1200, loop);
};

/* ---------- Tab bar */
function tabBar(cls = "") {
  return `<nav class="@bar ${cls}" aria-label="Tabs">${TABS.map(([k, l], i) => `<button type="button" class="@tab${i === 0 ? " is-on" : ""}" data-icon="${k}" aria-pressed="${i === 0}">${ICONS[k]}<span>${l}</span></button>`).join("")}</nav>`;
}
function wireTabs(c, root, onTab) {
  const tabs = [...root.querySelectorAll(".thinks-d-tab")];
  const set = (i) => { tabs.forEach((t, j) => { t.classList.toggle("is-on", i === j); t.setAttribute("aria-pressed", String(i === j)); }); onTab?.(i, tabs[i]); };
  tabs.forEach((t, i) => c.on(t, "click", () => set(i)));
  return { tabs, set };
}

D["tab-bar/adopt"] = (root, c) => {
  root.innerHTML = X(phoneFeed() + `<div class="@phone-bar">${tabBar()}</div>`);
  root.querySelector(".thinks-d-phone").append(root.querySelector(".thinks-d-phone-bar"));
  const bar = root.querySelector(".thinks-d-bar");
  wireTabs(c, root);
  feedScroll(c, root.querySelector(".thinks-d-feed"), (d) => bar.classList.toggle("is-min", d > 0));
};

D["tab-bar/adapt"] = (root, c) => {
  root.innerHTML = X(phoneFeed() + `<div class="@phone-bar">${tabBar("@bar-pill")}</div><span class="@fab">+ New</span>`);
  const ph = root.querySelector(".thinks-d-phone");
  ph.append(root.querySelector(".thinks-d-phone-bar"), root.querySelector(".thinks-d-fab"));
  const bar = root.querySelector(".thinks-d-bar");
  wireTabs(c, root);
  const feed = root.querySelector(".thinks-d-feed");
  feedScroll(c, feed, (d) => bar.classList.toggle("is-pill", d > 0));
  c.on(bar, "click", () => { if (bar.classList.contains("is-pill")) bar.classList.remove("is-pill"); }, true);
};

D["tab-bar/invent"] = (root, c) => {
  root.innerHTML = X(`<div class="@phone @hold">
    <div class="@hold-screen"><p class="@feed-h">Home</p><p class="@hold-hint">Tap a tab. Hold one.</p></div>
    <div class="@sheet" role="menu" aria-label="Shortcuts"><span role="menuitem">New note</span><span role="menuitem">Scan</span><span role="menuitem">Share</span></div>
    ${tabBar("@bar-hold")}
  </div>`);
  const sheet = root.querySelector(".thinks-d-sheet"), title = root.querySelector(".thinks-d-hold-screen .thinks-d-feed-h");
  const play = (t) => { t.classList.remove("is-play"); void t.offsetWidth; t.classList.add("is-play"); };
  const { tabs, set } = wireTabs(c, root, (i, t) => { title.textContent = TABS[i][1]; play(t); });
  let open = -1;
  const openSheet = (i) => {
    open = i; const t = tabs[i];
    sheet.style.left = (t.offsetLeft + t.offsetWidth / 2) + "px";
    sheet.classList.add("is-open"); t.classList.add("is-held");
  };
  const close = () => { if (open < 0) return; tabs[open].classList.remove("is-held"); sheet.classList.remove("is-open"); open = -1; };
  tabs.forEach((t, i) => {
    let hold = 0, fired = false;
    c.on(t, "pointerdown", () => { fired = false; hold = setTimeout(() => { fired = true; openSheet(i); }, 350); });
    c.on(t, "pointerup", () => clearTimeout(hold));
    c.on(t, "pointerleave", () => clearTimeout(hold));
    c.on(t, "click", (e) => { if (fired) { e.stopImmediatePropagation(); } }, true);
    c.on(t, "keydown", (e) => { if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); openSheet(i); } });
  });
  c.on(document, "pointerdown", (e) => { if (open >= 0 && !sheet.contains(e.target) && !tabs[open].contains(e.target)) close(); });
  let k = 0;
  const loop = () => {
    if (c.idle) {
      k++;
      if (k % 3 === 0) { const i = (k / 3) % 4; set(i); c.after(400, () => openSheet(i)); c.after(1900, close); }
      else { close(); set(k % 4); }
    }
    c.after(1500, loop);
  };
  c.after(900, loop);
};

/* ---------- 404 */
D["states-empty-404-loaders/adopt"] = (root, c) => {
  root.innerHTML = X(`<div class="@fall"><div class="@fall-pile" aria-hidden="true"></div>
    <div class="@fall-msg"><p>This page is gone.</p><span class="@go">Back to the start</span></div></div>`);
  const pile = root.querySelector(".thinks-d-fall-pile");
  const live = [];
  const W = () => root.clientWidth, H = () => root.clientHeight;
  const cols = 9, heights = new Array(cols).fill(0);
  const spawn = () => {
    const ch = "404"[live.length % 3];
    const col = (Math.random() * cols) | 0;
    const s = document.createElement("span");
    s.textContent = ch;
    const size = 34 + Math.random() * 22;
    s.style.fontSize = size + "px";
    const cw = W() / cols;
    s.style.left = (col * cw + Math.random() * (cw - size * 0.6)) + "px";
    pile.append(s);
    const floor = H() - heights[col] - size * 0.9;
    heights[col] += size * 0.62;
    live.push({ s, col, h: size * 0.62 });
    c.tw(gsap.fromTo(s, { y: -size * 1.4, rotation: (Math.random() - 0.5) * 50 }, { y: floor, rotation: (Math.random() - 0.5) * 24, duration: reduced ? 0 : 0.9 + Math.random() * 0.4, ease: "bounce.out" }));
    // Cap the pile: when it is full (or one column is tall) it drains through the floor and starts again.
    if (live.length >= 32 || heights[col] > H() * 0.6) {
      live.splice(0).forEach((o, i) => gsap.to(o.s, { opacity: 0, y: "+=" + (H() * 0.3), duration: 0.5, delay: 0.6 + i * 0.01, ease: "power2.in", onComplete: () => o.s.remove() }));
      heights.fill(0);
    }
  };
  c.every(400, spawn);
};

D["states-empty-404-loaders/adapt"] = (root, c) => {
  const LABELS = ["Home", "Work", "Shop", "About", "Journal", "Team", "Cart", "Login", "Card", "Card", "Card", "Card"];
  root.innerHTML = X(`<div class="@bb" tabindex="0" aria-label="Brick breaker. Arrow keys move the paddle.">
    <div class="@bb-bricks">${LABELS.map((l, i) => `<span class="@brick${i < 4 ? " is-nav" : ""}">${l}</span>`).join("")}</div>
    <span class="@ball" aria-hidden="true"></span><span class="@paddle" aria-hidden="true"></span>
    <div class="@bb-done"><p>Found nothing here.</p><span class="@go">Back home</span></div>
  </div>`);
  const box = root.firstElementChild, ball = root.querySelector(".thinks-d-ball"), pad = root.querySelector(".thinks-d-paddle"), done = root.querySelector(".thinks-d-bb-done");
  const bricks = [...root.querySelectorAll(".thinks-d-brick")];
  let rects = [], W = 0, H = 0, bx = 0, by = 0, vx = 0, vy = 0, px = 0, target = null, keys = 0, alive = 0, over = false;
  const PW = 70, R = 6;
  const reset = () => {
    W = box.clientWidth; H = box.clientHeight;
    bricks.forEach((b) => b.classList.remove("is-hit"));
    rects = bricks.map((b) => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, on: true }));
    alive = rects.length; over = false; done.classList.remove("is-on");
    bx = W / 2; by = H - 40; vx = 2.6; vy = -3.1; px = W / 2;
  };
  requestAnimationFrame(reset);
  c.on(box, "pointermove", (e) => { const r = box.getBoundingClientRect(); target = (e.clientX - r.left) / r.width * W; });
  c.on(box, "pointerleave", () => { target = null; });
  c.on(box, "keydown", (e) => { if (e.key === "ArrowLeft") { keys = -1; e.preventDefault(); } if (e.key === "ArrowRight") { keys = 1; e.preventDefault(); } });
  c.on(box, "keyup", () => { keys = 0; });
  c.frame((now, dt) => {
    if (!W || over) return;
    const k = Math.min(dt, 32) / 16.7;
    if (keys) { px += keys * 6 * k; target = null; }
    else px = lerp(px, target ?? bx + Math.sin(now / 400) * 18, target != null ? 0.35 : 0.12);
    px = clamp(px, PW / 2, W - PW / 2);
    bx += vx * k; by += vy * k;
    if (bx < R) { bx = R; vx = Math.abs(vx); } if (bx > W - R) { bx = W - R; vx = -Math.abs(vx); }
    if (by < R) { by = R; vy = Math.abs(vy); }
    const py = H - 18;
    if (vy > 0 && by > py - R && by < py + 6 && Math.abs(bx - px) < PW / 2 + R) { vy = -Math.abs(vy); vx = clamp(vx + (bx - px) / 14, -4, 4); }
    if (by > H + 20) { bx = px; by = py - 20; vy = -3.1; }
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i]; if (!r.on) continue;
      if (bx > r.x - R && bx < r.x + r.w + R && by > r.y - R && by < r.y + r.h + R) {
        r.on = false; bricks[i].classList.add("is-hit"); alive--;
        const ox = Math.min(bx - r.x, r.x + r.w - bx), oy = Math.min(by - r.y, r.y + r.h - by);
        if (ox < oy) vx = -vx; else vy = -vy;
        if (!alive) { over = true; done.classList.add("is-on"); c.after(2400, reset); }
        break;
      }
    }
    ball.style.transform = `translate(${bx - R}px,${by - R}px)`;
    pad.style.transform = `translate(${px - PW / 2}px,${py}px)`;
  });
};

D["states-empty-404-loaders/invent"] = (root, c) => {
  root.innerHTML = X(`<div class="@drive" tabindex="0" aria-label="Drive home. Arrow keys steer, up drives. Or drag.">
    <span class="@home">Home</span>
    <span class="@blk" style="left:18%;top:20%"></span><span class="@blk" style="left:46%;top:56%"></span><span class="@blk" style="left:70%;top:72%"></span><span class="@blk" style="left:30%;top:68%"></span>
    <span class="@car" aria-hidden="true"><i></i></span>
    <p class="@drive-msg">This page drove off. Steer home.</p>
  </div>`);
  const box = root.firstElementChild, car = root.querySelector(".thinks-d-car"), home = root.querySelector(".thinks-d-home");
  let W = 0, H = 0, x = 0, y = 0, a = -0.6, v = 0, keys = { l: 0, r: 0, u: 0 }, drag = null, won = false;
  const reset = () => { W = box.clientWidth; H = box.clientHeight; x = W * 0.12; y = H * 0.82; a = -0.7; v = 0; won = false; box.classList.remove("is-won"); };
  requestAnimationFrame(reset);
  const map = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u" };
  c.on(box, "keydown", (e) => { if (map[e.key]) { keys[map[e.key]] = 1; e.preventDefault(); } });
  c.on(box, "keyup", (e) => { if (map[e.key]) keys[map[e.key]] = 0; });
  c.on(box, "pointerdown", (e) => { box.setPointerCapture(e.pointerId); const r = box.getBoundingClientRect(); drag = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  c.on(box, "pointermove", (e) => { if (!drag) return; const r = box.getBoundingClientRect(); drag = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  c.on(box, "pointerup", () => { drag = null; });
  c.frame((now, dt) => {
    if (!W || won) return;
    const k = Math.min(dt, 32) / 16.7;
    const hx = home.offsetLeft + home.offsetWidth / 2, hy = home.offsetTop + home.offsetHeight / 2;
    let steer = 0, gas = 0;
    if (drag) { const want = Math.atan2(drag.y - y, drag.x - x); steer = clamp(Math.atan2(Math.sin(want - a), Math.cos(want - a)), -1, 1); gas = Math.hypot(drag.x - x, drag.y - y) > 14 ? 1 : 0; }
    else if (keys.l || keys.r || keys.u) { steer = keys.r - keys.l; gas = keys.u; }
    else if (c.idle) { const want = Math.atan2(hy - y, hx - x) + Math.sin(now / 520) * 0.9; steer = clamp(Math.atan2(Math.sin(want - a), Math.cos(want - a)) * 1.5, -1, 1); gas = 0.8; }
    a += steer * 0.06 * k;
    v = lerp(v, gas * 2.6, 0.06);
    x = clamp(x + Math.cos(a) * v * k, 8, W - 8); y = clamp(y + Math.sin(a) * v * k, 8, H - 8);
    car.style.transform = `translate(${x}px,${y}px) rotate(${a}rad)`;
    if (Math.abs(x - hx) < home.offsetWidth / 2 + 4 && Math.abs(y - hy) < home.offsetHeight / 2 + 4) { won = true; box.classList.add("is-won"); c.after(1600, reset); }
  });
};

/* ---------- Hero */
D["hero/adopt"] = (root, c) => {
  root.innerHTML = X(`<div class="@hr">
    <span class="@hr-mark">NORTH</span><span class="@hr-bar" aria-hidden="true"></span>
    <div class="@hr-hero"><p class="@hr-h"><span><i>Quiet tools</i></span><span><i>for <em>loud</em></i></span><span><i>studios.</i></span></p><span class="@hr-btn">See it work</span></div>
  </div>`);
  const mark = root.querySelector(".thinks-d-hr-mark"), bar = root.querySelector(".thinks-d-hr-bar"), lines = root.querySelectorAll(".thinks-d-hr-h i"), btn = root.querySelector(".thinks-d-hr-btn");
  const run = () => {
    const tl = c.tw(gsap.timeline({ onComplete: () => c.after(2200, run) }));
    tl.set(mark, { opacity: 1 }).set(lines, { yPercent: 110 }).set(btn, { opacity: 0, y: 8 }).set(bar, { clipPath: "inset(100% 0 0 0)" })
      .from(mark, { opacity: 0, scale: 0.96, duration: 0.3, ease: "out" })
      .to(bar, { clipPath: "inset(0% 0 0 0)", duration: 0.45, ease: "inOut" }, "+=0.5")
      .set(mark, { opacity: 0 })
      .to(bar, { clipPath: "inset(0 0 100% 0)", duration: 0.45, ease: "inOut" })
      .to(lines, { yPercent: 0, duration: 0.7, ease: "out", stagger: 0.06 }, "-=0.2")
      .to(btn, { opacity: 1, y: 0, duration: 0.4, ease: "out" }, "-=0.4");
  };
  run();
};

D["hero/adapt"] = (root, c) => {
  root.innerHTML = X(`<div class="@wm"><div class="@wm-film" aria-hidden="true"></div><span class="@wm-word" aria-hidden="true">LINE</span>
    <div class="@wm-front"><p>Animation for people who ship.</p><span class="@hr-btn">Showreel</span></div></div>`);
  const word = root.querySelector(".thinks-d-wm-word"), film = root.querySelector(".thinks-d-wm-film");
  let p = 0, want = 0;
  c.on(root, "pointermove", (e) => { const r = root.getBoundingClientRect(); want = clamp((e.clientY - r.top) / r.height, 0, 1); });
  c.frame((now) => {
    if (c.idle) want = 0.5 + 0.5 * Math.sin(now / 1300);
    p = lerp(p, want, 0.08);
    word.style.transform = `translate(-50%,-50%) scale(${1 + p * 0.15})`;
    film.style.opacity = (0.9 - p * 0.55).toFixed(3);
  });
};

D["hero/invent"] = (root, c) => {
  root.innerHTML = X(`<div class="@gf"><div class="@gf-frame">
    <label class="@gf-ctl"><span>Glasses of water</span><b>4</b><input type="range" min="0" max="12" value="4" aria-label="Glasses of water a day"></label>
    <p class="@gf-out">You'd drink <b>1,460</b> a year.</p>
  </div></div>`);
  const frame = root.querySelector(".thinks-d-gf-frame"), inp = root.querySelector("input"), b = root.querySelector(".thinks-d-gf-ctl b"), out = root.querySelector(".thinks-d-gf-out b");
  const upd = () => { b.textContent = inp.value; out.textContent = (inp.value * 365).toLocaleString("en-US"); frame.style.setProperty("--v", inp.value / 12); };
  c.on(inp, "input", upd); upd();
  const grow = (big) => c.tw(gsap.to(frame, { width: big ? "100%" : "52%", height: big ? "100%" : "56%", borderRadius: big ? 0 : 18, duration: reduced ? 0 : 1.1, ease: "inOut" }));
  let big = false;
  const loop = () => { if (c.idle) { big = !big; grow(big); } c.after(2600, loop); };
  c.after(900, loop);
  let t0 = 0;
  c.frame((now) => { if (!c.idle || now - t0 < 700) return; t0 = now; inp.value = Math.round(6 + 5 * Math.sin(now / 900)); upd(); });
};

/* ---------- Footer */
function miniPage() {
  return `<div class="@mp-page"><p class="@mp-h">Make the thing.</p><div class="@mp-lines"><i></i><i></i><i style="width:60%"></i></div><div class="@mp-lines"><i></i><i style="width:75%"></i></div></div>`;
}

D["footer/adopt"] = (root, c) => {
  root.innerHTML = X(`<div class="@fg">${miniPage()}<div class="@fg-cta"><b>Start a project</b><span>We reply within a day.</span></div>
    <div class="@fg-foot"><span>Work · Studio · Contact</span><span class="@go">Say hello</span></div></div>`);
  const page = root.querySelector(".thinks-d-mp-page"), cta = root.querySelector(".thinks-d-fg-cta"), foot = root.querySelector(".thinks-d-fg-foot");
  const st = { p: 0 };
  const apply = () => {
    const p = st.p;
    page.style.transform = `translateY(${-p * 40}%)`;
    cta.style.transform = `translateY(${-p * 26}%) scale(${1 - 0.1 * clamp(p * 1.6 - 0.6, 0, 1)})`;
    foot.style.transform = `translateY(${(1 - clamp(p * 1.5 - 0.5, 0, 1)) * 100}%)`;
  };
  c.on(root, "wheel", (e) => { e.preventDefault(); st.p = clamp(st.p + e.deltaY / 600, 0, 1); apply(); }, { passive: false });
  apply();
  const loop = () => { if (c.idle) c.tw(gsap.to(st, { p: st.p > 0.5 ? 0 : 1, duration: reduced ? 0 : 2.2, ease: "inOut", onUpdate: apply })); c.after(3400, loop); };
  c.after(600, loop);
};

D["footer/adapt"] = (root, c) => {
  root.innerHTML = X(`<div class="@hb"><span class="@hb-word" aria-hidden="true">NORTH</span>
    <div class="@hb-glass"><span>Work</span><span>Studio</span><span>Journal</span><span class="@go">Contact</span></div></div>`);
  const word = root.querySelector(".thinks-d-hb-word");
  c.frame((now) => { if (!reduced) word.style.transform = `translateY(${(Math.sin(now / 1500) * 0.5 + 0.5) * -12}%)`; });
};

D["footer/invent"] = (root, c) => {
  const L = [..."NORTH"], ends = [1.6, 2.2, 1.25, 1.9, 1.4];
  root.innerHTML = X(`<div class="@cu"><div class="@cu-foot"><p class="@cu-word" aria-label="North">${L.map((l) => `<span aria-hidden="true">${l}</span>`).join("")}</p><small>© North, 2026</small></div>
    <div class="@cu-page"><p class="@mp-h">Last section.</p><div class="@mp-lines"><i></i><i></i><i style="width:60%"></i></div></div></div>`);
  const page = root.querySelector(".thinks-d-cu-page"), ls = [...root.querySelectorAll(".thinks-d-cu-word span")];
  const st = { p: 0 };
  const apply = () => {
    page.style.transform = `translateY(${-st.p * 100}%)`;
    ls.forEach((s, i) => { s.style.transform = `scaleY(${1 + (ends[i] - 1) * st.p})`; });
  };
  c.on(root, "wheel", (e) => { e.preventDefault(); st.p = clamp(st.p + e.deltaY / 600, 0, 1); apply(); }, { passive: false });
  apply();
  const loop = () => { if (c.idle) c.tw(gsap.to(st, { p: st.p > 0.5 ? 0 : 1, duration: reduced ? 0 : 1.8, ease: "inOut", onUpdate: apply })); c.after(3000, loop); };
  c.after(500, loop);
};

/* ---------- Loader */
function heroBehind() { return `<div class="@ld-hero"><p class="@hr-h"><span><i>Ready</i></span><span><i>when <em>you</em> are.</i></span></p></div>`; }

D["states-empty-404-loaders@loader/adopt"] = (root, c) => {
  root.innerHTML = X(heroBehind() + `<div class="@ld-panel"><span class="@ld-mark">NORTH</span></div>`);
  const panel = root.querySelector(".thinks-d-ld-panel"), lines = root.querySelectorAll(".thinks-d-hr-h i");
  const run = () => {
    const tl = c.tw(gsap.timeline({ onComplete: () => c.after(1800, run) }));
    tl.set(panel, { yPercent: 0 }).set(lines, { yPercent: 110 })
      .from(root.querySelector(".thinks-d-ld-mark"), { opacity: 0, duration: 0.2 })
      .to(panel, { yPercent: -100, duration: 0.4, ease: "inOut" }, 0.8)
      .to(lines, { yPercent: 0, duration: 0.55, ease: "out", stagger: 0.06 }, 0.95);
  };
  run();
};

D["states-empty-404-loaders@loader/adapt"] = (root, c) => {
  root.innerHTML = X(heroBehind() + `<div class="@ld-panel @ld-count"><b class="@ld-odo"></b><span class="@ld-word">fonts</span><span class="@ld-line"><i></i></span></div>`);
  const panel = root.querySelector(".thinks-d-ld-panel"), word = root.querySelector(".thinks-d-ld-word"), line = root.querySelector(".thinks-d-ld-line i"), lines = root.querySelectorAll(".thinks-d-hr-h i");
  const set = odo(root.querySelector(".thinks-d-ld-odo"), 3);
  const run = () => {
    gsap.set(panel, { yPercent: 0 }); gsap.set(lines, { yPercent: 110 });
    let v = 0; set(0, { dur: 0 }); line.style.transform = "scaleX(0)"; word.textContent = "fonts";
    const step = () => {
      v = Math.min(100, v + 6 + Math.round(Math.random() * 22));
      set(v, { dur: 0.35, stagger: 0.03 });
      line.style.transform = `scaleX(${v / 100})`;
      word.textContent = v < 40 ? "fonts" : v < 85 ? "scenes" : "ready";
      if (v < 100) c.after(180 + Math.random() * 260, step);
      else c.after(450, () => { c.tw(gsap.to(panel, { yPercent: -100, duration: 0.45, ease: "inOut" })); c.tw(gsap.to(lines, { yPercent: 0, duration: 0.55, ease: "out", stagger: 0.06, delay: 0.15 })); c.after(2400, run); });
    };
    c.after(400, step);
  };
  run();
};

D["states-empty-404-loaders@loader/invent"] = (root, c) => {
  root.innerHTML = X(heroBehind() + `<div class="@ld-panel @ld-fillp"><span class="@ld-fw"><span class="@ld-out">NORTH</span><span class="@ld-in" aria-hidden="true">NORTH</span></span><span class="@ld-tick">${TICK}</span></div>`);
  const panel = root.querySelector(".thinks-d-ld-panel"), fill = root.querySelector(".thinks-d-ld-in"), tick = root.querySelector(".thinks-d-ld-tick path"), lines = root.querySelectorAll(".thinks-d-hr-h i");
  const run = () => {
    const tl = c.tw(gsap.timeline({ onComplete: () => c.after(1800, run) }));
    tl.set(panel, { yPercent: 0 }).set(lines, { yPercent: 110 }).set(fill, { clipPath: "inset(100% 0 0 0)" }).set(tick, { strokeDashoffset: 1 })
      .to(fill, { clipPath: "inset(0% 0 0 0)", duration: 0.9, ease: "power1.inOut" })
      .to(tick, { strokeDashoffset: 0, duration: 0.3, ease: "out" })
      .to(panel, { yPercent: -100, duration: 0.42, ease: "inOut" }, "+=0.15")
      .to(lines, { yPercent: 0, duration: 0.55, ease: "out", stagger: 0.06 }, "-=0.25");
  };
  run();
};

/* ---------- Onboarding */
D["onboarding/adopt"] = (root, c) => {
  const Q = [["Shop", "Sell 40 prints", "Your shop, open tonight."], ["Portfolio", "Show 12 projects", "Your work, in one scroll."], ["App", "Launch a waitlist", "Your app, before it exists."]];
  root.innerHTML = X(`<div class="@ob"><div class="@ob-q"><p>What are you making?</p><div class="@chips">${Q.map((q, i) => `<button type="button" class="@chip" aria-pressed="${i === 0}">${q[0]}</button>`).join("")}</div></div>
    <div class="@ob-prev"><small class="@ob-kind">Shop</small><b class="@ob-big">Your shop, open tonight.</b><span class="@ob-sub">Sell 40 prints</span></div>
    <div class="@ob-foot"><span class="@ob-prog"><i></i></span><span class="@go">Continue</span></div></div>`);
  const chips = [...root.querySelectorAll(".thinks-d-chip")], prev = root.querySelector(".thinks-d-ob-prev");
  let cur = 0;
  const set = (i) => {
    cur = i; chips.forEach((ch, j) => ch.setAttribute("aria-pressed", String(i === j)));
    prev.dataset.k = i;
    gsap.to(prev.children, { opacity: 0, duration: 0.075, onComplete: () => {
      prev.querySelector(".thinks-d-ob-kind").textContent = Q[i][0]; prev.querySelector(".thinks-d-ob-big").textContent = Q[i][2]; prev.querySelector(".thinks-d-ob-sub").textContent = Q[i][1];
      gsap.to(prev.children, { opacity: 1, duration: 0.075 });
    } });
  };
  chips.forEach((ch, i) => c.on(ch, "click", () => set(i)));
  const loop = () => { if (c.idle) set((cur + 1) % 3); c.after(1800, loop); };
  c.after(1400, loop);
};

D["onboarding/adapt"] = (root, c) => {
  root.innerHTML = X(`<div class="@tod"><span class="@sun" aria-hidden="true"></span><span class="@hill" aria-hidden="true"></span>
    <p class="@tod-hi">Good morning.</p>
    <label class="@tod-ctl"><span class="@tod-t">09:00</span><input type="range" min="0" max="23.9" step="0.1" value="9" aria-label="Preview another hour"></label></div>`);
  const box = root.firstElementChild, sun = root.querySelector(".thinks-d-sun"), hi = root.querySelector(".thinks-d-tod-hi"), inp = root.querySelector("input"), t = root.querySelector(".thinks-d-tod-t");
  const phase = (h) => (h >= 5 && h < 9 ? "dawn" : h >= 9 && h < 17 ? "day" : h >= 17 && h < 21 ? "dusk" : "night");
  const GREET = { dawn: "Early. Coffee first.", day: "Good morning.", dusk: "Golden hour. Ship it.", night: "Still up? Same here." };
  const set = (h) => {
    const ph = phase(h); box.dataset.phase = ph; hi.textContent = GREET[ph];
    if (h >= 12 && h < 17) hi.textContent = "Good afternoon.";
    t.textContent = String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.floor((h % 1) * 60)).padStart(2, "0");
    const day = (h - 6) / 14, ang = Math.PI * clamp(day, -0.15, 1.15);
    sun.style.transform = `translate(${(50 - Math.cos(ang) * 38).toFixed(2)}cqw, ${(78 - Math.sin(ang) * 58).toFixed(2)}cqh)`;
  };
  const now = new Date(); let h = now.getHours() + now.getMinutes() / 60; inp.value = h; set(h);
  c.on(inp, "input", () => { h = +inp.value; set(h); });
  c.frame((ms, dt) => { if (!c.idle || reduced) return; h = (h + dt / 1000 * 2.4) % 24; inp.value = h; set(h); });
};

D["onboarding/invent"] = (root, c) => {
  root.innerHTML = X(`<div class="@dr"><svg class="@dr-svg" viewBox="0 0 300 200" aria-hidden="true">
      <circle class="@dr-ring-bg" cx="150" cy="96" r="62"/><circle class="@dr-ring" cx="150" cy="96" r="62" pathLength="1"/>
      <path class="@dr-stroke" d=""/></svg>
    <p class="@dr-msg">Draw a circle to begin.</p>
    <div class="@dr-foot"><span class="@dr-steps"><i class="is-on"></i><i></i><i></i><i></i></span><button type="button" class="@dr-begin">Begin</button></div></div>`);
  const box = root.firstElementChild, svg = root.querySelector("svg"), ring = root.querySelector(".thinks-d-dr-ring"), path = root.querySelector(".thinks-d-dr-stroke"), msg = root.querySelector(".thinks-d-dr-msg"), steps = root.querySelectorAll(".thinks-d-dr-steps i");
  let pts = [], drawing = false, done = false;
  const toSvg = (e) => { const r = svg.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 300, ((e.clientY - r.top) / r.height) * 200]; };
  const progress = () => {
    if (pts.length < 6) return 0;
    let ang = 0;
    for (let i = 1; i < pts.length; i++) {
      const a0 = Math.atan2(pts[i - 1][1] - 96, pts[i - 1][0] - 150), a1 = Math.atan2(pts[i][1] - 96, pts[i][0] - 150);
      ang += Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
    }
    return clamp(Math.abs(ang) / (Math.PI * 2), 0, 1);
  };
  const draw = () => {
    path.setAttribute("d", pts.length ? "M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L") : "");
    const p = progress(); ring.style.strokeDashoffset = 1 - p;
    if (p >= 0.97 && !done) win();
  };
  const win = () => {
    done = true; box.classList.add("is-done"); msg.textContent = "Step 2 of 4. Nice loop.";
    steps.forEach((s, i) => s.classList.toggle("is-on", i <= 1));
    c.after(1800, reset);
  };
  const reset = () => { pts = []; done = false; box.classList.remove("is-done"); msg.textContent = "Draw a circle to begin."; steps.forEach((s, i) => s.classList.toggle("is-on", i === 0)); draw(); ghost(); };
  c.on(svg, "pointerdown", (e) => { if (done) return; ghostOn = false; drawing = true; pts = [toSvg(e)]; svg.setPointerCapture(e.pointerId); draw(); });
  c.on(svg, "pointermove", (e) => { if (!drawing) return; pts.push(toSvg(e)); draw(); });
  c.on(svg, "pointerup", () => { drawing = false; if (!done) c.after(300, () => { if (!drawing && !done) { pts = []; draw(); } }); });
  c.on(root.querySelector(".thinks-d-dr-begin"), "click", () => { if (!done) { ring.style.strokeDashoffset = 0; win(); } });
  let ghostOn = false;
  const ghost = () => {
    ghostOn = true; let a = 0; const a0 = -Math.PI / 2 + Math.random();
    const step = () => {
      if (!ghostOn || done) return;
      if (!c.idle) { c.after(800, step); return; }
      a += 0.22;
      const r = 54 + Math.sin(a * 3) * 5;
      pts.push([150 + Math.cos(a0 + a) * r, 96 + Math.sin(a0 + a) * r * 0.92]);
      draw();
      if (!done) c.after(32, step);
    };
    c.after(900, () => { pts = []; step(); });
  };
  ghost();
};

/* ---------- List of services */
const SERV = [["Brand systems", "01"], ["Websites", "02"], ["Product design", "03"], ["Motion", "04"], ["Type design", "05"], ["Campaigns", "06"]];

D["lists-sections/adopt"] = (root, c) => {
  root.innerHTML = X(`<ul class="@ls">${SERV.map(([t, n], i) => `<li><a href="#thinks" class="@ls-row" tabindex="0" onclick="return false"><span>${t}</span><small>${n}</small><i class="@ls-img" style="--h:${i * 47}"></i></a></li>`).join("")}</ul>`);
  const rows = [...root.querySelectorAll(".thinks-d-ls-row")];
  let k = 0;
  const loop = () => { if (c.idle) { rows.forEach((r, i) => r.classList.toggle("is-on", i === k % rows.length)); k++; } else rows.forEach((r) => r.classList.remove("is-on")); c.after(1100, loop); };
  loop();
};

D["lists-sections/adapt"] = (root, c) => {
  root.innerHTML = X(`<div class="@fx">${SERV.slice(0, 5).map(([t, n]) => `<button type="button" class="@fx-p"><b>${n}</b><span>${t}</span><em>Two weeks, one team.</em><i aria-hidden="true">→</i></button>`).join("")}</div>`);
  const ps = [...root.querySelectorAll(".thinks-d-fx-p")];
  let cur = 0;
  const set = (i) => { cur = i; ps.forEach((p, j) => p.classList.toggle("is-open", i === j)); };
  ps.forEach((p, i) => { c.on(p, "pointerenter", () => set(i)); c.on(p, "focus", () => set(i)); });
  set(0);
  const loop = () => { if (c.idle) set((cur + 1) % ps.length); c.after(1500, loop); };
  c.after(1500, loop);
};

D["lists-sections/invent"] = (root, c) => {
  root.innerHTML = X(`<div class="@di"><ul>${SERV.map(([t, n], i) => `<li class="@di-row" data-i="${i}"><span>${t}</span><small>${n}</small></li>`).join("")}</ul><i class="@di-img" aria-hidden="true"></i></div>`);
  const rows = [...root.querySelectorAll(".thinks-d-di-row")], img = root.querySelector(".thinks-d-di-img"), box = root.firstElementChild;
  let tx = 0, ty = 0, x = 0, y = 0, on = -1, ghost = true;
  const enter = () => c.tw(gsap.fromTo(rows, { x: "-6cqw", skewY: 2, scale: 0.95, opacity: 0 }, { x: 0, skewY: 0, scale: 1, opacity: 1, duration: reduced ? 0 : 0.7, ease: "out", stagger: 0.07 }));
  enter();
  const loop = () => { if (c.idle) enter(); c.after(5200, loop); };
  c.after(5200, loop);
  const at = (cx, cy) => {
    tx = cx; ty = cy;
    const i = rows.findIndex((r) => cy >= r.offsetTop && cy < r.offsetTop + r.offsetHeight);
    if (i !== on) { on = i; rows.forEach((r, j) => r.classList.toggle("is-on", j === i)); img.style.setProperty("--h", i * 52); img.classList.toggle("is-on", i >= 0); }
  };
  c.on(box, "pointermove", (e) => { ghost = false; const r = box.getBoundingClientRect(); at(e.clientX - r.left, e.clientY - r.top); });
  c.on(box, "pointerleave", () => { ghost = true; });
  c.frame((now) => {
    if (ghost && c.idle) { const h = box.clientHeight, w = box.clientWidth; at(w * (0.5 + 0.3 * Math.sin(now / 900)), h * (0.5 + 0.42 * Math.sin(now / 1400))); }
    x = lerp(x, tx, 0.15); y = lerp(y, ty, 0.15);
    img.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  });
};

/** key: `${elementId}/${kind}`; the ask's second states-empty-404-loaders entry (Loader) uses "@loader". */
export function make(key, root) {
  const fn = D[key];
  let c = null;
  return {
    has: !!fn,
    start() { if (!fn || c) return; root.innerHTML = ""; c = ctl(root); try { fn(root, c); } catch (e) { console.error(e); } },
    stop() { if (!c) return; c.clear(); c = null; },
  };
}
