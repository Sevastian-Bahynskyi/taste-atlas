/* demo-stage: runs one showcase demo inside a slot, with the same `api` as taste-atlas/techniques/showcase/shell.html.
   What it is: the runtime the demo carousel uses to mount a heavy three.js or DOM demo, and to take it down completely
   (event listeners, frame callbacks, its own ScrollTriggers, WebGL contexts) when it leaves the screen. One demo is
   alive at a time, and everything the demo registers after a stop is disposed at once (no leak if the user leaves
   while the demo is still loading).
   Libraries: three.js and GSAP are inlined in the page as <script type="text/plain" data-lib="three|three/addons/…|gsap">
     and loaded from there (a blob: module, then a data: module), so the demos run offline. Only if a library is not
     inlined does it fall back to the network (import map / CDN).
   Inputs: TG.demoStage.mount(slot, demoId, { minW, crop, drive }) where window.DEMOS holds the demo objects
     ({ id, libs, mount(stage, api) }). minW: lay the demo out at this logical width and scale it down to fit, so a
     demo designed for a wide stage is never cropped. crop: [layoutW, x, w] lays the demo out layoutW wide and fills the
     slot's width with the strip x..x+w of it. In both cases a WebGL renderer passed to api.gl() renders at
     devicePixelRatio * scale, so no pixels are drawn only to be shrunk away (api.scale() reads the factor).
     drive: true gives the demo a virtual scroller: its scrollTop/scrollHeight/clientHeight are plain numbers the
     page sets with ctl.setProgress(p) (0..1), so no layout is read or written per frame and no scroll event is faked.
   Returns a controller { id, slot, stop(), scroller, ready: Promise, setProgress(p), progress(), loop(fn) }.
     loop(fn) runs fn on the demo's own frame callback (one rAF for the demo and whatever drives it).
   Phone behaviour: none of its own; the carousel decides when to mount (on phones only after a tap). */
(() => {
  const TG = (window.TG = window.TG || {});
  const GS = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
  const PLUG = ["ScrollTrigger", "SplitText", "Flip", "Draggable", "InertiaPlugin", "Observer", "CustomEase", "MorphSVGPlugin", "DrawSVGPlugin", "ScrambleTextPlugin", "MotionPathPlugin"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inlined = (name) => document.querySelector(`script[type="text/plain"][data-lib="${name}"]`)?.textContent || null;
  const loadScript = (src) => new Promise((res, rej) => {
    const prev = document.querySelector(`script[data-src="${src}"]`);
    if (prev) { prev.dataset.ok ? res() : prev.addEventListener("load", res, { once: true }); return; }
    const s = document.createElement("script"); s.src = src; s.dataset.src = src; s.crossOrigin = "anonymous";
    s.onload = () => { s.dataset.ok = "1"; res(); }; s.onerror = () => rej(new Error("offline: could not load " + src)); document.head.append(s);
  });
  const runInline = (name) => { const code = inlined(name); if (!code) return false; const s = document.createElement("script"); s.textContent = code; document.head.append(s); return true; };
  // an ES module from inlined text: blob: first, then data: (one of them is allowed by most sandboxes)
  const modUrl = {};
  const importText = async (name, code) => {
    if (modUrl[name]) return import(modUrl[name]);
    const tries = [() => URL.createObjectURL(new Blob([code], { type: "text/javascript" })), () => "data:text/javascript;charset=utf-8," + encodeURIComponent(code)];
    let err;
    for (const mk of tries) { const u = mk(); try { const m = await import(u); modUrl[name] = u; return m; } catch (e) { err = e; } }
    throw err;
  };
  const three = async () => {
    if (window.THREE) return window.THREE;
    const code = inlined("three");
    try { if (code) return (window.THREE = await importText("three", code)); } catch (e) { console.warn("inline three failed", e); }
    try { return (window.THREE = await import("three")); } catch (e) { throw new Error("offline: three.js needs a connection"); }
  };
  const addon = async (path) => {
    const code = inlined("three/addons/" + path);
    if (code && modUrl.three) return importText("three/addons/" + path, code.replace(/from\s*(['"])three\1/g, `from "${modUrl.three}"`));
    try { return await import("three/addons/" + path); } catch (e) { throw new Error("offline: three.js addon needs a connection"); }
  };
  async function loadLibs(names = []) {
    const want = names.filter((n) => n !== "three");
    if (want.length && !window.gsap) { if (!runInline("gsap")) await loadScript(GS + "gsap.min.js"); }
    if (window.gsap) gsap.ticker.lagSmoothing(500, 33); // a long frame (a demo mounting) must not make tweens jump
    const plugins = want.filter((n) => PLUG.includes(n));
    await Promise.all(plugins.map((n) => (window[n] || runInline("gsap/" + n) ? null : loadScript(GS + n + ".min.js"))));
    if (window.gsap && plugins.length) gsap.registerPlugin(...plugins.map((n) => window[n]).filter(Boolean));
    if (names.includes("three")) await three();
  }

  const nativeGet = (prop) => Object.getOwnPropertyDescriptor(Element.prototype, prop).get;
  function mount(slot, id, opts = {}) {
    const d = (window.DEMOS || []).find((x) => x.id === id);
    if (!d) throw new Error("no demo " + id);
    const ac = new AbortController(), disposers = [], gl = [], frameFns = new Set();
    let stopped = false, raf = 0, scaleK = 1, triggersBefore = null;
    const host = document.createElement("div");
    host.className = "demo d-" + d.id;
    slot.append(host);
    const minW = opts.minW || 0;
    const fit = () => {
      const sw = slot.clientWidth, sh = slot.clientHeight;
      if (opts.crop) { const [LW, cx, cw] = opts.crop, k = sw / cw; scaleK = k; host.style.cssText = `position:absolute;inset:auto;left:0;top:0;width:${LW}px;height:${(sh / k).toFixed(1)}px;transform:translateX(${(-cx * k).toFixed(1)}px) scale(${k.toFixed(4)});transform-origin:0 0`; }
      else if (minW && sw < minW) { const k = sw / minW; scaleK = k; host.style.cssText = `position:absolute;inset:auto;left:0;top:0;width:${minW}px;height:${(sh / k).toFixed(1)}px;transform:scale(${k.toFixed(4)});transform-origin:0 0`; }
      else { scaleK = 1; host.style.cssText = "position:absolute;inset:0"; }
      for (const r of gl) r.__tgRepix?.();
    };
    fit();
    const runDisposer = (f) => { try { f(); } catch (e) { console.warn(e); } };
    const disposeGL = (r) => { try { r.dispose?.(); r.forceContextLoss?.(); } catch (e) {} };
    const ctl = { id: d.id, slot, scroller: null, stop() {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf); raf = 0; frameFns.clear(); ac.abort();
      // only the triggers this demo made: the page may have its own
      if (window.ScrollTrigger && triggersBefore) ScrollTrigger.getAll().filter((t) => !triggersBefore.has(t)).forEach((t) => t.kill());
      for (const f of disposers.splice(0).reverse()) runDisposer(f);
      for (const r of gl.splice(0)) disposeGL(r);
      host.remove(); slot.querySelector(".tg-err")?.remove();
    } };
    { const ro = new ResizeObserver(fit); ro.observe(slot); disposers.push(() => ro.disconnect()); }
    const tick = (t) => { raf = 0; if (stopped || !frameFns.size) return; raf = requestAnimationFrame(tick); if (document.hidden) return; for (const f of frameFns) f(t / 1000); };
    const loop = (fn) => { if (stopped) return () => {}; frameFns.add(fn); if (!raf) raf = requestAnimationFrame(tick); return () => frameFns.delete(fn); };
    ctl.loop = loop;
    let prog0 = 0; // a progress set before the demo made its scroller is kept for it
    ctl.setProgress = (p) => { prog0 = Math.min(1, Math.max(0, p)); }; ctl.progress = () => prog0;
    const api = {
      stage: host, reduced, signal: ac.signal,
      size: () => ({ w: host.clientWidth, h: host.clientHeight }),
      scale: () => scaleK,
      on: (target, type, fn, o = {}) => { if (!stopped) target.addEventListener(type, fn, { ...o, signal: ac.signal }); },
      onDispose: (fn) => { if (stopped) runDisposer(fn); else disposers.push(fn); },
      loop,
      onResize(fn) { if (stopped) return; const ro = new ResizeObserver(() => fn(api.size())); ro.observe(host); disposers.push(() => ro.disconnect()); },
      gl(renderer) {
        if (stopped) { disposeGL(renderer); return renderer; }
        // render at the pixels actually shown: devicePixelRatio * the fit scale
        if (typeof renderer.setPixelRatio === "function") {
          const orig = renderer.setPixelRatio.bind(renderer); let want = renderer.getPixelRatio?.() || 1;
          renderer.setPixelRatio = (r) => { want = r; orig(Math.max(0.5, r * scaleK)); };
          renderer.__tgRepix = () => orig(Math.max(0.5, want * scaleK));
        }
        gl.push(renderer); return renderer;
      },
      scroller(className = "") {
        const el = document.createElement("div"); el.className = "scroller " + className;
        el.style.cssText = opts.drive ? "position:absolute;inset:0;overflow:hidden" : "position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:auto";
        const content = document.createElement("div"); content.className = "content"; el.append(content); host.append(el);
        ctl.scroller = el;
        if (opts.drive) {
          // a virtual playhead: sizes are measured on resize only, the position is a number the page sets
          let prog = prog0, ch = 0, sh = 0, measured = false;
          const gH = nativeGet("scrollHeight"), gC = nativeGet("clientHeight");
          const measure = () => { ch = gC.call(el); sh = gH.call(el); measured = true; };
          const ro = new ResizeObserver(measure); ro.observe(el); ro.observe(content); disposers.push(() => ro.disconnect());
          const m = () => { if (!measured) measure(); return Math.max(0, sh - ch); };
          Object.defineProperties(el, {
            scrollTop: { configurable: true, get: () => prog * m(), set: (v) => { const mx = m(); prog = mx > 0 ? Math.min(1, Math.max(0, v / mx)) : 0; } },
            scrollHeight: { configurable: true, get: () => (m(), sh) },
            clientHeight: { configurable: true, get: () => (m(), ch) },
          });
          ctl.setProgress = (p) => { prog = Math.min(1, Math.max(0, p)); };
          ctl.progress = () => prog;
        }
        return { el, content };
      },
      three: async () => { await loadLibs(["three"]); return window.THREE; },
      addon: (path) => addon(path),
      libs: (names) => loadLibs(names),
    };
    host.innerHTML = '<div class="tg-loading" role="status">Loading the demo</div>';
    ctl.ready = (async () => {
      try {
        await loadLibs(d.libs || []); await window.__fontsReady;
        if (stopped) return false;
        if (window.ScrollTrigger) triggersBefore = new Set(ScrollTrigger.getAll());
        host.replaceChildren();
        const r = await d.mount(host, api);
        if (typeof r === "function") { if (stopped) runDisposer(r); else disposers.push(r); }
        return !stopped;
      } catch (e) {
        console.warn("[" + d.id + "]", e);
        if (stopped) return false;
        host.replaceChildren();
        const offline = /offline|fetch|import|network|load/i.test(String(e?.message || e));
        const err = new Error(offline ? "offline" : /webgl/i.test(String(e?.message)) ? "webgl" : "failed"); err.kind = err.message;
        throw err;
      }
    })();
    return ctl;
  }
  TG.demoStage = { mount, loadLibs };
})();
