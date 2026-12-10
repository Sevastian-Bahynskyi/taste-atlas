/* control-state: "A control explains its state."
   Reference: Family wallet (benji.org/family-values) and Things 3.
   What makes the reference feel crafted:
   1. Button labels morph letter by letter. Shared glyphs stay put and slide to their new place; only the
      difference fades in or out ("Continue" becomes "Confirm"; a comma slides in as you type 1,250).
   2. Trays float inside the screen with concentric radii. Each step changes the tray's height with a spring
      instead of pushing a new screen, and the content slides in the direction of travel.
   3. Pending work is never a toast. The spinner leaves the button, travels to the tab where the transaction
      lives and finishes there; the button itself becomes the progress, then the result. */
(() => {
  const ID = "control-state";

  // ---------- springs (stiffness from response, damping ratio; mass 1) ----------
  class Spr {
    constructor(x, response = 0.42, damping = 0.86) { this.x = this.t = x; this.v = 0; this.cfg(response, damping); this.eps = 0.01; }
    cfg(r, d) { this.k = (2 * Math.PI / r) ** 2; this.c = 4 * Math.PI * d / r; return this; }
    to(t, v) { this.t = t; if (v !== undefined) this.v = v; return this; }
    snap(t) { this.x = this.t = t; this.v = 0; return this; }
    step(dt, reduced) {
      if (reduced) { this.x = this.t; this.v = 0; return; }
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
      if (Math.abs(this.x - this.t) < this.eps && Math.abs(this.v) < this.eps * 4) { this.x = this.t; this.v = 0; }
    }
    get rest() { return this.x === this.t && this.v === 0; }
  }

  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const ICON = {
    spin: '<svg class="i-spin" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="2"/><path d="M9 2a7 7 0 0 1 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    check: '<svg class="i-check" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.8 9.6l3.3 3.3 7.1-7.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const TAB = {
    home: '<svg viewBox="0 0 28 28"><path d="M5 12.6 14 5l9 7.6V22a1.5 1.5 0 0 1-1.5 1.5H17v-6.2h-6v6.2H6.5A1.5 1.5 0 0 1 5 22z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    activity: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 9v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cards: '<svg viewBox="0 0 28 28"><rect x="4" y="7.5" width="20" height="14" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 12h20M8 17.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    me: '<svg viewBox="0 0 28 28"><circle cx="14" cy="10.5" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 23c.9-4 4-6.2 7.5-6.2s6.6 2.2 7.5 6.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };

  DEMOS.push({
    id: ID, group: "Product UI", title: "A control explains its state",
    idea: "The button is where you look, so it tells the whole story: its label morphs letter by letter, it becomes the progress and then the result, and pending work travels to the tab where it lives.",
    contexts: ["checkout", "file upload", "sending money", "onboarding steps", "settings that sync"],
    refs: [{ name: "Family wallet", url: "https://benji.org/family-values" }, { name: "Things 3", url: "https://culturedcode.com/things/" }],
    tech: "DOM + hand-written springs; per-glyph label morph (LCS match); no libraries",
    libs: [],
    async mount(stage, api) {
      await Promise.race([Promise.all(["400", "450", "500", "550", "600", "650", "700"].map((w) => document.fonts.load(`${w} 16px "Inter Tight"`))), new Promise((r) => setTimeout(r, 2000))]).catch(() => {});
      const R = api.reduced;
      const ticks = new Set();
      let ctxTicks = new Set(), ctxTimers = [];
      let last = 0;
      api.loop((t) => {
        const dt = Math.min(1 / 30, last ? t - last : 1 / 60); last = t;
        for (const f of ticks) f(dt, t);
        for (const f of ctxTicks) f(dt, t);
      });
      const later = (ms, fn) => { const id = setTimeout(fn, ms); ctxTimers.push(id); return id; };

      // ---------- letter-by-letter morphing label ----------
      function morph(el, { font, align = "center", iconW = 18, gap = 7, maxShift = 36 }) {
        el.classList.add("ml");
        const anchor = h("span", "ml-a"); if (align === "center") anchor.style.left = "50%"; el.append(anchor);
        const cx = document.createElement("canvas").getContext("2d"); cx.font = font;
        let items = [], text = null;
        const tokens = (s) => { const out = []; for (let i = 0; i < s.length;) { if (s[i] === "{") { const j = s.indexOf("}", i); out.push(s.slice(i, j + 1)); i = j + 1; } else { const ch = String.fromCodePoint(s.codePointAt(i)); out.push(ch); i += ch.length; } } return out; };
        const layout = (tk) => {
          const pos = []; let end = 0, run = "", runX = 0;
          for (const k of tk) {
            if (k[0] === "{") { pos.push({ x: end + (end ? 0 : 0), w: iconW }); end += iconW + gap; run = ""; runX = end; }
            else { const x = runX + cx.measureText(run).width; run += k; const e = runX + cx.measureText(run).width; pos.push({ x, w: e - x }); end = e; }
          }
          return { pos, w: tk.length && tk[tk.length - 1][0] === "{" ? end - gap : end };
        };
        const lcs = (a, b) => {
          const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
          for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
          const pairs = new Map(); let i = 0, j = 0;
          while (i < n && j < m) { if (a[i] === b[j]) { pairs.set(j, i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
          return pairs;
        };
        const mk = (k) => {
          const n = h("span", "ml-i"); if (k[0] === "{") n.innerHTML = ICON[k.slice(1, -1)] || ""; else n.textContent = k === " " ? " " : k;
          return n;
        };
        const api2 = {
          get text() { return text; }, width: 0,
          set(s, { instant = false } = {}) {
            if (s === text) return; const tk = tokens(s), { pos, w } = layout(tk);
            const base = align === "center" ? -w / 2 : 0; api2.width = w;
            const oldKeys = items.map((it) => it.k), pairs = text == null ? new Map() : lcs(oldKeys, tk);
            const used = new Set(pairs.values()), next = [];
            tk.forEach((k, j) => {
              const tx = base + pos[j].x;
              if (pairs.has(j) && Math.abs(items[pairs.get(j)].x.t - tx) > maxShift) { used.delete(pairs.get(j)); pairs.delete(j); }
              if (pairs.has(j)) { const it = items[pairs.get(j)]; it.x.to(tx); if (instant) it.x.snap(tx); next.push(it); return; }
              const node = mk(k); anchor.append(node);
              const digit = /\d/.test(k), it = { k, node, x: new Spr(tx, 0.38, 0.84), y: new Spr(instant ? 0 : (digit ? 9 : 5), 0.34, 0.9), o: 1 };
              if (!instant && !R) { node.style.opacity = "0"; node.style.filter = "blur(3px)"; requestAnimationFrame(() => requestAnimationFrame(() => { node.style.opacity = ""; node.style.filter = ""; })); }
              it.y.to(0); next.push(it);
            });
            items.forEach((it, i) => {
              if (used.has(i)) return;
              it.dead = true; it.y.to(/\d/.test(it.k) ? -9 : -4); it.node.style.opacity = "0"; it.node.style.filter = "blur(3px)";
              setTimeout(() => it.node.remove(), R ? 0 : 260);
              ghosts.push(it);
            });
            items = next; text = s;
          },
        };
        let ghosts = [];
        const tick = (dt) => {
          for (const it of items) { it.x.step(dt, R); it.y.step(dt, R); it.node.style.transform = `translate(${it.x.x.toFixed(2)}px,${it.y.x.toFixed(2)}px)`; }
          ghosts = ghosts.filter((it) => { it.y.step(dt, R); it.node.style.transform = `translate(${it.x.x.toFixed(2)}px,${it.y.x.toFixed(2)}px)`; return it.node.isConnected; });
        };
        ctxTicks.add(tick);
        return api2;
      }

      // ---------- stage, device ----------
      stage.innerHTML = `
        <div class="cs-room">
          <div class="cs-fit">
            <div class="cs-phone" aria-label="Phone">
              <i class="btn b1"></i><i class="btn b2"></i><i class="btn b3"></i><i class="btn b4"></i>
              <div class="cs-screen">
                <div class="cs-sb"><span class="t">9:41</span><span class="sig"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg><svg viewBox="0 0 16 12"><path d="M8 11.2 5.6 8.6a3.4 3.4 0 0 1 4.8 0zM3.4 6.4a6.5 6.5 0 0 1 9.2 0l-1.4 1.5a4.5 4.5 0 0 0-6.4 0zM1.2 4.2a9.6 9.6 0 0 1 13.6 0l-1.4 1.5a7.6 7.6 0 0 0-10.8 0z"/></svg><span class="bat"><i></i></span></span></div>
                <div class="cs-island"></div>
                <div class="cs-app"></div>
                <div class="cs-scrim"></div>
                <div class="cs-trayhost"></div>
                <div class="cs-home"></div>
              </div>
            </div>
          </div>
          <p class="cs-cap" aria-live="polite"></p>
        </div>
        <div class="cs-seg" role="tablist" aria-label="Context"></div>`;
      const fit = stage.querySelector(".cs-fit"), screen = stage.querySelector(".cs-screen"), app = stage.querySelector(".cs-app"),
        scrim = stage.querySelector(".cs-scrim"), trayHost = stage.querySelector(".cs-trayhost"), cap = stage.querySelector(".cs-cap");
      let scale = 1;
      // guide override: the device sits in the band between the context switch (on narrow stages it spans the top)
      // and a caption strip below it, centred and scaled to that band's height, so the button is never cut off and the
      // caption never lies on the device
      const seg0 = stage.querySelector(".cs-seg");
      const doFit = ({ w, hgt }) => {
        const narrowS = w < 640, top = narrowS && seg0 ? seg0.offsetTop + seg0.offsetHeight + 12 : 18, bot = narrowS ? 56 : 48;
        const band = Math.max(200, hgt - top - bot);
        scale = Math.min(1, band / 828, (w - 32) / 410);
        fit.style.top = (top + band / 2).toFixed(1) + "px";
        fit.style.transform = `translate(-50%,-50%) scale(${scale})`;
      };
      api.onResize(({ w, h: hh }) => doFit({ w, hgt: hh })); doFit({ w: api.size().w, hgt: api.size().h });
      const local = (el) => { const a = el.getBoundingClientRect(), s = screen.getBoundingClientRect(); return { x: (a.left - s.left) / scale, y: (a.top - s.top) / scale, w: a.width / scale, h: a.height / scale }; };
      let capMorph = null;
      const say = (s) => { cap.textContent = s; };

      // ---------- tray ----------
      function makeTray({ title, cta }) {
        const tray = h("div", "tray");
        tray.innerHTML = `<div class="tray-head"><div class="tray-title"></div><button class="tray-x" aria-label="Close"><svg viewBox="0 0 14 14"><path d="M3.5 3.5l7 7m0-7-7 7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg></button></div>
          <div class="tray-body"></div>
          <div class="tray-foot"><button class="cta"><span class="fill"></span><span class="lbl"></span></button></div>`;
        trayHost.append(tray);
        const body = tray.querySelector(".tray-body"), btn = tray.querySelector(".cta"), fill = tray.querySelector(".fill");
        const tMorph = morph(tray.querySelector(".tray-title"), { font: "650 19px 'Inter Tight'", align: "left" });
        const bMorph = morph(tray.querySelector(".lbl"), { font: "600 17px 'Inter Tight'" });
        tMorph.set(title, { instant: true }); bMorph.set(cta, { instant: true });
        const hS = new Spr(0, 0.44, 0.9), yS = new Spr(900, 0.5, 0.88), pS = new Spr(0, 0.5, 1), press = new Spr(1, 0.22, 0.7);
        hS.eps = 0.2; yS.eps = 0.3; pS.eps = 0.001; press.eps = 0.0005;
        let pane = null, panes = [];
        const t = {
          el: tray, btn, title: tMorph, label: bMorph, open: false,
          pane(node, dir = 1, instant = false) {
            node.classList.add("pane"); body.append(node);
            const hh = node.offsetHeight; hS.to(hh); if (instant || !pane) hS.snap(hh);
            const p = { node, x: new Spr(instant || !pane ? 0 : 42 * dir, 0.42, 0.92), o: 1 };
            p.x.eps = 0.1;
            if (pane && !instant) { const old = pane; old.x.to(-34 * dir); old.node.style.opacity = "0"; old.node.style.pointerEvents = "none"; setTimeout(() => { old.node.remove(); panes = panes.filter((q) => q !== old); }, R ? 0 : 420); }
            else if (pane) { pane.node.remove(); panes = panes.filter((q) => q !== pane); }
            if (pane && !instant && !R) { node.style.opacity = "0"; requestAnimationFrame(() => requestAnimationFrame(() => { node.style.opacity = ""; })); }
            p.x.to(0); pane = p; panes.push(p);
          },
          show() { t.open = true; yS.to(0); scrim.classList.add("on"); },
          hide() { t.open = false; yS.to(hS.x + 220); scrim.classList.remove("on"); },
          progress(v) { pS.to(v); },
          state(s) { btn.dataset.s = s; },
          tap() { press.to(0.965); setTimeout(() => press.to(1), 110); },
          remove() { tray.remove(); },
        };
        btn.addEventListener("pointerdown", () => press.to(0.965)); btn.addEventListener("pointerup", () => press.to(1)); btn.addEventListener("pointerleave", () => press.to(1));
        ctxTicks.add((dt) => {
          hS.step(dt, R); yS.step(dt, R); pS.step(dt, R); press.step(dt, R);
          body.style.height = hS.x.toFixed(2) + "px";
          tray.style.transform = `translateY(${yS.x.toFixed(2)}px)`;
          fill.style.transform = `scaleX(${pS.x.toFixed(4)})`;
          btn.style.transform = press.x === 1 ? "" : `scale(${press.x.toFixed(4)})`;
          for (const p of panes) { p.x.step(dt, R); p.node.style.transform = `translateX(${p.x.x.toFixed(2)}px)`; }
        });
        return t;
      }

      // ---------- autoplay driver: plays the flow until you touch the phone ----------
      let pausedUntil = 0, nextAt = 0, step = null;
      const drive = (dt, t) => {
        const now = performance.now();
        if (!step || now < pausedUntil || now < nextAt) return;
        const d = step(); nextAt = now + (d ?? 1200);
      };
      ticks.add(drive);
      api.on(screen, "pointerdown", (e) => { if (e.isTrusted) pausedUntil = performance.now() + 9000; });

      const tabbar = (active, labels) => {
        const bar = h("nav", "tabbar");
        bar.innerHTML = labels.map(([k, l]) => `<button class="tab${k === active ? " on" : ""}" data-k="${k}"><span class="ti">${TAB[k]}<svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/></svg><i class="badge">${ICON.check}</i></span><span class="tl">${l}</span></button>`).join("");
        return bar;
      };

      // ======================= contexts =======================
      const contexts = {
        // ---------- 1. checkout: tickets ----------
        checkout() {
          app.className = "cs-app a-tix";
          app.innerHTML = `
            <header class="nav"><button class="circ" aria-label="Back"><svg viewBox="0 0 12 20"><path d="M9.5 2 2 10l7.5 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="nt">Event</span><span></span></header>
            <div class="poster"><div class="pk">Saturday 13 December</div><div class="pt">Halden<br>Quartet</div><div class="pv">Konserthuset, Main hall<br>Doors 19:00, starts 20:00</div></div>
            <div class="rows">
              <div class="r"><span>Tickets</span><b>2 × Stalls, row F</b></div>
              <div class="r"><span>Seats</span><b>F14, F15</b></div>
              <div class="r"><span>Price</span><b>€84.00</b></div>
            </div>
            <div class="buy"><button class="cta2">Buy 2 tickets</button></div>`;
          const buy = app.querySelector(".cta2");
          let tray = null, stage_ = 0, method = "mobile";
          const paneDelivery = () => {
            const p = h("div", "", `<p class="lead">How do you want your tickets?</p>
              <div class="opts" role="radiogroup">
                <button class="opt" role="radio" data-m="mobile"><span class="rd"></span><span class="ot"><b>Mobile tickets</b><small>In this app, ready now</small></span><span class="op">Free</span></button>
                <button class="opt" role="radio" data-m="print"><span class="rd"></span><span class="ot"><b>Print at home</b><small>PDF by email</small></span><span class="op">Free</span></button>
                <button class="opt" role="radio" data-m="post"><span class="rd"></span><span class="ot"><b>By post</b><small>Arrives Thu 11 Dec</small></span><span class="op">€4.50</span></button>
              </div>`);
            const paint = () => p.querySelectorAll(".opt").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.m === method)));
            p.addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (b) { method = b.dataset.m; paint(); } }); paint();
            return p;
          };
          const fee = () => (method === "post" ? 4.5 : 0);
          const panePay = () => h("div", "", `
              <div class="card-row"><span class="card"><i></i></span><span class="ot"><b>Visa ending 4821</b><small>Expires 08/28</small></span><button class="link">Change</button></div>
              <div class="sum"><div><span>2 × Stalls, row F</span><span>€84.00</span></div><div><span>Delivery</span><span>${fee() ? "€" + fee().toFixed(2) : "Free"}</span></div><div class="tot"><span>Total</span><span>€${(84 + fee()).toFixed(2)}</span></div></div>`);
          const paneDone = () => h("div", "", `<div class="done"><div class="tick">${ICON.check}</div><b>You're going</b><p>Two tickets are in Wallet. We sent a receipt to ana@hal.dk.</p></div>`);
          const open = () => {
            if (tray) tray.remove();
            tray = makeTray({ title: "Delivery", cta: "Continue" });
            tray.pane(paneDelivery(), 1, true); tray.state("go"); stage_ = 1;
            tray.btn.addEventListener("click", advance);
            tray.el.querySelector(".tray-x").addEventListener("click", close);
            requestAnimationFrame(() => tray.show());
            say("A tray rises; its height follows each step.");
          };
          const close = () => { if (!tray) return; tray.hide(); const t = tray; later(600, () => t.remove()); tray = null; stage_ = 0; };
          function advance() {
            if (!tray) return;
            if (stage_ === 1) { tray.title.set("Payment"); tray.label.set("Confirm"); tray.pane(panePay(), 1); stage_ = 2; say("Continue → Confirm: shared letters stay and slide."); }
            else if (stage_ === 2) {
              stage_ = 3; tray.state("busy"); tray.label.set("{spin}Paying"); say("The button becomes the progress…");
              later(1700, () => { if (!tray) return; tray.state("ok"); tray.label.set("{check}Paid"); say("…then the result, in place."); });
              later(2700, () => { if (!tray) return; tray.title.set("Tickets"); tray.pane(paneDone(), 1); tray.state("go"); tray.label.set("Done"); stage_ = 4; say("The tray shrinks to fit the receipt."); });
            } else if (stage_ === 4) close();
          }
          buy.addEventListener("click", () => { if (!tray) open(); });
          let pick = 0;
          step = () => {
            if (!tray) { buy.classList.add("pressed"); later(140, () => buy.classList.remove("pressed")); open(); return 1500; }
            if (stage_ === 1) {
              if (pick === 0) { method = "post"; tray.el.querySelector('.opt[data-m="post"]')?.click(); pick = 1; return 1000; }
              pick = 0; tray.tap(); advance(); return 2200;
            }
            if (stage_ === 2) { tray.tap(); advance(); return 5600; }
            if (stage_ === 4) { tray.tap(); advance(); method = "mobile"; return 1500; }
            return 600;
          };
          nextAt = performance.now() + 500;
        },

        // ---------- 2. upload: drawings to a shared folder ----------
        upload() {
          app.className = "cs-app a-files";
          const files = [["A-101 Ground floor plan", "PDF", "4.8 MB"], ["A-102 First floor plan", "PDF", "4.6 MB"], ["S-201 Beam schedule", "PDF", "1.2 MB"], ["E-301 Lighting layout", "DWG", "6.9 MB"], ["Site survey 02 Dec", "ZIP", "18.4 MB"]];
          app.innerHTML = `
            <header class="nav"><button class="circ" aria-label="Back"><svg viewBox="0 0 12 20"><path d="M9.5 2 2 10l7.5 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span class="nt">Hanover St.</span><button class="circ" aria-label="Add"><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
            <h1 class="big">Drawings</h1>
            <p class="meta">Shared with 6 people. Last change by Jonas, yesterday.</p>
            <ul class="files"></ul>`;
          const ul = app.querySelector(".files");
          const row = ([n, t, s], fresh) => { const li = h("li", fresh ? "new" : "", `<span class="ft ft-${t.toLowerCase()}">${t}</span><span class="fn"><b>${n}</b><small>${s}${fresh ? " · Just now" : ""}</small></span>`); return li; };
          files.forEach((f) => ul.append(row(f)));
          const pending = [["A-103 Roof plan", "PDF", "3.9 MB"], ["A-201 North elevation", "PDF", "5.1 MB"], ["A-202 South elevation", "PDF", "5.0 MB"]];
          let tray = null, st = 0, notify = true, prog = 0, timer = 0;
          const paneSel = () => {
            const p = h("div", "", `<p class="lead">12 files, 48.2 MB, to <b>Drawings</b></p>
              <ul class="mini">${pending.map(([n, t, s]) => `<li><span class="ft ft-${t.toLowerCase()}">${t}</span><span>${n}</span><small>${s}</small></li>`).join("")}<li class="more">and 9 more</li></ul>
              <label class="sw-row"><span>Notify the 6 people on this folder</span><button class="sw" role="switch" aria-checked="${notify}"><i></i></button></label>`);
            p.querySelector(".sw").addEventListener("click", (e) => { notify = !notify; e.currentTarget.setAttribute("aria-checked", String(notify)); });
            return p;
          };
          const paneUp = () => h("div", "", `<p class="lead">You can leave this screen. The upload keeps going and the folder updates when it finishes.</p>`);
          const paneDone = () => h("div", "", `<p class="lead">12 files are in Drawings.${notify ? " The 6 people on this folder got a notification." : ""}</p>`);
          const open = () => {
            tray = makeTray({ title: "Upload", cta: "Upload 12 files" });
            tray.pane(paneSel(), 1, true); tray.state("go"); st = 1;
            tray.btn.addEventListener("click", advance);
            tray.el.querySelector(".tray-x").addEventListener("click", close);
            requestAnimationFrame(() => tray.show()); say("The button names exactly what it will do.");
          };
          const close = () => { if (!tray) return; clearInterval(timer); tray.hide(); const t = tray; later(600, () => t.remove()); tray = null; st = 0; };
          function advance() {
            if (!tray) return;
            if (st === 1) {
              st = 2; prog = 0; tray.state("prog"); tray.title.set("Uploading"); tray.pane(paneUp(), 1);
              tray.label.set("Uploading 1 of 12"); say("The button is the progress bar; only the changing digit rolls.");
              const tickUp = () => {
                if (!tray) return; prog++; tray.progress(prog / 12);
                if (prog < 12) { tray.label.set(`Uploading ${prog + 1} of 12`); later(330 + Math.random() * 160, tickUp); }
                else later(350, () => {
                  if (!tray) return; tray.state("ok"); tray.label.set("{check}Uploaded"); tray.title.set("Uploaded"); tray.pane(paneDone(), 1); st = 3; say("Done is shown on the control you pressed.");
                  pending.slice().reverse().forEach((f, i) => later(500 + i * 90, () => { const li = row(f, true); ul.prepend(li); }));
                });
              };
              later(250, tickUp);
            } else if (st === 3) close();
          }
          step = () => {
            if (!tray) { app.querySelectorAll(".files li.new").forEach((li) => li.classList.remove("new")); ul.querySelectorAll("li").forEach((li, i) => { if (i >= 5) li.remove(); }); open(); return 1900; }
            if (st === 1) { tray.tap(); advance(); return 6200; }
            if (st === 3) { tray.tap(); advance(); return 1800; }
            return 600;
          };
          nextAt = performance.now() + 500;
        },

        // ---------- 3. send money: amount, review, pending travels to Activity ----------
        send() {
          app.className = "cs-app a-wallet";
          app.innerHTML = `
            <header class="w-top"><span class="w-ac">AL</span><span class="nt">Personal</span><span></span></header>
            <div class="bal"><small>Balance</small><div class="bv"></div></div>
            <div class="acts"><button class="pill">Send</button><button class="pill ghost">Request</button></div>
            <h3 class="sec">Recent</h3>
            <ul class="tx">
              <li><span class="av" style="--c:#d9e6dc">JB</span><span class="tn"><b>Jonas Berg</b><small>Dinner at Höst</small></span><span class="ta">+€38.50</span></li>
              <li><span class="av" style="--c:#e6dfd2">EF</span><span class="tn"><b>Elfa Grocery</b><small>Card ending 4821</small></span><span class="ta">−€61.20</span></li>
              <li><span class="av" style="--c:#dcdde8">RT</span><span class="tn"><b>Rent, Nørre Allé</b><small>Standing order</small></span><span class="ta">−€940.00</span></li>
            </ul>`;
          const bar = tabbar("home", [["home", "Home"], ["activity", "Activity"], ["cards", "Cards"], ["me", "Profile"]]); app.append(bar);
          const bv = morph(app.querySelector(".bv"), { font: "650 44px 'Inter Tight'", align: "left" });
          let balance = 2418.6; const fmt = (n) => "€" + n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          bv.set(fmt(balance), { instant: true });
          const sendBtn = app.querySelector(".acts .pill"), txList = app.querySelector(".tx");
          let tray = null, st = 0, digits = "", am = null;
          const amountStr = () => "€" + (digits ? Number(digits).toLocaleString("en-GB") : "0");
          const paneAmount = () => {
            const p = h("div", "", `<div class="to"><span class="av" style="--c:#e8d9d6">ML</span><span><b>Maya Lindqvist</b><small>SE45 5000 0000 0583 9825 7466</small></span></div>
              <div class="amt"></div>
              <div class="keys">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k) => k ? `<button class="key" data-k="${k}" aria-label="${k === "del" ? "Delete" : k}">${k === "del" ? '<svg viewBox="0 0 24 18"><path d="M8 2h13a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 21 16H8L1.5 9z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m11 6 6 6m0-6-6 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' : k}</button>` : "<span></span>").join("")}</div>`);
            am = morph(p.querySelector(".amt"), { font: "650 52px 'Inter Tight'" });
            am.set(amountStr(), { instant: true });
            p.querySelector(".keys").addEventListener("click", (e) => { const b = e.target.closest(".key"); if (b) key(b.dataset.k); });
            return p;
          };
          const key = (k) => {
            if (st !== 1) return;
            if (k === "del") digits = digits.slice(0, -1); else if (digits.length < 5 && !(k === "0" && !digits)) digits += k;
            am.set(amountStr());
            const ok = digits.length > 0; tray.state(ok ? "go" : "off"); tray.label.set(ok ? "Continue" : "Enter an amount");
            if (ok && digits.length === 4) say("1,250: the comma slides in, digits make room.");
          };
          const paneReview = () => h("div", "", `<div class="sum rv">
              <div><span>To</span><span>Maya Lindqvist</span></div>
              <div><span>Amount</span><span>${amountStr()}.00</span></div>
              <div><span>Fee</span><span>None</span></div>
              <div><span>Arrives</span><span>Today, within minutes</span></div></div>`);
          const open = () => {
            digits = ""; tray = makeTray({ title: "Send to Maya", cta: "Enter an amount" });
            tray.pane(paneAmount(), 1, true); tray.state("off"); st = 1;
            tray.btn.addEventListener("click", advance);
            tray.el.querySelector(".tray-x").addEventListener("click", close);
            requestAnimationFrame(() => tray.show()); say("Disabled says why: “Enter an amount”.");
          };
          const close = () => { if (!tray) return; tray.hide(); const t = tray; later(600, () => t.remove()); tray = null; st = 0; };
          function advance() {
            if (!tray) return;
            if (st === 1 && digits) { st = 2; tray.title.set("Review"); tray.label.set("Confirm"); tray.pane(paneReview(), 1); say("The tray shrinks to the review; Continue → Confirm."); }
            else if (st === 2) {
              st = 3; tray.state("busy"); tray.label.set("{spin}Sending");
              later(900, () => {
                if (!tray) return;
                const spin = tray.btn.querySelector(".ml-i .i-spin")?.parentElement; const from = local(spin || tray.btn);
                travel(from, Number(digits)); close(); st = 0;
              });
            }
          }
          // the pending spinner leaves the button and travels to the Activity tab
          function travel(from, amount) {
            const tabIcon = bar.querySelector('[data-k="activity"] .ti'), to = local(tabIcon);
            const pill = h("div", "pend", ICON.spin + "<span>Sending</span>"); screen.append(pill);
            const sx = from.x + from.w / 2, sy = from.y + from.h / 2, ex = to.x + to.w / 2, ey = to.y + to.h / 2;
            const x = new Spr(sx, 0.62, 0.9), y = new Spr(sy, 0.48, 0.78), s = new Spr(1, 0.5, 0.9), w = new Spr(1, 0.35, 1);
            x.eps = y.eps = 0.2; s.eps = w.eps = 0.002;
            say("Pending work travels to where it lives.");
            later(R ? 0 : 60, () => { x.to(ex); y.to(ey); s.to(0.86); w.to(0); });
            const tick = (dt) => {
              for (const q of [x, y, s, w]) q.step(dt, R);
              pill.style.transform = `translate(${x.x}px,${y.x}px) translate(-50%,-50%) scale(${s.x})`;
              pill.style.setProperty("--w", w.x.toFixed(3));
              if (Math.hypot(x.x - ex, y.x - ey) < 1.2) {
                ctxTicks.delete(tick); pill.remove(); const tab = bar.querySelector('[data-k="activity"]'); tab.classList.add("busy");
                // a row arrives in Recent, pending; the balance updates with the same morph
                const li = h("li", "pending", `<span class="av" style="--c:#e8d9d6">ML</span><span class="tn"><b>Maya Lindqvist</b><small class="stt"></small></span><span class="ta">−€${amount.toLocaleString("en-GB")}.00</span>`);
                const stt = morph(li.querySelector(".stt"), { font: "400 13px 'Inter Tight'", align: "left" }); stt.set("{spin}Pending", { instant: true });
                flipInsert(txList, li);
                balance -= amount; bv.set(fmt(balance));
                later(2600, () => { tab.classList.remove("busy"); tab.classList.add("done"); stt.set("Sent, arrived 09:41"); li.classList.remove("pending"); say("…and finishes there."); });
                later(5200, () => tab.classList.remove("done"));
              }
            };
            ctxTicks.add(tick);
          }
          function flipInsert(list, li) {
            const kids = [...list.children], before = kids.map((k) => k.getBoundingClientRect().top);
            list.prepend(li); if (list.children.length > 4) list.lastElementChild.remove();
            const ys = kids.filter((k) => k.isConnected).map((k, i) => { const d = (before[i] - k.getBoundingClientRect().top) / scale; const s = new Spr(d, 0.45, 0.9); s.eps = 0.1; s.to(0); return [k, s]; });
            const o = new Spr(0, 0.4, 1); o.eps = 0.002; o.to(1); li.style.opacity = "0";
            const tick = (dt) => { let done = true; for (const [k, s] of ys) { s.step(dt, R); k.style.transform = s.x ? `translateY(${s.x}px)` : ""; done = done && s.rest; } o.step(dt, R); li.style.opacity = o.x; if (done && o.rest) ctxTicks.delete(tick); };
            ctxTicks.add(tick);
          }
          sendBtn.addEventListener("click", () => { if (!tray) open(); });
          const seq = ["1", "2", "5", "0"]; let ki = 0;
          step = () => {
            if (!tray && st === 0) {
              if (balance < 500) { balance = 2418.6; bv.set(fmt(balance)); }
              sendBtn.classList.add("pressed"); later(140, () => sendBtn.classList.remove("pressed")); ki = 0; open(); return 1700;
            }
            if (st === 1) {
              if (ki < seq.length) { const b = tray.el.querySelector(`.key[data-k="${seq[ki]}"]`); b?.classList.add("pressed"); later(130, () => b?.classList.remove("pressed")); key(seq[ki++]); return ki === seq.length ? 1500 : 520; }
              tray.tap(); advance(); return 2200;
            }
            if (st === 2) { tray.tap(); advance(); return 7600; }
            return 800;
          };
          nextAt = performance.now() + 500;
        },
      };

      // ---------- context switcher ----------
      const seg = stage.querySelector(".cs-seg");
      const names = [["checkout", "Checkout"], ["upload", "Upload"], ["send", "Send money"]];
      seg.innerHTML = `<i class="thumb"></i>` + names.map(([k, l]) => `<button role="tab" data-k="${k}">${l}</button>`).join("");
      const thumb = seg.querySelector(".thumb"), tx = new Spr(0, 0.36, 0.86), tw = new Spr(0, 0.36, 0.86); tx.eps = tw.eps = 0.1;
      ticks.add((dt) => { tx.step(dt, R); tw.step(dt, R); thumb.style.transform = `translateX(${tx.x}px)`; thumb.style.width = tw.x + "px"; });
      let cur = null;
      const go = (k, first) => {
        if (k === cur) return; cur = k;
        ctxTimers.forEach(clearTimeout); ctxTimers = []; ctxTicks = new Set(); step = null;
        trayHost.replaceChildren(); scrim.classList.remove("on"); screen.querySelectorAll(".pend").forEach((p) => p.remove());
        seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
        const b = seg.querySelector(`[data-k="${k}"]`); tx.to(b.offsetLeft); tw.to(b.offsetWidth); if (first) { tx.snap(b.offsetLeft); tw.snap(b.offsetWidth); }
        say(""); contexts[k]();
      };
      seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.k); });
      go("checkout", true);
      return () => { ctxTimers.forEach(clearTimeout); };
    },
  });
})();
