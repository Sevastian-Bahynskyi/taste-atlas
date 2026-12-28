import { type ReactElement, useState } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Defs, RadialGradient, Stop, Circle } from "react-native-svg";
import Animated, {
  type SharedValue,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  useAnimatedReaction,
  useReducedMotion,
  interpolate,
  cancelAnimation,
  Easing,
  ReduceMotion,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-windup",
  element: "haptics-sound",
  name: "Catch the morning sun",
  feel: "Light gathers into a heavy sun as you hold. Release early and the rays rewind. Finish and a check lands with a burst.",
  when: "an occasional daily completion with a deliberate hold and an accessible tap path",
  deps: ["react-native-svg", "expo-haptics", "react-native-reanimated", "react-native-worklets"],
  credit: "(Not Boring) Habits · https://notbor.ing/words/the-most-satisfying-checkbox",
};
const gold = "#ffb823",
  bg = "#18141e";
function Ray({ i, progress, r }: { i: number; progress: SharedValue<number>; r: number }): ReactElement {
  const angle = (i * Math.PI) / 12;
  const l = r * (i % 3 === 0 ? 0.34 : 0.18);
  const motion = useAnimatedStyle(() => {
    const p = progress.value;
    const d = interpolate(
      p,
      [0, 0.36, 0.95, 1, 1.3, 2],
      [r * (0.75 + 0.17 * Math.sin(i * 9)), 0.79 * r, 0.53 * r, 0.5 * r, 1.03 * r, 0.81 * r],
    );
    return {
      opacity: interpolate(p, [0, 0.8, 1, 1.2, 2], [0.54, 1, 0.25, 1, 0.84]),
      transform: [
        { translateX: Math.sin(angle) * d },
        { translateY: -Math.cos(angle) * d },
        { rotate: `${angle}rad` },
        { scaleY: interpolate(p, [0, 0.85, 1, 1.3, 2], [0.42, 0.97, 0.05, 1.9, 0.65]) },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: i % 3 === 0 ? 10 : 4,
          height: l,
          backgroundColor: i % 3 === 0 ? gold : i % 2 ? "#ff6745" : "#fff7dd",
          borderRadius: 8,
        },
        motion,
      ]}
    />
  );
}
export default function Windup(): ReactElement {
  const { width } = useWindowDimensions(),
    { top, bottom } = useSafeAreaInsets();
  const [done, mark] = useState(false),
    [holding, hold] = useState(false);
  const t = useSharedValue(0),
    still = useSharedValue(0),
    reduced = useReducedMotion(),
    r = Math.min((width - 36) / 2, 197);
  const tick = () => {
    void Haptics.selectionAsync();
  };
  const finish = () => {
    mark(true);
    hold(false);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };
  useAnimatedReaction(
    () => Math.floor(t.value * 4),
    (now, prev) => {
      if (prev !== null && now > prev && now < 4) scheduleOnRN(tick);
    },
  );
  const sun = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : interpolate(t.value, [0, 0.85, 1, 1.22, 2], [0.71, 0.98, 0.85, 1.24, 1]) }],
  }));
  const check = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [1, 1.12], [0, 1], "clamp"),
    transform: [{ scale: reduced ? 1 : interpolate(t.value, [1, 1.3, 2], [0.1, 1.25, 1], "clamp") }],
  }));
  const plus = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.7, 1], [1, 0.55, 0], "clamp"),
    transform: [{ scale: reduced ? 1 : interpolate(t.value, [0, 1], [1, 0.4], "clamp") }], // it shrinks into the sun: turned, it would read as a cross
  }));
  function begin() {
    if (done || t.value >= 1) return;
    hold(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    t.value = withTiming(
      1,
      { duration: 930, easing: Easing.in(Easing.quad), reduceMotion: ReduceMotion.Never },
      (complete) => {
        if (!complete) return;
        scheduleOnRN(finish);
        t.value = reduced ? 2 : withTiming(2, { duration: 520, easing: Easing.out(Easing.cubic) });
      },
    );
  }
  function release() {
    hold(false);
    if (t.value < 1) {
      cancelAnimation(t);
      t.value = withSpring(0, { duration: 320, dampingRatio: 1 });
    }
  }
  function toggle() {
    cancelAnimation(t);
    if (done) {
      t.value = 0;
      mark(false);
    } else {
      t.value = 2;
      finish();
    }
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: top + 53,
        paddingBottom: bottom + 22,
        alignItems: "center",
        justifyContent: "space-between",
        gap: 18,
      }}
    >
      <View style={{ alignItems: "center", gap: 8 }}>
        <Text
          style={{
            textAlign: "center",
            paddingHorizontal: 14,
            fontWeight: "600",
            color: gold,
            fontSize: 14,
            letterSpacing: 2,
          }}
        >
          MORNING WALK
        </Text>
        <Text
          maxFontSizeMultiplier={1.4}
          style={{ color: "#fff9df", fontSize: 47, fontWeight: "800", letterSpacing: -2 }}
        >
          20 minutes
        </Text>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel="Morning walk"
        accessibilityState={{ checked: done }}
        accessibilityActions={[{ name: "activate", label: done ? "Undo walk" : "Complete walk" }]}
        onAccessibilityAction={toggle}
        onPressIn={begin}
        onPressOut={release}
        style={{ width: r * 2, height: r * 2, alignItems: "center", justifyContent: "center" }}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <Ray i={i} key={i} progress={reduced ? still : t} r={r} />
        ))}
        <Animated.View style={[{ alignItems: "center", justifyContent: "center" }, sun]}>
          <Svg width={r * 1.25} height={r * 1.25} viewBox="0 0 220 220">
            <Defs>
              <RadialGradient id="fire" cx="37%" cy="28%" r="74%">
                <Stop offset="0" stopColor="#fffbb5" />
                <Stop offset="0.62" stopColor={gold} />
                <Stop offset="0.92" stopColor="#ff6a1e" />
                <Stop offset="1" stopColor="#fe9f22" />
              </RadialGradient>
            </Defs>
            <Circle cx="110" cy="110" r="106" fill="url(#fire)" />
            <Path d="M37 67Q53 32 91 23" stroke="#fffce1" strokeWidth={8} strokeLinecap="round" fill="none" />
          </Svg>
          <Animated.View style={[{ position: "absolute" }, plus]}>
            <Svg width={72} height={72}>
              <Path d="M36 8V64M8 36H64" stroke={bg} strokeWidth={15} strokeLinecap="round" />
            </Svg>
          </Animated.View>
          <Animated.View style={[{ position: "absolute" }, check]}>
            <Svg width={124} height={124}>
              <Path
                d="M16 65L50 95L108 29"
                stroke={bg}
                fill="none"
                strokeWidth={24}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>
        </Animated.View>
      </Pressable>
      <View style={{ alignItems: "center", paddingHorizontal: 15 }}>
        <Text
          accessibilityLiveRegion="polite"
          style={{ fontSize: 19, textAlign: "center", fontWeight: "600", color: "white" }}
        >
          {done ? "That was walk 18 of 60" : holding ? "Keep holding" : "Hold the sun to finish"}
        </Text>
        <Pressable accessibilityRole="button" onPress={toggle} style={{ minWidth: 50, minHeight: 50, justifyContent: "center" }}>
          <Text style={{ fontSize: 16, textAlign: "center", color: "#dfcdc4", textDecorationLine: "underline" }}>
            {done ? "Undo" : "Mark complete"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
