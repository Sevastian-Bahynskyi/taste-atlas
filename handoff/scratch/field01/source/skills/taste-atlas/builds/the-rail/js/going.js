// Three kinds of ground behind one set of slats. Here the slices lie flat, like a blind, and the slats go up and down.
import { horse } from "./horse.js";
import { INK, TURF, WHITE } from "./fence.js";
const $ = (s, el) => el.querySelector(s), $$ = (s, el) => [...el.querySelectorAll(s)];
const GROUND = [["Firm", 0.5, 4], ["Good", 2.6, 12], ["Soft", 7.5, 30]];   // how deep the foot goes, in centimetres, and how much turf flies

export function going(el, drag) {
  const box = $(".slats", el), c = $("canvas", box), slats = $(".louvre", box), picks = $$(".picks button", el), means = $$(".means > div", el);
  let pitch = 20, now = 1, want = 1, last = 0, held = false, W, H, m0;
  const choose = (i) => { want = i; const k = ((Math.round(i) % 3) + 3) % 3; picks.forEach((b, j) => b.setAttribute("aria-pressed", j === k)); means.forEach((d, j) => d.classList.toggle("on", j === k)); m0?.ask(); };
  picks.forEach((b, i) => b.addEventListener("click", () => choose(i)));
  drag(box, (dx, dy) => { held = true; now = want = want + (dy + dx) / pitch * 1.2; choose(want); }, () => { held = false; choose(Math.round(want)); });
  box.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); choose(Math.round(want) + d); } });

  // one foreleg, from the knee down, at the moment it carries the whole horse
  const pose = horse(0.555), foot = pose.joints.nf.J, x0 = foot[5][0], leg = new Path2D(pose.nearFore);

  const rand = (n) => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };
  function ground(g, k) {
    const [word, deep, turf] = GROUND[k], top = H * 0.56, s = Math.min(W / 62, top / 62), d = deep * s, w = 8.6 * s, cx = W * 0.6;
    g.fillStyle = TURF; g.fillRect(0, 0, W, H);

    // The soil. Its edge is grass, and where the foot stands it is pushed down and squeezed up at both sides.
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, top);
    let x = 0, n = 0;
    const grass = (to) => { while (x < to) { const wide = 8 + rand(n) * 10, tall = 8 + rand(n + 50) * 17; g.lineTo(x, top); g.quadraticCurveTo(x + wide * 0.2, top - tall * 0.5, x + wide * 0.9, top - tall); g.lineTo(x + wide * 0.8, top); x += wide; n++; } };
    grass(cx - w * 2.3); g.lineTo(cx - w * 2.2, top);
    g.quadraticCurveTo(cx - w * 1.5, top - d * 0.5, cx - w * 1.12, top - d * 0.35); g.quadraticCurveTo(cx - w * 1.05, top + d * 0.4, cx - w, top + d);
    g.lineTo(cx + w * 1.12, top + d); g.quadraticCurveTo(cx + w * 1.25, top + d * 0.3, cx + w * 1.35, top - d * 0.45); g.quadraticCurveTo(cx + w * 1.7, top - d * 0.5, cx + w * 2.4, top);
    x = cx + w * 2.4; grass(W); g.lineTo(W, top); g.lineTo(W, H); g.closePath(); g.fillStyle = INK; g.fill();

    // The leg stands in the hole with a line of light around it.
    g.save(); g.beginPath(); g.rect(0, 0, W, top + d); g.clip(); g.translate(cx - x0 * s, top + d); g.scale(s, s);
    g.strokeStyle = TURF; g.lineWidth = 2; g.lineJoin = "round"; g.stroke(leg); g.fillStyle = INK; g.fill(leg); g.restore();
    g.fillStyle = WHITE; g.fillRect(cx - 7 * s, top + d - 0.9 * s, 14 * s, 1.3 * s);           // the shoe

    // What the foot throws up behind it.
    g.fillStyle = INK;
    for (let i = 0; i < turf; i++) {
      const a = 0.2 + rand(i + 7) * 1.1, far = (0.25 + rand(i + 90) * 0.75) * W * 0.5, px = cx - w * 1.6 - Math.cos(a) * far, py = top - 14 - Math.sin(a) * far * 0.8, q = (0.5 + rand(i + 33)) * s * (0.6 + deep / 9);
      g.beginPath(); for (let v = 0; v < 6; v++) { const t = (v / 6) * 6.283 + a, l = q * (0.65 + rand(i * 7 + v) * 0.6); g.lineTo(px + Math.cos(t) * l * 1.4, py + Math.sin(t) * l); } g.closePath(); g.fill();
    }

    // And the word, in the ground, as deep as the foot.
    const room = H - top - 14, size = Math.min(room * 1.2, (W * 0.93) / (word.length * 0.56));
    g.fillStyle = TURF; g.font = `700 ${size}px "Rail Numbers", "Arial Black", sans-serif`; g.textBaseline = "alphabetic"; g.fillText(word, W * 0.03, H - Math.max(14, (room - size * 0.68) * 0.3));
  }
  const place = () => { slats.style.transform = `translate3d(0,${(((now * pitch) / 3 % pitch) + pitch) % pitch - pitch}px,0)`; };
  return {
    el,
    size(m) { m0 = m; pitch = m.phone ? 14 : 18; box.style.setProperty("--pitch", pitch + "px"); W = box.clientWidth; H = box.clientHeight; now = want; place(); choose(want); },
    draw(m) {
      const g = (c.width = Math.round(W * m.dpr), c.height = Math.round(H * m.dpr), c.getContext("2d")), s = pitch / 3;
      GROUND.forEach((_, k) => { g.setTransform(m.dpr, 0, 0, m.dpr, 0, 0); g.save(); g.beginPath(); for (let y = k * s - pitch; y < H; y += pitch) g.rect(0, y, W, s); g.clip(); ground(g, k); g.restore(); });
    },
    release() { c.width = 0; },
    frame(m) {
      const t = performance.now(), dt = Math.min(50, t - last); last = t;
      if (!held) { if (m.calm) now = want; else if (Math.abs(want - now) > 0.003) { now += (want - now) * (1 - Math.exp(-dt / 110)); m.ask(); } else now = want; }
      place();
    },
  };
}
