// VOKSDUG: the oilcloth on the table in the garden shed. Flat inks, big pattern, a scalloped edge, fat italic letters.
// Two rules carry it. Red is for what is ripe and for the one button you are meant to press. Blue is water, nothing else.
import type { Ink } from "./art/plants";
import { mix, type Spec } from "../../kit/theme";

const fat = { fontFamily: "Shrikhand" } as const;

export const voksdug: Spec = {
  name: "Voksdug",
  fonts: { Shrikhand: require("./fonts/Shrikhand-Regular.ttf") },
  // Dark is the same garden at eleven on an August evening: the two colours change places.
  light: { page: "#ffe3e8", surface: "#fff8f5", sheet: "#ffe3e8", ink: "#0f3b2b", brand: "#74cc5c", action: "#c9181a", good: "#13643c", bad: "#6a1f55" },
  dark: { page: "#0c2b22", surface: "#174034", sheet: "#123529", ink: "#ffe3e8", brand: "#1d5c3a", action: "#ff7a6b", good: "#8fdc7a", bad: "#f0a8dc" },
  tints: ["#ffb81f", "#ff9db4", "#b4dc4c", "#a34a86"],
  type: {
    display: { ...fat, size: 46, line: 50, letterSpacing: -0.8, ramp: "largeTitle", max: 1.35 },
    title: { ...fat, size: 38, line: 43, letterSpacing: -0.5, ramp: "largeTitle", max: 1.5 },
    heading: { ...fat, size: 23, line: 29, letterSpacing: -0.1, ramp: "title3", max: 2 },
    // Read at arm's length in sunlight, so nothing here is under 16.
    strong: { fontWeight: "700", size: 19, line: 25, letterSpacing: -0.2, ramp: "headline" },
    body: { fontWeight: "500", size: 18, line: 26, letterSpacing: -0.1, ramp: "body" },
    note: { fontWeight: "600", size: 16, line: 21, ramp: "subheadline" },
    button: { ...fat, size: 22, line: 30, ramp: "title3", max: 1.8 },
    number: { ...fat, size: 40, line: 46, letterSpacing: -0.5, ramp: "largeTitle", max: 1.35 },
  },
  radius: { control: 30, field: 14, card: 14, sheet: 34, photo: 14, chip: 22, avatar: 99 },
  space: { gutter: 16, row: 14, gap: 10, section: 32 },
  shape: { list: "tiles", rule: 0, edge: 0, field: "box", header: "brand", bar: 18 },
  press: { scale: 0.96, dim: 1 },
  // Leaves: they swing once and are still.
  motion: { press: { duration: 160, dampingRatio: 0.8 }, move: { duration: 380, dampingRatio: 0.84 }, land: { duration: 560, dampingRatio: 0.68 }, fade: 160 },
};

export type Inks = Record<Ink | "grass" | "mown" | "dust" | "wet" | "glass" | "shade", string>;

const daylight: Inks = {
  leaf: "#2f9e4f", leafDark: "#13643c", leafLight: "#b4dc4c", red: "#e2231a", pink: "#ff9db4", sun: "#ffb81f", plum: "#6a1f55", plumLight: "#a34a86", white: "#fff8f5", dark: "#0f3b2b", blue: "#2f7de1",
  grass: "#74cc5c", mown: "#82d668", dust: "#e8b896", wet: "#5a2b33", glass: "#fff8f5", shade: "#4fa83f",
};
const night: Inks = {
  leaf: "#2b8a4a", leafDark: "#125a3b", leafLight: "#93c24a", red: "#f0483c", pink: "#f08fa9", sun: "#f0ac2e", plum: "#7d3069", plumLight: "#b1609a", white: "#f6e4e4", dark: "#082219", blue: "#6fb0ff",
  grass: "#1d5c3a", mown: "#226643", dust: "#9a7467", wet: "#371a26", glass: "#cfe6dc", shade: "#15482d",
};
export const inks = (dark: boolean) => (dark ? night : daylight);
/** Leaves that have gone without water: the same plates, printed with half the ink. */
export const thirsty = (c: Inks): Inks => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, /leaf|pink|sun|plum|red/.test(k) ? mix(v, c.dust, k === "red" ? 0.12 : 0.46) : v])) as Inks;
