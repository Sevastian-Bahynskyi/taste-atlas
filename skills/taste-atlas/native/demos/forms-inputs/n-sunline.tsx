import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";

export const meta = {
  id: "n-sunline",
  name: "Set a reminder by moving the sun",
  element: "forms-inputs",
  feel: "Slide along a day of sunlight. A white block throws its shadow away from your finger and the light changes as it crosses noon.",
  when: "photo reminders and other times chosen in relation to daylight, with a sample day and local preview here",
  deps: [
    "react-native-svg",
    "react-native-reanimated",
    "react-native-gesture-handler",
    "react-native-worklets",
    "expo-haptics",
  ],
  credit: "Sunlitt https://refero.design/apps/113",
};

const Shadow = Animated.createAnimatedComponent(Path);
const roundTime = (step: number): string => {
  const min = 360 + step * 5;
  return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
};
const range = 144;

export default function Sunline(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [step, setStep] = useState(24);
  const [saved, setSaved] = useState<number | null>(null);
  const size = Math.min(width, 510);
  const time = useSharedValue(24);
  const before = useSharedValue(24);
  const hold = useSharedValue(0);
  const reduced = useReducedMotion();
  const update = (n: number, tick: boolean): void => {
    setStep(n);
    if (tick) void Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => Math.round(time.value),
    (n, prev) => {
      if (prev !== null && n !== prev) scheduleOnRN(update, n, Math.floor(n / 12) !== Math.floor(prev / 12));
    },
  );
  const drag = usePanGesture({
    activeOffsetX: [-3, 3],
    onBegin: () => {
      before.value = time.value;
    },
    onActivate: () => {
      hold.value = withSpring(1, { duration: 300, dampingRatio: 0.85 });
    },
    onUpdate: (e) => {
      time.value = Math.max(0, Math.min(range, before.value + (e.translationX * range) / (size * 0.8)));
    },
    onFinalize: (e) => {
      hold.value = withSpring(0, { duration: 360, dampingRatio: 0.85 });
      time.value = e.canceled ? before.value : Math.round(time.value);
    },
  });
  const sun = useAnimatedStyle(() => {
    const t = time.value / range;
    return {
      transform: [
        { translateX: size * (0.1 + 0.8 * t) - 90 },
        { translateY: size * (0.63 - 0.43 * Math.sin(Math.PI * t)) - 90 },
        { scale: reduced ? 1 : 1 + hold.value * 0.17 },
      ],
    };
  });
  const shadow = useAnimatedProps(() => {
    const t = time.value / range;
    const dx = (0.5 - t) * 480,
      dy = 60 + 45 * Math.sin(t * Math.PI);
    return { d: `M141 259 L${141 + dx} ${259 + dy} l39 39 39 -39 L219 259 Z` };
  });
  const dusk = useAnimatedStyle(() => ({ opacity: Math.max(0, (time.value / range) * 2 - 1) }));
  const noon = useAnimatedStyle(() => ({ opacity: Math.sin((time.value / range) * Math.PI) }));
  return (
    <View style={{ flex: 1, backgroundColor: "#ffdc76" }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#ff9867" }, dusk]} />
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#d4efe9" }, noon]} />
      <Svg style={StyleSheet.absoluteFill} height="100%" width="100%">
        <Defs>
          <LinearGradient id="sky" x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor="#79b5d5" />
            <Stop offset="0.54" stopColor="#f4f0e2" stopOpacity=".14" />
            <Stop offset="1" stopColor="#fae7b6" stopOpacity=".86" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          paddingTop: top + 58,
          paddingBottom: bottom + 15,
          justifyContent: "space-between",
        }}
      >
        <View style={{ alignItems: "center", paddingHorizontal: 22 }}>
          <Text style={s.kicker}>COPENHAGEN / PHOTO PLAN</Text>
          <Text maxFontSizeMultiplier={1.2} style={s.time}>
            {roundTime(step)}
          </Text>
        </View>
        <GestureDetector gesture={drag}>
          <View
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel="Photo reminder time"
            accessibilityValue={{ text: roundTime(step) }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={({ nativeEvent }) => {
              time.value = Math.min(range, Math.max(0, step + (nativeEvent.actionName === "increment" ? 1 : -1)));
            }}
            style={{ width: size, height: size }}
          >
            <Svg width={size} height={size} viewBox="0 0 360 360">
              <Defs>
                <LinearGradient id="pearl" x1="0" x2="0.9" y1="0.1" y2="0.75">
                  <Stop offset="0" stopColor="#c6c7d0" />
                  <Stop offset="0.18" stopColor="#ffffff" />
                  <Stop offset="0.8" stopColor="#f3f2ef" />
                  <Stop offset="1" stopColor="#d2c9bd" />
                </LinearGradient>
                <LinearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
                  <Stop offset="0" stopColor="#2d3440" stopOpacity=".67" />
                  <Stop offset="1" stopColor="#2d3440" stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Path
                d="M36 227C132 20 228 20 324 227"
                stroke="#313d46"
                opacity=".6"
                strokeDasharray="1 5"
                strokeWidth="1.5"
                fill="none"
              />
              {Array.from({ length: 13 }, (_, i) => (
                <Circle
                  key={i}
                  cx={36 + i * 24}
                  cy={227 - 154.8 * Math.sin((i * Math.PI) / 12)}
                  r={i % 3 === 0 ? 2.8 : 1.55}
                  fill="#303941"
                />
              ))}
              <Shadow animatedProps={shadow} fill="url(#shade)" />
              <G rotation={45} origin="180,259">
                <Rect x="145" y="226" width="72" height="72" rx="17" fill="#80796a" opacity=".6" />
                <Rect
                  x="144"
                  y="223"
                  width="72"
                  height="72"
                  rx="17"
                  fill="url(#pearl)"
                  stroke="#fffdf4"
                  strokeWidth={2}
                />
              </G>
            </Svg>
            <Animated.View pointerEvents="none" style={[s.sun, sun]}>
              <Svg width={180} height={180}>
                <Defs>
                  <RadialGradient id="halo">
                    <Stop offset="0.19" stopColor="#fffae5" />
                    <Stop offset="0.52" stopColor="#ffdd6b" stopOpacity=".44" />
                    <Stop offset="1" stopColor="#feca59" stopOpacity="0" />
                  </RadialGradient>
                </Defs>
                <Circle cx="90" cy="90" r="90" fill="url(#halo)" />
                <Circle cx="90" cy="90" r="22" fill="#fffdf4" />
              </Svg>
            </Animated.View>
            <View style={s.labels}>
              <Text maxFontSizeMultiplier={1.35} style={s.tag}>
                Rise · 06:00
              </Text>
              <Text maxFontSizeMultiplier={1.35} style={s.tag}>
                Set · 18:00
              </Text>
            </View>
          </View>
        </GestureDetector>
        <View style={{ paddingHorizontal: 22, gap: 16, width: "100%" }}>
          <Text style={s.help} accessibilityLiveRegion="polite">
            {saved === step ? "Saved for this preview." : "Slide across the sky to choose a time."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setSaved(saved === step ? null : step);
              void Haptics.selectionAsync();
            }}
            style={({ pressed }) => [s.action, { opacity: pressed ? 0.77 : 1 }]}
          >
            <Text
              style={{ fontWeight: "600", color: "#fff", fontSize: fontScale > 1.5 ? 16 : 18, textAlign: "center" }}
            >
              {saved === step ? "Clear reminder" : "Save " + roundTime(step)}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { color: "#172f39", fontSize: 12, letterSpacing: 1.7, fontWeight: "700", textAlign: "center" },
  time: { fontSize: 82, fontWeight: "400", letterSpacing: -5, color: "#172f39", fontVariant: ["tabular-nums"] },
  sun: { position: "absolute", top: 0, left: 0, width: 180, height: 180 },
  labels: {
    position: "absolute",
    top: "77%",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tag: { fontWeight: "600", fontSize: 13, color: "#26383f" },
  help: { fontSize: 16, textAlign: "center", color: "#233137" },
  action: {
    paddingVertical: 19,
    paddingHorizontal: 18,
    borderRadius: 35,
    backgroundColor: "#182e34",
    alignItems: "center",
  },
});
