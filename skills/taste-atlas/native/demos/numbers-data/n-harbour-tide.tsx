import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient as Paint, Path, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-harbour-tide",
  name: "Harbour tide table",
  element: "numbers-data",
  feel: "A sailboat rides the wave as you change the horizon. Scrub to the next crest and feel a tick at each hour.",
  when: "A time series where the shape and the exact reading both matter. Sample tide data.",
  deps: [
    "react-native-svg",
    "react-native-reanimated",
    "react-native-worklets",
    "react-native-gesture-handler",
    "expo-linear-gradient",
    "expo-haptics",
  ],
  credit:
    "Tide Guide https://developer.apple.com/videos/play/meet-with-apple/257/ and Rainbow chart morph https://www.youtube.com/watch?v=xeLdmn3se1I",
};

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ranges = [12, 24, 48];
const samples = [
  2.4, 2.7, 3.8, 5.1, 6.1, 6.7, 7.1, 6.8, 6, 5.1, 4, 3.3, 2.8, 2.6, 3.1, 4, 5.3, 6.4, 7, 7.2, 6.8, 6, 4.9, 3.7, 3, 2.5,
  2.4, 3.1, 4.5, 5.8, 6.6, 7, 6.9, 6.2, 5.2, 4, 3, 2.6, 2.8, 3.6, 4.9, 6.1, 7, 7.4, 7.1, 6.2, 5, 3.9, 3.1,
];
const points = 100;
function height(hour: number): number {
  const i = Math.floor(hour);
  const a = samples[i],
    b = samples[i + 1] ?? a;
  const c = (b - (samples[i - 1] ?? a)) / 2;
  const d = ((samples[i + 2] ?? b) - a) / 2;
  const u = hour - i;
  return a + u * (c + u * (3 * (b - a) - 2 * c - d + u * (c + d - 2 * (b - a))));
}
const paths = ranges.map((n) => Array.from({ length: points }, (_, i) => 272 - height((i * n) / (points - 1)) * 26));
function time(i: number): string {
  return String(i % 24).padStart(2, "0") + ":00";
}
function Yacht(): ReactElement {
  return (
    <Svg width={42} height={46} viewBox="0 0 42 46">
      <Path d="M22 1V37H3Z" fill="#ffb05b" />
      <Path d="M25 10Q33 20 39 37H25Z M1 39H42L34 45H9Z" fill="#fcf5e5" />
      <Path d="M25 1L35 4L25 6Z" fill="#ff8250" />
    </Svg>
  );
}

export default function HarbourTide(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height: screenHeight, fontScale } = useWindowDimensions();
  const [range, setRange] = useState(1);
  const [hour, setHour] = useState(9);
  const reduced = useReducedMotion();
  const y = useSharedValue(paths[1]);
  const selected = useSharedValue(9);
  const horizon = useSharedValue(24);
  const x = useDerivedValue(() => selected.value / horizon.value);
  const wave = useDerivedValue(() => {
    let path = "";
    for (let i = 0; i < points; i++) path += (i ? "L" : "M") + (width * i) / (points - 1) + " " + y.value[i];
    return path;
  });
  const line = useAnimatedProps(() => ({ d: wave.value }));
  const fill = useAnimatedProps(() => ({ d: wave.value + "L" + width + " 280H0Z" }));
  const rider = useAnimatedStyle(() => {
    const k = x.value * (points - 1);
    const i = Math.min(points - 2, Math.floor(k));
    const a = y.value[i],
      b = y.value[i + 1];
    const tilt = reduced ? 0 : Math.atan2(b - a, width / (points - 1)) * 0.35;
    return {
      transform: [{ translateX: x.value * width }, { translateY: a + (b - a) * (k - i) }, { rotate: tilt + "rad" }],
    };
  });
  const guide = useAnimatedStyle(() => ({ transform: [{ translateX: width * x.value }] }));
  const record = (value: number): void => {
    setHour(value);
    void Haptics.selectionAsync();
  };
  const scrub = (px: number): void => {
    "worklet";
    const next = Math.max(0, Math.min(horizon.value, Math.round((px / width) * horizon.value)));
    if (selected.value !== next) {
      selected.value = next;
      scheduleOnRN(record, next);
    }
  };
  const pan = usePanGesture({ minDistance: 0, onActivate: (e) => scrub(e.x), onUpdate: (e) => scrub(e.x) });
  const selectRange = (index: number): void => {
    if (index === range) return;
    const next = Math.round((hour / ranges[range]) * ranges[index]);
    selected.value = next;
    horizon.value = ranges[index];
    y.value = reduced ? paths[index] : withTiming(paths[index], { duration: 450, easing: Easing.inOut(Easing.cubic) });
    setRange(index);
    record(next);
  };
  const values = samples.slice(0, ranges[range] + 1);
  const low = Math.min(...values),
    high = Math.max(...values);
  const state =
    samples[hour] === low
      ? "Low tide"
      : samples[hour] === high
        ? "High tide"
        : samples[hour] > samples[hour - 1]
          ? "Rising tide"
          : "Falling tide";
  const label = ["Tue 15", "Wed 16", "Thu 17"][Math.floor(hour / 24)] + " Dec  ·  " + time(hour);

  return (
    <LinearGradient style={{ flex: 1 }} colors={["#081630", "#103956", "#071b32"]}>
      <ScrollView contentContainerStyle={{ minHeight: screenHeight, paddingTop: top + 55, paddingBottom: bottom + 20 }}>
        <Text style={s.kicker}>LE HAVRE / TIDE TABLE</Text>
        <View style={s.readout}>
          <Text style={s.number} maxFontSizeMultiplier={1.15}>
            {samples[hour].toFixed(1)}
            <Text style={s.unit}> m</Text>
          </Text>
          <Text style={s.status}>{state}</Text>
          <Text style={s.label}>{label}</Text>
        </View>
        <GestureDetector gesture={pan}>
          <Animated.View
            style={{ height: 280, marginVertical: 6 }}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Tide height by hour"
            accessibilityValue={{
              min: 0,
              max: ranges[range],
              now: hour,
              text: label + ", " + samples[hour] + " metres",
            }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(e) => {
              const next = Math.max(
                0,
                Math.min(ranges[range], hour + (e.nativeEvent.actionName === "increment" ? 1 : -1)),
              );
              if (next !== hour) {
                selected.value = next;
                record(next);
              }
            }}
          >
            <Svg width={width} height={280}>
              <Defs>
                <Paint id="water" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0" stopColor="#31cee0" />
                  <Stop offset="0.54" stopColor="#1186be" />
                  <Stop offset="1" stopColor="#046fa7" stopOpacity="0" />
                </Paint>
              </Defs>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Path
                  key={i}
                  d={"M" + (width * i) / 8 + " 31v215"}
                  stroke="#d3faff"
                  strokeOpacity={0.17}
                  strokeDasharray="2 5"
                />
              ))}
              <AnimatedPath animatedProps={fill} fill="url(#water)" />
              {[0, 7, 16, 28, 43, 62].map((n, i) => (
                <AnimatedPath
                  key={n}
                  animatedProps={line}
                  fill="none"
                  stroke="#bafcff"
                  strokeOpacity={i ? 0.4 / i : 1}
                  strokeWidth={i ? 1 : 2}
                  translateY={n}
                />
              ))}
            </Svg>
            <Animated.View style={[s.stem, guide]} />
            <Animated.View style={[s.boat, rider]}>
              <Yacht />
            </Animated.View>
            <View style={s.axis}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Text style={s.axisText} key={i} maxFontSizeMultiplier={1.2}>
                  {time((ranges[range] * i) / 4)}
                </Text>
              ))}
            </View>
          </Animated.View>
        </GestureDetector>
        <View style={s.selector}>
          {ranges.map((n, i) => (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityState={{ selected: range === i }}
              onPress={() => selectRange(i)}
              style={[s.button, range === i && { backgroundColor: "#d8f6f7" }]}
            >
              <Text style={[s.choice, range === i && { color: "#061f35" }]} maxFontSizeMultiplier={1.4}>
                {n} hr
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={[s.limits, fontScale > 1.5 && { flexDirection: "column" }]}>
          <Text style={s.label}>Low {low.toFixed(1)} m</Text>
          <Text style={s.label}>High {high.toFixed(1)} m</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
const s = StyleSheet.create({
  kicker: {
    color: "#a3ccdd",
    fontSize: 12,
    letterSpacing: 2,
    textAlign: "center",
    fontWeight: "600",
    marginHorizontal: 20,
  },
  readout: { alignItems: "center", marginTop: 20, paddingHorizontal: 20, flexGrow: 1, justifyContent: "center" },
  number: { fontWeight: "600", fontVariant: ["tabular-nums"], color: "white", fontSize: 82, letterSpacing: -4 },
  unit: { fontSize: 44, letterSpacing: -1 },
  status: { fontWeight: "600", fontSize: 23, color: "#fff", textAlign: "center", marginBottom: 6 },
  label: { color: "#b6d8e6", fontVariant: ["tabular-nums"], fontSize: 16, textAlign: "center" },
  stem: { position: "absolute", top: 12, bottom: 32, width: 1, backgroundColor: "#fff8" },
  boat: { position: "absolute", top: -46, left: -21, transformOrigin: "bottom" },
  axis: { position: "absolute", bottom: 0, left: 13, right: 13, flexDirection: "row", justifyContent: "space-between" },
  axisText: { fontSize: 12, fontVariant: ["tabular-nums"], color: "#b6d8e6" },
  selector: {
    marginHorizontal: 24,
    marginTop: 23,
    flexDirection: "row",
    borderRadius: 30,
    padding: 4,
    backgroundColor: "#0004",
  },
  button: { flex: 1, minHeight: 44, borderRadius: 24, justifyContent: "center", alignItems: "center" },
  choice: { color: "#e4faff", fontSize: 16, fontWeight: "600" },
  limits: { marginTop: 24, marginHorizontal: 40, flexDirection: "row", justifyContent: "space-between", gap: 10 },
});
