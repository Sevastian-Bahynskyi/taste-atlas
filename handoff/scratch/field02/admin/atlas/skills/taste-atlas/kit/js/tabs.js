// <div data-tabs><nav class="tablist"><a href="#mon">Mon</a>…</nav><section id="mon">…</section>…</div>
// Links become tabs. The chosen tab is in the address (no history spam), so it can be shared and survives a reload.
import { listen, motion, rtl } from "./env.js";
let count = 0;

export default function mount(el) {
  const { on, off } = listen();
  const list = el.querySelector(".tablist"), tabs = [...list.querySelectorAll("a")];
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
  list.setAttribute("role", "tablist");
  list.style.setProperty("--tab-mark", `tab-mark-${++count}`);
  tabs.forEach((tab, i) => {
    tab.setAttribute("role", "tab");
    tab.id ||= `${panels[i].id}-tab`;
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
  });
  const pick = (index, focus) => {
    tabs.forEach((tab, i) => { tab.setAttribute("aria-selected", i === index); tab.tabIndex = i === index ? 0 : -1; panels[i].hidden = i !== index; });
    if (focus) tabs[index].focus();
    list.scrollTo({ left: tabs[index].offsetLeft - list.clientWidth / 3, behavior: motion.reduced ? "auto" : "smooth" });
  };
  const change = (index, focus) => {
    if (tabs[index].ariaSelected === "true") return;
    history.replaceState(history.state, "", tabs[index].hash);
    pick(index, focus);
  };
  on(list, "click", (e) => { const tab = e.target.closest("a"); if (tab) { e.preventDefault(); change(tabs.indexOf(tab)); } });
  on(list, "keydown", (e) => {
    const at = tabs.indexOf(document.activeElement), forward = rtl(el) ? -1 : 1;
    const to = { ArrowRight: at + forward, ArrowLeft: at - forward, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    change((to + tabs.length) % tabs.length, true);
  });
  on(window, "hashchange", () => { const i = panels.findIndex((p) => `#${p.id}` === location.hash); if (i >= 0) pick(i); });
  pick(Math.max(0, panels.findIndex((p) => `#${p.id}` === location.hash)));
  return { destroy() { off(); panels.forEach((p) => { p.hidden = false; }); } };
}
