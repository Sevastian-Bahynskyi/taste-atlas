// Hold to send: the button fills while you hold, ticks at each quarter, rewinds on an early release and draws a check when done.
// Use for money, deletion and anything you can't take back; a plain tap is still better for everything else.
import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, cancelAnimation, interpolate, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-hold-to-send",
  name: "Hold to send, rewinds if you let go",
  element: "buttons-controls",
  feel: "The pill fills under your thumb with a light tick every quarter; let go early and it springs back with a hint, hold through and a check draws itself",
  when: "irreversible money or delete actions where one stray tap would hurt",
  deps: ["react-native-reanimated", "react-native-svg", "expo-haptics"],
  credit: "Arshan Adili's state-on-the-control reel (0:04); Why Zero",
};

const HOLD_MS = 1100;
const ink = "#14231c", paper = "#f3efe6", moss = "#2f5d46", lime = "#c8f060";
const AnimatedPath = Animated.createAnimatedComponent(Path);
const tick = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

export default function HoldToSend() {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);
  const press = useSharedValue(0);
  const done = useSharedValue(0);
  const [state, setState] = useState<"idle" | "early" | "sent">("idle");
  const [width, setWidth] = useState(0);
  const tapAfterSent = useRef(false); // the release that completes a hold must not count as the tap that resets it

  const finish = () => { setState("sent"); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); };
  useAnimatedReaction(() => Math.floor(progress.value * 4), (q, prev) => {
    if (prev !== null && q > prev && q < 4) scheduleOnRN(tick);
  });

  const onPressIn = () => {
    tapAfterSent.current = state === "sent";
    if (state === "sent") return;
    setState("idle");
    press.value = withSpring(1, { duration: 180, dampingRatio: 1 });
    progress.value = withTiming(1, { duration: HOLD_MS * (1 - progress.value), easing: Easing.linear }, (finished) => {
      if (!finished) return;
      done.value = withDelay(60, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }));
      scheduleOnRN(finish);
    });
  };
  const onPressOut = () => {
    press.value = withSpring(0, { duration: 260, dampingRatio: 0.7 });
    if (progress.value < 1) {
      cancelAnimation(progress);
      if (progress.value > 0.04) scheduleOnRN(setState, "early");
      progress.value = withSpring(0, { duration: 500, dampingRatio: 0.9 });
    }
  };
  const reset = () => { done.value = 0; progress.value = withTiming(0, { duration: 250 }); setState("idle"); };

  const pill = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(press.value, [0, 1], [1, 0.97]) }] }));
  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const label = useAnimatedStyle(() => ({ opacity: 1 - done.value, transform: [{ translateY: done.value * -8 }] }));
  const check = useAnimatedProps(() => ({ strokeDashoffset: 30 * (1 - done.value) }));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: paper }} contentContainerStyle={[s.screen, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }]}>
      <Text maxFontSizeMultiplier={1.35} style={s.kicker}>Transfer</Text>
      <Text maxFontSizeMultiplier={1.15} style={s.amount}>€1,240<Text maxFontSizeMultiplier={1.15} style={s.cents}>.00</Text></Text>
      <View style={s.to}>
        <View style={s.avatar}><Text style={s.initials}>MK</Text></View>
        <View style={{ flex: 1 }}>
          <Text maxFontSizeMultiplier={1.4} style={s.name}>Maya Kovalenko</Text>
          <Text maxFontSizeMultiplier={1.4} style={s.iban}>UA21 3223 1300 0002 6007 •••• 9184</Text>
        </View>
      </View>
      <Text maxFontSizeMultiplier={1.4} style={s.note}>“Kyiv flat, January rent”</Text>

      <View style={{ flex: 1 }} />
      <Text maxFontSizeMultiplier={1.35} style={[s.hint, { opacity: state === "early" ? 1 : 0 }]}>Keep holding until the bar fills</Text>
      <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={() => tapAfterSent.current && reset()}
        accessibilityRole="button" accessibilityLabel={state === "sent" ? "Sent. Tap to send again" : "Hold to send 1,240 euros to Maya"}
        accessibilityActions={[{ name: "activate" }]} onAccessibilityAction={() => { progress.value = 1; done.value = withTiming(1); finish(); }}>
        <Animated.View style={[s.pill, pill]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          <Animated.Text maxFontSizeMultiplier={1.35} style={[s.label, label]}>{state === "sent" ? "Sent" : "Hold to send"}</Animated.Text>
          {/* The filled part carries a second, dark copy of the label, so the text flips colour exactly where the fill passes */}
          <Animated.View style={[s.fill, fill]}>
            <View style={[s.under, { width }]}>
              <Animated.Text maxFontSizeMultiplier={1.35} style={[s.label, { color: ink }, label]}>{state === "sent" ? "Sent" : "Hold to send"}</Animated.Text>
            </View>
          </Animated.View>
          <Svg width={28} height={28} viewBox="0 0 28 28" style={{ position: "absolute" }} pointerEvents="none">
            <AnimatedPath d="M7 14.5l4.5 4.5L21 9.5" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={30} animatedProps={check} />
          </Svg>
        </Animated.View>
      </Pressable>
      <Text maxFontSizeMultiplier={1.35} style={s.fine}>Arrives in about a minute. No fee.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flexGrow: 1, paddingHorizontal: 24 }, // in a ScrollView: grows to the screen, scrolls only when text is huge
  kicker: { fontSize: 15, color: moss, fontWeight: "600", letterSpacing: 0.2 },
  amount: { fontSize: 64, fontWeight: "700", color: ink, letterSpacing: -2, fontVariant: ["tabular-nums"], marginTop: 4 },
  cents: { fontSize: 32, color: "#14231c80", letterSpacing: -0.5 },
  to: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 28 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: moss, alignItems: "center", justifyContent: "center" },
  initials: { color: paper, fontWeight: "700", fontSize: 15 },
  name: { fontSize: 17, fontWeight: "600", color: ink },
  iban: { fontSize: 13, color: "#14231c99", marginTop: 2, fontVariant: ["tabular-nums"] },
  note: { fontSize: 17, color: "#14231cb3", marginTop: 20, fontFamily: "ui-serif", fontStyle: "italic" },
  hint: { textAlign: "center", color: moss, fontSize: 14, marginBottom: 12 },
  pill: { height: 64, borderRadius: 32, backgroundColor: ink, overflow: "hidden", alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: lime, overflow: "hidden" },
  under: { position: "absolute", left: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  label: { color: paper, fontSize: 17, fontWeight: "600" },
  fine: { textAlign: "center", color: "#14231c80", fontSize: 13, marginTop: 12 },
});
