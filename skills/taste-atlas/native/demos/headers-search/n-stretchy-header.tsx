// Stretchy photo header: the picture stretches on overscroll, drifts at half speed on scroll, and a glass bar with the title
// fades in exactly when the big title passes under it. The detail-screen header of travel, food and music apps.
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-stretchy-header",
  name: "Stretchy photo header with a title that hands over",
  element: "headers-search",
  feel: "Pull down and the photo grows from its top edge; scroll up and it drifts slower than the text, then a frosted bar takes the title as the big one slides under it",
  when: "detail screens led by one strong picture: a place, a dish, an album, a product",
  deps: ["react-native-reanimated", "expo-blur", "expo-haptics"],
  credit: "Arshan Adili's big-title reel (0:16); Airbnb and Apple Music detail screens",
  fullBleed: true,
};

const PHOTO = "https://picsum.photos/id/29/1200/900"; // Unsplash licence via Lorem Picsum; use the product's own picture
const ink = "#1d1a16", stone = "#f6f3ee", clay = "#b4532a";

export default function StretchyHeader() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const H = Math.round(width * 1.05);
  const BAR = insets.top + 52;
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { y.value = e.contentOffset.y; });

  const photo = useAnimatedStyle(() => ({
    transform: y.value < 0
      ? [{ translateY: -y.value / 2 }, { scale: 1 + -y.value / H }] // stretch: scale about the centre, shift down by half so the top edge stays put
      : [{ translateY: -y.value * 0.5 }], // parallax: rise at half the speed of the text
  }));
  const shade = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [0, H - BAR], [0, 0.35], Extrapolation.CLAMP) }));
  const titleAt = H + 20 - BAR; // where the big title reaches the bar
  const bar = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [titleAt - 30, titleAt], [0, 1], Extrapolation.CLAMP) }));
  const barTitle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [titleAt, titleAt + 24], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(y.value, [titleAt, titleAt + 24], [8, 0], Extrapolation.CLAMP) }],
  }));

  return (
    <View style={{ flex: 1, backgroundColor: stone }}>
      <Animated.View style={[{ position: "absolute", top: 0, left: 0, right: 0, height: H }, photo]}>
        <Animated.Image source={{ uri: PHOTO }} style={{ width, height: H }} accessibilityIgnoresInvertColors />
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, shade]} />
      </Animated.View>

      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: H, paddingBottom: insets.bottom + 110 }}>
        <View style={s.sheet}>
          <Text maxFontSizeMultiplier={1.35} style={s.kicker}>Mountain hut · 2,240 m</Text>
          <Text maxFontSizeMultiplier={1.15} style={s.title}>Rifugio Vallaccia</Text>
          <Text style={s.lede}>A stone hut under the north face, open from late June until the first snow. Arrive before six for soup; the warden locks the boot room at ten.</Text>
          <View style={s.facts}>
            {[["Sleeps", "18 in bunks"], ["Walk in", "3 h 40 from Pozza"], ["Water", "Spring, boil first"]].map(([k, v]) => (
              <View key={k} style={{ flex: 1 }}>
                <Text maxFontSizeMultiplier={1.35} style={s.factKey}>{k}</Text>
                <Text maxFontSizeMultiplier={1.35} style={s.factVal}>{v}</Text>
              </View>
            ))}
          </View>
          <Text style={s.h2}>The route</Text>
          <Text style={s.body}>Leave the car at the Val San Nicolò barrier. The forest road climbs gently for an hour, then the path turns steep through larch and dwarf pine. The last forty minutes are on open scree: poles help, and in fog keep the red-white marks on your left.</Text>
          <Text style={s.h2}>What to bring</Text>
          <Text style={s.body}>A sleeping-bag liner (blankets are provided), cash for dinner and breakfast, slippers or the hut's crocs, and a head torch: the generator stops at 22:00.</Text>
          <Text style={s.body}>Dogs sleep in the boot room. Bookings close two days ahead; after that, call the warden from the valley.</Text>
        </View>
      </Animated.ScrollView>

      <Animated.View style={[s.bar, { height: BAR }, bar]} pointerEvents="none">
        <BlurView intensity={60} tint="systemChromeMaterialLight" style={StyleSheet.absoluteFill} />
        <View style={s.hairline} />
        <Animated.Text style={[s.barTitle, { marginTop: insets.top + 14 }, barTitle]}>Rifugio Vallaccia</Animated.Text>
      </Animated.View>

      <View style={[s.cta, { paddingBottom: insets.bottom + 10 }]}>
        <BlurView intensity={50} tint="systemChromeMaterialLight" style={StyleSheet.absoluteFill} />
        <View>
          <Text maxFontSizeMultiplier={1.35} style={s.price}>€38 <Text maxFontSizeMultiplier={1.35} style={s.per}>/ bunk with half board</Text></Text>
          <Text maxFontSizeMultiplier={1.35} style={s.per}>Free cancellation until 2 days before</Text>
        </View>
        <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)} style={({ pressed }) => [s.book, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
          <Text maxFontSizeMultiplier={1.35} style={s.bookText}>Book a bunk</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  sheet: { backgroundColor: stone, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -24, paddingHorizontal: 22, paddingTop: 24, borderCurve: "continuous" },
  kicker: { color: clay, fontSize: 13, fontWeight: "600", letterSpacing: 0.6, textTransform: "uppercase" },
  title: { color: ink, fontSize: 38, lineHeight: 42, fontFamily: "ui-serif", fontWeight: "600", marginTop: 6, letterSpacing: -0.5 },
  lede: { color: ink, fontSize: 19, lineHeight: 27, marginTop: 12, fontFamily: "ui-serif" },
  facts: { flexDirection: "row", gap: 12, marginTop: 24, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#1d1a1633" },
  factKey: { color: "#1d1a1699", fontSize: 13 },
  factVal: { color: ink, fontSize: 15, fontWeight: "600", marginTop: 3 },
  h2: { color: ink, fontSize: 22, fontWeight: "600", marginTop: 28, fontFamily: "ui-serif" },
  body: { color: "#1d1a16d9", fontSize: 17, lineHeight: 25, marginTop: 8 },
  bar: { position: "absolute", top: 0, left: 0, right: 0, alignItems: "center", overflow: "hidden" },
  hairline: { position: "absolute", left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: "#0003" },
  barTitle: { color: ink, fontSize: 17, fontWeight: "600" },
  cta: { backgroundColor: "#f6f3eed9", position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", overflow: "hidden", borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#0002" },
  price: { color: ink, fontSize: 20, fontWeight: "700", fontVariant: ["tabular-nums"] },
  per: { color: "#1d1a1699", fontSize: 13, fontWeight: "400" },
  book: { backgroundColor: clay, paddingHorizontal: 22, height: 50, borderRadius: 25, justifyContent: "center", borderCurve: "continuous" },
  bookText: { color: "#fff", fontSize: 17, fontWeight: "600" },
});
