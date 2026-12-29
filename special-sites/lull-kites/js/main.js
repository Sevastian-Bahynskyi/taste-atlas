import { coast } from "./coast.js";
import { scenes } from "./scenes.js";
import { sewing } from "./sewing.js";
import { cuts, sand } from "./cuts.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const kr = n => n.toLocaleString("en-US") + " kr";
const still = matchMedia("(prefers-reduced-motion: reduce)"), tallQ = matchMedia("(max-aspect-ratio: 9/10)");

const KITES = [ // in the order the wind lifts them
  { id: "tern", name: "Tern", price: 690, wind: 1.5 },
  { id: "heron", name: "Heron", price: 1480, wind: 2.5 },
  { id: "mol", name: "Mol", price: 290, wind: 3 },
  { id: "skate", name: "Skate", price: 840, wind: 3 },
  { id: "dragon", name: "Dragon", price: 2900, wind: 4 },
  { id: "box", name: "Box", price: 760, wind: 5 },
];
const byId = Object.fromEntries(KITES.map(k => [k.id, k]));

/* ---------- the letter ---------- */
const cart = new Map(); // id → how many
try { for (const [k, n] of JSON.parse(sessionStorage.getItem("lull") || "[]")) if (byId[k]) cart.set(k, n); } catch {}
const lay = $("#lay");
for (const k of KITES) { const u = document.createElement("img"); u.className = "under"; u.alt = ""; u.dataset.id = k.id; u.loading = "lazy"; lay.append(u); }
for (const k of KITES) {
  const cut = document.createElement("img"); cut.className = "cut"; cut.alt = ""; cut.dataset.id = k.id; cut.loading = "lazy"; lay.append(cut);
  const b = document.createElement("button"); b.type = "button"; b.className = "pick"; b.dataset.id = k.id; b.innerHTML = `${k.name} <span>${kr(k.price)}</span>`; lay.append(b);
}
const spots = { // where the labels lie on the sand, in per cent of the picture
  wide: { heron: [18.5, 50.5], tern: [87.5, 60], mol: [12.6, 93], skate: [68.4, 41], dragon: [35.5, 94.5], box: [93, 95.4] },
  tall: { heron: [30, 30], tern: [82, 55.5], mol: [17, 76.5], skate: [52, 47], dragon: [47, 99.4], box: [84, 98.4] },
};
function layOut() {
  const m = tallQ.matches ? "tall" : "wide";
  for (const k of KITES) {
    const c = cuts[m][k.id], i = $(`.cut[data-id=${k.id}]`), p = $(`.pick[data-id=${k.id}]`), s = spots[m][k.id];
    if (c) { i.src = `img/cut/${m}-${k.id}.webp`; i.style.cssText = `left:${c[0]}%;top:${c[1]}%;width:${c[2]}%;height:${c[3]}%`; }
    const u = $(`.under[data-id=${k.id}]`), d = sand[m][k.id];
    if (d) { u.src = `img/cut/${m}-${k.id}-s.webp`; u.style.cssText = `left:${d[0]}%;top:${d[1]}%;width:${d[2]}%;height:${d[3]}%`; }
    p.style.left = s[0] + "%"; p.style.top = s[1] + "%";
  }
}
layOut(); tallQ.addEventListener("change", layOut);

const list = () => KITES.filter(k => cart.get(k.id));
const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const asText = () => { const l = list().map(k => { const n = cart.get(k.id); return `${n === 1 ? "one" : words[n] || n} ${k.name}`; }); return l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l.at(-1) : l[0] || ""; };
const total = () => list().reduce((s, k) => s + k.price * cart.get(k.id), 0);
function draw(hop) {
  let n = 0; for (const v of cart.values()) n += v;
  const c = $(".count"); c.hidden = !n; c.textContent = n; c.setAttribute("aria-label", `, ${n} in your letter`); if (hop && n) { c.classList.remove("hop"); void c.offsetWidth; c.classList.add("hop"); }
  for (const k of KITES) {
    const q = cart.get(k.id) || 0, li = $(`li[data-id=${k.id}]`); $("output", li).textContent = q; $("[data-d='-1']", li).disabled = !q; $("[data-d='1']", li).disabled = q > 8;
    const p = $(`.pick[data-id=${k.id}]`); p.setAttribute("aria-pressed", !!q); for (const i of $$(`.lay img[data-id=${k.id}]`)) i.classList.toggle("up", !!q);
    const b = $(`[data-add=${k.id}]`); b.classList.toggle("in", !!q); b.textContent = q ? "Go to my letter" : `I want the ${k.name}`;
  }
  $("#total").textContent = kr(total());
  $("#want").textContent = n ? `I would like ${asText()}. That is ${kr(total())}, with line and a bag.` : "I would like … (pick a kite on the sand or in the list)";
  $("#subject").textContent = n ? `Order: ${asText()}` : "A kite, please";
  try { sessionStorage.setItem("lull", JSON.stringify([...cart])); } catch {}
}
const add = (id, d) => { const n = clamp((cart.get(id) || 0) + d, 0, 9); n ? cart.set(id, n) : cart.delete(id); $("#done").textContent = ""; draw(d > 0); };
draw();
document.addEventListener("click", e => {
  const a = e.target.closest("[data-add]"), p = e.target.closest(".pick"), s = e.target.closest("[data-d]");
  if (a) { if (cart.get(a.dataset.add)) $("#letter").scrollIntoView({ behavior: still.matches ? "auto" : "smooth" }); else { add(a.dataset.add, 1); air?.loop(a.dataset.add); } }
  else if (p) add(p.dataset.id, cart.get(p.dataset.id) ? -9 : 1);
  else if (s) add(s.closest("li").dataset.id, +s.dataset.d);
});
const form = $("#letter"), done = $("#done");
const body = () => { const f = new FormData(form), v = k => (f.get(k) || "").trim(); return `Hello,\n\nI would like ${asText()}. That is ${kr(total())}, with line and a bag.\n${list().map(k => `  ${cart.get(k.id)} x ${k.name}, ${kr(k.price)}`).join("\n")}\n\nPlease post it to:\n${v("name") || "(my name)"}\n${v("address") || "(my address)"}\n${v("note") ? "\n" + v("note") + "\n" : ""}\nPlease tell me what the postage costs and how to pay.\n\n${v("name")}`.trimEnd() + "\n"; };
const ready = () => { if (cart.size) return true; done.textContent = "Pick a kite first: press + in the list, or press one on the sand."; $("#rows [data-d='1']").focus({ preventScroll: false }); return false; };
form.addEventListener("submit", e => { e.preventDefault(); if (!ready()) return; location.href = `mailto:hello@lullkites.example?subject=${encodeURIComponent("Order: " + asText())}&body=${encodeURIComponent(body().replace(/\n/g, "\r\n"))}`; done.textContent = "Your mail should be open with the letter in it. Nothing is ordered until you press send there. No mail program? Copy the letter instead."; });
$("#copy").addEventListener("click", async () => {
  if (!ready()) return; const t = `To: hello@lullkites.example\nSubject: Order: ${asText()}\n\n${body()}`;
  try { await navigator.clipboard.writeText(t); } catch { const a = Object.assign(document.createElement("textarea"), { value: t }); document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); }
  done.textContent = "Copied. Paste it into a mail to hello@lullkites.example.";
});

/* ---------- names as wide as the window ---------- */
function fit() {
  for (const h of $$(".kite h2")) {
    h.style.fontSize = "100px"; const r = document.createRange(); r.selectNodeContents(h); const w = r.getBoundingClientRect().width || 1;
    const W = document.documentElement.clientWidth, H = innerHeight, t = tallQ.matches; h.style.fontSize = Math.min((t ? .93 : .95) * W / w * 100, (t ? .42 : 1.12) * H) + "px";
  }
}
fit(); document.fonts?.ready.then(fit);

/* ---------- the wind ---------- */
const slider = $("#wind"), out = $(".reading output b");
const SIGNS = [[.3, "Smoke rises straight up."], [1.5, "Smoke leans a little."], [2.4, "You feel it on your face."], [3.4, "Leaves rustle."], [4.4, "Flags stretch out."], [5.5, "Twigs never stop moving."], [7, "Loose paper blows away."], [9, "Whole branches move."]];
const spool = $(".reel"), cord = $(".cord"), slack = $(".loose");
const marks = [...new Set(KITES.map(k => k.wind))].map(w => {
  const mark = document.createElement("i");
  $(".marks").append(mark);
  return { w, mark };
});
let wind = +slider.value, width, mid, radius, intro = 0;
function lineX(w) { return radius + (width - radius * 2) * w / 8; }
function placeMarks() {
  width = slider.clientWidth; mid = slider.clientHeight / 2; radius = spool.clientWidth / 2;
  for (const { w, mark } of marks) mark.style.left = lineX(w) + "px";
  windLine();
}
function windLine() {
  const x = lineX(wind), sag = (8 - wind) * 1.6;
  spool.style.left = x + "px";
  spool.style.setProperty("--turn", (still.matches ? 0 : wind * 128) + "deg");
  cord.setAttribute("d", `M1 ${mid}Q${x / 2} ${mid + sag} ${x} ${mid}`);
  slack.setAttribute("d", `M${x} ${mid}Q${(x + width) / 2} ${mid + sag} ${width - 1} ${mid}`);
  for (const { w, mark } of marks) {
    const u = w < wind ? lineX(w) / x : (lineX(w) - x) / (width - x);
    mark.style.top = mid + 2 * sag * u * (1 - u) + "px";
    mark.classList.toggle("up", w <= wind);
  }
}
function setWind(w) {
  wind = w; out.textContent = w % 1 ? w.toFixed(1) : w; windLine();
  const tip = w >= 5 && !still.matches;
  $(".sign").classList.toggle("tip", tip);
  $(".sign").textContent = tip ? "Drag a kite. Flick for a loop." : SIGNS.find(s => w <= s[0])[1];
  const up = KITES.filter(k => w >= k.wind), next = KITES.find(k => w < k.wind);
  $(".who").textContent = up.length === 6 ? "All six are up." : !up.length ? (w < .95 ? "This is a lull." : "The Tern goes up at 1.5.") : `${up.length === 1 ? "One is" : ["", "", "Two are", "Three are", "Four are", "Five are"][up.length]} up. The ${next.name} needs ${next.wind}.`;
  slider.setAttribute("aria-valuetext", `${w} metres a second`);
  ear?.(w);
}
let ear = null;
$(".hear").addEventListener("click", e => {
  const b = e.currentTarget, on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); b.title = on ? "Mute the wind" : "Hear the wind";
  if (!b.ctx) {
    const c = b.ctx = new AudioContext(), len = c.sampleRate * 6, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); let l = 0; for (let i = 0; i < len; i++) { l = .985 * l + .03 * (Math.random() * 2 - 1); d[i] = l * 5; } for (let i = 0; i < 9000; i++) d[i] = d[i] * i / 9000 + d[len - 9000 + i] * (1 - i / 9000);
    const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.loopEnd = 6 - 9000 / c.sampleRate; const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = .8; const g = c.createGain(); g.gain.value = 0; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .13; lfo.connect(lg).connect(f.frequency); s.connect(f).connect(g).connect(c.destination); s.start(); lfo.start();
    const hiss = c.createBiquadFilter(), fabric = c.createGain(), pulse = c.createOscillator(), flutter = c.createGain();
    hiss.type = "highpass"; hiss.frequency.value = 2300;
    fabric.gain.value = 0; flutter.gain.value = 0;
    s.connect(hiss).connect(fabric).connect(c.destination);
    pulse.connect(flutter).connect(fabric.gain); pulse.start();
    b.set = (w, on) => { const t = c.currentTime; g.gain.setTargetAtTime(on ? .012 + w * w * .004 : 0, t, .35); f.frequency.setTargetAtTime(160 + w * 85, t, .4); lg.gain.setTargetAtTime(30 + w * 26, t, .4);
      pulse.frequency.setTargetAtTime(5 + w, t, .12);
      fabric.gain.setTargetAtTime(on ? w * .003 : 0, t, .12);
      flutter.gain.setTargetAtTime(on ? w * .002 : 0, t, .12);
    };
  }
  b.ctx.resume(); ear = w => b.set(w, b.getAttribute("aria-pressed") === "true" && where < 7 && !document.hidden); ear(wind);
});

/* ---------- where the page is: 0 on the sand, 1 to 6 at each kite ---------- */
const fly = $(".fly"), parts = $$(".scene"), skies = $$(".sky"), beach = $(".beach"), hero = $(".front-text");
let stops = [], where = 0, vh = innerHeight;
const sea = $(".coast");
function measure() { vh = parts[0].firstElementChild ? $(".pin").clientHeight : innerHeight; stops = parts.map((s, i) => { const a = s.offsetTop, L = s.offsetHeight - vh; return i ? [[a, i - .12], [a + L, i + .14]] : [[0, 0], [L, .16]]; }).flat(); placeMarks(); }
function progress(y) { if (y <= 0) return 0; for (let i = 1; i < stops.length; i++) if (y < stops[i][0]) { const [a, p] = stops[i - 1], [b, q] = stops[i]; return p + (q - p) * (y - a) / Math.max(1, b - a); } const [a, p] = stops.at(-1); return p + (y - a) / vh * .9; }
const loadSky = i => { const s = skies[i]; if (s && !s.on) { s.on = 1; s.style.backgroundImage = `url(img/sky/${s.dataset.sky}${innerWidth * devicePixelRatio < 1300 ? "-s" : ""}.webp)`; } };
function paintSky(p, drift = 0) {
  const i = clamp(Math.floor(p), 0, 6), k = clamp((p - i - .3) / .45), e = k * k * (3 - 2 * k); loadSky(i); loadSky(i + 1);
  skies.forEach((s, j) => { const o = j === i ? 1 : j === i + 1 ? e : 0; s.style.opacity = o; s.style.visibility = o ? "visible" : "hidden"; if (o) s.style.transform = `translate3d(${drift}%,${((p - j) * 5).toFixed(2)}%,0) scale(1.04)`; });
  const b = clamp(p / .62), c = b * b * (3 - 2 * b) * 62;
  sea.style.transform = beach.style.transform = `translate3d(0,${c.toFixed(2)}svh,0)`;
  beach.style.visibility = b === 1 ? "hidden" : "";
  hero.style.opacity = 1 - clamp((p - .13) / .16);
  hero.classList.toggle("faded", p >= .29);
}
const header = $(".bar");
function navigate() {
  const next = progress(scrollY);
  header.classList.toggle("away", next > .27);
  if ((where < 7) !== (next < 7)) { where = next; ear?.(wind); }
  if (next > .08) intro = 4;
}
measure(); setWind(wind); paintSky(0); navigate();
addEventListener("scroll", navigate, { passive: true });
addEventListener("resize", () => { fit(); measure(); navigate(); });
still.addEventListener("change", () => setWind(wind));
document.fonts?.ready.then(measure);

let air = null;
(async () => {
  const canvas = $("#air"); let stage;
  try {
    const { createStage } = await import("./stage.js");
    stage = await createStage(canvas, { order: KITES.map(k => k.id), scenes, phone: Math.min(innerWidth, innerHeight) < 700 });
  } catch (e) { document.documentElement.classList.add("nogl"); addEventListener("scroll", () => paintSky(progress(scrollY)), { passive: true }); paintSky(progress(scrollY)); return; }
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); document.documentElement.classList.add("nogl"); });
  let max = innerWidth < 700 ? 1.6 : 1.75, ratio = Math.min(devicePixelRatio, max), t = 0, last = 0, lastY = scrollY, gust = 1.2, W = 0, H = 0, slow = 0, seen = 0;
  const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; stage.resize(W, H, ratio); };
  const shoreline = coast(sea);
  size(); stage.settle(wind);
  new ResizeObserver(size).observe(canvas);
  let live = true; new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) requestAnimationFrame(tick); }).observe(fly);
  let where_ = progress(scrollY), running = false;
  function tick(now) {
    if (running) return; running = true; requestAnimationFrame(n => { running = false; if (live && !document.hidden) tick(n); });
    const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 1 / 240, 1 / 24);
    const y = scrollY, v = clamp((y - lastY) / Math.max(raw, .008) / 2600, -1.4, 1.4); lastY = y; gust += ((still.matches ? 0 : v) - gust) * (1 - Math.exp(-dt * 5));
    const goal = progress(y); where_ += (goal - where_) * (still.matches ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(goal - where_) > 1.6) where_ = goal; where = goal;
    const p = still.matches ? Math.round(where_) : where_;
    if (!still.matches) t += dt;
    else if (seen && p === tick.p && wind === tick.w && W === tick.W && H === tick.H) return;
    tick.p = p; tick.w = wind; tick.W = W; tick.H = H;
    if (still.matches) stage.settle(wind);
    intro = still.matches ? 4 : Math.min(4, intro + Math.min(raw, .08));
    shoreline(t, wind, p);
    paintSky(p, still.matches ? 0 : 3.6 * Math.sin(stage.drift));
    if (p < 7.05) stage.frame(p, wind, still.matches ? 2.2 : t + 2, still.matches ? 1 / 30 : dt, gust, still.matches, intro);
    if (!seen++) { canvas.classList.add("on"); document.documentElement.classList.add("air"); }
    // a slow machine gets a smaller picture, not a slower one
    if (seen > 20 && raw < .5) { slow = slow * .94 + raw * .06; if (slow > .030 && ratio > .7 && seen % 24 === 0) { ratio = Math.max(.7, ratio * .8); stage.resize(W, H, ratio); } }
  }
  document.addEventListener("visibilitychange", () => { last = performance.now(); ear?.(wind); if (!document.hidden) requestAnimationFrame(tick); });
  const tag = $(".kite-tag");
  const controls = ".label,.windbox,.hello,a,button";
  let drag = null;
  function release(e) {
    if (!drag || (e.pointerId != null && drag.id !== e.pointerId)) return;
    const { k, moved, speed, last, id } = drag;
    drag = null;
    if (fly.hasPointerCapture(id)) fly.releasePointerCapture(id);
    const pull = k.pull;
    pull.held = false;
    pull.tx = pull.ty = 0;
    clearTag();
    if (e.type !== "pointerup") return;
    if (moved) {
      if (speed > .7 && e.timeStamp - last < 140) loop(k.id);
    } else if (where < .4) {
      $("#" + k.id).scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
    } else loop(k.id);
  }
  fly.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || drag || e.target.closest(controls)) return;
    const x = e.clientX, y = e.clientY, k = stage.hit(x, y);
    if (!k || where >= 6.9 || where < .4 && intro < .4) return;
    drag = { id: e.pointerId, k, x, y, px: x, py: y, last: e.timeStamp, moved: false };
    fly.setPointerCapture(e.pointerId);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) fly.addEventListener(event, release);
  addEventListener("blur", release);
  addEventListener("scroll", release, { passive: true });
  let idle;
  function clearTag() { tag.hidden = true; fly.style.cursor = ""; }
  fly.addEventListener("pointerleave", clearTag);
  addEventListener("scroll", clearTag, { passive: true });
  fly.addEventListener("pointermove", e => {
    const x = e.clientX, y = e.clientY;
    if (drag && drag.id === e.pointerId) {
      const dx = x - drag.x, dy = y - drag.y;
      if (Math.hypot(dx, dy) < 6 && !drag.moved) return;
      drag.moved = true;
      if (where >= .4 || still.matches || drag.k.up < .6) return;
      intro = 4;
      const elapsed = e.timeStamp - drag.last;
      const speed = Math.hypot(x - drag.px, y - drag.py) / clamp(elapsed, 8, 55);
      drag.speed = Math.max(speed, (drag.speed || 0) * Math.exp(-elapsed / 55));
      drag.px = x; drag.py = y; drag.last = e.timeStamp;
      const pull = drag.k.pull;
      pull.held = true;
      pull.tx = clamp(dx * 2 / W, -1.7, 1.7);
      pull.ty = clamp(-dy * 2 / H, -1.25, 1.25);
      fly.style.cursor = "grabbing"; tag.hidden = true;
      return;
    }
    if (e.pointerType === "touch" || e.target.closest(controls)) return clearTag();
    stage.ptr.tx = x / W * 2 - 1; stage.ptr.ty = 1 - y / H * 2;
    const k = where < 6.9 && stage.hit(x, y);
    if (!k) return clearTag();
    fly.style.cursor = where < .4 && !still.matches ? "grab" : "pointer";
    tag.hidden = where >= .4;
    if (tag.hidden) return;
    clearTimeout(idle); idle = setTimeout(clearTag, 1750);
    const item = byId[k.id], label = `${item.name} · ${kr(item.price)}`;
    if (tag.textContent !== label) tag.textContent = label;
    tag.style.translate = `${x > W - 200 ? x - 190 : x + 16}px ${y > H - 70 ? y - 58 : y + 18}px`;
  });
  const loop = id => { const k = stage.kites.find(k => k.id === id); if (k && !k.loop && !still.matches) k.loop = 1; };
  air = { loop, stage }; requestAnimationFrame(tick);
})();
slider.addEventListener("input", () => { intro = 4; setWind(+slider.value); });

sewing($("#tear"), $("#needle"), $(".how"), still);
