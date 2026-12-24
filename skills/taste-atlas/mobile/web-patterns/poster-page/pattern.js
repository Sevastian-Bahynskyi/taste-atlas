// A poster that becomes its own page. The poster is one element in two layouts and the View Transition API draws the change, so
// there is no clone to line up. Links are real (#id), Back goes back to the same place on the wall, and without the API it just cuts.
export function mount(root, { history: useHistory = true } = {}) {
  const html = document.documentElement, articles = [...root.querySelectorAll("article")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), off = new AbortController(), on = (el, type, fn) => el.addEventListener(type, fn, { signal: off.signal });
  let here = null, wallY = 0;
  html.classList.add("js");

  function apply(article) {
    if (article && !here) wallY = scrollY;
    articles.forEach((a) => a.classList.toggle("is-here", a === article));
    html.classList.toggle("is-open", !!article);
    here = article;
    scrollTo({ top: article ? 0 : wallY, behavior: "instant" });
  }
  async function show(article, { cut = false } = {}) {
    if (article === here) return;
    const poster = (article ?? here).querySelector(".poster");
    // iOS already slid the old page away when Back came from an edge swipe; a second animation on top looks broken.
    if (cut || calm.matches || !document.startViewTransition) return apply(article);
    poster.style.viewTransitionName = "poster"; // only the one that moves: names must be unique
    let move;
    try { move = document.startViewTransition({ update: () => apply(article), types: [article ? "open" : "close"] }); }
    catch { move = document.startViewTransition(() => apply(article)); } // browsers from before transition types
    await move.finished.catch(() => {});
    poster.style.viewTransitionName = "";
  }
  const find = (hash) => articles.find((a) => `#${a.id}` === hash) ?? null;
  const focus = () => here ? here.querySelector("h2").focus({ preventScroll: true }) : null;

  on(root, "click", async (e) => {
    const link = e.target.closest(".poster");
    if (link) {
      e.preventDefault();
      if (here) return;
      if (useHistory) history.pushState({ poster: 1 }, "", link.hash);
      const opening = show(find(link.hash)); await opening; focus();
    } else if (e.target.closest(".back")) {
      const from = here;
      if (useHistory && history.state?.poster) history.back(); else { if (useHistory) history.replaceState(null, "", location.pathname + location.search); await show(null); }
      from?.querySelector(".poster").focus({ preventScroll: true });
    } else if (e.target.closest(".ticket")) {
      const b = e.target; b.textContent = "Saved. See you there"; setTimeout(() => { b.textContent = "Save me a place"; }, 1800);
    }
  });
  on(document, "keydown", (e) => { if (e.key === "Escape" && here) root.querySelector(".back").click(); });
  on(window, "popstate", (e) => show(find(location.hash), { cut: !!e.hasUAVisualTransition }));
  if (useHistory) { history.scrollRestoration = "manual"; if (find(location.hash)) apply(find(location.hash)); }
  return { show: (id) => show(find(`#${id}`)), destroy() { off.abort(); html.classList.remove("js", "is-open"); articles.forEach((a) => a.classList.remove("is-here")); } };
}
