import * as Haptics from "expo-haptics";
import { useRef, useState, type ReactElement } from "react";
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";

export const meta = {
  id: "n-want-ticket",
  name: "Print your own cost per use",
  element: "onboarding",
  feel: "Edit an item, its price and expected uses on the first screen. A receipt feeds out of the slot with the maths for that exact item.",
  when: "first runs that can give a concrete result from a few inputs, calculated locally here",
  deps: ["react-native-svg", "react-native-reanimated", "expo-haptics"],
  credit: "Introspect https://refero.design/apps/281",
};

const ink = "#1f2524",
  green = "#c5ef74",
  paper = "#fffef6";
const mono = Platform.select({ ios: "Menlo", default: "monospace" });

export default function WantTicket(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const large = fontScale > 1.45;
  const [name, setName] = useState("Field radio");
  const [price, setPrice] = useState("249");
  const [uses, setUses] = useState("120");
  const [printed, setPrinted] = useState(false);
  const [error, setError] = useState("");
  const feed = useSharedValue(0);
  const reduced = useReducedMotion();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const slip = useAnimatedStyle(() => ({ transform: [{ translateY: (feed.value - 1) * 420 }] }));
  const amount = Number(price.replace(",", "."));
  const count = Number(uses);
  const cost = amount / count;
  const result = cost < 0.01 ? "< €0.01" : "€" + cost.toFixed(2);
  function toggle(): void {
    Keyboard.dismiss();
    if (
      !name.trim() ||
      !/^[0-9]{1,6}([.,][0-9]{1,2})?$/.test(price) ||
      amount <= 0 ||
      !/^\d{1,5}$/.test(uses) ||
      count === 0
    ) {
      setError("Enter an item, a positive price and a whole number of uses above zero.");
      return;
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
    setError("");
    if (!printed) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      feed.value = reduced || large ? 1 : withTiming(1, { duration: 620, easing: Easing.bezier(0.28, 0.65, 0.22, 1) });
    } else feed.value = 0;
    setPrinted(!printed);
  }
  return (
    <ScrollView
      ref={scroll}
      style={{ backgroundColor: "#e7e6dc" }}
      contentContainerStyle={{
        paddingTop: top + 58,
        paddingBottom: bottom + 18,
        paddingHorizontal: 22,
        flexGrow: 1,
        justifyContent: "space-between",
        gap: 18,
      }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ gap: 15 }}>
        <Text style={s.label}>Before you buy</Text>
        <Text accessibilityRole="header" style={[s.head, { fontSize: large ? 24 : 40 }]}>
          {printed ? "Your first estimate" : "What’s on your wish list?"}
        </Text>
      </View>
      <View style={{ gap: 12 }}>
        {printed ? (
          <View>
            <View style={s.slot}>
              <View style={{ backgroundColor: "#080b0a", height: 8, borderRadius: 6 }} />
            </View>
            <View style={{ overflow: "hidden", marginTop: -15, paddingHorizontal: 14, paddingBottom: 21 }}>
              <Animated.View
                style={[s.paper, slip]}
                accessible
                accessibilityLabel={`${name.trim()}. ${price} euros divided by ${uses} uses. ${result} per use.`}
              >
                <Text style={s.receipt}>Estimate</Text>
                <Text style={[s.receipt, { fontWeight: "700", fontSize: large ? 15 : 21 }]}>{name.trim()}</Text>
                <View style={s.rule} />
                <Text style={s.receipt}>Price €{amount.toFixed(2)}</Text>
                <Text style={s.receipt}>Uses {count}</Text>
                <View style={s.rule} />
                <Text style={s.receipt}>COST PER USE</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.5} style={s.total}>
                  {result}
                </Text>
                <Svg width="100%" height={29} viewBox="0 0 260 29" preserveAspectRatio="none">
                  {Array.from({ length: 64 }, (_, i) => (
                    <Path key={i} d={`M${2 + i * 4} 0v29`} strokeWidth={1 + ((i * count + i * i) % 3)} stroke={ink} />
                  ))}
                </Svg>
                <Svg
                  width="100%"
                  height={11}
                  style={{ position: "absolute", left: 0, right: 0, bottom: -10 }}
                  viewBox="0 0 300 11"
                  preserveAspectRatio="none"
                >
                  <Path d={"M0 0" + "l6 10 6 -10".repeat(25) + "Z"} fill={paper} />
                </Svg>
              </Animated.View>
            </View>
          </View>
        ) : (
          <Animated.View entering={reduced ? undefined : FadeIn.duration(150)} style={{ gap: 15 }}>
            <View style={s.card}>
              <Svg width={110} height={78} style={{ position: "absolute", right: 0, top: 0 }}>
                {Array.from({ length: 13 }, (_, i) => (
                  <Rect
                    key={i}
                    x={i * 5 + 3}
                    y={-28 + i * 2}
                    width={110}
                    height={62}
                    rx={31}
                    stroke={ink}
                    fill="none"
                    strokeWidth="1.25"
                  />
                ))}
              </Svg>
              <Text style={s.label}>ITEM</Text>
              <TextInput
                multiline={large}
                value={name}
                onChangeText={(text) => setName(text.replace(/[\r\n]+/g, " "))}
                selectTextOnFocus
                maxLength={48}
                autoCorrect={false}
                accessibilityLabel="Item"
                style={[s.input, { fontSize: large ? 17 : 24 }]}
                placeholder="Item name"
                placeholderTextColor="#46523c"
              />
            </View>
            <View style={{ flexDirection: large ? "column" : "row", gap: 12 }}>
              <View style={[s.field, !large && { flex: 1 }]}>
                <Text style={s.label}>PRICE (€)</Text>
                <TextInput
                  value={price}
                  onChangeText={setPrice}
                  selectTextOnFocus
                  keyboardType="decimal-pad"
                  maxLength={9}
                  accessibilityLabel="Price in euros"
                  style={s.input}
                />
              </View>
              <View style={[s.field, !large && { flex: 1 }]}>
                <Text style={s.label}>USES</Text>
                <TextInput
                  value={uses}
                  onChangeText={setUses}
                  selectTextOnFocus
                  keyboardType="number-pad"
                  maxLength={5}
                  accessibilityLabel="Expected number of uses"
                  style={s.input}
                />
              </View>
            </View>
            <Text accessibilityLiveRegion="polite" style={[s.help, error ? { color: "#932b14" } : {}]}>
              {error || "Change the example to something you want and estimate how many times you’ll use it."}
            </Text>
          </Animated.View>
        )}
      </View>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        style={({ pressed }) => [s.action, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Text style={{ color: "white", fontWeight: "600", textAlign: "center", fontSize: 18 }}>
          {printed ? "Edit estimate" : "Print my estimate"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: { color: ink, fontWeight: "600", letterSpacing: -1.6 },
  label: { fontFamily: mono, fontSize: 13, letterSpacing: 1.2, color: ink, fontWeight: "600" },
  field: { backgroundColor: paper, borderRadius: 18, padding: 18, gap: 12 },
  card: {
    padding: 20,
    gap: 32,
    backgroundColor: green,
    borderRadius: 23,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  input: {
    fontSize: 24,
    fontWeight: "500",
    color: ink,
    minHeight: 48,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: "#1f25246b",
    fontVariant: ["tabular-nums"],
  },
  help: { fontSize: 16, color: "#464b43" },
  slot: { backgroundColor: "#3d433f", borderRadius: 18, paddingHorizontal: 9, paddingVertical: 11 },
  paper: {
    backgroundColor: paper,
    gap: 15,
    paddingVertical: 25,
    paddingHorizontal: 22,
    shadowColor: ink,
    shadowOpacity: 0.19,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
  },
  receipt: { fontFamily: mono, fontSize: 16, color: ink },
  rule: { borderWidth: 0.8, borderStyle: "dashed", borderColor: "#99998f" },
  total: {
    fontFamily: mono,
    fontSize: 53,
    letterSpacing: -2,
    fontWeight: "700",
    color: ink,
    fontVariant: ["tabular-nums"],
  },
  action: { paddingVertical: 19, paddingHorizontal: 17, borderRadius: 32, backgroundColor: ink },
});
