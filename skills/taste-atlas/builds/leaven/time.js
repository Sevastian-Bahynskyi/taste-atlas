// A time written in bread or dough that can change. <span data-time="dough">06:30</span> keeps its text for readers; the picture is drawn over it.
import { layout, render } from "./digits.js";
import { motion } from "../../kit/js/env.js";

const ease = (x) => 1 - (1 - x) ** 3;
const between = (a, b, t) => a.map((q, i) => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t]);

export function mountTime(el) {
  const look = el.dataset.time;
  let text = el.textContent.trim(), svg = el.querySelector("svg"), from = null, frame = 0, shown = layout(text);
  if (!svg) { el.innerHTML = `<span class="sr-only">${text}</span><svg aria-hidden="true"></svg>`; svg = el.querySelector("svg"); }
  const label = el.querySelector(".sr-only");
  const paint = (now) => { svg.setAttribute("viewBox", `0 0 ${now.width.toFixed(1)} 166`); svg.innerHTML = render(now.list, look); };
  paint(shown);

  // Same number of points in every strand, so 5 can roll into 6. The second strand of a 4 grows out of the middle of the first.
  function mixed(a, b, t) {
    const find = (list, key) => list.find((s) => s.key === key), keys = [...new Set([...a.list, ...b.list].map((s) => s.key))];
    const list = keys.map((key) => {
      const A = find(a.list, key), B = find(b.list, key);
      if (A && B) return { ...B, closed: t > 0.5 ? B.closed : A.closed && B.closed, p: between(A.p, B.p, t) };
      const only = A ?? B, host = find((A ? b : a).list, key.replace(/.$/, "a")) ?? { p: only.p }, c = host.p[22] ?? host.p[0], small = only.p.map(() => c);
      return { ...only, p: A ? between(A.p, small, t) : between(small, B.p, t), gone: A && t > 0.96 };
    }).filter((s) => !s.gone);
    return { width: a.width + (b.width - a.width) * t, list };
  }
  return {
    set(next, spoken = next) {
      if (next === text) return;
      text = next; label.textContent = spoken;
      const to = layout(next);
      cancelAnimationFrame(frame);
      if (motion.reduced) return paint((shown = to));
      from = shown; const t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / 260); shown = k < 1 ? mixed(from, to, ease(k)) : to; paint(shown); if (k < 1) frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
    },
    destroy() { cancelAnimationFrame(frame); },
  };
}
