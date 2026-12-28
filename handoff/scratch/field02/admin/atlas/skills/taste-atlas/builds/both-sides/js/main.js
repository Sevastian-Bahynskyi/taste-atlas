import { Border, calm, clamp, ease, run } from "./border.js";
import { CLAUSES, MAX, MIN, euros, move, words } from "./deal.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], both = (b, s) => [$(s, b.side), $(s, b.other)];
const progress = (el) => { const r = el.getBoundingClientRect(); return (innerHeight - r.top) / (innerHeight + r.height); };
const onscroll = (f) => { let asked = false; const g = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; f(); }); } }; addEventListener("scroll", g, { passive: true }); addEventListener("resize", g); f(); };

{ // First screen: the whole page is ours for a moment, then half of it is given away. After that the border leans away from you and comes back lower down
  const b = new Border($(".first")), t0 = performance.now(); let lean = 0, aim = 0, y = 0.5, aimY = 0.5, given = calm.matches ? 1 : 0;
  b.lines = () => { const at = 0.5 + (1 - given) * 0.5, u = clamp(y, 0.18, 0.82), other = -lean * 0.5; return [[0, at], [u * 0.5, at + other * given], [u, at + lean * given], [(1 + u) / 2, at + other * given], [1, given < 1 ? at : 0.5]]; };
  run((now) => { given = calm.matches ? 1 : ease((now - t0 - 350) / 1100); if (given < 1) lean = 0; else if (!calm.matches && Math.abs(lean) < 0.01) aim = 0.1; b.draw(); if (given >= 1) go(); return given < 1; });
  const go = () => run(() => { lean += (aim - lean) * 0.08; y += (aimY - y) * 0.08; b.draw(); return Math.abs(aim - lean) + Math.abs(aimY - y) > 0.001; });
  b.box.addEventListener("pointermove", (e) => { if (calm.matches || given < 1) return; const r = b.box.getBoundingClientRect(); aim = clamp((e.clientX - r.left) / r.width - 0.5, -0.36, 0.36); aimY = (e.clientY - r.top) / r.height; go(); });
}
{ // Two claims, one from each side, both too large. They give way together, so the sum holds at every moment
  const b = new Border($(".claims")), rows = $$(".claim", b.side), all = [...rows, ...$$(".claim", b.other)]; let p = 0;
  b.lines = () => { const h = b.h || 1, [r, q] = rows.map((c) => [c.offsetTop / h, c.offsetHeight / h]), far = 0.37 * (1 - ease((p - 0.42) / 0.26)), k = r[1] * 0.24; return [[0, 0.5], [r[0], 0.5], [r[0] + k, 0.5 + far], [r[0] + r[1] - k, 0.5 + far], [q[0] + k, 0.5 - far], [q[0] + q[1] - k, 0.5 - far], [q[0] + q[1], 0.5], [1, 0.5]]; };
  const put = () => { const cut = ease((p - 0.3) / 0.12), off = ease((p - 0.44) / 0.08), on = ease((p - 0.5) / 0.1); for (const c of all) { const l = $(".line", c); l.style.setProperty("--cut", cut); l.style.setProperty("--old", 1 - off); l.style.setProperty("--new", on); } b.draw(); };
  onscroll(() => { p = calm.matches ? 1 : progress(b.box); if (b.near || calm.matches) put(); });
}
{ // What it does: the border goes round the words, so each piece stands on one side
  const b = new Border($(".does")), li = $$("li", b.side); b.lines = () => { const h = b.h || 1, s = [[0, 0.5]], a = [0.27, -0.27, 0]; li.forEach((e, i) => { const y = e.offsetTop / h, k = e.offsetHeight / h; s.push([y + k * 0.1, 0.5 + a[i]], [y + k * 0.9, 0.5 + a[i]]); }); s.push([1, 0.5]); const mean = s.slice(1).reduce((m, q, i) => m + (q[0] - s[i][0]) * (q[1] + s[i][1]) / 2, 0), room = s.slice(1).reduce((m, q, i) => m + (i % 2 || i === 0 ? (q[0] - s[i][0]) : 0), 0); void room; for (let i = 1; i < s.length - 1; i++) s[i][1] -= (mean - 0.5) / (1 - (s[1][0] + 1 - s.at(-2)[0]) / 2); return s; };
}

let deal = CLAUSES.map(() => 0.5); const touched = new Set(), say = $(".say");
{ // The deal. Clauses are of one height and the curves between them too, so equal sums are equal areas
  const b = new Border($(".deal")), rows = $$(".row", b.side), twins = $$(".row", b.other), shown = [...deal], pulls = []; let after = 0;
  const x = (v) => 1 - v;                                       // 1 is all yours, and yours is the right side
  b.lines = () => { const h = b.h || 1, H = rows[0].offsetHeight / h, t = rows[0].offsetTop / h, k = H * 0.2, s = [[0, 0.5], [t - k, 0.5]]; shown.forEach((v, i) => s.push([t + i * H + k, x(v)], [t + (i + 1) * H - k, x(v)])); s.push([t + 6 * H + k, 0.5], [1, 0.5]); return s; };
  const read = () => {
    CLAUSES.forEach((c, i) => { const w = words(c, shown[i]); for (const r of [rows[i], twins[i]]) { const p = $("p", r); if (p.textContent !== w) p.textContent = w; } pulls[i].firstChild.style.left = x(shown[i]) * 100 + "%"; });
    b.draw(); if (b.share) { const y = (b.share * 100).toFixed(1), o = ((1 - b.share) * 100).toFixed(1); for (const e of both(b, "[data-yours]")) e.textContent = y; for (const e of both(b, "[data-ours]")) e.textContent = o; }
  };
  const set = (i, v) => { const was = deal; deal = move(deal, i, v, touched); deal.forEach((d, k) => { shown[k] = d; }); read(); pulls.forEach((p, k) => aria(p, k)); return was; };
  const aria = (p, i) => { p.setAttribute("aria-valuenow", Math.round(deal[i] * 100)); p.setAttribute("aria-valuetext", words(CLAUSES[i], deal[i])); };
  const answer = (i, was) => { let k = -1, d = 0.02; deal.forEach((v, j) => { if (j !== i && Math.abs(v - was[j]) > d && words(CLAUSES[j], v) !== words(CLAUSES[j], was[j])) { d = Math.abs(v - was[j]); k = j; } }); say.textContent = words(CLAUSES[i], deal[i]) + (k < 0 ? "" : ` In return: ${words(CLAUSES[k], deal[k])}`); };
  const hold = (i) => { touched.delete(i); touched.add(i); if (touched.size > 3) touched.delete(touched.values().next().value); pulls.forEach((p, k) => p.classList.toggle("held", touched.has(k))); };
  CLAUSES.forEach((c, i) => {
    const p = document.createElement("div"); p.className = "pull"; p.tabIndex = 0; p.setAttribute("role", "slider"); p.setAttribute("aria-label", `${c.name}, from our side to yours`); p.setAttribute("aria-valuemin", MIN * 100); p.setAttribute("aria-valuemax", MAX * 100);
    p.innerHTML = '<span class="knob"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 7-5 5 5 5M17 7l5 5-5 5"/></svg></span>'; pulls.push(p); b.box.append(p);
    let from = null;
    p.addEventListener("pointerdown", (e) => { if (e.button) return; from = { x: e.clientX, v: deal[i], was: deal, moved: false }; p.setPointerCapture(e.pointerId); clearTimeout(after); });
    p.addEventListener("pointermove", (e) => { if (!from) return; const d = (e.clientX - from.x) / b.w; if (!from.moved && Math.abs(e.clientX - from.x) < 4) return; if (!from.moved) { from.moved = true; hold(i); } set(i, from.v - d); });
    const up = () => { if (from?.moved) answer(i, from.was); from = null; }; p.addEventListener("pointerup", up); p.addEventListener("pointercancel", up);
    p.addEventListener("keydown", (e) => { const d = { ArrowLeft: 0.04, ArrowUp: 0.04, ArrowRight: -0.04, ArrowDown: -0.04, Home: -1, End: 1, PageUp: 0.16, PageDown: -0.16 }[e.key]; if (d === undefined) return; e.preventDefault(); hold(i); answer(i, set(i, deal[i] + d)); });
  });
  b.onsize = () => rows.forEach((r, i) => { pulls[i].style.top = r.offsetTop + "px"; pulls[i].style.height = r.offsetHeight + "px"; }); b.onsize(); read(); pulls.forEach(aria);
  // The first time you see the clauses, the border shows that it can be pulled: one goes, the others answer, all come back
  if (!calm.matches) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting || touched.size) return; o.disconnect(); const t0 = performance.now() + 400; run((n) => { if (touched.size) return false; const t = (n - t0) / 1800, k = clamp(t), v = move(CLAUSES.map(() => 0.5), 0, 0.5 + 0.26 * Math.sin(Math.PI * k) ** 2); v.forEach((d, j) => { shown[j] = d; }); read(); return t < 1; }); }, { threshold: 0.6 }).observe(rows[0]);
}
{ // The end. Any straight line through the middle of a rectangle halves it: so the border can turn until it lies flat, and be the line you sign on
  const b = new Border($(".sign")), sec = $(".sign"), ink = document.createElement("canvas"), bar = document.createElement("div"); ink.className = "ink"; ink.setAttribute("aria-hidden", "true"); let turn = 0;
  bar.className = "do"; bar.innerHTML = '<button type="button" data-cross>Sign with a cross</button><button type="button" data-copy hidden>Copy the contract</button><button type="button" data-again hidden>Wipe it off</button>'; b.box.append(ink, bar);
  b.draw = () => { if (!b.near || !b.w) return; const { w, h } = b, a = turn * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), L = w + h, X = w / 2, Y = h / 2, P = (u, v) => `${(X + u * c - v * s).toFixed(1)}px ${(Y + u * s + v * c).toFixed(1)}px`; b.set(`polygon(${P(0, -L)},${P(L, -L)},${P(L, L)},${P(0, L)})`); };
  const tell = () => {
    const won = CLAUSES.map((c, i) => [deal[i] - 0.5, c.name.toLowerCase()]).sort((p, q) => q[0] - p[0]), up = won.filter((k) => k[0] > 0.06).map((k) => k[1]), down = won.filter((k) => k[0] < -0.06).map((k) => k[1]), list = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l.at(-1)}` : l[0]);
    const t = up.length ? `You did better on ${list(up)}. We did better on ${list(down.length ? down.reverse() : ["everything else, a little"])}. You pay €${euros(CLAUSES[5], deal[5])} a month. Each side still has half.` : `Nobody pulled at anything. You pay €${euros(CLAUSES[5], deal[5])} a month, and each side has half.`; for (const e of both(b, ".sum")) e.textContent = t;
  };
  onscroll(() => { const r = sec.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) tell(); turn = calm.matches ? 1 : ease((-r.top / (r.height - innerHeight) - 0.08) / 0.7); sec.classList.toggle("ready", turn > 0.995); b.draw(); });
  // Signing: what you draw above the line shows in one colour, below it in the other
  const g = ink.getContext("2d"), strokes = []; let pen = null, signed = false;
  const paint = () => { const k = Math.min(devicePixelRatio || 1, 2); if (ink.width !== Math.round(b.w * k)) { ink.width = Math.round(b.w * k); ink.height = Math.round(b.h * k); } g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, b.w, b.h); g.lineCap = g.lineJoin = "round"; g.lineWidth = Math.max(5, b.w / 190); const css = getComputedStyle(document.documentElement); for (const [y, c] of [[0, "--yours"], [b.h / 2, "--ours"]]) { g.save(); g.beginPath(); g.rect(0, y, b.w, b.h / 2); g.clip(); g.strokeStyle = css.getPropertyValue(c); for (const s of strokes) { g.beginPath(); s.forEach(([u, v], i) => { const q = s[i - 1]; if (!q) g.moveTo(u, v); else g.quadraticCurveTo(q[0], q[1], (q[0] + u) / 2, (q[1] + v) / 2); }); g.lineTo(...s.at(-1)); g.stroke(); } g.restore(); } };
  b.onsize = () => { if (strokes.length) paint(); };
  const done = () => { if (signed) return; signed = true; for (const e of both(b, ".ask")) e.textContent = "Signed by both sides. Nobody won, which is how you know it is fair."; say.textContent = "Signed by both sides."; $("[data-copy]", bar).hidden = $("[data-again]", bar).hidden = false; $("[data-cross]", bar).hidden = true; ours(); };
  const drawn = (pts, ms) => new Promise((ok) => { const s = [pts[0]], t0 = performance.now(); strokes.push(s); if (calm.matches) { s.push(...pts); paint(); return ok(); } run((n) => { const k = clamp((n - t0) / ms), m = Math.max(1, Math.round(k * pts.length)); s.splice(0, s.length, ...pts.slice(0, m)); paint(); if (k >= 1) ok(); return k < 1; }); });
  const ours = async () => { const z = Math.min(b.w * 0.05, 60), X = b.w * 0.8, Y = b.h / 2, pts = Array.from({ length: 90 }, (_, i) => { const t = i / 89; return [X - z * 2 + t * z * 4 + Math.sin(t * 25) * z * 0.42, Y + Math.cos(t * 25) * z * (0.95 - t * 0.7) - z * 0.1]; }); await new Promise((r) => setTimeout(r, 500)); await drawn(pts, 1000); };
  ink.addEventListener("pointerdown", (e) => { if (signed) return; const r = ink.getBoundingClientRect(); pen = [[e.clientX - r.left, e.clientY - r.top]]; strokes.push(pen); ink.setPointerCapture(e.pointerId); });
  ink.addEventListener("pointermove", (e) => { if (!pen) return; const r = ink.getBoundingClientRect(); pen.push([e.clientX - r.left, e.clientY - r.top]); paint(); });
  let wait = 0; const lift = () => { if (!pen) return; const long = pen.reduce((d, q, i) => d + (i ? Math.hypot(q[0] - pen[i - 1][0], q[1] - pen[i - 1][1]) : 0), 0); if (long < 40) { strokes.pop(); paint(); } pen = null; clearTimeout(wait); if (strokes.length) wait = setTimeout(done, 900); }; ink.addEventListener("pointerup", lift); ink.addEventListener("pointercancel", lift);
  $("[data-cross]", bar).addEventListener("click", async () => { const z = Math.min(b.w * 0.07, 70), X = b.w * 0.24, Y = b.h / 2, l = (a, c, d, f) => Array.from({ length: 20 }, (_, i) => [X + (a + (d - a) * i / 19) * z, Y + (c + (f - c) * i / 19) * z]); await drawn(l(-1, -1, 1, 1), 260); await drawn(l(1, -1, -1, 1), 260); done(); $("[data-copy]", bar).focus(); });
  $("[data-again]", bar).addEventListener("click", () => { strokes.length = 0; signed = false; paint(); for (const e of both(b, ".ask")) e.textContent = "Sign on the border. Both sides use the same line."; $("[data-copy]", bar).hidden = $("[data-again]", bar).hidden = true; $("[data-cross]", bar).hidden = false; $("[data-cross]", bar).focus(); });
  $("[data-copy]", bar).addEventListener("click", async (e) => { const t = ["Halfway and you", "", ...CLAUSES.map((c, i) => `${i + 1}. ${words(c, deal[i])}`), "", "Each side has half."].join("\n"); try { await navigator.clipboard.writeText(t); e.target.textContent = "Copied"; } catch { e.target.textContent = "Your browser said no"; } setTimeout(() => { e.target.textContent = "Copy the contract"; }, 1800); });
}
