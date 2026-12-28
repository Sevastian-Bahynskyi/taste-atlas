// The demos name fonts that every iPhone has. Browsers elsewhere do not, and would fall back to Times,
// so the web lab answers to the same names with open fonts: Gelasio has Georgia's exact widths, DejaVu Sans Mono is where
// Menlo comes from. A real Georgia or Menlo on the visitor's computer is used first.
const at = (file: string): string => `url(${process.env.EXPO_PUBLIC_LAB_BASE_URL ?? ""}/fonts/${file}.woff2) format("woff2")`;
const face = (family: string, file: string, weight: string, style = "normal", own = ""): string =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:${own && `local("${own}"),`}${at(`${file}-${weight.split(" ")[0]}-${style}`)}}`;

const css = [
  face("Georgia", "gelasio-latin", "400", "normal", "Georgia"),
  face("Georgia", "gelasio-latin", "400", "italic", "Georgia Italic"),
  face("Georgia", "gelasio-latin", "700", "normal", "Georgia Bold"),
  face("ui-serif", "source-serif-4-latin", "400"),
  face("ui-serif", "source-serif-4-latin", "600 700"),
  ...["Menlo", "ui-monospace"].flatMap((name) => [
    face(name, "dejavu-mono-latin", "400", "normal", "Menlo Regular"),
    face(name, "dejavu-mono-latin", "700", "normal", "Menlo Bold"),
  ]),
  "svg{font-family:system-ui,-apple-system,Roboto,Arial,sans-serif}", // drawn labels would be Times too
  // a mouse that drags a sheet should move the sheet, not mark its text
  "body{user-select:none;-webkit-user-select:none}input,textarea{user-select:text;-webkit-user-select:text}",
].join("");

export function fonts(): void {
  if (typeof document === "undefined") return;
  document.head.appendChild(document.createElement("style")).textContent = css;
}
