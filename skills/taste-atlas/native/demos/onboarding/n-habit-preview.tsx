// First run with a live preview: instead of three slides about the app, the first screen asks one question and builds the
// real home screen above the answers as you tap. You see what you'll get before you commit, and no account is asked for yet.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-habit-preview",
  name: "First run that builds your home screen as you answer",
  element: "onboarding",
  feel: "One question, a handful of answers; each tap slides a row into a live preview of tomorrow's home screen above, and the button counts what you're starting with",
  when: "first run of any app with a setup step: show the result forming instead of explaining the app in slides",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "taste-atlas onboarding page (live preview, value first); (Not Boring) Habits",
};

const HABITS = [
  { k: "walk", label: "Walk 8,000 steps", when: "Through the day" },
  { k: "read", label: "Read 20 pages", when: "After dinner" },
  { k: "stretch", label: "Stretch 10 minutes", when: "07:30" },
  { k: "bed", label: "In bed by 23:00", when: "22:45 reminder" },
  { k: "phone", label: "No phone after 22:00", when: "From 22:00" },
  { k: "water", label: "Two litres of water", when: "Through the day" },
];
const paper = "#f6f2ea", ink = "#1d1b18", sage = "#4e6b4f", line = "#1d1b1826";
const spring = LinearTransition.springify().dampingRatio(0.9).duration(380);

export default function HabitPreview() {
  const insets = useSafeAreaInsets();
  const stack = useWindowDimensions().fontScale > 1.5; // at accessibility text sizes the time moves under the habit
  const [on, setOn] = useState<string[]>(["read"]);
  const toggle = (k: string) => { Haptics.selectionAsync(); setOn((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k])); };
  const chosen = HABITS.filter((h) => on.includes(h.k));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: paper }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 56, paddingHorizontal: 20 }}>
      <Text style={s.step}>Set up · 1 of 1</Text>
      <Text maxFontSizeMultiplier={1.15} style={s.h1}>What do you want to do more of?</Text>

      <Animated.View layout={spring} style={s.preview} accessible accessibilityLabel={`Preview of tomorrow: ${chosen.map((h) => h.label).join(", ") || "nothing yet"}`}>
        <Text style={s.pHead}>Tomorrow, Mon 15 Dec</Text>
        {chosen.length === 0 && <Animated.Text entering={FadeIn} exiting={FadeOut.duration(100)} style={s.pEmpty}>Your day appears here as you pick.</Animated.Text>}
        {chosen.map((h, i) => (
          <Animated.View key={h.k} entering={ZoomIn.springify().dampingRatio(0.8)} exiting={FadeOut.duration(140)} layout={spring} style={[s.pRow, i > 0 && s.pLine]}>
            <View style={s.box} />
            <View style={{ flex: 1, flexDirection: stack ? "column" : "row", gap: stack ? 2 : 12 }}>
              <Text style={[s.pLabel, stack && { flex: 0 }]}>{h.label}</Text>
              <Text style={s.pWhen}>{h.when}</Text>
            </View>
          </Animated.View>
        ))}
      </Animated.View>

      <Animated.View layout={spring} style={s.chips}>
        {HABITS.map((h) => {
          const sel = on.includes(h.k);
          return (
            <Pressable key={h.k} onPress={() => toggle(h.k)} style={({ pressed }) => [s.chip, sel && s.chipOn, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}
              accessibilityRole="checkbox" accessibilityState={{ checked: sel }}>
              <Text maxFontSizeMultiplier={1.35} style={[s.chipText, sel && { color: paper }]}>{sel ? "✓ " : ""}{h.label}</Text>
            </Pressable>
          );
        })}
      </Animated.View>

      <View style={{ flex: 1 }} />
      <Animated.View layout={spring} style={{ paddingBottom: insets.bottom + 8 }}>
        <Text style={s.note}>{on.length > 3 ? "Most people keep two or three going. You can add more later." : "No account needed yet. You can change these any time."}</Text>
        <Pressable disabled={!on.length} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)} style={({ pressed }) => [s.cta, !on.length && { opacity: 0.35 }, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
          <Text maxFontSizeMultiplier={1.35} style={s.ctaText}>{on.length ? `Start with ${on.length === 1 ? "one habit" : `${on.length} habits`}` : "Pick at least one"}</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  step: { color: sage, fontSize: 14, fontWeight: "600" },
  h1: { color: ink, fontSize: 30, lineHeight: 35, fontFamily: "ui-serif", fontWeight: "600", marginTop: 6, letterSpacing: -0.4 },
  preview: { backgroundColor: "#fff", borderRadius: 20, padding: 16, marginTop: 20, borderCurve: "continuous", boxShadow: "0 6px 24px rgba(29,27,24,0.08)", overflow: "hidden" },
  pHead: { color: ink, fontSize: 15, fontWeight: "700", marginBottom: 6 },
  pEmpty: { color: "#1d1b1880", fontSize: 15, paddingVertical: 10 },
  pRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
  pLine: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: line },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: "#1d1b1866" },
  pLabel: { flex: 1, color: ink, fontSize: 16 },
  pWhen: { color: "#1d1b1880", fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 22 },
  chip: { paddingHorizontal: 14, height: 40, borderRadius: 20, borderWidth: 1, borderColor: "#1d1b1840", justifyContent: "center", borderCurve: "continuous" },
  chipOn: { backgroundColor: ink, borderColor: ink },
  chipText: { color: ink, fontSize: 15, fontWeight: "500" },
  note: { color: "#1d1b1899", fontSize: 14, textAlign: "center", marginBottom: 12 },
  cta: { height: 54, borderRadius: 27, backgroundColor: sage, alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  ctaText: { color: "#fff", fontSize: 17, fontWeight: "600" },
});
