// The small tab that takes you back to the atlas when you came from it. A build opened on its own never shows it.
// The atlas leaves its address and your place in "atlas:from" (site/src/sections/builds.js); a copied build can drop this line.
(() => {
  let from = null;
  try { from = JSON.parse(sessionStorage.getItem("atlas:from")); } catch { /* private window */ }
  if (!from || window.top !== window) return; // inside the atlas's own frame the atlas has its button
  const a = document.createElement("a");
  a.href = from.url; a.textContent = "Atlas ↑"; a.setAttribute("aria-label", "Back to Taste Atlas");
  // upright on the left edge, where a page has its margin: it covers no menu and no words
  a.style.cssText = "position:fixed;z-index:2147483000;left:0;top:50%;transform:translateY(-50%) rotate(180deg);writing-mode:vertical-rl;padding:16px 4px;border-radius:8px 0 0 8px;background:#0b0b0cee;color:#f1eee6;font:500 12px/1.15 ui-monospace,Menlo,monospace;text-decoration:none;white-space:nowrap";
  a.addEventListener("click", () => sessionStorage.setItem("atlas:return", JSON.stringify(from.place ?? null)));
  document.body.append(a);
})();
