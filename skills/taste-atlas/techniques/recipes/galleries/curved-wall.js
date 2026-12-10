/* curved-wall: rows of small plates wrapped around a cylinder you stand inside.
   What it is: the approved r4-curved-shop-wall rebuilt in CSS 3D for real pictures. Every row is a full ring of plates
   around the viewer; only plates that can be on screen are drawn. The middle of the wall is farthest away and the
   sides lean in, so it reads as a room; the sides fall into shadow (one static gradient over the view, no per-plate
   filter). When it first comes into view the wall turns slowly by itself for 3.6 s, then lands on the next plate
   on a spring (all motion over in under five seconds); after the first touch, key or focus it never moves by itself again. A drag follows the finger
   1:1 (the plate under the finger stays under it), a flick hands its speed to a critically damped spring that lands
   on the nearest plate, and the page scroll nudges the rows (then they land again). Nothing runs at rest.
   Inputs: TG.curvedWall(root, { items: [{ src, alt, name, group, video? }], onFocus(item, index, { user }),
                                 onSettle(item, index, { user }) })
     root     gets .cw-view > .cw-ring > .cw-row > .cw-panel (give .cw-view a height in CSS)
     items    pictures (any 16:10 still). Plates take their picture when they come on screen, so no picture is ever
              shown twice at once (needs at least as many items as plates on screen: 14 on a phone, 30 on desktop)
     onFocus  the plate nearest the centre of the focus row (the middle row) changed: update visible text only
     onSettle the wall came to rest; user is true when a drag or a key moved it (announce only then)
     An item with `video` plays its clip once when the wall settles on it; one shared <video> moves between plates.
   Returns { dispose() }.
   Phone behaviour: two rows of smaller plates; horizontal drag with a flick, vertical swipes scroll the page
   (touch-action: pan-y); arrow keys turn one plate when focused. Off screen it stops.
   Reduced motion: no drift, no momentum, no scroll coupling and no clips; drag follows the finger and lands
   on the nearest plate without animation; keys jump one plate. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.curvedWall = function (root, opts) {
    const items = opts.items, N = items.length;
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view = document.createElement("div"); view.className = "cw-view";
    const ring = document.createElement("div"); ring.className = "cw-ring"; view.append(ring);
    const shade = document.createElement("div"); shade.className = "cw-shade"; shade.setAttribute("aria-hidden", "true");
    shade.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:1";
    view.append(shade);
    root.prepend(view);
    const DIR = [1, -0.8, 0.85]; // row speeds: the middle row turns the other way
    const RAD = 180 / Math.PI;
    let G = null, rowEls = [], slots = [], pool = [];
    let ang = 0, av = 0, target = 0, mode = "idle", raf = 0, last = 0, visible = false;
    let driftLeft = reduced ? 0 : 3.6, interacted = reduced, userTurn = false, focus = null, lastY = scrollY;
    const vt = TG.releaseVelocity();

    // ---------- geometry ----------
    const build = () => {
      const W = root.clientWidth, narrow = W < 760;
      const rows = narrow ? 2 : 3, NC = narrow ? 18 : 24;
      const pw = narrow ? Math.min(250, W * 0.6) : Math.min(340, W * 0.24), ph = pw * 0.625, gap = narrow ? 10 : 16, vg = narrow ? 12 : 18;
      const R = NC * (pw + gap) / (2 * Math.PI), P = narrow ? 900 : 1400, d0 = R * 0.6;
      if (G && G.rows === rows && G.NC === NC && Math.abs(G.pw - pw) < 1) { G.W = W; shadeFor(); return; }
      G = { W, rows, NC, pw, ph, R, P, d0, vg, step: 360 / NC, mid: Math.floor((rows - 1) / 2) };
      // projected x of a plate centre at angle a (deg) from the front, and the angle past which no plate is on screen
      G.proj = (a) => { const r = a / RAD, z = R - d0 - R * Math.cos(r), s = P / (P - z); return { x: R * Math.sin(r) * s, s }; };
      G.cull = 90; for (let a = 0; a <= 90; a++) { const { x, s } = G.proj(a); if (x - pw * s * 0.5 > W / 2 + 40) { G.cull = a + G.step * 0.5; break; } }
      view.style.perspective = P + "px";
      ring.style.transform = `translate3d(0,0,${(R - d0).toFixed(1)}px)`;
      // reuse the plates (and their <img>) across rebuilds; only sizes and slots change
      dropVideo(); focus = null; visibleIdx.clear();
      for (const s of slots) { s.el.remove(); pool.push(s.el); }
      slots = []; rowEls.forEach((r) => r.remove()); rowEls = [];
      for (let r = 0; r < rows; r++) {
        const row = document.createElement("div"); row.className = "cw-row";
        row.style.cssText = "position:absolute;left:0;top:0;transform-style:preserve-3d";
        ring.append(row); rowEls.push(row);
        for (let i = 0; i < NC; i++) {
          const el = pool.pop() || (() => { const f = document.createElement("figure"); f.className = "cw-panel"; const im = new Image(); im.alt = ""; im.decoding = "async"; im.draggable = false; f.append(im); return f; })();
          el.style.width = pw + "px"; el.style.height = ph + "px"; el.style.marginLeft = -pw / 2 + "px"; el.style.marginTop = -ph / 2 + "px";
          el.style.transform = `rotateY(${(-i * G.step).toFixed(3)}deg) translate3d(0,0,${(-R).toFixed(1)}px)`;
          el.style.visibility = "hidden"; el.classList.remove("is-front");
          row.append(el); slots.push({ el, img: el.firstChild, r, i, idx: -1, shown: false });
        }
      }
      pool = [];
      shadeFor();
      ang = snap(ang); target = ang;
      paint(true);
    };
    // side shadow: darken towards the page background as a plate turns away (60 % at 70 degrees), in view space
    const shadeFor = () => {
      const W = G.W, stops = [];
      for (let a = 0; a <= 70; a += 10) { const { x } = G.proj(a); const p = Math.min(50, (x / W) * 100); stops.push([p, (a / 70) * 60]); }
      const side = (sgn) => stops.map(([p, k]) => `color-mix(in srgb, var(--bg, #0b0b0a) ${k.toFixed(0)}%, transparent) ${(50 + sgn * p).toFixed(1)}%`);
      shade.style.background = `linear-gradient(90deg, ${[...side(-1).reverse(), ...side(1)].join(", ")})`;
    };
    const rowRot = (r) => ang * DIR[r] + r * G.step * 0.5;
    const D = () => DIR[G.mid], OFF = () => G.mid * G.step * 0.5;
    // the angle at which a plate of the focus row is exactly in front
    const snap = (x) => (Math.round((x * D() + OFF()) / G.step) * G.step - OFF()) / D();
    const plateAng = () => G.step / Math.abs(D()); // one plate, in units of ang

    // ---------- paint: three row transforms per frame; plates only change when they cross the screen edge ----------
    const visibleIdx = new Set();
    const paint = (force) => {
      const { step, NC, rows } = G;
      for (let r = 0; r < rows; r++) {
        const rot = rowRot(r);
        rowEls[r].style.transform = `translate3d(0,${((r - (rows - 1) / 2) * (G.ph + G.vg)).toFixed(1)}px,0) rotateY(${rot.toFixed(3)}deg)`;
      }
      // hide plates that left the screen first, so their pictures are free for the ones coming in
      const entering = [];
      for (const s of slots) {
        let a = s.i * step - rowRot(s.r); a = ((a % 360) + 540) % 360 - 180;
        const show = Math.abs(a) < G.cull;
        if (show === s.shown && !force) continue;
        if (!show) { if (s.shown) { s.shown = false; s.el.style.visibility = "hidden"; visibleIdx.delete(s.idx); } }
        else entering.push(s);
      }
      for (const s of entering) {
        if (s.idx < 0 || visibleIdx.has(s.idx)) { // keep its last picture if it's free, otherwise the least recently used
          let pick = -1;
          for (let k = 0; k < N; k++) { const c = (s.r * 11 + s.i * G.rows + k) % N; if (!visibleIdx.has(c)) { pick = c; break; } }
          s.idx = pick < 0 ? (s.r * 11 + s.i) % N : pick;
        }
        const src = items[s.idx].src; if (s.img.getAttribute("src") !== src) s.img.src = src;
        visibleIdx.add(s.idx); s.shown = true; s.el.style.visibility = "";
      }
      // focus: the plate of the middle row nearest the front
      const mid = G.mid; const fi = ((Math.round(rowRot(mid) / step) % NC) + NC) % NC;
      const best = slots.find((s) => s.r === mid && s.i === fi);
      if (best && best !== focus) {
        focus?.el.classList.remove("is-front"); focus = best; best.el.classList.add("is-front");
        dropVideo();
        opts.onFocus?.(items[best.idx], best.idx, { user: userTurn });
      }
    };

    // ---------- one shared clip, moved to the plate the wall settles on ----------
    let vid = null, vidFor = null;
    const dropVideo = () => {
      if (!vid || !vidFor) return;
      vid.pause(); vid.removeAttribute("src"); vid.load(); vid.remove(); vidFor.el.classList.remove("is-playing"); vidFor = null;
    };
    const playVideo = () => {
      const s = focus; if (reduced || !visible || !s || vidFor === s) return;
      const it = items[s.idx]; if (!it.video || s.played === s.idx) return;
      if (!vid) {
        vid = document.createElement("video"); vid.muted = true; vid.playsInline = true; vid.setAttribute("playsinline", ""); vid.preload = "auto"; vid.setAttribute("aria-hidden", "true");
        vid.addEventListener("playing", () => vidFor?.el.classList.add("is-playing"));
        vid.addEventListener("ended", () => { if (vidFor) { vidFor.played = vidFor.idx; vidFor.el.classList.remove("is-playing"); } });
      }
      vidFor = s; vid.src = it.video; s.el.append(vid); vid.play().catch(() => {});
    };

    // ---------- motion ----------
    const W0 = 2 * Math.PI / 0.62; // spring: settles in about 0.6 s, critically damped (no overshoot)
    const KF = 3.2;                // projection: a flick of v lands about v / KF further on
    const settleTo = (v, maxPlates = 4) => {
      if (reduced) { ang = snap(ang); av = 0; mode = "idle"; paint(); settled(); return; }
      av = v; const here = snap(ang), pa = plateAng();
      let t = snap(ang + av / KF); t = Math.max(here - pa * maxPlates, Math.min(here + pa * maxPlates, t));
      if (Math.abs(av) > 0.5 && (t - ang) * Math.sign(av) < 0) t += pa * Math.sign(av); // land ahead of the motion, never back
      target = t; mode = "spring"; kick();
    };
    const settled = () => {
      const u = userTurn; userTurn = false;
      if (focus) opts.onSettle?.(items[focus.idx], focus.idx, { user: u });
      playVideo();
    };
    const stopDrift = () => { interacted = true; if (mode === "drift") settleTo(av); };
    const step = (t) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
      if (mode === "drift") {
        av = 3.2; ang += av * dt; driftLeft -= dt; // then the spring lands it on the next plate (about a second)
        if (driftLeft <= 0) { driftLeft = 0; settleTo(av, 1); }
      } else if (mode === "spring") {
        const n = 4, h = dt / n;
        for (let i = 0; i < n; i++) { av += (-W0 * W0 * (ang - target) - 2 * W0 * av) * h; ang += av * h; }
        if (Math.abs(ang - target) < 0.02 && Math.abs(av) < 0.2) { ang = target; av = 0; mode = "idle"; paint(); settled(); return; }
      } else if (mode !== "drag-frame") { paint(); return; }
      if (mode === "drag-frame") mode = "drag";
      paint();
      if (mode !== "idle" && mode !== "drag") raf = requestAnimationFrame(step);
    };
    const kick = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(step); } };

    // ---------- input ----------
    root.style.touchAction = "pan-y";
    let drag = null;
    on(root, "pointerdown", (e) => {
      if (e.button !== 0) return;
      interacted = true; driftLeft = 0;
      const vr = view.getBoundingClientRect();
      // the row under the finger is the one that tracks it exactly
      const ry = (e.clientY - vr.top - vr.height / 2) / (G.ph + G.vg) + (G.rows - 1) / 2;
      const gr = Math.max(0, Math.min(G.rows - 1, Math.round(ry)));
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, a0: ang, live: e.pointerType === "mouse", ref: DIR[gr] };
      if (mode === "spring" || mode === "drift") { mode = "drag"; av = 0; } // catch it mid-flight
      vt.reset(); vt.add(ang, e.timeStamp);
      if (drag.live) { root.setPointerCapture(e.pointerId); mode = "drag"; }
    });
    on(root, "pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.live) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { drag.live = true; drag.x0 = e.clientX; root.setPointerCapture(e.pointerId); mode = "drag"; }
        else if (Math.abs(dy) > 8) { drag = null; if (mode === "drag") settleTo(0); return; } else return;
      }
      root.classList.add("is-dragging"); userTurn = true;
      // arc length at the front plate, corrected for its depth behind the perspective plane: 1 px of finger = 1 px of plate
      const k = (G.P + G.d0) / (G.P * G.R) * RAD;
      ang = drag.a0 - ((e.clientX - drag.x0) * k) / drag.ref;
      vt.add(ang, e.timeStamp);
      if (mode === "drag") { mode = "drag-frame"; kick(); }
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const d = drag; drag = null; root.classList.remove("is-dragging");
      if (!d.live) { if (mode === "drag") settleTo(0); return; }
      mode = "idle";
      settleTo(vt.release(e ? e.timeStamp : performance.now()));
    };
    on(root, "pointerup", end); on(root, "pointercancel", end); on(root, "lostpointercapture", (e) => { if (e.target === root) end(e); }); // not the implicit touch capture moving to root
    on(root, "keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault(); interacted = true; driftLeft = 0; userTurn = true;
      const base = mode === "spring" ? target : snap(ang), dir = e.key === "ArrowRight" ? 1 : -1;
      const t = base + dir * plateAng() * Math.sign(D());
      if (reduced) { ang = t; paint(); settled(); return; }
      target = t; mode = "spring"; kick();
    });
    on(root, "focusin", stopDrift);
    on(window, "scroll", () => {
      const d = scrollY - lastY; lastY = scrollY;
      if (!visible || reduced || drag || !G) return;
      if (mode === "drift") driftLeft = 0;
      settleTo(Math.max(-90, Math.min(90, av + d * 0.35)), 2);
    }, { passive: true });
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (!visible) { cancelAnimationFrame(raf); raf = 0; if (vid) vid.pause(); return; }
      if (!interacted && driftLeft > 0 && mode === "idle") mode = "drift";
      if (mode !== "idle") kick(); else playVideo();
    }, { rootMargin: "40px" });
    io.observe(root);
    { const ro = new ResizeObserver(() => build()); ro.observe(root); ac.signal.addEventListener("abort", () => ro.disconnect()); }
    build();
    return { get state() { return { mode, av, ang, target, visible, driftLeft, interacted }; }, dispose() { ac.abort(); io.disconnect(); cancelAnimationFrame(raf); raf = 0; visible = false; dropVideo(); vid = null; view.remove(); } };
  };
})();
