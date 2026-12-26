// Pay button that shows its own state: it narrows into a spinner while the payment runs, then becomes a drawn tick and opens
// back up to say what happens next. A decline shakes the button and says why, instead of an alert.
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { Easing, FadeIn, FadeOut, cancelAnimation, interpolateColor, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";

export const meta = {
  id: "n-pay-button",
  name: "Pay button: spinner, then a tick or a shake",
  element: "buttons-controls",
  feel: "The pill narrows into a spinning ring while the payment runs, fills green as a tick draws, then widens to say when it's ready; a decline shakes it and the label explains",
  when: "any action that waits on a server: pay, send, book, submit; keep the result on the button people just pressed",
  deps: ["react-native-reanimated", "react-native-svg", "expo-haptics"],
  credit: "Arshan Adili's state-on-the-control reel (0:03); Family wallet",
};

type State = "idle" | "busy" | "paid" | "declined";
const ink = "#1c1712", crema = "#f5efe6", green = "#2c8a57", red = "#b3362a";
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function PayButton() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<State>("idle");
  const [next, setNext] = useState<"paid" | "declined">("declined");
  const W = width - 40, H = 58;
  const w = useSharedValue(W), spin = useSharedValue(0), tick = useSharedValue(0), shake = useSharedValue(0), tone = useSharedValue(0);

  const pay = () => {
    if (state === "busy") return;
    if (state === "paid") { setState("idle"); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setState("busy");
  };
  useEffect(() => {
    const spring = { dampingRatio: 0.85, duration: 420 };
    if (state === "busy") {
      w.value = withSpring(H, spring);
      tone.value = withTiming(0);
      spin.value = 0;
      spin.value = withRepeat(withTiming(1, { duration: 800, easing: Easing.linear }), -1);
      const t = setTimeout(() => setState(next), 1700);
      return () => clearTimeout(t);
    }
    cancelAnimation(spin);
    if (state === "paid") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      tone.value = withTiming(1, { duration: 200 });
      tick.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) });
      w.value = withDelay(650, withSpring(W, spring));
      setNext("declined");
    } else {
      tick.value = 0;
      tone.value = withTiming(state === "declined" ? 2 : 0, { duration: 200 });
      w.value = withSpring(W, spring);
      if (state === "declined") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        shake.value = withDelay(250, withSequence(...[-12, 10, -8, 6, -3, 0].map((x) => withTiming(x, { duration: 55 }))));
        setNext("paid");
      }
    }
  }, [state]);

  const pill = useAnimatedStyle(() => ({
    width: w.value,
    backgroundColor: interpolateColor(tone.value, [0, 1, 2], [ink, green, red]),
    transform: [{ translateX: shake.value }],
  }));
  const ring = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const check = useAnimatedProps(() => ({ strokeDashoffset: 30 * (1 - tick.value) }));
  // the tick sits in the middle of the circle, then slides to the leading edge as the pill opens for the message
  const tickAt = useAnimatedStyle(() => ({ transform: [{ translateX: (H - 28) / 2 + ((w.value - H) / (W - H)) * (18 - (H - 28) / 2) }] }));
  const wide = useAnimatedStyle(() => ({ opacity: w.value > W * 0.7 ? withTiming(1, { duration: 150 }) : 0 }));

  const label = state === "idle" ? "Pay €4.60" : state === "paid" ? "Paid, ready at the bar in about 4 min" : state === "declined" ? "Card declined, tap to try again" : "";

  return (
    <ScrollView style={{ flex: 1, backgroundColor: crema }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 56 }}>
      <Image source={{ uri: "https://picsum.photos/id/431/900/700" }} style={{ height: 300, marginHorizontal: 20, borderRadius: 24 }} />
      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <Text maxFontSizeMultiplier={1.15} style={s.title}>Flat white, oat</Text>
        <Text maxFontSizeMultiplier={1.35} style={s.sub}>Double shot of the Huila washed, from Kava Lab in Podil</Text>
        <View style={s.lines}>
          {[["Flat white, oat", "€4.20"], ["Takeaway cup", "€0.40"], ["Total", "€4.60"]].map(([k, v], i) => (
            <View key={k} style={s.line}><Text maxFontSizeMultiplier={1.4} style={[s.k, i === 2 && s.bold]}>{k}</Text><Text maxFontSizeMultiplier={1.4} style={[s.k, i === 2 && s.bold]}>{v}</Text></View>
          ))}
        </View>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ alignItems: "center", paddingBottom: insets.bottom + 8 }}>
        <Pressable onPress={pay} accessibilityRole="button" accessibilityLabel={state === "busy" ? "Paying" : label} accessibilityState={{ busy: state === "busy" }}>
          {({ pressed }) => (
            <Animated.View style={[s.pill, { height: H, transform: [{ scale: pressed && state !== "busy" ? 0.97 : 1 }] }, pill]}>
              {state === "busy" && (
                <Animated.View entering={FadeIn.delay(150)} style={ring}>
                  <Svg width={26} height={26}><AnimatedCircle cx={13} cy={13} r={10} stroke={crema} strokeWidth={2.6} fill="none" strokeDasharray="44 63" strokeLinecap="round" /></Svg>
                </Animated.View>
              )}
              {state === "paid" && (
                <Animated.View style={[{ position: "absolute", left: 0 }, tickAt]}>
                  <Svg width={28} height={28} viewBox="0 0 28 28">
                    <AnimatedPath d="M7 14.5l4.5 4.5L21 9.5" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={30} animatedProps={check} />
                  </Svg>
                </Animated.View>
              )}
              {state !== "busy" && (
                <Animated.Text key={state} entering={FadeIn.duration(200)} exiting={FadeOut.duration(80)} numberOfLines={1} style={[s.label, wide, state === "paid" && { paddingLeft: 40 }]}>{label}</Animated.Text>
              )}
            </Animated.View>
          )}
        </Pressable>
        <Pressable onPress={() => setNext((n) => (n === "paid" ? "declined" : "paid"))} hitSlop={8} style={{ marginTop: 12 }}>
          <Text maxFontSizeMultiplier={1.35} style={s.next}>Demo: the next payment will be {next === "paid" ? "accepted" : "declined"} (tap to switch)</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  title: { color: ink, fontSize: 28, fontWeight: "700", letterSpacing: -0.5 },
  sub: { color: "#1c171299", fontSize: 15, marginTop: 4 },
  lines: { marginTop: 18 },
  line: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 9, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#1c171226" },
  k: { color: ink, fontSize: 16, fontVariant: ["tabular-nums"] },
  bold: { fontWeight: "700" },
  pill: { borderRadius: 29, alignItems: "center", justifyContent: "center", overflow: "hidden", borderCurve: "continuous" },
  label: { color: "#fff", fontSize: 17, fontWeight: "600", paddingHorizontal: 16 },
  next: { color: "#1c171280", fontSize: 13 },
});
