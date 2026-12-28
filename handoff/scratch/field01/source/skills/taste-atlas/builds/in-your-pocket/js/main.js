import { HUNG, calm, lamp, lampChanged, light, turnTo } from "./lamp.js";
import { pocket } from "./purse.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
light(document);

// Every time a thing comes well into view, you have looked at the rabbit once more. The number stays on this page.
let looks = 0; const said = $("[data-looks]"), saw = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { looks += e.target.matches(".first") ? 8 : 1; said.textContent = looks; } }, { threshold: 0.55 });
for (const e of [$(".first"), ...$$(".thing"), $(".turns")]) saw.observe(e);

for (const li of $$(".thing")) { const b = $("button", li); b.setAttribute("aria-label", `Put ${$("h3", li).textContent} in your pocket`); b.addEventListener("click", () => pocket.add({ id: li.dataset.id, name: $("h3", li).textContent, price: +li.dataset.price }, $(".pic", li))); }

{ // the hat
  const box = $(".hat"), b = $(".act", box); let open = false;
  b.addEventListener("click", () => { open = !open; box.classList.toggle("open", open); $(".said", box).textContent = open ? "No. Only hat." : ""; b.textContent = open ? "Put it back" : "Look in the hat"; });
}
{ // the cups: whichever you lift, the ball is under it, and then it is in your pocket
  const cups = $$(".cup"), said = $(".cups .said"), wait = (ms) => new Promise((r) => setTimeout(r, calm.matches ? ms / 3 : ms));
  for (const c of cups) c.addEventListener("click", async () => {
    if (c.ariaDisabled) return; c.classList.add("ball"); cups.forEach((x) => { x.ariaDisabled = "true"; }); c.classList.add("up"); said.textContent = "Not a rabbit. A ball."; await wait(1500);
    pocket.add({ id: "ball", name: "A ball you found", price: 0, key: "found" }, $(".under", c)); c.classList.add("taken"); await wait(900);
    said.textContent = "It is in your pocket now. The others?"; await wait(700); for (const x of cups) if (x !== c) { x.classList.add("up"); await wait(260); } await wait(500); said.textContent = "Empty. The ball is yours, no charge.";
  });
}
{ // the lamp: one ball fills the screen, the scroll turns the lamp once, then the ball goes back to its place among all the others
  const sec = $(".found"), b = $("[data-turn]"), one = $(".one"), wall = $$(".wall .pic"), home = 11; let done = false, up = true;
  const ease = (a, z, t) => { const x = Math.min(1, Math.max(0, (t - a) / (z - a))); return x * x * (3 - 2 * x); };
  const read = () => {
    const r = sec.getBoundingClientRect(), p = -r.top / (r.height - innerHeight); if (r.top > innerHeight || r.bottom < 0) { if (r.bottom < 0 && !done) finish(); return; }
    if (!done) { lamp.turn = HUNG * (1 - ease(0.08, 0.5, p)); lampChanged(); }
    const back = ease(0.56, 0.86, p), box = $(".pin").getBoundingClientRect(), cell = wall[home].getBoundingClientRect(), w = one.offsetWidth, k = cell.width / (0.6 + 0.4 * +(wall[home].style.getPropertyValue("--o") || 1));
    const cx = cell.left + cell.width / 2, cy = cell.top + cell.height / 2 - box.top, x = innerWidth / 2 + (cx - innerWidth / 2) * back, y = innerHeight * 0.56 + (cy - innerHeight * 0.56) * back, s = (w ** (1 - back) * k ** back) / w;
    one.style.transform = `translate(${x - w * s / 2}px,${y - w * s / 2}px) scale(${s})`;
    wall.forEach((c, i) => c.style.setProperty("--o", i === home ? 0 : ease(0.62 + (i * 7 % 24) / 24 * 0.16, 0.76 + (i * 7 % 24) / 24 * 0.16, p).toFixed(3)));
    sec.classList.toggle("is", p > 0.86); sec.classList.toggle("seen", p > 0.47); if (p > 0.86) finish();
  };
  const finish = () => { if (!done) { done = true; lamp.turn = 0; lampChanged(); } };
  if (calm.matches) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); finish(); sec.classList.add("is"); } }, { threshold: 0.35 }).observe(sec); else { addEventListener("scroll", read, { passive: true }); addEventListener("resize", read); read(); }
  b.addEventListener("click", () => { up = !up; turnTo(up ? 0 : HUNG); b.textContent = up ? "Hang it upside down again" : "Turn it the right way up"; });
}
