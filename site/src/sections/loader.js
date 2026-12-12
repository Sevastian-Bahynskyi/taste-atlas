// L01 inhale loader (Builder A): the wordmark squeezes to wdth 50 and swells to 150 while the catalogue counts,
// style names flash in their own fonts, then it tears in half and the hero rises through the gap.
// ≤ 1.6 s, skipped on revisit (sessionStorage) and under reduced motion; never waits on fonts for more than 2 s.
import "./loader.css";
import { gsap, lenis, onFrame, reduced } from "../lib/motion.js";
import { styleFaces, loadFaces } from "../lib/chrome.js";

const KEY = "ta-intro-seen";
const intro = () => { window.__atlasIntro = true; window.dispatchEvent(new Event("atlas:intro")); };

export default {
  id: "loader",
  mount(el, atlas) {
    el.setAttribute("aria-hidden", "true");
    el.style.height = "0";
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === "1"; sessionStorage.setItem(KEY, "1"); } catch { /* private mode: play it */ }
    if (seen || reduced) { intro(); return; }

    const faces = styleFaces(atlas);
    loadFaces(faces);
    const total = atlas.stats.styles;
    const word = [..."TASTE ATLAS"].map((c) => `<span class="loader-c${c === " " ? " loader-sp" : ""}">${c === " " ? "&nbsp;" : c}</span>`).join("");
    const half = (side) => `
      <div class="loader-half loader-${side}">
        <div class="loader-word">${word}</div>
        <div class="loader-count"><span class="loader-n">000</span><span class="loader-what">styles</span><span class="loader-name"></span></div>
      </div>`;
    const root = document.createElement("div");
    root.className = "loader";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = half("top") + half("bot") + `<div class="loader-seam"></div>`;
    document.body.append(root);
    document.documentElement.classList.add("is-loading");
    lenis.stop();

    const t0 = performance.now();
    const chars = root.querySelectorAll(".loader-c:not(.loader-sp)");
    const nums = root.querySelectorAll(".loader-n");
    const names = root.querySelectorAll(".loader-name");
    const halves = root.querySelectorAll(".loader-half");
    const seam = root.querySelector(".loader-seam");
    const fvs = (w, g) => `"wdth" ${w}, "wght" ${g}`;
    gsap.set(chars, { fontVariationSettings: fvs(50, 200) });

    const count = { n: 0 };
    let lastFace = -1;
    // Driven frame by frame with a clamped step, so a busy first second (module eval, font and shader work)
    // slows the inhale down instead of skipping it. Fonts get a grace period capped at 2 s from the start.
    const tl = gsap.timeline({ paused: true });
    let gate = false;
    Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 2000))]).then(() => (gate = true));
    const SPLIT = 1.0;
    const off = onFrame((now, dt) => {
      const late = performance.now() - t0 > 2600; // hard stop: never hold the page longer
      let t = tl.time() + Math.min(dt, 34) / 1000;
      if (late && t < SPLIT) t = SPLIT;
      if (t > SPLIT && !gate && !late) t = SPLIT;
      tl.time(Math.min(t, tl.duration()));
      if (tl.time() >= tl.duration()) off();
    });
    const per = chars.length / 2; // both halves carry a copy; they must breathe in step
    const wave = (i) => (i % per) * 0.028;
    // Inhale: a wave across the letters, squeezed → swollen → settled.
    tl.to(chars, { fontVariationSettings: fvs(150, 900), duration: 0.42, ease: "inOut", stagger: wave }, 0)
      .to(chars, { fontVariationSettings: fvs(100, 800), duration: 0.32, ease: "out", stagger: wave }, 0.4)
      .to(count, {
        n: total, duration: 0.92, ease: "out",
        onUpdate() {
          const v = String(Math.round(count.n)).padStart(3, "0");
          nums.forEach((n) => (n.textContent = v));
          const f = faces.length ? Math.min(faces.length - 1, Math.floor((count.n / total) * faces.length)) : -1;
          if (f !== lastFace && f >= 0) {
            lastFace = f;
            names.forEach((n) => { n.textContent = faces[f].label; n.style.fontFamily = `"${faces[f].family}", var(--display)`; n.style.fontWeight = faces[f].weight; });
          }
        },
      }, 0.05)
      .add(() => { names.forEach((n) => (n.textContent = "")); intro(); lenis.start(); document.documentElement.classList.remove("is-loading"); }, 1.001)
      .fromTo(seam, { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: "out" }, 1.001)
      .to(halves[0], { yPercent: -100, duration: 0.5, ease: "inOut" }, 1.05)
      .to(halves[1], { yPercent: 100, duration: 0.5, ease: "inOut" }, 1.05)
      .to(seam, { opacity: 0, duration: 0.12 }, 1.1)
      .add(() => root.remove());
  },
};
