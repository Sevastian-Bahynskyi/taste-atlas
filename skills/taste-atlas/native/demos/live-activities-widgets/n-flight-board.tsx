import { type ReactElement, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from "react-native-svg";
import Animated, {
  FadeIn,
  LinearTransition,
  useReducedMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-flight-board",
  element: "live-activities-widgets",
  name: "One flight, three lock screens",
  feel: "The plane clears the runway and carries the progress line across the route. Gate and boarding group give way to time left, then the baggage belt.",
  when: "an ongoing trip with a different decision in each phase. Expo Go preview. Ship a Live Activity with expo-widgets or a SwiftUI widget target in a development build.",
  deps: ["react-native-svg", "react-native-reanimated", "expo-haptics"],
  credit: "Flighty · https://developer.apple.com/news/?id=970ncww4",
};
const phases = ["Boarding", "In flight", "Arrived"];
const white = "#fffbf6",
  amber = "#ffcc72";
export default function Flight(): ReactElement {
  const [phase, choose] = useState(0),
    { top, bottom } = useSafeAreaInsets(),
    { width, fontScale, height } = useWindowDimensions();
  const wide = fontScale < 1.6,
    reduced = useReducedMotion(),
    progress = useSharedValue(0);
  const track = width - 110;
  const flying = useAnimatedStyle(() => ({
    transform: [
      { translateX: progress.value * track },
      { translateY: reduced ? 0 : -16 * Math.sin(progress.value * Math.PI) },
      { rotate: reduced ? "0deg" : `${-12 * Math.cos(progress.value * Math.PI)}deg` },
    ],
  }));
  const route = useAnimatedStyle(() => ({ width: progress.value * track }));
  function jump(i: number) {
    choose(i);
    progress.value = reduced ? i / 2 : withSpring(i / 2, { duration: 450, dampingRatio: 1 });
    void Haptics.selectionAsync();
  }
  const spring = reduced ? undefined : LinearTransition.springify().duration(380).dampingRatio(1);
  return (
    <View style={{ flex: 1, backgroundColor: "#101729" }}>
      <Svg
        style={StyleSheet.absoluteFill}
        height="100%"
        width="100%"
        viewBox="0 0 402 874"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <LinearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop stopColor="#0d1735" />
            <Stop offset="0.29" stopColor="#536997" />
            <Stop offset="0.46" stopColor="#ffc288" />
            <Stop offset="0.76" stopColor="#724b5e" />
            <Stop offset="1" stopColor="#251f34" />
          </LinearGradient>
        </Defs>
        <Path d="M0 0H402V874H0Z" fill="url(#sky)" />
        <Circle cx={287} cy={361} r={39} fill="#ffead2" />
        {Array.from({ length: 7 }, (_, i) => (
          <Path
            key={i}
            d={`M0 ${360 + i * 26} q62 -24 128 12 t125 -3 t160 -24 V880 H0Z`}
            fill={["#d1927c", "#bb7b70", "#926372", "#644d68", "#443a59", "#282944", "#191f34"][i]}
          />
        ))}
        <Path d="M-20 177L238 293L278 280L251 316L209 327L-20 277Z" fill="#222949" />
        <Path d="M-20 177L238 293L278 280L249 305L-20 224Z" fill="#a4a8ba" />
        <Path d="M-20 184L237 294L278 280L267 291L238 297Z" fill="#ffe5c0" />
        <Path d="M0 237L224 311M64 254L83 288M138 281L153 306" stroke="#667692" strokeWidth="1.3" />
      </Svg>
      <ScrollView
        contentContainerStyle={{
          minHeight: height,
          paddingHorizontal: 17,
          paddingTop: top + 53,
          paddingBottom: bottom + 15,
          justifyContent: "space-between",
          gap: 48,
        }}
      >
        <View style={{ alignItems: "center" }}>
          <Text maxFontSizeMultiplier={1.4} style={s.small}>
            Tuesday, 15 December
          </Text>
          <Text
            maxFontSizeMultiplier={1.1}
            style={{ color: white, fontSize: 86, fontWeight: "600", letterSpacing: -4, fontVariant: ["tabular-nums"] }}
          >
            {["15:10", "16:28", "18:05"][phase]}
          </Text>
        </View>
        <View style={{ gap: 20 }}>
          <Animated.View
            layout={spring}
            style={{ backgroundColor: "#0b1021ef", padding: 22, borderRadius: 34, borderCurve: "continuous", gap: 16 }}
          >
            <View style={{ flexDirection: wide ? "row" : "column", justifyContent: "space-between" }}>
              <Text style={s.small}>SK 721, Copenhagen to Rome</Text>
              <Text style={[s.small, { color: amber }]}>{phases[phase]}</Text>
            </View>
            <View style={{ height: 32, justifyContent: "center", marginHorizontal: 1 }}>
              <View style={{ height: 2, backgroundColor: "#687084", marginHorizontal: 15 }}>
                <Animated.View style={[{ height: 2, backgroundColor: amber }, route]} />
              </View>
              <Animated.View style={[{ position: "absolute" }, flying]}>
                <Svg width={30} height={30} viewBox="0 0 30 30">
                  <Path d="M2 9L6 13H11L7 1H11L20 13H26Q31 15 26 17H20L11 29H7L11 17H6L2 21H0L2 15L0 9Z" fill={amber} />
                </Svg>
              </Animated.View>
            </View>
            <Animated.View
              key={phase}
              entering={FadeIn.duration(190)}
              style={{ flexDirection: wide ? "row" : "column", gap: 12, justifyContent: "space-between" }}
              accessibilityLiveRegion="polite"
            >
              {[
                [
                  ["Gate", "A12"],
                  ["Group", "3"],
                ],
                [
                  ["Time left", "1h 37m"],
                  ["Arrival", "18:05"],
                ],
                [
                  ["Rome", "T1"],
                  ["Baggage belt", "08"],
                ],
              ][phase].map(([label, v], i) => (
                <View key={label} style={{ alignItems: wide && i ? "flex-end" : "flex-start" }}>
                  <Text style={s.small}>{label}</Text>
                  <Text style={s.value} maxFontSizeMultiplier={1.5}>
                    {v}
                  </Text>
                </View>
              ))}
            </Animated.View>
          </Animated.View>
          <View
            style={{
              flexDirection: wide ? "row" : "column",
              backgroundColor: "#ffffff26",
              borderRadius: 26,
              padding: 4,
            }}
          >
            {phases.map((p, i) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: phase === i }}
                onPress={() => jump(i)}
                key={p}
                style={{
                  flexGrow: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: i === phase ? white : "transparent",
                  minHeight: 48,
                  paddingVertical: 8,
                  borderRadius: 22,
                }}
              >
                <Text
                  maxFontSizeMultiplier={1.5}
                  style={{ fontWeight: "600", fontSize: 15, color: i === phase ? "#191f34" : white }}
                >
                  {p}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  small: { color: "#f2f2fa", fontSize: 15, fontWeight: "500" },
  value: { color: white, fontSize: 33, fontWeight: "600", fontVariant: ["tabular-nums"] },
});
