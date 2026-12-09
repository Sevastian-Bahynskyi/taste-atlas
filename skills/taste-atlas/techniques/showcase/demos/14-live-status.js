/* live-status: "State you read at a glance."
   Reference: Flighty and Dynamic Island / Live Activities.
   What makes the reference feel crafted:
   1. Status is a sentence in the trip's own words, with the old value kept beside the new one:
      "Delayed 45m", "14:20" next to a struck-through "13:35", "Gate B7" (was B12). You never have to compare in your head.
   2. One object, many sizes: the island is the same shape growing from a compact pill into the full activity and
      shrinking back, its content cross-fading inside it; it expands by itself only when something changed.
   3. A progress track that is a picture of the thing (a route, a delivery, a render), coloured by state,
      updating live so you read it without opening anything. */
(() => {
  const ID = "live-status";
  class Spr {
    constructor(x, response = 0.42, damping = 0.86) { this.x = this.t = x; this.v = 0; this.cfg(response, damping); this.eps = 0.05; }
    cfg(r, d) { this.k = (2 * Math.PI / r) ** 2; this.c = 4 * Math.PI * d / r; return this; }
    to(t, v) { this.t = t; if (v !== undefined) this.v = v; return this; }
    snap(t) { this.x = this.t = t; this.v = 0; return this; }
    step(dt, reduced) {
      if (reduced) { this.x = this.t; this.v = 0; return; }
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
      if (Math.abs(this.x - this.t) < this.eps && Math.abs(this.v) < this.eps * 4) { this.x = this.t; this.v = 0; }
    }
  }
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const GLYPH = {
    plane: '<svg viewBox="0 0 24 24"><path d="M21.5 13.2v-1.9L13.6 7V3.4a1.6 1.6 0 0 0-3.2 0V7L2.5 11.3v1.9l7.9-2.3v5.2l-2.3 1.7v1.5l3.9-1.1 3.9 1.1v-1.5l-2.3-1.7v-5.2z" fill="currentColor"/></svg>',
    bike: '<svg viewBox="0 0 24 24"><circle cx="6" cy="16" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18" cy="16" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 16l3.5-7h5l3.5 7M9.5 9 8 6.5H6M14.5 9l-3 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    film: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9h17M3.5 15h17M8 5v4M12 5v4M16 5v4M8 15v4M12 15v4M16 15v4" stroke="currentColor" stroke-width="1.5"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const COL = { ok: "#32d36b", late: "#ffb340", bad: "#ff5a4f", info: "#64b5ff", done: "#32d36b" };

  DEMOS.push({
    id: ID, group: "Product UI", title: "State you read at a glance",
    idea: "A live item says what changed in plain words with the old value kept beside the new, and a menu-bar island grows into the full activity only when something changed, then shrinks back.",
    contexts: ["flight", "food delivery", "video export", "CI build", "parcel tracking"],
    refs: [{ name: "Flighty", url: "https://flighty.com/" }, { name: "Live Activities (Apple HIG)", url: "https://developer.apple.com/design/human-interface-guidelines/live-activities" }],
    tech: "DOM + hand-written springs; one state machine drives the window card and the island; per-glyph text morph",
    libs: [],
    async mount(stage, api) {
      await Promise.race([Promise.all(["400", "500", "600", "700"].map((w) => document.fonts.load(`${w} 16px "Inter Tight"`))), new Promise((r) => setTimeout(r, 2000))]).catch(() => {});
      const R = api.reduced;
      const ticks = new Set(); let ctxTicks = new Set(), last = 0;
      api.loop((t) => { const dt = Math.min(1 / 30, last ? t - last : 1 / 60); last = t; for (const f of ticks) f(dt, t); for (const f of ctxTicks) f(dt, t); });

      // ---------- per-glyph morph (shared letters stay, digits roll) ----------
      function morph(el, { font, align = "left", maxShift = 40 }) {
        el.classList.add("ml"); const anchor = h("span", "ml-a"); if (align === "center") anchor.style.left = "50%"; if (align === "right") { anchor.style.left = "auto"; anchor.style.right = "0"; } el.append(anchor);
        const cx = document.createElement("canvas").getContext("2d"); cx.font = font;
        let items = [], text = null, ghosts = [];
        const lcs = (a, b) => { const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
          for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
          const p = new Map(); let i = 0, j = 0; while (i < n && j < m) { if (a[i] === b[j]) { p.set(j, i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; } return p; };
        const m = {
          set(s, instant) {
            if (s === text) return; const tk = Array.from(s), xs = tk.map((_, i) => cx.measureText(s.slice(0, i)).width), w = cx.measureText(s).width;
            const base = align === "center" ? -w / 2 : align === "right" ? -w : 0, pairs = text == null ? new Map() : lcs(items.map((i) => i.k), tk), used = new Set(), next = [];
            el.style.width = align === "left" ? w + "px" : ""; m.width = w;
            tk.forEach((k, j) => {
              const tx = base + xs[j];
              if (pairs.has(j) && Math.abs(items[pairs.get(j)].x.t - tx) <= maxShift) { const it = items[pairs.get(j)]; used.add(pairs.get(j)); it.x.to(tx); if (instant) it.x.snap(tx); next.push(it); return; }
              const node = h("span", "ml-i"); node.textContent = k === " " ? " " : k; anchor.append(node);
              const it = { k, node, x: new Spr(tx, 0.4, 0.86), y: new Spr(instant || R ? 0 : (/\d/.test(k) ? 10 : 5), 0.36, 0.9) }; it.x.eps = it.y.eps = 0.05;
              if (!instant && !R) { node.style.opacity = "0"; node.style.filter = "blur(3px)"; requestAnimationFrame(() => requestAnimationFrame(() => { node.style.opacity = ""; node.style.filter = ""; })); }
              it.y.to(0); next.push(it);
            });
            items.forEach((it, i) => { if (used.has(i)) return; it.y.to(/\d/.test(it.k) ? -10 : -5); it.node.style.opacity = "0"; it.node.style.filter = "blur(3px)"; setTimeout(() => it.node.remove(), R ? 0 : 280); ghosts.push(it); });
            items = next; text = s;
          }, width: 0,
        };
        ctxTicks.add((dt) => {
          for (const it of items) { it.x.step(dt, R); it.y.step(dt, R); it.node.style.transform = `translate(${it.x.x.toFixed(2)}px,${it.y.x.toFixed(2)}px)`; }
          ghosts = ghosts.filter((it) => { it.y.step(dt, R); it.node.style.transform = `translate(${it.x.x.toFixed(2)}px,${it.y.x.toFixed(2)}px)`; return it.node.isConnected; });
        });
        return m;
      }

      // ---------- desktop ----------
      stage.innerHTML = `
        <div class="ls-desk">
          <div class="ls-menubar"><span class="ap"></span><span class="mm">File</span><span class="mm">Edit</span><span class="mm">View</span><span class="mm">Window</span><span class="sp"></span><span class="mt"><svg viewBox="0 0 16 12" width="15" height="11" aria-hidden="true"><path fill="currentColor" d="M8 11.2 5.6 8.6a3.4 3.4 0 0 1 4.8 0zM3.4 6.4a6.5 6.5 0 0 1 9.2 0l-1.4 1.5a4.5 4.5 0 0 0-6.4 0zM1.2 4.2a9.6 9.6 0 0 1 13.6 0l-1.4 1.5a7.6 7.6 0 0 0-10.8 0z"/></svg>&nbsp;&nbsp;&nbsp;Sat 13 Dec&nbsp;&nbsp;<b class="clock">13:42</b></span></div>
          <button class="ls-island" aria-label="Live activity, hover or click to expand"><div class="i-compact"><span class="lead"><i class="ic"></i><span class="lt"></span></span><span class="trail"></span></div><div class="i-full"></div></button>
          <div class="ls-fit"><div class="ls-win"><div class="w-bar"><span class="lights"><i></i><i></i><i></i></span><span class="w-title"></span></div><div class="w-body"></div></div></div>
        </div>
        <div class="ls-seg" role="tablist" aria-label="Context"><i class="thumb"></i></div>`;
      const fit = stage.querySelector(".ls-fit"), win = stage.querySelector(".ls-win"), wTitle = stage.querySelector(".w-title"), wBody = stage.querySelector(".w-body"),
        island = stage.querySelector(".ls-island"), iCompact = stage.querySelector(".i-compact"), iFull = stage.querySelector(".i-full"), apName = stage.querySelector(".ap");
      let scale = 1;
      const doFit = () => { const { w, h: hh } = api.size(); scale = Math.min(1, (w - 80) / 800, (hh - 240) / 600); fit.style.transform = `scale(${scale})`; };
      api.onResize(doFit); doFit();

      // island shape: one object, springs on width / height / radius
      const iw = new Spr(250, 0.42, 0.78), ih = new Spr(36, 0.42, 0.8), ir = new Spr(18, 0.42, 0.85), iF = new Spr(0, 0.32, 1), iC = new Spr(1, 0.22, 1);
      iF.eps = iC.eps = 0.002; iw.eps = ih.eps = ir.eps = 0.1;
      let expanded = false, hover = false, pinned = false, autoUntil = 0;
      const want = () => hover || pinned || performance.now() < autoUntil;
      const setExpanded = (on) => { if (on === expanded) return; expanded = on; iw.to(on ? 452 : compactW); ih.to(on ? fullH : 36); ir.to(on ? 38 : 18); iF.to(on ? 1 : 0); iC.to(on ? 0 : 1); island.setAttribute("aria-expanded", String(on)); };
      let compactW = 250, fullH = 184;
      island.addEventListener("pointerenter", () => { hover = true; }); island.addEventListener("pointerleave", () => { hover = false; });
      island.addEventListener("click", () => { pinned = !pinned; });
      ticks.add((dt) => {
        setExpanded(want()); if (!expanded) iw.to(compactW);
        for (const s of [iw, ih, ir, iF, iC]) s.step(dt, R);
        island.style.width = iw.x + "px"; island.style.height = ih.x + "px"; island.style.borderRadius = ir.x + "px";
        iFull.style.opacity = Math.max(0, iF.x * 1.4 - 0.4); iFull.style.transform = `scale(${0.92 + 0.08 * iF.x})`; iFull.style.filter = R ? "" : `blur(${(1 - iF.x) * 6}px)`;
        iCompact.style.opacity = Math.max(0, iC.x * 1.5 - 0.5); iCompact.style.filter = R ? "" : `blur(${(1 - iC.x) * 4}px)`;
        iFull.style.visibility = iF.x < 0.02 ? "hidden" : "";
      });

      // ---------- generic live item: card in the window + island, driven by states ----------
      function live(cfg) {
        apName.textContent = cfg.app; wTitle.textContent = cfg.window; wBody.dataset.glyph = iFull.dataset.glyph = cfg.glyph;
        island.querySelector(".ic").innerHTML = GLYPH[cfg.glyph];
        wBody.innerHTML = `
          <article class="card">
            <header class="c-h"><span class="c-badge">${GLYPH[cfg.glyph]}</span><span class="c-t"><b>${cfg.title}</b><small>${cfg.sub}</small></span><span class="c-when">${cfg.when}</span></header>
            <div class="c-status"><span class="st"></span></div>
            <p class="c-why"></p>
            <div class="c-ends">
              <div class="end"><small>${cfg.from.label}</small><b class="code">${cfg.from.code}</b><span class="tline"><span class="tv"></span><s class="old"></s></span><small class="tnote"></small></div>
              <div class="end r"><small>${cfg.to.label}</small><b class="code">${cfg.to.code}</b><span class="tline"><s class="old"></s><span class="tv"></span></span><small class="tnote"></small></div>
            </div>
            <div class="track"><i class="rail"></i><i class="fill"></i>${cfg.stops.map((s, i) => `<i class="node" style="left:${s * 100}%"></i>`).join("")}<span class="mover">${GLYPH[cfg.glyph]}</span></div>
            <div class="c-facts">${cfg.facts.map((f, i) => `<div class="fact" data-i="${i}"><small>${f}</small><span class="fv"><span class="v"></span><s class="old"></s></span></div>`).join("")}</div>
          </article>
          <h4 class="earlier">Earlier</h4>
          <ul class="rows">${cfg.earlier.map(([a, b, c]) => `<li><span>${a}</span><span class="m">${b}</span><span class="ok">${c}</span></li>`).join("")}</ul>`;
        iFull.innerHTML = `<div class="f-h"><span class="f-ic">${GLYPH[cfg.glyph]}</span><span class="f-t">${cfg.short}</span><span class="f-st"></span></div>
          <div class="f-big"><span class="f-a"><small>${cfg.from.code}</small><b class="fa"></b></span><span class="f-mid"></span><span class="f-b"><small>${cfg.to.code}</small><b class="fb"></b></span></div>
          <div class="f-track"><i class="rail"></i><i class="fill"></i><span class="mover">${GLYPH[cfg.glyph]}</span></div><p class="f-why"></p>`;
        const card = wBody.querySelector(".card");
        const M = {
          st: morph(card.querySelector(".st"), { font: "650 22px 'Inter Tight'" }),
          ta: morph(card.querySelector(".end .tv"), { font: "650 40px 'Inter Tight'" }),
          tb: morph(card.querySelector(".end.r .tv"), { font: "650 40px 'Inter Tight'", align: "left" }),
          lt: morph(island.querySelector(".lt"), { font: "600 14px 'Inter Tight'" }),
          tr: morph(island.querySelector(".trail"), { font: "650 14px 'Inter Tight'", align: "right" }),
          fst: morph(iFull.querySelector(".f-st"), { font: "650 15px 'Inter Tight'", align: "right" }),
          fa: morph(iFull.querySelector(".fa"), { font: "650 30px 'Inter Tight'" }),
          fb: morph(iFull.querySelector(".fb"), { font: "650 30px 'Inter Tight'", align: "right" }),
          facts: [...card.querySelectorAll(".fact .v")].map((e) => morph(e, { font: "600 16px 'Inter Tight'" })),
        };
        const why = card.querySelector(".c-why"), fWhy = iFull.querySelector(".f-why"), fMid = iFull.querySelector(".f-mid");
        const oldA = card.querySelector(".end .old"), oldB = card.querySelector(".end.r .old"), noteA = card.querySelectorAll(".tnote")[0], noteB = card.querySelectorAll(".tnote")[1];
        const prog = new Spr(0, 0.9, 1); prog.eps = 0.0005;
        const tracks = [card.querySelector(".track"), iFull.querySelector(".f-track")];
        let si = -1, color = COL.ok, drift = 0;
        const apply = (i, quiet) => {
          const s = cfg.states[i]; si = i; color = COL[s.tone];
          card.style.setProperty("--tone", color); island.style.setProperty("--tone", color);
          M.st.set(s.status, quiet); why.textContent = s.why; fWhy.textContent = s.why;
          M.ta.set(s.a, quiet); oldA.textContent = s.aOld || ""; noteA.textContent = s.aNote || "";
          M.tb.set(s.b, quiet); oldB.textContent = s.bOld || ""; noteB.textContent = s.bNote || "";
          s.facts.forEach((f, k) => { const [v, old] = Array.isArray(f) ? f : [f, ""]; M.facts[k].set(v, quiet); const o = card.querySelectorAll(".fact .old")[k]; o.textContent = old; o.parentElement.parentElement.classList.toggle("changed", !!old); });
          M.lt.set(s.lead, quiet); M.tr.set(s.trail, quiet); M.fst.set(s.status, quiet); M.fa.set(s.a, quiet); M.fb.set(s.b, quiet); fMid.textContent = s.mid || "";
          compactW = Math.max(220, 56 + M.lt.width + 24 + M.tr.width + 20);
          prog.to(s.p); drift = s.drift || 0;
          card.classList.toggle("flash", !quiet);
          if (!quiet && s.expand !== false) autoUntil = performance.now() + 2900;
        };
        apply(0, true); prog.snap(cfg.states[0].p);
        const tk = (dt) => {
          if (drift && prog.t < 0.985) prog.t = Math.min(prog.t + drift * dt, 0.985);
          prog.step(dt, R);
          for (const t of tracks) { t.style.setProperty("--p", prog.x.toFixed(4)); }
        };
        ctxTicks.add(tk);
        let timer = 0, k = 0;
        const next = () => { k = (k + 1) % cfg.states.length; apply(k, false); timer = setTimeout(next, cfg.states[k].hold || 5200); };
        timer = setTimeout(next, 1100);
        return () => { clearTimeout(timer); };
      }

      const contexts = {
        flight: () => live({
          app: "Skyline", window: "My flights", glyph: "plane", title: "SK 1414  Copenhagen to Lisbon", sub: "Airbus A320neo · Seat 14A", when: "Sat 13 Dec", short: "SK 1414 to Lisbon",
          from: { label: "Departs", code: "CPH" }, to: { label: "Arrives", code: "LIS" }, stops: [0, 1], facts: ["Gate", "Terminal", "Boarding", "Baggage"],
          earlier: [["Fri 5 Dec", "LIS to CPH, SK 1415", "Landed 22m early"], ["Sun 23 Nov", "CPH to OSL, SK 452", "On time"]],
          states: [
            { status: "On time", tone: "ok", why: "Inbound aircraft has landed in Copenhagen.", a: "13:35", b: "16:20", facts: ["B12", "3", "12:55", "Belt —"], lead: "SK 1414", trail: "On time 13:35", p: 0.0, mid: "3h 45m" },
            { status: "Delayed 45m", tone: "late", why: "Inbound aircraft left Hamburg late. New departure 14:20.", a: "14:20", aOld: "13:35", b: "17:05", bOld: "16:20", facts: ["B12", "3", "13:40", "Belt —"], lead: "SK 1414", trail: "Delayed 45m, 14:20", p: 0.0, mid: "3h 45m", hold: 5600 },
            { status: "Gate changed", tone: "late", why: "Now gate B7, 4 min walk from B12.", a: "14:20", aOld: "13:35", b: "17:05", bOld: "16:20", facts: [["B7", "B12"], "3", "13:40", "Belt —"], lead: "Gate B7", trail: "14:20", p: 0.0, mid: "3h 45m", hold: 5000 },
            { status: "Boarding", tone: "info", why: "Gate closes 14:05. Group 2 is boarding now.", a: "14:20", aOld: "13:35", b: "17:05", bOld: "16:20", facts: [["B7", "B12"], "3", "Now", "Belt —"], lead: "Boarding", trail: "B7, closes 14:05", p: 0.03, mid: "3h 45m", hold: 4600 },
            { status: "Departed 14:26", tone: "ok", why: "Lands 17:02, 3 min earlier than the new estimate.", a: "14:26", aOld: "13:35", b: "17:02", bOld: "16:20", aNote: "51m late", bNote: "42m late", facts: [["B7", "B12"], "3", "Closed", "Belt 4"], lead: "SK 1414", trail: "Lands 17:02", p: 0.12, drift: 0.035, mid: "2h 36m left", hold: 9000 },
          ],
        }),
        delivery: () => live({
          app: "Courier", window: "Orders", glyph: "bike", title: "Kanto Ramen, 2 items", sub: "Order 4821 · Paid with card ending 4821", when: "Tonight", short: "Kanto Ramen",
          from: { label: "Kitchen", code: "Kanto" }, to: { label: "Arrives", code: "Home" }, stops: [0, 0.33, 0.66, 1], facts: ["Courier", "Items", "Leave at", "Code"],
          earlier: [["Thu 11 Dec", "Linden Bakery, 3 items", "Delivered 4m early"], ["Mon 8 Dec", "Halle Market, 14 items", "Delivered"]],
          states: [
            { status: "Preparing", tone: "info", why: "The kitchen started your order at 19:12.", a: "19:12", b: "19:40", facts: ["Not yet", "2 of 2", "Door", "4821"], lead: "Preparing", trail: "Arrives 19:40", p: 0.1, drift: 0.01 },
            { status: "Picked up", tone: "ok", why: "Mikkel picked it up and is heading to you.", a: "19:24", b: "19:40", facts: ["Mikkel", "2 of 2", "Door", "4821"], lead: "Mikkel", trail: "Arrives 19:40", p: 0.36, drift: 0.02 },
            { status: "Running late, now 19:52", tone: "late", why: "Roadworks on Strand Road. New estimate 19:52.", a: "19:24", b: "19:52", bOld: "19:40", bNote: "12m late", facts: ["Mikkel", "2 of 2", "Door", "4821"], lead: "Mikkel", trail: "Late, now 19:52", p: 0.52, drift: 0.02, hold: 5600 },
            { status: "6 min away", tone: "ok", why: "Mikkel is on Quay Avenue, 1.2 km away.", a: "19:24", b: "19:51", bOld: "19:40", bNote: "11m late", facts: ["Mikkel", "2 of 2", "Door", "4821"], lead: "6 min", trail: "Arrives 19:51", p: 0.8, drift: 0.03, hold: 5200 },
            { status: "Delivered 19:51", tone: "done", why: "Left at the door. Enjoy your dinner.", a: "19:24", b: "19:51", bOld: "19:40", facts: ["Mikkel", "2 of 2", "Door", "Used"], lead: "Delivered", trail: "19:51", p: 1, hold: 5600 },
          ],
        }),
        export: () => live({
          app: "Cutroom", window: "Exports", glyph: "film", title: "Harbour film, final cut", sub: "4K ProRes 422 · 6m 14s · 412 MB", when: "Today", short: "Harbour film export",
          from: { label: "Started", code: "Render" }, to: { label: "Ready", code: "Share" }, stops: [0, 0.6, 0.85, 1], facts: ["Stage", "Frames", "Speed", "Size"],
          earlier: [["Yesterday", "Teaser, 30s", "Shared with 3 people"], ["Wed 10 Dec", "Interview cut 2", "Ready"]],
          states: [
            { status: "Rendering, 2m 50s left", tone: "info", why: "Rendering frames on this Mac. You can keep working.", a: "13:40", b: "13:46", facts: ["Render", "2,140 of 8,976", "74 fps", "98 MB"], lead: "Rendering", trail: "24%", p: 0.14, drift: 0.03 },
            { status: "Slower, now 4m 20s left", tone: "late", why: "Another app is using the GPU. New estimate 13:48.", a: "13:40", b: "13:48", bOld: "13:46", bNote: "2m later", facts: ["Render", "4,410 of 8,976", ["41 fps", "74 fps"], "205 MB"], lead: "Rendering", trail: "49%, 13:48", p: 0.3, drift: 0.035, hold: 5600 },
            { status: "Uploading to Review", tone: "info", why: "Render done. Uploading 412 MB so others can watch.", a: "13:40", b: "13:48", bOld: "13:46", facts: ["Upload", "8,976 of 8,976", "38 MB/s", "412 MB"], lead: "Uploading", trail: "212 of 412 MB", p: 0.7, drift: 0.03 },
            { status: "Ready to share", tone: "done", why: "Link copied. 3 reviewers were notified.", a: "13:40", b: "13:47", bOld: "13:46", facts: ["Done", "8,976 of 8,976", "—", "412 MB"], lead: "Ready", trail: "Link copied", p: 1, hold: 5600 },
          ],
        }),
      };

      // ---------- clock + context switcher ----------
      const segEl = stage.querySelector(".ls-seg"), thumb = segEl.querySelector(".thumb");
      const names = [["flight", "Flight"], ["delivery", "Delivery"], ["export", "Video export"]];
      segEl.insertAdjacentHTML("beforeend", names.map(([k, l]) => `<button role="tab" data-k="${k}">${l}</button>`).join(""));
      const tx = new Spr(0, 0.36, 0.86), tw = new Spr(0, 0.36, 0.86); tx.eps = tw.eps = 0.1;
      ticks.add((dt) => { tx.step(dt, R); tw.step(dt, R); thumb.style.transform = `translateX(${tx.x}px)`; thumb.style.width = tw.x + "px"; });
      let cur = null, stop = null;
      const go = (k, first) => {
        if (k === cur) return; cur = k; stop?.(); ctxTicks = new Set(); autoUntil = 0; pinned = false;
        segEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
        const b = segEl.querySelector(`[data-k="${k}"]`); tx.to(b.offsetLeft); tw.to(b.offsetWidth); if (first) { tx.snap(b.offsetLeft); tw.snap(b.offsetWidth); }
        island.querySelector(".lt").replaceChildren(); island.querySelector(".trail").replaceChildren();
        stop = contexts[k]();
      };
      segEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.k); });
      go("flight", true);
      return () => stop?.();
    },
  });
})();
