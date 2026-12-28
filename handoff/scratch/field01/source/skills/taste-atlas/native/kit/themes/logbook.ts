// LOGBOOK: a ship's ledger. Pale green ruled paper, a bookish serif, hairlines, handwriting-weight controls and a red pencil for what matters.
// Suits: money, reading, journals, records, anything calm that people keep for years.
import { Platform } from "react-native";
import type { Spec } from "../theme";

const book = { fontFamily: "IBMPlexSerif-Medium" } as const;
const text = { fontFamily: Platform.select({ ios: "ui-serif", default: "IBMPlexSerif-Medium" }) } as const; // New York on iOS

export const logbook: Spec = {
  name: "Logbook",
  fonts: { "IBMPlexSerif-Medium": require("../fonts/IBMPlexSerif-Medium.ttf") },
  // Red is for what you press, so trouble is ochre: a failed button must not look like the button before it.
  light: { page: "#e3ecdf", surface: "#eff5ec", ink: "#14281f", brand: "#1e4a38", action: "#b5281c", good: "#1e6b46", bad: "#7c4a00" },
  dark: { page: "#0e1a14", surface: "#16251d", ink: "#dbe8d8", brand: "#9fc7a8", action: "#ff8b74", good: "#86cfa2", bad: "#e8b75e" },
  tints: ["#1e4a38", "#a9cbb0", "#cda64d", "#5d7a8a"],
  type: {
    display: { ...book, size: 54, line: 58, letterSpacing: -1.6, ramp: "largeTitle", max: 1.3 },
    title: { ...book, size: 36, line: 42, letterSpacing: -0.9, ramp: "largeTitle", max: 1.6 },
    heading: { ...book, size: 21, line: 27, letterSpacing: -0.3, ramp: "title3", max: 2.2 },
    strong: { ...text, fontWeight: Platform.select({ ios: "600", default: "500" }), size: 17, line: 24, ramp: "headline" },
    body: { ...text, fontWeight: Platform.select({ ios: "400", default: "500" }), size: 17, line: 26, ramp: "body" },
    note: { size: 14, line: 20, ramp: "footnote" }, // small print in the system sans: a serif this small goes grey
    button: { ...book, size: 18, line: 24, ramp: "headline", max: 2 },
    number: { ...book, size: 50, line: 56, letterSpacing: -1.4, ramp: "largeTitle", max: 1.3 },
  },
  radius: { control: 4, field: 0, card: 2, sheet: 14, photo: 2, chip: 4, avatar: 99 },
  space: { gutter: 24, row: 13, gap: 8, section: 38 },
  shape: { list: "ruled", rule: 1, edge: 0, field: "line", header: "page", bar: 6 },
  press: { scale: 1, dim: 0.55 },
  // Slow fades, almost no travel.
  motion: {
    press: { duration: 200, dampingRatio: 1 },
    move: { duration: 460, dampingRatio: 1 },
    land: { duration: 520, dampingRatio: 1 },
    fade: 260,
  },
};
