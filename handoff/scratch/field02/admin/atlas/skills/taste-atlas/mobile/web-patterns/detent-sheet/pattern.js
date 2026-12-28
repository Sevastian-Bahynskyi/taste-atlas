// A bottom sheet with detents that the browser drags, not us: the sheet is the content of a snapping scroller.
// This file only opens and closes it, reports how far up it is (--p, 0 to 1), and keeps focus, Escape and Back working.
const places = {
  nordre: { name: "Nordre Bassin", temp: "17.2°", now: "Flat calm. You can see the bottom at four metres.", go: "Walk there, 11 min" },
  mole: { name: "Fort Mole", temp: "16.1°", now: "A little swell on the outside. Keep to the harbour side.", go: "Cycle there, 9 min" },
  trappen: { name: "Trappen", temp: "18.0°", now: "Warm and shallow, with some weed by the steps.", go: "Walk there, 4 min" },
};

export function mount(stage, { history: useHistory = true, open: first } = {}) {
  const $ = (s) => stage.querySelector(s);
  const scroller = $(".scroller"), sheet = $(".sheet"), title = $("#spot"), grab = $(".grab");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const off = new AbortController(), on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: off.signal, ...o });
  let isOpen = false, opener = null, pushed = false, settle = 0;

  const half = () => $(".stop.half").offsetTop;
  const full = () => sheet.offsetTop - parseFloat(getComputedStyle(sheet).scrollMarginTop);
  const go = (top, jump) => scroller.scrollTo({ top, behavior: jump || calm.matches ? "instant" : "smooth" });

  function open(id, from) {
    const place = places[id];
    if (!place) return;
    for (const [k, v] of Object.entries(place)) { const el = stage.querySelector(`[data-k=${k}]`); if (el) el.textContent = v; }
    title.textContent = place.name;
    stage.querySelectorAll(".pin").forEach((p) => p.setAttribute("aria-pressed", p.dataset.id === id));
    if (!isOpen) {
      isOpen = true; opener = from;
      stage.classList.add("is-open");
      scroller.scrollTop = 1; // off the shut stop, so the browser does not settle there first
      if (useHistory) { history.pushState({ sheet: id }, "", `#${id}`); pushed = true; }
    }
    go(half());
    title.focus({ preventScroll: true });
  }
  function closed() {
    if (!isOpen) return;
    isOpen = false;
    stage.classList.remove("is-open");
    stage.style.setProperty("--p", 0);
    stage.querySelectorAll(".pin").forEach((p) => p.setAttribute("aria-pressed", false));
    opener?.focus({ preventScroll: true });
    if (pushed) { pushed = false; history.back(); }
  }
  const shut = () => { if (!isOpen) return; if (calm.matches) closed(); else go(0); };

  // Runs only while something scrolls. scrollend is in Safari from 26.2; the timer covers older ones.
  on(scroller, "scroll", () => {
    const y = scroller.scrollTop;
    stage.style.setProperty("--p", Math.min(1, y / full()).toFixed(4));
    const up = y > (half() + full()) / 2;
    grab.setAttribute("aria-expanded", up);
    grab.setAttribute("aria-label", up ? "Show less" : "Show everything");
    clearTimeout(settle);
    settle = setTimeout(rest, 140);
  }, { passive: true });
  on(scroller, "scrollend", rest);
  function rest() { if (isOpen && scroller.scrollTop < 4) closed(); }

  on(stage, "click", (e) => {
    const pick = e.target.closest("[data-id]");
    if (pick) return open(pick.dataset.id, pick.closest(".pin") ?? opener);
    if (e.target.closest(".close")) return shut();
    if (e.target.closest(".grab")) return go(scroller.scrollTop > (half() + full()) / 2 ? half() : full());
    if (e.target.closest(".go")) return e.preventDefault();
    if (e.target.closest(".map")) shut();
  });
  on(document, "keydown", (e) => { if (e.key === "Escape") shut(); });
  on(window, "popstate", () => { if (pushed) { pushed = false; shut(); } });

  if (first) open(first, stage.querySelector(`.pin[data-id=${first}]`));
  return { open, close: shut, destroy() { off.abort(); clearTimeout(settle); stage.classList.remove("is-open"); } };
}
