// Pulling a block out. Before anything goes, the page tries it out in its head: if a headline would break or a block would be
// crushed, the block only comes as far as it safely can, the part that would fail turns black, and you are told which one it is.
import { calm, compute, draw, el, tonnes, world } from "./page.js";
import { under } from "./frame.js";

const worst = () => {
  let bad = null; const take = (work, what) => { if (work > (bad?.work ?? 1)) bad = { work, ...what }; };
  for (const s of world.storeys) { if (!s.stands) return { work: Infinity, tips: true, s }; take(s.work, { s }); for (const c of s.columns) if (!c.prop && c.out < 1) take(c.work, { s, c }); }
  return bad;
};
const tryOut = (c, out) => { const was = c.out; c.out = out; compute(); const bad = worst(); if (bad) { let m = 0; bad.s.M.forEach((v, n) => { if (Math.abs(v) > Math.abs(bad.s.M[m])) m = n; }); bad.at = m / (bad.s.M.length - 1); if (bad.c) bad.N = bad.c.N; } c.out = was; compute(); return bad; };
function reach(c) {                                    // how far it can come out, and what stops it
  const bad = tryOut(c, 1); if (!bad) return { far: 1 };
  let lo = 0, hi = 1; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; tryOut(c, mid) ? hi = mid : lo = mid; }
  return { far: Math.min(0.9, hi + 0.004), bad: tryOut(c, Math.min(0.9, hi + 0.004)) ?? bad, full: bad };
}
const wordAt = (s, x) => { const row = s.rows.at(-1); let i = row.x.findLastIndex((a) => a <= x * world.W); const isGap = (k) => row.chars[k] === " "; if (isGap(i)) i--; let a = i, b = i; while (a > 0 && !isGap(a - 1)) a--; while (b < row.chars.length - 1 && !isGap(b + 1)) b++; return row.chars.slice(a, b + 1).join("").replace(/[.?,]$/, ""); };

export function pulling(wake, changed) {
  const range = (c) => Math.min(c.w * world.W * 0.8, 260);
  const cols = world.storeys.flatMap((s) => s.all);
  const settle = (c) => (dt) => {                      // moves one block to where it has to be
    const f = calm() ? 1 : 1 - Math.exp(-dt * (c.goal ? 7 : 12)), px = c.goal ? c.side * (world.W * 0.9 + 200) : 0;
    c.out += ((c.goal ? 1 : 0) - c.out) * (c.goal ? Math.min(1, f * 1.6) : f); c.px += (px - c.px) * f; c.node.style.opacity = c.goal ? Math.max(0, 1 - Math.abs(c.px) / (world.W * 0.45 + 100)) : 1;
    if (Math.abs((c.goal ? 1 : 0) - c.out) > 0.002 || (!c.goal && Math.abs(c.px) > 0.3)) return;
    c.out = c.goal ? 1 : 0; c.px = 0; world.alarm = false; c.node.style.opacity = 1; c.node.classList.toggle("gone", !!c.goal); c.node.classList.remove("held"); c.head.children[1].textContent = c.goal ? "Put back" : "Pull out"; changed?.(); return false;
  };
  const go = (c, out) => { c.goal = out; c.node.classList.remove("gone"); c.node.classList.add("held"); if (!out) strike(c); hush(c.s); wake((c.job ??= settle(c))); };

  // Props: what an engineer does first. Two steel tubes beside the block, so that it can go.
  function prop(c) {
    const s = c.s, near = Math.min(0.055, ...s.columns.filter((o) => o !== c && !o.prop).map((o) => (o.x > c.x ? o.x - c.x - c.w : c.x - o.x - o.w) / 2).filter((g) => g > 0)), w = world.phone ? 0.03 : 0.013;
    c.props = [c.x - near - w / 2, c.x + c.w + near - w / 2].map((x) => { x = Math.max(0, Math.min(1 - w, x)); return { prop: true, x, w, out: 1, k: 1.2e4, own: 0, can: Infinity, node: el("div", "prop", s.root) }; });
    for (const p of c.props) place(s, p); (s.props ??= []).push(...c.props); s.columns.push(...c.props); hush(s);
    wake((dt) => { let busy = false; for (const p of c.props ?? []) { p.out += (0 - p.out) * (calm() ? 1 : 1 - Math.exp(-dt * 9)); if (p.out < 0.004) p.out = 0; else busy = true; } if (!busy) { tell(c, "Propped. Now it can come out.", [["Pull it out", () => go(c, true)]]); return false; } });
  }
  const place = (s, p) => { p.part = under(p.x, p.w); p.top = s.under + s.vault * 0.3; Object.assign(p.node.style, { left: p.x * world.W + "px", width: p.w * world.W + "px", top: p.top + "px", height: s.high - 10 - p.top + "px" }); };
  function strike(c) { if (!c.props) return; const gone = c.props, s = c.s; c.props = null; wake((dt) => { let busy = false; if (c.out > 0.02) return; for (const p of gone) { p.out += (1 - p.out) * (calm() ? 1 : 1 - Math.exp(-dt * 9)); if (p.out > 0.99) p.out = 1; else busy = true; } if (busy) return; for (const p of gone) p.node.remove(); s.props = s.props.filter((p) => !gone.includes(p)); s.columns = s.columns.filter((p) => !gone.includes(p)); return false; }); }
  addEventListener("laidout", () => { for (const s of world.storeys) for (const p of s.props ?? []) place(s, p); });

  // What the page has to say stands right above the block.
  function tell(c, text, buttons = []) {
    const s = c.s; hush(s); const box = s.note = el("div", "say"); c.node.after(box); box.setAttribute("role", "status"); el("p", "", box).textContent = text;
    for (const [name, run] of buttons) { const b = el("button", "", box); b.type = "button"; b.textContent = name; b.onclick = () => { run(); c.head.focus({ preventScroll: true }); }; }
    const wide = Math.min(world.W, Math.max(270, c.w * world.W)); box.style.width = wide + "px"; box.style.left = Math.max(0, Math.min(world.W - wide, (c.x + c.w / 2) * world.W - wide / 2)) + "px"; box.style.bottom = s.high - c.top + 10 + "px";
  }
  const hush = (s) => { s.note?.remove(); s.note = null; };
  function refuse(c, r) {
    world.alarm = true; const { full } = r, where = !full || full.s === c.s ? "the headline above it" : full.s.i > c.s.i ? "the headline further down" : "a headline";
    const why = full.tips ? `Stop. Without it, ${where} tips over.` : full.c ? `Stop. Then ${full.c.name} would have to carry ${tonnes(full.N)}. It can take ${tonnes(full.c.can)}.` : `Stop. Without it, ${where} breaks at “${wordAt(full.s, full.at)}”.`;
    tell(c, why, c.props ? [] : [["Prop it first", () => prop(c)]]);
  }

  for (const c of cols) {
    let from = null, r;
    c.node.addEventListener("pointerdown", (e) => { if (e.button || c.out >= 1 || e.target.closest("a")) return; from = { x: e.clientX, id: e.pointerId, on: false }; if (e.pointerType === "mouse" && !e.target.closest("button")) e.preventDefault(); });
    c.node.addEventListener("pointermove", (e) => {
      if (!from || e.pointerId !== from.id) return; const dx = e.clientX - from.x;
      if (!from.on) { if (Math.abs(dx) < 7) return; from.on = true; c.node.setPointerCapture(from.id); c.node.classList.add("held"); getSelection().removeAllRanges(); r = reach(c); }
      c.side = Math.sign(dx) || 1; const want = Math.abs(dx) / range(c), over = want - r.far; c.out = Math.min(want, r.far, 0.98);
      c.px = c.side * range(c) * (over > 0 && r.bad ? r.far + 0.08 * (1 - Math.exp(-over * 3)) : want); if (over > 0 && r.bad && !c.s.note) refuse(c, r); wake();
    });
    const end = (e) => { if (!from) return; const was = from; from = null; if (!was.on) return; c.node.addEventListener("click", (k) => { k.stopPropagation(); k.preventDefault(); }, { capture: true, once: true }); setTimeout(() => c.node.dispatchEvent(new Event("click")), 0); if (!r.bad && c.out > 0.42 && e.type === "pointerup") go(c, true); else { c.goal = false; wake((c.job ??= settle(c))); } };
    c.node.addEventListener("pointerup", end); c.node.addEventListener("pointercancel", end);
    c.head.addEventListener("click", () => {
      if (c.goal) return go(c, false);
      const r = reach(c); c.side = c.x + c.w / 2 < 0.45 ? -1 : 1; if (!r.bad) return go(c, true);
      let t = 0; c.goal = false; refuse(c, r); wake((dt) => { t += dt; const p = calm() ? 1 : Math.min(1, t / 0.35); c.out = r.far * p; c.px = c.side * range(c) * r.far * p; if (t < 1.1) return; wake((c.job ??= settle(c))); return false; });
    });
  }
  return { back: () => cols.filter((c) => c.goal).forEach((c) => go(c, false)), out: () => cols.filter((c) => c.goal).length };
}
