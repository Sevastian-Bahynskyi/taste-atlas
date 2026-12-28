// The gate. Every neighbour you name gets a lantern, and the message already says what you did on the way here.
import { done, dryBeds, me, see } from "./garden.js";
import { qr } from "./qr.js";

const $ = (q) => document.querySelector(q), names = $("#names"), message = $("#message"), sent = $("#sent"), jars = [...document.querySelectorAll(".jar")];
const address = location.href.split(/[?#]/)[0].replace(/index\.html$/, "");
let own = false; // from the moment you write in it, the message is yours

const people = () => names.value.split(/[,;\n]|\s+(?:and|og|und|et|y)\s+/i).map((n) => n.trim()).filter(Boolean);
const list = (n) => (n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`);
function story() {
  const mine = done().filter((e) => e.by === me), beds = new Set(mine.filter((e) => e.type === "water").flatMap((e) => e.beds)).size, did = [];
  if (beds) did.push(dryBeds(see()).length ? `watered ${beds} ${beds === 1 ? "bed" : "beds"}` : "watered the whole garden");
  if (mine.some((e) => e.type === "evening")) did.push("swapped an evening");
  if (mine.some((e) => e.type === "pick" && e.to === "table")) did.push("put something on the table");
  if (mine.some((e) => e.type === "take")) did.push("took something home");
  return did.length ? `I tried it just now: I ${list(did)}, and the other phone knew at once.` : "";
}
function write() {
  const who = people();
  jars.forEach((jar, i) => { jar.classList.toggle("lit", i === 0 || i <= who.length); jar.querySelector("span").textContent = i === 0 ? "You" : who[i - 1] ?? ""; });
  if (!own) message.value = `Hi ${who.length ? list(who) : "all"}. I found this for our garden. It says who waters tonight, what is ripe and what is free to take. ${story() ? `${story()} ` : ""}You press your name, and that is all there is to it. Have a look:`;
  $("#mail").href = `mailto:?subject=${encodeURIComponent("For the garden")}&body=${encodeURIComponent(text())}`;
}
const text = () => `${message.value.trim()}\n${address}`;
const lightAll = () => $(".gate").classList.add("all");
async function copy(words) {
  try { await navigator.clipboard.writeText(text()); sent.textContent = words; lightAll(); }
  catch { message.focus(); message.select(); sent.textContent = "Your browser won’t let the page copy. The message is selected: copy it yourself."; }
}

export function start() {
  $("#address").textContent = address.replace(/^https?:\/\//, "");
  names.addEventListener("input", write); message.addEventListener("input", () => { own = true; write(); });
  new IntersectionObserver(([s]) => s.isIntersecting && write()).observe($(".gate")); write();
  $("#copy").addEventListener("click", () => copy("Copied, link and all."));
  $("#mail").addEventListener("click", lightAll);
  $(".gate form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!navigator.share) return copy("Copied. Paste it where the garden talks.");
    try { await navigator.share({ title: "Who waters tonight?", text: message.value.trim(), url: address }); lightAll(); sent.textContent = "Sent. Now somebody has to start: water something."; }
    catch (err) { if (err.name !== "AbortError") copy("Copied instead. Paste it where the garden talks."); }
  });
  const code = qr(address);
  for (const svg of document.querySelectorAll(".code")) {
    if (!code) { svg.remove(); continue; }
    svg.setAttribute("viewBox", `-2 -2 ${code.size + 4} ${code.size + 4}`); svg.innerHTML = `<path fill="#0f3b2b" d="${code.d}"/>`;
  }
  document.querySelectorAll(".written").forEach((el) => { el.textContent = address.replace(/^https?:\/\//, ""); });
  $("#print").addEventListener("click", () => print());
}
