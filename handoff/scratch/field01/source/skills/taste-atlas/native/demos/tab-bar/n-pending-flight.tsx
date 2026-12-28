import { type ReactElement, useState, useRef } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  useReducedMotion,
  interpolate,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-pending-flight",
  element: "tab-bar",
  name: "Follow a pending payment",
  feel: "The pending mark lifts off the payment, arcs into Activity and stays on the tab until you open the matching entry.",
  when: "an operation that finishes after you leave the screen",
  deps: ["react-native-reanimated", "react-native-svg", "expo-haptics", "react-native-worklets"],
  credit: "Family · https://benji.org/family-values",
};
const blue = "#0067cc",
  ink = "#121212",
  paper = "#fbfaf9";
function Pending(): ReactElement {
  return (
    <View style={{ borderRadius: 24, backgroundColor: blue, padding: 8 }}>
      <Svg width={28} height={28} viewBox="0 0 28 28">
        <Path
          d="M14 3a11 11 0 1 1-10 6M14 7v7l5 3"
          stroke="white"
          fill="none"
          strokeLinecap="round"
          strokeWidth={2.7}
        />
      </Svg>
    </View>
  );
}
export default function PendingFlight(): ReactElement {
  const [state, set] = useState<"ready" | "flying" | "pending" | "seen">("ready"),
    [activity, show] = useState(false);
  const { top, bottom } = useSafeAreaInsets(),
    { fontScale } = useWindowDimensions();
  const origin = useRef<React.ComponentRef<typeof View>>(null),
    target = useRef<React.ComponentRef<typeof View>>(null),
    frame = useRef<React.ComponentRef<typeof View>>(null);
  const t = useSharedValue(0),
    start = useSharedValue([0, 0]),
    end = useSharedValue([0, 0]),
    reduce = useReducedMotion();
  const flying = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: reduce ? 0 : interpolate(p, [0, 0.03, 0.99, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: start.value[0] + (end.value[0] - start.value[0]) * p + 48 * Math.sin(Math.PI * p) },
        { translateY: start.value[1] + (end.value[1] - start.value[1]) * p - 135 * Math.sin(Math.PI * p) },
        { rotate: `${360 * p}deg` },
        { scale: interpolate(p, [0, 0.38, 1], [1, 1.32, 0.68]) },
      ],
    };
  });
  function arrive() {
    set("pending");
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
  function send() {
    if (state !== "ready") return;
    if (reduce) {
      arrive();
      return;
    }
    frame.current?.measureInWindow((left, upper) =>
      origin.current?.measureInWindow((x, y, w, h) =>
        target.current?.measureInWindow((tx, ty, tw, th) => {
          start.value = [x + w / 2 - left - 22, y + h / 2 - upper - 22];
          end.value = [tx + tw / 2 - left - 22, ty + th / 2 - upper - 22];
          set("flying");
          t.value = 0;
          t.value = withTiming(1, { duration: 680, easing: Easing.inOut(Easing.cubic) }, (done) => {
            if (done) scheduleOnRN(arrive);
          });
        }),
      ),
    );
  }
  const [open, setOpen] = useState(false); // the pending payment, unfolded: only this clears the mark on the tab
  const sent = state === "pending" || state === "seen";
  return (
    <View ref={frame} collapsable={false} style={{ flex: 1, paddingTop: top + 53, backgroundColor: paper }}>
      <ScrollView
        scrollEnabled={state !== "flying"}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
      >
        <Text style={{ fontWeight: "700", fontSize: fontScale > 1.5 ? 23 : 35, letterSpacing: -1.4, color: ink }}>
          {activity ? "Activity" : "Pay request"}
        </Text>
        {activity ? (
          <View style={{ gap: 28, marginTop: 40 }}>
            {[
              ...(sent ? [["Mira Sønder", "Pending", "€84"]] : []),
              ["Metro", "Yesterday", "€3.50"],
              ["Hotel Ottilia", "Monday", "€212"],
            ].map(([n, d, v]) => (
              <Pressable
                key={n}
                disabled={d !== "Pending"}
                accessibilityRole={d === "Pending" ? "button" : undefined}
                accessibilityState={d === "Pending" ? { expanded: open } : undefined}
                onPress={() => { setOpen(!open); set("seen"); }}
                style={{ flexDirection: fontScale > 1.45 ? "column" : "row", gap: 8, alignItems: "flex-start" }}
              >
                {d === "Pending" && <Pending />}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 19, color: ink, fontWeight: "600" }}>{n}</Text>
                  <Text style={{ fontSize: 16, color: d === "Pending" ? blue : "#545454" }}>{d === "Pending" && !open ? "Pending, tap to see why" : d}</Text>
                  {d === "Pending" && open && <Text style={{ fontSize: 16, lineHeight: 22, color: ink, marginTop: 6 }}>Mira’s bank has it. It lands by tomorrow noon, and you can call it back until then.</Text>}
                </View>
                <Text style={{ fontSize: 20, fontWeight: "600", color: ink }}>{v}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={{ alignItems: "center", paddingTop: 32 }}>
            <View style={{ borderRadius: 55, overflow: "hidden", backgroundColor: "#ffc95a" }}>
              <Svg width={110} height={110} viewBox="0 0 110 110">
                <Path d="M10 100Q10 10 54 12Q96 14 92 110" fill="#381e15" />
                <Path d="M-8 115Q52 42 119 115" fill="#233968" />
                <Path
                  d="M37 69L38 85Q50 96 65 80L64 63Q81 65 79 40L68 24L60 43L46 32L40 52Q23 44 31 62Z"
                  fill="#ff987e"
                />
                <Circle cx={56} cy={48} r={2} />
                <Circle cx={72} cy={47} r={2} />
                <Path d="M64 46l3 9h-5M55 58q4 6 9 2" fill="none" stroke="#481b08" strokeWidth={2} />
              </Svg>
            </View>
            <Text style={{ fontSize: 20, fontWeight: "600", color: ink, marginTop: 14 }}>Mira Sønder</Text>
            <Text style={{ fontSize: 17, color: "#585655", textAlign: "center", marginTop: 5 }}>Two seats at Vega</Text>
            <Text
              maxFontSizeMultiplier={1.2}
              style={{ fontSize: 76, fontWeight: "600", letterSpacing: -4, color: ink, marginVertical: 32 }}
            >
              €84.00
            </Text>
            <Pressable
              disabled={state === "flying"}
              accessibilityRole="button"
              onPress={sent ? () => { set("ready"); setOpen(false); } : send}
              style={{
                alignSelf: "stretch",
                backgroundColor: sent ? "#e6e2de" : ink,
                borderRadius: 34,
                paddingHorizontal: 18,
                minHeight: 65,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View collapsable={false} ref={origin}>
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 19,
                    fontWeight: "600",
                    paddingVertical: 16,
                    color: sent ? ink : "white",
                  }}
                >
                  {sent ? "Reset payment" : state === "flying" ? "Sending" : "Pay Mira"}
                </Text>
              </View>
            </Pressable>
            <Text
              accessibilityLiveRegion="polite"
              style={{ marginTop: 18, fontSize: 15, color: "#575553", textAlign: "center" }}
            >
              {sent ? "Pending in Activity" : "Demo account •• 0284"}
            </Text>
          </View>
        )}
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: "white",
          paddingTop: 10,
          paddingBottom: bottom + 6,
          borderTopWidth: 0.5,
          borderColor: "#e1dedd",
        }}
      >
        {["Wallet", "Activity"].map((n, i) => {
          const active = activity === (i === 1),
            color = active ? blue : "#595854";
          return (
            <Pressable
              key={n}
              disabled={state === "flying"}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={i && state === "pending" ? "Activity, pending payment" : n}
              onPress={() => {
                show(i === 1);
              }}
              style={{ flex: 1, alignItems: "center", gap: 4 }}
            >
              <View
                ref={i ? target : undefined}
                collapsable={false}
                style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
              >
                {i && state === "pending" ? (
                  <View style={{ transform: [{ scale: 0.68 }] }}>
                    <Pending />
                  </View>
                ) : (
                  <Svg width={29} height={29} viewBox="0 0 28 28">
                    <Path
                      d={
                        i
                          ? "M14 3a11 11 0 1 1-1 0M14 7v7l5 3"
                          : "M3 8Q3 5 6 5H22Q25 5 25 8V20Q25 23 22 23H6Q3 23 3 20ZM3 11H25M7 17H12"
                      }
                      stroke={color}
                      fill="none"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    />
                  </Svg>
                )}
              </View>
              <Text maxFontSizeMultiplier={1.6} style={{ fontSize: 13, fontWeight: "600", color }}>
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, left: 0 }, flying]}>
        <Pending />
      </Animated.View>
    </View>
  );
}
