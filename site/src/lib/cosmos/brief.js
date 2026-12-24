// "Three stars make a brief": one element, one style, one effect, joined across the three arms. Picking a star swaps its
// corner; the other two follow to what suits it. The sentence can be copied and pasted to an agent as it stands.
import { reduced } from "../motion.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const KINDS = ["element", "style", "effect"];
// Element names as they read inside a sentence.
const ASK = { "Type in motion": "moving type", Hero: "a hero", "Tab bar": "a tab bar", Footer: "a footer", Cursor: "a cursor", Navigation: "navigation", Onboarding: "onboarding" };
const said = (s) => ASK[s.t] ?? s.t.toLowerCase();

export const briefMarkup = `
  <div class="uni-brief">
    <p class="uni-ask"><span>Build </span><button type="button" class="uni-slot k-element" data-kind="element"></button><span> in </span><button type="button" class="uni-slot k-style" data-kind="style"></button><span> with </span><button type="button" class="uni-slot k-effect" data-kind="effect"></button></p>
    <div class="uni-brief-do">
      <button type="button" class="btn go uni-copyask" data-cursor="Copy">Copy the brief</button>
      <button type="button" class="btn uni-shuffle" data-cursor="Shuffle">Shuffle</button>
    </div>
    <p class="sr" role="status" aria-live="polite"></p>
  </div>`;

/** Wire it inside root. start: the first element star; changed(three, star) runs whenever a corner moves. */
export function mountBrief(root, stars, start, changed) {
  const box = root.querySelector(".uni-brief"), slots = Object.fromEntries([...box.querySelectorAll(".uni-slot")].map((b) => [b.dataset.kind, b])), say = box.querySelector("[role=status]");
  const byKind = Object.fromEntries(KINDS.map((k) => [k, stars.filter((s) => s.kind === k)])), three = {};
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const text = () => `Build ${said(three.element)} in ${three.style.t} with ${three.effect.t}. Use the taste-atlas skill.`;
  /** What suits a: of a kind, best match with b as well if there is one. */
  function suits(kind, a, b, skip) {
    const of = (s) => (s ? s.rel.filter((r) => r.kind === kind && r !== skip) : []), A = of(a), both = A.filter((r) => b?.rel.includes(r));
    return both[0] ?? A[0] ?? of(b)[0] ?? null;
  }
  function show(star) {
    for (const k of KINDS) { slots[k].innerHTML = esc(k === "element" ? said(three[k]) : three[k].t); slots[k].setAttribute("aria-label", `${k}: ${three[k].t}. Try another`); }
    changed(three, star);
  }
  function pick(s, quiet) {
    three[s.kind] = s;
    // The other corners stay if they still suit this one; if not, they move to something that does.
    const [k1, k2] = KINDS.filter((k) => k !== s.kind);
    for (const [k, other] of [[k1, k2], [k2, k1]]) if (!three[k] || (!s.rel.includes(three[k]) && suits(k, s))) three[k] = suits(k, s, three[other]) ?? three[k] ?? any(byKind[k]);
    show(s);
    if (!quiet) say.textContent = text();
  }
  pick(start, true);
  for (const k of KINDS) slots[k].addEventListener("click", () => {
    // Another star of this kind: first those that suit the other two, then any.
    const others = KINDS.filter((o) => o !== k).map((o) => three[o]), fit = [...new Set(others.flatMap((o) => o.rel.filter((r) => r.kind === k)))], list = fit.length > 1 ? fit : byKind[k];
    three[k] = list[(list.indexOf(three[k]) + 1) % list.length]; show(three[k]); say.textContent = text();
  });
  box.querySelector(".uni-shuffle").addEventListener("click", () => { three.style = three.effect = null; let s; do s = any(byKind.element); while (s === three.element || !s.rel.length); pick(s); });
  const copy = box.querySelector(".uni-copyask"); let timer;
  copy.addEventListener("click", async () => {
    let ok = true; try { await navigator.clipboard.writeText(text()); } catch { ok = false; }
    copy.textContent = ok ? "Copied" : "Could not copy"; clearTimeout(timer); timer = setTimeout(() => { copy.textContent = "Copy the brief"; }, reduced ? 2400 : 1600);
    say.textContent = ok ? "Brief copied" : text();
  });
  return { three, pick, box };
}
