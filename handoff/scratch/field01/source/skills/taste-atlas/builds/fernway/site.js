// One list of plants drives the room, the row, the bar and the order slip.
const PLANTS = [
  { id: "bird", name: "Bird of paradise", h: 2.4, light: "wants a bright spot", price: 26 },
  { id: "fig", name: "Fiddle-leaf fig", h: 1.8, light: "wants a bright spot", price: 22 },
  { id: "snake", name: "Snake plant", h: 1.1, light: "fine in any light", price: 8 },
  { id: "kentia", name: "Kentia palm", h: 2.1, light: "happy in low light", price: 18 },
  { id: "zz", name: "Zamioculcas", h: 0.9, light: "fine in any light", price: 9 },
  { id: "monstera", name: "Monstera", h: 1.4, light: "wants medium light", price: 14 },
];
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tall = matchMedia("(max-aspect-ratio: 1/1)");
const euro = (n) => "€" + n;
const json = (f) => fetch(f).then((r) => r.json());
let chosen;
try { chosen = new Set(JSON.parse(localStorage.fernway)); } catch { chosen = new Set(PLANTS.map((p) => p.id)); }

// ---- the room
const layers = $("[data-layers]");
async function room() {
  const cam = tall.matches ? "tall" : "wide", box = await json(`img/${cam}.json`);
  layers.innerHTML = "";
  for (const p of PLANTS) {
    const b = box[p.id], pc = (n) => (n * 100).toFixed(3) + "%";
    const el = document.createElement("div");
    el.className = "layer off"; el.dataset.plant = p.id;
    el.style.cssText = `left:${pc(b.x)};top:${pc(b.y)};width:${pc(b.w)};height:${pc(b.h)}`;
    el.innerHTML = `<img src="img/${cam}-${p.id}.webp" alt="">`;
    const [x, y, w, h] = b.hit;
    el.firstChild.style.transformOrigin = `${((x + w / 2 - b.x) / b.w) * 100}% ${((y + h - b.y) / b.h) * 100}%`;
    const tag = document.createElement("button");
    tag.className = "tag"; tag.type = "button"; tag.dataset.plant = p.id;
    tag.style.cssText = `left:${pc(x + w / 2)};top:${pc(y + h * (p.id === "zz" ? .82 : .9))};--r:${[-4, 3, -2, 4, 2, -3][PLANTS.indexOf(p)]}deg`;
    layers.append(el, tag);
  }
  await Promise.all($$("img", layers).map((i) => i.decode().catch(() => {})));
  // They walk in one after another, the big ones first.
  PLANTS.forEach((p, i) => setTimeout(() => { walkedIn.add(p.id); paint(); }, still ? 0 : 350 + i * 170));
}
const walkedIn = new Set();

// ---- the row
const floor = $("[data-floor]");
async function row() {
  const solo = await json("img/solo.json");
  floor.innerHTML = `<div class="door"><p>Your door<br>2.01 m</p></div>` + [...PLANTS].sort((a, b) => a.h - b.h).map((p) => {
    const s = solo[p.id], m = (px) => `calc(var(--m) * ${(px / s.ppm).toFixed(3)})`;
    return `<article class="one" data-plant="${p.id}" style="--w:max(${m(s.w * .84)}, var(--m) * 1.6, 250px);--iw:${m(s.w)};--foot:${m(s.foot)};--h:${p.h}">
      <p class="num">${p.h} m</p><img src="img/solo-${p.id}.webp" width="${s.w}" height="${s.h}" alt="${p.name} in a pot" loading="lazy">
      <div class="say"><h3>${p.name}</h3><p>${euro(p.price)} a month, ${p.light}</p><button class="put" type="button" data-plant="${p.id}"></button></div></article>`;
  }).join("");
  measure();
}
const rowEl = $(".row"), track = $("[data-track]");
let run = 0;
function measure() { run = Math.max(0, track.offsetWidth - innerWidth); rowEl.style.setProperty("--run", run + "px"); }
floor.addEventListener("focusin", (e) => { // a key press on a plant that is out of sight brings it in
  const one = e.target.closest(".one"); if (!one || !e.target.matches(":focus-visible")) return;
  track.scrollLeft = $(".row .pin").scrollLeft = 0;
  scrollTo({ top: rowEl.offsetTop + Math.min(run, Math.max(0, floor.offsetLeft + one.offsetLeft + one.offsetWidth / 2 - innerWidth / 2)), behavior: "instant" });
});

// ---- the plant that gets tired
const cv = $("[data-wilt]"), cx = cv.getContext("2d"), frames = [];
let N = 0;
async function wilt() {
  N = (await json("img/wilt.json")).frames;
  for (let i = 0; i < N; i++) { const im = new Image(); im.src = `img/wilt-${String(i).padStart(2, "0")}.webp`; im.onload = () => { if (i === 0) drawWilt(0); }; frames.push(im); }
}
let shown = "";
function drawWilt(t) { // 0 to .62 tired, .62 to .74 carried off, .74 to 1 the new one lands
  const tired = Math.min(1, Math.max(0, (t - .16) / .44)), off = Math.min(1, Math.max(0, (t - .62) / .1)), on = Math.min(1, Math.max(0, (t - .74) / .1));
  const i = on ? 0 : Math.round(tired * (N - 1)), key = [i, off.toFixed(3), on.toFixed(3)].join();
  const im = frames[i]; if (key === shown || !im?.naturalWidth) return; shown = key;
  const W = cv.width, H = cv.height, ease = on ? 1 - (1 - on) ** 3 : 0;
  cx.clearRect(0, 0, W, H);
  if (on) { const drop = (1 - ease) * -.9 * H, squash = Math.sin(Math.min(1, on) * Math.PI) * .06; cx.save(); cx.translate(W / 2, H + drop); cx.scale(1 + squash, 1 - squash); cx.drawImage(im, -W / 2, -H, W, H); cx.restore(); }
  else cx.drawImage(im, off * off * W * 1.2, 0, W, H);
  care.style.setProperty("--tired", on ? 0 : tired * (1 - off));
}
const care = $(".care"), says = $$("[data-say]");

// ---- the order
const form = $("[data-form]"), after = $("[data-after]");
const HOLIDAYS = ["1/1", "1/5", "21/7", "15/8", "1/11", "11/11", "25/12"]; // Belgium, the fixed ones
const due = new Date(); for (let n = 0; n < 5;) { due.setDate(due.getDate() + 1); if (due.getDay() % 6 && !HOLIDAYS.includes(due.getDate() + "/" + (due.getMonth() + 1))) n++; } // five working days
$("[data-date]").textContent = due.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = $$("input", form).filter((i) => { const no = !i.value.trim(); i.setAttribute("aria-invalid", no); return no; });
  const list = PLANTS.filter((p) => chosen.has(p.id));
  if (!list.length) { after.textContent = "Choose at least one plant first."; return; }
  if (bad.length) { after.textContent = `Please fill in your ${bad.map((i) => i.name).join(" and ")}.`; bad[0].focus(); return; }
  const text = `Hello Fernway,\n\nWe would like these plants:\n${list.map((p) => `- ${p.name}, ${p.h} m, ${euro(p.price)} a month`).join("\n")}\nTogether ${euro(total())} a month.\n\n${form.company.value}\n${form.address.value}\n`;
  after.textContent = "Your mail should be open now. If not, write to hello@fernway.example.";
  location.href = `mailto:hello@fernway.example?subject=${encodeURIComponent("Plants for " + form.company.value)}&body=${encodeURIComponent(text)}`;
});
form.addEventListener("input", (e) => e.target.value.trim() && e.target.removeAttribute("aria-invalid"));

// ---- one state, painted everywhere
const total = () => PLANTS.reduce((n, p) => n + (chosen.has(p.id) ? p.price : 0), 0);
const bar = $("[data-bar]");
function paint() {
  for (const el of $$(".layer")) el.classList.toggle("off", !(chosen.has(el.dataset.plant) && walkedIn.has(el.dataset.plant)));
  for (const b of $$(".tag")) { const p = PLANTS.find((x) => x.id === b.dataset.plant), on = chosen.has(p.id); b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `${p.name}, ${euro(p.price)} a month`); b.textContent = (on ? "" : "+ ") + euro(p.price); }
  for (const b of $$(".put")) { const on = chosen.has(b.dataset.plant); b.setAttribute("aria-pressed", on); b.textContent = on ? "In your office. Take it out" : "Put it in your office"; }
  const list = PLANTS.filter((p) => chosen.has(p.id));
  $("[data-list]").innerHTML = list.map((p) => `<li>${p.name}<b>${euro(p.price)}</b><button type="button" data-plant="${p.id}" aria-label="Remove ${p.name}">Remove</button></li>`).join("") || `<li class="none">No plants yet. <a href="#p">Choose some</a></li>`;
  for (const s of $$("[data-sum]")) s.textContent = euro(total());
  $("[data-count]").textContent = list.length === 1 ? "1 plant" : `${list.length} plants`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-plant]"); if (!b) return;
  const id = b.dataset.plant; chosen.has(id) ? chosen.delete(id) : chosen.add(id);
  try { localStorage.fernway = JSON.stringify([...chosen]); } catch {}
  paint();
  bar.classList.remove("bump"); void bar.offsetWidth; bar.classList.add("bump");
  if (b.closest("[data-list]")) $("[data-list] button, [data-list] a")?.focus();
});

// ---- leaves lean away from a passing hand, and with the speed of the scroll
const lean = new Map();
addEventListener("pointermove", (e) => {
  if (still || e.pointerType !== "mouse") return;
  for (const el of $$(".layer:not(.off), .one img")) {
    const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue;
    const dx = (e.clientX - b.left - b.width / 2) / b.width, dy = (e.clientY - b.top) / b.height;
    if (Math.abs(dx) < .6 && dy > -.1 && dy < 1) { const v = lean.get(el) || { a: 0, v: 0 }; v.v += e.movementX * .012; lean.set(el, v); }
  }
}, { passive: true });

let lastX = 0;
function tick() {
  const y = scrollY, x = Math.min(run, Math.max(0, y - rowEl.offsetTop));
  track.style.transform = `translate3d(${-x}px,0,0)`;
  const speed = x - lastX; lastX = x;
  if (!still && Math.abs(speed) > .5) for (const im of $$(".one img")) { const v = lean.get(im) || { a: 0, v: 0 }; v.v += Math.max(-1, Math.min(1, speed * .006)); lean.set(im, v); }
  for (const [el, s] of lean) { s.v += -s.a * .045; s.v *= .93; s.a = Math.max(-5, Math.min(5, s.a + s.v)); el.style.setProperty("--lean", s.a.toFixed(3) + "deg"); if (Math.abs(s.a) + Math.abs(s.v) < .004) { el.style.removeProperty("--lean"); lean.delete(el); } }
  const t = (y - care.offsetTop) / (care.offsetHeight - innerHeight);
  if (t > -.5 && t < 1.3) { drawWilt(Math.min(1, Math.max(0, t))); const k = t < .2 ? 0 : t < .68 ? 1 : 2; says.forEach((s, i) => { s.classList.toggle("on", i === k); s.toggleAttribute("aria-hidden", false); }); }
  const o = $(".order").getBoundingClientRect(); bar.classList.toggle("hide", o.top < innerHeight * .6);
  requestAnimationFrame(tick);
}

room(); row(); wilt(); paint();
tall.addEventListener("change", room);
addEventListener("resize", measure);
requestAnimationFrame(tick);
