import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";

export const meta = {
  id: "n-aura-poster",
  name: "A headphone poster in three planes",
  element: "cards-galleries",
  feel: "Pick a finish. The headphones turn in the light, lifting off the giant letters behind them while the controls stay still.",
  when: "a product detail page with a single object and a few variants",
  deps: ["react-native-svg", "expo-haptics", "react-native-reanimated"],
  credit: "Ayo Omolewa’s poster reel https://www.instagram.com/reel/Dd-o8qwRHYh/",
};

const finishes = [
  { name: "Sage", base: "#829688", light: "#e7f2dd", dark: "#354a40", bg: "#c1d0bb" },
  { name: "Onyx", base: "#41434b", light: "#abb0b5", dark: "#101217", bg: "#c4c6ca" },
  { name: "Oat", base: "#c2a57f", light: "#fcf1d4", dark: "#765437", bg: "#e9d8bd" },
];

function Headphones({ index }: { index: number }): ReactElement {
  const { base, light, dark } = finishes[index];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 360">
      <Defs>
        <LinearGradient id="frame" x1="0%" y1="0%" x2="95%" y2="30%">
          {[
            [0, dark],
            [0.07, base],
            [0.2, light],
            [0.37, base],
            [0.66, dark],
            [0.82, base],
            [0.96, light],
            [1, base],
          ].map(([k, c]) => (
            <Stop key={k} offset={k} stopColor={String(c)} />
          ))}
        </LinearGradient>
        <LinearGradient id="shell" x1="10%" y1="0%" x2="87%" y2="98%">
          <Stop offset="0" stopColor={light} />
          <Stop offset="0.39" stopColor={base} />
          <Stop offset="0.76" stopColor={dark} />
          <Stop offset="1" stopColor={base} />
        </LinearGradient>
        <RadialGradient id="face" cx="0.23" cy="0.2" r="0.92">
          <Stop offset="0" stopColor={light} />
          <Stop offset="0.66" stopColor={base} />
          <Stop offset="1" stopColor={dark} />
        </RadialGradient>
        <RadialGradient id="pad" cx="0.45" cy="0.48" r="0.55">
          <Stop offset="0.43" stopColor="#0d1110" />
          <Stop offset="0.52" stopColor={dark} />
          <Stop offset="0.79" stopColor={base} />
          <Stop offset="0.98" stopColor={dark} />
        </RadialGradient>
      </Defs>
      <G rotation={-21} origin="180,180">
        <Path d="M56 206C-9 -20 331 -38 299 203" fill="none" stroke={dark} strokeWidth={39} />
        <Path d="M51 203C-13 -21 331 -42 295 199" fill="none" stroke="url(#frame)" strokeWidth={31} />
        <Path d="M61 194C16 -8 314 -7 282 191" fill="none" stroke={light} strokeWidth={2} opacity=".68" />
        <Path d="M49 138l5 57M297 127l-3 72" fill="none" stroke={dark} strokeWidth={18} />
        <Path d="M49 138l5 57M297 127l-3 72" fill="none" stroke="url(#frame)" strokeWidth={14} />
        <G rotation={-15} origin="96,238">
          <Rect x="32" y="168" rx="48" width="108" height="160" fill="url(#shell)" />
          <Rect x="47" y="168" rx="44" width="92" height="160" fill="url(#frame)" />
          <Ellipse cx="108" cy="248" rx="48" ry="80" fill="url(#pad)" />
          <Ellipse cx="113" cy="248" rx="22" ry="54" fill="#121918" />
          <Ellipse cx="104" cy="248" rx="44" ry="76" stroke={light} strokeDasharray="1 3" fill="none" opacity=".58" />
        </G>
        <G rotation={17} origin="251,239">
          <Rect x="180" y="167" width="112" height="164" rx="52" fill="url(#shell)" />
          <Rect
            x="194"
            y="168"
            width="102"
            height="162"
            rx="51"
            fill="none"
            stroke={light}
            strokeDasharray="1 3"
            opacity=".7"
          />
          <Rect x="215" y="165" width="108" height="164" rx="54" fill="url(#frame)" />
          <Rect
            x="222"
            y="161"
            width="104"
            height="163"
            rx="52"
            fill="url(#face)"
            stroke="url(#shell)"
            strokeWidth="2"
          />
          <Path d="M252 257l19-38 19 38m-29-8h22" stroke={light} opacity=".68" strokeWidth="3" fill="none" />
          <Rect x="265" y="284" width="20" height="4" rx="2" fill={dark} />
          {Array.from({ length: 11 }, (_, i) => (
            <Path
              key={i}
              d={`M${249 + i * 5} ${304 - (i - 5) ** 2 * 0.34}v1`}
              stroke={dark}
              strokeWidth={2}
              strokeLinecap="round"
            />
          ))}
        </G>
      </G>
    </Svg>
  );
}

export default function AuraPoster(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [bag, setBag] = useState<number[]>([]);
  const reduce = useReducedMotion();
  const turn = useSharedValue(0);
  const active = bag.includes(index);
  const object = useAnimatedStyle(() => ({
    transform: [{ translateY: -14 * turn.value }, { rotate: turn.value * 9 + "deg" }, { scale: 1 + turn.value * 0.04 }],
  }));
  const size = Math.min(width * 1.08, height * 0.52, 480);
  function select(i: number): void {
    if (index === i) return;
    const sign = i > index ? 1 : -1;
    setIndex(i);
    void Haptics.selectionAsync();
    if (!reduce)
      turn.value = withSequence(
        withTiming(sign, { duration: 120 }),
        withSpring(0, { duration: 390, dampingRatio: 0.77 }),
      );
  }
  return (
    <ScrollView
      style={{ backgroundColor: "#faf8ef" }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: bottom + 15 }}
    >
      <View
        style={{ backgroundColor: finishes[index].bg, paddingTop: top + 53, alignItems: "center", marginBottom: 38 }}
      >
        <View style={{ height: size, width: size }}>
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1}
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[s.poster, { fontSize: size * (process.env.EXPO_OS === "web" ? 0.335 : 0.41), letterSpacing: -size * 0.031 }]}
          >
            AURA
          </Text>
          <Animated.View
            style={[s.object, object]}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`${finishes[index].name} over-ear headphones`}
          >
            <Headphones index={index} />
          </Animated.View>
        </View>
      </View>
      <View style={{ flex: 1, paddingHorizontal: 24, justifyContent: "center", gap: 18 }}>
        <View style={s.row}>
          <Text style={s.type}>WIRELESS / 40 H / −32 dB</Text>
          <Text style={s.type}>$249</Text>
        </View>
        <View style={[s.row, { borderTopColor: "#d8d6cc", borderTopWidth: 1, paddingTop: 12 }]}>
          <Text style={s.type}>{finishes[index].name.toUpperCase()}</Text>
          <View style={{ flexDirection: "row" }}>
            {finishes.map((f, i) => (
              <Pressable
                key={f.name}
                accessibilityRole="radio"
                accessibilityLabel={f.name}
                accessibilityState={{ checked: index === i }}
                onPress={() => select(i)}
                style={s.choice}
              >
                <View
                  style={{
                    padding: 4,
                    borderRadius: 24,
                    borderColor: i === index ? "#20271f" : "transparent",
                    borderWidth: 1.6,
                  }}
                >
                  <View style={{ width: 29, height: 29, borderRadius: 16, backgroundColor: f.base }} />
                </View>
              </Pressable>
            ))}
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setBag(active ? bag.filter((i) => i !== index) : [...bag, index]);
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          style={({ pressed }) => [
            s.action,
            { opacity: pressed ? 0.78 : 1, flexDirection: fontScale > 1.3 ? "column" : "row" },
          ]}
        >
          <Text accessibilityLiveRegion="polite" style={[s.type, { color: "white" }]}>
            {active ? "REMOVE FROM BAG" : "ADD TO BAG"}
          </Text>
          <Text style={[s.type, { color: "#d4e5cf" }]}>{bag.length ? `BAG  ( ${bag.length} )` : "FREE RETURNS"}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  poster: {
    color: "#fefdf1",
    fontWeight: "900",
    textAlign: "center",
    marginHorizontal: "5%",
    transform: [{ scaleY: 1.38 }],
  },
  object: {
    position: "absolute",
    top: "15%",
    width: "91%",
    height: "96%",
    alignSelf: "center",
    shadowColor: "#23291e",
    shadowOpacity: process.env.EXPO_OS === "web" ? 0 : 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 3, height: 18 },
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
  type: { fontWeight: "700", fontSize: 13, letterSpacing: 1.1, color: "#192419", flexShrink: 1 },
  choice: { width: 49, height: 48, alignItems: "center", justifyContent: "center" },
  action: {
    padding: 22,
    backgroundColor: "#172318",
    borderRadius: 18,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
});
