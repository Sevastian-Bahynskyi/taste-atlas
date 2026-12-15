import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useEffect, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Easing, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-margin-light",
  name: "Working light in the margins",
  element: "ai-chat",
  feel: "Ink moves around the edge of a meeting note while the assistant picks out assignments. It goes quiet as soon as the list is ready.",
  when: "a short assistant action in place on an existing document",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "expo-haptics"],
  credit: "https://www.youtube.com/watch?v=uVimvy5NaZU and https://www.granola.ai",
  fullBleed: true,
};

const light = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float angle;
half4 main(float2 p) {
  float2 v = p-size*.5;
  float2 q = abs(v)-size*.5+54.;
  float d = 54.-length(max(q,float2(0.)))-min(0.,max(q.x,q.y));
  if(d>90.) return half4(0.);
  float a = atan(v.y/size.y,v.x/size.x)+angle;
  float3 green = float3(.39,.66,.054);
  float3 leaf = float3(.81,.91,.12);
  float3 plum = float3(.64,.22,.52);
  float3 gold = float3(1.,.55,.085);
  float3 top = mix(green,leaf,.5+.5*cos(a*3.));
  float3 low = mix(plum,gold,.5+.5*sin(a*2.));
  float3 ink = mix(top,low,smoothstep(-.4,.4,cos(a*2.)));
  float band = abs(d-2.);
  float bloom = exp(-band*band/648.)*.60;
  float alpha = min(1.,bloom+1.-smoothstep(1.,2.,band));
  return half4(ink*alpha,alpha);
}`)!;
const notes = [
  ["Mina", "I’ll send the risograph proofs to the printer on Friday."],
  ["Theo", "I can pick up the folded maps before we open at ten."],
];
const tasks = [
  ["Mina  /  Fri", "Send proofs to the printer"],
  ["Theo  /  Before 10", "Pick up the folded maps"],
];

export default function MarginLight(): ReactElement {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const [mode, setMode] = useState<"idle" | "working" | "done">("idle");
  const phase = useSharedValue(0);
  const reduced = useReducedMotion();
  const uniforms = useDerivedValue(() => ({ size: [width, height], angle: phase.value }));
  useEffect(() => {
    if (mode !== "working") return;
    phase.value = 0;
    if (!reduced) phase.value = withTiming(3.14, { duration: 2800, easing: Easing.linear });
    const timer = setTimeout(() => {
      setMode("done");
      void Haptics.selectionAsync();
    }, 2800);
    return () => clearTimeout(timer);
  }, [mode, phase, reduced]);
  return (
    <View style={s.page}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 34, paddingTop: safe.top + 61, paddingBottom: 22 }}
        key={mode === "done" ? 1 : 0}
      >
        <Text style={s.date} maxFontSizeMultiplier={1.6}>
          MON 14 SEP / 09:30
        </Text>
        <Text style={s.title} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.25}>
          Print room
        </Text>
        <Text style={s.section}>{mode === "done" ? "Assignments" : "Meeting notes"}</Text>
        {(mode === "done" ? tasks : notes).map(([name, text]) => (
          <View key={name} style={s.row}>
            <Text style={s.name}>{name}</Text>
            <Text style={s.body}>{text}</Text>
          </View>
        ))}
      </ScrollView>
      <Pressable
        onPress={() => setMode(mode === "idle" ? "working" : "idle")}
        accessibilityRole="button"
        style={({ pressed }) => [s.toggle, { marginBottom: safe.bottom + 22, opacity: pressed ? 0.74 : 1 }]}
      >
        <Text maxFontSizeMultiplier={1.5} accessibilityLiveRegion="polite" style={s.action}>
          {mode === "done" ? "Show notes" : mode === "idle" ? "Find assignments" : "Finding tasks · Cancel"}
        </Text>
      </Pressable>
      {mode === "working" && (
        <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Fill>
            <Shader source={light} uniforms={uniforms} />
          </Fill>
        </Canvas>
      )}
    </View>
  );
}

const ink = "#0e0f0c";
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f7f7f2" },
  date: { fontFamily: "Menlo", color: "#454745", fontSize: 12, letterSpacing: 1 },
  title: { fontSize: 56, color: ink, fontFamily: "ui-serif", letterSpacing: -2.6, marginTop: 16 },
  section: { fontSize: 17, color: "#454745", marginTop: 10, marginBottom: 30 },
  row: { paddingVertical: 18, borderTopColor: "#c6c8c0", borderTopWidth: StyleSheet.hairlineWidth },
  name: { fontWeight: "700", color: ink, fontSize: 15 },
  body: { fontFamily: "ui-serif", fontSize: 22, color: ink, marginTop: 7 },
  toggle: {
    marginHorizontal: 34,
    paddingHorizontal: 18,
    paddingVertical: 17,
    borderRadius: 38,
    backgroundColor: "#c8dc50",
    justifyContent: "center",
    alignItems: "center",
  },
  action: { fontWeight: "700", fontSize: 17, color: ink, textAlign: "center" },
});
