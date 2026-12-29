// How it thinks: the first test the skill puts an idea to (make.md, step 2). Three ideas for one brief stand side
// by side as pages. You put a competitor's name on all three. Two still fit, so they belong to everybody and are crossed
// out; the third falls apart, so it is the one to build, and it grows into the real site.
import "./thinks.css";
import { gsap, Flip, lenis, reduced } from "../lib/motion.js";
import { leaving } from "../lib/place.js";
import { briefs } from "./thinks-ideas.js";

const photos = import.meta.glob("../assets/kit/texture-2.webp", { import: "default", eager: true });
const kit = (id) => photos[`../assets/kit/${id}.webp`];
const BRIEFS = briefs(kit);
// two strokes of a pen, not quite straight
const CROSS = '<svg class="tk-pen" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M12 10C48 34 96 60 149 92"/><path pathLength="1" d="M147 9C112 40 60 66 10 90"/></svg>';

export default {
  id: "thinks",
  mount(el) {
    el.innerHTML = `
      <div class="wrapx">
        <header class="tk-head"><h2 class="tk-h">It throws two away.</h2>
          <p>Before it builds a site, the agent writes down ideas and tries to kill them. The first test: put a competitor's name on the page. If the page still works, the idea belongs to everybody.</p></header>
        <div class="tk-briefs" role="group" aria-label="Which site was asked for">${BRIEFS.map((b, i) => `<button type="button" data-i="${i}" aria-pressed="false">${b.ask}</button>`).join("")}</div>
        <div class="tk-table"><ol class="tk-ideas"></ol>
          <div class="tk-act"><p class="tk-plate"><span>Name on the page</span> <b class="tk-name"></b></p><button type="button" class="tk-go"></button><p class="sr" aria-live="polite"></p></div>
          <div class="tk-end"><p>These three are in the notes of a site you can walk into. The two losing pages are sketches.</p><p class="tk-links"><a class="tk-in">Walk into the site</a><button type="button" class="tk-next">Another one</button></p></div>
        </div>
      </div>`;
    const $ = (q) => el.querySelector(q);
    const table = $(".tk-table"), list = $(".tk-ideas"), go = $(".tk-go"), say = $("[aria-live]"), enter = $(".tk-in"), chips = [...el.querySelectorAll(".tk-briefs button")];
    let at = 0, step = 0, tl = null; // step: 0 its own name, 1 the other name, 2 built

    /** Every name on the table rolls over to another one. */
    function name(text, roll) {
      el.querySelectorAll(".tk-name").forEach((n, i) => {
        const old = n.firstElementChild, next = document.createElement("span"); next.textContent = text; n.replaceChildren(next);
        if (!roll || !old) return;
        old.className = "is-old"; n.append(old);
        tl.fromTo(next, { yPercent: 105 }, { yPercent: 0, duration: 0.5, ease: "out" }, i * 0.03).to(old, { yPercent: -105, duration: 0.5, ease: "out", onComplete: () => old.remove() }, i * 0.03);
      });
    }
    function lay(i) {
      tl?.progress(1).kill(); at = i; step = 0;
      const b = BRIEFS[i]; chips.forEach((c, k) => c.setAttribute("aria-pressed", String(k === i)));
      list.innerHTML = b.ideas.map((x) => `<li class="${x.won ? "is-won" : "is-out"}"><div class="tk-sheet" aria-hidden="true">${x.won ? `<img src="ideas/${b.slug}.webp" width="1440" height="900" alt=""><img class="tk-other" src="ideas/${b.slug}-x.webp" width="1440" height="900" alt="">` : x.page}${x.won ? "" : CROSS}</div>
        <p class="tk-idea">${x.idea}</p><p class="tk-out">${x.out}</p></li>`).join("");
      table.dataset.step = 0; name(b.name); go.textContent = "Put another name on it"; enter.href = `gallery/skills/taste-atlas/builds/${b.slug}/${b.page ?? ""}`; say.textContent = "";
      if (!reduced) tl = gsap.timeline().fromTo(list.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "out", stagger: 0.08, clearProps: "transform,opacity" });
    }
    function swap() {
      const b = BRIEFS[at]; tl?.progress(1).kill(); step = 1; tl = gsap.timeline();
      table.dataset.step = 1; name(b.other, !reduced); go.textContent = "Build the one that is left";
      say.textContent = `Now it says ${b.other}. ${b.ideas.map((x) => `${x.idea} ${x.out}`).join(" ")}`;
      const other = $(".tk-other"), pens = list.querySelectorAll(".tk-pen path"), outs = list.querySelectorAll(".tk-out");
      tl.fromTo(other, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "inOut" }, 0)
        .fromTo(pens, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.32, ease: "inOut", stagger: 0.22 }, 1.1)
        .fromTo(outs, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: "out", stagger: 0.15 }, 1.1);
      if (reduced) tl.progress(1);
    }
    function build() {
      const b = BRIEFS[at]; tl?.progress(1).kill(); step = 2;
      const was = Flip.getState(list.querySelectorAll(".tk-sheet"));
      table.dataset.step = 2; tl = gsap.timeline(); name(b.name); say.textContent = "The idea that is left is the site that was built.";
      const on = [".tk-idea", ".tk-out", ".tk-end"].flatMap((q) => [...table.querySelectorAll(q)]);
      tl.add(Flip.from(was, { duration: 0.95, ease: "inOut", scale: true, simple: true }), 0).to(".tk-other", { opacity: 0, duration: 0.5 }, 0.25).fromTo(on, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.03 }, 0.5);
      if (reduced) tl.progress(1);
      enter.focus({ preventScroll: true });
      if (table.getBoundingClientRect().top < 80) { lenis.resize(); lenis.scrollTo(table, { offset: -88, duration: 0.9, immediate: reduced }); } // on a phone the winner grew above the screen
    }
    go.addEventListener("click", () => (step ? build() : swap()));
    $(".tk-next").addEventListener("click", () => { lay((at + 1) % BRIEFS.length); go.focus({ preventScroll: true }); });
    chips.forEach((c, i) => c.addEventListener("click", () => { if (i !== at || step) lay(i); }));
    enter.addEventListener("click", (e) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey)) leaving(); });
    lay(0);
  },
};
