// Segmented control you can drag: tap a segment and the thumb springs there, or grab the thumb and slide it; it squashes a
// little while held, labels change weight as it passes, and every new segment ticks. The iOS control, kept honest.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolateColor, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-drag-segments",
  name: "Segmented control with a draggable thumb",
  element: "toggles-segmented",
  feel: "Tap and the thumb springs over; press and it squashes slightly so you can slide it, labels darken as it passes and each new segment gives a selection tick",
  when: "two to five views of the same thing: day/week/month, list/map, units, filters",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "iOS 26 segmented control",
};

const OPTIONS = ["Day", "Week", "Month", "Year"];
const SLEEP: Record<string, [string, string, string]> = {
  Day: ["7 h 12 min", "Last night, in bed at 23:40", "Deep sleep 1 h 34 min, 22 % of the night"],
  Week: ["6 h 58 min", "Average, 8–14 Dec", "Shortest on Wednesday, after the late call"],
  Month: ["7 h 05 min", "Average in November", "Up 14 minutes on October"],
  Year: ["6 h 51 min", "Average in 2026", "Best month: August, on holiday"],
};
const night = "#14121f", lav = "#c9c2ff";

export default function DragSegments() {
  const insets = useSafeAreaInsets();
  const [sel, setSel] = useState(0);
  const [w, setW] = useState(0);
  const seg = w / OPTIONS.length;
  const pos = useSharedValue(0); // thumb position in segments, fractional while dragging
  const held = useSharedValue(0);
  const start = useSharedValue(0);

  const commit = (i: number) => setSel(i);
  const tick = () => Haptics.selectionAsync();
  useAnimatedReaction(() => Math.round(pos.value), (i, prev) => {
    if (prev !== null && i !== prev) { scheduleOnRN(tick); scheduleOnRN(commit, i); }
  });

  const spring = { dampingRatio: 0.8, duration: 380 };
  const moved = useSharedValue(0);
  // one pan does both jobs: a touch that barely moves is a tap on that segment, anything more drags the thumb
  const gesture = usePanGesture({
    minDistance: 0,
    onBegin: () => { held.value = withSpring(1, spring); start.value = pos.value; moved.value = 0; },
    onUpdate: (e) => {
      moved.value = Math.max(moved.value, Math.abs(e.translationX));
      if (seg && moved.value > 6) pos.value = Math.min(OPTIONS.length - 1 + 0.15, Math.max(-0.15, start.value + e.translationX / seg));
    },
    onFinalize: (e) => {
      held.value = withSpring(0, spring);
      const target = moved.value <= 6 && seg ? Math.floor(e.x / seg) : Math.round(pos.value);
      pos.value = withSpring(Math.min(OPTIONS.length - 1, Math.max(0, target)), spring);
    },
  });

  const thumb = useAnimatedStyle(() => ({
    width: seg - 4,
    transform: [{ translateX: pos.value * seg + 2 }, { scaleX: 1 + held.value * 0.06 }, { scaleY: 1 - held.value * 0.08 }],
  }));
  const [big, line, detail] = SLEEP[OPTIONS[sel]];

  return (
    <View style={{ flex: 1, backgroundColor: night, paddingTop: insets.top + 60, paddingHorizontal: 20 }}>
      <Text maxFontSizeMultiplier={1.15} style={s.h1}>Sleep</Text>
      <GestureDetector gesture={gesture}>
        <View style={s.track} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="tablist">
          {w > 0 && <Animated.View style={[s.thumb, thumb]} />}
          {OPTIONS.map((o, i) => <Label key={o} text={o} i={i} pos={pos} />)}
        </View>
      </GestureDetector>
      <Text maxFontSizeMultiplier={1.15} style={s.big}>{big}</Text>
      <Text style={s.line}>{line}</Text>
      <Text style={s.detail}>{detail}</Text>
      <Bars sel={sel} />
    </View>
  );
}

function Label({ text, i, pos }: { text: string; i: number; pos: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ color: interpolateColor(Math.min(1, Math.abs(pos.value - i)), [0, 1], [night, "#ffffffb3"]) }));
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }} accessibilityRole="tab" accessibilityLabel={text}>
      <Animated.Text maxFontSizeMultiplier={1.35} style={[s.label, style]}>{text}</Animated.Text>
    </View>
  );
}

// a quiet chart so the control has something to switch: each range has its own bars, named, in hours of sleep
const BARS: [string, number][][] = [
  [["23", 0.2], ["0", 0.8], ["1", 1], ["2", 0.9], ["3", 0.95], ["4", 0.7], ["5", 0.9], ["6", 0.8]],
  [["M", 7.0], ["T", 6.4], ["W", 5.9], ["T", 7.1], ["F", 7.2], ["S", 8.1], ["S", 7.2]],
  [["3 Nov", 7.1], ["10", 6.8], ["17", 7.4], ["24", 7.2]],
  [["J", 6.5], ["F", 6.6], ["M", 6.7], ["A", 6.9], ["M", 6.8], ["J", 7.0], ["J", 7.2], ["A", 7.4], ["S", 6.9], ["O", 6.8], ["N", 7.1], ["D", 6.9]],
];
function Bars({ sel }: { sel: number }) {
  const bars = BARS[sel], top = Math.max(...bars.map(([, v]) => v)), floor = sel ? 4 : 0;
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: bars.length > 8 ? 6 : 10, height: 210, marginTop: 36 }}>
      {bars.map(([name, v], k) => (
        <View key={k} style={{ flex: 1, height: "100%", justifyContent: "flex-end", alignItems: "center", gap: 6 }}>
          {v === top && sel > 0 && <Text maxFontSizeMultiplier={1.2} style={s.value}>{`${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, "0")}`}</Text>}
          <Animated.View style={{ width: "100%", height: ((v - floor) / (top - floor)) * 150, backgroundColor: v === top ? lav : "#ffffff26", borderRadius: 8, transitionProperty: "height", transitionDuration: 450 } as object} />
          <Text maxFontSizeMultiplier={1.2} style={s.unit}>{name}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  h1: { color: "#fff", fontSize: 34, fontWeight: "700", letterSpacing: -0.5, marginBottom: 18 },
  track: { height: 40, borderRadius: 20, backgroundColor: "#ffffff1f", flexDirection: "row" },
  thumb: { position: "absolute", top: 2, bottom: 2, borderRadius: 18, backgroundColor: lav },
  label: { fontSize: 15, fontWeight: "600" },
  big: { color: "#fff", fontSize: 52, fontWeight: "700", letterSpacing: -1.5, marginTop: 34, fontVariant: ["tabular-nums"] },
  line: { color: "#ffffffb3", fontSize: 17, marginTop: 2 },
  value: { color: lav, fontSize: 13, fontWeight: "600", fontVariant: ["tabular-nums"] },
  unit: { color: "#ffffff99", fontSize: 13, fontVariant: ["tabular-nums"] },
  detail: { color: lav, fontSize: 15, marginTop: 10 },
});
