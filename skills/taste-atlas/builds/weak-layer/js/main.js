// The page and the snow behind it. The page scrolls by itself; this file only asks where it is and points the camera there.
import { Snow } from "./snow.js";
import { Slope, overview, carve, END } from "./slope.js";
import { Column } from "./column.js";
import { swell } from "./shapes.js";
import { SLAB, HOAR, LAYERS } from "./winter.js";
import { clamp, mix, ease, project, unproject, holdAt, between } from "./camera.js";
import { booking } from "./booking.js";

const root = document.documentElement, $ = s => document.querySelector(s), css = (k, v) => root.style.setProperty(k, v);
const calm = matchMedia("(prefers-reduced-motion: reduce)"), TOP = SLAB + HOAR, NEVER = -1;
const start = $("#top"), slab = $("#slab"), stage = $("#slide"), pit = $("#test"), old = $("#old"), firm = $(".firm"), cups = $(".cups"), ground = $("#ground"), again = $("#again"), bar = $(".bar");
let canvas = $("#snow"), snow, slope, column, name, over, w, h, K = 60, X = 100, T = NEVER, asleep = false, ready = false, wanted = false, last = 0, fine = 1, slow = 0, trips = 0, reading = false, lamp = null, look = null;

booking();

// ---------- measuring
function measure() {
  w = root.clientWidth; h = root.classList.contains("live") ? canvas.clientHeight || innerHeight : innerHeight;
  const letter = parseFloat(getComputedStyle(root).fontSize); root.classList.toggle("large", w / letter < 20 || innerHeight / letter < 30);
  // one centimetre is 60 px on a phone and 46 on a wide screen, near the real size on both. When the words need more room, for example with large text, every centimetre grows by the same amount
  css("--cm", "0px"); K = w < 896 ? 60 : 46; for (const s of slab.querySelectorAll(".layer")) K = Math.max(K, Math.ceil((s.offsetHeight + (s.matches(".settled") ? 40 : 0)) / +s.style.getPropertyValue("--thick"))); css("--cm", K + "px");
  const ruler = $(".ruler"); ruler.textContent = ""; for (let c = 5; c < SLAB; c += 5) { const s = document.createElement("span"); s.textContent = c; s.style.top = c * K + "px"; ruler.append(s); }
  if (!snow) return;
  over = overview(w, h); const along = w / Math.cos(over.turn) / over.scale; name = carve(snow, w, h, over);
  // dive in to the right of the name, where the surface is about even
  const words = Math.max(...[...slab.querySelectorAll(".words > *, .note, .hoar")].map(e => e.getBoundingClientRect().right));
  reading = w >= 896 && !root.classList.contains("large"); const clearOf = name.x + name.w + w / K / 2 + 3;
  // On a wide screen the way down leads past the first letter of the name, cut into the wall at life size, to the right of the words
  if (reading) X = Math.min(...name.edges.filter((_, i) => i % 2 === 0)) + (w / 2 - words - Math.max(44, w * .035)) / K;
  else { X = clearOf; let best = 9; for (let x = clearOf; x < Math.max(clearOf + 1, along * .9); x += 2) { const r = w / K / 2, off = Math.abs(swell(x)) + Math.abs(swell(x - r)) + Math.abs(swell(x + r)); if (off < best) { best = off; X = x; } } }
  dull = true;
}
// not more dots than the machine can draw in time
function sharp() { const most = 2.9e6 * fine; snow.size(w, h, Math.min(devicePixelRatio || 1, 2 * Math.sqrt(fine), Math.sqrt(most / (w * h)))); }

const level = (at, y, sunY) => ({ scale: K, turn: 0, at, to: [w / 2, y], eye: [at[0] + 1, at[1] + 170 / K], away: over.away * over.scale / K, sun: [w * .85, sunY ?? y - h * .5] });
const top = e => e.getBoundingClientRect().top;

// ---------- one picture
function draw(now) {
  const gap = Math.min(1, (now - last) / 1000), dt = Math.min(.1, gap); last = now; let more = false;
  const box = { start: top(start), slab: top(slab), stage: stage.getBoundingClientRect(), pit: pit.getBoundingClientRect(), old: old.getBoundingClientRect(), ground: top(ground), again: top(again) }, vh = innerHeight, still = calm.matches;
  const quick = t => still ? (t > .5 ? 1 : 0) : 1 - (1 - clamp(t)) ** 3;   // most of the way out comes first, so the picture is back soon
  const step = t => still ? (t > .5 ? 1 : 0) : ease(clamp(t));

  // the slide: it starts when the page passes a point, runs in its own time, and runs back when the page goes back
  // Time carries it on when you stop. Your scroll carries it too, so nobody can pass it unseen
  const loaded = -box.stage.top / vh, pull = clamp((.55 * vh - box.stage.top) / (1.15 * vh)), go = loaded > GO, y = scrollY, due = byScroll(loaded);
  if (Math.abs(y - was) > 6) { up = y < was; was = y; moved = now; }
  if (box.stage.bottom < 0) T = END;
  else if (still) T = go ? END : NEVER;
  else if (go) {
    T = Math.max(0, T);
    if (up && now - moved < 700) T = T > due ? Math.max(due, T - dt * (2.2 + T)) : T;                    // scrolling back plays it backwards; stop, and it runs on
    else T = Math.min(END, T + Math.max(dt, (due - T) * (1 - Math.exp(-14 * gap))));  // real time, or faster to catch up with the scroll, also on a slow machine
  }
  else if (T > 0) { T = Math.min(T - dt * (2.2 + T), mix(0, END, clamp((pull - .35) / .5))); if (T <= 0) T = NEVER; }
  if (T >= 0 && T < END && box.stage.bottom > 0) more = true;
  const answered = T > 5.2;
  root.classList.toggle("answered", answered && go); if (answered) root.classList.add("seen");
  const leave = clamp((loaded - LEAVE) / .45), settled = clamp((vh - box.pit.top) / (.85 * vh));
  css("--gone", clamp(-box.start / vh).toFixed(3)); css("--weight", (T < 0 ? clamp((pull - .8) / .15) : clamp(1 - T * 5)).toFixed(3)); css("--leave", leave.toFixed(3));
  css("--in", clamp((.98 * vh - box.slab) / (.35 * vh)).toFixed(3)); css("--pull", pull.toFixed(3));
  css("--arrive", clamp((-box.again / vh - ARRIVE + .12) / .22).toFixed(3));
  // the bar is there at the top, and comes back when you scroll up. It stays out of the way while the slope moves
  const moving = box.stage.top < vh * .5 && box.pit.top > vh * .5;
  bar.classList.toggle("down", y > vh * .5); bar.classList.toggle("away", y > vh * .15 && (!up || moving || box.again < 0));

  if (!snow || asleep) return more;
  const title = { ...name }, plain = { ...slope.state(NEVER), title };
  if (box.pit.top <= vh && box.again > vh * .8 && box.old.top > 0) {            // the column test
    const r = $("#column").getBoundingClientRect(); column.quiet = still; column.light(snow); const v = column.view(r, now), s = column.state(now); snow.move(column.bodies);
    snow.draw(v, { ...s, eye: 1, clip: [0, Math.min(h, box.old.top)] }); snow.light(); if (settled < 1) { snow.billow(1.35 * (1 - settled), still ? 0 : now / 1000, [0, 1, 0], [w * .8, h * .12]); if (!still) more = true; } if (r.bottom > 0 && r.top < vh && column.busy(now)) more = true;
  }
  if (box.old.top < h && box.pit.top <= vh && box.again > vh * .8) {             // old snow: a wall that is as long as the words need
    const at = y => TOP + (y - box.old.top) / K, bed = TOP + 1.4, end = at(box.ground); const tops = LAYERS.map(l => ({ firm: bed, cups: at(top(cups)), ground: end })[l.id] ?? l.top);
    snow.draw(level([X, 0], box.old.top, -9 * h), { meshes: [slope.ground], bodies: slope.bodies, inside: true, tops, stretch: 118 / (end - bed), clip: [Math.max(0, box.old.top), h] });
  } else if (box.again <= vh * .8) {                                             // and out again
    const t = quick((.8 * vh - box.again) / ((.8 + ARRIVE - .1) * vh)), at = [X, TOP - 200], v = between(level(at, box.ground, -9 * h), holdAt(over, at), t);
    snow.draw(v, { ...plain, look: lookAt(v), shadow: v.scale < K * .93 }); view = v;
  } else if (box.pit.top > vh) {
    let v, s = plain;
    if (box.stage.top > .55 * vh) { const t = step(-box.start / (start.offsetHeight - vh)), at = [X, TOP]; v = between(holdAt(over, at), level(at, box.slab), t); }
    else { const at = [X, 0]; v = between(level(at, box.stage.top), holdAt(over, at), step(pull)); s = { ...slope.state(T), title }; if (T > 0) snow.move(slope.bodies); }
    snow.draw(v, { ...s, lamp: reading && v.scale > K * .9 ? lamp : null, look: lookAt(v), eye: root.classList.contains("seen") ? 1 : 0 }); view = v;
    if (leave > 0) { snow.billow(1.35 * clamp((leave - .35) / .65), still ? 0 : now / 1000, [0, 1, 0], v.sun); if (!still) more = true; }
    else if (!still && dust(T) > 0) snow.billow(dust(T), T * 1.6, [-.5 * h / w, .86, .5 - .30], v.sun); // from the lower right, where the blocks went
  }
  if (!root.classList.contains("drawn")) root.classList.add("drawn");
  return more;
}
let view = null, was = 0, up = false, moved = 0, dull = false;

// the slide on the scroll: it starts at GO, has gone at 3.3 screens, and the question stands until LEAVE
const GO = 1.1, LEAVE = 4.6, ARRIVE = .3;
function byScroll(l) { const p = (l - GO) / 2.2; return p < 0 ? NEVER : p < .1 ? p * 9.5 : p < .86 ? .95 + (p - .1) / .76 * 3.35 : 4.3 + (p - .86) * 5; }
// the powder that follows the blocks: it comes up behind them, hangs, and has settled before the question
const dust = t => t < 3.3 || t > 5.3 ? 0 : t < 4.2 ? .62 * ease((t - 3.3) / .9) : .62 * (1 - ease((t - 4.2) / 1.1));

// the eye stands before the middle of the screen, so the sides of the cut turn as you go down
const lookAt = v => unproject(v, [w * .5, h * .42]);

function frame(now) {
  wanted = false; if (dull && snow) { dull = false; sharp(); } // a new size empties the canvas, so only right before a drawing
  const before = last, more = draw(now);
  if (more && now - before < 200) { // too slow for this machine: draw fewer dots
    slow = now - before > 27 ? slow + 1 : Math.max(0, slow - .5); if (slow > 9 && fine > .3) { fine *= .7; slow = 0; dull = true; }
  }
  if (more) ask();
}
function ask() { if (!wanted && ready) { wanted = true; requestAnimationFrame(frame); } }

// ---------- the graphics card
async function wake() {
  const s = new Snow(canvas), p = new Slope(); canvas.addEventListener("webglcontextlost", lost, { once: true });
  await Promise.all([s.load(), p.load(s), document.fonts.load('900 80px "Weak Layer Sans"')]); s.move(p.bodies);
  const c = new Column(s); if (column) Object.assign(c, { pit: column.pit, taps: column.taps, broke: column.broke === null ? null : 0 });
  snow = s; slope = p; column = c; asleep = false; T = Math.max(NEVER, T); measure(); ask();
}
function rest() { if (!snow) return; asleep = true; canvas.removeEventListener("webglcontextlost", lost); snow.free(); snow = null; const c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c; }
function lost(e) { e.preventDefault(); rest(); if (trips++ < 2 && !document.hidden) wake().catch(plainPage); else if (trips > 2) plainPage(); }
function plainPage(why) { if (why) console.info("Weak Layer: shown without the drawn snow.", why.message ?? ""); snow = null; root.classList.remove("live", "drawn"); measure(); ask(); }
let nap; document.addEventListener("visibilitychange", () => { clearTimeout(nap); if (document.hidden) nap = setTimeout(rest, 20000); else if (asleep) wake().catch(plainPage); else ask(); });

// ---------- things to press
$("#back").addEventListener("click", e => { e.preventDefault(); const l = $("#line"); l.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); l.focus({ preventScroll: true }); });

const said = $("#count"), result = $("#result"), tapKey = $("#tap"), tenKey = $("#ten"), how = n => n <= 10 ? "from the wrist" : n <= 20 ? "from the elbow" : "from the shoulder";
const FOUND = [
  ["It ran right across", "Tap 13. The crack left the shovel and crossed the whole column, and the block slid towards you. The Swiss service reads a crack like this, before the 22nd tap, as poor stability.", "Dig ten metres further on"],
  ["Only under the shovel", "Tap 17. The same frost, the same slab. This time the crack stopped after a hand and a half. Ten metres apart, and a different answer.", "Dig a third one"],
  ["Nothing", "Thirty taps and no crack. Wind had blown the frost away here before the snow came. If this had been your only pit, you would have learned nothing about the other two.", "What the three pits say"],
];
let running = 0;
function tell() { const n = column.taps; said.textContent = n ? `Pit ${column.pit + 1} of 3. Tap ${n}, ${how(n)}.` : `Pit ${column.pit + 1} of 3. Lay your hand on the shovel.`; }
function tap() {
  if (!column || column.done || column.pan) { running = 0; return; }
  const gave = column.tap(performance.now()); navigator.vibrate?.(gave ? 60 : 8); tell(); ask();
  if (column.done) { running = 0; tapKey.disabled = tenKey.disabled = true; setTimeout(answer, calm.matches ? 0 : gave ? 900 : 400); }
}
function many() { if (running <= 0) return; running--; tap(); if (running > 0) setTimeout(many, 170); }
function answer() {
  const [head, text, next] = FOUND[column.pit]; result.hidden = false; result.innerHTML = "<b></b><p></p><button type=button class=go></button>"; const [b, p, go] = result.children; b.textContent = head; p.textContent = text; go.textContent = next;
  $("#test .keys").hidden = true; go.onclick = column.pit < 2 ? onward : sum; if (document.activeElement === tapKey || document.activeElement === tenKey || document.activeElement === document.body) go.focus({ preventScroll: true });
}
function onward() { column.go(column.pit + 1, performance.now()); ready_(); tell(); ask(); }
function ready_() { result.hidden = true; $("#test .keys").hidden = false; tapKey.disabled = tenKey.disabled = false; tapKey.focus({ preventScroll: true }); }
function sum() {
  said.textContent = "Three pits, one slope, three answers."; result.innerHTML = `<ol class="pits"><li><span>Pit 1</span>Broke right across at tap 13</li><li><span>Pit 2</span>Cracked under the shovel at tap 17</li><li><span>Pit 3</span>Held for thirty taps</li></ol><p>A test tells you about the snow under your shovel. It can warn you. It can never tell you that a slope is safe.</p><div class="keys"><a class="go" href="#courses">Learn to dig with us</a><button type="button" class="quiet">Start again</button></div>`;
  result.querySelector("button").onclick = () => { column.go(0, performance.now()); ready_(); tell(); ask(); }; result.querySelector("a").focus({ preventScroll: true });
}
tapKey.addEventListener("click", () => { running = 0; tap(); }); $("#column .touch").addEventListener("click", () => { running = 0; tap(); });
tenKey.addEventListener("click", () => { if (running) return; running = 10 - (column.taps % 10); many(); });

// the last screen: which layer did you touch?
const found = $("#found"), mark = $(".mark");
function point(x, y) {
  const d = TOP - unproject(view, [x, y])[1], near = 13 / view.scale; let l = Math.abs(d - TOP + HOAR / 2) < near ? LAYERS[4] : null;
  if (!l && d < -2) l = { say: "That is sky." }; l ??= [...LAYERS].reverse().find(q => d >= q.top && q.id !== "hoar") ?? LAYERS[0];
  found.textContent = l.say; if (l.id === "hoar") show();
}
function show() { const p = project(view, [view.at[0] - 1.2 * w / view.scale, HOAR / 2]); mark.style.cssText = `left:${p[0]}px;top:${p[1]}px`; mark.classList.add("on"); }
$("#again .pin").addEventListener("click", e => { if (e.target.closest("a,button,.lead p") || !snow || -top(again) < innerHeight * ARRIVE) return; point(e.clientX, e.clientY - top($("#again .pin"))); });
$("#show").addEventListener("click", () => { if (!snow) return; found.textContent = "There. Three millimetres, 62 cm down. It was here all along."; show(); });
addEventListener("scroll", () => { if (mark.classList.contains("on") && Math.abs(-top(again) / innerHeight - .8) > .7) mark.classList.remove("on"); }, { passive: true });

// ---------- go
addEventListener("scroll", ask, { passive: true });
addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || !reading) return; lamp = [e.clientX, e.clientY]; if (top(stage) > 0 && top(slab) < h) ask(); }, { passive: true }); calm.addEventListener("change", ask);
let wide = 0; new ResizeObserver(() => { const now = root.clientWidth + "/" + (Math.abs(innerHeight - h) > 130 ? innerHeight : 0) + "/" + getComputedStyle(root).fontSize; if (now !== wide) { wide = now; measure(); } ask(); }).observe(document.body);
document.fonts.ready.then(() => { measure(); ask(); });
ready = true; measure(); ask();
if (root.classList.contains("live")) wake().catch(plainPage);
