// The end. The page has reached the ground, the camera backs away, and what you have been reading turns out to be one tall building:
// the same blocks, the same lines, whatever you pulled out still missing. It bends in the wind and stays up.
import { calm, flow, sag, thread, tonnes, world } from "./page.js";

export function ground(wake, blocks) {
  const root = document.querySelector(".ground"), stage = root.querySelector(".stage"), canvas = root.querySelector(".tower"), g = canvas.getContext("2d");
  const gets = root.querySelector(".gets"), tally = root.querySelector(".tally"), undo = root.querySelector(".undo"), view = root.querySelector(".view"), foot = root.querySelector(".foot");
  let w = 0, h = 0, dpr = 1, on = false, wind = 0, push = 0, lean = 0, speed = 0, shown = -1;
  const size = () => { w = stage.clientWidth; h = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = w * dpr; canvas.height = h * dpr; shown = -1; draw(); };
  const ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

  function draw() {
    if (!w || !world.high) return; const r = root.getBoundingClientRect(), t = calm() ? 1 : Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - h))), e = ease(Math.min(1, t / 0.8));
    shown = t; const floor = mix(0, foot.offsetTop, e), roof = world.phone ? view.offsetTop + view.offsetHeight + 14 : 24, fit = (foot.offsetTop - roof) / world.high;
    const s = Math.exp(Math.log(fit) * e), sx = world.phone ? Math.exp(Math.log(Math.min(1, fit * 2.7)) * e) : s, cx = mix(w / 2, w * (world.phone ? 0.5 : 0.74), e);
    view.style.opacity = gets.style.opacity = ""; view.style.opacity = Math.max(0, (t - 0.72) / 0.12); view.inert = t < 0.78; foot.style.opacity = Math.max(0, (t - 0.5) / 0.2); foot.inert = t < 0.6; gets.style.opacity = Math.max(0, 1 - t / 0.22);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#000"; g.fillRect(0, floor, w, h);
    const tip = (y) => lean * ((world.high - y) / world.high) ** 1.8 * Math.min(60, w * 0.06) * e;      // how far the wind bends it at a height
    for (const st of world.storeys) {
      const y0 = floor - (world.high - st.y) * s; if (y0 + st.high * s < 0) continue;
      const a = tip(st.y), b = tip(st.y + st.high);
      g.setTransform(sx * dpr, 0, dpr * (b - a) / st.high, s * dpr, dpr * (cx - world.W / 2 * sx + a), dpr * y0); storey(st, s, sx);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); roots(floor, s, sx, cx);
  }
  function storey(st, s, sx) {
    g.fillStyle = "#000"; g.textBaseline = "alphabetic";
    for (const row of st.rows) { let i = 0; for (const c of row.chars) { if (c !== " ") { const x = row.x[i], next = row.x[i + 1] ?? world.W; g.font = `${row.weights[i]} ${st.fs}px Anybody`; g.save(); g.translate(x, row.base + sag(st, x / world.W)); g.scale((next - x) / g.measureText(c).width, 1); g.fillText(c, 0, 0); g.restore(); } i++; } }
    const [from, to] = flow(st, Math.max(3, Math.min(Math.round(st.total / world.unit), Math.round(world.W * sx / 1.7)))), live = st.columns.filter((c) => c.out < 1).sort((a, b) => a.x - b.x);
    g.beginPath(); let j = 0;
    for (let k = 0; k < from.length; k++) { while (j < live.length - 1 && to[k] > (live[j].x + live[j].w + live[j + 1].x) / 2) j++; const c = live[j]; if (!c) break; thread(g, from[k] * world.W, st.under + sag(st, from[k]) - 3, Math.max(c.x, Math.min(c.x + c.w, to[k])) * world.W, c.top + (c.dy || 0)); }
    g.strokeStyle = "#000"; g.lineWidth = mix(0.75, 0.5, 1 - s) / Math.sqrt(s * sx); g.stroke();
    for (const c of live) {
      const x = c.x * world.W, px = c.w * world.W, top = c.top + (c.dy || 0);
      if (c.prop) { g.fillRect(x, top, px, st.high - 10 - top); continue; }
      g.fillRect(x, top, px, Math.max(3, 1.2 / s)); g.font = `${c.bold} ${c.fs}px Anybody`;
      c.lines.forEach((l, i) => { g.save(); g.translate(x, top + c.body + c.lh * (i + 0.5) + c.fs * 0.26); g.scale(px / g.measureText(l.t).width, 1); g.fillText(l.t, 0, 0); g.restore(); });
    }
  }
  function roots(floor, s, sx, cx) {                   // the ground spreads the load until it is nothing much
    const last = world.storeys.at(-1), live = last.columns.filter((c) => c.out < 1), n = Math.min(120, Math.round(last.total / world.unit)), [, to] = flow(last, n), deep = Math.min(h * 1.05, 900 * Math.sqrt(s)); if (!live.length) return;
    const fade = g.createLinearGradient(0, floor, 0, floor + deep); fade.addColorStop(0, "#fff"); fade.addColorStop(1, "#fff0"); g.strokeStyle = fade; g.lineWidth = 0.75; g.beginPath();
    for (const u of to) { const x = cx + (u - 0.5) * world.W * sx, out = (u - 0.5) * world.W * sx * 0.2 + ((to.indexOf(u) + 0.5) / n - 0.5) * (w * 0.9 * Math.sqrt(s) + 60); g.moveTo(x, floor); g.bezierCurveTo(x, floor + deep * 0.25, x + out * 0.35, floor + deep * 0.6, x + out, floor + deep); }
    g.globalAlpha = world.phone ? 1 - 0.7 * (1 - s) : 1; g.stroke(); g.globalAlpha = 1;
  }

  const swing = (dt) => {                              // a tall thing on one foot: it goes over slowly, comes back, and overshoots a little less each time
    push *= Math.exp(-dt * 1.6); speed += ((push - lean) * 9 - speed * 0.9) * dt; lean += speed * dt; const l = Math.max(-1.6, Math.min(1.6, lean));
    for (const s of world.storeys) { if (s.leanTo) continue; s.lean = Math.abs(l) * (s.i < world.storeys.length - 1 ? 0.5 : 0.08); s.leanAt = s.leanAim = l > 0 ? 0.94 : 0.06; }
    if (on && Math.abs(lean) + Math.abs(speed) + Math.abs(push) > 0.004) return true; lean = speed = push = 0; for (const s of world.storeys) s.lean = 0; return false;
  };
  const gust = (p) => { push = Math.max(-1.5, Math.min(1.5, push + p)); if (!calm()) wake(swing); };
  let lastX = null; stage.addEventListener("pointermove", (e) => { if (lastX !== null && shown > 0.7) gust((e.clientX - lastX) / w * 2.2); lastX = e.clientX; }); stage.addEventListener("pointerleave", () => lastX = null);
  root.querySelector(".blow").addEventListener("click", () => gust(1.3)); undo.addEventListener("click", () => blocks.back());

  function say() {
    const n = blocks.out(), most = Math.max(...world.storeys.flatMap((s) => [s.work, ...s.columns.filter((c) => c.out < 1).map((c) => c.work)])), props = world.storeys.some((s) => s.props?.length);
    tally.textContent = n ? `You pulled out ${n === 1 ? "one block" : n + " blocks"}${props ? " and put props in" : ""}. The part that works hardest is at ${Math.round(Math.min(1, most) * 100)}% of what it can take.` : "Nothing is missing from it. Go back up and pull something out.";
    undo.hidden = !n; gets.textContent = `The ground gets ${tonnes(world.ground.reduce((a, b) => a + b, 0))}.`; if (on) draw();
  }
  addEventListener("scroll", () => { if (on) draw(); }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { say(); size(); } else canvas.width = canvas.height = 1; }, { rootMargin: "10% 0px" }).observe(root);
  new ResizeObserver(() => on && size()).observe(stage);
  say(); document.querySelectorAll("[data-unit]").forEach((e) => e.textContent = world.unit * 1000);
  return { size, tally: say, frame: () => { if (on) draw(); } };
}
