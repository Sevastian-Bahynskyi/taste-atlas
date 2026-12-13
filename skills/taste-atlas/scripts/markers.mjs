// Runs in the page. Return locations only, without page text or attributes.
export function inspectMarkers() {
  const findings = [];
  const status = /(?:^|[\s:])(live|online|offline|available|active|inactive|busy|new|pending|high risk|in progress|ready|approved|closed|open|онлайн|офлайн|активен|в сети|новый|доступен|в эфире|готов|готово|готова|оплачен|открыто|ожидает)(?=$|[\s:.,!])/iu;
  const painted = color => color !== "transparent" && !(color.startsWith("rgba(") && color.endsWith(", 0)"));
  function report(el, kind, pseudo = "") {
    const rect = el.getBoundingClientRect();
    const at = [Math.round(rect.left + scrollX), Math.round(rect.top + scrollY)];
    findings.push(kind + " " + el.localName + pseudo + " at " + at.join(","));
  }
  for (const el of document.body.querySelectorAll("*")) {
    if (el.closest('canvas, [role="slider"], [role="radio"], [role="switch"], input, select')) continue;
    if (el.closest('[class*="swatch" i], [class*="chart" i], [class*="diagram" i], [class~="map" i], [class*="map-marker" i]')) continue;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== "visible" || style.opacity === "0") continue;
    const left = parseFloat(style.borderLeftWidth), right = parseFloat(style.borderRightWidth);
    const stripe = (width, color) => width >= 2 && width <= 12 && painted(color);
    const inset = /(?:^| )-?(?:[2-9]|1[0-2])px 0px 0px 0px inset/.test(style.boxShadow);
    if (rect.height >= 24 && rect.width >= 48 &&
        ((left > right && stripe(left, style.borderLeftColor)) ||
         (right > left && stripe(right, style.borderRightColor)) || inset)) report(el, "side stripe");

    for (const pseudo of ["", "::before", "::after"]) {
      const css = pseudo ? getComputedStyle(el, pseudo) : style;
      if (css.display === "none" || css.visibility !== "visible" || css.opacity === "0") continue;
      if (pseudo && (css.content === "none" || css.content === "normal")) continue;
      const w = pseudo ? parseFloat(css.width) : rect.width;
      const h = pseudo ? parseFloat(css.height) : rect.height;
      const host = pseudo ? el : el.parentElement;
      if (!host) continue;
      const fill = painted(css.backgroundColor) || css.backgroundImage !== "none";
      if (w >= 2 && w <= 12 && h >= 24 && fill && css.position === "absolute") {
        const box = host.getBoundingClientRect();
        const edge = pseudo ? css.left === "0px" || css.right === "0px"
          : Math.min(Math.abs(rect.left - box.left), Math.abs(rect.right - box.right)) <= 2;
        if (edge && h >= box.height * 0.7 && box.width >= 48) report(el, "side stripe", pseudo);
      }
      const glyph = pseudo ? css.content : el.childNodes.length === 1 ? el.firstChild.nodeValue || "" : "";
      const disc = w >= 3 && w <= 18 && Math.abs(w - h) <= 2 &&
        ((el.localName === "circle" && el.closest("svg")?.getBoundingClientRect().width <= 24) || (parseFloat(css.borderTopLeftRadius) >= w / 2 &&
        (fill || parseFloat(css.borderTopWidth) > 0)));
      if (!disc && !/[●🟢🔴🟡🔵🟠🟣]/u.test(glyph)) continue;
      const label = el.closest("svg")?.parentElement || (glyph && !pseudo ? el : host);
      const text = (label.innerText || label.textContent).trim().replace(/^[●🟢🔴🟡🔵🟠🟣]\s*/u, "");
      const semantic = label.matches('[role="status"]') || /(?:^|[-_ ])(?:state|status|presence)(?:$|[-_ ])/i.test(label.getAttribute("class") || "");
      if ((text.length <= 90 && (semantic || status.test(text))) ||
          /(?:status|live|online|state)[-_]?(?:dot|indicator)/i.test(el.getAttribute("class") || "")) {
        report(el, "status dot", pseudo);
      }
    }
  }
  return findings;
}
