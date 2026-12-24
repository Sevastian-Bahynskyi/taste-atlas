// "Find a star": a search box over every entry. Type, arrows to choose, Enter flies there, Esc clears. F opens it while
// the universe is on screen.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const findMarkup = `
  <div class="uni-find">
    <label class="sr" for="uni-q">Find a star: search every element, style and effect</label>
    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.8 12.8 17.5 17.5"/></svg>
    <input id="uni-q" class="uni-q" type="text" placeholder="Find a star" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="uni-sug" aria-autocomplete="list">
    <kbd aria-hidden="true">F</kbd>
    <ul id="uni-sug" class="uni-sug" role="listbox" aria-label="Stars"></ul>
  </div>`;

/** Wire the box inside root. stars: entries; pick(star) runs on a choice; live() says whether F may open it. */
export function mountFind(root, stars, { pick, live }) {
  const box = root.querySelector(".uni-find"), q = box.querySelector(".uni-q"), list = box.querySelector(".uni-sug");
  const pool = stars.map((s) => ({ s, name: s.t.toLowerCase(), hay: (s.t + " " + s.fam + " " + s.kind).toLowerCase() }));
  let found = [], sel = 0;
  const search = (v) => pool.map((p) => ({ p, at: p.name.startsWith(v) ? 0 : p.name.includes(" " + v) ? 1 : p.name.includes(v) ? 2 : p.hay.includes(v) ? 3 : 9 }))
    .filter((x) => x.at < 9).sort((a, b) => a.at - b.at || a.p.name.length - b.p.name.length).slice(0, 6).map((x) => x.p.s);
  function render() {
    list.innerHTML = found.map((s, i) => `<li role="option" id="uni-o${i}" aria-selected="${i === sel}" data-i="${i}" class="k-${s.kind}"><span>${esc(s.t)}</span><em>${esc(s.kind === "element" ? "Element" : s.fam)}</em></li>`).join("");
    q.setAttribute("aria-expanded", String(found.length > 0));
    if (found.length) q.setAttribute("aria-activedescendant", "uni-o" + sel); else q.removeAttribute("aria-activedescendant");
  }
  const clear = () => { found = []; sel = 0; render(); };
  const choose = (s) => { q.value = s.t; clear(); q.blur(); pick(s); };
  q.addEventListener("input", () => { const v = q.value.trim().toLowerCase(); found = v ? search(v) : []; sel = 0; render(); });
  q.addEventListener("focus", () => q.select());
  q.addEventListener("blur", () => setTimeout(clear, 120));
  q.addEventListener("keydown", (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && found.length) { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length; render(); }
    else if (e.key === "Enter" && found[sel]) { e.preventDefault(); choose(found[sel]); }
    else if (e.key === "Escape") { e.stopPropagation(); q.value = ""; clear(); q.blur(); }
  });
  list.addEventListener("pointerdown", (e) => { const li = e.target.closest("li"); if (li) { e.preventDefault(); choose(found[+li.dataset.i]); } });
  addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "f" || e.metaKey || e.ctrlKey || e.altKey || !live() || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    e.preventDefault(); q.focus();
  });
  return { box, focus: () => q.focus(), clear: () => { q.value = ""; clear(); } };
}
