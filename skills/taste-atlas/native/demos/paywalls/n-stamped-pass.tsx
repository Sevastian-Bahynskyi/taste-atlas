import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Path, Pattern, Rect } from "react-native-svg";

export const meta = {
  id: "n-stamped-pass",
  name: "A receipt for the whole trip",
  element: "paywalls",
  feel: "One paper slip lists everything in the pass. Try the unlock and a heavy ink stamp lands on the total, jolting the paper beneath it.",
  when: "one-time upgrades with a short list of features, simulated here without a store transaction",
  deps: ["react-native-svg", "react-native-reanimated", "expo-haptics"],
  credit: "raum. receipt, https://refero.design/apps/301",
};

const ink = "#1d1b19",
  red = "#b83408",
  paper = "#fffcf3",
  mono = Platform.select({ ios: "Menlo", default: "monospace" });
const items = [
  ["01", "All trips", "Every route and stop"],
  ["02", "Offline maps", "Save a city before you fly"],
  ["03", "Travel prints", "Export your route as a PDF"],
];
const price = "€19.99";

export default function StampedPass(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const wideText = useWindowDimensions().fontScale > 1.4;
  const [unlocked, setUnlocked] = useState(false);
  const reduce = useReducedMotion();
  const impact = useSharedValue(0);
  const stamp = useAnimatedStyle(() => ({
    opacity: Math.min(1, impact.value),
    transform: [{ rotate: "-11deg" }, { scale: reduce ? 1 : 2 - impact.value }],
  }));
  const slip = useAnimatedStyle(() => ({
    transform: [{ rotate: wideText ? "0deg" : 1.8 - impact.value * 3.2 + "deg" }],
  }));
  function toggle(): void {
    setUnlocked(!unlocked);
    if (!unlocked) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    impact.value = reduce
      ? Number(!unlocked)
      : unlocked
        ? withTiming(0, { duration: 120 })
        : withSequence(withTiming(1.09, { duration: 120 }), withSpring(1, { dampingRatio: 0.7, duration: 340 }));
  }
  return (
    <View style={s.page}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <Pattern id="pin" width="11" height="11" patternUnits="userSpaceOnUse">
            <Circle cx="4" cy="4" r="1.1" fill="#cdc9bc" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#pin)" />
      </Svg>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingTop: top + 60,
          paddingBottom: bottom + 18,
          gap: 32,
        }}
      >
        <Animated.View style={[s.slip, slip]}>
          <View style={s.strip}>
            <Text maxFontSizeMultiplier={1.4} adjustsFontSizeToFit numberOfLines={1} style={[s.code, { color: paper }]}>
              FIELD NOTES
            </Text>
            <Text maxFontSizeMultiplier={1.4} adjustsFontSizeToFit numberOfLines={1} style={[s.code, { color: paper }]}>
              CPH / 014
            </Text>
          </View>
          <View style={{ padding: 20, gap: 16 }}>
            <View style={[s.row, wideText && { flexDirection: "column", alignItems: "stretch" }]}>
              <Text maxFontSizeMultiplier={2} adjustsFontSizeToFit numberOfLines={1} style={s.big}>
                Roam<Text style={{ color: red }}>+</Text>
              </Text>
              <Text
                maxFontSizeMultiplier={2}
                adjustsFontSizeToFit
                numberOfLines={1}
                style={[s.big, { color: red, fontVariant: ["tabular-nums"] }]}
              >
                {price}
              </Text>
            </View>
            {items.map(([id, label, detail]) => (
              <View key={id} style={[s.entry, { flexDirection: wideText ? "column" : "row" }]}>
                <Text style={[s.code, { color: red, fontWeight: "700" }]}>{id}</Text>
                <View style={{ flexShrink: 1, gap: 3 }}>
                  <Text style={s.title}>{label}</Text>
                  <Text style={s.detail}>{detail}</Text>
                </View>
              </View>
            ))}
            <View style={[s.row, { minHeight: 54 }]}>
              <Svg width={155} height={44} viewBox="0 0 155 44">
                {Array.from({ length: 44 }, (_, i) => (
                  <Path
                    key={i}
                    d={`M${2 + i * 3.48} 2v40`}
                    stroke={ink}
                    strokeWidth={1 + Math.cos(i * i) * 0.85 + (i % 3) * 0.51}
                  />
                ))}
              </Svg>
              <Animated.View accessibilityElementsHidden={!unlocked} style={[s.stamp, stamp]}>
                <Text maxFontSizeMultiplier={1} style={s.mark}>
                  ISSUED
                </Text>
              </Animated.View>
            </View>
          </View>
          <Svg height={10} width="100%" style={{ position: "absolute", bottom: -9 }}>
            <Defs>
              <Pattern id="tear" width="14" height="10" patternUnits="userSpaceOnUse">
                <Path d="M0 0h14L7 9Z" fill={paper} />
              </Pattern>
            </Defs>
            <Rect width="100%" height="10" fill="url(#tear)" />
          </Svg>
        </Animated.View>
        <View style={{ gap: 12 }}>
          <Pressable
            accessibilityRole="button"
            onPress={toggle}
            style={({ pressed }) => [s.action, { backgroundColor: pressed || unlocked ? ink : red }]}
          >
            <Text style={[s.title, { color: paper, textAlign: "center" }]}>
              {unlocked ? "Reset pass" : wideText ? "Try unlock" : `Try unlock  ·  ${price}`}
            </Text>
            {wideText && !unlocked && (
              <Text
                adjustsFontSizeToFit
                numberOfLines={1}
                style={[s.title, { color: paper, fontVariant: ["tabular-nums"] }]}
              >
                {price}
              </Text>
            )}
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={[s.detail, { textAlign: "center", color: ink }]}>
            {unlocked ? "Pass issued. No charge." : "One-time price. Demo only."}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#e9e6db" },
  slip: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: paper,
    shadowColor: "#43362c",
    shadowOffset: { width: 2, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 13,
    elevation: 9,
  },
  strip: {
    backgroundColor: ink,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    padding: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 6,
  },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 },
  entry: { borderTopColor: "#c7bfae", borderTopWidth: 1, paddingTop: 14, gap: 12 },
  code: { fontFamily: mono, fontSize: 13, letterSpacing: 1.5, color: ink },
  big: { fontFamily: mono, fontWeight: "800", fontSize: 30, letterSpacing: -1.6, color: ink },
  title: { fontFamily: mono, fontSize: 17, fontWeight: "700", color: ink },
  detail: { fontFamily: mono, fontSize: 13, color: "#625c55" },
  action: { padding: 19, borderRadius: 36, alignItems: "center" },
  stamp: {
    position: "absolute",
    right: 1,
    borderWidth: 3,
    borderRadius: 6,
    borderColor: red,
    padding: 3,
    backgroundColor: paper,
  },
  mark: {
    fontFamily: mono,
    fontSize: 24,
    fontWeight: "900",
    color: red,
    letterSpacing: 2,
    borderWidth: 1,
    borderColor: red,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
});
