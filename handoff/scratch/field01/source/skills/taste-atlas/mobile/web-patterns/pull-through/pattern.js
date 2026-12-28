// Keep scrolling past the end and the next article arrives. Nothing is intercepted: a runway of ordinary scroll holds the next
// cover (sticky), and its progress opens it. When the cover fills the screen it is pixel for pixel the top of the next article,
// so we show that article, jump to its top, and nobody sees a cut. Without JavaScript the articles simply follow each other.
export function mount(root, { history: useHistory = true } = {}) {
  const html = document.documentElement, articles = [...root.querySelectorAll("article")];
  const off = new AbortController(), on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: off.signal, ...o });
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let here = -1, next = null, settle = 0;
  html.classList.add("js");

  articles.forEach((article, i) => {
    const after = articles[i + 1];
    if (!after) { article.insertAdjacentHTML("beforeend", `<footer class="end"><a href="#${articles[0].id}">Back to the first</a></footer>`); return; }
    const link = document.createElement("a");
    link.className = "next"; link.href = `#${after.id}`;
    link.style.cssText = after.style.cssText;
    const cover = after.querySelector(".cover").cloneNode(true), h1 = cover.querySelector("h1"), h2 = document.createElement("h2");
    h2.textContent = h1.textContent; h1.replaceWith(h2); link.append(cover);
    link.setAttribute("aria-label", `Next: ${h2.textContent}`);
    article.append(link);
  });

  function show(i, { push = true, atEnd = false } = {}) {
    if (i === here || !articles[i]) return;
    here = i; next = articles[i].querySelector(".next");
    articles.forEach((a, n) => a.classList.toggle("is-here", n === i));
    html.style.setProperty("--bg", articles[i].style.getPropertyValue("--bg")); // Safari tints its bars from the page background
    document.title = `${articles[i].querySelector("h1").textContent} · Tern`;
    next?.style.setProperty("--p", 0);
    if (useHistory && push) history.pushState({ i }, "", `#${articles[i].id}`);
    // Back lands at the end of the text you came from, just before the runway.
    scrollTo({ top: atEnd && next ? next.offsetTop - innerHeight : 0, behavior: "instant" });
  }
  const progress = () => {
    if (!next) return 0;
    const box = next.getBoundingClientRect(); // from "its top is a quarter up the screen" to "stuck to the top for half a screen"
    const start = innerHeight * 0.74, end = innerHeight - box.height;
    return Math.min(1, Math.max(0, (start - box.top) / (start - end)));
  };
  // Swap only when the scroll has come to rest: changing the page under a moving finger or a throw breaks on iOS.
  const rest = () => { clearTimeout(settle); if (!calm.matches && progress() > 0.985) show(here + 1); };
  on(window, "scroll", () => {
    if (!next || calm.matches) return;
    next.style.setProperty("--p", progress().toFixed(4));
    clearTimeout(settle); settle = setTimeout(rest, 160);
  }, { passive: true });
  on(window, "scrollend", rest);
  on(root, "click", (e) => {
    const link = e.target.closest("a[href^='#']");
    if (!link) return;
    e.preventDefault();
    const i = articles.findIndex((a) => `#${a.id}` === link.hash);
    if (link === next && !calm.matches) return scrollTo({ top: html.scrollHeight, behavior: "smooth" }); // finish the pull for them
    show(i);
    articles[i].querySelector("h1").tabIndex = -1; articles[i].querySelector("h1").focus({ preventScroll: true });
  });
  on(window, "popstate", (e) => { const i = e.state?.i ?? 0; show(i, { push: false, atEnd: i < here }); });

  // Otherwise the browser puts Back at the bottom of the runway, and we would swap forward again.
  const restoration = history.scrollRestoration;
  if (useHistory) history.scrollRestoration = "manual";
  const start = Math.max(0, articles.findIndex((a) => `#${a.id}` === location.hash));
  show(start, { push: false });
  if (useHistory) history.replaceState({ i: start }, "");
  return { show, destroy() { off.abort(); clearTimeout(settle); history.scrollRestoration = restoration; html.classList.remove("js"); root.querySelectorAll(".next,.end").forEach((el) => el.remove()); } };
}
