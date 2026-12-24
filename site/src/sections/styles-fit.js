// The fitting room: one small shop's page, dressed in two styles at once, with a seam you drag. The left half wears whatever
// is in the middle of the wall; the right half wears the one you are holding, or nothing named at all until you hold one.
// Same words, same layout: what changes is only what the name of a style changes, which is the point of naming one.
import { gsap, reduced, D } from "../lib/motion.js";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// what an agent does when nobody names a style
const PLAIN = { name: "No style named", fig: "plain", vars: `--pk:#fff;--pk2:#f8fafc;--pb:#111827;--pb2:#6b7280;--pp:#3b82f6;--pon:#fff;--pa:#93c5fd;--pf:system-ui,sans-serif;--pm:system-ui,sans-serif;--pw:700;--pt:none;--psh:none;--ptex:none;--pr:12px` };

const page = (s) => `<div class="fit-page styles-is-${s.fig}" style="${esc(s.vars)}">
  <div class="fit-bg"></div>
  <div class="fit-nav"><b>Ostrava Clock Repair</b><span>Repairs</span><span>For sale</span><span>Find us</span></div>
  <div class="fit-main"><p class="fit-h">We open the clocks other shops won’t.</p><p class="fit-p">Bring it in, stopped or not. The first look is free, and most go home within twelve days.</p><span class="fit-btn">Bring one in</span></div>
  <div class="fit-pic"><div class="styles-fig">${s.kids}</div></div>
  <dl class="fit-list"><div><dt>Mantel clock</dt><dd>€85</dd></div><div><dt>Wall clock</dt><dd>€110</dd></div><div><dt>Longcase, at your home</dt><dd>€240</dd></div></dl>
</div>`;

/** mountFitting(host, { onWear(style, button) }) → { show(style) }; a style is { name, fig, kids, vars }. */
export function mountFitting(host, { onWear }) {
  host.innerHTML = `
    <div class="fit-stage">
      <div class="fit-half fit-b"></div><div class="fit-half fit-a"></div>
      <div class="fit-seam" role="slider" tabindex="0" aria-label="Move the seam between the two styles" aria-valuemin="5" aria-valuemax="95" aria-valuenow="56"><i></i></div>
    </div>
    <div class="fit-bar">
      <p class="fit-name fit-name-a"></p>
      <div class="fit-acts"><button type="button" class="btn fit-hold">Hold this one</button><button type="button" class="btn go fit-wear">Wear it</button></div>
      <p class="fit-name fit-name-b"></p>
    </div>`;
  const $ = (q) => host.querySelector(q), stage = $(".fit-stage"), A = $(".fit-a"), B = $(".fit-b"), seam = $(".fit-seam"), hold = $(".fit-hold"), wear = $(".fit-wear");
  let cur = null, held = PLAIN, at = 56;
  PLAIN.kids = "";
  const name = (el, s, before) => { el.innerHTML = `<small>${before}</small><b style="${esc(s.vars)}">${esc(s.name)}</b>`; };
  const place = (v) => { at = clamp(v, 5, 95); stage.style.setProperty("--at", at + "%"); seam.setAttribute("aria-valuenow", Math.round(at)); };
  function setB(s) { held = s; B.innerHTML = page(s); name($(".fit-name-b"), s, s === PLAIN ? "Against" : "Holding"); hold.textContent = s === cur ? "Let go" : "Hold this one"; }
  setB(PLAIN); place(56);

  hold.addEventListener("click", () => setB(held === cur ? PLAIN : cur));
  wear.addEventListener("click", () => cur && onWear(cur.name, wear));
  let down = false;
  const move = (e) => { const r = stage.getBoundingClientRect(); place(((e.clientX - r.left) / r.width) * 100); };
  stage.addEventListener("pointerdown", (e) => { down = true; stage.setPointerCapture(e.pointerId); gsap.killTweensOf(stage); move(e); });
  stage.addEventListener("pointermove", (e) => { if (down) move(e); });
  for (const t of ["pointerup", "pointercancel"]) stage.addEventListener(t, () => { down = false; });
  seam.addEventListener("keydown", (e) => { const d = { ArrowLeft: -3, ArrowRight: 3, Home: -100, End: 100 }[e.key]; if (d) { e.preventDefault(); place(at + d); } });

  return {
    show(s) {
      if (s === cur) return; cur = s;
      const old = A.firstElementChild;
      A.insertAdjacentHTML("beforeend", page(s)); const next = A.lastElementChild;
      name($(".fit-name-a"), s, "In the middle of the wall");
      hold.textContent = held === s ? "Let go" : "Hold this one";
      if (!old) return;
      if (reduced) { old.remove(); return; }
      gsap.fromTo(next, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: D.move, ease: "inOut", onComplete: () => { while (A.children.length > 1 && A.firstElementChild !== next) A.firstElementChild.remove(); } });
    },
  };
}
