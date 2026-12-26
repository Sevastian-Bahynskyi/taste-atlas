// The pocket: what is in it, the thing that flies into it, and the panel that lists it.
import { calm, light } from "./lamp.js";
const $ = (s, r = document) => r.querySelector(s), box = $(".purse"), list = $("ul", box), opener = $(".mine"), held = new Map(), euro = (n) => (n ? `€${n}` : "free");
const show = () => {
  const n = [...held.values()].reduce((a, h) => a + h.n, 0), sum = [...held.values()].reduce((a, h) => a + h.n * h.price, 0), post = sum && sum < 60 ? 6 : 0;
  $("[data-count]").textContent = n || "empty"; $(".none", box).hidden = n > 0; $(".sum", box).hidden = !n; $("[data-post]", box).textContent = euro(post); $("[data-total]", box).textContent = euro(sum + post); $(".sum .said", box).textContent = "";
  list.replaceChildren(...[...held].map(([key, h]) => {
    const li = document.createElement("li"); li.innerHTML = `<span class="pic"><img src="img/${h.id}.webp" alt="" width="640" height="640"><canvas data-map="img/${h.id}-lamp.webp" data-step="2" data-glide="0" aria-hidden="true"></canvas></span><span><b></b><br><button type="button">Take out</button></span><span></span>`;
    $("b", li).textContent = h.n > 1 ? `${h.name}, ${h.n}` : h.name; li.lastChild.textContent = euro(h.n * h.price); const b = $("button", li); b.setAttribute("aria-label", `Take out ${h.name}`);
    b.addEventListener("click", () => { if (--h.n < 1) held.delete(key); show(); ($("button", list) ?? $(".shut", box)).focus(); }); return li;
  })); light(list);
};
export const pocket = {
  add({ id, name, price, key = id }, pic) {
    const h = held.get(key) ?? { id, name, price, n: 0 }; h.n++; held.set(key, h);
    const from = pic.getBoundingClientRect(), to = $(".pic", opener).getBoundingClientRect(); if (calm.matches) return show();
    const f = pic.cloneNode(true), c = $("canvas", pic), d = $("canvas", f); f.className = "pic fly"; if (c.width) { d.width = c.width; d.height = c.height; d.getContext("2d").drawImage(c, 0, 0); } d.removeAttribute("data-map");
    f.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px`; document.body.append(f);
    const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.width / 2, k = to.width / from.width * 0.5;
    f.animate([{ transform: "none" }, { transform: `translate(${x * 0.35}px,${Math.min(y * 0.35, -40) - 60}px) rotate(-10deg) scale(${(1 + k) / 2})`, offset: 0.45 }, { transform: `translate(${x}px,${y}px) rotate(14deg) scale(${k})` }], { duration: 720, easing: "cubic-bezier(.45,.05,.55,.95)" }).finished.then(() => {
      f.remove(); show(); $(".pic", opener).animate([{ scale: 1 }, { scale: "1.22 .84" }, { scale: ".94 1.08" }, { scale: 1 }], { duration: 420, easing: "ease-out" });
    });
  },
};
opener.addEventListener("click", () => box.showModal()); box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
$("[data-send]", box).addEventListener("click", () => { $(".sum .said", box).textContent = "Now you see it. Nothing was ordered: this shop is invented."; }); show();
