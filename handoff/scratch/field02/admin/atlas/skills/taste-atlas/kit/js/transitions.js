// In one page:   swap(() => { …change the DOM… }, { from: thumb, to: () => bigPicture })
// Across pages:  @view-transition in motion.css cross-fades. For a picture that flies, mark the link and the target:
//                <a href="/isle" data-carry><img></a>   and on the next page   <img data-carried>
// Every path works without the API: the change simply happens.
import { listen, motion } from "./env.js";

export async function swap(change, { from, to, name = "carried" } = {}) {
  if (!document.startViewTransition || motion.reduced || document.hidden) return void (await change());
  if (from) from.style.viewTransitionName = name;
  const transition = document.startViewTransition(async () => {
    if (from) from.style.viewTransitionName = "";
    await change();
    const target = to?.();
    if (target) target.style.viewTransitionName = name;
  });
  await transition.finished;
  const target = to?.();
  if (target) target.style.viewTransitionName = "";
}

// the picture gets its name only for the moment of leaving or arriving, so names never clash in a grid
const picture = (scope) => scope?.querySelector("img, svg, video, .frame") ?? scope;
const named = (el, transition) => { if (!el || motion.reduced) return; el.style.viewTransitionName = "carried"; transition.finished.finally(() => { el.style.viewTransitionName = ""; }); };
let left;
addEventListener("pageswap", (e) => {
  if (!e.viewTransition) return;
  const to = e.activation?.entry?.url;
  named(left?.href === to ? picture(left) : document.querySelector("[data-carried]"), e.viewTransition);
});
addEventListener("pagereveal", (e) => {
  if (!e.viewTransition) return;
  const from = globalThis.navigation?.activation?.from?.url;
  // arriving on the detail page, or coming back to the list: find the link we left through
  named(document.querySelector("[data-carried]") ?? picture([...document.querySelectorAll("a[data-carry]")].find((a) => a.href === from)), e.viewTransition);
});

export default function mount(link) {
  const { on, off } = listen();
  on(link, "click", () => { left = link; });
  return { destroy: off };
}
