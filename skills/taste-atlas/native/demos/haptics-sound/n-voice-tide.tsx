import { Canvas, Fill, Rect, Shader, Skia } from "@shopify/react-native-skia";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-voice-tide",
  name: "Six seconds of surf",
  element: "haptics-sound",
  feel: "A ribbed shell opens on bass and trembles on the high notes. Pause to freeze the simulated field recording.",
  when: "preview a sound envelope without recording audio. Real analysis with react-native-audio-api needs a dev build.",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-worklets"],
  credit: "https://github.com/software-mansion/react-native-audio-api and https://teenage.engineering",
  fullBleed: true,
};

const shell = Skia.RuntimeEffect.Make(`
uniform float side;
uniform float time;
uniform float bass;
uniform float energy;
uniform float treble;
half4 main(float2 xy) {
  float2 p = (xy/side-.5)*2.;
  float r = length(p);
  float a = atan(p.y,p.x+.00001);
  float t = time*1.6;
  float crest = sin(3.*a+t)*(.045+.044*energy)+sin(7.*a-t)*treble*.046;
  float radius = .72+.155*bass+crest;
  float edge = r/radius;
  float2 v = p/float2(radius);
  float z = sqrt(max(0.,1.-edge*edge));
  float ridges = 28.*v.y+3.*z*sin(v.x*2.9+t)+.97*sin(5.*v.x+1.6*t)+.21*treble*sin(19.*v.x-t);
  float beam = abs(fract(ridges*.74)-.5);
  float web = smoothstep(.31,.465,beam);
  float light = clamp(.4-.41*v.y-.15*v.x+.16*sin(a*3.+t+z*2.),0.,1.);
  float3 ink = float3(.059,.055,.071);
  float3 fire = mix(float3(.79,.055,.021),float3(1.,.51,.026),light);
  float3 pearl = mix(fire,float3(1.,.97,.83),pow(light,4.));
  float3 col = mix(ink,pearl,web+.29*energy);
  col += .43*exp(-abs(edge-1.)*39.)*float3(1.,.38,.05);
  col = mix(col,ink,smoothstep(.991,1.,edge));
  return half4(clamp(col,0.,1.),1.);
}`)!;

export default function VoiceTide(): ReactElement {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const side = Math.max(100, Math.min(width - 40, height - safe.top - safe.bottom - 330));
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  const uniforms = useDerivedValue(() => {
    const time = reduced ? 0 : progress.value * 6;
    const swell = Math.sin((time * Math.PI) / 3) ** 2;
    return {
      side,
      time,
      bass: swell,
      energy: 0.17 + swell * (0.6 + 0.22 * Math.sin(time * 8)),
      treble: 0.2 + swell * (0.6 + 0.2 * Math.cos(time * 16)),
    };
  });
  const marker = useDerivedValue(() => (reduced ? 0 : progress.value) * side);
  const finish = (): void => setPlaying(false);
  const toggle = (): void => {
    if (playing) cancelAnimation(progress);
    else {
      if (progress.value >= 1) progress.value = 0;
      progress.value = withTiming(
        1,
        { duration: 6000 * (1 - progress.value), easing: Easing.linear, reduceMotion: ReduceMotion.Never },
        (done) => {
          if (done) scheduleOnRN(finish);
        },
      );
    }
    setPlaying(!playing);
  };
  return (
    <View style={[s.page, { paddingTop: safe.top + 52, paddingBottom: safe.bottom + 16 }]}>
      <Text maxFontSizeMultiplier={1.4} style={s.label}>
        FIELD NOTES / 018
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={s.title} numberOfLines={1} adjustsFontSizeToFit>
        Breakwater
      </Text>
      <Canvas style={{ width: side, height: side }}>
        <Fill>
          <Shader source={shell} uniforms={uniforms} />
        </Fill>
        <Rect x={0} y={side - 3} width={side} height={2} color="#474746" />
        <Rect x={0} y={side - 3} width={marker} height={2} color="#ff6c14" />
      </Canvas>
      <Text maxFontSizeMultiplier={1.5} style={s.caption}>
        Simulated levels / 00:06
      </Text>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        style={({ pressed }) => [s.toggle, { opacity: pressed ? 0.67 : 1 }]}
      >
        <Text maxFontSizeMultiplier={1.5} style={s.action}>
          {playing ? "Pause" : "Play levels"}
        </Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#0f0e12", alignItems: "center", justifyContent: "space-around" },
  label: { fontFamily: "Menlo", color: "#b2b2b2", fontSize: 12, letterSpacing: 1.4 },
  title: { fontWeight: "700", color: "#f6f8f7", fontSize: 47, letterSpacing: -1.6, paddingHorizontal: 18 },
  caption: { color: "#e5e5e5", fontSize: 14, fontFamily: "Menlo", fontVariant: ["tabular-nums"] },
  toggle: {
    backgroundColor: "#ff6c14",
    borderRadius: 40,
    minHeight: 56,
    paddingHorizontal: 37,
    justifyContent: "center",
  },
  action: { fontWeight: "700", fontSize: 17, color: "#0f0e12" },
});
