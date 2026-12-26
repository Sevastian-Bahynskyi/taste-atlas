// Dusk field: a Skia shader paints three slow colour fields that drift like evening light, with a fine grain so it reads as
// a surface rather than a gradient. It is the room the content sits in: one play button, one title, nothing competing.
import { Canvas, Fill, Shader, Skia, useClock } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useDerivedValue, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

export const meta = {
  id: "n-dusk-field",
  name: "Drifting dusk colour field with grain (Skia)",
  element: "backgrounds",
  feel: "Teal, apricot and rose light drift past each other so slowly you notice it only after a while; a fine grain keeps it from looking like a stock gradient",
  when: "one calm hero surface: a meditation session, a sleep timer, a music player, a welcome screen; never behind dense text",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-svg", "expo-haptics"],
  credit: "the atlas's grain gradients (gradients.md, grainient.supply); Endel",
  fullBleed: true,
};

// SkSL: three soft fields mixed over a night base, plus per-pixel grain. Port of a web .frag: main(xy) replaces gl_FragCoord.
const effect = Skia.RuntimeEffect.Make(`
uniform float2 res;
uniform float t;
float hash(float2 p) { return fract(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453); }
float field(float2 uv, float2 c, float r) { float2 d = (uv - c) * float2(1.0, res.y / res.x * 0.6); return smoothstep(r, 0.0, length(d)); }
half4 main(float2 xy) {
  float2 uv = xy / res;
  float s = t * 0.05;
  float3 night = float3(0.035, 0.06, 0.075);
  float3 teal = float3(0.07, 0.33, 0.35);
  float3 apricot = float3(0.95, 0.62, 0.40);
  float3 rose = float3(0.72, 0.36, 0.40);
  float3 col = night;
  col = mix(col, teal, field(uv, float2(0.25 + 0.15 * sin(s * 1.3), 0.30 + 0.10 * cos(s * 1.1)), 0.75));
  col = mix(col, rose, 0.8 * field(uv, float2(0.80 + 0.12 * cos(s * 0.9), 0.62 + 0.12 * sin(s * 1.6)), 0.55));
  col = mix(col, apricot, 0.9 * field(uv, float2(0.45 + 0.20 * sin(s * 0.7 + 2.0), 0.92 + 0.06 * cos(s * 1.2)), 0.5));
  col *= 1.0 - 0.35 * smoothstep(0.35, 0.0, uv.y);           // darker sky at the top for the status bar and title
  col += (hash(xy + fract(t * 0.37) * 91.0) - 0.5) * 0.045;   // grain, re-seeded every frame so it shimmers like film
  return half4(half3(col), 1.0);
}`)!;

export default function DuskField() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const clock = useClock();
  const [playing, setPlaying] = useState(false);
  const uniforms = useDerivedValue(() => ({ res: [width, height], t: reduced ? 40 : 40 + clock.value / 1000 }));

  return (
    <View style={{ flex: 1, backgroundColor: "#090f13" }}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill><Shader source={effect} uniforms={uniforms} /></Fill>
      </Canvas>
      <View style={{ flex: 1, paddingTop: insets.top + 64, paddingHorizontal: 28, paddingBottom: insets.bottom + 28 }}>
        <Text maxFontSizeMultiplier={1.35} style={s.kicker}>Tonight at 21:30</Text>
        <Text maxFontSizeMultiplier={1.15} style={s.title}>Evening{"\n"}wind-down</Text>
        <Text maxFontSizeMultiplier={1.35} style={s.sub}>12 minutes of slow breathing and a body scan. Lights low, phone face down after you press play.</Text>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 18 }}>
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setPlaying((p) => !p); }}
            style={({ pressed }) => [s.play, { transform: [{ scale: pressed ? 0.95 : 1 }] }]} accessibilityRole="button" accessibilityLabel={playing ? "Pause" : "Play"}>
            {playing
              ? <View style={{ flexDirection: "row", gap: 6 }}><View style={s.bar} /><View style={s.bar} /></View>
              : <Svg width={26} height={28} style={{ marginLeft: 5 }}><Path d="M3 2.5v23a1.5 1.5 0 0 0 2.3 1.3l19-11.5a1.5 1.5 0 0 0 0-2.6l-19-11.5A1.5 1.5 0 0 0 3 2.5z" fill="#0d1a1c" /></Svg>}
          </Pressable>
          <View>
            <Text maxFontSizeMultiplier={1.35} style={s.now}>{playing ? "Breathing in for four" : "Ready when you are"}</Text>
            <Text maxFontSizeMultiplier={1.35} style={s.len}>{playing ? "0:14 of 12:00" : "12 minutes, read by Mariana"}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const cream = "#f7ede2";
const s = StyleSheet.create({
  kicker: { color: "#f7ede2b3", fontSize: 15, fontWeight: "600", letterSpacing: 0.3 },
  title: { color: cream, fontSize: 52, lineHeight: 54, fontFamily: "ui-serif", fontWeight: "500", marginTop: 10, letterSpacing: -1 },
  sub: { color: "#f7ede2cc", fontSize: 17, lineHeight: 25, marginTop: 16, maxWidth: 320 },
  play: { width: 76, height: 76, borderRadius: 38, backgroundColor: cream, alignItems: "center", justifyContent: "center" },
  bar: { width: 6, height: 24, borderRadius: 2, backgroundColor: "#0d1a1c" },
  now: { color: cream, fontSize: 18, fontWeight: "600" },
  len: { color: "#f7ede2a6", fontSize: 14, marginTop: 2, fontVariant: ["tabular-nums"] },
});
