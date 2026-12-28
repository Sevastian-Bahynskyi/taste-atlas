// Permission priming at the moment of intent: right after someone saves their first train, show the exact alert they will get,
// let them pick which kinds, and only then ask the system. "Not now" is a real choice, not a grey afterthought.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-permission-prime",
  name: "Notification priming that shows the real alert",
  element: "onboarding",
  feel: "Just after you save your first train, a lock-screen alert for that exact train drops into view; you choose which alerts you want, then the system question comes",
  when: "any permission (notifications, location, camera, contacts) asked after the first moment of value, never at launch",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "draftbit mobile-taste-skill (permission priming); Apple HIG, requesting permission",
};

const webThumb = process.env.EXPO_OS === "web" ? { activeThumbColor: "#fff" } : {}; // the web version paints its own thumb teal
const ink = "#0e1726", page = "#f4f6f8", blue = "#1e5eff";

export default function PermissionPrime() {
  const insets = useSafeAreaInsets();
  const [kinds, setKinds] = useState({ delays: true, platform: true, summary: false });
  const [done, setDone] = useState<null | "on" | "later">(null);
  const toggle = (k: keyof typeof kinds) => { Haptics.selectionAsync(); setKinds((x) => ({ ...x, [k]: !x[k] })); };
  const n = Object.values(kinds).filter(Boolean).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: page }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 56, paddingHorizontal: 20 }}>
      <Animated.View entering={FadeIn.duration(300)} style={s.saved}>
        <Text style={s.savedK}>Saved</Text>
        <Text style={s.savedT}>07:42 Irpin → Kyiv-Pasazhyrskyi</Text>
        <Text style={s.savedS}>Weekdays, usually platform 5</Text>
      </Animated.View>

      <Text maxFontSizeMultiplier={1.15} style={s.h1}>Know before you leave the house</Text>
      <Text style={s.lede}>When your train is late or changes platform, you'll get this:</Text>

      <Animated.View entering={FadeInDown.delay(250).springify().dampingRatio(0.75)} style={s.banner} accessible accessibilityLabel="Example alert: Your 07:42 to Kyiv is 12 minutes late. It now leaves from platform 3.">
        <View style={s.icon}><Text style={s.iconText}>R</Text></View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={s.bApp}>Rails</Text>
            <Text style={s.bTime}>06:58</Text>
          </View>
          <Text style={s.bTitle}>07:42 to Kyiv is 12 min late</Text>
          <Text style={s.bBody}>It now leaves from platform 3, not 5. Next fast train 07:51.</Text>
        </View>
      </Animated.View>

      <View style={s.list}>
        {([["delays", "Delays over 5 minutes"], ["platform", "Platform changes"], ["summary", "Morning summary at 06:30"]] as const).map(([k, label], i) => (
          <View key={k} style={[s.opt, i > 0 && s.optLine]}>
            <Text style={s.optText}>{label}</Text>
            <Switch value={kinds[k]} onValueChange={() => toggle(k)} trackColor={{ true: blue, false: "#cfd3da" }} thumbColor="#fff" {...webThumb} accessibilityLabel={label} />
          </View>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      <Animated.View layout={LinearTransition} style={{ paddingBottom: insets.bottom + 8 }}>
        {done ? (
          <Animated.Text entering={FadeIn} style={s.result}>
            {done === "on" ? `Alerts are on for your 07:42 (${n} kind${n === 1 ? "" : "s"}). Change them in the train's settings.` : "No alerts. You can turn them on from the train's page whenever you like."}
          </Animated.Text>
        ) : (
          <>
            <Pressable disabled={!n} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setDone("on"); /* here: Notifications.requestPermissionsAsync() */ }}
              style={({ pressed }) => [s.cta, !n && { opacity: 0.4 }, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
              <Text maxFontSizeMultiplier={1.35} style={s.ctaText}>Turn on {n === 3 ? "all three alerts" : `${n} alert${n === 1 ? "" : "s"}`}</Text>
            </Pressable>
            <Pressable onPress={() => setDone("later")} style={s.later} accessibilityRole="button"><Text maxFontSizeMultiplier={1.35} style={s.laterText}>Not now</Text></Pressable>
          </>
        )}
      </Animated.View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  saved: { backgroundColor: "#fff", borderRadius: 16, padding: 14, borderCurve: "continuous" },
  savedK: { color: "#1d7a4c", fontSize: 13, fontWeight: "700" },
  savedT: { color: ink, fontSize: 17, fontWeight: "600", marginTop: 2 },
  savedS: { color: "#0e172699", fontSize: 14, marginTop: 2 },
  h1: { color: ink, fontSize: 28, fontWeight: "700", letterSpacing: -0.5, marginTop: 32, lineHeight: 33 },
  lede: { color: "#0e1726b3", fontSize: 16, marginTop: 8 },
  banner: { flexDirection: "row", gap: 12, marginTop: 16, padding: 14, borderRadius: 22, backgroundColor: "#ffffffd9", borderCurve: "continuous", boxShadow: "0 10px 30px rgba(14,23,38,0.12)" },
  icon: { width: 38, height: 38, borderRadius: 9, backgroundColor: ink, alignItems: "center", justifyContent: "center" },
  iconText: { color: "#fff", fontWeight: "800", fontSize: 18 },
  bApp: { color: "#0e172699", fontSize: 13, fontWeight: "600" },
  bTime: { color: "#0e172680", fontSize: 13 },
  bTitle: { color: ink, fontSize: 15, fontWeight: "700", marginTop: 1 },
  bBody: { color: ink, fontSize: 15, marginTop: 1, lineHeight: 20 },
  list: { backgroundColor: "#fff", borderRadius: 16, marginTop: 24, paddingHorizontal: 16, borderCurve: "continuous" },
  opt: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 52 },
  optLine: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#0e172626" },
  optText: { color: ink, fontSize: 16 },
  cta: { height: 54, borderRadius: 27, backgroundColor: blue, alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  ctaText: { color: "#fff", fontSize: 17, fontWeight: "600" },
  later: { height: 48, alignItems: "center", justifyContent: "center", marginTop: 4 },
  laterText: { color: ink, fontSize: 16, fontWeight: "500" },
  result: { color: ink, fontSize: 16, lineHeight: 22, textAlign: "center", paddingVertical: 20 },
});
