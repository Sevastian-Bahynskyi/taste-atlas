// data-fit on one line of text (a footer name, a one-word hero): sized so the line exactly fills its box, whatever the name,
// font or screen. CSS shows a safe guess first (--chars = number of letters); data-fit="0.5" caps the height at half the screen.
import { listen } from "./env.js";

export default function mount(el) {
  const { on, off } = listen();
  const most = Number(el.dataset.fit) || 0.6;
  let width = 0;
  const fit = () => {
    const style = getComputedStyle(el), room = el.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
    const range = document.createRange();
    range.selectNodeContents(el);
    width = el.clientWidth;
    for (let pass = 0; pass < 3; pass++) {                      // fonts with optical sizes change their shape as they grow
      const now = parseFloat(getComputedStyle(el).fontSize), line = range.getBoundingClientRect().width;
      if (room <= 0 || !line) return;
      el.style.fontSize = `${Math.min(now * (room / line) * 0.985, innerHeight * most).toFixed(1)}px`;   // 1.5 % air for slanted ends
    }
  };
  const size = new ResizeObserver(() => el.clientWidth !== width && fit());
  size.observe(el);
  on(document.fonts, "loadingdone", fit);
  fit();
  return { fit, destroy() { off(); size.disconnect(); el.style.fontSize = ""; } };
}
