// Four small jobs: run the two phones, let people take things from the table, send the link, show the button when it helps.
import { qr } from "./qr.js";

const $ = (q, el = document) => el.querySelector(q);
const near = (el, run, margin = "500px") => new IntersectionObserver((seen, watch) => { if (seen.some((s) => s.isIntersecting)) { watch.disconnect(); run(); } }, { rootMargin: margin }).observe(el);

// ---- Two phones on one garden ----
// Both frames get the same room and talk to each other directly (native/apps/havelod/store.tsx). This page only listens.
const room = Math.random().toString(36).slice(2, 8), [aase, emre] = [$(".aase"), $(".emre")];
const open = (phone) => { const f = $("iframe", phone); if (!f.src) f.src = `${f.dataset.src}&room=${room}`; };
near($(".try"), () => open(emre));
let before;
addEventListener("message", ({ data, origin }) => {
  const news = origin === location.origin && data?.havelod;
  if (!news) return;
  (news.me === "aase" ? aase : emre).querySelector(".screen").classList.add("on");
  if (news.me === "emre") open(aase); // one at a time, so a phone is not asked to start two apps at once
  if (news.me !== "aase") return;
  const first = before === undefined, same = before === news.last?.id;
  before = news.last?.id;
  if (first || same || news.last?.by === "aase") return;
  $("#heard").textContent = news.dry ? `Just heard: Emre ${news.last.text}.` : `Just heard: Emre ${news.last.text}. She can stay at home.`;
});

// ---- The table ----
const kinds = ["courgette", "jar", "apple", "beetroot"], taken = $(".taken");
document.querySelectorAll(".plates li").forEach((li, n) => {
  const plate = $(".plate", li), label = $(".left", li), from = label.textContent.split(", ")[1], all = Number(li.dataset.left);
  let left = all;
  for (let i = 0; i < all; i++) {
    const ring = all > 4 ? all - 1 : all, mid = all > 4 && i === all - 1, a = (i / ring) * 6.283 + n;
    plate.insertAdjacentHTML("beforeend", `<img src="art/${kinds[n]}.svg" alt="" width="100" height="100" style="--x:${mid ? 0 : (Math.cos(a) * 24).toFixed(1)};--y:${mid ? 0 : (Math.sin(a) * 24).toFixed(1)};--r:${i * 47}deg">`);
  }
  $("button", li).addEventListener("click", () => {
    left = left ? left - 1 : all; // an empty plate fills up again: it is only a page
    [...plate.children].forEach((img, i) => img.classList.toggle("gone", i >= left));
    label.textContent = left ? `${left} left, ${from}` : "All gone. Refill?";
    const { one, many } = li.dataset, had = all - left;
    taken.textContent = had ? `You have ${had} ${had === 1 ? one : many}. In the app the others would know by now.` : "Put back.";
    if (left < all) navigator.vibrate?.(8);
  });
});

// ---- Sending ----
const address = location.href.split(/[?#]/)[0].replace(/index\.html$/, ""), message = $("#message"), sent = $("#sent"), text = () => `${message.value.trim()}\n${address}`;
$("#address").textContent = address.replace(/^https?:\/\//, "");
const mail = () => { $("#mail").href = `mailto:?subject=${encodeURIComponent("For the garden")}&body=${encodeURIComponent(text())}`; };
message.addEventListener("input", mail); mail();
async function copy(done) {
  try { await navigator.clipboard.writeText(text()); sent.textContent = done; }
  catch { message.focus(); message.select(); sent.textContent = "Your browser won’t let the page copy. The message is selected: copy it yourself."; }
}
$("#copy").addEventListener("click", () => copy("Copied, link and all."));
$(".send form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!navigator.share) return copy("Copied. Paste it where the garden talks.");
  try { await navigator.share({ title: "Who waters tonight?", text: message.value.trim(), url: address }); sent.textContent = "Sent. Now somebody has to start: water something."; }
  catch (err) { if (err.name !== "AbortError") copy("Copied instead. Paste it where the garden talks."); }
});
const code = qr(address);
for (const svg of document.querySelectorAll(".code")) {
  if (!code) { svg.remove(); continue; }
  svg.setAttribute("viewBox", `-2 -2 ${code.size + 4} ${code.size + 4}`);
  svg.innerHTML = `<path fill="#0f3b2b" d="${code.d}"/>`;
}
$("#print").addEventListener("click", () => print());

// ---- The button that follows ----
// Not over the hero, which has its own, not over the app or the plates, which need the space, and not where you are already sending.
const quiet = new Set(), sticky = $(".sticky");
const watch = new IntersectionObserver((seen) => { for (const s of seen) quiet[s.isIntersecting ? "add" : "delete"](s.target); sticky.classList.toggle("show", !quiet.size); }, { rootMargin: "0px 0px -15% 0px" });
for (const el of [$(".hero"), $(".try"), $(".plates"), $(".send"), $("footer")]) watch.observe(el);
