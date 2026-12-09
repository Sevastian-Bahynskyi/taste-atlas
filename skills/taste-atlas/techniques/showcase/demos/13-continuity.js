/* continuity: "Nothing teleports."
   Reference: Things 3 (Magic Plus), Vaul and Family.
   What makes the reference feel crafted:
   1. The add button is a thing you can carry. Drag it into the list and the rows part to open a gap exactly where
      the new item will land, before you let go; the gap follows your hand row by row.
   2. An item opens in place. The row grows into a card and its neighbours are pushed apart, then it shrinks back
      into the same row; you never lose your place in the list.
   3. Every move is a spring that keeps your hand's momentum: reordered rows settle into their slots, the dropped
      item lands where the gap was, and a cover flies from its row to the player rather than fading in. */
(() => {
  const ID = "continuity";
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
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const wait = (ms, sig) => new Promise((res, rej) => { const id = setTimeout(res, ms); sig.addEventListener("abort", () => { clearTimeout(id); rej(new Error("stop")); }, { once: true }); });

  DEMOS.push({
    id: ID, group: "Product UI", title: "Nothing teleports",
    idea: "Things move the way your hand moved them: the add button opens a gap where the item will land, a row grows into its card in place, and reordered rows spring into their new slots.",
    contexts: ["task list", "playlist", "itinerary", "kanban column", "form builder"],
    refs: [{ name: "Things 3 (Magic Plus)", url: "https://culturedcode.com/things/" }, { name: "Vaul", url: "https://vaul.emilkowal.ski/" }, { name: "Family", url: "https://benji.org/family-values" }],
    tech: "DOM + hand-written springs; one list engine (positions follow animated heights), pointer drag with live gap",
    libs: [],
    async mount(stage, api) {
      await Promise.race([Promise.all(["400", "500", "600", "700"].map((w) => document.fonts.load(`${w} 16px "Inter Tight"`))), new Promise((r) => setTimeout(r, 2000))]).catch(() => {});
      const R = api.reduced;
      stage.innerHTML = `<div class="ct-room"><div class="ct-fit"><div class="ct-win">
          <aside class="ct-side"><div class="lights"><i></i><i></i><i></i></div><div class="side-body"></div></aside>
          <main class="ct-main"><header class="ct-head"></header><div class="ct-list"></div><button class="ct-plus" aria-label="New item: drag into the list"><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></main>
        </div></div></div><div class="ct-ghost"></div><div class="ct-seg" role="tablist" aria-label="Context"><i class="thumb"></i></div>`;
      const fit = stage.querySelector(".ct-fit"), win = stage.querySelector(".ct-win"), side = stage.querySelector(".side-body"), head = stage.querySelector(".ct-head"),
        listEl = stage.querySelector(".ct-list"), plus = stage.querySelector(".ct-plus"), ghost = stage.querySelector(".ct-ghost"), main = stage.querySelector(".ct-main");
      let scale = 1;
      api.onResize(({ w, h: hh }) => { scale = Math.min(1, (w - 64) / 980, (hh - 90) / 660); fit.style.transform = `scale(${scale})`; });
      { const { w, h: hh } = api.size(); scale = Math.min(1, (w - 64) / 980, (hh - 90) / 660); fit.style.transform = `scale(${scale})`; }
      const ticks = new Set(); let last = 0;
      api.loop((t) => { const dt = Math.min(1 / 30, last ? t - last : 1 / 60); last = t; for (const f of ticks) f(dt, t); });

      // ---------- list engine: y of each row follows the live heights above it ----------
      function makeList(el, { spacing = 0, top = 0 } = {}) {
        const L = { items: new Map(), order: [], gapI: -1, gap: new Spr(0, 0.34, 0.9), drag: null };
        L.add = (id, node, i = L.order.length, { from = null } = {}) => {
          node.classList.add("li"); el.append(node);
          const hh = node.querySelector(".inner").offsetHeight;
          const it = { id, el: node, h: new Spr(from ?? hh, 0.4, 0.9), y: new Spr(0, 0.26, 0.92), lift: new Spr(0, 0.25, 0.8), dx: new Spr(0, 0.3, 0.9) };
          it.lift.eps = 0.001; L.items.set(id, it); L.order.splice(i, 0, id); L.layout(true, id); return it;
        };
        L.measure = (id) => { const it = L.items.get(id); return it.el.querySelector(".inner").offsetHeight; };
        L.refit = (id) => { const it = L.items.get(id); it.h.to(L.measure(id)); };
        L.remove = (id) => { const it = L.items.get(id); L.order = L.order.filter((x) => x !== id); it.h.to(0); it.el.classList.add("gone"); setTimeout(() => { it.el.remove(); L.items.delete(id); }, R ? 0 : 450); };
        L.layout = (snap, only) => {
          let y = top;
          L.order.forEach((id, i) => { if (i === L.gapI) y += L.gap.x; const it = L.items.get(id); it.y.to(y); if (snap && (!only || only === id)) it.y.snap(y); y += it.h.x + spacing; });
          for (const [id, it] of L.items) if (!L.order.includes(id) && it.el.classList.contains("gone")) { /* collapsing ghost keeps its place */ }
          return y;
        };
        L.indexAt = (y, exclude) => { const ids = L.order.filter((x) => x !== exclude); let acc = top; for (let i = 0; i < ids.length; i++) { const it = L.items.get(ids[i]); if (y < acc + it.h.x / 2) return i; acc += it.h.x + spacing; } return ids.length; };
        L.tick = (dt) => {
          L.gap.step(dt, R);
          for (const it of L.items.values()) it.h.step(dt, R);
          L.layout();
          for (const it of L.items.values()) {
            if (L.drag && L.drag.it === it) continue;
            it.y.step(dt, R); it.lift.step(dt, R); it.dx.step(dt, R);
            it.el.style.transform = `translate(${it.dx.x.toFixed(2)}px,${it.y.x.toFixed(2)}px)`; it.el.style.height = it.h.x.toFixed(2) + "px";
          }
          if (L.drag?.it) { const it = L.drag.it; it.y.step(dt, R); it.dx.step(dt, R); it.lift.step(dt, R); it.el.style.transform = `translate(${it.dx.x.toFixed(2)}px,${it.y.x.toFixed(2)}px) scale(${1 + 0.02 * it.lift.x})`; it.el.style.setProperty("--lift", it.lift.x.toFixed(3)); it.el.style.height = it.h.x + "px"; }
        };
        // reorder drag
        L.grab = (id, y) => { const it = L.items.get(id), i = L.order.indexOf(id); L.order.splice(i, 1); L.gapI = i; L.gap.snap(it.h.x + spacing); L.drag = { it, id, off: y - it.y.x }; it.lift.to(1); it.el.classList.add("dragging"); it.y.cfg(0.16, 0.9); };
        L.move = (y) => { const d = L.drag; if (!d) return; if (d.it) d.it.y.to(y - d.off); const i = L.indexAt(y, d.id); if (i !== L.gapI) { L.gapI = i; } };
        L.drop = () => { const d = L.drag; if (!d) return; const i = L.gapI; L.order.splice(i, 0, d.id); L.gapI = -1; L.gap.snap(0); d.it.lift.to(0); d.it.y.cfg(0.3, 0.84); d.it.el.classList.remove("dragging"); L.drag = null; d.it.el.style.removeProperty("--lift"); };
        // insertion gap for a new item (no row yet)
        L.openGap = (y, size) => { const i = L.indexAt(y); if (L.gapI !== i) L.gapI = i; L.gap.to(size); };
        L.closeGap = () => { L.gap.to(0); };
        ticks.add(L.tick);
        return L;
      }

      // ---------- ghost touch: shows where the demo's hand is ----------
      const gx = new Spr(0, 0.5, 0.95), gy = new Spr(0, 0.5, 0.95), gs = new Spr(0, 0.22, 0.9); gx.eps = gy.eps = 0.2; gs.eps = 0.001;
      ticks.add((dt) => { gx.step(dt, R); gy.step(dt, R); gs.step(dt, R); ghost.style.transform = `translate(${gx.x}px,${gy.x}px) translate(-50%,-50%) scale(${0.6 + 0.4 * gs.x})`; ghost.style.opacity = gs.x; });
      const winPt = (lx, ly, base = listEl) => { const b = base.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [b.left - s.left + lx * scale, b.top - s.top + ly * scale]; };
      const ghostTo = (x, y, speed = 0.5) => { gx.cfg(speed, 0.95); gy.cfg(speed, 0.95); gx.to(x); gy.to(y); };
      const ghostAt = (x, y) => { gx.snap(x); gy.snap(y); };
      const localY = (clientY) => (clientY - listEl.getBoundingClientRect().top) / scale;

      // ---------- autoplay runner (stops while you use it, resumes when you leave it alone) ----------
      let runAC = null, lastUser = -1e9, running = false;
      const userTouch = () => { lastUser = performance.now(); if (runAC) { runAC.abort(); runAC = null; gs.to(0); plusCtl?.cancel(); if (L?.drag) L.drop(); } };
      api.on(stage, "pointerdown", (e) => { if (e.isTrusted && !e.target.closest(".ct-seg")) userTouch(); });
      let script = null, resetFn = null;
      const loopRun = async () => {
        if (running || !script) return; running = true; runAC = new AbortController(); const sig = runAC.signal;
        try { while (true) { await script(sig); } } catch (e) {} finally { running = false; }
      };
      const idleCheck = setInterval(() => { if (!running && script && performance.now() - lastUser > 7000) loopRun(); }, 500);
      api.onDispose(() => clearInterval(idleCheck));

      // ---------- shared: drag the add button into the list ----------
      function plusDrag(L, { newRow, gapH, onDrop }) {
        let d = null;
        const start = (cx, cy) => {
          const b = plus.getBoundingClientRect(), mb = main.getBoundingClientRect();
          d = { x: new Spr((b.left - mb.left) / scale, 0.18, 0.86), y: new Spr((b.top - mb.top) / scale, 0.18, 0.86), s: new Spr(1, 0.25, 0.8), in: false };
          d.s.eps = 0.001; plus.classList.add("carry"); d.s.to(0.82); move(cx, cy);
        };
        const move = (cx, cy) => {
          if (!d) return; const mb = main.getBoundingClientRect(); d.x.to((cx - mb.left) / scale - 22); d.y.to((cy - mb.top) / scale - 22);
          const ly = localY(cy), lb = listEl.getBoundingClientRect(), inside = cx > lb.left && cx < lb.right && ly > -20 && ly < L.layout() + 40;
          if (inside) { L.openGap(ly, gapH); d.in = true; } else if (d.in) { L.closeGap(); d.in = false; }
        };
        const end = () => {
          if (!d) return; const was = d; d = null; plus.classList.remove("carry");
          if (was.in) { const i = L.gapI; L.gap.snap(0); L.gapI = -1; onDrop(i); } else L.closeGap();
          plus.style.transform = ""; plusXY = null;
        };
        let plusXY = null;
        const cancel = () => { if (!d) return; d = null; plus.classList.remove("carry"); plus.style.transform = ""; L.closeGap(); };
        ticks.add((dt) => { if (!d) return; d.x.step(dt, R); d.y.step(dt, R); d.s.step(dt, R); plus.style.transform = `translate(${d.x.x - plus.offsetLeft}px,${d.y.x - plus.offsetTop}px) scale(${d.s.x})`; });
        return { start, move, end, cancel, drop: (i) => onDrop(i) };
      }

      // ======================= contexts =======================
      const contexts = {};
      let L = null, plusCtl = null;
      const userDrag = (onStart, onMove, onEnd) => (e) => {
        const sx = e.clientX, sy = e.clientY; let started = false;
        const mv = (ev) => { if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) { started = true; onStart(sx, sy); } if (started) onMove(ev.clientX, ev.clientY); };
        const up = (ev) => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); if (started) onEnd(ev.clientX, ev.clientY); else onEnd(null, null, true); };
        addEventListener("pointermove", mv, { signal: api.signal }); addEventListener("pointerup", up, { signal: api.signal });
      };

      // ---------- 1. tasks ----------
      contexts.tasks = () => {
        win.dataset.app = "tasks";
        side.innerHTML = `<nav class="snav"><a>Inbox<span>3</span></a><a class="on">Today<span>6</span></a><a>Upcoming</a><a>Anytime</a><a>Someday</a></nav>
          <div class="sgrp">Projects</div><nav class="snav proj"><a><i class="pie" style="--p:.6"></i>Kitchen renovation</a><a><i class="pie" style="--p:.25"></i>Lisbon, 12–15 Dec</a><a><i class="pie" style="--p:.8"></i>Garden</a></nav>`;
        head.innerHTML = `<h1>Today</h1><p>Tuesday 9 December</p>`;
        L = makeList(listEl, { spacing: 0, top: 4 });
        const tasks = [["Call the tiler about grout colour", "Kitchen renovation", ""], ["Pay deposit for the apartment", "Lisbon, 12–15 Dec", "due"], ["Return library books", "", ""], ["Order the oak worktop sample", "Kitchen renovation", ""], ["Pick up dry cleaning", "", ""], ["Plan Saturday dinner with Ines", "Lisbon, 12–15 Dec", ""]];
        const notes = { t3: "Ask for the 40 mm sample in natural oil and the price per running metre. Delivery to Hanover St., after 10:00.", t1: "Booking reference HX-2231. Pay by bank transfer before Friday." };
        const row = (id, title, proj, due, open) => {
          const n = h("div", "task", `<div class="inner"><div class="tr"><button class="cb" aria-label="Complete"></button><span class="tt">${title}</span>${due ? '<span class="due">Due Fri</span>' : ""}</div>${proj ? `<div class="tp">${proj}</div>` : ""}
            <div class="det"><p class="nt">${notes[id] || "Add notes"}</p><div class="chips"><span class="chip">Today</span><span class="chip ghost">Add tag</span><span class="chip ghost">Checklist</span></div></div></div>`);
          n.dataset.id = id;
          n.querySelector(".cb").addEventListener("click", (e) => { e.stopPropagation(); n.classList.toggle("done"); });
          return n;
        };
        tasks.forEach((t, i) => L.add("t" + i, row("t" + i, ...t)));
        let openId = null;
        const open = (id) => { if (openId && openId !== id) close(openId); const it = L.items.get(id); it.el.classList.add("open"); openId = id; L.refit(id); it.dx.to(0); };
        const close = (id) => { const it = L.items.get(id); if (!it) return; it.el.classList.remove("open"); L.refit(id); if (openId === id) openId = null; };
        listEl.onpointerdown = (e) => {
          const r = e.target.closest(".li"); if (!r || e.target.closest(".cb") || e.target.closest("input")) return; const id = r.dataset.id;
          userDrag((x, y) => { if (openId) close(openId); L.grab(id, localY(y)); }, (x, y) => L.move(localY(y)), (x, y, click) => { if (click) { openId === id ? close(id) : open(id); } else L.drop(); })(e);
        };
        main.onpointerdown = (e) => { if (!e.target.closest(".li") && !e.target.closest(".ct-plus") && openId) close(openId); };
        let n = 0;
        plusCtl = plusDrag(L, { gapH: 40, onDrop: (i) => {
          const id = "new" + n++; const nr = row(id, "", "", "", true); nr.classList.add("open", "fresh");
          nr.querySelector(".tt").innerHTML = `<input class="ti" placeholder="New to-do" aria-label="Title">`;
          L.add(id, nr, i, { from: 40 }); if (openId) close(openId); openId = id; L.refit(id);
          return id;
        } });
        plus.onpointerdown = (e) => userDrag((x, y) => plusCtl.start(x, y), (x, y) => plusCtl.move(x, y), (x, y, click) => { if (click) plusCtl.drop(L.order.length); else plusCtl.end(); })(e);
        const typeInto = async (input, text, sig) => { for (const ch of text) { input.value += ch; await wait(38 + Math.random() * 30, sig); } };
        script = async (sig) => {
          await wait(500, sig);
          // 1) carry the add button into the list; the gap follows the hand
          const pb = plus.getBoundingClientRect(), sb = stage.getBoundingClientRect();
          const px = pb.left - sb.left + pb.width / 2, py = pb.top - sb.top + pb.height / 2;
          ghostAt(px, py); gs.to(1); await wait(450, sig); gs.to(0.8);
          plusCtl.start(pb.left + pb.width / 2, pb.top + pb.height / 2);
          const lb = listEl.getBoundingClientRect();
          const steps = [[0.62, L.items.get(L.order[5]).y.x + 20], [0.55, L.items.get(L.order[3]).y.x + 20], [0.5, L.items.get(L.order[2]).y.x + 4]];
          for (const [fx, ly] of steps) {
            const cx = lb.left + lb.width * fx, cy = lb.top + ly * scale;
            ghostTo(cx - sb.left, cy - sb.top, 0.55);
            for (let k = 0; k < 14; k++) { plusCtl.move(sb.left + gx.x, sb.top + gy.x); await wait(45, sig); }
            await wait(300, sig);
          }
          gs.to(1); plusCtl.end(); gs.to(0);
          const id = "new" + (n - 1), inp = L.items.get(id)?.el.querySelector("input");
          await wait(300, sig); if (inp) await typeInto(inp, "Book ferry to Cacilhas", sig);
          await wait(600, sig);
          if (inp) { const t = h("span", "", inp.value); inp.replaceWith(t); } close(id); L.items.get(id)?.el.classList.remove("fresh");
          await wait(1300, sig);
          // 2) open a to-do in place, then close it
          const t3 = L.items.get("t3"); const tb = t3.el.getBoundingClientRect();
          ghostAt(tb.left - sb.left + 220, tb.top - sb.top + 18); gs.to(1); await wait(350, sig); gs.to(0.8); await wait(120, sig); open("t3"); gs.to(0);
          await wait(2400, sig); close("t3"); await wait(1000, sig);
          // 3) reorder: carry "Return library books" to the top
          const lib = L.items.get("t2"), lb2 = lib.el.getBoundingClientRect();
          let cy = lb2.top - sb.top + 20; ghostAt(lb2.left - sb.left + 260, cy); gs.to(1); await wait(350, sig); gs.to(0.85);
          L.grab("t2", (cy + sb.top - listEl.getBoundingClientRect().top) / scale);
          const target = listEl.getBoundingClientRect().top - sb.top + 8 * scale;
          ghostTo(lb2.left - sb.left + 250, target, 0.7);
          for (let k = 0; k < 26; k++) { L.move((gy.x + sb.top - listEl.getBoundingClientRect().top) / scale); await wait(40, sig); }
          gs.to(1); L.drop(); gs.to(0); await wait(1600, sig);
          // tidy up for the next loop: remove the added to-do, put the books back
          L.remove(id); await wait(500, sig);
          const i2 = L.order.indexOf("t2"); L.order.splice(i2, 1); L.order.splice(2, 0, "t2"); await wait(1400, sig);
        };
      };

      // ---------- 2. playlist ----------
      contexts.playlist = () => {
        win.dataset.app = "playlist";
        const tracks = [["Harbour Lights", "Maren Holt", "3:42", ["#e8563f", "#f4c95d", "#1d3b53"]], ["Slow Signal", "The Ferrymen", "4:05", ["#2b59c3", "#f2efe4", "#11172b"]], ["Kitchen Radio", "Ada Wren", "2:58", ["#b8d8ba", "#3e5641", "#f1efe0"]], ["North Window", "Lisbet Aune", "3:31", ["#f2a7b8", "#6c2a4b", "#fbe3e8"]], ["Paper Boats", "Coastline", "3:12", ["#ff7a1a", "#1b1b1b", "#f5f5f0"]], ["Glasshouse", "Oskar Vale", "4:44", ["#7fb7be", "#0f2d36", "#d3f3ee"]], ["Night Ferry", "Hollow Pines", "5:02", ["#e9c46a", "#264653", "#2a9d8f"]]];
        const art = (pal, k, size) => { const c = document.createElement("canvas"); c.width = c.height = size * 2; const x = c.getContext("2d"); x.scale(2, 2); const [a, b, d] = pal; x.fillStyle = a; x.fillRect(0, 0, size, size);
          if (k % 3 === 0) { x.fillStyle = b; x.beginPath(); x.arc(size * 0.5, size * 0.55, size * 0.24, 0, 7); x.fill(); x.fillStyle = d; x.fillRect(0, size * 0.66, size, size * 0.34); }
          else if (k % 3 === 1) { x.fillStyle = d; for (let i = 0; i < 6; i++) x.fillRect(0, size * (0.1 + i * 0.15), size, size * 0.07); x.fillStyle = b; x.beginPath(); x.arc(size * 0.68, size * 0.38, size * 0.2, 0, 7); x.fill(); }
          else { x.fillStyle = b; x.beginPath(); x.moveTo(0, size); x.lineTo(size * 0.5, size * 0.25); x.lineTo(size, size); x.fill(); x.fillStyle = d; x.beginPath(); x.arc(size * 0.25, size * 0.25, size * 0.1, 0, 7); x.fill(); }
          return c.toDataURL(); };
        const arts = tracks.map((t, i) => art(t[3], i, 240));
        side.innerHTML = `<div class="np"><div class="np-art"><img alt="" src="${arts[0]}"></div><div class="np-t"><b>${tracks[0][0]}</b><span>${tracks[0][1]}</span></div>
          <div class="np-bar"><i></i></div><div class="np-time"><span>1:12</span><span>−2:30</span></div></div>`;
        head.innerHTML = `<h1>Up next</h1><p>Sunday drive · 7 songs, 27 min</p>`;
        L = makeList(listEl, { top: 4 });
        const row = (i) => { const [t, a, d] = tracks[i]; const n = h("div", "trk", `<div class="inner"><img class="cv" alt="" src="${arts[i]}"><span class="tn"><b>${t}</b><small>${a}</small></span><span class="du">${d}</span><span class="grip" aria-hidden="true"><i></i><i></i><i></i></span></div>`); n.dataset.id = "s" + i; return n; };
        for (let i = 1; i < tracks.length; i++) L.add("s" + i, row(i));
        let playing = 0;
        const npImg = side.querySelector(".np-art img"), npT = side.querySelector(".np-t");
        // shared element: the row's cover flies to the player and becomes the artwork
        const play = (id) => {
          const it = L.items.get(id); if (!it) return; const i = +id.slice(1); const cv = it.el.querySelector(".cv");
          const a = cv.getBoundingClientRect(), b = npImg.getBoundingClientRect(), sb = stage.getBoundingClientRect();
          const fly = h("img", "fly"); fly.src = arts[i]; stage.append(fly);
          const X = new Spr(a.left - sb.left, 0.5, 0.86), Y = new Spr(a.top - sb.top, 0.46, 0.82), S = new Spr(a.width, 0.5, 0.88), Rr = new Spr(6, 0.5, 1);
          X.to(b.left - sb.left); Y.to(b.top - sb.top); S.to(b.width); Rr.to(14 * scale);
          cv.style.visibility = "hidden";
          // the previous track drops back into the list at the top
          const prev = playing; playing = i; L.remove(id);
          setTimeout(() => { L.add("s" + prev, row(prev), 0, { from: 0 }); L.refit("s" + prev); }, R ? 0 : 160);
          npT.classList.add("swap");
          const tk = (dt) => { for (const q of [X, Y, S, Rr]) q.step(dt, R); fly.style.transform = `translate(${X.x}px,${Y.x}px)`; fly.style.width = fly.style.height = S.x + "px"; fly.style.borderRadius = Rr.x + "px";
            if (Math.abs(X.x - X.t) < 0.5 && Math.abs(Y.x - Y.t) < 0.5 && Math.abs(S.x - S.t) < 0.5) { ticks.delete(tk); npImg.src = arts[i]; npT.innerHTML = `<b>${tracks[i][0]}</b><span>${tracks[i][1]}</span>`; npT.classList.remove("swap"); requestAnimationFrame(() => fly.remove()); } };
          ticks.add(tk);
        };
        listEl.onpointerdown = (e) => {
          const r = e.target.closest(".li"); if (!r) return; const id = r.dataset.id;
          userDrag((x, y) => L.grab(id, localY(y)), (x, y) => L.move(localY(y)), (x, y, click) => { if (click) play(id); else L.drop(); })(e);
        };
        plusCtl = null;
        script = async (sig) => {
          await wait(700, sig); const sb = stage.getBoundingClientRect();
          // reorder: move the 5th song up to second place
          let id = L.order[4], it = L.items.get(id), b = it.el.getBoundingClientRect();
          ghostAt(b.right - sb.left - 30, b.top - sb.top + b.height / 2); gs.to(1); await wait(350, sig); gs.to(0.85);
          L.grab(id, (b.top + b.height / 2 - listEl.getBoundingClientRect().top) / scale);
          const t1 = L.items.get(L.order[1]).el.getBoundingClientRect();
          ghostTo(b.right - sb.left - 30, t1.top - sb.top + 4, 0.8);
          for (let k = 0; k < 28; k++) { L.move((gy.x + sb.top - listEl.getBoundingClientRect().top) / scale); await wait(40, sig); }
          gs.to(1); L.drop(); gs.to(0); await wait(1300, sig);
          // play the third song: its cover travels to the player
          id = L.order[2]; it = L.items.get(id); b = it.el.querySelector(".cv").getBoundingClientRect();
          ghostAt(b.left - sb.left + 20, b.top - sb.top + 20); gs.to(1); await wait(350, sig); gs.to(0.8); await wait(120, sig); play(id); gs.to(0);
          await wait(2600, sig);
        };
      };

      // ---------- 3. itinerary ----------
      contexts.itinerary = () => {
        win.dataset.app = "trip";
        side.innerHTML = `<div class="sgrp">Lisbon, 12–15 Dec</div><nav class="snav days"><a>Fri 12<span>3 stops</span></a><a class="on">Sat 13<span>4 stops</span></a><a>Sun 14<span>2 stops</span></a><a>Mon 15<span>Flight 16:40</span></a></nav>`;
        head.innerHTML = `<h1>Saturday</h1><p>Alfama and the river · on foot</p>`;
        L = makeList(listEl, { top: 4 });
        const stops = [["09:30", "Pastelaria Aloma", "Breakfast · Campo de Ourique", 45], ["10:40", "Tram 28 to Graça", "Board at Estrela Basílica", 25], ["11:30", "Castelo de São Jorge", "Tickets booked, gate B", 90], ["13:30", "Lunch at O Velho Eurico", "Table for 2, name Ana", 70], ["15:30", "Ferry to Cacilhas", "Cais do Sodré, every 20 min", 20]];
        const extra = { "Castelo de São Jorge": "Open 09:00–21:00. Audio guide in the app. The west terrace has the best view of the river at noon." };
        const row = (id, [time, name, sub, dur]) => { const n = h("div", "stop", `<div class="inner"><span class="tm">${time}</span><span class="dot"></span><div class="sc"><b>${name}</b><small>${sub}</small><div class="det"><p>${extra[name] || "Notes, tickets and opening hours appear here."}</p><div class="chips"><span class="chip">Directions</span><span class="chip ghost">${dur} min</span></div></div></div></div>`); n.dataset.id = id; return n; };
        stops.forEach((s, i) => L.add("p" + i, row("p" + i, s)));
        let openId = null;
        const open = (id) => { if (openId && openId !== id) close(openId); L.items.get(id).el.classList.add("open"); openId = id; L.refit(id); };
        const close = (id) => { const it = L.items.get(id); if (!it) return; it.el.classList.remove("open"); L.refit(id); if (openId === id) openId = null; };
        listEl.onpointerdown = (e) => {
          const r = e.target.closest(".li"); if (!r) return; const id = r.dataset.id;
          userDrag((x, y) => { if (openId) close(openId); L.grab(id, localY(y)); }, (x, y) => L.move(localY(y)), (x, y, click) => { if (click) { openId === id ? close(id) : open(id); } else L.drop(); })(e);
        };
        let n = 0;
        plusCtl = plusDrag(L, { gapH: 64, onDrop: (i) => {
          const id = "x" + n++; const nr = row(id, ["12:50", "Miradouro da Graça", "Viewpoint · 8 min walk from the castle", 20]); nr.classList.add("fresh");
          L.add(id, nr, i, { from: 64 }); L.refit(id); return id;
        } });
        plus.onpointerdown = (e) => userDrag((x, y) => plusCtl.start(x, y), (x, y) => plusCtl.move(x, y), (x, y, click) => { if (click) plusCtl.drop(L.order.length); else plusCtl.end(); })(e);
        script = async (sig) => {
          await wait(600, sig); const sb = stage.getBoundingClientRect();
          const pb = plus.getBoundingClientRect(); ghostAt(pb.left - sb.left + pb.width / 2, pb.top - sb.top + pb.height / 2); gs.to(1); await wait(450, sig); gs.to(0.8);
          plusCtl.start(pb.left + pb.width / 2, pb.top + pb.height / 2);
          const lb = listEl.getBoundingClientRect();
          for (const k of [4, 3]) { const yy = L.items.get(L.order[k]).y.x + 6; ghostTo(lb.left - sb.left + lb.width * 0.55, lb.top - sb.top + yy * scale, 0.6); for (let j = 0; j < 16; j++) { plusCtl.move(sb.left + gx.x, sb.top + gy.x); await wait(45, sig); } await wait(350, sig); }
          gs.to(1); plusCtl.end(); gs.to(0); await wait(2200, sig);
          const p2 = L.items.get("p2").el.getBoundingClientRect(); ghostAt(p2.left - sb.left + 260, p2.top - sb.top + 26); gs.to(1); await wait(350, sig); gs.to(0.8); await wait(120, sig); open("p2"); gs.to(0);
          await wait(2600, sig); close("p2"); await wait(1200, sig);
          L.remove("x" + (n - 1)); await wait(1400, sig);
        };
      };

      // ---------- context switcher ----------
      const segEl = stage.querySelector(".ct-seg"), thumb = segEl.querySelector(".thumb");
      const names = [["tasks", "Task list"], ["playlist", "Playlist"], ["itinerary", "Itinerary"]];
      segEl.insertAdjacentHTML("beforeend", names.map(([k, l]) => `<button role="tab" data-k="${k}">${l}</button>`).join(""));
      const tx = new Spr(0, 0.36, 0.86), tw = new Spr(0, 0.36, 0.86); tx.eps = tw.eps = 0.1;
      ticks.add((dt) => { tx.step(dt, R); tw.step(dt, R); thumb.style.transform = `translateX(${tx.x}px)`; thumb.style.width = tw.x + "px"; });
      let cur = null;
      const go = (k, first) => {
        if (k === cur) return; cur = k;
        runAC?.abort(); runAC = null; script = null; gs.snap(0);
        plusCtl?.cancel(); if (L) ticks.delete(L.tick); listEl.replaceChildren(); listEl.onpointerdown = null; plus.onpointerdown = null; main.onpointerdown = null; plus.style.transform = "";
        stage.querySelectorAll(".fly").forEach((f) => f.remove());
        segEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
        const b = segEl.querySelector(`[data-k="${k}"]`); tx.to(b.offsetLeft); tw.to(b.offsetWidth); if (first) { tx.snap(b.offsetLeft); tw.snap(b.offsetWidth); }
        contexts[k](); lastUser = -1e9;
        const wait0 = () => { if (running) return setTimeout(wait0, 50); loopRun(); }; wait0();
      };
      segEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.k); });
      go("tasks", true);
      return () => runAC?.abort();
    },
  });
})();
