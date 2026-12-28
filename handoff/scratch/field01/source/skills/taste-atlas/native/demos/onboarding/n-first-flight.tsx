import * as Haptics from "expo-haptics";
import { useEffect, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  FadeIn,
  FadeInUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export const meta = {
  id: "n-first-flight",
  name: "Board a focus session by replying",
  element: "onboarding",
  feel: "Your replies choose a flight length and the light outside the window. The same plane lifts off as your first focus timer begins.",
  when: "first runs that can configure and start the real activity in a few questions",
  deps: ["react-native-svg", "expo-haptics", "react-native-reanimated"],
  credit: "FocusFlight https://refero.design/apps/238",
};

function Window({ dawn, stage }: { dawn: boolean; stage: number }): ReactElement {
  const pos = useSharedValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    pos.value = reduce ? stage : withSpring(stage, { duration: 450, dampingRatio: 0.85 });
  }, [stage, reduce, pos]);
  const travel = useAnimatedStyle(() => ({
    transform: [
      { translateX: pos.value * 31 },
      { translateY: -pos.value * 32 },
      { rotate: -25 + pos.value * 4 + "deg" },
    ],
  }));
  return (
    <View style={{ width: 238, height: 295 }}>
      <Svg width="100%" height="100%" viewBox="0 0 238 295">
        <Defs>
          <ClipPath id="window">
            <Rect x="18" y="16" width="202" height="262" rx="98" />
          </ClipPath>
          <LinearGradient id="frame" x1="0%" y1="0%" x2="95%" y2="100%">
            <Stop offset="0" stopColor="#747a85" />
            <Stop offset="0.35" stopColor="#191c22" />
            <Stop offset="0.7" stopColor="#30343e" />
            <Stop offset="1" stopColor="#c5c6ca" />
          </LinearGradient>
          <LinearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={dawn ? "#497bb2" : "#070f31"} />
            <Stop offset="0.4" stopColor={dawn ? "#efa89a" : "#374b95"} />
            <Stop offset="0.58" stopColor={dawn ? "#ffe588" : "#957abe"} />
            <Stop offset="1" stopColor={dawn ? "#ae6372" : "#251941"} />
          </LinearGradient>
          <RadialGradient id="corona">
            <Stop offset="0.1" stopColor="white" />
            <Stop offset="1" stopColor={dawn ? "#fff1c1" : "#bdc9ff"} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="3" y="3" width="232" height="288" rx="115" stroke="#525762" fill="url(#frame)" />
        <Rect x="12" y="12" width="214" height="271" rx="104" fill="#06080d" />
        <G clipPath="url(#window)">
          <Rect width="238" height="295" fill="url(#sky)" />
          <Circle cx="156" cy={dawn ? 137 : 78} r="70" fill="url(#corona)" />
          <Circle cx="156" cy={dawn ? 137 : 78} r={dawn ? 23 : 14} fill="#fffbed" />
          {Array.from({ length: 36 }, (_, i) => (
            <Circle
              key={i}
              cx={(i * 127) % 231}
              cy={(i * 17) % 121}
              r="0.85"
              fill="white"
              opacity={dawn ? ".22" : ".86"}
            />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <G key={i} opacity={0.32 + i * 0.12}>
              <Path d={`M-8 ${167 + i * 24}q65 -34 124 0t130 -14V300H-8Z`} fill={dawn ? "#9b6165" : "#212949"} />
              {Array.from({ length: 9 }, (_, j) => (
                <Ellipse
                  key={j}
                  rx={13 + (j % 3) * 13}
                  ry={5 + (((i + j) * 7) % 15)}
                  cx={j * 30 + ((i * 8) % 30)}
                  cy={174 + i * 24 - 17 * Math.sin(j * 0.7 + i)}
                  fill={dawn ? "#fff0d6" : "#979abe"}
                />
              ))}
            </G>
          ))}
        </G>
      </Svg>
      <Animated.View style={[{ position: "absolute", left: 52, top: 160 }, travel]}>
        <Svg width={76} height={57} viewBox="0 0 76 57">
          <Path d="M4 23h21L13 3h7l23 20h19c12 0 15 9 0 10H43L20 54h-7l12-21H5l-4 5H0l2-10-2-10h2Z" fill="#191c2c" />
          <Path d="M4 23h21L13 3h7l23 20h19q8 0 10 5H3L0 18h2Z" fill="#fffef0" />
        </Svg>
      </Animated.View>
    </View>
  );
}

export default function FirstFlight(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [minutes, setMinutes] = useState(25);
  const [dawn, setDawn] = useState(true);
  const [deadline, setDeadline] = useState(0);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!deadline) return;
    const id = setInterval(() => {
      const remain = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(remain);
      if (!remain) {
        setStage(3);
        setDeadline(0);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }, 500);
    return () => clearInterval(id);
  }, [deadline]);
  const prompts = [
    "How long can you stay focused?",
    `${minutes} minutes. What view would you like?`,
    `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`,
    "You’ve landed.",
  ];
  function reply(label: string, act: () => void, quiet = false): ReactElement {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          void Haptics.selectionAsync();
          act();
        }}
        style={({ pressed }) => [
          s.reply,
          { backgroundColor: quiet ? "#20232c" : "#fffaf0", opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={{ textAlign: "center", fontWeight: "600", color: quiet ? "white" : "#14151b", fontSize: 17 }}>
          {label}
        </Text>
      </Pressable>
    );
  }
  function board(light: boolean): void {
    setDawn(light);
    setLeft(minutes * 60);
    setDeadline(Date.now() + minutes * 60000);
    setStage(2);
  }
  return (
    <ScrollView
      style={{ backgroundColor: "#0b0d13" }}
      contentContainerStyle={{
        paddingTop: top + 50,
        paddingHorizontal: 24,
        paddingBottom: bottom + 18,
        justifyContent: "space-between",
        alignItems: "center",
        flexGrow: 1,
        gap: 16,
      }}
    >
      <Window dawn={dawn} stage={stage} />
      <Animated.View
        key={stage}
        entering={reduced ? undefined : FadeInUp.duration(220)}
        style={{ width: "100%", gap: 12 }}
      >
        <Text style={s.label}>{["Welcome aboard", "Seat 14A, by the window", "In flight", "Arrived"][stage]}</Text>
        <Text
          accessibilityLiveRegion={stage === 2 ? "none" : "polite"}
          style={[s.heading, { fontSize: stage === 2 ? 65 : fontScale > 1.5 ? 23 : 34 }]}
          adjustsFontSizeToFit={stage === 2}
          numberOfLines={stage === 2 ? 1 : undefined}
        >
          {prompts[stage]}
        </Text>
      </Animated.View>
      <Animated.View
        key={"reply" + stage}
        entering={reduced ? undefined : FadeIn.duration(200)}
        style={{ width: "100%", gap: 10 }}
      >
        {stage === 0 ? (
          <>
            {reply("I have 25 minutes", () => {
              setMinutes(25);
              setStage(1);
            })}
            {reply(
              "Just 10 minutes",
              () => {
                setMinutes(10);
                setStage(1);
              },
              true,
            )}
          </>
        ) : stage === 1 ? (
          <>
            {reply("Fly at sunrise", () => board(true))}
            {reply("Take the night flight", () => board(false), true)}
          </>
        ) : stage === 2 ? (
          reply(
            "End my session",
            () => {
              setDeadline(0);
              setStage(3);
            },
            true,
          )
        ) : (
          reply("Fly again", () => {
            setDawn(true);
            setStage(0);
          })
        )}
      </Animated.View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  heading: { fontWeight: "600", letterSpacing: -1.3, color: "#fdfbf4", fontVariant: ["tabular-nums"] },
  label: { fontSize: 13, fontWeight: "600", letterSpacing: 1.75, color: "#bfc8db" },
  reply: { paddingVertical: 17, paddingHorizontal: 22, borderRadius: 34, alignItems: "center" },
});
