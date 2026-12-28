// The app itself, on two phones in the garden. Both get the page's room, so all three gardens are one (garden.js).
import { dryBeds, dryWords, evening, listen, me, room, who } from "./garden.js";

const place = document.querySelector(".both"), phones = [...place.querySelectorAll(".phone")], small = matchMedia("(max-width: 56rem)");
const open = (phone) => { const f = phone.querySelector("iframe"); if (!f.src) f.src = `${f.dataset.src}&room=${room}`; };
/** The app is laid out for a phone of 390 and shown at the size the garden has room for. */
const fit = new ResizeObserver((all) => { for (const { target, contentRect: r } of all) target.style.setProperty("--k", r.width / 390); });

export function start() {
  phones.forEach((p) => fit.observe(p.querySelector(".screen")));
  const [aase, emre] = phones;
  new IntersectionObserver(([s], o) => { if (s.isIntersecting) { o.disconnect(); open(emre); } }, { rootMargin: "700px" }).observe(place);
  addEventListener("message", ({ data, origin }) => {
    if (origin !== location.origin || !data?.havelod) return;
    (data.havelod.me === "aase" ? aase : emre).querySelector(".screen").classList.add("on");
    if (data.havelod.me === me && !small.matches) open(aase); // one at a time: starting an app is work for a laptop too
  });
  small.addEventListener("change", () => { if (!small.matches && emre.querySelector("iframe").src) open(aase); });
  let was;
  listen((g, from) => {
    const last = g.diary[0], left = dryBeds(g).length, news = from !== "start" && last.id !== was && last.by !== "aase"; was = last.id;
    place.querySelectorAll(".aase-sees b").forEach((b) => { b.textContent = left ? dryWords(g) : "All watered"; });
    place.querySelectorAll(".aase-sees span").forEach((s) => { s.textContent = news ? `Just now: ${who(last.by).name} ${last.text}.${left ? "" : " She can stay at home."}` : left ? evening(g) : "She can stay at home."; });
    if (news) place.querySelectorAll(".aase-sees").forEach((el) => { el.classList.remove("news"); void el.offsetWidth; el.classList.add("news"); });
    if (!left && from !== "start") place.classList.add("bow");
  });
}
