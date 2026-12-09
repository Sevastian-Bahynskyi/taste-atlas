/* velocity-ribbon: an endless ribbon of real screenshots that smears with speed and snaps clean at rest.
   What it is: one WebGL canvas draws every frame as a bent quad. Speed (from drag, flick, wheel or page scroll)
   stretches the frames along the motion, splits the colour channels and bows the ribbon; at rest the image is
   untouched. Rebuilt from our own round-4 tile r4-velocity-gallery (owner: "Love it"), turned sideways and fed with
   real reference captures instead of drawn placeholders.
   Inputs: TG.velocityRibbon(stage, { items: [{ src, name }], pinTo: <section element or null>, onFocus(item) })
     stage   the element the canvas fills (make it position:sticky inside pinTo to pin it on desktop)
     items   images as URLs or data: URIs, any aspect (cover-cropped to 16:10), and the name to show when focused
     pinTo   when set and the layout is wide, the section's scroll progress drives the ribbon (scroll on desktop)
     onFocus called with the item nearest the centre of the first row whenever it changes
     topInset, bottomInset   functions returning the px kept free above and below the ribbon (for a wordmark, a headline)
     observe  elements whose size changes should re-run the layout (the headline, once its web font arrives)
   Returns { dispose() }.
   Phone behaviour: two rows of large frames at different speeds (depth by parallax); a horizontal drag or flick moves
   them with momentum, vertical swipes still scroll the page (touch-action: pan-y). It opens with one flick of its own
   (about a second, so the smear is seen once and the gesture is taught), then only moves when you move it: nothing
   repeats, so nothing needs a pause button. Reduced motion: no intro flick and no smear, dragging still works.
   No WebGL: a native scroll-snap strip of <img>. */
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
    varying vec2 v_uv; varying vec2 v_px;
    vec3 tap(vec2 uv){ return texture2D(u_tex, mix(u_crop.xy, u_crop.zw, clamp(uv, 0.0, 1.0))).rgb; }
    void main(){
      float v = u_v, a = abs(v);
      vec2 uv = v_uv;
      vec3 col = vec3(0.0);
      float sp = v * 0.045;
      for (int i = 0; i < 5; i++) {
        float f = (float(i) / 4.0 - 0.5) * sp;
        col.r += tap(uv + vec2(f + sp * 0.55, 0.0)).r;
        col.g += tap(uv + vec2(f, 0.0)).g;
        col.b += tap(uv + vec2(f - sp * 0.55, 0.0)).b;
      }
      col /= 5.0;
      vec2 q = abs(v_px) - u_rect.zw * 0.5 + u_rad;
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_rad;
      float m = clamp(0.5 - d, 0.0, 1.0);
      col *= 1.0 - u_dim;
      gl_FragColor = vec4(col * m, m);
    }`;

  TG.velocityRibbon = function (stage, opts) {
    const items = opts.items || [];
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas");
    canvas.className = "vr-canvas"; canvas.setAttribute("aria-hidden", "true");
    stage.prepend(canvas);
    const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true, alpha: true }) || canvas.getContext("webgl", { antialias: true, premultipliedAlpha: true, alpha: true });
    if (!gl) return fallback();

    // ---------- GL setup ----------
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn("velocity-ribbon: " + gl.getProgramInfoLog(prog)); return fallback(); }
    gl.useProgram(prog);
    const U = {}; for (const n of ["u_res", "u_rect", "u_v", "u_bend", "u_tex", "u_crop", "u_rad", "u_dim"]) U[n] = gl.getUniformLocation(prog, n);
    // a strip of 40 segments so the ribbon can bow
    const SEG = 40, verts = [];
    for (let i = 0; i < SEG; i++) { const x0 = i / SEG - 0.5, x1 = (i + 1) / SEG - 0.5; verts.push(x0, -0.5, x1, -0.5, x0, 0.5, x0, 0.5, x1, -0.5, x1, 0.5); }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const isGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;

    const texW = 960; // phones have 3x screens; the captures are 960 wide, so upload them as they are
    const tex = items.map(() => null), aspect = items.map(() => 1.6);
    let alive = true;
    items.forEach((it, i) => {
      const img = new Image(); img.decoding = "async"; img.src = it.src;
      img.decode().then(() => {
        if (!alive) return;
        let src = img;
        if (img.naturalWidth > texW) { const c = document.createElement("canvas"); c.width = texW; c.height = Math.round(texW * img.naturalHeight / img.naturalWidth); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); src = c; }
        aspect[i] = img.naturalWidth / img.naturalHeight;
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (isGL2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
        else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        tex[i] = t; dirty = true;
      }).catch(() => {});
    });

    // ---------- layout ----------
    let W = 0, H = 0, dpr = 1, rows = [], dirty = true;
    const layout = () => {
      W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      // the ribbon is centred in the free band between the top inset and whatever text sits at the bottom
      const top = opts.topInset ? opts.topInset() : 64, bottom = Math.max(top + 200, H - (opts.bottomInset ? opts.bottomInset() : 0) - 20);
      const band = bottom - top;
      if (W < 760 || H > W * 1.15) { // phones and tall tablets: two rows
        let fw = Math.min(W * 0.84, 560), fh = fw * 0.625, g = Math.round(W * 0.035);
        const need = fh * 1.86 + g * 1.4; if (need > band) { const k = band / need; fw *= k; fh *= k; }
        const y0 = top + (band - (fh * 1.86 + g * 1.4)) / 2 + fh / 2;
        rows = [{ y: y0, fw, fh, gap: g, speed: 1, start: 0 }, { y: y0 + fh * 0.93 + g * 1.4, fw: fw * 0.86, fh: fh * 0.86, gap: g, speed: 0.72, start: Math.ceil(items.length / 2) }];
      } else {
        const fh = Math.min(band * 0.94, W * 0.36), fw = fh * 1.6;
        rows = [{ y: top + band / 2, fw, fh, gap: Math.round(fw * 0.05), speed: 1, start: 0 }];
      }
      dirty = true;
    };
    layout();
    { const ro = new ResizeObserver(layout); ro.observe(stage); for (const el of opts.observe || []) ro.observe(el); ac.signal.addEventListener("abort", () => ro.disconnect()); }

    // ---------- motion state ----------
    let free = 0, mom = 0, dragging = false, lastX = 0, lastT = 0, samples = [], idleAt = performance.now(), scrollOff = 0, vel = 0, prevTotal = null;
    const pinTo = opts.pinTo;
    const readPin = () => {
      if (!pinTo || W < 760) { scrollOff = 0; return; }
      const r = pinTo.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      const step = rows[0].fw + rows[0].gap;
      scrollOff = p * step * Math.min(items.length - 2, 9);
    };
    canvas.style.touchAction = "pan-y";
    on(canvas, "pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true; lastX = e.clientX; lastT = performance.now(); samples = []; mom = 0; idleAt = lastT;
      canvas.setPointerCapture(e.pointerId); stage.classList.add("is-dragging");
    });
    on(canvas, "pointermove", (e) => {
      if (!dragging) return;
      const t = performance.now(), dx = e.clientX - lastX;
      free -= dx; lastX = e.clientX; samples.push([t, dx]); while (samples.length && t - samples[0][0] > 90) samples.shift(); lastT = t; idleAt = t;
    });
    const end = () => {
      if (!dragging) return; dragging = false; stage.classList.remove("is-dragging");
      const t = performance.now(); const s = samples.filter((x) => t - x[0] < 90);
      const span = s.length ? Math.max(16, t - s[0][0]) : 16; const sum = s.reduce((a, x) => a + x[1], 0);
      mom = -(sum / span) * 1000; idleAt = t;
    };
    on(canvas, "pointerup", end); on(canvas, "pointercancel", end); on(canvas, "lostpointercapture", end);
    on(canvas, "wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { free += e.deltaX; idleAt = performance.now(); e.preventDefault(); } }, { passive: false });
    on(stage, "keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      mom += (e.key === "ArrowRight" ? 1 : -1) * 1400; idleAt = performance.now(); e.preventDefault();
    });

    let visible = true;
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: "80px" });
    io.observe(stage);

    let raf = 0, lastFrame = performance.now(), focused = -1;
    const kick = () => { if (!raf && alive) { lastFrame = performance.now(); raf = requestAnimationFrame(frame); } };
    function frame(now) {
      raf = 0;
      if (!alive || !visible) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
      readPin();
      if (!dragging) {
        if (Math.abs(mom) > 1) { free += mom * dt; mom *= Math.exp(-dt * 3.4); }
        else mom = 0;
      }
      const total = free + scrollOff;
      if (prevTotal !== null && dt > 0) {
        const raw = (total - prevTotal) / dt;
        vel += (raw - vel) * Math.min(1, dt * 10);
      }
      prevTotal = total;
      const v = reduced ? 0 : Math.max(-1, Math.min(1, vel / 2600));
      draw(total, v);
      raf = requestAnimationFrame(frame);
    }

    function draw(total, v) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.u_res, W, H);
      gl.uniform1f(U.u_bend, (W < 760 ? 26 : 46));
      gl.uniform1f(U.u_rad, W < 760 ? 10 : 14);
      gl.uniform1i(U.u_tex, 0); gl.activeTexture(gl.TEXTURE0);
      const n = items.length;
      rows.forEach((row, ri) => {
        const step = row.fw + row.gap, L = step * n, off = total * row.speed;
        gl.uniform1f(U.u_v, v * (ri ? 0.8 : 1));
        let best = -1, bestD = 1e9;
        for (let k = 0; k < n; k++) {
          const idx = (k + row.start) % n;
          let x = ((k * step - off) % L + L) % L; if (x >= L - step * 1.5) x -= L;
          const cx = x + W * 0.5 - (ri ? step * 0.35 : 0);
          if (cx + row.fw < -40 || cx - row.fw > W + 40) continue;
          if (ri === 0) { const d = Math.abs(cx - W * 0.5); if (d < bestD) { bestD = d; best = idx; } }
          if (!tex[idx]) continue;
          // cover-crop the image into a 16:10 frame
          const fa = row.fw / row.fh, ia = aspect[idx];
          let cx0 = 0, cy0 = 0, cx1 = 1, cy1 = 1;
          if (ia > fa) { const k2 = fa / ia; cx0 = (1 - k2) / 2; cx1 = cx0 + k2; } else { const k2 = ia / fa; cy1 = k2; }
          gl.uniform4f(U.u_crop, cx0, cy0, cx1, cy1);
          gl.uniform4f(U.u_rect, cx, row.y, row.fw, row.fh);
          const edge = Math.min(1, Math.abs(cx - W * 0.5) / (W * 0.62));
          gl.uniform1f(U.u_dim, ri ? 0.18 + edge * 0.2 : edge * 0.28);
          gl.bindTexture(gl.TEXTURE_2D, tex[idx]);
          gl.drawArrays(gl.TRIANGLES, 0, SEG * 6);
        }
        if (ri === 0 && best !== focused && best >= 0) { focused = best; opts.onFocus?.(items[best], best); }
      });
    }
    on(window, "scroll", kick, { passive: true });
    on(canvas, "webglcontextlost", (e) => { e.preventDefault(); alive = false; cancelAnimationFrame(raf); fallback(); });
    // one flick of its own once the first pictures are in, so the smear is seen without touching anything
    if (!reduced) { const t0 = performance.now(); const intro = () => { if (!alive) return; if (tex[0] && tex[1]) { if (!dragging && performance.now() - idleAt > 300 && mom === 0) mom = 2300; } else if (performance.now() - t0 < 4000) setTimeout(intro, 120); }; setTimeout(intro, 650); }
    kick();

    function fallback() {
      canvas.remove(); stage.classList.add("vr-fallback");
      const strip = document.createElement("div"); strip.className = "vr-strip";
      for (const it of items) { const im = new Image(); im.src = it.src; im.alt = it.name; im.loading = "lazy"; im.decoding = "async"; strip.append(im); }
      stage.prepend(strip);
      return { dispose() { ac.abort(); strip.remove(); } };
    }
    return {
      dispose() {
        alive = false; cancelAnimationFrame(raf); ac.abort(); io.disconnect();
        for (const t of tex) if (t) gl.deleteTexture(t);
        gl.deleteBuffer(buf); gl.deleteProgram(prog);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      },
    };
  };
})();
