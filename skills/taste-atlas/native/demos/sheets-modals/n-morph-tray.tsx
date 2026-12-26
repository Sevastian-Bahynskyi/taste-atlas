// Morphing tray: the button itself grows into a tray; each step has its own height, so moving forward is visible as the tray
// resizes while the content slides in the direction you are going. The first step closes with ×, later steps go back with ‹.
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Easing, interpolate, interpolateColor, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

export const meta = {
  id: "n-morph-tray",
  name: "Button that grows into a tray, one height per step",
  element: "sheets-modals",
  feel: "The pill swells into a white tray from where it sits; each step resizes the tray and slides its content the way you are going, and the last step folds back into the pill",
  when: "short flows of two to four steps started from one button: split, send, invite, confirm",
  deps: ["react-native-reanimated", "react-native-svg", "expo-haptics"],
  credit: "Benji Taylor, Family Values (dynamic trays)",
};

const ink = "#161616", page = "#efeae2", accent = "#3b5bfd", sub = "#7a756d";
// monograms in one neutral tone, like Contacts: four pastel avatars is a generated-app tell (use real photos when the app has them)
const FRIENDS = [{ n: "Sofiia", i: "SK" }, { n: "Danylo", i: "DM" }, { n: "Ira", i: "IH" }, { n: "Max", i: "MB" }];
const ITEMS: [string, string, number][] = [["Borscht with smoked pear", "×2", 19.0], ["Duck, sour cherry", "×2", 52.4], ["Varenyky with cheese", "×1", 14.2], ["Natural wine, Beykush", "×1", 48.0], ["Honey cake", "×1", 15.0]];
const TOTAL = 148.6;
const spring = { dampingRatio: 0.9, duration: 480 };
type Step = 0 | 1 | 2 | 3; // 0 closed, 1 how, 2 who, 3 sent

export default function MorphTray() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const stack = useWindowDimensions().fontScale > 1.5; // at accessibility text sizes, rows stack instead of squeezing
  const [step, setStep] = useState<Step>(0);
  const [dir, setDir] = useState(1);
  const [who, setWho] = useState([0, 1, 2]);
  const [how, setHow] = useState<"even" | "items" | "own">("even");
  const [mine, setMine] = useState([0]); // the dishes that were yours
  const [owes, setOwes] = useState([30, 30, 30, 0]);
  const [h, setH] = useState(56);
  const open = useSharedValue(0);
  const height = useSharedValue(56);

  const go = (next: Step) => {
    setDir(next >= step ? 1 : -1);
    if (next === 0) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft); setH(56); }
    else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(next);
  };
  useEffect(() => { open.value = withSpring(step ? 1 : 0, spring); }, [step]);
  useEffect(() => { height.value = reduced ? withTiming(h, { duration: 150 }) : withSpring(h, spring); }, [h]);
  useEffect(() => {
    if (step !== 3) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const t = setTimeout(() => go(0), 1600);
    return () => clearTimeout(t);
  }, [step]);

  const tray = useAnimatedStyle(() => ({
    height: height.value,
    left: interpolate(open.value, [0, 1], [20, 10]),
    right: interpolate(open.value, [0, 1], [20, 10]),
    borderRadius: interpolate(open.value, [0, 1], [28, 36]),
    backgroundColor: interpolateColor(open.value, [0, 1], [ink, "#ffffff"]),
  }));
  const pillLabel = useAnimatedStyle(() => ({ opacity: interpolate(open.value, [0, 0.3], [1, 0], "clamp") }));
  const shade = useAnimatedStyle(() => ({ opacity: open.value * 0.35 }));
  const each = (TOTAL / (who.length + 1)).toFixed(2);
  const others = TOTAL - mine.reduce((sum, i) => sum + ITEMS[i][2], 0), asked = owes.reduce((a, b) => a + b, 0);

  const enter = () => {
    "worklet";
    return { initialValues: { opacity: 0, transform: [{ translateX: 36 * dir }] }, animations: { opacity: withDelay(60, withTiming(1, { duration: 200 })), transform: [{ translateX: withSpring(0, spring) }] } };
  };
  const exit = () => {
    "worklet";
    return { initialValues: { opacity: 1, transform: [{ translateX: 0 }] }, animations: { opacity: withTiming(0, { duration: 120 }), transform: [{ translateX: withTiming(-36 * dir, { duration: 200 }) }] } };
  };
  const measure = (e: { nativeEvent: { layout: { height: number } } }) => setH(Math.round(e.nativeEvent.layout.height));

  return (
    <View style={{ flex: 1, backgroundColor: page }}>
      <View style={{ paddingTop: insets.top + 60, paddingHorizontal: 24 }}>
        <Text maxFontSizeMultiplier={1.35} style={s.kicker}>Friday 12 December, 21:40</Text>
        <Text maxFontSizeMultiplier={1.15} style={s.title}>Kanapa, Andriivskyi Descent</Text>
        {ITEMS.map(([n, q, p]) => (
          <View key={n} style={[s.item, stack && { flexDirection: "column", alignItems: "flex-start", gap: 2 }]}>
            <Text style={[s.itemName, stack && { flex: 0 }]}>{n}</Text>
            <Text style={s.itemQty}>{q}</Text>
            <Text style={s.itemPrice}>€{p.toFixed(2)}</Text>
          </View>
        ))}
        <View style={[s.item, { borderBottomWidth: 0, marginTop: 6 }]}>
          <Text style={[s.itemName, { fontWeight: "700" }]}>Total</Text>
          <Text style={[s.itemPrice, { fontWeight: "700", fontSize: 20 }]}>€{TOTAL.toFixed(2)}</Text>
        </View>
      </View>

      <Animated.View pointerEvents={step ? "auto" : "none"} style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, shade]}>
        <Pressable style={{ flex: 1 }} onPress={() => go(0)} accessibilityLabel="Close" />
      </Animated.View>

      <Animated.View style={[s.tray, { bottom: insets.bottom + 8 }, tray]}>
        {step === 0 && (
          <Pressable style={StyleSheet.absoluteFill} onPress={() => go(1)} accessibilityRole="button" accessibilityLabel="Split the bill">
            {({ pressed }) => (
              <Animated.View style={[s.pill, pillLabel, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text maxFontSizeMultiplier={1.35} style={s.pillText}>Split the bill</Text>
              </Animated.View>
            )}
          </Pressable>
        )}
        {step === 1 && (
          <Animated.View key="how" entering={enter} exiting={exit} style={s.step} onLayout={measure}>
            <Header title="How do you want to split?" icon="close" onPress={() => go(0)} />
            {([["even", "Evenly", `€${(TOTAL / 4).toFixed(2)} each for four`], ["items", "I pay for what I had", "Tick your dishes, the rest is theirs"], ["own", "My own amounts", "Set what each person owes"]] as const).map(([k, t, d]) => (
              <Pressable key={k} onPress={() => { setHow(k); go(2); }} style={({ pressed }) => [s.option, pressed && { backgroundColor: "#f2f2f2" }]} accessibilityRole="button">
                <View style={{ flex: 1 }}>
                  <Text maxFontSizeMultiplier={1.35} style={s.optTitle}>{t}</Text>
                  <Text maxFontSizeMultiplier={1.35} style={s.optSub}>{d}</Text>
                </View>
                <Text style={s.chev}>›</Text>
              </Pressable>
            ))}
          </Animated.View>
        )}
        {step === 2 && how === "items" && (
          <Animated.View key="items" entering={enter} exiting={exit} style={s.step} onLayout={measure}>
            <Header title="What was yours?" icon="back" onPress={() => go(1)} />
            {ITEMS.map(([n, , p], i) => {
              const on = mine.includes(i);
              return (
                <Pressable key={n} onPress={() => { Haptics.selectionAsync(); setMine((m) => (on ? m.filter((x) => x !== i) : [...m, i])); }} style={s.option} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                  <View style={[s.tick, on && { backgroundColor: accent, borderColor: accent }]}>{on && <Text maxFontSizeMultiplier={1} style={s.tickText}>✓</Text>}</View>
                  <Text maxFontSizeMultiplier={1.35} style={[s.itemName, { fontWeight: on ? "600" : "400" }]}>{n}</Text>
                  <Text maxFontSizeMultiplier={1.35} style={s.itemPrice}>€{p.toFixed(2)}</Text>
                </Pressable>
              );
            })}
            <Send off={!others} label={others ? `Request €${others.toFixed(2)} from the others` : "Then it is all yours"} onPress={() => go(3)} />
          </Animated.View>
        )}
        {step === 2 && how === "own" && (
          <Animated.View key="own" entering={enter} exiting={exit} style={s.step} onLayout={measure}>
            <Header title="Who owes what?" icon="back" onPress={() => go(1)} />
            {FRIENDS.map((f, i) => (
              <View key={f.n} style={s.option}>
                <Text maxFontSizeMultiplier={1.35} style={[s.optTitle, { flex: 1 }]}>{f.n}</Text>
                {[-5, 5].map((by) => (
                  <Pressable key={by} disabled={by < 0 ? !owes[i] : asked + by > TOTAL} onPress={() => { Haptics.selectionAsync(); setOwes((o) => o.map((v, k) => (k === i ? v + by : v))); }} hitSlop={6} style={({ pressed }) => [s.round, (pressed || (by < 0 ? !owes[i] : asked + by > TOTAL)) && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel={`${f.n} ${by < 0 ? "less" : "more"}`}>
                    <Text style={s.sign}>{by < 0 ? "−" : "+"}</Text>
                  </Pressable>
                )).toSpliced(1, 0, <Text key="v" maxFontSizeMultiplier={1.35} style={s.owed}>€{owes[i]}</Text>)}
              </View>
            ))}
            <Send off={!asked} label={asked ? `Request €${asked} in all` : "Set an amount first"} onPress={() => go(3)} />
          </Animated.View>
        )}
        {step === 2 && how === "even" && (
          <Animated.View key="who" entering={enter} exiting={exit} style={s.step} onLayout={measure}>
            <Header title="Who was there?" icon="back" onPress={() => go(1)} />
            <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 6, marginTop: 8 }}>
              {FRIENDS.map((f, i) => {
                const on = who.includes(i);
                return (
                  <Pressable key={f.n} onPress={() => { Haptics.selectionAsync(); setWho((w) => (on ? w.filter((x) => x !== i) : [...w, i])); }} style={{ alignItems: "center", gap: 6 }} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                    <View style={[s.face, on ? { backgroundColor: ink } : { borderWidth: 1.5, borderColor: "#d6d1c8" }, { transform: [{ scale: on ? 1 : 0.92 }] }]}><Text maxFontSizeMultiplier={1.35} style={[s.faceText, !on && { color: sub }]}>{f.i}</Text></View>
                    <Text maxFontSizeMultiplier={1.35} style={[s.faceName, !on && { color: sub }]}>{f.n}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={s.math}>€{TOTAL.toFixed(2)} ÷ {who.length + 1} people (you included) = <Text style={{ color: ink, fontWeight: "700" }}>€{each}</Text></Text>
            <Send off={!who.length} label={who.length ? `Request €${each} from ${who.length}` : "Pick at least one person"} onPress={() => go(3)} />
          </Animated.View>
        )}
        {step === 3 && (
          <Animated.View key="sent" entering={enter} exiting={exit} style={[s.step, { alignItems: "center", paddingVertical: 28 }]} onLayout={measure}>
            <Check />
            <Text maxFontSizeMultiplier={1.35} style={[s.optTitle, { marginTop: 12 }]}>Requests sent</Text>
            <Text maxFontSizeMultiplier={1.35} style={s.optSub}>You'll get a note when each one pays</Text>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

function Send({ label, off, onPress }: { label: string; off: boolean; onPress: () => void }) {
  return (
    <Pressable disabled={off} onPress={onPress} style={({ pressed }) => [s.cta, off && { opacity: 0.4 }, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
      <Text maxFontSizeMultiplier={1.35} style={s.ctaText}>{label}</Text>
    </Pressable>
  );
}

function Header({ title, icon, onPress }: { title: string; icon: "close" | "back"; onPress: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8, paddingHorizontal: 6 }}>
      <Text maxFontSizeMultiplier={1.35} style={[s.trayTitle, { flex: 1 }]}>{title}</Text>
      <Pressable onPress={onPress} hitSlop={10} style={s.round} accessibilityRole="button" accessibilityLabel={icon === "close" ? "Close" : "Back"}>
        <Text style={{ fontSize: icon === "close" ? 18 : 24, color: ink, marginTop: icon === "close" ? 0 : -3 }}>{icon === "close" ? "×" : "‹"}</Text>
      </Pressable>
    </View>
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
function Check() {
  const d = useSharedValue(0);
  useEffect(() => { d.value = withDelay(150, withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) })); }, []);
  const props = useAnimatedProps(() => ({ strokeDashoffset: 40 * (1 - d.value) }));
  return (
    <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: accent, alignItems: "center", justifyContent: "center" }}>
      <Svg width={28} height={28} viewBox="0 0 28 28"><AnimatedPath d="M6 14.5l5 5L22 8.5" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={40} animatedProps={props} /></Svg>
    </View>
  );
}

const s = StyleSheet.create({
  kicker: { color: sub, fontSize: 14 },
  title: { color: ink, fontSize: 28, fontFamily: "ui-serif", fontWeight: "600", marginTop: 4, marginBottom: 18 },
  item: { flexDirection: "row", alignItems: "baseline", paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#16161626", gap: 10 },
  itemName: { flex: 1, color: ink, fontSize: 16 },
  itemQty: { color: sub, fontSize: 15, fontVariant: ["tabular-nums"] },
  itemPrice: { color: ink, fontSize: 16, fontVariant: ["tabular-nums"], minWidth: 64, textAlign: "right" },
  tray: { position: "absolute", overflow: "hidden", borderCurve: "continuous", boxShadow: "0 12px 40px rgba(0,0,0,0.18)" },
  pill: { flex: 1, alignItems: "center", justifyContent: "center" },
  pillText: { color: "#fff", fontSize: 17, fontWeight: "600" },
  step: { position: "absolute", top: 0, left: 0, right: 0, padding: 16 },
  trayTitle: { color: ink, fontSize: 19, fontWeight: "700" },
  round: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#f0f0f0", alignItems: "center", justifyContent: "center" },
  option: { flexDirection: "row", alignItems: "center", paddingHorizontal: 6, paddingVertical: 12, borderRadius: 14 },
  optTitle: { color: ink, fontSize: 17, fontWeight: "600" },
  optSub: { color: sub, fontSize: 14, marginTop: 2 },
  tick: { width: 24, height: 24, borderRadius: 8, borderWidth: 1.5, borderColor: "#c9c4bb", alignItems: "center", justifyContent: "center", marginRight: 12 },
  tickText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  sign: { fontSize: 20, lineHeight: 24, color: ink },
  owed: { width: 64, textAlign: "center", color: ink, fontSize: 17, fontWeight: "600", fontVariant: ["tabular-nums"] },
  chev: { color: "#b5b0a8", fontSize: 24 },
  face: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  faceText: { color: "#fff", fontSize: 17, fontWeight: "600", letterSpacing: 0.5 },
  faceName: { color: ink, fontSize: 13, fontWeight: "500" },
  math: { color: sub, fontSize: 14, textAlign: "center", marginTop: 18, fontVariant: ["tabular-nums"] },
  cta: { backgroundColor: accent, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center", marginTop: 14, borderCurve: "continuous" },
  ctaText: { color: "#fff", fontSize: 17, fontWeight: "600", fontVariant: ["tabular-nums"] },
});
