// REGATTA: a printed race poster. One field of vermilion, black condensed capitals, square corners, thick rules, no shadows.
// Suits: events, sport, food, culture, anything with one big fact per screen.
import type { Spec } from "../theme";

const poster = { fontFamily: "SofiaSansExtraCondensed-Black", textTransform: "uppercase" } as const;

export const regatta: Spec = {
  name: "Regatta",
  fonts: { "SofiaSansExtraCondensed-Black": require("../fonts/SofiaSansExtraCondensed-Black.ttf") },
  light: { page: "#f3f5f4", surface: "#ffffff", ink: "#0c1719", brand: "#ff4b26", action: "#0c1719", good: "#0b7a53", bad: "#b3190f" },
  dark: { page: "#0a1214", ink: "#eef3f1", brand: "#ff5230", action: "#eef3f1", good: "#4fc796", bad: "#ff8069" },
  tints: ["#ff4b26", "#0c1719", "#ffb8a6", "#8fa3a0"],
  type: {
    display: { ...poster, size: 104, line: 88, letterSpacing: -1.5, ramp: "largeTitle", max: 1 },
    title: { ...poster, size: 60, line: 54, letterSpacing: -0.6, ramp: "largeTitle", max: 1.3 },
    heading: { ...poster, size: 27, line: 28, ramp: "title2", max: 2 },
    strong: { fontWeight: "700", size: 17, line: 22, letterSpacing: -0.2, ramp: "headline" },
    body: { size: 17, line: 24, letterSpacing: -0.2, ramp: "body" },
    note: { fontWeight: "500", size: 14, line: 19, ramp: "footnote" },
    button: { ...poster, size: 25, line: 28, letterSpacing: 0.2, ramp: "title2", max: 1.7 },
    number: { ...poster, size: 72, line: 64, letterSpacing: -0.5, ramp: "largeTitle", max: 1.3 },
  },
  radius: { control: 0, field: 0, card: 0, sheet: 0, photo: 0, chip: 0, avatar: 0 },
  space: { gutter: 20, row: 14, gap: 10, section: 36 },
  shape: { list: "ruled", rule: 4, edge: 0, field: "box", header: "brand", bar: 16 },
  press: { scale: 0.98, dim: 0.82 },
  // Quick and flat: things arrive, they do not bounce.
  motion: {
    press: { duration: 160, dampingRatio: 1 },
    move: { duration: 300, dampingRatio: 1 },
    land: { duration: 360, dampingRatio: 0.95 },
    fade: 140,
  },
};
