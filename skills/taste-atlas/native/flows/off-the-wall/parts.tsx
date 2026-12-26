// What lies in front of the wall: a page that tells the wall where the mat begins, the buttons, and the words.
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Path } from "react-native-svg";
import { useNav } from "../stack";
import type { Air } from "./world";

export const chalk = "#fdf8f4", dust = "#dcc6dc", yellow = "#ffd23f", ink = "#251026", frozen = "#0c2f3d", red = "#8f1f0e";

/** Keeps the last two words together, so that no line holds one word alone. */
export const tidy = (words: string): string => words.replace(/ (\S+)$/, "\u00a0$1");

/** A visible ring for whoever comes by keyboard. */
export function useRing(dark?: boolean): [object, ViewStyle | null] {
  const [on, setOn] = useState(false);
  if (Platform.OS !== "web") return [{}, null];
  const seen = (e: { target: unknown }): void => setOn((e.target as HTMLElement).matches?.(":focus-visible") ?? false);
  return [{ onFocus: seen, onBlur: () => setOn(false) }, { outlineStyle: "solid", outlineWidth: on ? 3 : 0, outlineColor: dark ? frozen : "#ffffff", outlineOffset: 3 }];
}

type Page = { back?: boolean; busy?: boolean; head?: ReactNode; /** Something to touch on the wall itself. */ wall?: ReactNode; low: ReactNode; foot?: ReactNode; roll: SharedValue<number>; pull?: SharedValue<number>; onAir: (air: Air, scrolled: SharedValue<number>) => void; room: number };
/** The wall above, the mat with the words below it. When large type needs more, everything scrolls and the wall goes with it. With `pull` the lower part is a sheet of ice that can be drawn down. */
export function Page({ back, busy, head, wall, low, foot, roll, pull, onAir, room }: Page): ReactElement {
  const { top, bottom } = useSafeAreaInsets(), { height, fontScale } = useWindowDimensions(), nav = useNav();
  const loose = fontScale > 1.7; // at the accessibility sizes the buttons scroll with the words, or the words would have no room
  const mine = useSharedValue(0); // a covered page keeps its place, so that the world can go back to it
  const seen = useRef<{ head?: number; room?: number; foot?: number }>({});
  const tell = (): void => {
    const m = seen.current;
    if (m.head === undefined || m.room === undefined) return;
    const to = Math.min(m.head + m.room, loose ? 9999 : (m.foot ?? 9999)); // the buttons stand on the mat too, however large the type is
    onAir({ from: Math.min(head ? m.head : top + 6, to - 90), to, clear: m.head }, mine);
  };
  useEffect(tell); // what the page wants of the wall may have changed
  const scroll = useAnimatedScrollHandler({ onScroll: (e) => { mine.value = e.contentOffset.y; roll.value = e.contentOffset.y; } });
  useEffect(() => { if (pull) pull.value = 0; }, []);
  const settle = (far: number, fast: number): void => { if (pull) { if (far + fast * 0.15 > 120 && !busy && nav.back()) return; pull.value = withTiming(0, { duration: 260, easing: Easing.out(Easing.cubic) }); } };
  const pan = usePanGesture({
    activeOffsetY: 6, enabled: !!pull && !busy,
    onUpdate: (e) => { "worklet"; if (pull) pull.value = Math.max(0, e.translationY); },
    onDeactivate: (e) => { "worklet"; scheduleOnRN(settle, e.translationY, e.velocityY); },
  });
  const drawn = useAnimatedStyle(() => ({ transform: [{ translateY: pull ? pull.value : 0 }] }));
  const buttons = <Animated.View onLayout={(e) => { seen.current.foot = e.nativeEvent.layout.y - 30; tell(); }} style={[{ paddingHorizontal: 24, paddingTop: loose ? 20 : 12, paddingBottom: Math.max(bottom, 14) + 4 }, drawn]}>{foot}</Animated.View>;
  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView onScroll={scroll} scrollEventThrottle={16} contentContainerStyle={{ flexGrow: 1 }}>
        <View onLayout={(e) => { seen.current.head = e.nativeEvent.layout.height; tell(); }} style={{ paddingTop: top + (back ? 0 : 6), paddingHorizontal: 24 }}>
          {back ? <Back busy={busy} /> : null}
          {head}
        </View>
        <View onLayout={(e) => { seen.current.room = e.nativeEvent.layout.height; tell(); }} style={{ flex: 1, minHeight: height * room * (loose ? 0.85 : 1) }}>{wall}</View>
        <Animated.View style={[{ paddingTop: pull ? 34 : 50, paddingHorizontal: 24 }, drawn]}>
          {pull ? <GestureDetector gesture={pan}><View style={s.grab}><View style={s.grabber} /></View></GestureDetector> : null}
          {low}
        </Animated.View>
        {loose ? buttons : null}
      </Animated.ScrollView>
      {loose ? null : buttons}
    </View>
  );
}

function Back({ busy }: { busy?: boolean }): ReactElement {
  const nav = useNav(), [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel="Back" accessibilityState={{ disabled: !!busy }} disabled={busy} onPress={nav.back} style={({ pressed }) => [s.back, (pressed || busy) && { opacity: 0.4 }, ring]}>
      <Svg width={16} height={22}><Path d="M13 3L4 11L13 19" stroke={chalk} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
    </Pressable>
  );
}
export function Button({ label, onPress, busy, dark }: { label: string; onPress: () => void; busy?: boolean; dark?: boolean }): ReactElement {
  const [focus, ring] = useRing(dark);
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityState={{ busy: !!busy, disabled: !!busy }} disabled={busy} onPress={onPress} style={({ pressed }) => [s.button, dark && { backgroundColor: frozen }, busy && { backgroundColor: dark ? "#54717c" : "#6d4a70" }, pressed && { transform: [{ scale: 0.98 }] }, ring]}>
      <Text maxFontSizeMultiplier={1.5} style={[s.buttonText, (dark || busy) && { color: chalk }]}>{label}</Text>
    </Pressable>
  );
}
export function Quiet({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return <Pressable {...focus} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 48, justifyContent: "center", borderRadius: 24 }, pressed && { opacity: 0.5 }, ring]}><Text maxFontSizeMultiplier={1.6} style={[t.strong, { textAlign: "center" }]}>{label}</Text></Pressable>;
}
export function Row({ label, note, onPress }: { label: string; note: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.row, pressed && { backgroundColor: "#ffffff18" }, ring]}>
      <View style={{ flex: 1 }}><Text style={t.strong}>{label}</Text><Text style={t.note}>{tidy(note)}</Text></View>
      <Svg width={10} height={16}><Path d="M2 2L8 8L2 14" stroke={dust} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
    </Pressable>
  );
}

export const t = StyleSheet.create({
  title: { fontFamily: "Hold", fontSize: 29, lineHeight: 35, letterSpacing: -0.8, color: chalk },
  body: { fontFamily: "Wall", fontSize: 17, lineHeight: 23, color: chalk },
  strong: { fontFamily: "WallBold", fontSize: 17, lineHeight: 22, color: chalk },
  note: { fontFamily: "Wall", fontSize: 15, lineHeight: 20, color: dust },
});
const s = StyleSheet.create({
  back: { width: 48, height: 48, marginLeft: -14, alignItems: "center", justifyContent: "center", borderRadius: 24 },
  grab: { position: "absolute", top: -8, left: 0, right: 0, height: 44, alignItems: "center", justifyContent: "center" },
  grabber: { width: 40, height: 5, borderRadius: 3, backgroundColor: "#0c2f3d66" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 62, marginHorizontal: -10, paddingHorizontal: 10, paddingVertical: 8, borderTopWidth: 1, borderColor: "#ffffff26", borderRadius: 6 },
  button: { minHeight: 58, borderRadius: 29, backgroundColor: yellow, alignItems: "center", justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { fontFamily: "Hold", fontSize: 16.5, lineHeight: 22, color: ink, textAlign: "center" },
});
