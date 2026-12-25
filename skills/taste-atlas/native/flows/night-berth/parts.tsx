// The things you touch: they lie on the sheet, stand on the sill or are screwed to the wall.
import { useState, type ReactElement, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { WEATHER } from "./scene";
import type { Night } from "./trip";

export const ink = "#171d38", soft = "#434963", amber = "#f5a623", paper = "#fffaf0", bad = "#96200f", cream = "#fdf3df", night = "#1c2550";

/** Keys a mouse and keyboard visitor expects. React Native has no type for them; on a phone the prop is ignored. */
export const keys = (on: Record<string, () => void>): object => Platform.OS === "web" ? {
  onKeyDown: (e: { key: string; preventDefault: () => void }) => { const go = on[e.key]; if (go) { e.preventDefault(); go(); } },
} : {};
/** A visible ring for whoever comes by keyboard. */
export function useRing(): [object, ViewStyle | null] {
  const [on, setOn] = useState(false);
  if (Platform.OS !== "web") return [{}, null];
  const seen = (e: { target: unknown }): void => setOn((e.target as HTMLElement).matches?.(":focus-visible") ?? false);
  return [{ onFocus: seen, onBlur: () => setOn(false) }, { outlineStyle: "solid", outlineWidth: on ? 3 : 0, outlineColor: "#2f62d8", outlineOffset: 2 }];
}

type Press = { label: ReactNode; say?: string; onPress: () => void; disabled?: boolean; busy?: boolean; quiet?: boolean };
export function Button({ label, say, onPress, disabled, busy, quiet }: Press): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel={say} accessibilityState={{ disabled: !!disabled, busy: !!busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [t.button, quiet && t.quiet, disabled && t.off, pressed && { transform: [{ scale: 0.98 }] }, ring]}>
      <Text maxFontSizeMultiplier={1.6} style={[t.buttonText, quiet && { color: ink }, disabled && { color: soft }]}>{label}</Text>
    </Pressable>
  );
}

/** One of a few. Amber means chosen, everywhere. */
export function Choice({ on, say, onPress, children, role = "radio", style, disabled }: { on: boolean; say: string; onPress: () => void; children: ReactNode; role?: "radio" | "button"; style?: ViewStyle; disabled?: boolean }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole={role} accessibilityLabel={say} accessibilityState={role === "radio" ? { checked: on, disabled: !!disabled } : { selected: on, disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [t.choice, on && t.on, disabled && { opacity: 0.55 }, pressed && { transform: [{ scale: 0.97 }] }, style, ring]}>{children}</Pressable>
  );
}

/** One night as a small window. */
export function NightWindow({ n, id, way, width }: { n: Night; id: string; way: number; width: number }): ReactElement {
  const { rain, snow, cloud, fog } = WEATHER, wet = n.weather === rain || n.weather === snow || n.weather === fog;
  const town = way ? "M0 44V34H6V24L9 13L12 24V34H16V24L19 13L22 24V34H36V28L42 24L48 28V33H64V44Z" : "M0 44V32H9V28H17V33H25V26L28 9L31 26V32H41V27L46 23L51 27V32H64V44Z";
  return (
    <Svg width={width} height={width * 0.7} viewBox="0 0 64 45">
      <Defs>
        <LinearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={wet ? "#2a3048" : "#101a44"} /><Stop offset="0.65" stopColor={wet ? "#5a5560" : "#4a4c80"} /><Stop offset="0.86" stopColor={wet ? "#8a6f66" : "#d98d6a"} /></LinearGradient>
        <ClipPath id={`in${id}`}><Rect x="0" y="0" width="64" height="45" rx="9" /></ClipPath>
      </Defs>
      <G clipPath={`url(#in${id})`}>
        <Rect width="64" height="45" fill={`url(#sky${id})`} />
        {n.moon >= 0 ? <G><Circle cx="46" cy="13" r="10" fill="#c9d2f0" opacity="0.18" /><Circle cx="46" cy="13" r="6" fill="#fff3d2" /></G> : null}
        {n.weather === WEATHER.clear ? [[8, 7], [17, 13], [23, 5], [35, 8], [56, 5], [39, 17], [6, 19], [58, 20]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={0.9} fill="#fff" />) : null}
        {n.weather === cloud ? <Path d="M22 20C22 15 30 13 33 16C36 10 47 11 48 17C54 16 57 21 53 23H26C22 24 20 22 22 20ZM2 13C3 9 9 9 11 12C15 10 19 13 17 16H4C1 16 1 14 2 13Z" fill="#6c7093" /> : null}
        <Path d={town} fill={way ? "#3a1f2c" : "#141a38"} />
        {[[3, 37], [12, 37], [20, 37], [35, 36], [45, 34], [55, 37], [59, 37]].map(([x, y]) => <Rect key={x} x={x} y={y} width="2.4" height="3" fill="#ffc25e" />)}
        {n.weather === rain ? [2, 10, 17, 25, 32, 40, 47, 55, 62, 69].map((x, i) => <Path key={x} d={`M${x} ${4 + (i * 7) % 16}l-4 9M${x - 2} ${26 + (i * 5) % 9}l-3 7`} stroke="#c6d2ea" strokeWidth="1" opacity="0.8" />) : null}
        {n.weather === snow ? [[6, 8], [14, 18], [21, 6], [29, 22], [37, 12], [44, 25], [51, 7], [58, 17], [10, 29], [24, 32], [40, 33], [55, 30], [33, 3], [48, 16]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={1.5} fill="#fff" />) : null}
        {n.weather === snow ? <Path d="M0 45V41C12 38 22 42 34 40S54 38 64 41V45Z" fill="#dfe6f6" /> : null}
        {n.weather === fog ? <Path d="M0 20H64V26H0ZM0 30H64V34H0Z" fill="#c9c6c8" opacity="0.5" /> : null}
      </G>
    </Svg>
  );
}

const LIT = "#ffcf6e", OUT = "#0d1330";
/** What a window shows when the bed is taken. Four neighbours, so the coach has people in it and not one stamp. */
function Neighbour({ who }: { who: number }): ReactElement {
  if (who === 0) return <G>{[0, 1, 2, 3, 4, 5, 6].map((i) => <Path key={i} d={`M${i * 6.3} 0Q${i * 6.3 + 1.6} 17 ${i * 6.3} 34H${i * 6.3 + 3.2}Q${i * 6.3 + 4.600} 17 ${i * 6.3 + 3.2} 0Z`} fill="#8d5716" />)}<Path d="M0 0H44V2.500H0Z" fill="#b9762a" /></G>;
  // asleep on one side, blanket up to the ear
  if (who === 1) return <G><Path d="M0 34V27C9 25 13 26 17 27L44 25V34Z" fill="#58648c" /><Path d="M3 28C2 21 10 18 15 22C18 25 17 28 15 29Z" fill="#c08a6c" /><Path d="M2 27C0 19 9 15 15 20C11 20 7 22 6 28Z" fill="#3b2418" /><Path d="M13 29C16 20 27 17 35 20C41 22 44 26 44 34H9C10 32 11 30 13 29Z" fill="#2c5a5c" /><Path d="M17 23C24 18 34 19 41 24" stroke="#d8c598" strokeWidth="1.600" fill="none" /></G>;
  // reading, a small lamp clipped to the book
  if (who === 2) return <G><Path d="M0 0H44V34H0Z" fill="#3b2c22" /><Circle cx="25" cy="19" r="13" fill="#ffcf6e" opacity="0.35" /><Path d="M4 34C4 25 8 23 13 23C18 23 21 26 22 34Z" fill="#7b3b30" /><Circle cx="13" cy="17" r="5.500" fill="#d49a78" /><Path d="M7.500 17C7 10 18 9 18.500 15C14 13 11 14 7.500 17Z" fill="#20130d" /><Path d="M20 27L27 21L36 24L29 31Z" fill="#fff3d2" /><Path d="M28 21.500L30 31" stroke="#b08a50" strokeWidth="0.900" /><Path d="M17 28L23 27" stroke="#d49a78" strokeWidth="2.600" strokeLinecap="round" /></G>;
  // boots on the sill, dark behind
  return <G><Path d="M11 31V13H20V24C25 25 28 27 28 31ZM25 31V12H34V24C39 25 42 27 42 31Z" fill="#6d4326" /><Path d="M11 13H20V16H11ZM25 12H34V15H25Z" fill="#8f6038" /><Path d="M10 31H29V33.500H10ZM24 31H43V33.500H24Z" fill="#241710" /></G>;
}

/** Coach 7 from outside, at the height you chose. A lit window is a free bed. */
export function Coach({ width, tier, chosen, free, lost, onPick }: { width: number; tier: number; chosen: number | null; free: (bed: number) => boolean; lost: number | null; onPick: (bed: number) => void }): ReactElement {
  const k = width / 354, h = 92 * k;
  return (
    <View style={{ width, height: h }}>
      <Svg width={width} height={h} viewBox="0 0 354 92" style={StyleSheet.absoluteFill}>
        <Path d="M8 14C9 7 14 4 22 4H332C340 4 345 7 346 14Z" fill="#3a4470" />
        <Path d="M4 14H350V70Q350 74 346 74H8Q4 74 4 70Z" fill={night} />
        <Path d="M4 58H350V63H4Z" fill={amber} />
        <Path d="M10 20H24V72H10ZM330 20H344V72H330Z" fill="#111840" /><Rect x="13" y="25" width="8" height="15" rx="2" fill="#ffe0a0" /><Rect x="333" y="25" width="8" height="15" rx="2" fill="#ffe0a0" />
        {[60, 92, 262, 294].map((x) => <G key={x}><Circle cx={x} cy="79" r="8.500" fill="#20263f" /><Circle cx={x} cy="79" r="3" fill="#8b90a8" /></G>)}
        <Path d="M50 72H104V77H50ZM252 72H306V77H252Z" fill="#20263f" /><Path d="M0 88.500H354" stroke={ink} strokeWidth="2" /><Path d="M0 66H4V71H0ZM350 66H354V71H350Z" fill="#20263f" />
        {[1, 2, 3, 4, 5, 6].map((c) => {
          const bed = c * 10 + tier, x = 32 + (c - 1) * 49.5, open = free(bed), on = chosen === bed;
          return (
            <G key={c} x={x} y={19}>
              <Defs><ClipPath id={`w${c}`}><Rect x="0" y="0" width="44" height="34" rx="6" /></ClipPath></Defs>
              {on ? <Rect x="-3.500" y="-3.500" width="51" height="41" rx="9.500" fill={amber} /> : null}
              <Rect width="44" height="34" rx="6" fill={open ? LIT : OUT} />
              <G clipPath={`url(#w${c})`}>{open ? <G><Path d="M0 27H44V34H0Z" fill="#fff6e0" /><Path d="M4 27C4 22 14 21 16 27Z" fill="#fff" /><Path d="M0 0L30 0L10 34H0Z" fill="#fff" opacity="0.22" /></G> : <Neighbour who={bed === lost ? 0 : (c * 7 + tier) % 4} />}</G>
            </G>
          );
        })}
      </Svg>
      <View style={{ position: "absolute", left: 29.5 * k, top: 8 * k, right: 0, height: 62 * k, flexDirection: "row" }}>
        {[1, 2, 3, 4, 5, 6].map((c) => { const bed = c * 10 + tier; return <Spot key={c} bed={bed} open={free(bed)} on={chosen === bed} width={49.5 * k} onPick={onPick} />; })}
      </View>
    </View>
  );
}
function Spot({ bed, open, on, width, onPick }: { bed: number; open: boolean; on: boolean; width: number; onPick: (bed: number) => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} disabled={!open} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: !open }} accessibilityLabel={`Compartment ${Math.floor(bed / 10)}, bed ${bed}, ${open ? "free" : "taken"}`} onPress={() => onPick(bed)}
      style={[{ width, alignItems: "center", justifyContent: "center", borderRadius: 8 }, ring]}>
      {open ? <Text maxFontSizeMultiplier={1} style={{ fontFamily: "BedHead", fontSize: 15, color: ink }}>{bed}</Text> : null}
    </Pressable>
  );
}

export const t = StyleSheet.create({
  title: { fontFamily: "BedHead", fontSize: 27, lineHeight: 32, color: ink, letterSpacing: -0.4 },
  body: { fontFamily: "Bed", fontSize: 16, lineHeight: 22, color: ink },
  strong: { fontFamily: "BedHead", fontSize: 16, lineHeight: 21, color: ink },
  note: { fontFamily: "Bed", fontSize: 14.5, lineHeight: 20, color: soft },
  button: { minHeight: 56, borderRadius: 12, borderCurve: "continuous", backgroundColor: night, alignItems: "center", justifyContent: "center", paddingHorizontal: 16, paddingVertical: 11 },
  buttonText: { fontFamily: "BedHead", fontSize: 18, lineHeight: 23, color: cream, textAlign: "center" },
  quiet: { backgroundColor: "transparent", borderWidth: 2, borderColor: ink },
  off: { backgroundColor: "#cfc7b6" },
  choice: { minHeight: 52, borderRadius: 11, borderCurve: "continuous", backgroundColor: "#fffdf6b8", borderWidth: 1.5, borderColor: "#171d3855", alignItems: "center", justifyContent: "center", paddingHorizontal: 8, paddingVertical: 7 },
  on: { backgroundColor: amber, borderColor: ink },
});
