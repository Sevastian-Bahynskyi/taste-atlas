// Stretchy photo header: the picture stretches on overscroll, drifts at half speed on scroll, and a glass bar with the title
// fades in exactly when the big title passes under it. The detail-screen header of travel, food and music apps.
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-stretchy-header",
  name: "Stretchy photo header with a title that hands over",
  element: "headers-search",
  feel: "Pull down and the photo grows from its top edge; scroll up and it drifts slower than the text, then a frosted bar takes the title as the big one slides under it",
  when: "detail screens led by one strong picture: a place, a dish, an album, a product",
  deps: ["react-native-reanimated", "react-native-svg", "expo-blur", "expo-haptics"],
  credit: "Arshan Adili's big-title reel (0:16); Airbnb and Apple Music detail screens",
  fullBleed: true,
};

// The picture is drawn, so the file needs nothing beside it: put the product's own photograph here instead.
const W = 400, FOOT = 268; // the drawing's width, and where the rock ends and the scree begins
const noise = (n: number): number => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
// towers of one north face: centre, half width, height
const TOWERS = [[38, 44, 92], [104, 30, 138], [150, 26, 176], [196, 36, 214], [238, 22, 168], [280, 34, 188], [326, 26, 128], [372, 44, 104]];
const top = (x: number): number => FOOT - Math.max(54, ...TOWERS.map(([c, w, h]) => h * (1 - Math.max(0, Math.abs(x - c) / w - 0.34) * 0.72))) - noise(Math.round(x)) * 7;
// the face is cut in upright slabs; each looks a little to the left or to the right, and takes or loses the evening light
const SLABS = Array.from({ length: 100 }, (_, i) => {
  const x = i * 4, lean = top(x) - top(x + 5) + (noise(i + 300) - 0.5) * 16;
  return { d: `M${x} ${top(x)}L${x + 4.4} ${top(x + 4.4)}V${FOOT + 6}H${x}Z`, light: Math.min(1, Math.max(0, 0.5 - lean / 24)) };
});
const LEDGES = Array.from({ length: 46 }, (_, i) => { const x = noise(i) * W, y = top(x) + 18 + noise(i + 60) * (FOOT - top(x) - 24); return `M${x} ${y}l${8 + noise(i + 9) * 26} ${(noise(i + 5) - 0.5) * 7}`; }).join("");
const trees = (y: number, size: number, seed: number): string => Array.from({ length: 58 }, (_, i) => { const x = i * 7.2 - 6, h = size * (0.55 + noise(i + seed) * 0.8), b = y + 9 * Math.sin(i / 7 + seed); return `M${x} ${b + 40}V${b}l${h * 0.24} ${-h}l${h * 0.24} ${h}v40z`; }).join("");
const RIDGE = "M0 214" + Array.from({ length: 41 }, (_, i) => `L${i * 10} ${206 - 34 * Math.abs(Math.sin(i / 5.3 + 1)) - noise(i + 40) * 9}`).join("") + "V300H0Z";
const ink = "#1d1a16", stone = "#f6f3ee", clay = "#b4532a";

export default function StretchyHeader() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const H = Math.round(width * 1.05);
  const BAR = insets.top + 52;
  const [booked, setBooked] = useState(false);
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
        <Hut width={width} height={H} />
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, shade]} />
      </Animated.View>

      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: H, minHeight: height + titleAt + 60, paddingBottom: insets.bottom + 110 }}>
        <View style={s.sheet}>
          <Text maxFontSizeMultiplier={1.35} style={s.kicker}>Mountain hut at 2,240 m</Text>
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
        <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
          <Text maxFontSizeMultiplier={1.35} style={s.price}>{booked ? "Bunk 11 is yours" : "€38 with half board"}</Text>
          <Text maxFontSizeMultiplier={1.35} style={s.per}>{booked ? "Saturday 4 July. Soup is at six." : "Free to cancel until 2 days before"}</Text>
        </View>
        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setBooked(!booked); }} style={({ pressed }) => [s.book, booked && s.cancel, { transform: [{ scale: pressed ? 0.97 : 1 }] }]} accessibilityRole="button">
          <Text maxFontSizeMultiplier={1.35} style={[s.bookText, booked && { color: ink }]}>{booked ? "Give it back" : "Book a bunk"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Hut({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 420" preserveAspectRatio="xMidYMax slice" accessible accessibilityLabel="The hut under the north face, last light on the rock">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#5b7fa6" /><Stop offset="0.42" stopColor="#c7b9bd" /><Stop offset="0.68" stopColor="#f4cfa6" /></LinearGradient>
        <LinearGradient id="glow" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="268"><Stop offset="0" stopColor="#ff8a52" stopOpacity="0.72" /><Stop offset="0.55" stopColor="#f07f62" stopOpacity="0.4" /><Stop offset="1" stopColor="#5d6f8f" stopOpacity="0.55" /></LinearGradient>
        <LinearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#dfc9bd" stopOpacity="0" /><Stop offset="1" stopColor="#dfc9bd" stopOpacity="0.75" /></LinearGradient>
        <RadialGradient id="lamp"><Stop offset="0" stopColor="#ffd98a" stopOpacity="0.85" /><Stop offset="1" stopColor="#ffb85c" stopOpacity="0" /></RadialGradient>
      </Defs>
      <Rect y={-200} width={400} height={620} fill="url(#sky)" />
      <Path d={RIDGE} fill="#a9a5b4" />
      {SLABS.map(({ d, light }, i) => <Path key={i} d={d} fill={`rgb(${88 + 134 * light},${84 + 116 * light},${100 + 82 * light})`} />)}
      <Path d={LEDGES} stroke="#fff2df" strokeOpacity={0.34} strokeWidth={1.6} fill="none" />
      <Path d={SLABS.map(({ d }) => d).join("")} fill="url(#glow)" />
      <Path d="M0 268L52 236L96 272L148 240L190 276L236 238L292 272L334 244L400 270V330H0Z" fill="#a59da0" />
      <Path d="M52 236L96 272L118 330H40ZM148 240L190 276L214 330H140ZM236 238L292 272L310 330H226ZM334 244L400 270V330H326Z" fill="#8a8590" />
      <Rect y={210} width={400} height={110} fill="url(#mist)" />
      <Path d={trees(318, 26, 3)} fill="#56615f" />
      <Path d="M0 352Q110 318 214 338T400 326V420H0Z" fill="#6f7048" />
      <Circle cx={270} cy={331} r={58} fill="url(#lamp)" />
      <G>
        <Path d="M236 306L298 306L298 344L236 344Z" fill="#c9bda9" /><Path d="M298 306L316 314L316 346L298 344Z" fill="#8d8478" />
        <Path d="M228 308L244 284L302 284L320 314L298 306Z" fill="#6b4a3a" /><Path d="M284 286V272H292V286Z" fill="#8d8478" />
        <Path d="M244 318h10v10h-10zM280 318h10v10h-10z" fill="#ffd27a" /><Path d="M262 316h11v28h-11z" fill="#7b2f22" />
        <Path d="M288 270q-4 -10 3 -18t0 -20" stroke="#fff6ea" strokeOpacity={0.5} strokeWidth={3} strokeLinecap="round" fill="none" />
      </G>
      <Path d="M268 344Q250 366 176 372T60 420H112Q140 388 206 378T278 344Z" fill="#c6b68c" />
      <Path d={trees(392, 58, 8)} fill="#263330" />
    </Svg>
  );
}

const s = StyleSheet.create({
  sheet: { backgroundColor: stone, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -24, paddingHorizontal: 22, paddingTop: 24, borderCurve: "continuous" },
  kicker: { color: clay, fontSize: 16, fontWeight: "600" },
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
  cta: { backgroundColor: "#f6f3eed9", position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, overflow: "hidden", borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#0002" },
  price: { color: ink, fontSize: 20, fontWeight: "700", fontVariant: ["tabular-nums"] },
  per: { color: "#1d1a1699", fontSize: 13, fontWeight: "400" },
  book: { backgroundColor: clay, paddingHorizontal: 22, height: 50, borderRadius: 25, justifyContent: "center", borderCurve: "continuous" },
  cancel: { backgroundColor: "#1d1a1612" },
  bookText: { color: "#fff", fontSize: 17, fontWeight: "600" },
});
