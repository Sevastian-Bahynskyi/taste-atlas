// Pull to refresh that draws: pulling the forecast down raises a sun over a horizon line, its arc filling with the distance;
// at the line you feel a tick and the label says "Release". Letting go keeps the sun up, its rays turn while fresh data loads,
// then the list closes the gap. iOS overscroll; on Android use RefreshControl with the brand colour.
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Extrapolation, LinearTransition, interpolate, useAnimatedProps, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withRepeat, withTiming, cancelAnimation, Easing } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-pull-sunrise",
  name: "Pull to refresh that raises a sun",
  element: "lists-sections",
  feel: "Pull down and a sun rises over a thin horizon as its arc fills; at the line a tick and \"Release to update\", let go and the rays turn while the hours below change",
  when: "a list that people refresh by habit, where a branded indicator earns its place: weather, transit, a feed",
  deps: ["react-native-reanimated", "react-native-svg", "expo-haptics"],
  credit: "Arshan Adili's lists reel; CARROT Weather",
};

const sky = "#f3ede2", ink = "#20262e", sun = "#f08a24";
const THRESH = 86, HOLD = 74;
const HOURS = ["Now", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "00:00"];
const temps = (k: number) => HOURS.map((_, i) => Math.round(6 - i * 0.6 + Math.sin(i + k) * 1.4));
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function PullSunrise() {
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);
  const [stamp, setStamp] = useState("Updated 14 min ago");
  const y = useSharedValue(0);
  const spin = useSharedValue(0);
  const dragging = useSharedValue(false);

  const start = () => {
    setBusy(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => { setRound((r) => r + 1); setStamp("Updated just now"); setBusy(false); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }, 1600);
  };
  const tick = () => Haptics.selectionAsync();
  useAnimatedReaction(() => dragging.value && -y.value > THRESH, (past, was) => { if (past && !was) scheduleOnRN(tick); });

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => { y.value = e.contentOffset.y; },
    onBeginDrag: () => { dragging.value = true; },
    onEndDrag: (e) => {
      dragging.value = false;
      if (-e.contentOffset.y > THRESH) {
        spin.value = 0;
        spin.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.linear }), -1);
        scheduleOnRN(start);
      }
    },
  });

  // the indicator reads the pull while dragging, and stays fully drawn while the refresh runs
  const pull = useAnimatedStyle(() => ({ opacity: busy ? 1 : interpolate(-y.value, [10, 40], [0, 1], Extrapolation.CLAMP) }));
  const arc = useAnimatedProps(() => ({ strokeDashoffset: busy ? 0 : 76 * (1 - Math.min(1, Math.max(0, -y.value / THRESH))) }));
  const disc = useAnimatedProps(() => ({ cy: busy ? 26 : interpolate(-y.value, [0, THRESH], [52, 26], Extrapolation.CLAMP) }));
  const rays = useAnimatedStyle(() => ({ opacity: busy ? 1 : interpolate(-y.value, [THRESH - 10, THRESH], [0, 1], Extrapolation.CLAMP), transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const label = useAnimatedStyle(() => ({ opacity: busy ? 0 : interpolate(-y.value, [30, 60], [0, 1], Extrapolation.CLAMP) }));
  useEffect(() => { if (!busy) cancelAnimation(spin); }, [busy]);

  const t = temps(round);
  return (
    <View style={{ flex: 1, backgroundColor: sky }}>
      <Animated.View pointerEvents="none" style={[s.indicator, { top: insets.top + 54 }, pull]}>
        <View style={{ width: 120, height: 56 }}>
          <Animated.View style={[StyleSheet.absoluteFill, { alignItems: "center" }, rays]}>
            <Svg width={120} height={52}>{Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <Line key={i} x1={60 + Math.cos(a) * 20} y1={26 + Math.sin(a) * 20} x2={60 + Math.cos(a) * 26} y2={26 + Math.sin(a) * 26} stroke={sun} strokeWidth={2} strokeLinecap="round" />;
            })}</Svg>
          </Animated.View>
          <Svg width={120} height={56} style={StyleSheet.absoluteFill}>
            <AnimatedPath d="M36 52 A24 24 0 0 1 84 52" stroke={ink} strokeOpacity={0.35} strokeWidth={1.5} fill="none" strokeDasharray={76} animatedProps={arc} />
            <AnimatedCircle cx={60} r={12} fill={sun} animatedProps={disc} />
            <Line x1={8} y1={52.5} x2={112} y2={52.5} stroke={ink} strokeWidth={1} strokeOpacity={0.4} />
            <Path d="M0 56 H120" stroke={sky} strokeWidth={6} />
          </Svg>
        </View>
        <Animated.Text style={[s.pullText, label]}>Pull, then release to update</Animated.Text>
      </Animated.View>

      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: insets.bottom + 24 }}>
        {busy && <Animated.View layout={LinearTransition} style={{ height: HOLD }} />}
        <Animated.View layout={LinearTransition.springify().dampingRatio(0.9)} style={s.sheet}>
          <Text maxFontSizeMultiplier={1.35} style={s.place}>Lviv</Text>
          <Text maxFontSizeMultiplier={1.15} style={s.big}>{t[0]}°</Text>
          <Text style={s.cond}>Light snow until 17:00, then clearing</Text>
          <Text maxFontSizeMultiplier={1.35} style={s.stamp}>{stamp}</Text>
          <View style={{ marginTop: 18 }}>
            {HOURS.map((h, i) => (
              <View key={h} style={s.row}>
                <Text maxFontSizeMultiplier={1.4} style={s.hour}>{h}</Text>
                <View style={s.barTrack}><View style={[s.bar, { width: `${30 + (t[i] + 4) * 6}%` }]} /></View>
                <Text maxFontSizeMultiplier={1.4} style={s.temp}>{t[i]}°</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  indicator: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  pullText: { color: "#20262e99", fontSize: 13, marginTop: 4 },
  sheet: { backgroundColor: sky, paddingHorizontal: 22 },
  place: { color: ink, fontSize: 20, fontWeight: "600" },
  big: { color: ink, fontSize: 88, fontWeight: "200", letterSpacing: -4, marginTop: -4, fontVariant: ["tabular-nums"] },
  cond: { color: ink, fontSize: 17 },
  stamp: { color: "#20262e80", fontSize: 13, marginTop: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#20262e22" },
  hour: { minWidth: 52, color: ink, fontSize: 15, fontVariant: ["tabular-nums"] },
  barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: "#20262e12" },
  bar: { height: 6, borderRadius: 3, backgroundColor: "#20262e40" },
  temp: { minWidth: 34, textAlign: "right", color: ink, fontSize: 15, fontWeight: "600", fontVariant: ["tabular-nums"] },
});
