/* velocity-ribbon: an endless ribbon of real screenshots that smears with speed and lands clean on a frame at rest.
   What it is: one WebGL canvas draws every frame as a bent quad. Speed (from drag, flick, wheel or page scroll)
   stretches the frames along the motion, splits the colour channels and bows the ribbon; at rest the image is
   untouched (one texture tap per pixel) and nothing is drawn at all. A flick coasts with platform friction, then hands
   its speed to a critically damped spring that lands a frame exactly in the centre. Rebuilt from our own round-4 tile
   r4-velocity-gallery (owner: "Love it"), turned sideways and fed with real reference captures.
   Inputs: TG.velocityRibbon(stage, { items: [{ src, name }], pinTo, onFocus(item, i, { user }), onSettle(item, i, { user }) })
     stage    the element the canvas fills (make it position:sticky inside pinTo to pin it on desktop)
     items    images as URLs or data: URIs, any aspect (cover-cropped to 16:10), and the name to show when focused
     pinTo    when set and the layout is wide, the section's scroll progress drives the ribbon (scroll on desktop)
     onFocus  the frame nearest the centre of the first row changed (update visible text only)
     onSettle the ribbon came to rest; user is true when a drag, wheel or key moved it (announce only then; never
              after the automatic intro)
     topInset, bottomInset   functions returning the px kept free above and below the ribbon (for a wordmark, a headline)
     observe  elements whose size changes should re-run the layout (the headline, once its web font arrives)
     srcWidth pixel width of the source captures (default 960): a frame is never drawn so large that its texture is
              magnified past 1.15 device px
   Returns { dispose() }.
   Loading: a poster <img> of the first frame sits where that frame will be drawn; textures are decoded off the main
   thread (createImageBitmap, scaled to the drawn size) and uploaded one per frame, front frames first, each fading in.
   Phone behaviour: two rows of large frames at different speeds (depth by parallax); a horizontal drag or flick moves
   them, vertical swipes still scroll the page (touch-action: pan-y). It opens with one flick of its own (about a
   second, so the smear is seen once and the gesture is taught), then only moves when you move it.
   Keys: ArrowLeft / ArrowRight move one frame on a spring (key repeat can't run away).
   Reduced motion: no intro flick, no smear and no momentum; a drag lands on the nearest frame without animation.
   No WebGL, a shader that won't compile or a lost context: a native scroll-snap strip of <img>. */
(() => {
  const TG = (window.TG = window.TG || {});
  const VS = `
    attribute vec2 a_pos;
    uniform vec2 u_res; uniform vec4 u_rect; uniform float u_v; uniform float u_bend;
    varying vec2 v_uv; varying vec2 v_px;
    void main(){
      float s = 1.0 + abs(u_v) * 0.16;
      vec2 local = a_pos * u_rect.zw * vec2(s, 1.0 - abs(u_v) * 0.05);
      vec2 p = u_rect.xy + local;
      float nx = (p.x / u_res.x) * 2.0 - 1.0;
      p.y += u_v * u_bend * (nx * nx - 0.35);
      v_uv = a_pos + 0.5; v_px = a_pos * u_rect.zw;
      vec2 clip = (p / u_res) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }`;
  const FS = `
    precision highp float;
    uniform sampler2D u_tex; uniform vec4 u_crop; uniform float u_v; uniform vec4 u_rect; uniform float u_rad; uniform float u_dim;
    uniform float u_dpr; uniform float u_alpha;
    varying vec2 v_uv; varying vec2 v_px;
    vec3 tap(vec2 uv){ return texture2D(u_tex, mix(u_crop.xy, u_crop.zw, clamp(uv, 0.0, 1.0))).rgb; }
    void main(){
      float v = u_v, a = abs(v);
      vec2 uv = v_uv;
      vec3 col;
      if (a < 0.002) { col = tap(uv); }
      else {
        col = vec3(0.0);
        float sp = v * 0.045;
        for (int i = 0; i < 5; i++) {
          float f = (float(i) / 4.0 - 0.5) * sp;
          col.r += tap(uv + vec2(f + sp * 0.55, 0.0)).r;
          col.g += tap(uv + vec2(f, 0.0)).g;
          col.b += tap(uv + vec2(f - sp * 0.55, 0.0)).b;
        }
        col /= 5.0;
      }
      vec2 q = abs(v_px) - u_rect.zw * 0.5 + u_rad;
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_rad;
      float m = clamp(0.5 - d * u_dpr, 0.0, 1.0) * u_alpha;
      col *= 1.0 - u_dim;
      gl_FragColor = vec4(col * m, m);
    }`;

  // a data: URI to a Blob without fetch (fetch of data: can be blocked by a sandbox's connect-src)
  const toBlob = async (src) => {
    const m = /^data:([^;,]+)?(;base64)?,/.exec(src);
    if (!m) return (await fetch(src)).blob();
    const body = src.slice(m[0].length);
    if (!m[2]) return new Blob([decodeURIComponent(body)], { type: m[1] });
    const bin = atob(body), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Blob([u], { type: m[1] || "image/webp" });
  };
  const decodeTo = async (src, width) => {
    if (typeof createImageBitmap === "function") {
      try {
        const blob = await toBlob(src);
        try { return await createImageBitmap(blob, { premultiplyAlpha: "none", resizeWidth: width, resizeQuality: "high" }); }
        catch (e) { return await createImageBitmap(blob); }
      } catch (e) { /* fall through to <img> */ }
    }
    const img = new Image(); img.decoding = "async"; img.src = src; await img.decode(); return img;
  };

  TG.velocityRibbon = function (stage, opts) {
    const items = opts.items || [];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    let current = null; // the live implementation's dispose (GL, or the fallback strip after a context loss)
    const fallback = () => {
      stage.classList.add("vr-fallback");
      const strip = document.createElement("div"); strip.className = "vr-strip";
      for (const it of items) { const im = new Image(); im.src = it.src; im.alt = it.name; im.loading = "lazy"; im.decoding = "async"; strip.append(im); }
      stage.prepend(strip);
      return () => { strip.remove(); stage.classList.remove("vr-fallback"); };
    };
    try { current = gl(stage, opts, items, reduced, coarse, () => { current?.(); current = fallback(); }); }
    catch (e) { console.warn("velocity-ribbon:", e?.message || e); current = fallback(); }
    if (!current) current = fallback();
    return { dispose() { current?.(); current = null; } };
  };

  function gl(stage, opts, items, reduced, coarse, lost) {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const canvas = document.createElement("canvas");
    canvas.className = "vr-canvas"; canvas.setAttribute("aria-hidden", "true");
    const ctxOpts = { antialias: false, premultipliedAlpha: true, alpha: true };
    const g = canvas.getContext("webgl2", ctxOpts) || canvas.getContext("webgl", ctxOpts);
    if (!g) return null;
    // ---------- GL setup (a compile or link error falls back to the strip) ----------
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s)); return s; };
    const prog = g.createProgram();
    g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(prog) || "link failed");
    g.useProgram(prog);
    const U = {}; for (const n of ["u_res", "u_rect", "u_v", "u_bend", "u_tex", "u_crop", "u_rad", "u_dim", "u_dpr", "u_alpha"]) U[n] = g.getUniformLocation(prog, n);
    const SEG = 40, verts = []; // a strip of 40 segments so the ribbon can bow
    for (let i = 0; i < SEG; i++) { const x0 = i / SEG - 0.5, x1 = (i + 1) / SEG - 0.5; verts.push(x0, -0.5, x1, -0.5, x0, 0.5, x0, 0.5, x1, -0.5, x1, 0.5); }
    const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array(verts), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, "a_pos"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const isGL2 = typeof WebGL2RenderingContext !== "undefined" && g instanceof WebGL2RenderingContext;
    stage.prepend(canvas);
    // poster: the first frame as a plain <img>, exactly where it will be drawn, until its texture is in
    const poster = new Image(); poster.className = "vr-poster"; poster.alt = ""; poster.setAttribute("aria-hidden", "true"); poster.decoding = "async";
    if (items[0]) poster.src = items[0].src;
    poster.style.cssText = "position:absolute;object-fit:cover;object-position:50% 0;pointer-events:none;transition:opacity .3s ease-out";
    stage.prepend(poster);

    // ---------- layout ----------
    let W = 0, H = 0, dpr = 1, rows = [];
    const srcW = opts.srcWidth || 960;
    const layout = () => {
      W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const top = opts.topInset ? opts.topInset() : 64, bottom = Math.max(top + 200, H - (opts.bottomInset ? opts.bottomInset() : 0) - 20);
      const band = bottom - top;
      if (W < 760 || H > W * 1.15) { // phones and tall tablets: two rows
        let fw = Math.min(W * 0.84, 560), fh = fw * 0.625; const g2 = Math.round(W * 0.035);
        const need = fh * 1.86 + g2 * 1.4; if (need > band) { const k = band / need; fw *= k; fh *= k; }
        const y0 = top + (band - (fh * 1.86 + g2 * 1.4)) / 2 + fh / 2;
        rows = [{ y: y0, fw, fh, gap: g2, speed: 1, start: 0 }, { y: y0 + fh * 0.93 + g2 * 1.4, fw: fw * 0.86, fh: fh * 0.86, gap: g2, speed: 0.72, start: Math.ceil(items.length / 2) }];
      } else {
        // never magnify the source captures past 1.15 device px: on a 2x screen that caps the frame width
        const fw = Math.min(Math.min(band * 0.94, W * 0.36) * 1.6, (srcW * 1.15) / dpr), fh = fw / 1.6;
        rows = [{ y: top + band / 2, fw, fh, gap: Math.round(fw * 0.05), speed: 1, start: 0 }];
      }
      const r0 = rows[0];
      Object.assign(poster.style, { left: (W / 2 - r0.fw / 2).toFixed(1) + "px", top: (r0.y - r0.fh / 2).toFixed(1) + "px", width: r0.fw.toFixed(1) + "px", height: r0.fh.toFixed(1) + "px", borderRadius: (W < 760 ? 10 : 14) + "px" });
      const want = Math.min(srcW, Math.ceil((r0.fw * dpr) / 32) * 32);
      if (texW && want > texW * 1.2) { texW = want; requeue(); } // grew a lot (rotation, window resize): sharper uploads
      kick();
    };

    // ---------- textures: decode off the main thread, upload one per frame, front frames first ----------
    const tex = items.map(() => null), aspect = items.map(() => 1.6), born = items.map(() => 0);
    let texW = 0, queue = [], ready = [], inflight = 0, alive = true, gen = 0;
    const order = () => {
      const n = items.length, starts = [0, Math.ceil(n / 2)];
      const dist = (i) => Math.min(...starts.map((s) => { const d = (((i - s) % n) + n) % n; return Math.min(d, n - d) * 2 - (d <= n / 2 ? 1 : 0); }));
      return items.map((_, i) => i).sort((a, b) => dist(a) - dist(b));
    };
    const pump = () => {
      while (alive && inflight < 3 && queue.length) {
        const i = queue.shift(), my = gen; inflight++;
        decodeTo(items[i].src, texW).then((bmp) => { inflight--; if (!alive || my !== gen) { bmp.close?.(); return; } ready.push([i, bmp]); kick(); pump(); })
          .catch(() => { inflight--; pump(); });
      }
    };
    const rank = []; order().forEach((i, k) => (rank[i] = k));
    const requeue = () => { gen++; queue = order(); ready.forEach(([, b]) => b.close?.()); ready = []; pump(); };
    const upload = () => {
      // keep the priority order among what has arrived
      if (!ready.length) return;
      let k = 0; for (let j = 1; j < ready.length; j++) if (rank[ready[j][0]] < rank[ready[k][0]]) k = j;
      const [i, src] = ready.splice(k, 1)[0];
      aspect[i] = (src.width || src.naturalWidth) / (src.height || src.naturalHeight);
      const t = tex[i] || g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      if (isGL2) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); }
      else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      src.close?.();
      if (!tex[i]) born[i] = performance.now();
      tex[i] = t;
    };

    // ---------- motion ----------
    // free: px the first row has moved; total = free + the pinned scroll offset. A frame k is centred at total = k*step.
    let free = 0, mom = 0, tgt = 0, mode = "idle", dragging = false, scrollOff = 0, vel = 0, prevTotal = null, kfr = 3.4, userTurn = false;
    const vt = TG.releaseVelocity();
    const OM = 2 * Math.PI / 0.55; // spring: critically damped, lands in about half a second
    const step0 = () => rows[0].fw + rows[0].gap;
    const pinTo = opts.pinTo;
    const readPin = () => {
      if (!pinTo || W < 760) { scrollOff = 0; return; }
      const r = pinTo.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      scrollOff = p * step0() * Math.min(items.length - 2, 9);
    };
    const startSpring = (v) => {
      const total = free + scrollOff, st = step0();
      if (reduced) { free = Math.round(total / st) * st - scrollOff; mom = 0; mode = "idle"; settled(); kick(); return; }
      let t = Math.round((total + v / kfr) / st) * st;
      // never behind the motion, and far enough ahead that the spring doesn't overshoot it
      if (Math.abs(v) > 1) { const s = Math.sign(v), need = Math.abs(v) / OM; while ((t - total) * s < need) t += s * st; }
      tgt = t - scrollOff; mom = v; mode = "spring"; kick();
    };
    const release = (v, touch) => {
      kfr = touch ? 2.0 : 3.4; // iOS-like deceleration on touch, a firmer stop for a mouse
      if (reduced || Math.abs(v) < 300) startSpring(reduced ? 0 : v); else { mom = v; mode = "coast"; kick(); }
    };
    let focused = -1;
    const settled = () => { const u = userTurn; userTurn = false; if (focused >= 0) opts.onSettle?.(items[focused], focused, { user: u }); };

    canvas.style.touchAction = "pan-y";
    let ptype = "mouse", lastX = 0;
    on(canvas, "pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; ptype = e.pointerType; lastX = e.clientX; mom = 0; mode = "idle"; introDone = true;
      vt.reset(); vt.add(free, e.timeStamp);
      canvas.setPointerCapture(e.pointerId); stage.classList.add("is-dragging"); kick();
    });
    on(canvas, "pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      if (dx) { free -= dx; userTurn = true; }
      vt.add(free, e.timeStamp); kick();
    });
    const end = (e) => {
      if (!dragging) return; dragging = false; stage.classList.remove("is-dragging");
      release(vt.release(e?.timeStamp ?? performance.now()), ptype !== "mouse");
    };
    on(canvas, "pointerup", end); on(canvas, "pointercancel", end); on(canvas, "lostpointercapture", end);
    let wheelT = 0;
    on(canvas, "wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); introDone = true; userTurn = true;
      free += e.deltaX; mom = 0; mode = "idle"; kick();
      clearTimeout(wheelT); wheelT = setTimeout(() => { if (!dragging) startSpring(0); }, 140);
    }, { passive: false });
    on(stage, "keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); introDone = true; userTurn = true;
      const st = step0(), total = free + scrollOff, base = mode === "spring" ? tgt + scrollOff : Math.round(total / st) * st;
      let t = base + (e.key === "ArrowRight" ? st : -st);
      t = Math.max(total - st * 2, Math.min(total + st * 2, t)); // key repeat can lead by two frames at most
      t = Math.round(t / st) * st;
      if (reduced) { free = t - scrollOff; mode = "idle"; settled(); kick(); return; }
      tgt = t - scrollOff; mode = "spring"; kick();
    });
    let scrollT = 0;
    on(window, "scroll", () => {
      if (!pinTo || W < 760) return;
      if (mode === "spring" && !dragging) mode = "idle";
      kick(); clearTimeout(scrollT); scrollT = setTimeout(() => { if (!dragging && mode === "idle") startSpring(0); }, 160);
    }, { passive: true });

    let visible = true;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: "80px" });
    io.observe(stage);

    let raf = 0, lastFrame = performance.now(), posterGone = false;
    const kick = () => { if (!raf && alive && visible) { lastFrame = performance.now(); raf = requestAnimationFrame(frame); } };
    function frame(now) {
      raf = 0;
      if (!alive || !visible) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000)); lastFrame = now;
      upload();
      const pin0 = scrollOff; readPin();
      if (!dragging) {
        if (mode === "coast") { free += mom * dt; mom *= Math.exp(-dt * kfr); if (Math.abs(mom) < 300) startSpring(mom); }
        else if (mode === "spring") {
          const n = 4, h = dt / n;
          for (let i = 0; i < n; i++) { mom += (-OM * OM * (free - tgt) - 2 * OM * mom) * h; free += mom * h; }
          if (Math.abs(free - tgt) < 0.25 && Math.abs(mom) < 4) { free = tgt; mom = 0; mode = "idle"; settled(); }
        }
      }
      const total = free + scrollOff;
      if (prevTotal !== null && dt > 0) { const raw = (total - prevTotal) / dt; vel += (raw - vel) * Math.min(1, dt * 10); }
      prevTotal = total;
      const still = !dragging && mode === "idle" && Math.abs(vel) < 3;
      if (still) vel = 0;
      const v = reduced ? 0 : Math.max(-1, Math.min(1, vel / 2600));
      const fading = draw(total, v, now);
      // keep drawing only while something moves, arrives or fades in
      const busy = !still || scrollOff !== pin0 || ready.length || fading;
      if (busy) raf = requestAnimationFrame(frame);
    }

    function draw(total, v, now) {
      g.viewport(0, 0, canvas.width, canvas.height);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(U.u_res, W, H); g.uniform1f(U.u_dpr, dpr);
      g.uniform1f(U.u_bend, W < 760 ? 26 : 46);
      g.uniform1f(U.u_rad, W < 760 ? 10 : 14);
      g.uniform1i(U.u_tex, 0); g.activeTexture(g.TEXTURE0);
      const n = items.length; let fading = false;
      rows.forEach((row, ri) => {
        const step = row.fw + row.gap, L = step * n, off = total * row.speed;
        g.uniform1f(U.u_v, v * (ri ? 0.8 : 1));
        let best = -1, bestD = 1e9;
        for (let k = 0; k < n; k++) {
          const idx = (k + row.start) % n;
          let x = ((k * step - off) % L + L) % L; if (x >= L - step * 1.5) x -= L;
          const cx = x + W * 0.5 - (ri ? step * 0.35 : 0);
          if (cx + row.fw < -40 || cx - row.fw > W + 40) continue;
          if (ri === 0) { const d = Math.abs(cx - W * 0.5); if (d < bestD) { bestD = d; best = idx; } }
          if (!tex[idx]) continue;
          const al = reduced ? 1 : Math.min(1, (now - born[idx]) / 260); if (al < 1) fading = true;
          const fa = row.fw / row.fh, ia = aspect[idx]; // cover-crop the image into a 16:10 frame
          let cx0 = 0, cy0 = 0, cx1 = 1, cy1 = 1;
          if (ia > fa) { const k2 = fa / ia; cx0 = (1 - k2) / 2; cx1 = cx0 + k2; } else { const k2 = ia / fa; cy1 = k2; }
          g.uniform4f(U.u_crop, cx0, cy0, cx1, cy1);
          g.uniform4f(U.u_rect, cx, row.y, row.fw, row.fh);
          const edge = Math.min(1, Math.abs(cx - W * 0.5) / (W * 0.62));
          g.uniform1f(U.u_dim, ri ? 0.18 + edge * 0.2 : edge * 0.28);
          g.uniform1f(U.u_alpha, al);
          g.bindTexture(g.TEXTURE_2D, tex[idx]);
          g.drawArrays(g.TRIANGLES, 0, SEG * 6);
        }
        if (ri === 0 && best !== focused && best >= 0) { focused = best; opts.onFocus?.(items[best], best, { user: userTurn }); }
      });
      // the first frame is drawn opaque: the poster under it can go
      if (!posterGone && tex[0] && now - born[0] > 280) { posterGone = true; poster.style.opacity = "0"; setTimeout(() => poster.remove(), 350); }
      return fading;
    }

    // one flick of its own once the front pictures are in, so the smear is seen without touching anything
    let introDone = reduced, introT = 0;
    if (!reduced) {
      const t0 = performance.now();
      const intro = () => {
        if (!alive || introDone) return;
        if (tex[0] && tex[1]) { introDone = true; if (!dragging && mode === "idle") { userTurn = false; kfr = 3.4; mom = 2300; mode = "coast"; kick(); } }
        else if (performance.now() - t0 < 4000) introT = setTimeout(intro, 120);
      };
      introT = setTimeout(intro, 650);
    }

    const teardown = () => {
      if (!alive) return;
      alive = false; cancelAnimationFrame(raf); raf = 0; ac.abort(); io.disconnect(); clearTimeout(introT); clearTimeout(wheelT); clearTimeout(scrollT);
      ready.forEach(([, b]) => b.close?.()); ready = [];
      if (!g.isContextLost()) { for (const t of tex) if (t) g.deleteTexture(t); g.deleteBuffer(buf); g.deleteProgram(prog); g.getExtension("WEBGL_lose_context")?.loseContext(); }
      canvas.remove(); poster.remove();
    };
    on(canvas, "webglcontextlost", (e) => { e.preventDefault(); teardown(); lost(); });
    { const ro = new ResizeObserver(layout); ro.observe(stage); for (const el of opts.observe || []) ro.observe(el); ac.signal.addEventListener("abort", () => ro.disconnect()); }
    layout();
    texW = Math.min(srcW, Math.ceil((rows[0].fw * dpr) / 32) * 32);
    queue = order(); pump();
    kick();
    return teardown;
  }
})();
