import { type ReactElement, useState } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Defs, LinearGradient, Stop, Ellipse } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  interpolate,
  useReducedMotion,
  Extrapolation,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-favourite-cut",
  name: "Favourite with a match cut",
  element: "transitions",
  feel: "The lamp pops above the saved tab, hangs for 50 ms and falls behind its edge. A purple heart picks up the impact.",
  when: "saving a product to a collection in a different tab",
  deps: ["react-native-svg", "react-native-reanimated", "expo-haptics"],
  credit: "Shop · https://shopify.engineering/building-add-to-favorite-animation-shop-app",
};
const purple = "#6136db",
  ink = "#1f1b1a";
function Lamp({ size }: { size: number }): ReactElement {
  return (
    <Svg width={size} height={size} viewBox="0 0 300 300">
      <Defs>
        <LinearGradient id="red" x1="0" x2="1" y1="0" y2="0">
          <Stop stopColor="#b42d12" />
          <Stop offset="0.11" stopColor="#fc5829" />
          <Stop offset="0.32" stopColor="#ff8d58" />
          <Stop offset="0.55" stopColor="#fc5022" />
          <Stop offset="0.9" stopColor="#9b1405" />
          <Stop offset="1" stopColor="#e9390d" />
        </LinearGradient>
        <LinearGradient id="lit" x1="0" x2="0" y1="0" y2="1">
          <Stop stopColor="#ffebbb" />
          <Stop offset="1" stopColor="#ffad41" />
        </LinearGradient>
      </Defs>
      {Array.from({ length: 10 }, (_, i) => (
        <Ellipse key={i} cx={176} cy={266} rx={68 + i * 4} ry={8 + i} opacity={0.037} fill="#482109" />
      ))}
      <Path d="M206 258Q218 253 231 264T302 247" stroke="#432e22" strokeWidth="2" fill="none" />
      <Path d="M90 254Q92 234 132 224L135 113H165L168 224Q208 233 210 254V262Q150 280 90 262Z" fill="url(#red)" />
      <Ellipse cx={150} cy={150} rx={108} ry={14} fill="url(#lit)" />
      <Path d="M42 150 A108 108 0 0 1 258 150Z" fill="url(#red)" />
      <Path d="M69 113Q81 75 119 62Q97 92 94 115Z" fill="#fff" opacity={0.28} />
      <Path d="M213 161V203" stroke="#56270e" strokeWidth={2} />
      <Ellipse cx={213} cy={207} rx={4} ry={7} fill="#50280f" />
    </Svg>
  );
}
function Heart({ filled }: { filled: boolean }): ReactElement {
  return (
    <Svg width={27} height={27} viewBox="0 0 32 32">
      <Path
        d="M16 28C12 25 3 19 3 11C3 3 12 2 16 8C20 2 29 3 29 11C29 19 20 25 16 28Z"
        fill={filled ? purple : "none"}
        stroke={filled ? purple : ink}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export default function Cut(): ReactElement {
  const { width, fontScale } = useWindowDimensions(),
    { top, bottom } = useSafeAreaInsets();
  const [saved, save] = useState(false),
    [tab, show] = useState(false);
  const t = useSharedValue(0),
    reduced = useReducedMotion();
  const thumb = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.1, 3.8, 4], [0, 1, 1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(t.value, [0, 1, 2, 3, 4], [36, -22, -12, -12, 54], Extrapolation.CLAMP) },
      { scale: interpolate(t.value, [0, 1, 2], [0, 1.2, 1], Extrapolation.CLAMP) },
    ],
  }));
  const badge = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(t.value, [3.5, 4, 5, 6, 7], [0, 9, -12, 3, 0], Extrapolation.CLAMP) }],
  }));
  const flash = useAnimatedStyle(() => ({ opacity: interpolate(t.value, [3.9, 4.2], [0, 1], Extrapolation.CLAMP) }));
  function toggle() {
    save(!saved);
    void Haptics.selectionAsync();
    t.value = 0;
    if (!saved)
      t.value = reduced
        ? 7
        : withSequence(
            withTiming(1, { duration: 210 }),
            withTiming(2, { duration: 115 }),
            withDelay(50, withTiming(3, { duration: 0 })),
            withTiming(4, { duration: 235 }),
            withTiming(5, { duration: 155 }),
            withTiming(6, { duration: 100 }),
            withTiming(7, { duration: 90 }),
          );
  }
  return (
    <View style={{ flex: 1, paddingTop: top + 53, backgroundColor: "white" }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 21, paddingBottom: 24 }}>
        <Text
          style={{
            fontWeight: "700",
            fontSize: fontScale > 1.5 ? 20 : 31,
            letterSpacing: -1.1,
            color: ink,
            marginBottom: 20,
          }}
        >
          {tab ? "Favourites" : "Studio lighting"}
        </Text>
        {tab && !saved ? (
          <Text style={{ fontSize: 18, color: ink }}>Save a light to compare it here.</Text>
        ) : (
          <>
            <View
              style={{
                borderRadius: 24,
                borderCurve: "continuous",
                backgroundColor: "#efeae2",
                alignItems: "center",
                paddingVertical: 16,
              }}
            >
              <Lamp size={width - 58} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={saved ? "Remove favourite" : "Save favourite"}
                accessibilityState={{ selected: saved }}
                onPress={toggle}
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  backgroundColor: "white",
                  borderRadius: 25,
                  padding: 12,
                }}
              >
                <Heart filled={saved} />
              </Pressable>
            </View>
            <View
              style={{
                flexDirection: fontScale > 1.45 ? "column" : "row",
                justifyContent: "space-between",
                marginTop: 20,
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: "600", color: ink }}>Bell table lamp</Text>
              <Text style={{ fontSize: 21, fontWeight: "500", color: ink }}>€235</Text>
            </View>
            <Text style={{ fontSize: 16, color: "#675f58", marginTop: 6 }}>Vermilion enamel, 34 cm tall</Text>
          </>
        )}
      </ScrollView>
      <View>
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              left: width * 0.75 - 45,
              top: -87,
              backgroundColor: "#efeae2",
              borderRadius: 20,
              shadowRadius: 8,
              shadowOpacity: 0.15,
              shadowOffset: { width: 0, height: 6 },
            },
            thumb,
          ]}
        >
          <Lamp size={90} />
        </Animated.View>
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "white",
            paddingBottom: bottom + 6,
            paddingTop: 12,
            borderTopWidth: 0.5,
            borderColor: "#ddd",
          }}
        >
          {["Lighting", "Favourites"].map((n, i) => (
            <Pressable
              key={n}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === (i === 1) }}
              accessibilityLabel={n}
              onPress={() => show(i === 1)}
              style={{ alignItems: "center", flex: 1, minHeight: 52, gap: 5 }}
            >
              {i ? (
                <Animated.View style={badge}>
                  <Heart filled={false} />
                  <Animated.View style={[{ position: "absolute" }, flash]}>
                    <Heart filled />
                  </Animated.View>
                </Animated.View>
              ) : (
                <Svg width={27} height={27} viewBox="0 0 27 27">
                  <Path
                    d="M3 13Q3 -7 24 13ZM13.5 13V24M8 24H19"
                    stroke={ink}
                    strokeWidth={2.2}
                    fill={tab ? "none" : ink}
                    strokeLinecap="round"
                  />
                </Svg>
              )}
              <Text
                maxFontSizeMultiplier={1.6}
                style={{ fontSize: 13, fontWeight: tab === (i === 1) ? "700" : "400", color: ink }}
              >
                {n}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
