// Turns one theme file (themes/*.ts) into colour roles, type and motion for the current appearance, and hands them to every
// component through useTheme(). You edit the theme file, not this one.
import { useFonts } from "expo-font";
import { createContext, type ReactNode, useContext, useMemo } from "react";
import { Platform, type TextStyle, useColorScheme, useWindowDimensions } from "react-native";

// ---- What a theme file says ----

/** Six colours per appearance. Every other colour in the app is mixed from these. */
export type Inputs = { page: string; ink: string; brand: string; action: string; good: string; bad: string; surface?: string; sheet?: string };

export type TypeRole = "display" | "title" | "heading" | "strong" | "body" | "note" | "button" | "number";

/** `ramp` is the iOS text style that decides how fast this role grows with Dynamic Type; `max` is the same limit for Android. */
export type TypeSpec = Pick<TextStyle, "fontFamily" | "fontWeight" | "letterSpacing" | "textTransform"> & {
  size: number;
  line: number;
  ramp: "largeTitle" | "title1" | "title2" | "title3" | "headline" | "body" | "callout" | "subheadline" | "footnote";
  max?: number;
};

type Spring = { duration: number; dampingRatio: number };

export type Spec = {
  name: string;
  fonts: Record<string, number>;
  light: Inputs;
  dark: Inputs;
  /** Colours for people and chart series, in both appearances. Four is enough. */
  tints: string[];
  type: Record<TypeRole, TypeSpec>;
  radius: { control: number; field: number; card: number; sheet: number; photo: number; chip: number; avatar: number };
  /** `gutter` is the screen margin; `row` the padding above and below a row; `gap` between a heading and its content. */
  space: { gutter: number; row: number; gap: number; section: number };
  shape: {
    list: "ruled" | "tiles"; // rows on the page between lines, or each on its own surface
    rule: number; // thickness of the line that opens a section
    edge: number; // depth of the solid lower edge under anything you press; 0 for flat
    field: "box" | "line";
    header: "brand" | "page"; // does the large title sit on a field of brand colour?
    bar: number; // progress thickness
  };
  press: { scale: number; dim: number };
  motion: { press: Spring; move: Spring; land: Spring; fade: number };
};

// ---- Colour roles ----

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) =>
  "#" + channels(a).map((v, i) => Math.round(v + (channels(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Whichever of two colours reads better on a fill. */
export const textOn = (fill: string, a: string, b: string) => (contrast(a, fill) > contrast(b, fill) ? a : b);
/** Moves `colour` towards `ink` until it reads as text on `on` (WCAG AA). */
const readable = (colour: string, on: string, ink: string) => {
  let out = colour;
  for (let t = 0.1; contrast(out, on) < 4.5 && t <= 1; t += 0.1) out = mix(colour, ink, t);
  return out;
};

export function roles(c: Inputs) {
  const dark = luminance(c.page) < 0.2;
  const surface = c.surface ?? (dark ? mix(c.page, c.ink, 0.08) : mix(c.page, "#ffffff", 0.7));
  const sunken = mix(c.page, c.ink, dark ? 0.14 : 0.08);
  const on = (fill: string) => textOn(fill, c.ink, c.page);
  return {
    page: c.page,
    surface, // rows, sheets, cards
    sheet: c.sheet ?? surface,
    sunken, // tracks, fields, placeholders
    ink: c.ink,
    soft: readable(mix(c.ink, c.page, 0.42), sunken, c.ink), // secondary text; holds 4.5:1 even on `sunken`
    line: mix(c.page, c.ink, dark ? 0.22 : 0.16),
    brand: c.brand, // large fields and artwork
    onBrand: on(c.brand),
    action: c.action, // only what you want pressed
    onAction: on(c.action),
    actionText: readable(c.action, sunken, c.ink), // the action colour when it is a word, not a fill
    good: c.good,
    onGood: on(c.good),
    bad: c.bad,
    onBad: on(c.bad),
    badText: readable(c.bad, sunken, c.ink),
  };
}
export type Colour = keyof ReturnType<typeof roles>;

// ---- The theme components read ----

export type Theme = Omit<Spec, "light" | "dark" | "fonts"> & {
  isDark: boolean;
  colour: ReturnType<typeof roles>;
  /** The user's text size. Above about 1.35 rows stack and side-by-side controls go one under another: use `big`. */
  textScale: number;
  big: boolean;
};

const Context = createContext<Theme | null>(null);

type ProviderProps = {
  spec: Spec;
  /** Leave out to follow the system. */
  appearance?: "light" | "dark";
  /** For previews only: react-native-web has no Dynamic Type, so the lab passes a size here. */
  previewTextScale?: number;
  children: ReactNode;
};

export function ThemeProvider({ spec, appearance, previewTextScale, children }: ProviderProps) {
  const system = useColorScheme();
  const window = useWindowDimensions();
  // In a store build embed the files with the expo-font config plugin instead, so text is right on the first frame.
  const [ready, failed] = useFonts(spec.fonts);
  const isDark = (appearance ?? system) === "dark";
  const textScale = previewTextScale ?? window.fontScale;
  const theme = useMemo<Theme>(() => {
    const { light, dark, fonts: _fonts, ...rest } = spec;
    return { ...rest, isDark, colour: roles(isDark ? dark : light), textScale, big: textScale > 1.35 };
  }, [spec, isDark, textScale]);
  if (!ready && !failed) return null;
  return <Context.Provider value={theme}>{children}</Context.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(Context);
  if (!theme) throw new Error("useTheme needs a <ThemeProvider> above it");
  return theme;
}

/** The colour text and icons take when they do not say. <Screen> and <Card> set it on a brand field, so what is inside stays legible. */
const InkContext = createContext<Colour>("ink");
export const Ink = InkContext.Provider;
export const useInk = () => useContext(InkContext);

/** Text style for a role. react-native-web does not scale text, so there (and only there) the size is multiplied by hand. */
export function textStyle(t: Theme, role: TypeRole, max = t.type[role].max): TextStyle {
  const { size, line, ramp: _ramp, max: _max, ...rest } = t.type[role];
  const k = Platform.OS === "web" ? Math.min(t.textScale, max ?? 9) : 1;
  return { ...rest, fontSize: size * k, lineHeight: line * k, ...(role === "number" && { fontVariant: ["tabular-nums"] }) };
}

/** Shadows are for things that float over content. iOS gets a soft shadow; Android already lightens a raised surface. */
export const floating = Platform.select({
  android: { elevation: 6 },
  default: { boxShadow: "0 2px 6px rgba(0,0,0,0.10), 0 14px 36px rgba(0,0,0,0.18)" },
});
