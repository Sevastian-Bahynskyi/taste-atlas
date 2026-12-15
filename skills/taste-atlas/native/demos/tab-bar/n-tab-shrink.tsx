// Floating tab bar that steps aside while you read: scrolling down shrinks it to a small pill holding only the current tab,
// scrolling up (or tapping the pill) opens it again. The selected capsule slides between tabs with a spring and a tick.
// On iOS 26+ NativeTabs with minimizeBehavior does this for free; build it yourself only when the bar is a brand moment.
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-tab-shrink",
  name: "Floating tab bar that shrinks while you read",
  element: "tab-bar",
  feel: "Scroll down and the bar folds into a small pill with just the current tab; scroll up or tap it and it opens again, the selected capsule sliding between tabs with a tick",
  when: "reading-heavy apps with a custom, branded bar; otherwise use NativeTabs, which minimises on iOS 26+",
  deps: ["react-native-reanimated", "expo-symbols", "expo-haptics"],
  credit: "Arshan Adili's tab reel (0:04 shrinks on scroll, 0:05 floating pill); iOS 26 tab bar minimise",
};

const TABS = [
  { key: "Today", ios: "newspaper.fill", md: "newspaper" },
  { key: "Search", ios: "magnifyingglass", md: "search" },
  { key: "Saved", ios: "bookmark.fill", md: "bookmark" },
  { key: "You", ios: "person.crop.circle.fill", md: "account_circle" },
] as const;
const STORIES = [
  ["The last ferry to Hel", "A peninsula that empties in October", 16], ["Night trains are back", "Six routes worth the bunk", 197],
  ["Cooking with one pan", "Olha's thirty-year cast iron", 490], ["The slow way up", "Hut to hut in the Dolomites", 29],
  ["A café with a bell", "Small design that makes a room turn", 431], ["Fog, then forest", "Walking the Carpathian ridge", 634],
  ["Tea, properly", "Steeping notes from a Lviv pharmacist", 225], ["Midnight in Manhattan", "A bridge, a train, a long walk", 249],
] as const;
const ink = "#141414", paper = "#faf8f4", red = "#d4442e";
const spring = { dampingRatio: 0.86, duration: 420 };

export default function TabShrink() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(0);
  const small = useSharedValue(0);
  const lastY = useSharedValue(0);
  const sel = useSharedValue(0);
  const BAR = Math.min(width - 48, 340), TAB = BAR / TABS.length, MINI = 64;

  const onScroll = useAnimatedScrollHandler((e) => {
    const y = e.contentOffset.y, dy = y - lastY.value;
    if (y > 60 && dy > 6) small.value = withSpring(1, spring);
    else if (dy < -6 || y < 20) small.value = withSpring(0, spring);
    lastY.value = y;
  });
  const choose = (i: number) => {
    if (i !== tab) Haptics.selectionAsync();
    setTab(i);
    sel.value = withSpring(i, spring);
  };

  const bar = useAnimatedStyle(() => ({ width: interpolate(small.value, [0, 1], [BAR, MINI]) }));
  // the row of tabs slides so the selected one stays centred in the shrinking window
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(small.value, [0, 1], [0, -sel.value * TAB - (TAB - MINI) / 2]) }] }));
  const capsule = useAnimatedStyle(() => ({ transform: [{ translateX: sel.value * TAB + 4 }], width: TAB - 8 }));

  return (
    <View style={{ flex: 1, backgroundColor: paper }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: insets.bottom + 100 }}>
        <Text maxFontSizeMultiplier={1.15} style={s.mast}>Ridge</Text>
        <Text maxFontSizeMultiplier={1.35} style={s.date}>Sunday, 14 December · {TABS[tab].key}</Text>
        {STORIES.map(([t, d, id], i) => (
          <View key={t} style={[s.story, i === 0 && { borderTopWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text maxFontSizeMultiplier={1.35} style={s.kicker}>{["TRAVEL", "TRAINS", "FOOD", "WALKS", "DESIGN", "WALKS", "FOOD", "CITIES"][i]}</Text>
              <Text style={s.title}>{t}</Text>
              <Text style={s.dek}>{d}</Text>
            </View>
            <Image source={{ uri: `https://picsum.photos/id/${id}/240/240` }} style={s.thumb} />
          </View>
        ))}
      </Animated.ScrollView>

      <Animated.View style={[s.bar, { bottom: insets.bottom + 6, height: 60, marginLeft: -0 }, bar]}>
        <Animated.View style={[{ flexDirection: "row", width: BAR, height: "100%" }, row]}>
          <Animated.View style={[s.capsule, capsule]} />
          {TABS.map((t, i) => (
            <Pressable key={t.key} onPress={() => (small.value > 0.5 ? (small.value = withSpring(0, spring)) : choose(i))} style={[s.tab, { width: TAB }]}
              accessibilityRole="tab" accessibilityState={{ selected: i === tab }} accessibilityLabel={t.key}>
              <SymbolView name={{ ios: t.ios, android: t.md, web: t.md }} size={22} tintColor={i === tab ? paper : "#141414b3"} fallback={<Text style={{ color: i === tab ? paper : ink }}>{t.key[0]}</Text>} />
              <Text maxFontSizeMultiplier={1.35} style={[s.label, { color: i === tab ? paper : "#141414b3" }]}>{t.key}</Text>
            </Pressable>
          ))}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  mast: { color: ink, fontSize: 44, fontFamily: "ui-serif", fontWeight: "700", letterSpacing: -1, marginHorizontal: 20 },
  date: { color: "#14141499", fontSize: 14, marginHorizontal: 20, marginBottom: 12 },
  story: { flexDirection: "row", gap: 14, marginHorizontal: 20, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#14141426" },
  kicker: { color: red, fontSize: 12, fontWeight: "700", letterSpacing: 1 },
  title: { color: ink, fontSize: 20, fontFamily: "ui-serif", fontWeight: "600", marginTop: 4, lineHeight: 25 },
  dek: { color: "#141414a6", fontSize: 15, marginTop: 4 },
  thumb: { width: 84, height: 84, borderRadius: 10 },
  bar: { position: "absolute", alignSelf: "center", borderRadius: 30, overflow: "hidden", backgroundColor: "#fffffff2", borderCurve: "continuous", boxShadow: "0 8px 30px rgba(20,20,20,0.14), 0 0 0 0.5px rgba(20,20,20,0.08)" },
  capsule: { position: "absolute", top: 4, bottom: 4, borderRadius: 26, backgroundColor: ink },
  tab: { alignItems: "center", justifyContent: "center", gap: 2 },
  label: { fontSize: 11, fontWeight: "600" },
});
