// Honest paywall: a timeline says exactly what happens today, when the reminder comes and when the charge lands; the plan
// cards show the real per-period price; the close button is there from the first frame. Trust is what converts here.
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-trial-timeline",
  name: "Paywall with a trial timeline and plain prices",
  element: "paywalls",
  feel: "A line draws down through Today, the reminder day and the billing day; two plan cards with the real monthly cost, a button that says exactly what it starts, and a close button from the first frame",
  when: "any subscription or free trial screen; the opposite of a countdown, hidden close and fine-print price",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "Blinkist's trial timeline (widely copied because it lowered refunds and complaints)",
};

const night = "#0f1a17", paper = "#f3efe6", mint = "#9be3c3", dim = "#f3efe699";
const STEPS = {
  year: [
    { day: "Today", text: "Every summary and the offline audio library unlock. Nothing to pay." },
    { day: "Day 5, 18 Dec", text: "We send a reminder that the trial ends in two days." },
    { day: "Day 7, 20 Dec", text: "Your yearly plan starts at €39.99, unless you cancel before." },
  ],
  month: [
    { day: "Today", text: "Everything unlocks and you pay €7.99." },
    { day: "The 14th of each month", text: "It renews at €7.99. We email a receipt." },
    { day: "Whenever you like", text: "Cancel in Settings; you keep access until the month ends." },
  ],
};

export default function TrialTimeline() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [plan, setPlan] = useState<"year" | "month">("year");
  const [end, setEnd] = useState<null | "began" | "closed">(null);
  const [restored, setRestored] = useState(false);
  const draw = useSharedValue(reduced ? 1 : 0);
  useEffect(() => { draw.value = withDelay(300, withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.cubic) })); }, []);
  const line = useAnimatedStyle(() => ({ transform: [{ scaleY: draw.value }] }));
  const pick = (p: "year" | "month") => { if (p !== plan) { Haptics.selectionAsync(); setPlan(p); } };

  if (end) {
    const text = end === "closed" ? "Nothing was bought. The free shelf is still yours." : plan === "year" ? "Everything is open until 20 December. We write to you on the 18th, before anything is charged." : "Everything is open. The next €7.99 is due on 14 January.";
    return (
      <Animated.View entering={reduced ? undefined : FadeIn} style={[s.end, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.15} style={s.h1}>{end === "closed" ? "No hard feelings." : plan === "year" ? "Your 7 days start now." : "Welcome to Folio Plus."}</Text>
        <Text style={s.stepText}>{text}</Text>
        <Pressable onPress={() => setEnd(null)} style={s.again} accessibilityRole="button"><Text maxFontSizeMultiplier={1.35} style={s.againText}>Back to the offer</Text></Pressable>
      </Animated.View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: night }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 44, paddingHorizontal: 24, paddingBottom: 24 }}>
        <Text style={s.brand}>Folio Plus</Text>
        <Text maxFontSizeMultiplier={1.15} style={s.h1}>Read the whole shelf free for 7 days</Text>

        <View style={{ marginTop: 28 }}>
          <View style={s.track}>
            <Animated.View style={[s.trackFill, line]} />
          </View>
          {STEPS[plan].map((st, i) => (
            <Animated.View key={i} entering={reduced ? undefined : FadeIn.delay(300 + i * 380).duration(300)} style={s.step}>
              <View style={[s.node, i === 0 && { backgroundColor: mint, borderColor: mint }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.day}>{st.day}</Text>
                <Text style={s.stepText}>{st.text}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <View style={{ flexDirection: "row", gap: 12, marginTop: 28 }}>
          <Plan on={plan === "year"} onPress={() => pick("year")} title="Yearly" price="€39.99 a year" per="€3.33 a month" note="7 days free" />
          <Plan on={plan === "month"} onPress={() => pick("month")} title="Monthly" price="€7.99 a month" per="Cancel any month" note="No trial" />
        </View>
      </ScrollView>

      {/* visible and tappable from the first frame: a delayed or faint close is the most resented paywall trick */}
      <Pressable style={[s.close, { top: insets.top + 8 }]} hitSlop={12} onPress={() => setEnd("closed")} accessibilityRole="button" accessibilityLabel="Close">
        <Text maxFontSizeMultiplier={1.35} style={s.closeText}>×</Text>
      </Pressable>
      <View style={[s.footer, { paddingBottom: insets.bottom + 8 }]}>
        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setEnd("began"); }} style={({ pressed }) => [s.cta, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
          <Text maxFontSizeMultiplier={1.35} style={s.ctaText}>{plan === "year" ? "Start my 7 free days" : "Subscribe for €7.99 a month"}</Text>
        </Pressable>
        <Text maxFontSizeMultiplier={1.35} style={s.fine}>{plan === "year" ? "Then €39.99 a year. Cancel in Settings any time before 20 Dec and pay nothing." : "Renews monthly. Cancel in Settings any time."}</Text>
        <Pressable onPress={() => setRestored(true)} style={s.restore} accessibilityRole="button" accessibilityLiveRegion="polite">
          <Text style={[s.link, restored && { textDecorationLine: "none" }]}>{restored ? "No earlier purchase on this account." : "Restore purchase"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Plan({ on, onPress, title, price, per, note }: { on: boolean; onPress: () => void; title: string; price: string; per: string; note: string }) {
  return (
    <Pressable onPress={onPress} style={[s.plan, on && s.planOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
      <Text maxFontSizeMultiplier={1.35} style={[s.planNote, on && { color: night, backgroundColor: mint }]}>{note}</Text>
      <Text maxFontSizeMultiplier={1.35} style={s.planTitle}>{title}</Text>
      <Text maxFontSizeMultiplier={1.35} style={s.planPrice}>{price}</Text>
      <Text maxFontSizeMultiplier={1.35} style={s.planPer}>{per}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  close: { position: "absolute", right: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: "#f3efe61f", alignItems: "center", justifyContent: "center", zIndex: 2 },
  closeText: { color: paper, fontSize: 22, marginTop: -2 },
  brand: { color: mint, fontSize: 15, fontWeight: "700", letterSpacing: 0.4 },
  h1: { color: paper, fontSize: 34, lineHeight: 39, fontFamily: "ui-serif", fontWeight: "600", marginTop: 8, letterSpacing: -0.4 },
  track: { position: "absolute", left: 8, top: 10, bottom: 34, width: 2, backgroundColor: "#f3efe626", overflow: "hidden" },
  trackFill: { flex: 1, backgroundColor: mint, transformOrigin: "top" },
  step: { flexDirection: "row", gap: 16, paddingBottom: 22 },
  node: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: "#f3efe666", backgroundColor: night, marginTop: 1 },
  day: { color: paper, fontSize: 17, fontWeight: "700" },
  stepText: { color: dim, fontSize: 15, lineHeight: 21, marginTop: 3 },
  plan: { flex: 1, borderRadius: 20, borderWidth: 1.5, borderColor: "#f3efe633", padding: 16, paddingTop: 14, borderCurve: "continuous" },
  planOn: { borderColor: mint, backgroundColor: "#9be3c314" },
  planNote: { alignSelf: "flex-start", color: dim, fontSize: 12, fontWeight: "700", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: "hidden", backgroundColor: "#f3efe61a" },
  planTitle: { color: paper, fontSize: 17, fontWeight: "700", marginTop: 12 },
  planPrice: { color: paper, fontSize: 15, marginTop: 4, fontVariant: ["tabular-nums"] },
  planPer: { color: dim, fontSize: 13, marginTop: 2, fontVariant: ["tabular-nums"] },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#f3efe626" },
  cta: { height: 56, borderRadius: 28, backgroundColor: mint, alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  ctaText: { color: night, fontSize: 17, fontWeight: "700" },
  fine: { color: dim, fontSize: 13, textAlign: "center", marginTop: 10, lineHeight: 18 },
  restore: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  end: { flex: 1, backgroundColor: night, justifyContent: "center", paddingHorizontal: 24 },
  again: { alignSelf: "flex-start", height: 50, justifyContent: "center", paddingHorizontal: 22, borderRadius: 25, borderWidth: 1.5, borderColor: "#f3efe633", marginTop: 28 },
  againText: { color: paper, fontSize: 17, fontWeight: "600" },
  link: { color: dim, fontSize: 13, textDecorationLine: "underline" },
});
