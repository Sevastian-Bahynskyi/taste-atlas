// What the page shows, in order: [id, name in the menu, on phones?]. A phone gets the short version: a section that is
// off there is never mounted, so it costs no memory and is missing from the menu and the search too.
const ALL = [
  ["average", "The average", true], ["builds", "Whole builds", true], ["elements", "Elements", true], ["ways", "Show work", true],
  ["shaders", "Materials", true], ["styles", "Styles", true], ["gradients", "Gradients", false], ["thinks", "How it thinks", false],
  ["refs", "Places to look", false], ["works", "One job", false], ["universe", "The universe", false],
];
/** A phone, upright or on its side. Read once at load: turning it must not rebuild the page. */
export const PHONE = matchMedia("(max-width: 700px), (pointer: coarse) and (max-height: 500px)").matches;
export const SECTIONS = ALL.filter(([, , phone]) => phone || !PHONE);
