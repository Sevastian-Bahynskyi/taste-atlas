// Rolling balance: each digit is a reel that spins to its new value, right to left, and the separators slide as the number
// grows. The change floats up beside it in the accent and fades. Numbers that move this way read as one value changing.
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeOutUp, LinearTransition, ZoomIn, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-rolling-balance",
  name: "Balance whose digits roll, separators slide",
  element: "numbers-data",
  feel: "Each digit spins on its own reel to the new value, rightmost first; a new thousands digit slides in and pushes the comma, while the change drifts up and fades",
  when: "a number people watch change: a balance, a score, a counter, a total in a cart",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "Benji Taylor, Family Values (numbers that slide as you type); number-flow-react-native does this as a library",
};

const navy = "#10243e", cream = "#f4ecdf", coral = "#ff6a4d";
const SIZE = 64, LINE = 76;
const format = (cents: number) => (cents / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function RollingBalance() {
  const insets = useSafeAreaInsets();
  const [cents, setCents] = useState(1248050);
  const [delta, setDelta] = useState<{ v: number; k: number } | null>(null);
  const [log, setLog] = useState([
    { k: 3, when: "Yesterday", what: "Round-ups from 14 card payments", v: 420 },
    { k: 2, when: "Mon", what: "Weekly transfer", v: 5000 },
    { k: 1, when: "12 Dec", what: "Moved to holiday budget", v: -15000 },
  ]);
  const change = (v: number, what = v > 0 ? "Added by you" : "Taken out") => {
    Haptics.impactAsync(v > 0 ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft);
    setCents((c) => Math.max(0, c + v));
    setDelta({ v, k: Date.now() });
    setLog((l) => [{ k: Date.now(), when: "Now", what, v }, ...l].slice(0, 5));
  };
  const text = format(cents);
  const [whole, frac] = text.split(".");
  // key each character by its distance from the decimal point, so a new leading digit mounts instead of every reel shifting
  const chars = [...whole].map((ch, i) => ({ ch, key: `w${whole.length - i}` }));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: navy }} contentContainerStyle={[s.screen, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 20 }]}>
      <Text maxFontSizeMultiplier={1.35} style={s.kicker}>Sea house jar</Text>
      <Text style={s.goal}>€20,000 for Lisbon, summer 2027</Text>
      <View style={{ height: 28, marginTop: 28, justifyContent: "flex-end" }}>
        {delta && (
          <Animated.Text key={delta.k} entering={ZoomIn.springify().dampingRatio(0.7)} exiting={FadeOutUp.duration(500)} style={[s.delta, { color: delta.v > 0 ? coral : cream }]}>
            {delta.v > 0 ? "+" : "−"}€{format(Math.abs(delta.v))}
          </Animated.Text>
        )}
      </View>
      <View style={s.row} accessible accessibilityRole="text" accessibilityLabel={`Balance ${text} euros`}>
        <Text maxFontSizeMultiplier={1.15} style={s.sign}>€</Text>
        {chars.map(({ ch, key }) =>
          /\d/.test(ch)
            ? <Reel key={key} digit={+ch} delay={(whole.length - chars.findIndex((c) => c.key === key)) * 35} />
            : <Animated.Text key={key} layout={LinearTransition.springify().dampingRatio(0.85)} style={s.digit}>{ch}</Animated.Text>
        )}
        <Animated.View layout={LinearTransition.springify().dampingRatio(0.85)} style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: LINE * 0.085 }}>
          <Text maxFontSizeMultiplier={1.15} style={[s.digit, s.point]}>.</Text>
          <Reel digit={+frac[0]} delay={20} small />
          <Reel digit={+frac[1]} delay={0} small />
        </Animated.View>
      </View>
      <Progress value={cents / 2000000} />
      <Text style={s.small}>{Math.round((cents / 2000000) * 100)}% there, €{format(2000000 - cents)} to go</Text>

      <Text style={s.h2}>Recent</Text>
      <View style={{ flex: 1, overflow: "hidden" }}>
        {log.map((e) => (
          <Animated.View key={e.k} entering={FadeIn.duration(250)} layout={LinearTransition.springify().dampingRatio(0.9)} style={s.logRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.logWhat}>{e.what}</Text>
              <Text style={s.logWhen}>{e.when}</Text>
            </View>
            <Text style={[s.logV, e.v < 0 && { color: "#f4ecdf80" }]}>{e.v > 0 ? "+" : "−"}€{format(Math.abs(e.v))}</Text>
          </Animated.View>
        ))}
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[[2500, "+ €25"], [12000, "+ €120"], [-4000, "− €40"]].map(([v, label]) => (
          <Pressable key={label} onPress={() => change(v as number)} style={({ pressed }) => [s.chip, v === 12000 && s.chipMain, { transform: [{ scale: pressed ? 0.96 : 1 }] }]} accessibilityRole="button">
            <Text maxFontSizeMultiplier={1.35} style={[s.chipText, v === 12000 && { color: navy }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable onPress={() => change(1000000 - (cents % 1000000), "Rounded up")} style={{ alignSelf: "center", padding: 14 }} accessibilityRole="button">
        <Text style={s.small}>Round up to the next €10,000</Text>
      </Pressable>
    </ScrollView>
  );
}

function Reel({ digit, delay, small }: { digit: number; delay: number; small?: boolean }) {
  const reduced = useReducedMotion();
  const h = small ? LINE * 0.5 : LINE;
  const y = useSharedValue(-digit * h);
  useEffect(() => {
    y.value = reduced ? withTiming(-digit * h, { duration: 0 }) : withDelay(delay, withSpring(-digit * h, { dampingRatio: 0.82, duration: 700 }));
  }, [digit]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View layout={LinearTransition.springify().dampingRatio(0.85)} entering={ZoomIn.springify().dampingRatio(0.8)} style={{ height: h, overflow: "hidden" }}>
      <Animated.View style={style}>
        {Array.from({ length: 10 }, (_, d) => (
          <Text key={d} style={[s.digit, small && s.cents, { height: h, lineHeight: h }]}>{d}</Text>
        ))}
      </Animated.View>
    </Animated.View>
  );
}

function Progress({ value }: { value: number }) {
  const w = useSharedValue(value);
  useEffect(() => { w.value = withSpring(Math.min(1, value), { dampingRatio: 1, duration: 600 }); }, [value]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={s.track}><Animated.View style={[s.fill, fill]} /></View>
  );
}

const s = StyleSheet.create({
  screen: { flexGrow: 1, paddingHorizontal: 24 },
  kicker: { color: cream, fontSize: 22, fontFamily: "ui-serif", fontWeight: "600" },
  goal: { color: "#f4ecdf99", fontSize: 15, marginTop: 4 },
  row: { flexDirection: "row", alignItems: "flex-end", height: LINE },
  sign: { color: "#f4ecdf80", fontSize: SIZE * 0.6, lineHeight: LINE, fontWeight: "600", marginRight: 4 },
  digit: { color: cream, fontSize: SIZE, lineHeight: LINE, fontWeight: "700", fontVariant: ["tabular-nums"], letterSpacing: -2 },
  point: { fontSize: SIZE * 0.45, height: LINE * 0.5, lineHeight: LINE * 0.5, color: "#f4ecdfb3", letterSpacing: 0 },
  cents: { fontSize: SIZE * 0.45, color: "#f4ecdfb3", letterSpacing: 0 },
  delta: { fontSize: 17, fontWeight: "700", fontVariant: ["tabular-nums"] },
  h2: { color: cream, fontSize: 17, fontWeight: "600", marginTop: 36, marginBottom: 4 },
  logRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#f4ecdf26" },
  logWhat: { color: cream, fontSize: 16 },
  logWhen: { color: "#f4ecdf80", fontSize: 13, marginTop: 2 },
  logV: { color: cream, fontSize: 16, fontWeight: "600", fontVariant: ["tabular-nums"] },
  track: { height: 6, borderRadius: 3, backgroundColor: "#f4ecdf26", marginTop: 28, overflow: "hidden" },
  fill: { height: 6, borderRadius: 3, backgroundColor: coral },
  small: { color: "#f4ecdf99", fontSize: 14, marginTop: 10, fontVariant: ["tabular-nums"] },
  chip: { flex: 1, height: 52, borderRadius: 26, borderWidth: 1, borderColor: "#f4ecdf40", alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  chipMain: { backgroundColor: coral, borderColor: coral },
  chipText: { color: cream, fontSize: 17, fontWeight: "600", fontVariant: ["tabular-nums"] },
});
