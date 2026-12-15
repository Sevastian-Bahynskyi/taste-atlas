// Skeleton in the final layout: while the feed loads, grey shapes sit exactly where the avatar, lines and photo will be and a
// soft light passes over them; content then fades in on top, the first rows a beat apart, so nothing jumps.
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-skeleton-swap",
  name: "Skeleton in the final layout, then a soft swap",
  element: "states-empty-404-loaders",
  feel: "Grey shapes the exact size of the avatar, name, lines and photo, with a slow light sweeping across; the real posts fade in over them, the first few a beat apart, and nothing moves",
  when: "any content screen that loads over the network; keep spinners for buttons and short waits",
  deps: ["react-native-reanimated", "expo-linear-gradient"],
  credit: "Facebook's content placeholders; draftbit tells (skeletons in the final layout)",
};

const POSTS = [
  { who: "Oksana Hrytsenko", pic: 1027, when: "12 min", text: "First snow on the Carpathian ridge this morning. The hut was warm by nine.", photo: 29 },
  { who: "Lviv Croissants Co.", pic: 1060, when: "1 h", text: "We're testing a poppy-seed one this week. Honest opinions at the counter, please.", photo: 312 },
  { who: "Taras Melnyk", pic: 1005, when: "3 h", text: "Found this pan at the flea market for 200 hryvnias. It needs a weekend of seasoning.", photo: 490 },
];
const page = "#ffffff", ink = "#121212", bone = "#eeece8";

export default function SkeletonSwap() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const [round, setRound] = useState(0);
  const sweep = useSharedValue(0);
  useEffect(() => {
    setLoaded(false);
    sweep.value = 0;
    if (!reduced) sweep.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.quad) }), -1);
    const t = setTimeout(() => setLoaded(true), 2200);
    return () => clearTimeout(t);
  }, [round]);

  return (
    <View style={{ flex: 1, backgroundColor: page }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: insets.bottom + 24 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 16 }}>
          <Text maxFontSizeMultiplier={1.15} style={s.h1}>Following</Text>
          <Pressable onPress={() => setRound((r) => r + 1)} hitSlop={10} accessibilityRole="button"><Text maxFontSizeMultiplier={1.35} style={s.reload}>Load again</Text></Pressable>
        </View>
        {POSTS.map((p, i) => (
          <View key={p.who} style={s.post}>
            {/* the skeleton and the post share one layout box, so the swap cannot shift anything */}
            {!loaded && (
              <Animated.View exiting={FadeOut.duration(220)} style={StyleSheet.absoluteFill} accessibilityLabel="Loading post">
                <View style={s.head}>
                  <Bone w={40} h={40} r={20} sweep={sweep} width={width} />
                  <View style={{ gap: 8 }}><Bone w={140} h={12} sweep={sweep} width={width} /><Bone w={60} h={10} sweep={sweep} width={width} /></View>
                </View>
                <View style={{ gap: 8, marginTop: 14 }}><Bone w={width - 32} h={12} sweep={sweep} width={width} /><Bone w={(width - 32) * 0.7} h={12} sweep={sweep} width={width} /></View>
                <Bone w={width - 32} h={(width - 32) * 0.62} r={14} sweep={sweep} width={width} style={{ marginTop: 14 }} />
              </Animated.View>
            )}
            <View style={{ opacity: loaded ? 1 : 0 }}>
              {loaded && <Animated.View entering={FadeIn.delay(i < 3 ? i * 90 : 0).duration(320)} style={StyleSheet.absoluteFill} pointerEvents="none" />}
              <Animated.View key={`${round}-${loaded}`} entering={loaded ? FadeIn.delay(i * 90).duration(320) : undefined}>
                <View style={s.head}>
                  <Image source={{ uri: `https://picsum.photos/id/${p.pic}/80/80` }} style={s.avatar} />
                  <View>
                    <Text style={s.who}>{p.who}</Text>
                    <Text maxFontSizeMultiplier={1.35} style={s.when}>{p.when}</Text>
                  </View>
                </View>
                <Text style={s.text} numberOfLines={2}>{p.text}</Text>
                <Image source={{ uri: `https://picsum.photos/id/${p.photo}/800/500` }} style={[s.photo, { height: (width - 32) * 0.62 }]} />
              </Animated.View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Bone({ w, h, r = 6, sweep, width, style }: { w: number; h: number; r?: number; sweep: SharedValue<number>; width: number; style?: object }) {
  const light = useAnimatedStyle(() => ({ transform: [{ translateX: -width + sweep.value * width * 2 }] }));
  return (
    <View style={[{ width: w, height: h, borderRadius: r, backgroundColor: bone, overflow: "hidden" }, style]}>
      <Animated.View style={[{ position: "absolute", top: 0, bottom: 0, width }, light]}>
        <LinearGradient colors={["#eeece800", "#f8f7f4", "#eeece800"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { color: ink, fontSize: 34, fontWeight: "700", letterSpacing: -0.6 },
  reload: { color: "#2459d6", fontSize: 16, fontWeight: "600" },
  post: { paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#00000018" },
  head: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  who: { color: ink, fontSize: 15, fontWeight: "600" },
  when: { color: "#12121280", fontSize: 13, marginTop: 1 },
  text: { color: ink, fontSize: 16, lineHeight: 22, marginTop: 10, minHeight: 44 },
  photo: { borderRadius: 14, marginTop: 12, backgroundColor: bone },
});
