// One-time code cells: six boxes over a single hidden field (so paste and SMS autofill work), each digit pops in, the caret
// waits in the next box, a wrong code shakes the row with an error buzz and clears, a right one turns the row to a tick.
import * as Haptics from "expo-haptics";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, { ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-code-cells",
  name: "One-time code cells that pop, shake or tick",
  element: "forms-inputs",
  feel: "Digits pop into six boxes as you type or paste, the caret blinks in the next box; a wrong code shakes the row with an error buzz and clears, the right one fills the row with a calm tick",
  when: "sign-in codes, two-factor, PINs you type once; keep a single field underneath so autofill and paste still work",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "Arshan Adili's state-on-the-control reel (0:07, shake on wrong input)",
};

const RIGHT = "482913";
const ink = "#111", page = "#fbfaf7", line = "#d9d6cf", green = "#1d7a4c", red = "#c4352b";

export default function CodeCells() {
  const insets = useSafeAreaInsets();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [code, setCode] = useState("");
  const [state, setState] = useState<"typing" | "checking" | "wrong" | "right">("typing");
  const [wait, setWait] = useState(24);
  const shake = useSharedValue(0);
  const caret = useSharedValue(1);

  useEffect(() => { caret.value = withRepeat(withSequence(withTiming(0, { duration: 450 }), withTiming(1, { duration: 450 })), -1); }, []);
  useEffect(() => { const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (code.length < 6) return;
    setState("checking");
    const t = setTimeout(() => {
      if (code === RIGHT) { setState("right"); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); input.current?.blur(); }
      else {
        setState("wrong");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        shake.value = withSequence(...[-10, 9, -7, 5, -3, 0].map((x) => withTiming(x, { duration: 55 })));
        setTimeout(() => { setCode(""); }, 380);
      }
    }, 650);
    return () => clearTimeout(t);
  }, [code]);

  const row = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const caretStyle = useAnimatedStyle(() => ({ opacity: caret.value }));
  const tint = state === "right" ? green : state === "wrong" ? red : ink;

  return (
    <View style={{ flex: 1, backgroundColor: page, paddingTop: insets.top + 64, paddingHorizontal: 24 }}>
      <Text maxFontSizeMultiplier={1.15} style={s.h1}>Enter the code</Text>
      <Text maxFontSizeMultiplier={1.35} style={s.sub}>We texted six digits to +380 67 ••• 21 04. It's 482913 in this demo; try a wrong one first.</Text>
      <Pressable onPress={() => input.current?.focus()} accessibilityLabel={`Code, ${code.length} of 6 digits entered`}>
        <Animated.View style={[s.row, row]}>
          {Array.from({ length: 6 }, (_, i) => {
            const d = code[i];
            const current = i === code.length && state === "typing";
            return (
              <View key={i} style={[s.cell, { borderColor: current ? ink : d ? tint : line }, state === "right" && { backgroundColor: "#1d7a4c14" }]}>
                {d ? <Animated.Text key={d + i} entering={ZoomIn.springify().dampingRatio(0.55).duration(260)} style={[s.digit, { color: tint }]}>{d}</Animated.Text> : null}
                {current && <Animated.View style={[s.caret, caretStyle]} />}
              </View>
            );
          })}
        </Animated.View>
      </Pressable>
      <Text style={[s.status, { color: tint }]} accessibilityLiveRegion="polite">
        {state === "checking" ? "Checking…" : state === "wrong" ? "That code doesn't match. Try again." : state === "right" ? "You're in. Opening your account…" : " "}
      </Text>
      <TextInput ref={input} value={code} onChangeText={(t) => { if (state !== "right") { setState("typing"); setCode(t.replace(/\D/g, "").slice(0, 6)); } }}
        autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={6} style={s.hidden} caretHidden />
      <Pressable disabled={wait > 0} onPress={() => { setWait(30); Haptics.selectionAsync(); }} hitSlop={10} style={{ marginTop: 20 }} accessibilityRole="button">
        <Text maxFontSizeMultiplier={1.35} style={[s.resend, wait > 0 && { color: "#11111166" }]}>{wait > 0 ? `Send a new code in 0:${String(wait).padStart(2, "0")}` : "Send a new code"}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 32, fontWeight: "700", color: ink, letterSpacing: -0.6 },
  sub: { fontSize: 16, color: "#11111199", marginTop: 8, lineHeight: 22 },
  row: { flexDirection: "row", gap: 8, marginTop: 32 },
  cell: { flex: 1, aspectRatio: 0.82, borderRadius: 14, borderWidth: 1.5, alignItems: "center", justifyContent: "center", backgroundColor: "#fff", borderCurve: "continuous" },
  digit: { fontSize: 30, fontWeight: "600", fontVariant: ["tabular-nums"] },
  caret: { position: "absolute", width: 2, height: 30, borderRadius: 1, backgroundColor: ink },
  status: { fontSize: 15, marginTop: 16, fontWeight: "500", minHeight: 20 },
  hidden: { position: "absolute", width: 1, height: 1, opacity: 0 },
  resend: { fontSize: 16, fontWeight: "600", color: ink, fontVariant: ["tabular-nums"] },
});
