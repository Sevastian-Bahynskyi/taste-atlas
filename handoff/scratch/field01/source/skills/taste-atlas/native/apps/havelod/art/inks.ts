// The flat colours of the app, by day and at eleven in the evening. The garden itself is a picture and has its own.
export type Inks = Record<"leaf" | "leafDark" | "leafLight" | "red" | "pink" | "sun" | "plum" | "plumLight" | "white" | "dark" | "blue" | "grass" | "lawn" | "dust" | "wet", string>;

const daylight: Inks = {
  leaf: "#2f9e4f", leafDark: "#13643c", leafLight: "#b4dc4c", red: "#c9181a", pink: "#ff9db4", sun: "#ffb81f", plum: "#6a1f55", plumLight: "#a34a86", white: "#fff8f5", dark: "#0f3b2b", blue: "#2f7de1",
  grass: "#74cc5c", lawn: "#6fb62c", dust: "#e8b896", wet: "#5a2b33",
};
const night: Inks = {
  leaf: "#2b8a4a", leafDark: "#125a3b", leafLight: "#93c24a", red: "#d8362c", pink: "#f08fa9", sun: "#f0ac2e", plum: "#7d3069", plumLight: "#b1609a", white: "#f6e4e4", dark: "#082219", blue: "#6fb0ff",
  grass: "#1d5c3a", lawn: "#123a2e", dust: "#9a7467", wet: "#371a26",
};
export const inks = (dark: boolean) => (dark ? night : daylight);
