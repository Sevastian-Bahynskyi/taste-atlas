// Installed before the page scripts. Sample moving elements, not the whole tree, during playback.
export function observeMotion() {
  const effects = [], shifts = [], intervals = [], hints = new Map(), changed = new Set();
  const tracked = new WeakSet(), active = new Map(), paths = new WeakMap();
  const label = el => el.localName + (el.id ? "#" + el.id : el.classList.length ? "." + el.classList[0] : "");
  const visible = r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  const report = (kind, el, value) => hints.set(kind, kind + " " + label(el) + " " + value);
  const number = n => Math.round(n * 100) / 100;
  const props = /^(transform|translate|scale|rotate|offsetDistance|top|left|right|bottom|width|height)$/;
  const add = (el, property, ms, curve, delay, source, loops = false) => {
    if (ms > 0 && Number.isFinite(ms)) effects.push({ element: label(el), property, ms: number(ms), curve, delay: number(delay), source, loops });
  };
  if (PerformanceObserver.supportedEntryTypes.includes("layout-shift")) {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) if (!e.hadRecentInput && e.value > 0) {
        const node = e.sources?.[0]?.node;
        shifts.push({ at: Math.round(e.startTime), score: e.value, element: node instanceof Element ? label(node) : "" });
      }
    }).observe({ type: "layout-shift", buffered: true });
  }
  const edits = new MutationObserver(list => {
    for (const { target } of list) {
      if (target instanceof HTMLElement && (target.style.transform || target.style.translate || paths.has(target))) changed.add(target);
    }
  });
  edits.observe(document, { subtree: true, attributes: true, attributeFilter: ["style"] });

  function watch(a) {
    const effect = a.effect, el = effect?.target;
    if (!(el instanceof Element) || tracked.has(a) || a.playState !== "running") return;
    tracked.add(a);
    const frames = effect.getKeyframes(), { duration, delay, easing, iterations } = effect.getComputedTiming();
    const keys = [...new Set(frames.flatMap(Object.keys))].filter(k => !["offset", "computedOffset", "easing", "composite"].includes(k));
    const curves = new Set(frames.slice(0, -1).map(f => f.easing));
    if (easing !== "linear") { curves.delete("linear"); curves.add(easing); }
    for (const curve of curves) for (const key of keys) {
      add(el, key, duration, curve, delay, a.transitionProperty ? "transition" : a.animationName ? "animation" : "web", iterations === Infinity);
      if (props.test(key) && duration > 0 && Number.isFinite(duration))
        effects.at(-1).path = frames.map(f => f[key]).filter(Boolean).join(" to ");
    }
    if (effect.pseudoElement || !(duration > 0)) return;
    const reveal = +frames[0]?.opacity <= .05 && +frames.at(-1)?.opacity >= .95;
    if (reveal || keys.some(k => props.test(k))) {
      active.set(a, { el, reveal, steps: [...curves].some(c => c.startsWith("step")), loops: iterations !== 1 });
    }
  }

  function sample(el, time, style, finished) {
    const m = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
    if (!m.is2D || m.a !== 1 || m.d !== 1 || m.b || m.c || style.translate.includes("%")) return;
    const [tx, ty] = style.translate.split(" ").map(parseFloat);
    const x = m.e + (tx || 0), y = m.f + (ty || 0);
    const p = paths.get(el) || { points: [], start: Math.hypot(x, y) };
    const last = p.points.at(-1);
    if (last && time - last.time > 160) { p.points.length = 0; p.start = Math.hypot(x, y); }
    if (!last || last.time !== time) {
      p.points.push({ x, y, time, scroll: scrollY });
      if (p.points.length > 4) p.points.shift();
      if (p.points.length === 4) {
        const [a, b, c, d] = p.points;
        const dist = (i, j) => Math.hypot(i.x - j.x, i.y - j.y);
        const delta = dist(b, c);
        if (delta > 16 && c.time - b.time < 35 && delta > 5 * Math.max(1, dist(a, b), dist(c, d)) &&
            dist(a, b) > .05 && dist(c, d) > .05 && Math.abs(a.scroll - d.scroll) < 1)
          report("frame jump", el, Math.round(delta) + "px");
      }
    }
    paths.set(el, p);
    const off = Math.hypot(x, y);
    if (finished && p.start > 16 && off >= .99 && off <= 6.01 && p.points.length >= 3 &&
        (Math.abs(x) < .01 || Math.abs(y) < .01) && +style.opacity > .9)
      report("ends off origin", el, number(off) + "px");
  }
  function overlaps(a, b) {
    if (a.parentElement !== b.parentElement || !a.textContent.trim() || !b.textContent.trim()) return false;
    const text = el => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter(visible); };
    const right = text(b);
    return text(a).some(x => right.some(y => Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > .6 * Math.min(x.height, y.height)
      && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 10));
  }
  for (const name of ["transitionrun", "animationstart"]) document.addEventListener(name, e => {
    for (const a of e.target.getAnimations()) watch(a);
  }, true);
  let previous, id;
  function tick(time) {
    if (previous && time > previous && !document.hidden) intervals.push(time - previous);
    previous = time;
    for (const a of document.getAnimations()) watch(a);
    const reveals = [];
    let remaining = 48;
    for (const [a, item] of active) {
      const { el, reveal, steps, loops } = item;
      const done = a.playState === "finished";
      if (done || a.playState !== "running") active.delete(a);
      changed.delete(el);
      if (!el.isConnected || a.playState === "idle" || remaining <= 0 || !visible(el.getBoundingClientRect())) {
        delete item.waiting;
        continue;
      }
      remaining--;
      const style = getComputedStyle(el);
      if (!loops && !steps) sample(el, time, style, done);
      if (!reveal || style.visibility !== "visible") continue;
      if (+style.opacity < .05) {
        item.waiting ??= time;
        if (time - item.waiting > 700) report("late reveal", el, Math.round(time - item.waiting) + "ms hidden in view");
      }
      if (+style.opacity >= .6 && el.checkVisibility({ checkOpacity: true })) {
        for (const old of reveals) if (old !== el && overlaps(old, el)) report("reveals overlap", el, "with " + label(old));
        reveals.push(el);
      }
    }
    for (const el of changed) {
      if (remaining-- <= 0) break;
      if (el.isConnected && visible(el.getBoundingClientRect())) sample(el, time, getComputedStyle(el), false);
    }
    changed.clear();
    id = requestAnimationFrame(tick);
  }
  id = requestAnimationFrame(tick);
  window.__atlasMotion = () => {
    cancelAnimationFrame(id);
    edits.disconnect();
    // List styles applied to real elements separately from effects that actually played.
    const split = s => s.split(/,(?![^(]*\))/).map(x => x.trim());
    for (const el of document.querySelectorAll("body, body *")) {
      const s = getComputedStyle(el);
      if (s.transitionDuration === "0s" || s.display === "none" || !el.getClientRects().length) continue;
      const times = split(s.transitionDuration), delays = split(s.transitionDelay), curves = split(s.transitionTimingFunction);
      split(s.transitionProperty).forEach((key, i) => {
        if (key !== "none") add(el, key, 1000 * parseFloat(times[i % times.length]), curves[i % curves.length], 1000 * parseFloat(delays[i % delays.length]), "style");
      });
    }
    return { effects, shifts, intervals, hints: [...hints.values()] };
  };
}

export function reviewMotion(normal, reduced, hardware) {
  const { effects, shifts, intervals, hints } = normal;
  const notes = [...hints], timings = new Map();
  for (const e of effects) {
    const key = JSON.stringify(e);
    if (!timings.has(key)) timings.set(key, { ...e, count: 0 });
    timings.get(key).count++;
  }
  // Count independent controls once. A hundred cards from the same template are one choice.
  for (const field of ["ms", "curve"]) {
    const byValue = new Map();
    for (const e of effects) {
      if (e.loops || e.ms < 1) continue;
      if (!byValue.has(e[field])) byValue.set(e[field], new Set());
      byValue.get(e[field]).add(e.element);
    }
    const counts = [...byValue].sort((a, b) => b[1].size - a[1].size);
    const common = counts.filter(([, set]) => set.size >= 3);
    const rare = counts.filter(([, set]) => set.size === 1);
    if (common.length && rare.length && common.reduce((sum, [, set]) => sum + set.size, 0) >= 4 * rare.length) {
      notes.push("unusual " + (field === "ms" ? "duration " : "curve ") + rare.slice(0, 3).map(([v, set]) => v + (field === "ms" ? "ms" : "") + " on " + [...set][0]).join(", "));
    }
  }
  const shift = shifts.toSorted((a, b) => b.score - a.score)[0];
  if (shift?.score >= .005) notes.push("layout shift " + shift.score.toFixed(3) + " at " + shift.at + "ms " + shift.element);
  const same = new Set(reduced.effects.filter(e => e.source !== "style" && (e.loops || e.ms >= 200) &&
    /^(transform|translate|scale|rotate|offsetDistance|top|left|right|bottom)$/.test(e.property)).map(e => JSON.stringify(e)));
  const ignored = [...new Set(effects.filter(e => same.has(JSON.stringify(e))).map(e => e.element))];
  if (ignored.length) notes.push("unchanged with reduced motion: " + ignored.slice(0, 4).join(", "));
  const cadence = intervals.toSorted((a, b) => a - b)[Math.floor(intervals.length / 2)];
  const gaps = hardware && intervals.length >= 20 && cadence > 0 ? intervals.filter(n => n > cadence * 1.8) : [];
  const missed = gaps.reduce((total, ms) => total + Math.round(ms / cadence) - 1, 0);
  if (missed >= 3 && (missed > intervals.length * .05 || Math.max(...gaps) > 100))
    notes.push("frame gaps: about " + missed + " missed frames, longest " + Math.round(Math.max(...gaps)) + "ms");
  return { timings: [...timings.values()], shifts, frames: intervals.length, cadence, missed: hardware ? missed : null, gaps, notes };
}
