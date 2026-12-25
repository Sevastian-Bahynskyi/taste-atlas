// Everything on the page that can be taken away with one press goes through here: the install command, a build's brief,
// the ask for one way to build an element.
export const INSTALL = "npx skills add sevastian-bahynskyi/taste-atlas -g";

/** Put text on the clipboard. False when the browser refuses, so the caller can say so. */
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
    const had = document.activeElement; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch { /* refused */ }
    ta.remove(); had?.focus?.({ preventScroll: true }); return ok;
  }
}

/** Copy, then let the button say so for a moment. It keeps its width, so nothing beside it moves. */
export async function copyFrom(button, text, done = "Copied") {
  button.dataset.label ??= button.textContent;
  const ok = await copyText(text);
  button.style.minWidth = button.offsetWidth + "px"; button.setAttribute("aria-live", "polite");
  button.textContent = ok ? done : "Could not copy";
  clearTimeout(button.timer); button.timer = setTimeout(() => { button.textContent = button.dataset.label; button.style.minWidth = ""; }, 2200);
  return ok;
}
