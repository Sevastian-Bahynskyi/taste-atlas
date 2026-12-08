// effects.js: Canvas 2D and DOM effects. ES module, no dependencies.
//
//   import { EFFECTS, makeAscii } from "./effects.js";
//   const fx = EFFECTS.constellation(document.querySelector(".hero"));   // el needs size + position: relative
//   fx.dispose();
//
// DOM-based ones expect the markup shown next to them in SKILL catalog (spot, scramble, flap, boil, tilt).
// Each returns { dispose() } and respects prefers-reduced-motion.

// ── Canvas and DOM effects ──
const STILL = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export function canvasLoop(el, setup, draw) {
  const cv = document.createElement("canvas"); cv.className = "gl"; el.prepend(cv);
  const x = cv.getContext("2d"); let raf = 0; const state = {}; const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); setup?.(state, w, h, x); } return [w, h]; };
  const pointer = { x: null, y: null, at: 0 };
  const onMove = (e) => { const b = el.getBoundingClientRect(); pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top; pointer.at = performance.now(); };
  el.addEventListener("pointermove", onMove);
  const loop = (now) => { const [w, h] = size(); draw(x, w, h, now / 1000, state, pointer, now); if (!STILL()) raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return { state, dispose() { cancelAnimationFrame(raf); el.removeEventListener("pointermove", onMove); cv.remove(); } };
}
const autoPointer = (p, w, h, t, now) => (p.x !== null && now - p.at < 2500 ? [p.x, p.y] : [w / 2 + Math.cos(t * 0.7) * w * 0.3, h / 2 + Math.sin(t * 1.1) * h * 0.28]);

export const EFFECTS = {
  constellation: (el) => canvasLoop(el, (s, w, h) => { s.pts = Array.from({ length: 70 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 })); },
    (x, w, h, t, s) => { x.fillStyle = "#070a14"; x.fillRect(0, 0, w, h);
      for (const p of s.pts) { p.x = (p.x + p.vx + w) % w; p.y = (p.y + p.vy + h) % h; }
      for (let i = 0; i < s.pts.length; i++) for (let j = i + 1; j < s.pts.length; j++) { const a = s.pts[i], b = s.pts[j]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 85) { x.strokeStyle = `rgba(140,180,255,${(1 - d / 85) * 0.5})`; x.lineWidth = 0.7; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } }
      x.fillStyle = "#cfe0ff"; for (const p of s.pts) { x.beginPath(); x.arc(p.x, p.y, 1.4, 0, 6.3); x.fill(); } }),
  confetti: (el) => { const api = canvasLoop(el, (s) => { s.bits = []; s.next = 0; },
    (x, w, h, t, s, p, now) => { x.clearRect(0, 0, w, h); x.fillStyle = "#fbf6ef"; x.fillRect(0, 0, w, h);
      if (now > s.next) { burst(s, w / 2, h * 0.65); s.next = now + 3200; }
      for (const b of s.bits) { b.vy += 0.12; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 * Math.abs(Math.cos(b.r * 2))); x.restore(); }
      s.bits = s.bits.filter((b) => b.y < h + 20); });
    const burst = (s, cx, cy) => { const cs = ["#ff5c8a", "#ffc94a", "#5ad1ff", "#7b61ff", "#3ee08f"]; for (let i = 0; i < 90; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8, v = 5 + Math.random() * 6; s.bits.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 6 + Math.random() * 6, c: cs[i % cs.length] }); } };
    el.addEventListener("click", (e) => { const b = el.getBoundingClientRect(); burst(api.state, e.clientX - b.left, e.clientY - b.top); });
    return api; },
  flow: (el) => canvasLoop(el, (s, w, h, x) => { s.ps = Array.from({ length: 900 }, () => [Math.random() * w, Math.random() * h]); x.fillStyle = "#0b0d12"; x.fillRect(0, 0, w, h); },
    (x, w, h, t, s) => { x.fillStyle = "rgba(11,13,18,0.05)"; x.fillRect(0, 0, w, h);
      for (const q of s.ps) { const a = (Math.sin(q[0] * 0.012 + t * 0.2) + Math.cos(q[1] * 0.014 - t * 0.15)) * Math.PI; const nx = q[0] + Math.cos(a) * 1.2, ny = q[1] + Math.sin(a) * 1.2;
        x.strokeStyle = `hsla(${190 + (q[1] / h) * 140} 90% 65% / 0.35)`; x.lineWidth = 0.8; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(nx, ny); x.stroke();
        q[0] = nx; q[1] = ny; if (nx < 0 || nx > w || ny < 0 || ny > h || Math.random() < 0.004) { q[0] = Math.random() * w; q[1] = Math.random() * h; } } }),
  globe: (el) => canvasLoop(el, (s) => { const n = 900; s.pts = Array.from({ length: n }, (_, i) => { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; return [Math.cos(th) * r, y, Math.sin(th) * r]; }); },
    (x, w, h, t, s) => { x.fillStyle = "#05060c"; x.fillRect(0, 0, w, h); const R = Math.min(w, h) * 0.38, ca = Math.cos(t * 0.3), sa = Math.sin(t * 0.3), tilt = 0.35;
      const g = x.createRadialGradient(w / 2, h / 2, R * 0.6, w / 2, h / 2, R * 1.35); g.addColorStop(0, "rgba(80,140,255,0)"); g.addColorStop(0.75, "rgba(80,140,255,0.12)"); g.addColorStop(1, "rgba(80,140,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (const [px, py, pz] of s.pts) { const rx = px * ca + pz * sa, rz = -px * sa + pz * ca; const ry = py * Math.cos(tilt) - rz * Math.sin(tilt), rz2 = py * Math.sin(tilt) + rz * Math.cos(tilt);
        if (rz2 < -0.1) continue; const a = 0.15 + 0.85 * (rz2 + 0.1); x.fillStyle = `rgba(150,195,255,${a})`; x.beginPath(); x.arc(w / 2 + rx * R, h / 2 + ry * R, 0.6 + a, 0, 6.3); x.fill(); } }),
  dotgrid: (el) => canvasLoop(el, null, (x, w, h, t, s, p, now) => { x.fillStyle = "#0c0b10"; x.fillRect(0, 0, w, h); const [mx, my] = autoPointer(p, w, h, t, now); const gap = 18;
      for (let gy = gap / 2; gy < h; gy += gap) for (let gx = gap / 2; gx < w; gx += gap) { const dx = gx - mx, dy = gy - my, d = Math.hypot(dx, dy), f = Math.exp(-(d * d) / (2 * 70 * 70));
        const ox = (dx / (d || 1)) * f * 14, oy = (dy / (d || 1)) * f * 14; x.fillStyle = `rgba(${200 + 55 * f},${160 + 30 * f},${255},${0.25 + 0.75 * f})`; x.beginPath(); x.arc(gx + ox, gy + oy, 1.3 + f * 2.2, 0, 6.3); x.fill(); } }),
  spot: (el) => { const grid = el.querySelector(".spotgrid"); let raf = 0; const start = performance.now(); let manual = 0;
    const set = (cx, cy) => grid.querySelectorAll(".spotcard").forEach((c) => { const b = c.getBoundingClientRect(); c.style.setProperty("--x", `${cx - b.left}px`); c.style.setProperty("--y", `${cy - b.top}px`); });
    const onMove = (e) => { manual = performance.now(); set(e.clientX, e.clientY); }; el.addEventListener("pointermove", onMove);
    const loop = (now) => { if (now - manual > 2500) { const b = grid.getBoundingClientRect(), t = (now - start) / 1000; set(b.left + b.width * (0.5 + 0.42 * Math.cos(t * 0.8)), b.top + b.height * (0.5 + 0.4 * Math.sin(t * 1.2))); } if (!STILL()) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return { dispose() { cancelAnimationFrame(raf); el.removeEventListener("pointermove", onMove); } }; },
  scramble: (el) => { const box = el.querySelector(".scr"); const words = ["Decrypting", "Signal found", "Access granted", "Hello, world"]; const chars = "!<>-_\\/[]{}—=+*^?#ABCDEFabcdef0123456789"; let wi = 0, timer = 0, raf = 0;
    const run = () => { const target = words[wi % words.length]; wi++; const from = box.textContent; const len = Math.max(from.length, target.length); const q = Array.from({ length: len }, (_, i) => ({ to: target[i] || "", start: Math.floor(Math.random() * 30), end: Math.floor(Math.random() * 30) + 30 })); let f = 0;
      const step = () => { let out = "", done = 0; for (const c of q) { if (f >= c.end) { done++; out += c.to; } else if (f >= c.start) out += `<span>${chars[Math.floor(Math.random() * chars.length)]}</span>`; else out += ""; } box.innerHTML = out; f++; if (done < q.length) raf = requestAnimationFrame(step); else timer = setTimeout(run, 1600); };
      step(); };
    run(); return { dispose() { cancelAnimationFrame(raf); clearTimeout(timer); } }; },
  flap: (el) => { const box = el.querySelector(".flap"); const words = ["DEPARTS", "BOARDING", "ON TIME", "GATE B12"]; const N = 8; const A = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"; let wi = 0, timer = 0, iv = 0;
    box.innerHTML = Array.from({ length: N }, () => "<span> </span>").join(""); const cells = [...box.children];
    const go = () => { const target = words[wi++ % words.length].padEnd(N, " "); let ticks = 0; clearInterval(iv);
      iv = setInterval(() => { let done = true; cells.forEach((c, i) => { const cur = A.indexOf(c.textContent), want = A.indexOf(target[i]); if (cur !== want && ticks > i) { done = false; c.textContent = A[(cur + 1) % A.length]; c.classList.remove("flip"); void c.offsetWidth; c.classList.add("flip"); } else if (cur !== want) done = false; }); ticks++; if (done) { clearInterval(iv); timer = setTimeout(go, 1800); } }, 55); };
    go(); return { dispose() { clearInterval(iv); clearTimeout(timer); } }; },
  boil: (el) => { const turb = el.querySelector("feTurbulence"); let seed = 1; const iv = STILL() ? 0 : setInterval(() => { seed = (seed % 3) + 1; turb.setAttribute("seed", String(seed)); }, 140); return { dispose() { clearInterval(iv); } }; },
};


export function makeAscii(el) {
  const cv = document.createElement("canvas"); cv.className = "gl"; el.prepend(cv);
  const x = cv.getContext("2d"); const chars = " .:-=+*#%@";
  let raf = 0; const start = performance.now();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const n = (a, b) => Math.sin(a * 1.7 + b * 0.9) * 0.5 + Math.sin(a * 0.6 - b * 1.3) * 0.35 + Math.sin((a + b) * 2.3) * 0.15;
  const draw = (now) => {
    const dpr = Math.min(devicePixelRatio || 1, 2); const w = el.clientWidth, h = el.clientHeight;
    if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = "#140a16"; x.fillRect(0, 0, w, h);
    const cw = 9, ch = 14, t = still ? 4 : (now - start) / 1000;
    x.font = '700 12px "JetBrains Mono", ui-monospace, Menlo, monospace'; x.textBaseline = "top";
    for (let j = 0; j < h / ch; j++) for (let i = 0; i < w / cw; i++) {
      const u = i / (w / cw), v = j / (h / ch);
      const val = Math.max(0, Math.min(1, 0.5 + 0.5 * n(u * 3 + t * 0.4, v * 3 - t * 0.3) - v * 0.25 + 0.1));
      const ci = Math.floor(val * (chars.length - 1));
      const hue = 330 - val * 70;
      x.fillStyle = `hsl(${hue} 95% ${40 + val * 35}%)`;
      x.fillText(chars[ci], i * cw, j * ch);
    }
    if (!still) raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  return { dispose() { cancelAnimationFrame(raf); cv.remove(); } };
}

export function makeTrail(el) {
  const cv = document.createElement("canvas"); cv.className = "gl"; el.prepend(cv);
  const x = cv.getContext("2d"); let raf = 0, last = 0, pt = null, hue = 330;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onMove = (e) => { const b = el.getBoundingClientRect(); pt = [e.clientX - b.left, e.clientY - b.top]; last = performance.now(); };
  el.addEventListener("pointermove", onMove);
  const draw = (now) => {
    const w = el.clientWidth, h = el.clientHeight;
    if (cv.width !== w) { cv.width = w; cv.height = h; x.fillStyle = "#0d0710"; x.fillRect(0, 0, w, h); }
    x.globalCompositeOperation = "source-over"; x.fillStyle = "rgba(13,7,16,0.06)"; x.fillRect(0, 0, w, h);
    let p = pt;
    if (!p || now - last > 2000) { const t = now / 1000; p = [w / 2 + Math.cos(t * 0.9) * w * 0.32, h / 2 + Math.sin(t * 1.4) * h * 0.28]; }
    hue = (hue + 0.6) % 360;
    const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], 46);
    g.addColorStop(0, `hsla(${300 + 50 * Math.sin(now / 900)} 100% 70% / 0.55)`); g.addColorStop(1, "hsla(320 100% 60% / 0)");
    x.globalCompositeOperation = "lighter"; x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], 46, 0, 6.3); x.fill();
    if (!still) raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  return { dispose() { cancelAnimationFrame(raf); el.removeEventListener("pointermove", onMove); cv.remove(); } };
}


/** Tilt card with glare. Markup: <div class="tcard"><div class="tglare"></div>…</div> inside el. */
export function makeTilt(el) {
  const card = el.querySelector(".tcard"); const glare = el.querySelector(".tglare");
  let auto = true, raf = 0; const start = performance.now();
  const set = (u, v) => { card.style.transform = `rotateX(${(0.5 - v) * 22}deg) rotateY(${(u - 0.5) * 26}deg)`; glare.style.background = `radial-gradient(circle at ${u * 100}% ${v * 100}%, #ffffffb0, #ffffff00 55%)`; };
  const onMove = (e) => { auto = false; const b = card.getBoundingClientRect(); set((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); };
  const onLeave = () => { auto = true; };
  el.addEventListener("pointermove", onMove); el.addEventListener("pointerleave", onLeave);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loop = (now) => { if (auto) { const t = (now - start) / 1000; set(0.5 + 0.35 * Math.cos(t * 0.8), 0.5 + 0.3 * Math.sin(t * 1.1)); } if (!still) raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return { dispose() { cancelAnimationFrame(raf); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); } };
}

