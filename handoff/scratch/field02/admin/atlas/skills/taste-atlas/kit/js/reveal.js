// data-reveal="up | fade | clip | scale" on one thing, data-reveal-group on a parent whose children come one after another.
// Only things still below the screen are ever hidden, so nothing flashes and nothing replays. First screen: use .enter in CSS.
import { listen, motion } from "./env.js";

const io = new IntersectionObserver((entries) => {
  // a fast scroll can jump over things: anything at or above the lower edge has been reached
  for (const e of entries) if (e.isIntersecting || e.boundingClientRect.top < innerHeight * 0.5) reveal(e.target);
}, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
const parts = new WeakMap();

function reveal(el) {
  io.unobserve(el);
  for (const part of parts.get(el) ?? []) {
    if (!part.classList.contains("is-waiting")) continue;
    part.classList.add("is-arriving");
    part.classList.remove("is-waiting");
    const clean = () => part.classList.remove("is-arriving");    // give the element's own hover transitions back
    part.addEventListener("transitionend", (e) => e.target === part && clean());
    setTimeout(clean, 2500);
  }
}

export default function mount(el) {
  const list = el.hasAttribute("data-reveal-group") ? [...el.children] : [el];
  if (motion.reduced || el.getBoundingClientRect().top < innerHeight) return { destroy() {} };
  const { on, off } = listen();
  parts.set(el, list);
  list.forEach((part, i) => {
    if (list.length > 1) { part.style.setProperty("--i", i); part.dataset.reveal ??= el.dataset.revealGroup || "up"; }
    part.classList.add("is-waiting");
  });
  io.observe(el);
  on(el, "focusin", () => reveal(el));                         // keyboard users never land on something invisible
  return { destroy() { off(); io.unobserve(el); list.forEach((part) => part.classList.remove("is-waiting", "is-arriving")); } };
}
