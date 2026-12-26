// Peek carousel: one card centred with its neighbours peeking in; the photo inside each card drifts against the swipe
// (parallax), the centred one grows to full size, and the details under it change with a short slide and a selection tick.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Image, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Extrapolation, FadeInRight, FadeOutLeft, interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-peek-carousel",
  name: "Peek carousel with parallax photos",
  element: "cards-galleries",
  feel: "Swipe and the next card slides to the centre and grows while its photo drifts the other way inside the frame; the title and dates below change with a small slide and a tick",
  when: "a short, visual set to browse one at a time: places, exhibitions, rooms, collections",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "Airbnb Experiences; Apple TV app shelves",
};

const SHOWS = [
  { id: 238, title: "Concrete Lyric", place: "Dzyga Gallery", dates: "Until 11 Jan", kind: "Photography" },
  { id: 133, title: "Chrome & Lacquer", place: "Arsenal", dates: "13–28 Dec", kind: "Design" },
  { id: 225, title: "Steeped", place: "Museum of Pharmacy", dates: "Until 2 Feb", kind: "History" },
  { id: 360, title: "Late Bloom", place: "Botanical Garden glasshouse", dates: "Weekends", kind: "Garden" },
  { id: 435, title: "Rangefinder", place: "Lviv Photo Club", dates: "18 Dec – 9 Jan", kind: "Photography" },
];
const ink = "#1b1a17", paper = "#ece7dd", rust = "#b8452a";

export default function PeekCarousel() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const CARD = Math.round(width * 0.74), GAP = 12, SIDE = (width - CARD) / 2;
  const x = useSharedValue(0);
  const [i, setI] = useState(0);
  const onScroll = useAnimatedScrollHandler((e) => { x.value = e.contentOffset.x; });
  useAnimatedReaction(() => Math.round(x.value / (CARD + GAP)), (now, before) => {
    if (before !== null && now !== before && now >= 0 && now < SHOWS.length) {
      scheduleOnRN(setI, now);
      scheduleOnRN(Haptics.selectionAsync);
    }
  });
  const show = SHOWS[i];

  return (
    <View style={{ flex: 1, backgroundColor: paper, paddingTop: insets.top + 56 }}>
      <Text maxFontSizeMultiplier={1.35} style={s.kicker}>This week in Lviv</Text>
      <Text maxFontSizeMultiplier={1.15} style={s.h1}>Exhibitions</Text>
      <Animated.ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={16}
        snapToInterval={CARD + GAP} decelerationRate="fast" contentContainerStyle={{ paddingHorizontal: SIDE, gap: GAP, paddingVertical: 20 }}>
        {SHOWS.map((sh, k) => <Card key={sh.id} k={k} x={x} w={CARD} step={CARD + GAP} id={sh.id} title={sh.title} />)}
      </Animated.ScrollView>
      <View style={{ paddingHorizontal: SIDE, minHeight: 120, overflow: "hidden" }}>
        <Animated.View key={i} entering={FadeInRight.springify().dampingRatio(0.9).duration(320)} exiting={FadeOutLeft.duration(140)}>
          <Text maxFontSizeMultiplier={1.35} style={s.kind}>{show.kind}</Text>
          <Text style={s.title}>{show.title}</Text>
          <Text style={s.meta}>{show.place}, {show.dates}</Text>
        </Animated.View>
      </View>
      <Text maxFontSizeMultiplier={1.35} style={[s.count, { paddingHorizontal: SIDE }]} accessibilityLabel={`Exhibition ${i + 1} of ${SHOWS.length}`}>{String(i + 1).padStart(2, "0")} / {String(SHOWS.length).padStart(2, "0")}</Text>
    </View>
  );
}

function Card({ k, x, w, step, id, title }: { k: number; x: SharedValue<number>; w: number; step: number; id: number; title: string }) {
  const H = Math.round(w * 1.3);
  const frame = useAnimatedStyle(() => {
    const d = x.value / step - k; // -1 … 1 around this card
    return { transform: [{ scale: interpolate(Math.abs(d), [0, 1], [1, 0.9], Extrapolation.CLAMP) }], opacity: interpolate(Math.abs(d), [0, 1.2], [1, 0.6], Extrapolation.CLAMP) };
  });
  const pic = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(x.value / step - k, [-1, 0, 1], [-w * 0.25, 0, w * 0.25]) }] }));
  return (
    <Animated.View style={[{ width: w, height: H, borderRadius: 20, overflow: "hidden", borderCurve: "continuous", backgroundColor: "#d8d2c6" }, frame]} accessible accessibilityLabel={title}>
      <Animated.Image source={{ uri: `https://picsum.photos/id/${id}/700/900` }} style={[{ position: "absolute", top: 0, bottom: 0, left: -w * 0.25, width: w * 1.5 }, pic]} />
    </Animated.View>
  );
}

const s = StyleSheet.create({
  kicker: { color: rust, fontSize: 13, fontWeight: "700", letterSpacing: 1, marginHorizontal: 20 },
  h1: { color: ink, fontSize: 34, fontFamily: "ui-serif", fontWeight: "600", marginHorizontal: 20, marginTop: 2 },
  kind: { color: rust, fontSize: 13, fontWeight: "600" },
  title: { color: ink, fontSize: 26, fontFamily: "ui-serif", fontWeight: "600", marginTop: 4 },
  meta: { color: "#1b1a17a6", fontSize: 15, marginTop: 4 },
  count: { color: "#1b1a1780", fontSize: 13, fontWeight: "600", fontVariant: ["tabular-nums"], letterSpacing: 1 },
});
