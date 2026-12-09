/* demo-stage: runs one showcase demo inside a slot, with the same `api` as taste-atlas/techniques/showcase/shell.html.
   What it is: the runtime the demo carousel uses to mount a heavy three.js or DOM demo, and to take it down completely
   (event listeners, frame callbacks, ScrollTriggers, WebGL contexts) when it leaves the screen. One demo is alive at a time.
   Inputs: TG.demoStage.mount(slot, demoId, { minW, drive }) where window.DEMOS holds the demo objects
     ({ id, libs, mount(stage, api) }). minW: lay the demo out at this logical width and scale it down to fit, so a
     demo designed for a wide stage is never cropped. drive: true makes the demo's own scroller non-scrollable, so the
     page or a scrub control owns its playhead (no scroll trap); read it back with ctl.scroller.
     crop: [layoutW, x, w] lays the demo out layoutW wide and fills the slot's width with the strip x..x+w of it
     (used on phones to show a tablet demo's controls at a readable size instead of the whole tablet shrunk).
   Returns a controller { id, slot, stop(), scroller, ready: Promise }.
   Phone behaviour: none of its own; the carousel decides when to mount (on phones only after a tap). */
(() => {
  const TG = (window.TG = window.TG || {});
  const GS = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
  const PLUG = ["ScrollTrigger", "SplitText", "Flip", "Draggable", "InertiaPlugin", "Observer", "CustomEase", "MorphSVGPlugin", "DrawSVGPlugin", "ScrambleTextPlugin", "MotionPathPlugin"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loadScript = (src) => new Promise((res, rej) => {
    const prev = document.querySelector(`script[data-lib="${src}"]`);
    if (prev) { prev.dataset.ok ? res() : prev.addEventListener("load", res, { once: true }); return; }
    const s = document.createElement("script"); s.src = src; s.dataset.lib = src; s.crossOrigin = "anonymous";
    s.onload = () => { s.dataset.ok = "1"; res(); }; s.onerror = () => rej(new Error("could not load " + src)); document.head.append(s);
  });
  async function loadLibs(names = []) {
    const want = names.filter((n) => n !== "three");
    if (want.length && !window.gsap) await loadScript(GS + "gsap.min.js");
    const plugins = want.filter((n) => PLUG.includes(n));
    await Promise.all(plugins.map((n) => (window[n] ? null : loadScript(GS + n + ".min.js"))));
    if (window.gsap && plugins.length) gsap.registerPlugin(...plugins.map((n) => window[n]).filter(Boolean));
    if (names.includes("three") && !window.THREE) window.THREE = await import("three");
  }

  function mount(slot, id, opts = {}) {
    const d = (window.DEMOS || []).find((x) => x.id === id);
    if (!d) throw new Error("no demo " + id);
    const ac = new AbortController(), disposers = [], gl = [], frameFns = new Set();
    let stopped = false, raf = 0;
    const host = document.createElement("div");
    host.className = "demo d-" + d.id;
    slot.append(host);
    const minW = opts.minW || 0;
    const fit = () => {
      const sw = slot.clientWidth, sh = slot.clientHeight;
      if (opts.crop) { const [LW, cx, cw] = opts.crop, k = sw / cw; host.style.cssText = `position:absolute;inset:auto;left:0;top:0;width:${LW}px;height:${(sh / k).toFixed(1)}px;transform:translateX(${(-cx * k).toFixed(1)}px) scale(${k.toFixed(4)});transform-origin:0 0`; }
      else if (minW && sw < minW) { const k = sw / minW; host.style.cssText = `position:absolute;inset:auto;left:0;top:0;width:${minW}px;height:${(sh / k).toFixed(1)}px;transform:scale(${k.toFixed(4)});transform-origin:0 0`; }
      else host.style.cssText = "position:absolute;inset:0";
    };
    fit();
    const ctl = { id: d.id, slot, scroller: null, stop() {
      if (stopped) return; stopped = true; cancelAnimationFrame(raf); ac.abort();
      if (window.ScrollTrigger) ScrollTrigger.getAll().forEach((t) => t.kill());
      for (const f of disposers.splice(0).reverse()) { try { f(); } catch (e) { console.warn(e); } }
      for (const r of gl.splice(0)) { try { r.dispose?.(); r.forceContextLoss?.(); } catch (e) {} }
      host.remove(); slot.querySelector(".tg-err")?.remove();
    } };
    { const ro = new ResizeObserver(fit); ro.observe(slot); disposers.push(() => ro.disconnect()); }
    const tick = (t) => { if (stopped) return; raf = requestAnimationFrame(tick); if (document.hidden) return; for (const f of frameFns) f(t / 1000); };
    const api = {
      stage: host, reduced, signal: ac.signal,
      size: () => ({ w: host.clientWidth, h: host.clientHeight }),
      on: (target, type, fn, o = {}) => target.addEventListener(type, fn, { ...o, signal: ac.signal }),
      onDispose: (fn) => disposers.push(fn),
      loop(fn) { frameFns.add(fn); if (!raf) raf = requestAnimationFrame(tick); return () => frameFns.delete(fn); },
      onResize(fn) { const ro = new ResizeObserver(() => fn(api.size())); ro.observe(host); disposers.push(() => ro.disconnect()); },
      gl(renderer) { gl.push(renderer); return renderer; },
      scroller(className = "") {
        const el = document.createElement("div"); el.className = "scroller " + className;
        el.style.cssText = opts.drive ? "position:absolute;inset:0;overflow:hidden" : "position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:auto";
        const content = document.createElement("div"); content.className = "content"; el.append(content); host.append(el);
        ctl.scroller = el;
        return { el, content };
      },
      three: async () => { await loadLibs(["three"]); return window.THREE; },
      addon: (path) => import("three/addons/" + path),
      libs: (names) => loadLibs(names),
    };
    host.innerHTML = '<div class="tg-loading" role="status">Loading the demo</div>';
    ctl.ready = (async () => {
      try {
        await loadLibs(d.libs || []); await window.__fontsReady;
        if (stopped) return;
        host.replaceChildren();
        const r = await d.mount(host, api);
        if (typeof r === "function") disposers.push(r);
      } catch (e) {
        console.warn("[" + d.id + "]", e);
        if (stopped) return;
        host.replaceChildren();
        const box = document.createElement("p"); box.className = "tg-err";
        box.textContent = /webgl/i.test(String(e?.message)) ? "This demo needs WebGL, which this browser has turned off." : "The demo could not start (" + (e?.message || e) + "). Reload the page to try again.";
        slot.append(box);
      }
    })();
    return ctl;
  }
  TG.demoStage = { mount, loadLibs };
})();
