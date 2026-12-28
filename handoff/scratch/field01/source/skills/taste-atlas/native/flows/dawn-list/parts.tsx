// What lies in front of the garden: a page that tells the garden where its hedge begins, the buttons, and the words.
import { createContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type ViewStyle } from "react-native";
import Animated, { useAnimatedScrollHandler, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { useNav } from "../stack";
import type { Air } from "./world";

export const ink = "#0d2430", cream = "#fff6e6", dew = "#c9dccb", sun = "#ffc24a", deep = "#0f2a29";

/** Keeps the last two words together, so that no line holds one word alone. */
export const tidy = (words: string): string => words.replace(/ (\S+)$/, "\u00a0$1");

/** A visible ring for whoever comes by keyboard. */
export function useRing(): [object, ViewStyle | null] {
  const [on, setOn] = useState(false);
  if (Platform.OS !== "web") return [{}, null];
  const seen = (e: { target: unknown }): void => setOn((e.target as HTMLElement).matches?.(":focus-visible") ?? false);
  return [{ onFocus: seen, onBlur: () => setOn(false) }, { outlineStyle: "solid", outlineWidth: on ? 3 : 0, outlineColor: "#ffffff", outlineOffset: 3 }];
}

type Page = { back?: boolean; title: ReactNode; low?: ReactNode; foot?: ReactNode; /** The buttons stay in sight at every text size, for a clock that runs. */ pin?: boolean; roll: SharedValue<number>; onAir: (air: Air, scrolled: SharedValue<number>) => void; room?: number; rows?: number; pull?: number; over?: (air: Air) => ReactNode };
/** Title in the sky, words on the hedge, buttons under them. When large type needs more, the words scroll and the hedge goes with them. */
export function Page({ back, title, low, foot, pin, roll, onAir, room = 0.34, rows = 0, pull = 0, over }: Page): ReactElement {
  const { top, bottom } = useSafeAreaInsets(), { height, fontScale } = useWindowDimensions();
  const loose = fontScale > 1.7 && !pin; // at the accessibility sizes the buttons scroll with the words, or the words would have no room
  const mine = useSharedValue(0); // a covered page keeps its place, so that the world can go back to it
  const seen = useRef<{ from?: number; room?: number; perches: (number | undefined)[]; foot?: number }>({ perches: [] });
  const [air, setAir] = useState<Air | null>(null);
  const tell = (): void => {
    const m = seen.current;
    if (m.from === undefined || m.room === undefined || m.perches.filter((p) => p !== undefined).length < rows) return;
    // the buttons stand on the hedge too, however large the type is
    const low = m.from + m.room, to = Math.min(low + 16, loose ? 9999 : (m.foot ?? 9999)), air: Air = { from: Math.min(m.from, to - 150), to, perches: rows ? (m.perches as number[]).map((p) => p + low + 46 - pull) : undefined };
    onAir(air, mine); if (over) setAir((old) => (old && old.from === air.from && old.to === air.to ? old : air));
  };
  useEffect(tell); // what the page wants of the garden may have changed
  const scroll = useAnimatedScrollHandler({ onScroll: (e) => { mine.value = e.contentOffset.y; roll.value = e.contentOffset.y; } });
  const buttons = <View key="foot" onLayout={(e) => { seen.current.foot = e.nativeEvent.layout.y - 24; tell(); }} style={{ paddingHorizontal: 24, paddingTop: loose ? 20 : 12, paddingBottom: Math.max(bottom, 14) + 4 }}>{foot}</View>;
  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView onScroll={scroll} scrollEventThrottle={16} contentContainerStyle={{ flexGrow: 1 }}>
        <View onLayout={(e) => { seen.current.from = e.nativeEvent.layout.height; tell(); }} style={{ paddingTop: top + (back ? 0 : 14), paddingHorizontal: 24, paddingBottom: 6 }}>
          {back ? <Back /> : null}
          {title}
        </View>
        <View onLayout={(e) => { seen.current.room = e.nativeEvent.layout.height; tell(); }} style={{ flex: 1, minHeight: height * room * (pin && fontScale > 1.7 ? 0.75 : 1) }} />
        <View style={{ paddingTop: 46 - pull, paddingHorizontal: 24 }}>
          <PerchContext value={(i, y) => { seen.current.perches[i] = y; tell(); }}>{low}</PerchContext>
        </View>
        {loose ? buttons : null}
        {over && air ? over(air) : null}
      </Animated.ScrollView>
      {loose ? null : buttons}
    </View>
  );
}
/** A row in the words says where its birds sit, measured from the top of the words. */
export const PerchContext = createContext<(i: number, y: number) => void>(() => {});

function Back(): ReactElement {
  const nav = useNav(), [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [{ width: 48, height: 48, marginLeft: -12, alignItems: "center", justifyContent: "center", borderRadius: 24 }, pressed && { opacity: 0.5 }, ring]}>
      <Svg width={24} height={20}><Path d="M10 2L2 10L10 18M2 10H22" stroke={cream} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
    </Pressable>
  );
}
export function Button({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [t.button, pressed && { transform: [{ scale: 0.98 }] }, ring]}>
      <Text maxFontSizeMultiplier={1.6} style={t.buttonText}>{label}</Text>
    </Pressable>
  );
}
export function Quiet({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return <Pressable {...focus} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 48, justifyContent: "center", borderRadius: 24 }, pressed && { opacity: 0.5 }, ring]}><Text maxFontSizeMultiplier={1.6} style={[t.strong, { textAlign: "center" }]}>{label}</Text></Pressable>;
}

export const t = StyleSheet.create({
  clock: { fontFamily: "DawnHead", fontSize: 96, lineHeight: 100, letterSpacing: -4.500, color: cream, fontVariant: ["tabular-nums"] },
  title: { fontFamily: "DawnHead", fontSize: 38, lineHeight: 40, letterSpacing: -0.7, color: cream, textShadowColor: "#0b183044", textShadowRadius: 14, textShadowOffset: { width: 0, height: 1 } },
  line: { fontFamily: "DawnHead", fontSize: 25, lineHeight: 29, letterSpacing: -0.2, color: cream, textShadowColor: "#0b183055", textShadowRadius: 12, textShadowOffset: { width: 0, height: 1 } },
  heading: { fontFamily: "DawnHead", fontSize: 25, lineHeight: 29, color: cream },
  body: { fontFamily: "Dawn", fontSize: 18, lineHeight: 25, color: cream },
  strong: { fontFamily: "DawnHead", fontSize: 18, lineHeight: 23, color: cream },
  note: { fontFamily: "Dawn", fontSize: 16, lineHeight: 21, color: dew },
  button: { minHeight: 58, borderRadius: 29, backgroundColor: sun, alignItems: "center", justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { fontFamily: "DawnHead", fontSize: 21, lineHeight: 26, color: ink, textAlign: "center" },
});
