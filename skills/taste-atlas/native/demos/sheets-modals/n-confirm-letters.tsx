import { useState, type ReactElement } from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useReducedMotion,
  FadeInDown,
  FadeOutUp,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from "react-native-svg";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-confirm-letters",
  element: "sheets-modals",
  name: "One more look before sending",
  feel: "The tray grows around a transfer. The first three letters hold still as Continue turns into Confirm. A receipt folds back to the wallet.",
  when: "a final review before a consequential action",
  deps: ["react-native-reanimated", "react-native-svg", "expo-haptics"],
  credit: "Family trays and letter morph · https://benji.org/family-values",
};
const paper = "#fbfaf9",
  ink = "#121212",
  stone = "#f2f0ed",
  blue = "#0069cc";
const shape = LinearTransition.springify().duration(380).dampingRatio(0.85);
function Card(): ReactElement {
  return (
    <View
      style={{
        aspectRatio: 1.72,
        width: "94%",
        alignSelf: "center",
        shadowColor: "#142740",
        shadowOffset: { width: 0, height: 14 },
        shadowRadius: 15,
        shadowOpacity: 0.26,
        borderRadius: 22,
      }}
    >
      <View
        style={{ borderRadius: 22, borderCurve: "continuous", overflow: "hidden", flex: 1, backgroundColor: "#123456" }}
      >
        <Svg width="100%" height="100%" viewBox="0 0 344 200" style={{ position: "absolute" }}>
          <Defs>
            <LinearGradient id="o" x1="0" y1="0" x2="1" y2="1">
              <Stop stopColor="#52b9ff" />
              <Stop offset="0.54" stopColor="#085cbe" />
              <Stop offset="1" stopColor="#001943" />
            </LinearGradient>
          </Defs>
          <Path d="M0 0H344V200H0Z" fill="url(#o)" />
          {Array.from({ length: 42 }, (_, i) => (
            <Path
              key={i}
              d={`M-8 ${66 + 2 * i} Q80 ${190 - 2 * i} 192 ${108 + i} T360 ${10 + i * 3}`}
              stroke="#a9ebff"
              opacity={0.42}
              strokeWidth="0.8"
              fill="none"
            />
          ))}
          <Circle cx={294} cy={38} r={13} fill="white" opacity=".8" />
          <Circle cx={310} cy={38} r={13} fill="white" opacity=".6" />
        </Svg>
        <Text
          maxFontSizeMultiplier={1.15}
          style={{ color: "white", fontSize: 24, fontWeight: "700", letterSpacing: -1, margin: 20 }}
        >
          Harbour
        </Text>
        <Text
          maxFontSizeMultiplier={1.2}
          style={{
            color: "white",
            fontSize: 15,
            fontFamily: "ui-monospace",
            position: "absolute",
            bottom: 21,
            left: 22,
          }}
        >
          DEBIT •••• 0284
        </Text>
      </View>
    </View>
  );
}
export default function Transfer(): ReactElement {
  const [step, set] = useState(0),
    [amount, choose] = useState(65);
  const safe = useSafeAreaInsets(),
    { height, fontScale } = useWindowDimensions(),
    reduce = useReducedMotion();
  const layout = reduce ? undefined : shape;
  const label = ["Send to Iris", "Continue", "Confirm", "Done"][step];
  const next = () => {
    void (step === 2
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    set((step + 1) % 4);
  };
  return (
    <View style={{ flex: 1, backgroundColor: stone, paddingTop: safe.top + 52 }}>
      <ScrollView
        style={{ marginBottom: safe.bottom + 97 }}
        contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 20 }}
      >
        <Text style={{ fontWeight: "600", color: "#55514c", fontSize: 17 }}>Available balance</Text>
        <Text
          maxFontSizeMultiplier={1.2}
          adjustsFontSizeToFit
          numberOfLines={1}
          style={{ fontWeight: "700", letterSpacing: -2.5, fontSize: 56, marginTop: 4, marginBottom: 35, color: ink }}
        >
          €1,284.30
        </Text>
        <Card />
        <Text style={{ fontWeight: "600", fontSize: 20, marginTop: 42, marginBottom: 15, color: ink }}>Recent</Text>
        {[
          ["Lille Bakery", "€12.50"],
          ["City bikes", "€4.00"],
        ].map(([title, value]) => (
          <View
            key={title}
            style={{
              flexDirection: fontScale > 1.5 ? "column" : "row",
              justifyContent: "space-between",
              paddingVertical: 16,
              borderTopWidth: 0.5,
              borderColor: "#cdc9c4",
            }}
          >
            <Text style={{ color: ink, fontSize: 17 }}>{title}</Text>
            <Text style={{ color: ink, fontWeight: "600", fontVariant: ["tabular-nums"], fontSize: 17 }}>{value}</Text>
          </View>
        ))}
      </ScrollView>
      {step > 0 && (
        <Animated.View
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(180)}
          style={{ position: "absolute", inset: 0, backgroundColor: "#0b0c1266" }}
        />
      )}
      <Animated.View
        layout={layout}
        accessibilityViewIsModal={step > 0}
        style={{
          position: "absolute",
          bottom: safe.bottom + 12,
          left: step ? 10 : 21,
          right: step ? 10 : 21,
          padding: step ? 18 : 0,
          borderRadius: 34,
          borderCurve: "continuous",
          backgroundColor: paper,
          maxHeight: height - safe.top - safe.bottom - 74,
        }}
      >
        {step > 0 && (
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: 18 }}>
            <Animated.View key={step} entering={FadeIn.duration(175)} style={{ gap: 16 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                {step !== 3 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={step === 2 ? "Back" : "Close"}
                    onPress={() => set(step - 1)}
                    style={{
                      width: 46,
                      height: 46,
                      backgroundColor: stone,
                      borderRadius: 23,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text maxFontSizeMultiplier={1.2} style={{ fontSize: 28, color: ink }}>
                      {step === 1 ? "×" : "‹"}
                    </Text>
                  </Pressable>
                )}
                <Text style={{ flex: 1, fontSize: 22, fontWeight: "600", color: ink }}>
                  {step === 1 ? "Dinner with Iris" : step === 2 ? "Review transfer" : "Sent to Iris"}
                </Text>
              </View>
              <Text
                maxFontSizeMultiplier={1.35}
                style={{ fontSize: 46, letterSpacing: -2, textAlign: "center", color: ink, fontWeight: "600" }}
              >
                €{amount}.00
              </Text>
              {step === 1 ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {[45, 65, 85].map((v) => (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: amount === v }}
                      key={v}
                      onPress={() => choose(v)}
                      style={{
                        flexGrow: 1,
                        backgroundColor: amount === v ? blue : stone,
                        padding: 14,
                        borderRadius: 18,
                      }}
                    >
                      <Text
                        style={{
                          fontWeight: "600",
                          fontSize: 17,
                          textAlign: "center",
                          color: v === amount ? "white" : ink,
                        }}
                      >
                        €{v}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : step === 2 ? (
                [
                  ["To", "Iris Holm"],
                  ["From", "Harbour 0284"],
                  ["Transfer fee", "€0.00"],
                  ["Arrives", "Today"],
                ].map(([k, v]) => (
                  <View
                    key={k}
                    style={{ flexDirection: fontScale > 1.45 ? "column" : "row", justifyContent: "space-between" }}
                  >
                    <Text style={{ fontSize: 17, color: "#585652" }}>{k}</Text>
                    <Text style={{ fontSize: 17, fontWeight: "600", color: ink }}>{v}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ fontSize: 17, color: ink, textAlign: "center" }}>For dinner</Text>
              )}
            </Animated.View>
          </ScrollView>
        )}
        <Animated.View layout={layout}>
          <Pressable
            onPress={next}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => ({
              minHeight: 62,
              borderRadius: 32,
              backgroundColor: step === 2 ? blue : ink,
              justifyContent: "center",
              alignItems: "center",
              opacity: pressed ? 0.82 : 1,
              paddingVertical: 13,
              overflow: "hidden",
            })}
          >
            <View style={{ flexDirection: "row" }}>
              {Array.from(label).map((ch, i) => (
                <Animated.Text
                  key={ch + i}
                  layout={layout}
                  entering={reduce ? undefined : FadeInDown.duration(230)}
                  exiting={reduce ? undefined : FadeOutUp.duration(170)}
                  maxFontSizeMultiplier={1.7}
                  style={{ color: "white", fontWeight: "600", fontSize: 19 }}
                >
                  {ch}
                </Animated.Text>
              ))}
            </View>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
