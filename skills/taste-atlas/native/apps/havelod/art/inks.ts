// The colours the garden is printed in, by day and at eleven in the evening. Kept free of React so the website can use them.
import type { Ink } from "./plants";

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
const mix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => { const [p, q] = [a, b].map((h) => parseInt(h.slice(i, i + 2), 16)) as [number, number]; return Math.round(p + (q - p) * t).toString(16).padStart(2, "0"); }).join("");
/** Leaves that have gone without water: the same plates, printed with half the ink. */
export const thirsty = (c: Inks): Inks => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, /leaf|pink|sun|plum|red/.test(k) ? mix(v, c.dust, k === "red" ? 0.12 : 0.46) : v])) as Inks;
