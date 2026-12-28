/* sheets: "Sheets and drawers you can feel."
   Reference: Vaul (vaul.emilkowal.ski) and Apple sheets in the Liquid Glass material.
   What makes the reference feel crafted:
   1. The sheet is glued to your finger 1:1, and on release it goes where your flick was heading: the release
      velocity is projected forward and the nearest detent wins, so a short fast flick travels far.
   2. Past its last detent the sheet still moves but resists (rubber-banding), and springs back when you let go.
   3. The page behind reacts: it scales back, rounds its corners and dims as the sheet rises, and a nested sheet
      pushes the first one back the same way, so you always see the stack you are in. */
(() => {
  const ID = "sheets";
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
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const rubber = (over, dim) => (1 - 1 / (over * 0.55 / dim + 1)) * dim;
  const wait = (ms, sig) => new Promise((res, rej) => { const id = setTimeout(res, ms); sig.addEventListener("abort", () => { clearTimeout(id); rej(new Error("stop")); }, { once: true }); });

  DEMOS.push({
    id: ID, group: "Product UI", title: "Sheets and drawers you can feel",
    idea: "A sheet follows your hand 1:1, lands on the detent your flick was heading for, resists past its ends, and pushes the page behind it back so the stack stays readable.",
    contexts: ["share sheet", "shop filters", "desktop inspector", "map place card", "comment thread"],
    refs: [{ name: "Vaul", url: "https://vaul.emilkowal.ski/" }, { name: "Apple Liquid Glass (sheets)", url: "https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/" }],
    tech: "DOM + hand-written springs; release velocity projected to the nearest detent; rubber-band past the ends",
    libs: [],
    async mount(stage, api) {
      await Promise.race([Promise.all(["400", "500", "600", "700"].map((w) => document.fonts.load(`${w} 16px "Inter Tight"`))), new Promise((r) => setTimeout(r, 2000))]).catch(() => {});
      const R = api.reduced;
      stage.innerHTML = `<div class="sh-room"><div class="sh-fit"></div></div><div class="sh-ghost"></div><div class="sh-seg" role="tablist" aria-label="Context"><i class="thumb"></i></div>`;
      const fit = stage.querySelector(".sh-fit"), ghost = stage.querySelector(".sh-ghost");
      let scale = 1, FW = 410, FH = 828;
      const doFit = () => { const { w, h: hh } = api.size(); scale = Math.min(1, (w - 60) / FW, (hh - 70) / FH); fit.style.width = FW + "px"; fit.style.height = FH + "px"; fit.style.transform = `scale(${scale})`; };
      api.onResize(doFit);
      let ticks = new Set(); const gt = new Set(); let last = 0;
      api.loop((t) => { const dt = Math.min(1 / 30, last ? t - last : 1 / 60); last = t; for (const f of gt) f(dt, t); for (const f of ticks) f(dt, t); });

      // ---------- demo hand ----------
      const gx = new Spr(0, 0.4, 0.95), gy = new Spr(0, 0.4, 0.95), gs = new Spr(0, 0.2, 0.9); gx.eps = gy.eps = 0.2; gs.eps = 0.001;
      gt.add((dt) => { gx.step(dt, R); gy.step(dt, R); gs.step(dt, R); ghost.style.transform = `translate(${gx.x}px,${gy.x}px) translate(-50%,-50%) scale(${0.6 + 0.4 * gs.x})`; ghost.style.opacity = gs.x; });
      // stage px <-> client px
      const sb = () => stage.getBoundingClientRect();
      let runAC = null, lastUser = -1e9, running = false, script = null;
      api.on(stage, "pointerdown", (e) => { if (e.isTrusted && !e.target.closest(".sh-seg")) { lastUser = performance.now(); if (runAC) { runAC.abort(); runAC = null; gs.to(0); } } });
      const loopRun = async () => { if (running || !script) return; running = true; runAC = new AbortController(); const sig = runAC.signal; try { while (true) await script(sig); } catch (e) {} finally { running = false; } };
      const idle = setInterval(() => { if (!running && script && performance.now() - lastUser > 6500) loopRun(); }, 400);
      api.onDispose(() => clearInterval(idle));
      // a scripted gesture: press at a point, move with eased timing, release (velocity comes out of the motion)
      const gesture = async (ctl, x0, y0, x1, y1, ms, sig, { axis = "y", hold = 0 } = {}) => {
        const b = sb(); gx.snap(x0); gy.snap(y0); gs.to(1); await wait(260, sig); gs.to(0.82);
        ctl.start(b.left + x0, b.top + y0); if (hold) await wait(hold, sig);
        const t0 = performance.now();
        while (true) { const k = clamp((performance.now() - t0) / ms, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, x = mix(x0, x1, e), y = mix(y0, y1, e);
          gx.snap(x); gy.snap(y); ctl.move(b.left + x, b.top + y); if (k >= 1) break; await wait(16, sig); }
        ctl.end(); gs.to(0);
      };
      const tap = async (el, sig, fn) => { const b = sb(), r = el.getBoundingClientRect(); gx.snap(r.left - b.left + r.width / 2); gy.snap(r.top - b.top + r.height / 2); gs.to(1); await wait(300, sig); gs.to(0.8); await wait(120, sig); fn(); gs.to(0); };

      // ---------- drag controller with velocity projection ----------
      // pos(): current; detents(): list of rest positions; lo/hi: hard ends (rubber past them)
      function dragger({ spring, detents, lo, hi, axis = "y", closeAt = null, onClose, flip = 1 }) {
        let d = null; const S = [];
        const c = (x, y) => (axis === "y" ? y : x) / scale;
        return {
          get active() { return !!d; },
          start(x, y) { d = { p0: spring.x, c0: c(x, y) }; S.length = 0; S.push([performance.now(), spring.x]); spring.v = 0; },
          move(x, y) { if (!d) return; let p = d.p0 + (c(x, y) - d.c0) * flip; const a = lo(), b = hi();
            if (p < a) p = a - rubber(a - p, 140); if (p > b) p = b + rubber(p - b, 140);
            spring.snap(p); S.push([performance.now(), p]); while (S.length > 2 && S[S.length - 1][0] - S[0][0] > 90) S.shift(); },
          end() { if (!d) return; d = null; const a = S[0], b = S[S.length - 1], dt = Math.max(16, b[0] - a[0]) / 1000; const v = (b[1] - a[1]) / dt;
            const proj = spring.x + v * 0.18; const all = detents(); if (closeAt != null) all.push(closeAt());
            let best = all[0]; for (const q of all) if (Math.abs(q - proj) < Math.abs(best - proj)) best = q;
            spring.to(best, clamp(v, -6000, 6000)); if (closeAt != null && best === closeAt()) onClose?.(); },
        };
      }
      const bindDrag = (el, ctl, shouldStart = () => true) => {
        el.addEventListener("pointerdown", (e) => {
          if (!shouldStart(e)) return; const sx = e.clientX, sy = e.clientY; let on = false;
          const mv = (ev) => { if (!on && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 4) { on = true; ctl.start(sx, sy); } if (on) ctl.move(ev.clientX, ev.clientY); };
          const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); if (on) ctl.end(); };
          addEventListener("pointermove", mv, { signal: api.signal }); addEventListener("pointerup", up, { signal: api.signal });
        });
      };

      // ---------- phone with a page and a stack of sheets ----------
      function phone(pageHTML, cls) {
        FW = 410; FH = 828; doFit();
        fit.innerHTML = `<div class="sh-phone ${cls}"><i class="btn b1"></i><i class="btn b2"></i><i class="btn b3"></i><i class="btn b4"></i>
          <div class="sh-screen"><div class="page"><div class="sb"><span>9:41</span><span class="sbr"><i></i><i class="bat"></i></span></div>${pageHTML}</div><div class="dim"></div><div class="island"></div></div></div>`;
        const scr = fit.querySelector(".sh-screen"), page = scr.querySelector(".page"), dim = scr.querySelector(".dim"), H = 798;
        const sheets = [];
        const mk = (html, { detents, cls: c2 = "" }) => {
          const el = h("section", "sheet " + c2, `<div class="grab"><i></i></div><div class="sc">${html}</div>`); scr.append(el);
          const y = new Spr(H, 0.5, 0.88); y.eps = 0.2;
          const s = { el, y, detents: () => detents.map((f) => H * f), open: false };
          s.ctl = dragger({ spring: y, detents: s.detents, lo: () => Math.min(...s.detents()), hi: () => H, closeAt: () => H, onClose: () => { s.open = false; } });
          bindDrag(el, s.ctl, (e) => !e.target.closest("button, input, .chips, .noDrag") && (el.querySelector(".sc").scrollTop <= 0 || e.target.closest(".grab")));
          s.show = (i = 0) => { s.open = true; y.to(s.detents()[i]); };
          s.hide = () => { s.open = false; y.to(H); };
          sheets.push(s); return s;
        };
        ticks.add((dt) => {
          for (const s of sheets) s.y.step(dt, R);
          // the page: dims as any sheet rises, scales back once the top sheet passes its first detent
          const top = sheets[0]; if (!top) return;
          const med = Math.max(...top.detents()), lg = Math.min(...top.detents());
          const open = clamp((H - top.y.x) / (H - med), 0, 1), large = clamp((med - top.y.x) / (med - lg), 0, 1.15);
          page.style.transform = `translateY(${(Math.min(1, large) * 44 + Math.max(0, large - 1) * 20).toFixed(2)}px) scale(${(1 - 0.075 * Math.min(1, large)).toFixed(4)})`;
          page.style.borderRadius = (54 - 12 * Math.min(1, large)).toFixed(2) + "px";
          dim.style.opacity = (open * 0.25 + large * 0.12).toFixed(3); dim.style.pointerEvents = open > 0.05 ? "auto" : "none";
          sheets.forEach((s, i) => {
            const nested = sheets.slice(i + 1).find((n) => n.y.x < H - 2);
            let k = 0; if (nested) k = clamp((H - nested.y.x) / (H - Math.max(...nested.detents())), 0, 1);
            const sc = 1 - 0.05 * k, ty = -10 * k;
            s.el.style.transform = `translateY(${(s.y.x + ty).toFixed(2)}px) scale(${sc.toFixed(4)})`;
            s.el.style.setProperty("--k", k.toFixed(3));
            s.el.style.visibility = s.y.x >= H - 0.5 ? "hidden" : "";
          });
        });
        dim.addEventListener("click", () => { for (let i = sheets.length - 1; i >= 0; i--) if (sheets[i].y.t < H) { sheets[i].hide(); break; } });
        return { scr, page, sheets, mk, H, local: (el) => { const a = el.getBoundingClientRect(), b = sb(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height, top: a.top - b.top }; } };
      }

      const contexts = {};
      // ---------- 1. share sheet over a photo ----------
      contexts.share = () => {
        const P = phone(`<div class="photo"><canvas class="ph"></canvas></div><div class="ph-bar"><span class="pt"><b>Harbour at dusk</b><small>Today 17:42 · Nordhavn</small></span></div>
          <div class="ph-tools"><button aria-label="Share" class="shareBtn"><svg viewBox="0 0 24 24"><path d="M8.5 9H6v11h12V9h-2.5M12 14V3.5M8.5 7 12 3.5 15.5 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button aria-label="Favourite"><svg viewBox="0 0 24 24"><path d="M12 19.5C4 14 3 10.5 4.2 7.8 5.6 4.8 9.8 4.4 12 7.6c2.2-3.2 6.4-2.8 7.8.2 1.2 2.7.2 6.2-7.8 11.7z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button><button aria-label="Delete"><svg viewBox="0 0 24 24"><path d="M5 7h14M9.5 7V5h5v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`, "dark");
        // a photo painted on canvas: sky, low sun, water and the quay
        const cv = P.page.querySelector(".ph"), W = 375, Hh = 540; cv.width = W * 2; cv.height = Hh * 2; const c = cv.getContext("2d"); c.scale(2, 2);
        let g = c.createLinearGradient(0, 0, 0, Hh * 0.6); g.addColorStop(0, "#22325a"); g.addColorStop(0.55, "#a8708a"); g.addColorStop(1, "#f6b277"); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
        c.fillStyle = "rgba(255,226,180,.9)"; c.beginPath(); c.arc(W * 0.62, Hh * 0.56, 16, 0, 7); c.fill();
        g = c.createLinearGradient(0, Hh * 0.6, 0, Hh); g.addColorStop(0, "#8c6e86"); g.addColorStop(1, "#1d2440"); c.fillStyle = g; c.fillRect(0, Hh * 0.6, W, Hh * 0.4);
        for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,214,170,${0.15 + Math.random() * 0.4})`; const y = Hh * (0.61 + Math.random() * 0.3), w = 4 + Math.random() * 26; c.fillRect(W * 0.62 - w / 2 + (Math.random() - 0.5) * 40 * (y / Hh), y, w, 1.2); }
        c.fillStyle = "#151827"; c.beginPath(); c.moveTo(0, Hh * 0.6); for (let x = 0; x <= W; x += 14) c.lineTo(x, Hh * 0.6 - (x < 150 ? 10 + Math.sin(x) * 6 + (x % 42 < 14 ? 26 : 0) : x > 280 ? 18 + (x % 28 < 14 ? 12 : 0) : 4)); c.lineTo(W, Hh * 0.6); c.fill();
        c.fillStyle = "#0e1019"; c.beginPath(); c.moveTo(0, Hh); c.lineTo(0, Hh * 0.86); c.lineTo(W * 0.42, Hh * 0.93); c.lineTo(W * 0.42, Hh); c.fill();
        const people = [["Ines", "#d8c5b4"], ["Jonas", "#c4d3c8"], ["Maya", "#cfc8de"], ["Family", "#e2d0b8"]];
        const apps = [["Messages", "#34c759"], ["Mail", "#2f7ff0"], ["Notes", "#f5c94a"], ["Files", "#4a90e2"]];
        const s1 = P.mk(`<div class="sh-h"><canvas class="thumb"></canvas><span><b>Harbour at dusk</b><small>Photo · 4.2 MB</small></span><button class="x" aria-label="Close">×</button></div>
          <div class="ppl noDrag">${people.map(([n, col]) => `<button class="pp"><i style="background:${col}">${n[0]}</i><small>${n}</small></button>`).join("")}</div>
          <div class="apps noDrag">${apps.map(([n, col]) => `<button class="ap"><i style="background:${col}"></i><small>${n}</small></button>`).join("")}</div>
          <div class="acts"><button>Copy</button><button class="album">Add to album<span>›</span></button><button>Duplicate</button><button>Hide</button><button>Save to Files</button><button>Print</button><button>Edit location</button></div>`, { detents: [0.47, 0.08] });
        s1.el.querySelector(".thumb").getContext("2d").drawImage(cv, 0, 0, 300, 300);
        const albums = [["Nordhavn walks", 48], ["Lisbon, December", 212], ["Kitchen, before and after", 36], ["Favourites", 1204]];
        const s2 = P.mk(`<div class="sh-h"><span><b>Add to album</b><small>1 photo</small></span><button class="x" aria-label="Back">×</button></div>
          <div class="alb">${albums.map(([n, k], i) => `<button><i style="--h:${i * 70}"></i><span><b>${n}</b><small>${k} items</small></span></button>`).join("")}</div>`, { detents: [0.55, 0.12], cls: "nested" });
        s1.el.querySelector(".x").onclick = () => s1.hide(); s2.el.querySelector(".x").onclick = () => s2.hide();
        s1.el.querySelector(".album").onclick = () => s2.show(0);
        P.page.querySelector(".shareBtn").onclick = () => s1.show(0);
        s2.el.querySelectorAll(".alb button").forEach((b) => (b.onclick = () => { s2.hide(); setTimeout(() => s1.hide(), 260); }));
        script = async (sig) => {
          await wait(500, sig);
          await tap(P.page.querySelector(".shareBtn"), sig, () => s1.show(0)); await wait(1300, sig);
          const L = (el) => P.local(el);
          let g0 = L(s1.el.querySelector(".grab"));
          await gesture(s1.ctl, g0.x, g0.y + 4, g0.x, g0.y - 130, 260, sig); await wait(1300, sig);   // a short fast flick reaches the large detent
          g0 = L(s1.el.querySelector(".grab"));
          await gesture(s1.ctl, g0.x, g0.y + 4, g0.x, g0.y - 120, 900, sig); await wait(900, sig);   // pulling past the top resists, then springs back
          await tap(s1.el.querySelector(".album"), sig, () => s2.show(0)); await wait(2000, sig);
          await tap(s2.el.querySelector(".x"), sig, () => s2.hide()); await wait(1000, sig);
          g0 = L(s1.el.querySelector(".grab"));
          await gesture(s1.ctl, g0.x, g0.y + 4, g0.x, g0.y + 160, 240, sig); await wait(1500, sig);  // a flick down dismisses
        };
      };

      // ---------- 2. shop filters ----------
      contexts.filters = () => {
        const items = [["Merino crew", "Oat", "€89", "#d9cbb3"], ["Boxy overshirt", "Moss", "€120", "#7d8b6a"], ["Rib beanie", "Rust", "€35", "#b65d3b"], ["Wool trousers", "Charcoal", "€140", "#4a4c52"], ["Linen shirt", "Sky", "€79", "#a9c3d9"], ["Knit vest", "Cream", "€95", "#ece4d2"]];
        const shirt = '<svg viewBox="0 0 100 100"><path d="M34 18 20 26l-10 20 13 6 6-10v42h42V42l6 10 13-6-10-20-14-8c-2 6-8 10-16 10s-14-4-16-10z" fill="rgba(0,0,0,.16)"/></svg>';
        const P = phone(`<header class="shop-h"><b>Knitwear</b><span>128 items</span></header><div class="chips-top"><button class="filtBtn">Filters · 2</button><span>Size M</span><span>Under €150</span></div>
          <div class="grid">${items.map(([n, c2, p, col]) => `<div class="prod"><div class="pi" style="background:${col}">${shirt}</div><b>${n}</b><small>${c2} · ${p}</small></div>`).join("")}</div>`, "light shop");
        const s1 = P.mk(`<div class="sh-h"><span><b>Filters</b><small>128 results</small></span><button class="x" aria-label="Close">×</button></div>
          <div class="f-sec"><small>Sort</small><div class="seg noDrag"><button class="on">Relevant</button><button>Newest</button><button>Price</button></div></div>
          <div class="f-sec"><small>Size <button class="guide">Size guide ›</button></small><div class="chips noDrag">${["XS", "S", "M", "L", "XL"].map((s) => `<button class="${s === "M" ? "on" : ""}">${s}</button>`).join("")}</div></div>
          <div class="f-sec"><small>Colour</small><div class="sw noDrag">${["#d9cbb3", "#7d8b6a", "#b65d3b", "#4a4c52", "#a9c3d9", "#ece4d2"].map((c3, i) => `<button style="--c:${c3}" class="${i === 1 ? "on" : ""}" aria-label="Colour ${i + 1}"></button>`).join("")}</div></div>
          <div class="f-sec"><small>Price, up to €150</small><div class="range"><i style="width:62%"></i><b style="left:62%"></b></div></div>
          <div class="f-sec"><small>Material</small><div class="chips noDrag"><button class="on">Merino</button><button>Cotton</button><button>Linen</button><button>Cashmere</button></div></div>
          <button class="show">Show 128 results</button>`, { detents: [0.4, 0.1] });
        const s2 = P.mk(`<div class="sh-h"><span><b>Size guide</b><small>Merino crew</small></span><button class="x" aria-label="Back">×</button></div>
          <table class="tbl"><tr><th>Size</th><th>Chest</th><th>Length</th></tr>${[["S", "96", "68"], ["M", "102", "70"], ["L", "108", "72"], ["XL", "114", "74"]].map((r) => `<tr><td>${r.join("</td><td>")}</td></tr>`).join("")}</table><p class="note">Measured flat, in cm. Between sizes? Take the larger one for a relaxed fit.</p>`, { detents: [0.48], cls: "nested" });
        s1.el.querySelectorAll(".chips button, .seg button, .sw button").forEach((b) => (b.onclick = () => { [...b.parentElement.children].forEach((x) => x.classList.toggle("on", x === b)); }));
        s1.el.querySelector(".x").onclick = () => s1.hide(); s2.el.querySelector(".x").onclick = () => s2.hide(); s1.el.querySelector(".show").onclick = () => s1.hide();
        s1.el.querySelector(".guide").onclick = () => s2.show(0); P.page.querySelector(".filtBtn").onclick = () => s1.show(0);
        script = async (sig) => {
          await wait(500, sig);
          await tap(P.page.querySelector(".filtBtn"), sig, () => s1.show(0)); await wait(1300, sig);
          let g0 = P.local(s1.el.querySelector(".grab"));
          await gesture(s1.ctl, g0.x, g0.y + 4, g0.x, g0.y - 110, 230, sig); await wait(1200, sig);
          await tap(s1.el.querySelectorAll(".chips button")[3], sig, () => s1.el.querySelectorAll(".chips button")[3].click()); await wait(700, sig);
          await tap(s1.el.querySelector(".guide"), sig, () => s2.show(0)); await wait(2000, sig);
          g0 = P.local(s2.el.querySelector(".grab"));
          await gesture(s2.ctl, g0.x, g0.y + 4, g0.x, g0.y + 140, 260, sig); await wait(1000, sig);    // flick the nested sheet away
          g0 = P.local(s1.el.querySelector(".grab"));
          await gesture(s1.ctl, g0.x, g0.y + 4, g0.x, g0.y + 90, 700, sig); await wait(1200, sig);    // a slow drag settles on the medium detent
          await tap(s1.el.querySelector(".show"), sig, () => s1.hide()); await wait(1500, sig);
        };
      };

      // ---------- 3. desktop inspector: a horizontal drawer with detents ----------
      contexts.inspector = () => {
        FW = 980; FH = 640; doFit();
        fit.innerHTML = `<div class="sh-win"><div class="w-bar"><span class="lights"><i></i><i></i><i></i></span><span class="w-t">Poster, Nordhavn open studios</span><button class="w-btn" aria-label="Toggle inspector"><svg viewBox="0 0 20 20"><rect x="2.5" y="3.5" width="15" height="13" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12.5 3.5v13" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
          <div class="w-main"><div class="canvas"><div class="board"><div class="pz"><div class="pz-k">Sat 17 – Sun 18 January</div><div class="pz-t">Open<br>studios</div><div class="pz-b">Nordhavn, 34 workshops<br>Free entry, 11:00 – 18:00</div></div></div></div>
          <aside class="insp"><div class="edge" aria-label="Resize inspector"><i></i></div><div class="ins-in"><div class="pane p1">
            <div class="ih">Text layer</div>
            <div class="row"><small>Position</small><div class="two"><span>X <b>48</b></span><span>Y <b>212</b></span></div></div>
            <div class="row"><small>Size</small><div class="two"><span>W <b>420</b></span><span>H <b>236</b></span></div></div>
            <button class="row nav"><small>Fill</small><span class="fill"><i></i>#F3EDE2</span><span class="chev">›</span></button>
            <div class="row"><small>Type</small><div class="tt">Inter Tight, Bold<br><span>112 / 96, −3%</span></div></div>
            <div class="row"><small>Layer</small><div class="two"><span>Opacity <b>100%</b></span><span>Blend <b>Normal</b></span></div></div></div>
            <div class="pane p2"><button class="ih back">‹ Fill</button><div class="pick"><i></i></div><div class="hue"><b></b></div><div class="swatches">${["#f3ede2", "#1f3d36", "#e0553f", "#f2c14e", "#2f5d8a", "#111"].map((c3) => `<i style="background:${c3}"></i>`).join("")}</div></div>
          </div></aside></div></div>`;
        const ins = fit.querySelector(".insp"), board = fit.querySelector(".board"), canvas = fit.querySelector(".canvas"), inIn = fit.querySelector(".ins-in"), main = fit.querySelector(".w-main");
        const wS = new Spr(290, 0.5, 0.88); wS.eps = 0.2; const push = new Spr(0, 0.42, 0.9); push.eps = 0.002;
        const det = () => [0, 290, 410];
        const ctl = dragger({ spring: wS, detents: det, lo: () => 0, hi: () => 410, axis: "x", flip: -1 });
        bindDrag(fit.querySelector(".edge"), ctl);
        fit.querySelector(".w-btn").onclick = () => wS.to(wS.t > 0 ? 0 : 290);
        fit.querySelector(".nav").onclick = () => push.to(1); fit.querySelector(".back").onclick = () => push.to(0);
        ticks.add((dt) => {
          wS.step(dt, R); push.step(dt, R);
          const w = Math.max(0, wS.x); ins.style.width = w + "px";
          const cw = 980 - Math.max(0, wS.x), k = Math.min(1, (cw - 80) / 520, (640 - 44 - 80) / 680);
          board.style.transform = `translate(-50%,-50%) scale(${k.toFixed(4)})`;
          inIn.style.setProperty("--push", push.x.toFixed(4));
          inIn.style.width = Math.max(290, wS.x) + "px";
        });
        const edgeL = () => P2(fit.querySelector(".edge"));
        const P2 = (el) => { const a = el.getBoundingClientRect(), b = sb(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 }; };
        script = async (sig) => {
          await wait(600, sig);
          let e = edgeL(); await gesture(ctl, e.x, e.y, e.x - 70, e.y, 220, sig); await wait(1300, sig);   // a quick flick opens the wide detent
          e = edgeL(); await gesture(ctl, e.x, e.y, e.x - 110, e.y, 900, sig); await wait(1000, sig);     // past the widest detent it resists
          await tap(fit.querySelector(".nav"), sig, () => push.to(1)); await wait(1800, sig);
          await tap(fit.querySelector(".back"), sig, () => push.to(0)); await wait(1000, sig);
          e = edgeL(); await gesture(ctl, e.x, e.y, e.x + 120, e.y, 240, sig); await wait(1300, sig);     // flick right: back to the compact detent
          e = edgeL(); await gesture(ctl, e.x, e.y, e.x + 180, e.y, 220, sig); await wait(1300, sig);     // and closed
          await tap(fit.querySelector(".w-btn"), sig, () => wS.to(290)); await wait(1200, sig);
        };
      };

      // ---------- context switcher ----------
      const segEl = stage.querySelector(".sh-seg"), thumb = segEl.querySelector(".thumb");
      const names = [["share", "Share sheet"], ["filters", "Shop filters"], ["inspector", "Desktop inspector"]];
      segEl.insertAdjacentHTML("beforeend", names.map(([k, l]) => `<button role="tab" data-k="${k}">${l}</button>`).join(""));
      const tx = new Spr(0, 0.36, 0.86), tw = new Spr(0, 0.36, 0.86); tx.eps = tw.eps = 0.1;
      gt.add((dt) => { tx.step(dt, R); tw.step(dt, R); thumb.style.transform = `translateX(${tx.x}px)`; thumb.style.width = tw.x + "px"; });
      let cur = null;
      const go = (k, first) => {
        if (k === cur) return; cur = k; runAC?.abort(); runAC = null; script = null; gs.snap(0); ticks = new Set();
        segEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
        const b = segEl.querySelector(`[data-k="${k}"]`); tx.to(b.offsetLeft); tw.to(b.offsetWidth); if (first) { tx.snap(b.offsetLeft); tw.snap(b.offsetWidth); }
        stage.dataset.ctx = k; contexts[k](); lastUser = -1e9;
        const w0 = () => { if (running) return setTimeout(w0, 50); loopRun(); }; w0();
      };
      segEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.k); });
      go("share", true);
      return () => runAC?.abort();
    },
  });
})();
