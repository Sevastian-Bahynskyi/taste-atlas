// Chart scrub: touch the line and a hairline follows your finger, snapping to each point with a selection tick while the
// header shows that moment's value and date. Switching the range morphs the line instead of redrawing it.
import * as Haptics from "expo-haptics";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-chart-scrub",
  name: "Line chart you scrub with a thumb",
  element: "numbers-data",
  feel: "A hairline and a ringed point follow the finger and click into each data point with a selection tick; the big number above becomes that day's value, and a new range morphs the line",
  when: "any history someone wants to read at a point: prices, weight, sleep, spending, energy",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics"],
  credit: "Robinhood and Apple Stocks",
};

const N = 60, TODAY = 8409.54;
const paper = "#f7f5f0", ink = "#151515", up = "#0b7a53", down = "#d2492a";
const RANGES = ["1D", "1W", "1M", "1Y", "5Y"] as const;
type Range = (typeof RANGES)[number];

// deterministic walks so the demo looks the same every time
function series(seed: number, drift: number, vol: number, start: number) {
  let r = seed, v = start;
  const out: number[] = [];
  for (let i = 0; i < N; i++) {
    r = (r * 16807) % 2147483647;
    v *= 1 + drift + ((r / 2147483647) - 0.5) * vol;
    out.push(v);
  }
  return out.map((p) => (p * TODAY) / out[N - 1]); // one fund has one price today, whatever range you look at
}
const DATA: Record<Range, { values: number[]; label: (i: number) => string }> = {
  "1D": { values: series(7, 0.0004, 0.006, 8160), label: (i) => `Today ${String(9 + Math.floor((i * 8) / N)).padStart(2, "0")}:${String(Math.floor(((i * 8 * 60) / N) % 60)).padStart(2, "0")}` },
  "1W": { values: series(11, 0.0008, 0.01, 7990), label: (i) => ["Mon", "Tue", "Wed", "Thu", "Fri"][Math.floor((i * 5) / N)] + " 8–14 Dec" },
  "1M": { values: series(5, 0.001, 0.018, 7800), label: (i) => `${15 + Math.floor((i * 30) / N)} ${15 + Math.floor((i * 30) / N) > 30 ? "Dec" : "Nov"}`.replace(/^(\d+) Dec$/, (_, d) => `${d - 30} Dec`) },
  "1Y": { values: series(3, -0.0006, 0.03, 9100), label: (i) => ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Math.floor((i * 12) / N)] + " 2026" },
  "5Y": { values: series(13, 0.004, 0.05, 4200), label: (i) => String(2022 + Math.floor((i * 5) / N)) },
};
const money = (v: number) => "€" + v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ChartScrub() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const H = 240, PAD = 16;
  const [range, setRange] = useState<Range>("1M");
  const [idx, setIdx] = useState<number | null>(null);

  const scale = (vals: number[]) => {
    const min = Math.min(...vals), max = Math.max(...vals);
    return vals.map((v) => PAD + (1 - (v - min) / (max - min)) * (H - PAD * 2));
  };
  const ys = useMemo(() => scale(DATA[range].values), [range]);
  const from = useSharedValue(ys), to = useSharedValue(ys), t = useSharedValue(1);
  const step = width / (N - 1);

  const pickRange = (r: Range) => {
    if (r === range) return;
    Haptics.selectionAsync();
    from.value = to.value.map((y, i) => y + (from.value[i] - y) * (1 - t.value)); // start from what is on screen now
    to.value = scale(DATA[r].values);
    t.value = 0;
    t.value = withSpring(1, { dampingRatio: 1, duration: 600 });
    setRange(r);
  };

  const scrubX = useSharedValue(-1);
  const scrubIdx = useSharedValue(-1);
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => { scrubX.value = e.x; },
    onUpdate: (e) => { scrubX.value = e.x; },
    onFinalize: () => { scrubX.value = -1; },
  });
  useAnimatedReaction(() => (scrubX.value < 0 ? -1 : Math.max(0, Math.min(N - 1, Math.round(scrubX.value / step)))), (i, prev) => {
    if (i === prev) return;
    scrubIdx.value = i;
    scheduleOnRN(setIdx, i < 0 ? null : i);
    if (i >= 0) scheduleOnRN(Haptics.selectionAsync);
  });

  const lineProps = useAnimatedProps(() => {
    let d = "";
    for (let i = 0; i < N; i++) {
      const y = from.value[i] + (to.value[i] - from.value[i]) * t.value;
      d += (i ? "L" : "M") + (i * step).toFixed(1) + " " + y.toFixed(1);
    }
    return { d };
  });
  const areaProps = useAnimatedProps(() => {
    let d = "";
    for (let i = 0; i < N; i++) d += (i ? "L" : "M") + (i * step).toFixed(1) + " " + (from.value[i] + (to.value[i] - from.value[i]) * t.value).toFixed(1);
    return { d: d + `L${width} ${H}L0 ${H}Z` };
  });
  const cursor = useAnimatedStyle(() => {
    const i = scrubIdx.value;
    const on = scrubX.value >= 0 && i >= 0;
    const y = i >= 0 ? from.value[i] + (to.value[i] - from.value[i]) * t.value : 0;
    return { opacity: withTiming(on ? 1 : 0, { duration: on ? 80 : 200 }), transform: [{ translateX: i * step }, { translateY: y }] };
  });
  const hair = useAnimatedStyle(() => ({ opacity: withTiming(scrubX.value >= 0 ? 1 : 0, { duration: 120 }), transform: [{ translateX: Math.max(0, scrubIdx.value) * step }] }));
  const dim = useAnimatedStyle(() => ({ opacity: withTiming(scrubX.value >= 0 ? 0.35 : 0, { duration: 150 }), left: Math.max(0, scrubIdx.value) * step }));

  const vals = DATA[range].values;
  const shown = idx ?? N - 1;
  const diff = vals[shown] - vals[0];
  const color = vals[N - 1] >= vals[0] ? up : down;

  return (
    <View style={{ flex: 1, backgroundColor: paper, paddingTop: insets.top + 60 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Text style={s.name}>Northwind World Index</Text>
        <Text maxFontSizeMultiplier={1.15} style={s.value} accessibilityLiveRegion="polite">{money(vals[shown])}</Text>
        <Text maxFontSizeMultiplier={1.35} style={[s.diff, { color: diff >= 0 ? up : down }]}>
          {diff >= 0 ? "▲" : "▼"} {money(Math.abs(diff))} ({((Math.abs(diff) / vals[0]) * 100).toFixed(2)}%)
          <Text maxFontSizeMultiplier={1.35} style={s.when}>  {idx === null ? { "1D": "today", "1W": "this week", "1M": "past month", "1Y": "past year", "5Y": "past 5 years" }[range] : DATA[range].label(idx)}</Text>
        </Text>
      </View>

      <GestureDetector gesture={pan}>
        <View style={{ height: H, marginTop: 28 }} accessible accessibilityLabel={`Price chart, ${range}. Touch and drag to read values.`}>
          <Svg width={width} height={H}>
            <Defs>
              <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.16} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <AnimatedPath animatedProps={areaProps} fill="url(#fill)" />
            <AnimatedPath animatedProps={lineProps} stroke={color} strokeWidth={2.2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </Svg>
          <Animated.View pointerEvents="none" style={[s.dim, dim]} />
          <Animated.View pointerEvents="none" style={[s.hair, hair]} />
          <Animated.View pointerEvents="none" style={[s.cursor, { borderColor: color }, cursor]} />
        </View>
      </GestureDetector>

      <View style={s.ranges}>
        {RANGES.map((r) => (
          <Pressable key={r} onPress={() => pickRange(r)} hitSlop={8} style={[s.range, r === range && { backgroundColor: color }]} accessibilityRole="button" accessibilityState={{ selected: r === range }}>
            <Text maxFontSizeMultiplier={1.35} style={[s.rangeText, r === range && { color: "#fff" }]}>{r}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.stats}>
        {[["Open", money(vals[0])], ["High", money(Math.max(...vals))], ["Low", money(Math.min(...vals))], ["Fees", "0.12% a year"]].map(([k, v]) => (
          <View key={k} style={s.stat}>
            <Text maxFontSizeMultiplier={1.35} style={s.statK}>{k}</Text>
            <Text maxFontSizeMultiplier={1.35} style={s.statV}>{v}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

const s = StyleSheet.create({
  name: { color: ink, fontSize: 17, fontWeight: "600" },
  value: { color: ink, fontSize: 44, fontWeight: "700", letterSpacing: -1, marginTop: 4, fontVariant: ["tabular-nums"] },
  diff: { fontSize: 15, fontWeight: "600", marginTop: 4, fontVariant: ["tabular-nums"] },
  when: { color: "#15151599", fontWeight: "400" },
  dim: { position: "absolute", top: 0, bottom: 0, right: 0, backgroundColor: paper },
  hair: { position: "absolute", top: 0, bottom: 0, left: -0.5, width: 1, backgroundColor: "#15151555" },
  cursor: { position: "absolute", left: -7, top: -7, width: 14, height: 14, borderRadius: 7, borderWidth: 3, backgroundColor: paper },
  ranges: { flexDirection: "row", justifyContent: "space-between", marginHorizontal: 20, marginTop: 18 },
  range: { paddingHorizontal: 14, height: 32, borderRadius: 16, justifyContent: "center", borderCurve: "continuous" },
  rangeText: { color: ink, fontSize: 14, fontWeight: "600", fontVariant: ["tabular-nums"] },
  stats: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: 20, marginTop: 30, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#15151533" },
  stat: { width: "50%", paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#15151533" },
  statK: { color: "#15151599", fontSize: 13 },
  statV: { color: ink, fontSize: 17, fontWeight: "600", marginTop: 2, fontVariant: ["tabular-nums"] },
});
