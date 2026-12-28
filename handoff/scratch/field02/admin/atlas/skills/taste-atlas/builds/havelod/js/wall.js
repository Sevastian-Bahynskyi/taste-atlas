// Seven evenings on seven hooks. The can on a hook is a cut from a second picture of the wall with all cans on it.
import { act, day, listen, me, undo, who } from "./garden.js";

const list = document.querySelector(".hooks"), said = document.querySelector(".wall .said"), back = document.querySelector(".wall .undo");
let last = null;
const title = (e) => (e.day === 0 ? "Tonight" : day(e.day).weekday);

export function start() {
  const hooks = [...list.children];
  hooks.forEach((li, n) => {
    const b = li.querySelector("button"); if (!b) return;
    b.addEventListener("click", () => {
      const e = last.evenings[n], had = e.by, by = had === me ? null : me, done = act({ type: "evening", day: n, taker: by });
      said.textContent = by ? (had ? `You took ${title(e)} from ${who(had).name}. ${who(had).name} gets a message.` : `${title(e)} is yours.`) : `${title(e)} is free. The others see an empty hook. Nobody has to ask, and nobody has to answer.`;
      back.hidden = false; back.onclick = () => { undo(done.id); back.hidden = true; said.textContent = "As it was."; b.focus(); };
    });
  });
  listen((g) => {
    last = g;
    hooks.forEach((li, n) => {
      const e = g.evenings[n], b = li.querySelector("button"); if (!b) return; const home = e.by && who(e.by);
      li.classList.toggle("free", !home); li.classList.toggle("mine", e.by === me);
      li.querySelector("strong").textContent = home ? home.name : "Nobody yet"; li.querySelector("small").textContent = home ? (home.with ? `with ${home.with}` : home.plot.toLowerCase()) : "take it";
      b.setAttribute("aria-label", `${title(e)} ${day(n).date}. ${home ? (e.by === me ? "Yours. Press if you can’t come" : `${home.name}. Press to take it over`) : "Nobody yet. Press to take it"}`);
    });
  });
}
