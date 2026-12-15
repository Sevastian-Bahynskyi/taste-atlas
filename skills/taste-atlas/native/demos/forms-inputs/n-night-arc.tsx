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
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";

export const meta = {
  id: "n-night-arc",
  name: "One arc for the whole night",
  element: "forms-inputs",
  feel: "Drag the moon past midnight or move the sun around to morning. The violet arc links them, and each quarter hour clicks into the duration at its centre.",
  when: "bedtime, quiet hours or an interval crossing midnight",
  deps: [
    "react-native-svg",
    "react-native-gesture-handler",
    "react-native-reanimated",
    "react-native-worklets",
    "expo-haptics",
  ],
  credit: "Loóna sleep schedule https://refero.design/apps/11",
};

const tau = 2 * Math.PI;
const violet = "#c198ff",
  amber = "#ffbe72";
const Arc = Animated.createAnimatedComponent(Path);
const clock = (value: number): string =>
  String(Math.floor(((value + 96) % 96) / 4)).padStart(2, "0") + ":" + String(((value + 96) % 4) * 15).padStart(2, "0");
const clamp = (x: number, lo: number, hi: number): number => {
  "worklet";
  return Math.min(hi, Math.max(lo, x));
};

type HandleProps = {
  idx: number;
  value: SharedValue<number>;
  held: SharedValue<number>;
  time: number;
  size: number;
  step: (delta: number) => void;
};

function Handle({ idx, value, held, time, size, step }: HandleProps): ReactElement {
  const reduce = useReducedMotion();
  const style = useAnimatedStyle(() => {
    const angle = (value.value / 96) * tau;
    return {
      transform: [
        { translateX: size * (0.5 + 0.405 * Math.sin(angle)) - 24 },
        { translateY: size * (0.5 - 0.405 * Math.cos(angle)) - 24 },
        { scale: reduce ? 1 : withSpring(held.value === idx ? 1.18 : 1, { duration: 300, dampingRatio: 0.85 }) },
      ],
    };
  });
  return (
    <Animated.View
      style={[s.knob, style, { backgroundColor: idx ? amber : violet }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={idx ? "Wake time" : "Bedtime"}
      accessibilityValue={{ text: clock(time) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }) => step(nativeEvent.actionName === "increment" ? 1 : -1)}
    >
      <Svg width={26} height={26} viewBox="0 0 26 26">
        {idx ? (
          <G stroke="#342040" strokeWidth="2" strokeLinecap="round">
            <Circle cx="13" cy="13" r="5" fill="#342040" />
            {Array.from({ length: 8 }, (_, i) => (
              <Path key={i} d="M13 1v3" rotation={i * 45} origin="13,13" />
            ))}
          </G>
        ) : (
          <Path fill="#342040" d="M14 2A11 11 0 1 0 24 16A10 10 0 0 1 14 2" />
        )}
      </Svg>
    </Animated.View>
  );
}

export default function NightArc(): ReactElement {
  const { width, fontScale } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const size = Math.min(width - 26, 430);
  const bed = useSharedValue(-6),
    rise = useSharedValue(30),
    held = useSharedValue(-1),
    before = useSharedValue(0);
  const [[start, end], setTimes] = useState([-6, 30]);
  const [saved, setSaved] = useState("");
  const duration = (end - start) * 15;
  const summary = clock(start) + " to " + clock(end);
  const sync = (a: number, b: number): void => {
    setTimes([a, b]);
    void Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => [Math.round(bed.value), Math.round(rise.value)],
    ([a, b], prev) => {
      if (prev && (prev[0] !== a || prev[1] !== b)) scheduleOnRN(sync, a, b);
    },
  );
  const drag = usePanGesture({
    minDistance: 0,
    onActivate: (e) => {
      const x = e.x / size - 0.5,
        y = e.y / size - 0.5;
      const d = (t: number): number =>
        Math.hypot(x - 0.405 * Math.sin((t * tau) / 96), y + 0.405 * Math.cos((t * tau) / 96));
      const a = d(bed.value),
        b = d(rise.value);
      held.value = Math.min(a, b) < 0.12 ? (a < b ? 0 : 1) : -1;
      before.value = held.value === 0 ? bed.value : rise.value;
    },
    onUpdate: (e) => {
      if (held.value < 0) return;
      const a = (Math.atan2(e.x - size / 2, size / 2 - e.y) * 96) / tau;
      const old = held.value === 0 ? bed.value : rise.value;
      const value = a + 96 * Math.round((old - a) / 96);
      if (held.value === 0) bed.value = clamp(value, rise.value - 64, rise.value - 6);
      else rise.value = clamp(value, bed.value + 6, bed.value + 64);
    },
    onFinalize: (e) => {
      if (held.value < 0) return;
      const target = held.value === 0 ? bed : rise;
      target.value = withSpring(e.canceled ? before.value : Math.round(target.value), {
        dampingRatio: 1,
        duration: 300,
      });
      held.value = -1;
    },
  });
  const arc = useAnimatedProps(() => {
    const a = (bed.value * tau) / 96,
      b = (rise.value * tau) / 96;
    return {
      d: `M${180 + 145.8 * Math.sin(a)} ${180 - 145.8 * Math.cos(a)} A145.8 145.8 0 ${b - a > Math.PI ? 1 : 0} 1 ${180 + 145.8 * Math.sin(b)} ${180 - 145.8 * Math.cos(b)}`,
    };
  });
  return (
    <View style={{ flex: 1, backgroundColor: "#100e20" }}>
      <Svg style={StyleSheet.absoluteFill} height="100%" width="100%">
        <Defs>
          <RadialGradient id="twilight" cx="70%" cy="15%" r="62%">
            <Stop offset="0" stopColor="#422e69" />
            <Stop offset="1" stopColor="#100e20" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#twilight)" />
        {Array.from({ length: 60 }, (_, i) => (
          <Circle
            key={i}
            cx={(i * 367) % width}
            cy={(i * 67) % 272}
            r={i % 5 === 0 ? 1.4 : 0.75}
            fill={violet}
            opacity={0.24 + (i % 7) * 0.07}
          />
        ))}
      </Svg>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: top + 54,
          paddingBottom: bottom + 15,
          justifyContent: "space-between",
          alignItems: "center",
          gap: 18,
        }}
      >
        <Text style={s.title}>Sleep schedule</Text>
        <View
          style={{
            width: "100%",
            flexDirection: fontScale > 1.6 ? "column" : "row",
            gap: 14,
            justifyContent: "space-evenly",
          }}
        >
          {[start, end].map((t, i) => (
            <View key={i} style={{ alignItems: "center", gap: 4 }}>
              <Text style={{ color: i ? amber : violet, fontSize: 16 }}>{i ? "Wake up" : "Bedtime"}</Text>
              <Text maxFontSizeMultiplier={1.35} style={s.value}>
                {clock(t)}
              </Text>
            </View>
          ))}
        </View>
        <GestureDetector gesture={drag}>
          <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
            <Svg width={size} height={size} viewBox="0 0 360 360" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="nightline" x1="0%" x2="95%" y1="0%" y2="100%">
                  <Stop offset="0" stopColor="#8446e8" />
                  <Stop offset="0.65" stopColor="#cc78d9" />
                  <Stop offset="1" stopColor={amber} />
                </LinearGradient>
              </Defs>
              <Circle cx="180" cy="180" r="145.8" stroke="#302740" strokeWidth="44" fill="none" />
              <Arc animatedProps={arc} stroke="url(#nightline)" strokeLinecap="round" strokeWidth="40" fill="none" />
              {Array.from({ length: 96 }, (_, i) => (
                <Path
                  key={i}
                  rotation={i * 3.75}
                  origin="180,180"
                  d={i % 4 ? "M180 64v4" : "M180 64v10"}
                  stroke={i % 4 ? "#564568" : "#c3abdc"}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              ))}
              {Array.from({ length: 24 }, (_, i) => (
                <Circle
                  key={i}
                  cx={180 + 145.8 * Math.sin((i * tau) / 24)}
                  cy={180 - 145.8 * Math.cos((i * tau) / 24)}
                  r={2}
                  fill="white"
                  opacity=".34"
                />
              ))}
            </Svg>
            {["00", "06", "12", "18"].map((t, i) => (
              <Text
                key={t}
                maxFontSizeMultiplier={1}
                style={[
                  s.hour,
                  {
                    left: size * (0.5 + 0.25 * Math.sin((i * tau) / 4)) - 12,
                    top: size * (0.5 - 0.25 * Math.cos((i * tau) / 4)) - 7,
                  },
                ]}
              >
                {t}
              </Text>
            ))}
            <Text maxFontSizeMultiplier={1} style={[s.value, { fontSize: size * 0.067 }]}>
              {Math.floor(duration / 60)} h {duration % 60} min
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={s.caption}>
              Time in bed
            </Text>
            <Handle
              idx={0}
              value={bed}
              held={held}
              size={size}
              time={start}
              step={(n) => {
                bed.value = clamp(start + n, end - 64, end - 6);
              }}
            />
            <Handle
              idx={1}
              value={rise}
              held={held}
              size={size}
              time={end}
              step={(n) => {
                rise.value = clamp(end + n, start + 6, start + 64);
              }}
            />
          </View>
        </GestureDetector>
        <View style={{ paddingHorizontal: 24, width: "100%", gap: 16 }}>
          <Text style={s.caption} accessibilityLiveRegion="polite">
            {saved === summary ? "Saved for this preview." : "Drag the moon or sun in 15-minute steps."}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (saved === summary) {
                bed.value = -6;
                rise.value = 30;
                setSaved("");
              } else setSaved(summary);
              void Haptics.selectionAsync();
            }}
            style={({ pressed }) => [s.action, { opacity: pressed ? 0.78 : 1 }]}
          >
            <Text style={{ fontWeight: "700", textAlign: "center", fontSize: 17, color: "#241637" }}>
              {saved === summary ? "Reset schedule" : "Save schedule"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "600", color: "#fff", textAlign: "center", paddingHorizontal: 22 },
  value: { fontSize: 35, fontWeight: "600", letterSpacing: -1.4, fontVariant: ["tabular-nums"], color: "#faf7ff" },
  caption: { fontSize: 15, color: "#cabbde", textAlign: "center" },
  hour: { position: "absolute", fontSize: 12, color: "#dacbe4", width: 24, textAlign: "center" },
  knob: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "#fff6",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#060010",
    shadowOpacity: 0.48,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  action: {
    paddingVertical: 19,
    paddingHorizontal: 18,
    borderRadius: 35,
    backgroundColor: "#cfacff",
    alignItems: "center",
  },
});
