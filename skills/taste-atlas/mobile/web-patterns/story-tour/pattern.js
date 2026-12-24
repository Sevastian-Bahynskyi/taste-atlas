// A product tour that behaves like a story: tap right or left, hold to look, pull down to leave, and it moves on by itself.
// The clock is one Web Animation per step, so holding is pause(), and nothing runs when the story is closed.
const steps = [
  { title: "It comes in one bag", text: "Fourteen kilos. A sledge for the ice, or two people and a handle each." },
  { title: "Six poles, four minutes", text: "Ash wood, colour-marked at the joints. You can do it in mittens." },
  { title: "Throw the cloth over", text: "Waxed wool on the outside, linen where your back leans." },
  { title: "Light the stove", text: "Birch burns best. Seventy degrees after twenty minutes, on a day at minus eight." },
  { title: "Then the lake", text: "Cut the hole first. You will not want to do it later." },
];

export function mount(root, { history: useHistory = true, open: startOpen = false, seconds = 6 } = {}) {
  const story = root.querySelector(".story"), page = root.querySelector(".page"), bars = root.querySelector(".bars");
  const title = story.querySelector("h2"), text = story.querySelector("p"), pauseButton = story.querySelector(".pause"), watch = root.querySelector(".watch");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController(), on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: off.signal, ...o });
  let step = 0, clock = null, paused = false, pushed = false, press = null, swap = 0;
  bars.innerHTML = "<i></i>".repeat(steps.length);
  // The thumbnail is the scene itself, finished.
  const thumb = story.querySelector(".scene").cloneNode(true);
  const frame = watch.querySelector("i"); frame.dataset.step = 3; frame.append(thumb);

  function show(n) {
    if (n < 0) n = 0;
    if (n >= steps.length) return close();
    clearTimeout(swap);
    story.classList.add("is-swapping");
    story.dataset.step = step = n;
    swap = setTimeout(() => { title.textContent = steps[n].title; text.textContent = steps[n].text; story.classList.remove("is-swapping"); }, calm.matches ? 0 : 110);
    [...bars.children].forEach((b, i) => b.style.setProperty("--f", i < n ? 1 : 0));
    clock?.cancel();
    // With Reduce Motion nothing moves on by itself: the bar is simply full and people tap when they are ready.
    clock = bars.children[n].animate([{ "--f": 0 }, { "--f": 1 }], { duration: seconds * 1000, fill: "forwards" });
    if (calm.matches) { clock.finish(); clock.onfinish = null; return; }
    // The last step waits: it has the button people came for.
    clock.onfinish = () => { if (step < steps.length - 1) show(step + 1); };
    if (paused) clock.pause();
  }
  function setPaused(value) {
    paused = value;
    if (clock && clock.playState !== "finished") value ? clock.pause() : clock.play();
    pauseButton.setAttribute("aria-label", value ? "Play" : "Pause");
    pauseButton.querySelector(".pp").setAttribute("d", value ? "M5 3l12 7-12 7z" : "M4 3h4v14H4zM12 3h4v14h-4z");
  }
  function open() {
    story.hidden = false; story.classList.add("is-live"); page.inert = true;
    if (useHistory) { history.pushState({ story: 1 }, "", "#tour"); pushed = true; }
    setPaused(false); show(0);
    story.focus({ preventScroll: true });
  }
  function close() {
    if (story.hidden) return;
    clock?.cancel(); clock = null;
    story.hidden = true; story.classList.remove("is-live", "is-held"); story.style.cssText = ""; page.inert = false;
    watch.focus({ preventScroll: true });
    if (pushed) { pushed = false; history.back(); }
  }

  // One finger, four meanings: a quick touch is a tap, a still one is a hold, down is leave, sideways is next or back.
  on(story, "pointerdown", (e) => {
    if (!e.isPrimary || e.target.closest(".chrome, .order")) return;
    story.setPointerCapture(e.pointerId);
    press = { x: e.clientX, y: e.clientY, at: e.timeStamp, side: e.target.closest(".prev") ? -1 : 1, axis: null, held: false };
    clock?.pause();
    press.timer = setTimeout(() => { press.held = true; story.classList.add("is-held"); }, 220);
  });
  on(story, "pointermove", (e) => {
    if (!press) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.axis && Math.hypot(dx, dy) > 8) { press.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x"; clearTimeout(press.timer); }
    if (press.axis === "y" && dy > 0) Object.assign(story.style, { translate: `0 ${dy}px`, scale: 1 - Math.min(dy, 300) / 1500, borderRadius: `${Math.min(36, dy / 3)}px` });
  });
  const release = (e) => {
    if (!press) return;
    const { x, y, at, side, axis, held, timer } = press, dx = e.clientX - x, dy = e.clientY - y, fast = dy / Math.max(1, e.timeStamp - at);
    clearTimeout(timer); press = null; story.classList.remove("is-held");
    if (axis === "y" && e.type === "pointerup" && (dy > 140 || (dy > 30 && fast > 0.5))) {
      if (calm.matches) return close();
      story.animate([{}, { translate: `0 ${innerHeight}px`, scale: 0.8 }], { duration: 220, easing: "cubic-bezier(.4,0,1,1)" }).onfinish = close;
      return;
    }
    if (axis === "y") { story.animate([{ translate: story.style.translate, scale: story.style.scale }, { translate: "0 0", scale: 1 }], { duration: 260, easing: "cubic-bezier(.2,1.2,.4,1)" }); story.style.cssText = ""; }
    if (e.type === "pointercancel" || held || axis === "y") return paused || clock?.playState === "finished" ? undefined : clock?.play();
    if (axis === "x") return Math.abs(dx) > 40 ? show(step + (dx < 0 ? 1 : -1)) : clock?.play();
    show(step + side);
  };
  on(story, "pointerup", release); on(story, "pointercancel", release);
  on(story, "contextmenu", (e) => e.preventDefault()); // a long press is ours here
  on(story, "click", (e) => {
    if (e.target.closest(".close")) close();
    else if (e.target.closest(".pause")) setPaused(!paused);
    else if (e.detail === 0 && e.target.closest(".tap")) show(step + (e.target.closest(".prev") ? -1 : 1)); // keyboard and switch control
  });
  on(document, "keydown", (e) => {
    if (story.hidden) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") show(step + 1); else if (e.key === "ArrowLeft") show(step - 1);
  });
  on(document, "visibilitychange", () => { if (!clock || clock.playState === "finished") return; document.hidden ? clock.pause() : paused || clock.play(); });
  on(window, "popstate", () => { if (pushed) { pushed = false; close(); } });
  on(watch, "click", open);
  if (startOpen) open();
  return { open, close, show, destroy() { off.abort(); clock?.cancel(); clearTimeout(swap); story.hidden = true; page.inert = false; } };
}
