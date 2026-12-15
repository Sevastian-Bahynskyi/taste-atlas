// Card expands into its story: the tapped card itself grows to fill the screen (no cut to a new page), the photo keeps its
// place at the top and the text rises in under it. Drag the photo down to shrink it back into the feed.
import * as Haptics from "expo-haptics";
import { type ComponentRef, useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-card-expand",
  name: "Card that grows into its story",
  element: "transitions",
  feel: "The card you tap swells to fill the screen with its photo pinned on top and the story sliding up beneath; pull the photo down and it shrinks back into its slot in the feed",
  when: "editorial feeds, collections and product stories where the card and the page are the same thing",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "App Store Today tab",
  fullBleed: true,
};

type Story = { id: number; kicker: string; title: string; sub: string; dark: boolean; body: string[] };
const STORIES: Story[] = [
  { id: 490, kicker: "IN THE KITCHEN", title: "Thirty years of the same cast-iron pan", sub: "Olha Petrenko cooks for twelve every Sunday", dark: true,
    body: ["Olha's pan came from her grandmother's house in Chernihiv, wrapped in a feed sack. It has never seen soap.", "Every Sunday it does the same three jobs: onions first, then the potatoes, then whatever the market had too much of. She seasons it with the fat left from the last dish and wipes it with newspaper.", "\"People think the pan is old,\" she says. \"It's not old. It's been used.\""] },
  { id: 564, kicker: "PLACES", title: "Walk the slot canyon before ten", sub: "Light reaches the floor for forty minutes", dark: true,
    body: ["The canyon is a crack barely two shoulders wide. In the late morning a single shaft of sun drops to the sand and the walls turn from brown to orange to something close to pink.", "Go early: by noon the light is flat and the tour groups are in. Bring water, and leave the tripod: there is no room to set it up."] },
  { id: 431, kicker: "SMALL PLEASURES", title: "The bell on the café counter", sub: "Why the best coffee bars still ring for you", dark: true,
    body: ["The brass bell is a promise: someone is listening. When the bar is quiet, the barista rings it as your cup lands, and the room turns for a second to see whose it is.", "It costs nothing. It's the warmest piece of design in the shop."] },
];

const spring = { dampingRatio: 0.88, duration: 520 };

export default function CardExpand() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const refs = useRef<(ComponentRef<typeof View> | null)[]>([]);
  const [open, setOpen] = useState<{ i: number; x: number; y: number; w: number; h: number } | null>(null);
  const p = useSharedValue(0);
  const drag = useSharedValue(0);
  const CARD_H = Math.round((width - 40) * 1.15);
  const IMG = Math.round(height * 0.52);

  const openCard = (i: number) => {
    refs.current[i]?.measureInWindow((x, y, w, h) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setOpen({ i, x, y, w, h });
      drag.value = 0;
      p.value = 0;
      p.value = reduced ? withTiming(1, { duration: 200 }) : withSpring(1, spring);
    });
  };
  const done = () => setOpen(null);
  const close = () => {
    "worklet";
    p.value = withSpring(0, { ...spring, dampingRatio: 0.95 }, (fin) => { if (fin) scheduleOnRN(done); });
    drag.value = withSpring(0, spring);
  };

  const pan = usePanGesture({
    activeOffsetY: 8,
    onUpdate: (e) => { drag.value = Math.max(0, e.translationY); },
    onDeactivate: (e) => {
      if (e.translationY > 90 || e.velocityY > 800) close();
      else drag.value = withSpring(0, spring);
    },
  });

  const shell = useAnimatedStyle(() => {
    if (!open) return {};
    const k = p.value, d = Math.min(drag.value, 300);
    const s = 1 - d / 1200; // shrink a little while dragged, like a card you are holding
    return {
      left: interpolate(k, [0, 1], [open.x, 0]), top: interpolate(k, [0, 1], [open.y, 0]),
      width: interpolate(k, [0, 1], [open.w, width]), height: interpolate(k, [0, 1], [open.h, height]),
      borderRadius: interpolate(k, [0, 1], [22, 0]) + d / 6,
      transform: [{ translateY: d * 0.35 }, { scale: s }],
    };
  });
  const photo = useAnimatedStyle(() => ({ height: open ? interpolate(p.value, [0, 1], [open.h, IMG]) : 0 }));
  const body = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0.4, 1], [0, 1], "clamp"), transform: [{ translateY: interpolate(p.value, [0, 1], [40, 0]) }] }));
  const shade = useAnimatedStyle(() => ({ opacity: p.value * 0.5 }));
  const closeBtn = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0.7, 1], [0, 1], "clamp") }));

  const story = open ? STORIES[open.i] : null;
  return (
    <View style={{ flex: 1, backgroundColor: "#f2f2f7" }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: insets.bottom + 24, paddingHorizontal: 20 }}>
        <Text maxFontSizeMultiplier={1.35} style={s.date}>SUNDAY 14 DECEMBER</Text>
        <Text maxFontSizeMultiplier={1.15} style={s.today}>Today</Text>
        {STORIES.map((st, i) => (
          <Pressable key={st.id} onPress={() => openCard(i)} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }], marginTop: 22 })} accessibilityRole="button" accessibilityLabel={`${st.kicker}. ${st.title}`}>
            <View ref={(r) => { refs.current[i] = r; }} collapsable={false} style={[s.card, { height: CARD_H, opacity: open?.i === i ? 0 : 1 }]}>
              <Image source={{ uri: `https://picsum.photos/id/${st.id}/900/1000` }} style={StyleSheet.absoluteFill} />
              <CardText st={st} />
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {open && story && (
        <>
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, shade]} pointerEvents="none" />
          <Animated.View style={[s.shell, shell]}>
            <GestureDetector gesture={pan}>
              <Animated.View style={[{ overflow: "hidden" }, photo]}>
                <Image source={{ uri: `https://picsum.photos/id/${story.id}/900/1000` }} style={{ width, height: Math.max(IMG, open.h), position: "absolute" }} />
                <CardText st={story} top={insets.top} p={p} />
              </Animated.View>
            </GestureDetector>
            <Animated.View style={[{ flex: 1 }, body]}>
              <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: insets.bottom + 40 }}>
                <Text style={s.lede}>{story.sub}.</Text>
                {story.body.map((para, k) => <Text key={k} style={s.para}>{para}</Text>)}
              </ScrollView>
            </Animated.View>
            <Animated.View style={[s.close, { top: insets.top + 6 }, closeBtn]}>
              <Pressable onPress={() => close()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close story"><Text maxFontSizeMultiplier={1.35} style={s.closeText}>×</Text></Pressable>
            </Animated.View>
          </Animated.View>
        </>
      )}
    </View>
  );
}

function CardText({ st, top = 0, p }: { st: Story; top?: number; p?: { value: number } }) {
  const style = useAnimatedStyle(() => ({ paddingTop: 18 + (p ? p.value * (top + 40) : 0) })); // clear the status bar and the close button row
  return (
    <Animated.View style={[{ padding: 20 }, style]}>
      <Text maxFontSizeMultiplier={1.35} style={s.kicker}>{st.kicker}</Text>
      <Text maxFontSizeMultiplier={1.15} style={s.title}>{st.title}</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  date: { color: "#8a8a8e", fontSize: 13, fontWeight: "600", letterSpacing: 0.3 },
  today: { color: "#000", fontSize: 34, fontWeight: "700", letterSpacing: -0.5 },
  card: { borderRadius: 22, overflow: "hidden", borderCurve: "continuous", backgroundColor: "#ddd", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" },
  kicker: { color: "#ffffffcc", fontSize: 13, fontWeight: "700", letterSpacing: 0.6 },
  title: { color: "#fff", fontSize: 30, lineHeight: 34, fontWeight: "800", marginTop: 6, letterSpacing: -0.4, textShadowColor: "#0006", textShadowRadius: 12 },
  shell: { position: "absolute", overflow: "hidden", backgroundColor: "#fff", borderCurve: "continuous" },
  lede: { fontSize: 20, lineHeight: 27, fontWeight: "600", color: "#111" },
  para: { fontSize: 17, lineHeight: 26, color: "#333", marginTop: 14 },
  close: { position: "absolute", right: 16, width: 32, height: 32, borderRadius: 16, backgroundColor: "#0006", alignItems: "center", justifyContent: "center" },
  closeText: { color: "#fff", fontSize: 20, marginTop: -2 },
});
