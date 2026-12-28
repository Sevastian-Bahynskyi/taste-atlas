// A bottom bar whose search button opens into the field, results that grow up from it, and an answer you can walk to.
// The field is focused inside the tap itself: iOS shows the keyboard only then, never after a timeout.
const items = [ // name, detail, drawing, aisle, shelf
  ["Coach bolt M8 × 60", "Zinc, square neck, 3.50 kr", "bolt", 14, "C"], ["Coach bolt M8 × 90", "Zinc, square neck, 4.20 kr", "bolt", 14, "C"], ["Hex bolt M8 × 40", "Stainless A4, 5.80 kr", "hex", 13, "B"], ["Hex bolt M10 × 80", "Zinc, 6.40 kr", "hex", 13, "A"],
  ["Lock nut M8", "Nylon insert, bag of 10, 19 kr", "nut", 13, "C"], ["Wing nut M6", "Brass, 7 kr", "nut", 13, "C"], ["Washer M8", "Large, bag of 20, 15 kr", "washer", 12, "A"], ["Spring washer M8", "Bag of 20, 12 kr", "washer", 12, "A"],
  ["Butt hinge 75 mm", "Brass, pair, 89 kr", "hinge", 5, "A"], ["Gate hinge 300 mm", "Galvanised, 145 kr", "hinge", 6, "B"], ["Piano hinge 1 m", "Steel, 120 kr", "hinge", 5, "C"], ["Cup hook 25 mm", "Brass, bag of 5, 24 kr", "hook", 7, "B"],
  ["Coat hook, double", "Cast iron, 65 kr", "hook", 8, "A"], ["Angle bracket 50 mm", "Galvanised, 9 kr", "bracket", 9, "B"], ["Shelf bracket 200 mm", "White steel, 48 kr", "bracket", 9, "A"], ["Wood screw 4 × 40", "Torx, box of 200, 79 kr", "screw", 10, "B"],
  ["Deck screw 5 × 70", "Stainless, box of 100, 169 kr", "screw", 11, "C"], ["Drywall screw 3.5 × 35", "Box of 500, 95 kr", "screw", 10, "A"], ["Picture nail 30 mm", "Brass head, 22 kr", "nail", 2, "B"], ["Clout nail 25 mm", "Galvanised, 1 kg, 58 kr", "nail", 3, "C"],
].map(([name, detail, art, aisle, shelf], id) => ({ id, name, detail, art, aisle, shelf }));
const quick = ["M8", "hinge", "screw", "hook"];

const metal = 'fill="#a9b4b7" stroke="#14191b" stroke-width="2.4" stroke-linejoin="round"';
const thread = (x, y, n) => Array.from({ length: n }, (_, i) => `M${x} ${y + i * 5}l14 3`).join("");
const art = {
  bolt: `<path ${metal} d="M20 22Q20 8 36 8T52 22Z"/><path ${metal} d="M29 22h14v40H29z"/><path d="${thread(29, 38, 5)}" stroke="#14191b" stroke-width="2"/>`,
  hex: `<path ${metal} d="M20 10h32v14H20zM30 10v14M42 10v14"/><path ${metal} d="M29 24h14v38H29z"/><path d="${thread(29, 36, 5)}" stroke="#14191b" stroke-width="2"/>`,
  nut: `<path ${metal} d="M22 12h28l14 24-14 24H22L8 36z"/><circle cx="36" cy="36" r="11" fill="#fff" stroke="#14191b" stroke-width="2.4"/>`,
  washer: `<circle cx="36" cy="36" r="26" ${metal}/><circle cx="36" cy="36" r="11" fill="#fff" stroke="#14191b" stroke-width="2.4"/>`,
  hinge: `<path ${metal} d="M8 14h24v44H8zM40 14h24v44H40z"/><path fill="#14191b" d="M32 10h8v52h-8z"/><g fill="#fff"><circle cx="19" cy="25" r="3.4"/><circle cx="19" cy="47" r="3.4"/><circle cx="53" cy="25" r="3.4"/><circle cx="53" cy="47" r="3.4"/></g>`,
  hook: `<path d="M36 8v22c22 0 22 32 0 32-12 0-17-8-16-17" fill="none" stroke="#14191b" stroke-width="13" stroke-linecap="round"/><path d="M36 8v22c22 0 22 32 0 32-12 0-17-8-16-17" fill="none" stroke="#a9b4b7" stroke-width="8" stroke-linecap="round"/>`,
  bracket: `<path ${metal} d="M10 8h13v41h41v13H10z"/><g fill="#fff" stroke="#14191b" stroke-width="2"><circle cx="16.500" cy="20" r="3"/><circle cx="16.500" cy="36" r="3"/><circle cx="36" cy="55.500" r="3"/><circle cx="52" cy="55.500" r="3"/></g>`,
  screw: `<path ${metal} d="M20 8h32L42 22H30z"/><path ${metal} d="M30 22h12v26l-6 15-6-15z"/><path d="M28 30l16 4M28 38l16 4M29 46l13 4" stroke="#14191b" stroke-width="2.4"/>`,
  nail: `<path ${metal} d="M22 8h28v7H22z"/><path ${metal} d="M32 15h8v40l-4 9-4-9z"/>`,
};
const draw = (name) => `<svg class="art" viewBox="-6 -4 84 80" aria-hidden="true">${art[name]}</svg>`;
const safe = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// Floor plan: two banks of eight aisles, the entrance at the bottom right.
const aisleX = (n) => 22 + ((n - 1) % 8) * 44, bankY = (n) => (n > 8 ? 30 : 280), shelfY = { A: 34, B: 95, C: 156 };
const plan = () => `<path d="M340 480H384V10H6V480H296" fill="none" stroke="#14191b" stroke-width="5"/><text x="318" y="520" text-anchor="middle">Way in</text>
  <path d="M20 494H200V530H20Z" fill="#c3cbcc"/><text x="110" y="518" text-anchor="middle">Counter, keys, glass</text>` +
  Array.from({ length: 16 }, (_, i) => i + 1).map((n) => `<rect class="shelf" data-n="${n}" x="${aisleX(n)}" y="${bankY(n)}" width="24" height="190" rx="3"/><text class="num" data-n="${n}" x="${aisleX(n) + 12}" y="${bankY(n) + 22}" text-anchor="middle">${n}</text>`).join("") + `<path class="route"/><circle class="you" cx="318" cy="484" r="7"/>`;
const walk = (stops) => {
  let d = "M318 484", y = 484;
  for (const { aisle, shelf } of stops) {
    const lane = aisle > 8 ? 250 : 484 - 10, x = aisleX(aisle) + 34, to = bankY(aisle) + shelfY[shelf];
    if (lane === 250 && y > 250) { d += "V474H374V250"; } else d += `V${lane}`; // the only way between the banks is along the wall
    d += `H${x}V${to}H${x - 7}H${x}`; y = to;
  }
  return d;
};

export function mount(app, { history: useHistory = true, query } = {}) {
  const $ = (s) => app.querySelector(s);
  const input = $("input"), toggle = $(".toggle"), found = $(".found"), list = $(".results ul"), quickBox = $(".quick"), svg = $(".floor svg"), root = app;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), off = new AbortController(), on = (el, type, fn, o) => el.addEventListener(type, fn, { signal: off.signal, ...o });
  let searching = false, pushed = false, current = null;
  const saved = [];
  svg.innerHTML = plan();
  quickBox.innerHTML = `<p>People ask for</p>` + quick.map((q) => `<button type="button" data-q="${q}">${q}</button>`).join("");

  // The plan steps up out of the way, so the whole walk stays visible above the panel.
  const panel = (up) => { found.classList.toggle("is-up", up); app.classList.toggle("has-found", up); };

  function route(stops) {
    const hit = new Set(stops.map((s) => String(s.aisle)));
    svg.querySelectorAll("[data-n]").forEach((el) => el.classList.toggle("on", hit.has(el.dataset.n)));
    const path = svg.querySelector(".route");
    path.setAttribute("d", stops.length ? walk(stops) : "M318 484");
    const length = path.getTotalLength();
    path.getAnimations().forEach((a) => a.cancel());
    if (stops.length && !calm.matches) path.animate([{ strokeDasharray: `${length} ${length}`, strokeDashoffset: length }, { strokeDasharray: `${length} ${length}`, strokeDashoffset: 0 }], { duration: 500 + length, easing: "cubic-bezier(.4,0,.2,1)" });
  }
  const tab = (name) => app.querySelectorAll("[role=tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === name));
  const count = () => { $("[data-tab=list]").textContent = saved.length ? `List, ${saved.length}` : "List"; };

  function showItem(item) {
    current = item; tab("floor");
    const has = saved.includes(item);
    found.innerHTML = `<div class="item">${draw(item.art)}<h2>${item.name}</h2><p>${item.detail}</p></div><div class="place"><b aria-label="Aisle ${item.aisle}, shelf ${item.shelf}">${item.aisle} ${item.shelf}</b><button class="act" data-save>${has ? "On your list" : "Add to list"}</button></div>`;
    panel(true); route([item]);
  }
  function showList() {
    current = null; tab("list");
    const stops = [...saved].sort((a, b) => (a.aisle > 8) - (b.aisle > 8) || b.aisle - a.aisle);
    found.innerHTML = stops.length ? `<ul class="rows">${stops.map((i) => `<li>${i.name}<b>${i.aisle} ${i.shelf}</b></li>`).join("")}</ul>` : `<div class="item" style="display:block"><h2>Nothing to fetch yet</h2><p>Search for a part and add it. The plan will show one walk past all of them.</p></div>`;
    panel(true); route(stops);
  }
  const showFloor = () => { tab("floor"); current = null; panel(false); route([]); };

  function render() {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const hits = words.length ? items.filter((i) => words.every((w) => i.name.toLowerCase().includes(w))).slice(0, 7) : [];
    quickBox.hidden = !!words.length; quickBox.style.display = words.length ? "none" : "";
    const mark = (name) => words.reduce((html, w) => html.replace(new RegExp(`(${w.replace(/[^\w.×-]/g, "")})(?![^<]*>)`, "i"), "<mark>$1</mark>"), name);
    list.innerHTML = hits.map((i) => `<li><button type="button" data-item="${i.id}">${draw(i.art)}<span><strong>${mark(i.name)}</strong><small>${i.detail}</small></span><b aria-label="Aisle ${i.aisle}, shelf ${i.shelf}">${i.aisle} ${i.shelf}</b></button></li>`).join("")
      || (words.length ? `<li class="none"><strong>No “${safe(input.value.trim())}” on the shelves</strong>Bring the old one to the counter. We have drawers that are not in here.</li>` : "");
  }
  function openSearch() {
    if (searching) return;
    searching = true; app.classList.add("is-searching"); panel(false);
    toggle.setAttribute("aria-label", "Close search"); toggle.setAttribute("aria-expanded", true); input.tabIndex = 0;
    input.focus({ preventScroll: true }); render();
    if (useHistory) { history.pushState({ search: 1 }, ""); pushed = true; }
  }
  function closeSearch(restore = true) {
    if (!searching) return;
    searching = false; app.classList.remove("is-searching"); input.blur(); input.value = ""; input.tabIndex = -1; list.innerHTML = "";
    toggle.setAttribute("aria-label", "Search"); toggle.setAttribute("aria-expanded", false);
    if (restore && current) panel(true);
    if (pushed) { pushed = false; history.back(); }
  }
  // Lift the bar by exactly what the keyboard covers. Where the page resizes instead, the difference is 0 and this does nothing.
  const vv = window.visualViewport;
  const lift = () => app.style.setProperty("--kb", `${searching && vv && vv.scale === 1 ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0}px`);
  if (vv) { on(vv, "resize", lift); on(vv, "scroll", lift); }

  on(toggle, "click", () => (searching ? closeSearch() : openSearch()));
  on(input, "input", render);
  on(input, "blur", () => setTimeout(lift, 50));
  on($("form"), "submit", (e) => { e.preventDefault(); const first = list.querySelector("[data-item]"); if (first) first.click(); });
  on(app, "click", (e) => {
    const hit = e.target.closest("[data-item]"), q = e.target.closest("[data-q]"), t = e.target.closest("[data-tab]");
    if (hit) { const item = items[hit.dataset.item]; closeSearch(false); showItem(item); toggle.focus({ preventScroll: true }); }
    else if (q) { input.value = q.dataset.q; render(); input.focus({ preventScroll: true }); }
    else if (t) t.dataset.tab === "list" ? showList() : showFloor();
    else if (e.target.closest("[data-save]")) { const at = saved.indexOf(current); at < 0 ? saved.push(current) : saved.splice(at, 1); count(); e.target.textContent = at < 0 ? "On your list" : "Add to list"; navigator.vibrate?.(10); }
    else if (searching && e.target.closest(".results") === e.target) closeSearch();
  });
  on(document, "keydown", (e) => { if (e.key === "Escape") closeSearch(); });
  on(window, "popstate", () => { if (pushed) { pushed = false; closeSearch(); } });
  if (query) showItem(items.find((i) => i.name.toLowerCase().includes(query)) ?? items[0]);
  return { open: openSearch, close: closeSearch, destroy() { off.abort(); root.classList.remove("is-searching"); svg.innerHTML = ""; } };
}
