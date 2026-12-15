import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { memo, useEffect, useRef, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from "react-native-svg";

export const meta = {
  id: "n-departure-flaps",
  name: "Departure board in orbit",
  element: "numbers-data",
  feel: "White split flaps turn on a centre hinge. Choose another flight and the entire board rolls over a globe.",
  when: "Countdown to a departure or an event, with a second route to preview",
  deps: ["react-native-svg", "expo-linear-gradient", "expo-haptics", "react-native-reanimated"],
  credit: "Polarsteps https://apps.apple.com/us/app/polarsteps/id947925763",
};

const trips = [
  { city: "Reykjavík", code: "KEF", gate: "A12", seconds: 18 * 60 + 8, x: 82, y: 112 },
  { city: "Lisbon", code: "LIS", gate: "B05", seconds: 42 * 60 + 36, x: 127, y: 247 },
  { city: "Athens", code: "ATH", gate: "C24", seconds: 56 * 60 + 52, x: 261, y: 251 },
];

const Globe = memo(function Globe({ size, route }: { size: number; route: number }): ReactElement {
  const { x, y } = trips[route];
  return (
    <Svg width={size} height={size} viewBox="0 0 360 360">
      <Defs>
        <RadialGradient id="halo">
          <Stop offset="0" stopColor="#278aff" />
          <Stop offset="0.85" stopColor="#42baff" stopOpacity=".5" />
          <Stop offset="1" stopColor="#1059ff" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="planet" cx="44%" cy="44%" r="62%">
          <Stop offset="0" stopColor="#080e22" />
          <Stop offset="0.70" stopColor="#091935" />
          <Stop offset="0.91" stopColor="#123a74" />
          <Stop offset="1" stopColor="#55adfd" />
        </RadialGradient>
      </Defs>
      <Circle cx="180" cy="180" r="180" fill="url(#halo)" />
      <Circle cx="180" cy="180" r="157" fill="url(#planet)" stroke="#77c7fd" />
      <G rotation={-16} origin="180,180" fill="none" stroke="#77caff" strokeWidth=".55" opacity=".52">
        {[31, 60, 86, 109, 129, 145, 154].map((r) => (
          <Ellipse key={r} cx={180} cy={180} rx={r} ry={157} />
        ))}
        {Array.from({ length: 15 }, (_, i) => {
          const a = (i * Math.PI) / 16 + Math.PI / 16;
          const span = 157 * Math.sin(a),
            lat = 180 + 157 * Math.cos(a);
          return <Path key={i} d={`M${180 - span} ${lat}q${span} ${-span * 0.18} ${2 * span} 0`} />;
        })}
      </G>
      <Path
        d={`M207 120 Q${(207 + x) / 2 + (x > 207 ? 50 : -50)} ${Math.min(120, y) - 65} ${x} ${y}`}
        stroke="#ff9764"
        strokeWidth={2.2}
        fill="none"
      />
      <Circle cx={207} cy={120} r={4} fill="white" />
      <Circle cx={x} cy={y} r={9} stroke="#ff9764" fill="none" />
      <Circle cx={x} cy={y} r={4} fill="#ff9764" />
    </Svg>
  );
});

function Half({ digit, lower, width }: { digit: string; lower: boolean; width: number }): ReactElement {
  const h = width * 0.73;
  return (
    <LinearGradient
      style={{ width, height: h, overflow: "hidden", borderRadius: width * 0.09 }}
      colors={lower ? ["#d0d5df", "#f7fafc"] : ["#ffffff", "#dfe3e9"]}
    >
      <View
        style={{
          width,
          height: h * 2,
          position: "absolute",
          top: lower ? -h : 0,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          maxFontSizeMultiplier={1}
          style={{ color: "#101a29", fontSize: width * 1.14, fontWeight: "700", fontVariant: ["tabular-nums"] }}
        >
          {digit}
        </Text>
      </View>
    </LinearGradient>
  );
}
function Turn({ digit, old, width }: { digit: string; old: string; width: number }): ReactElement {
  const reduced = useReducedMotion();
  const t = useSharedValue(reduced || digit === old ? 1 : 0);
  useEffect(() => {
    if (!reduced) t.value = withTiming(1, { duration: 450, easing: Easing.inOut(Easing.cubic) });
  }, [reduced, t]);
  const top = useAnimatedStyle(() => ({
    opacity: t.value < 0.5 ? 1 : 0,
    transform: [{ perspective: 500 }, { rotateX: -180 * Math.min(0.5, t.value) + "deg" }],
  }));
  const bottom = useAnimatedStyle(() => ({
    opacity: t.value < 0.5 ? 0 : 1,
    transform: [{ perspective: 500 }, { rotateX: 180 * (1 - Math.max(0.5, t.value)) + "deg" }],
  }));
  return (
    <View style={{ gap: 1, backgroundColor: "#030508", borderRadius: 8, borderBottomWidth: 3, borderColor: "#73798a" }}>
      <Half lower={false} digit={digit} width={width} />
      <Half lower digit={old} width={width} />
      <Animated.View style={[s.leaf, { top: 0, transformOrigin: "bottom" }, top]}>
        <Half lower={false} digit={old} width={width} />
      </Animated.View>
      <Animated.View style={[s.leaf, { bottom: 0, transformOrigin: "top" }, bottom]}>
        <Half lower digit={digit} width={width} />
      </Animated.View>
      <View style={[s.hinge, { left: 0 }]} />
      <View style={[s.hinge, { right: 0 }]} />
    </View>
  );
}
const Digit = memo(function Digit({ digit, width }: { digit: string; width: number }): ReactElement {
  const last = useRef(digit);
  const old = last.current;
  useEffect(() => {
    last.current = digit;
  }, [digit]);
  return <Turn key={digit} digit={digit} old={old} width={width} />;
});

export default function DepartureFlaps(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const [route, setRoute] = useState(0);
  const [deadline, setDeadline] = useState(() => Date.now() + trips[0].seconds * 1000);
  const [seconds, setSeconds] = useState(trips[0].seconds);
  useEffect(() => {
    const id = setInterval(() => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 200);
    return () => clearInterval(id);
  }, [deadline]);
  const clock = [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
  const size = Math.min(470, width * 1.12);
  return (
    <ScrollView
      style={{ backgroundColor: "#050911" }}
      contentContainerStyle={{
        minHeight: height,
        paddingTop: top + 54,
        paddingBottom: bottom + 15,
        alignItems: "center",
      }}
    >
      <Text style={s.eyebrow}>FROM COPENHAGEN</Text>
      <Text style={s.city} adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {trips[route].city}
      </Text>
      <View style={{ width: "100%", flexGrow: 1, minHeight: size, alignItems: "center", justifyContent: "center" }}>
        <View style={{ position: "absolute" }}>
          <Globe size={size} route={route} />
        </View>
        <View style={s.board} accessible accessibilityRole="timer" accessibilityLabel={clock + " until boarding"}>
          {clock.split("").map((d, i) =>
            i === 2 ? (
              <Text style={s.colon} key={i} maxFontSizeMultiplier={1}>
                :
              </Text>
            ) : (
              <Digit digit={d} key={i} width={Math.min(74, (width - 94) / 4)} />
            ),
          )}
        </View>
        <Text maxFontSizeMultiplier={1.3} style={s.caption}>
          {seconds ? "MIN   /   SEC TO BOARDING" : "BOARDING NOW"}
        </Text>
      </View>
      <View style={{ width: "100%", paddingHorizontal: 22 }}>
        {trips.map(({ code, city, gate, seconds: n }, i) => (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityState={{ selected: route === i }}
            accessibilityHint="Restart boarding countdown"
            onPress={() => {
              setRoute(i);
              setDeadline(Date.now() + n * 1000);
              setSeconds(n);
              void Haptics.selectionAsync();
            }}
            style={[
              s.row,
              fontScale > 1.55 && { flexDirection: "column", alignItems: "flex-start", paddingVertical: 12 },
            ]}
          >
            <Text style={[s.code, route === i && { color: "#ff9764" }]}>{code}</Text>
            <Text style={[s.route, fontScale <= 1.55 && { flex: 1 }]}>{city}</Text>
            <Text style={[s.gate, route === i && { color: "#ff9764" }]}>Gate {gate}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  eyebrow: {
    color: "#a6bfde",
    letterSpacing: 2,
    fontSize: 12,
    textAlign: "center",
    marginHorizontal: 18,
    fontWeight: "600",
  },
  city: { fontSize: 44, fontWeight: "700", color: "#f8fafc", letterSpacing: -1.4, marginTop: 6, marginHorizontal: 22 },
  board: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 15 },
  caption: {
    fontSize: 12,
    letterSpacing: 1.6,
    color: "#fff",
    marginTop: 21,
    fontWeight: "700",
    backgroundColor: "#061123dc",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    overflow: "hidden",
  },
  colon: { color: "#fff", fontSize: 48, fontWeight: "700" },
  leaf: { position: "absolute", left: 0 },
  hinge: {
    position: "absolute",
    top: "50%",
    marginTop: -4,
    height: 9,
    width: 4,
    borderRadius: 1,
    backgroundColor: "#505668",
  },
  row: {
    flexDirection: "row",
    minHeight: 55,
    alignItems: "center",
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#364150",
  },
  code: { color: "#adc2d7", fontSize: 17, fontWeight: "700", minWidth: 53 },
  route: { fontSize: 17, fontWeight: "500", color: "#f4f7ff" },
  gate: { fontSize: 15, color: "#b8c5d3", fontVariant: ["tabular-nums"] },
});
