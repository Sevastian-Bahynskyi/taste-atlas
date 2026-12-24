// <div class="consent" data-consent="statistics" hidden> … <button data-answer="yes"> <button data-answer="no"> </div>
// Best banner: none. Use analytics without cookies and delete this. If you must ask: both answers look the same, nothing loads
// before "yes", "no" is remembered as long as "yes" (12 months), the browser's own "do not track me" signal counts as "no",
// and any <button data-consent-open> on the page opens the question again.
// Scripts that wait for the answer: <script type="text/plain" data-needs="statistics" src="…"></script>
import { listen, store } from "./env.js";

export default function mount(el) {
  const { on, off } = listen();
  const topic = el.dataset.consent, key = `consent:${topic}`, YEAR = 365 * 864e5;
  const saved = (() => { try { const s = JSON.parse(store.get(key)); return s && Date.now() - s.at < YEAR ? s.answer : null; } catch { return null; } })();
  const run = () => document.querySelectorAll(`script[type="text/plain"][data-needs="${topic}"]`).forEach((old) => {
    const live = document.createElement("script");
    for (const { name, value } of old.attributes) if (name !== "type") live.setAttribute(name, value);
    live.textContent = old.textContent;
    old.replaceWith(live);
  });
  const answer = (value) => {
    store.set(key, JSON.stringify({ answer: value, at: Date.now() }));
    el.hidden = true;
    if (value === "yes") run();
    document.dispatchEvent(new CustomEvent("consent", { detail: { topic, answer: value } }));
  };
  on(el, "click", (e) => { const value = e.target.closest("[data-answer]")?.dataset.answer; if (value) answer(value); });
  on(document, "click", (e) => { if (e.target.closest?.("[data-consent-open]")) { el.hidden = false; el.querySelector("button")?.focus(); } });
  if (saved === "yes") run();
  else if (!saved && !navigator.globalPrivacyControl && !el.hasAttribute("data-quiet")) el.hidden = false;   // data-quiet: only on request
  return { destroy: off };
}
