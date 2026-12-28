// Persistent sheet with three heights over a map: drag the top of the sheet and it follows 1:1, rubber-bands past the ends and
// on release snaps to the height a flick would reach (projected from velocity), with a light tick on each snap. The map dims
// and steps back a little only when the sheet is full. Prefer a native form sheet or TrueSheet when the design allows.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-detent-sheet",
  name: "Map sheet with three heights and flick projection",
  element: "sheets-modals",
  feel: "The sheet sticks to your finger, stretches a little past the top and bottom, and a flick carries it to the height it was heading for with a light tick; at full height the map dims behind it",
  when: "a persistent panel over a map, a player or a canvas that people raise and lower all the time",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics"],
  credit: "Apple Maps; WWDC18 Designing Fluid Interfaces (projection)",
  fullBleed: true,
};

const CAFES = [
  ["Kava Lab", "Specialty, 3 min walk", "Open until 21:00"], ["Svit Kavy", "Roastery, 6 min", "Open until 20:00"],
  ["Lviv Coffee Mine", "Classic, 8 min", "Open until 23:00"], ["Black Honey", "Filter bar, 9 min", "Opens 08:00 tomorrow"],
  ["Na Bambetli", "Café and bakery, 11 min", "Open until 19:00"], ["Vintage Coffee", "Espresso, 12 min", "Open until 22:00"],
  ["Pid Synioiu Pliashkoiu", "Bar and café, 14 min", "Open until 01:00"],
];
const paper = "#f4f1ea", ink = "#1b1d1f", accent = "#d9542b";

export default function DetentSheet() {
  const { width, height, fontScale } = useWindowDimensions();
  const stack = fontScale > 1.5; // at accessibility text sizes the opening hours move under the name
  const insets = useSafeAreaInsets();
  const SNAPS = [height - 150 - insets.bottom, height * 0.5, insets.top + 24]; // peek, half, full (as the sheet's top y)
  const top = useSharedValue(SNAPS[1]);
  const start = useSharedValue(0);
  const [full, setFull] = useState(false);
  const [fits, setFits] = useState(true); // at large text sizes the list is longer than the screen and has to scroll

  const landed = (i: number) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setFull(i === 2); };
  const drag: Parameters<typeof usePanGesture>[0] = {
    onBegin: () => { start.value = top.value; },
    onUpdate: (e) => {
      const y = start.value + e.translationY, min = SNAPS[2], max = SNAPS[0];
      top.value = y < min ? min - (min - y) * 0.2 : y > max ? max + (y - max) * 0.2 : y; // rubber band at both ends
    },
    onDeactivate: (e) => {
      const projected = top.value + e.velocityY * 0.2; // where the flick would come to rest
      let best = 0;
      SNAPS.forEach((s, i) => { if (Math.abs(s - projected) < Math.abs(SNAPS[best] - projected)) best = i; });
      top.value = withSpring(SNAPS[best], { velocity: e.velocityY, dampingRatio: 0.9, duration: 500 });
      scheduleOnRN(landed, best);
    },
  };
  const pan = usePanGesture(drag), listPan = usePanGesture(drag); // the list drags the sheet too, as long as all of it fits

  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: top.value }] }));
  const map = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(top.value, [SNAPS[2], SNAPS[1]], [0.94, 1], Extrapolation.CLAMP) }], borderRadius: interpolate(top.value, [SNAPS[2], SNAPS[1]], [24, 0], Extrapolation.CLAMP) }));
  const dim = useAnimatedStyle(() => ({ opacity: interpolate(top.value, [SNAPS[2], SNAPS[1]], [0.35, 0], Extrapolation.CLAMP) }));

  const rows = CAFES.map(([n, d, o], i) => (
        <Pressable key={n} style={({ pressed }) => [s.row, pressed && { backgroundColor: "#00000008" }]} accessibilityRole="button">
          <Text maxFontSizeMultiplier={1.35} style={s.num}>{i + 1}</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{n}</Text>
            <Text style={s.meta}>{d}</Text>
            {stack && <Text style={[s.open, { textAlign: "left", maxWidth: undefined }, o.startsWith("Opens") && { color: "#1b1d1f80" }]}>{o}</Text>}
          </View>
          {!stack && <Text style={[s.open, o.startsWith("Opens") && { color: "#1b1d1f80" }]}>{o}</Text>}
        </Pressable>
      ));

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <Animated.View style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: "#e9e4d8" }, map]}>
        <MapArt width={width} height={height} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, dim]} />

      <Animated.View style={[s.sheet, { height }, sheet]}>
        <GestureDetector gesture={pan}>
          <View style={s.grab} accessibilityRole="adjustable" accessibilityLabel="Café list. Drag to resize"
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(e) => { const i = e.nativeEvent.actionName === "increment" ? 2 : 0; top.value = withSpring(SNAPS[i]); landed(i); }}>
            <View style={s.handle} />
            <Text maxFontSizeMultiplier={1.35} style={s.h}>Coffee near Rynok Square</Text>
            <Text maxFontSizeMultiplier={1.35} style={s.sub}>7 open now, sorted by walking time</Text>
          </View>
        </GestureDetector>
        {fits
          ? <GestureDetector gesture={listPan}><View onLayout={(e) => setFits(e.nativeEvent.layout.height < height - SNAPS[2] - 90)}>{rows}</View></GestureDetector>
          : <ScrollView scrollEnabled={full} onScrollEndDrag={(e) => { if (e.nativeEvent.contentOffset.y < -40) { top.value = withSpring(SNAPS[1]); landed(1); } }} contentContainerStyle={{ paddingBottom: 200 }}>{rows}</ScrollView>}
      </Animated.View>
    </View>
  );
}

// a drawn stand-in map (streets, river, numbered pins): use the real map component in an app
function MapArt({ width, height }: { width: number; height: number }) {
  const pins = [[0.52, 0.30], [0.30, 0.22], [0.70, 0.40], [0.22, 0.45], [0.80, 0.18], [0.44, 0.52], [0.62, 0.12]];
  return (
    <Svg width={width} height={height}>
      <Path d={`M-20 ${height * 0.62} C ${width * 0.3} ${height * 0.5}, ${width * 0.6} ${height * 0.75}, ${width + 20} ${height * 0.58}`} stroke="#b9d3dc" strokeWidth={34} fill="none" />
      {Array.from({ length: 9 }, (_, i) => <Path key={`h${i}`} d={`M0 ${40 + i * 70} L${width} ${20 + i * 74}`} stroke="#fff" strokeWidth={i % 3 ? 6 : 11} />)}
      {Array.from({ length: 7 }, (_, i) => <Path key={`v${i}`} d={`M${i * 66 - 10} 0 L${i * 70 + 30} ${height}`} stroke="#fff" strokeWidth={i % 2 ? 6 : 10} />)}
      <Path d={`M${width * 0.38} ${height * 0.27} h70 v50 h-70 Z`} fill="#d9d2c0" />
      <SvgText x={width * 0.38 + 4} y={height * 0.27 + 66} fontSize={12} fontWeight="600" fill="#6b6457">Rynok Square</SvgText>
      {pins.map(([x, y], i) => (
        <Circle key={i} cx={x * width} cy={y * height} r={13} fill={accent} stroke="#fff" strokeWidth={2.5} />
      ))}
      {pins.map(([x, y], i) => <SvgText key={`t${i}`} x={x * width} y={y * height + 4} fontSize={12} fontWeight="700" fill="#fff" textAnchor="middle">{i + 1}</SvgText>)}
    </Svg>
  );
}

const s = StyleSheet.create({
  sheet: { position: "absolute", left: 0, right: 0, top: 0, backgroundColor: paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderCurve: "continuous", boxShadow: "0 -6px 30px rgba(0,0,0,0.15)" },
  grab: { paddingTop: 8, paddingHorizontal: 20, paddingBottom: 12 },
  handle: { alignSelf: "center", width: 38, height: 5, borderRadius: 3, backgroundColor: "#1b1d1f33", marginBottom: 12 },
  h: { color: ink, fontSize: 22, fontWeight: "700", letterSpacing: -0.3 },
  sub: { color: "#1b1d1f99", fontSize: 14, marginTop: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#1b1d1f1f" },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: accent, color: "#fff", fontSize: 12, fontWeight: "700", textAlign: "center", lineHeight: 24, overflow: "hidden" },
  name: { color: ink, fontSize: 17, fontWeight: "600" },
  meta: { color: "#1b1d1f99", fontSize: 14, marginTop: 1 },
  open: { color: "#2e7d4f", fontSize: 13, fontWeight: "500", maxWidth: 110, textAlign: "right" },
});
