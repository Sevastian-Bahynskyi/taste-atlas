// Island toast: confirmation drops out of the Dynamic Island, a black pill that widens into a message with an action just
// below the status bar, then rises back into the island. Swipe it up to dismiss early. Without an island it drops from the edge.
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-island-toast",
  name: "Toast that drops out of the Dynamic Island",
  element: "feedback-toasts",
  feel: "A black pill drops out of the island and widens into a message with an Undo, waits, then rises back into it; flick it up and it goes at once",
  when: "short confirmations after an action that happened off-screen or in the background: saved, sent, downloaded, connected",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "iOS Dynamic Island and Live Activities",
  fullBleed: true,
};

const PHOTOS = [10, 16, 28, 49, 57, 164, 177, 188, 211, 249, 274, 395, 401, 416, 450, 551, 564, 634, 695, 76, 103];
const spring = { dampingRatio: 0.78, duration: 520 };

export default function IslandToast() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const island = insets.top >= 51; // a phone with a Dynamic Island reports a tall top inset
  const ISLAND = { w: 126, h: 37, top: 11 };
  const [picked, setPicked] = useState([1, 3, 4, 8, 13, 17]);
  const [toast, setToast] = useState<{ title: string; sub: string } | null>(null);
  const grow = useSharedValue(0);
  const lift = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hide = () => {
    clearTimeout(timer.current);
    grow.value = withSpring(0, { dampingRatio: 1, duration: 420 });
    lift.value = withTiming(0, { duration: 300 });
    timer.current = setTimeout(() => setToast(null), 420);
  };
  const show = (t: { title: string; sub: string }) => {
    clearTimeout(timer.current);
    setToast(t);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    grow.value = 0;
    grow.value = withSpring(1, spring);
    timer.current = setTimeout(hide, 3200);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onUpdate: (e) => { lift.value = Math.min(0, e.translationY) + Math.max(0, e.translationY) / 8; },
    onDeactivate: (e) => {
      if (e.translationY < -24 || e.velocityY < -500) scheduleOnRN(hide);
      else lift.value = withSpring(0, spring);
    },
  });

  const W = width - 24, H = 68;
  const box = useAnimatedStyle(() => {
    const g = grow.value;
    return {
      width: interpolate(g, [0, 1], [island ? ISLAND.w : W * 0.6, W]),
      height: interpolate(g, [0, 1], [island ? ISLAND.h : 0, H]),
      // it leaves the island and settles under the status bar, so the clock and battery stay readable
      top: interpolate(g, [0, 1], [island ? ISLAND.top : -H, insets.top - 2]) + lift.value,
      borderRadius: interpolate(g, [0, 1], [island ? ISLAND.h / 2 : 24, 30]),
      opacity: island ? 1 : g,
    };
  });
  const content = useAnimatedStyle(() => ({
    opacity: interpolate(grow.value, [0.55, 1], [0, 1], "clamp"),
    transform: [{ scale: interpolate(grow.value, [0, 1], [0.85, 1]) }],
  }));

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={{ paddingTop: insets.top + 52, paddingHorizontal: 16, paddingBottom: 10 }}>
        <Text maxFontSizeMultiplier={1.15} style={s.h1}>Lisbon, May</Text>
        <Text maxFontSizeMultiplier={1.35} style={s.sub}>{picked.length} selected · tap photos to change</Text>
      </View>
      <View style={s.grid}>
        {PHOTOS.map((id, i) => {
          const on = picked.includes(i);
          return (
            <Pressable key={id} onPress={() => { Haptics.selectionAsync(); setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i])); }}
              style={{ width: (width - 4) / 3, height: (width - 4) / 3 }} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`Photo ${i + 1}`}>
              <Image source={{ uri: `https://picsum.photos/id/${id}/300/300` }} style={{ flex: 1, opacity: on ? 0.72 : 1 }} />
              {on && <View style={s.tick}><Text style={s.tickText}>✓</Text></View>}
            </Pressable>
          );
        })}
      </View>
      <View style={[s.bar, { paddingBottom: insets.bottom + 8 }]}>
        <Pressable disabled={!picked.length} onPress={() => show({ title: `Saved ${picked.length} to “Lisbon, May”`, sub: "Shared album · 3 people can see them" })}
          style={({ pressed }) => [s.save, !picked.length && { opacity: 0.4 }, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
          <Text maxFontSizeMultiplier={1.35} style={s.saveText}>Add {picked.length} to shared album</Text>
        </Pressable>
      </View>

      {toast && (
        <GestureDetector gesture={pan}>
          <Animated.View style={[s.toast, box]} accessibilityLiveRegion="polite" accessibilityRole="alert">
            <Animated.View style={[s.row, content]}>
              <Image source={{ uri: `https://picsum.photos/id/${PHOTOS[picked[0] ?? 0]}/100/100` }} style={s.thumb} />
              <View style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.35} style={s.tTitle} numberOfLines={1}>{toast.title}</Text>
                <Text maxFontSizeMultiplier={1.35} style={s.tSub} numberOfLines={1}>{toast.sub}</Text>
              </View>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); hide(); }} hitSlop={10} accessibilityRole="button">
                <Text maxFontSizeMultiplier={1.35} style={s.undo}>Undo</Text>
              </Pressable>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: "700", color: "#111", letterSpacing: -0.4 },
  sub: { fontSize: 15, color: "#6e6e73", marginTop: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 2 },
  tick: { position: "absolute", right: 6, bottom: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: "#0a84ff", borderWidth: 2, borderColor: "#fff", alignItems: "center", justifyContent: "center" },
  tickText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, backgroundColor: "#ffffffee" },
  save: { height: 54, borderRadius: 27, backgroundColor: "#111", alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  saveText: { color: "#fff", fontSize: 17, fontWeight: "600" },
  toast: { position: "absolute", alignSelf: "center", backgroundColor: "#000", overflow: "hidden", borderCurve: "continuous", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 12 },
  thumb: { width: 40, height: 40, borderRadius: 10 },
  tTitle: { color: "#fff", fontSize: 15, fontWeight: "600" },
  tSub: { color: "#ffffff99", fontSize: 13, marginTop: 1 },
  undo: { color: "#ffd60a", fontSize: 15, fontWeight: "700" },
});
