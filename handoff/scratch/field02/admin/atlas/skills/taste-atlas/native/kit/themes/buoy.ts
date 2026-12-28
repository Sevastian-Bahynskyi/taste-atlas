// BUOY: a bath toy with a job. Wide rounded letters, everything you press is a key with a solid edge that sinks, springs that overshoot.
// Suits: habits, learning, families, small daily rituals.
import { Platform } from "react-native";
import type { Spec } from "../theme";

const chunky = { fontFamily: "Unbounded-Bold" } as const;
const round = { fontFamily: Platform.select({ ios: "ui-rounded" }) } as const; // SF Rounded; Android and web use the system face

export const buoy: Spec = {
  name: "Buoy",
  fonts: { "Unbounded-Bold": require("../fonts/Unbounded-Bold.ttf") },
  light: { page: "#cfe8f3", surface: "#ffffff", sheet: "#cfe8f3", ink: "#10224d", brand: "#ffc928", action: "#2350f0", good: "#27ae70", bad: "#c01f3b" },
  dark: { page: "#0e1a3c", surface: "#1f3166", sheet: "#15234c", ink: "#eaf3fb", brand: "#ffc928", action: "#7ea2ff", good: "#5fd39c", bad: "#ff8593" },
  tints: ["#ffc928", "#ff5a43", "#7fcdf0", "#6fdcae"],
  type: {
    display: { ...chunky, size: 52, line: 56, letterSpacing: -2, ramp: "largeTitle", max: 1.2 },
    title: { ...chunky, size: 34, line: 40, letterSpacing: -1.3, ramp: "largeTitle", max: 1.45 },
    heading: { ...chunky, size: 17, line: 24, letterSpacing: -0.4, ramp: "title3", max: 2 },
    strong: { ...round, fontWeight: "700", size: 18, line: 23, ramp: "headline" },
    body: { ...round, fontWeight: "500", size: 17, line: 24, ramp: "body" },
    note: { ...round, fontWeight: "600", size: 14, line: 19, ramp: "footnote" },
    button: { ...chunky, size: 16, line: 22, letterSpacing: -0.3, ramp: "headline", max: 1.8 },
    number: { ...chunky, size: 44, line: 50, letterSpacing: -1.6, ramp: "largeTitle", max: 1.3 },
  },
  radius: { control: 22, field: 20, card: 28, sheet: 38, photo: 28, chip: 18, avatar: 99 },
  space: { gutter: 16, row: 15, gap: 12, section: 30 },
  shape: { list: "tiles", rule: 0, edge: 5, field: "box", header: "page", bar: 22 },
  press: { scale: 1, dim: 1 }, // the key sinks; it needs no second effect
  motion: {
    press: { duration: 180, dampingRatio: 0.6 },
    move: { duration: 420, dampingRatio: 0.72 },
    land: { duration: 520, dampingRatio: 0.62 },
    fade: 160,
  },
};
