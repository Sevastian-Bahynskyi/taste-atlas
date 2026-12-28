// A flow as a journey. The screens hang on one line from first to last, and where something can go wrong the line forks down
// to that screen. Scrolling moves the camera along it; at the end it steps back and the whole map is on screen.
// The line comes from the app's own world: rails, airmail tape, a wire, a rope. On a phone, and with reduced motion, the same
// list is two rows you swipe (mobile.css); nothing here runs then.
import { land } from "./land.js";

export const roomy = matchMedia("(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)");

const SVG = "http://www.w3.org/2000/svg";
const line = (d, css) => `<path d="${d}" style="${css}"/>`;
// Every line is the same path drawn several times, one stroke on top of the other.
const DRAW = {
  "f-night-berth": (d) => line(d, "stroke:#5b4030;stroke-width:60;stroke-dasharray:10 18") + line(d, "stroke:#b9c0d4;stroke-width:36") + line(d, "stroke:var(--ground);stroke-width:29") + line(d, "stroke:#5b4030;stroke-width:29;stroke-dasharray:10 18"),
  "f-post-a-card": (d) => line(d, "stroke:#fff6e4;stroke-width:26") + line(d, "stroke:#ff5533;stroke-width:26;stroke-dasharray:22 66") + line(d, "stroke:#16206f;stroke-width:26;stroke-dasharray:22 66;stroke-dashoffset:-44"),
  "f-dawn-list": (d) => line(d, "stroke:#10272b;stroke-width:4") + `<g transform="translate(0 26)">${line(d, "stroke:#10272b;stroke-width:4")}</g>`,
  "f-off-the-wall": (d) => line(d, "stroke:#07432e;stroke-width:26") + line(d, "stroke:#ffd23e;stroke-width:18") + line(d, "stroke:#d3930f;stroke-width:18;stroke-dasharray:3.5 8"),
};
// What travels ahead of you. The train is the line itself, dashed into three cars, so it bends with the rails.
const RIDER = {
  "f-post-a-card": '<g transform="rotate(-7)"><rect x="-58" y="-40" width="116" height="80" rx="3" fill="#fff6e4"/><rect x="28" y="-32" width="22" height="26" fill="#ff5533"/><path d="M-46-14H8M-46 2H8M-46 18h34" stroke="#16206f" stroke-width="4" fill="none"/></g>',
  "f-dawn-list": '<g transform="translate(0 -21)"><path d="M-46 6c10-4 22-8 30-18C-8-24 4-29 16-27c5-8 20-8 24 1l12 5-12 4C36 1 24 13 6 14-2 14-8 12-14 9z" fill="#10272b"/><path d="M40-26l14 5-14 4z" fill="#f28a1c"/><circle cx="32" cy="-24" r="2.4" fill="#fcd9ab"/><path d="M4 13v10M12 12v11" stroke="#10272b" stroke-width="3"/></g>',
  "f-off-the-wall": '<g transform="rotate(14)"><rect x="-19" y="-14" width="38" height="78" rx="19" fill="none" stroke="#e8ecf4" stroke-width="9"/><path d="M19 6v36" stroke="#ff9fcb" stroke-width="9"/></g>',
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

export function journey(el, flow) {
  const pin = el.querySelector(".trip-pin"), map = el.querySelector(".trip-map"), svg = map.querySelector("svg"), title = el.querySelector(".trip-head");
  const nodes = [...map.querySelectorAll(".node")].map((n) => ({ el: n, id: n.dataset.id, after: n.dataset.after, shot: n.querySelector("button") }));
  const steps = nodes.filter((n) => !n.after);
  let move = () => {}, stops = [], on = false, seen = false, at = -1, W = 0, H = 0, vw = 0, vh = 0, main, length = 0, rider, train = [], frame = 0, top = 0, room = 1;

  function layout() {
    on = roomy.matches; el.classList.toggle("is-map", on); at = -1;
    if (!on) { el.querySelector(".trip-land").innerHTML = ""; el.style.height = pin.style.height = map.style.transform = ""; svg.innerHTML = ""; nodes.forEach((n) => { n.el.style.cssText = ""; n.shot.style.transform = ""; }); return; }
    vw = pin.clientWidth; vh = innerHeight; H = Math.min(vh * 0.7, 920); W = H * 0.46;
    map.style.setProperty("--w", W + "px");
    const step = W * 2.5, sway = [0, -0.045, 0.05, -0.03, 0.04]; let x = 0;
    steps.forEach((s, i) => {
      const wrong = nodes.filter((n) => n.after === s.id);
      s.x = x; s.y = sway[i % 5] * H; s.wrong = wrong;
      wrong.forEach((n, k) => { n.x = x + W * 1.25 + k * step; n.y = H * 1.3; });
      x += Math.max(step, wrong.length * step + W * 0.2);
    });
    const end = steps.at(-1), from = -vw;
    for (const n of nodes) n.el.style.transform = `translate(${n.x - W / 2}px, ${n.y - H / 2}px)`;
    // the line through the middle of every screen, easy at each of them
    let d = `M${from} ${steps[0].y} L${steps[0].x} ${steps[0].y}`;
    for (let i = 1; i < steps.length; i++) { const a = steps[i - 1], b = steps[i], c = (b.x - a.x) * 0.45; d += ` C${a.x + c} ${a.y} ${b.x - c} ${b.y} ${b.x} ${b.y}`; }
    d += ` L${end.x + vw} ${end.y}`;
    const forks = steps.flatMap((s) => s.wrong.map((n) => `M${s.x + W * 0.3} ${s.y} C${n.x - W * 0.25} ${s.y} ${n.x} ${s.y + H * 0.05} ${n.x} ${n.y - H * 0.5} L${n.x} ${n.y + H * 0.6}`));
    const stopper = steps.flatMap((s) => s.wrong.map((n) => `M${n.x - 46} ${n.y + H * 0.6}h92`)).join("");
    const paint = DRAW[flow.id];
    svg.innerHTML = forks.map(paint).join("") + paint(d) + line(stopper, "stroke:var(--mark);stroke-width:16");
    main = document.createElementNS(SVG, "path"); main.setAttribute("d", d); length = main.getTotalLength();
    if (flow.id === "f-night-berth") {
      svg.insertAdjacentHTML("beforeend", [["#f4a93b", 46, "118 8"], ["#ffd98a", 30, "0 12 94 20"]].map(([c, w, dash]) => { const cars = dash.split(" "), run = Array(3).fill(cars.join(" ")).join(" "); return line(d, `stroke:${c};stroke-width:${w};stroke-dasharray:${run} 0 ${length * 2}`); }).join(""));
      train = [...svg.querySelectorAll("path")].slice(-2); rider = null;
    } else { svg.insertAdjacentHTML("beforeend", `<g>${RIDER[flow.id]}</g>`); rider = svg.lastElementChild; train = []; }

    // where the camera stops: the title with the first screen, then each screen, and what goes wrong right after the screen it belongs to
    const words = title.offsetWidth, first = (W / 2 + words + 72) / 2 - W / 2;
    title.style.transform = `translate(${-W / 2 - words - 72}px, ${steps[0].y - title.firstElementChild.offsetHeight - 52}px)`; // the name stands on the line, the rest hangs under it
    stops = [];
    steps.forEach((s, i) => {
      stops.push({ x: i ? s.x + W * 0.55 : s.x - first, y: s.y, s: 1, n: [s], step: i });
      if (s.wrong.length) { const a = s.wrong[0], b = s.wrong.at(-1); stops.push({ x: (a.x + b.x) / 2 + W * 0.55, y: a.y, s: s.wrong.length > 1 ? 0.84 : 1, n: s.wrong, step: i + 0.4 }); }
    });
    const left = -W / 2, right = Math.max(...nodes.map((n) => n.x)) + W / 2, bottom = nodes.some((n) => n.after) ? H * 1.85 : H / 2, scale = Math.min((vw * 0.92) / (right - left), (vh - 230) / (bottom + H * 0.56));
    stops.push({ x: (left + right) / 2, y: (bottom - H * 0.56) / 2 - 20 / scale, s: scale, n: nodes, step: steps.length - 0.45, all: true });
    move = land(el.querySelector(".trip-land"), flow.id, vw, vh, end.x - steps[0].x);
    el.style.height = `${100 + stops.length * 38}vh`;
    top = el.getBoundingClientRect().top + scrollY; room = el.offsetHeight - vh;
  }

  // How far along: a whole number is a stop, where the camera rests for the middle of its share.
  const wanted = () => clamp((scrollY - top) / room) * (stops.length - 0.55);
  function draw(t) {
    const i = Math.min(stops.length - 1, Math.floor(t)), a = stops[i], b = stops[Math.min(stops.length - 1, i + 1)], e = ease(clamp((t - i - 0.3) / 0.7));
    const mix = (k) => a[k] + (b[k] - a[k]) * e;
    const s = mix("s") * (1 - 0.1 * Math.sin(Math.PI * e)), x = mix("x"), y = mix("y"), far = clamp((0.72 - s) / 0.2);
    map.style.transform = `translate3d(${(vw / 2 - x * s).toFixed(1)}px, ${(vh / 2 + 12 - y * s).toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
    map.style.setProperty("--say", (1 - far).toFixed(2));
    move(clamp((i + e) / (stops.length - 2)));
    // a screen turns to face you as you reach it, and is flat on the map
    for (const n of nodes) { const off = clamp(((n.x - x) * s) / vw + 0.12, -1, 1); n.shot.style.transform = `perspective(1400px) rotateY(${(-off * 26 * (1 - far)).toFixed(2)}deg)`; }
    const step = mix("step") + 0.34 * Math.sin(Math.PI * e), k = Math.min(steps.length - 1, Math.max(0, Math.floor(step))), next = steps[k + 1] ?? { x: steps[k].x + W * 2.5 };
    const px = steps[k].x + (next.x - steps[k].x) * (step - k), along = lengthAt(px + W * 0.9);
    if (rider) { const p = main.getPointAtLength(along), lift = flow.id === "f-dawn-list" ? Math.abs(Math.sin(step * Math.PI * 3)) * 60 * Math.sin(Math.PI * e) : 0; rider.setAttribute("transform", `translate(${p.x} ${p.y - lift})`); }
    for (const p of train) p.style.strokeDashoffset = -(along - 250);
    el.classList.toggle("is-end", !!(e > 0.6 ? b : a).all);
  }
  function lengthAt(x) { // the line never turns back, so halving finds the place
    let lo = 0, hi = length;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (main.getPointAtLength(m).x < x) lo = m; else hi = m; }
    return lo;
  }
  function tick() {
    frame = 0;
    if (!on || !seen) return;
    const to = wanted();
    at = at < 0 || Math.abs(to - at) > 3 ? to : at + (to - at) * 0.16; // the wheel moves in steps, the camera does not
    if (Math.abs(to - at) < 0.0006) at = to;
    draw(at);
    if (at !== to) frame = requestAnimationFrame(tick);
  }
  const wake = () => { if (!frame && on && seen) frame = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; at = seen ? at : -1; wake(); }).observe(el);
  addEventListener("scroll", wake, { passive: true });
  const again = () => { layout(); wake(); };
  addEventListener("resize", again); roomy.addEventListener("change", again); document.fonts.ready.then(again);
  layout();
  // the keyboard takes the camera along, and so does closing an app somewhere else in its flow
  const show = (e) => {
    const n = nodes.find((n) => n.shot === e.target); if (!on || !n || (e.type === "focusin" && !e.target.matches(":focus-visible"))) return;
    pin.scrollLeft = pin.scrollTop = 0;
    const i = stops.findIndex((s) => s.n.includes(n));
    if (scrollY < top || scrollY > top + room || wanted() < i || wanted() > i + 0.3) scrollTo({ top: top + ((i + 0.05) / (stops.length - 0.55)) * room, behavior: "instant" });
    at = wanted(); draw(at);
  };
  map.addEventListener("focusin", show); map.addEventListener("trip:show", show);
  return { measure: () => { if (on) { top = el.getBoundingClientRect().top + scrollY; wake(); } } };
}
