import { useState, type ReactElement } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeIn,
  LinearTransition,
  useReducedMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-close-shelf",
  name: "Leave the library",
  element: "paywalls",
  feel: "Cancel renewal and a dated bookmark slips into your shelf. Delete a profile separately, with the scope visible. Undo either choice.",
  when: "distinguishing paid access from stored data. All actions affect local sample state only.",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "Netflix https://refero.design/apps/264 and Sora https://refero.design/apps/226",
};
const paper = "#f5f2e9",
  ink = "#272c24",
  green = "#244e38",
  red = "#a02a1c";
const books = [
  ["#deab46", "I"],
  ["#42544d", "II"],
  ["#b14b35", "III"],
  ["#466680", "IV"],
  ["#d27947", "V"],
];
type Page = "home" | "renew" | "delete" | "queued";
function Spine({ i, p }: { i: number; p: SharedValue<number> }): ReactElement {
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateY: Math.max(0, Math.min(1, p.value * 1.6 - i * 0.15)) * 190 },
      { rotate: `${(1 - p.value) * (i === 0 ? -8 : i === 4 ? 9 : 0)}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          justifyContent: "space-between",
          alignItems: "center",
          paddingVertical: 12,
          backgroundColor: books[i][0],
          height: [127, 149, 140, 155, 128][i],
          width: [34, 44, 31, 37, 42][i],
          borderRadius: 4,
          marginHorizontal: i === 0 || i === 4 ? 6 : 1,
          boxShadow: "inset 4px 0px 2px #ffffff31, inset -3px 0px 3px #00000029",
        },
        move,
      ]}
    >
      <View style={{ borderTopWidth: 1, borderBottomWidth: 1, height: 6, borderColor: "#fff8de99", width: "88%" }} />
      <Text maxFontSizeMultiplier={1.1} style={{ color: "#fff9df", fontSize: 15, fontFamily: "Georgia" }}>
        {books[i][1]}
      </Text>
      <View style={{ width: 16, height: 25, backgroundColor: "#efe5c4", borderRadius: 1 }} />
    </Animated.View>
  );
}
export default function Shelf(): ReactElement {
  const [page, set] = useState<Page>("home"),
    [renewal, renew] = useState(true);
  const { top, bottom } = useSafeAreaInsets(),
    { fontScale } = useWindowDimensions(),
    reduced = useReducedMotion();
  const progress = useSharedValue(0),
    flag = useSharedValue(0);
  const ribbon = useAnimatedStyle(() => ({ transform: [{ translateY: -137 * (1 - flag.value) }] }));
  function next(to: Page) {
    set(to);
    const target = to === "queued" ? 1 : 0;
    progress.value = reduced ? target : withSpring(target, { duration: 440, dampingRatio: 1 });
    void Haptics.selectionAsync();
  }
  function toggle() {
    const target = renewal ? 1 : 0;
    renew(!renewal);
    flag.value = reduced ? target : withSpring(target, { duration: 380, dampingRatio: 0.85 });
    next("home");
  }
  const title = {
    home: renewal ? "Reading plan" : "Renewal off",
    renew: "Cancel renewal?",
    delete: "Delete profile?",
    queued: "Deletion queued",
  }[page];
  const copy = {
    home: renewal
      ? "€6.00 per month. Your next payment is 15 January 2027."
      : "You can read until 15 January 2027. Your notes stay on your shelf.",
    renew: "You can read until 15 January 2027. You won’t be charged again. Your saved books and notes stay.",
    delete:
      "On 22 December 2026 your shelf and notes will be erased. This leaves your billing account and plan unchanged.",
    queued: "Your profile is hidden. Undo by 22 December 2026 to keep your notes. Your billing account is unchanged.",
  }[page];
  function button(label: string, action: () => void, destructive = false, plain = false): ReactElement {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={action}
        style={({ pressed }) => ({
          backgroundColor: plain ? "transparent" : destructive ? red : green,
          borderRadius: 17,
          borderCurve: "continuous",
          padding: 15,
          minHeight: 52,
          justifyContent: "center",
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Text
          style={{
            color: plain ? (destructive ? red : green) : "white",
            fontWeight: "600",
            fontSize: 17,
            textAlign: "center",
          }}
        >
          {label}
        </Text>
      </Pressable>
    );
  }
  return (
    <ScrollView
      style={{ backgroundColor: paper, flex: 1 }}
      contentContainerStyle={{ paddingTop: top + 53, paddingHorizontal: 24, paddingBottom: bottom + 24, gap: 20 }}
    >
      <Text style={{ fontWeight: "600", fontSize: 14, color: green, letterSpacing: 1.4, textAlign: "center" }}>
        FOLIO / DEMO ACCOUNT
      </Text>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ alignItems: "center", height: 177, overflow: "hidden", justifyContent: "flex-end" }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          {books.map((b, i) => (
            <Spine key={b[1]} i={i} p={progress} />
          ))}
        </View>
        <View style={{ width: "90%", height: 8, borderRadius: 3, backgroundColor: "#594839" }} />
        {page !== "queued" && (
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                right: "22%",
                backgroundColor: ink,
                padding: 7,
                borderRadius: 4,
                alignItems: "center",
                gap: 3,
              },
              ribbon,
            ]}
          >
            {["15", "JAN"].map((t) => (
              <Text
                key={t}
                maxFontSizeMultiplier={1.15}
                style={{ color: paper, fontSize: t === "15" ? 24 : 12, fontWeight: "700" }}
              >
                {t}
              </Text>
            ))}
          </Animated.View>
        )}
      </View>
      <Animated.View
        key={page + String(renewal)}
        entering={FadeIn.duration(150)}
        accessibilityLiveRegion="polite"
        style={{ gap: 14 }}
      >
        <Text style={{ fontFamily: "Georgia", fontSize: fontScale > 1.5 ? 22 : 38, color: ink, letterSpacing: -1 }}>
          {title}
        </Text>
        <Text style={{ fontSize: 18, color: ink }}>{copy}</Text>
      </Animated.View>
      <Animated.View layout={reduced ? undefined : LinearTransition.duration(200)} style={{ gap: 6 }}>
        {page === "home" ? (
          <>
            {renewal ? button("Cancel renewal", () => next("renew")) : button("Undo cancellation", toggle)}
            {button("Delete profile", () => next("delete"), true, true)}
          </>
        ) : page === "queued" ? (
          button("Restore profile", () => next("home"))
        ) : (
          <>
            {page === "renew"
              ? button("Finish cancellation", toggle)
              : button("Delete profile on 22 Dec", () => next("queued"), true)}
            {button("Go back", () => next("home"), false, true)}
          </>
        )}
      </Animated.View>
    </ScrollView>
  );
}
