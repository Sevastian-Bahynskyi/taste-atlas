// Shared by the parts that run by themselves.
export const live = document.documentElement.classList.contains("live");

/** Runs [milliseconds, function] pairs. A new run cancels the one before. */
export function timeline() {
  let ids = [];
  return steps => { ids.forEach(clearTimeout); ids = steps.map(([ms, fn]) => setTimeout(fn, ms)); };
}

/** Calls fn once, when enough of the window is filled by the element. */
export function whenSeen(el, fn, share = .4) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && (e.intersectionRatio >= share || e.intersectionRect.height > innerHeight * share)) { io.disconnect(); fn(); }
  }), { threshold: [0, .1, .2, .3, .4, .5, .6, .8, 1] });
  io.observe(el);
}
