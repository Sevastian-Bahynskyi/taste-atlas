// What the page shows, in order: [id, name in the menu, in the short version?]. Touch devices get the short version: a
// section that is off there is never mounted, so it costs no memory and is missing from the menu and the search too.
const ALL = [
  ["average", "The average", true], ["builds", "Whole builds", true], ["elements", "Elements", true], ["ways", "Show work", true],
  ["shaders", "Materials", true], ["styles", "Styles", true], ["gradients", "Gradients", false], ["thinks", "How it thinks", false],
  ["refs", "Places to look", false], ["works", "One job", false], ["universe", "The universe", false],
];
// Both are read once at load: turning a phone must not rebuild the page.
/** A phone, upright or on its side: decides layout. */
export const PHONE = matchMedia("(max-width: 700px), (pointer: coarse) and (max-height: 500px)").matches;
/** Phones and tablets: decides how much there is. iOS closes a page that takes too much memory. */
export const SHORT = PHONE || matchMedia("(pointer: coarse)").matches;
export const SECTIONS = ALL.filter(([, , short]) => short || !SHORT);
