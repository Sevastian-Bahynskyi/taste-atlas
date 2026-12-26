// The one thing to do at the end of the page: take the command. Press anywhere on the slab and it is copied; the slab says so
// and tells you what to ask first. It stands in the last screen: under the ice on a computer, under its picture on a phone.
import "./install.css";
import { gsap, reduced } from "./motion.js";
import { INSTALL, copyText } from "./copy.js";

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// What to ask first, one per copy.
const ASKS = ["options for a pricing toggle", "a one-page site for a night ferry", "why does this page look generic?", "wear Swiss Style on the settings screen", "a 404 people will send to a friend"];

export const installMarkup = `
  <div class="take" id="install">
    <h2 class="sr">Install Taste Atlas</h2>
    <div class="take-bar">
      <pre class="take-cmd"><code>${INSTALL.replace("add ", "add <wbr>")}</code></pre>
      <button type="button" class="btn go take-copy"><span class="take-k">${TICK}</span><span class="take-t">Copy command</span></button>
    </div>
    <p class="take-then" aria-live="polite"><span>Then ask:</span> <b>${ASKS[0]}</b></p>
  </div>`;

export function mountInstall(root) {
  const slab = root.querySelector(".take"), b = slab.querySelector(".take-copy"), t = b.querySelector(".take-t"), tick = b.querySelector("path"), then = slab.querySelector(".take-then span"), ask = slab.querySelector(".take-then b");
  let timer = 0, times = 0;
  async function copy() {
    const ok = await copyText(INSTALL);
    clearTimeout(timer);
    t.textContent = ok ? "Copied" : "Select the line";
    if (!ok) return;
    slab.classList.add("is-copied"); then.textContent = "Paste it in a terminal (it needs Node 22), then ask:";
    const say = ASKS[times++ % ASKS.length];
    if (reduced) ask.textContent = say; else gsap.to(ask, { duration: 0.5, scrambleText: { text: say, chars: "lowerCase", speed: 1 }, overwrite: true });
    gsap.fromTo(tick, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: reduced ? 0 : 0.32, ease: "out" });
    timer = setTimeout(() => { slab.classList.remove("is-copied"); t.textContent = "Copy command"; }, 2600);
  }
  // The button is the control; the slab is a bigger target for the same thing, and stays selectable text.
  b.addEventListener("click", copy);
  slab.addEventListener("click", (e) => { if (!e.target.closest("button, a") && !String(getSelection())) copy(); });
}
