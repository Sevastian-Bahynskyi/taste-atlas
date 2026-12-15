import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import {
  useAnimatedReaction,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-tidal-glass",
  name: "Tide glass",
  element: "forms-inputs",
  feel: "Slide a lens across an engraved sea. Its edge bends and splits the lines, then flows into the high tide marker.",
  when: "one movable control over a custom drawing, including on Android",
  deps: [
    "@shopify/react-native-skia",
    "react-native-reanimated",
    "react-native-gesture-handler",
    "react-native-worklets",
    "expo-haptics",
  ],
  credit: "https://www.youtube.com/watch?v=qYFMOMVZoPY and https://developer.apple.com/videos/play/wwdc2025/219/",
  fullBleed: true,
};

const tide = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float hour;
uniform float raised;
float surface(float2 p, float2 lens) {
  float mark = length(p-float2(size.x*.5,size.y*.63))-13.;
  float disk = length(p-lens)-37.-raised*6.;
  float k = max(0.,1.-abs(mark-disk)/32.);
  return min(mark,disk)-8.*k*k;
}
float3 sea(float2 p) {
  float2 uv = p/size;
  float level = cos((hour-3.)*.52)*.063;
  float swell = uv.y + level + .048*sin(uv.x*6.+uv.y*7.+hour*.38)+.016*sin(uv.x*13.-uv.y*12.);
  float3 water = mix(float3(.028,.16,.29),float3(.025,.55,.72),smoothstep(.0,.54,swell));
  water = mix(water,float3(.015,.09,.19),smoothstep(.47,1.,swell));
  float gradient = swell*size.y/8.;
  float line = 1.-smoothstep(.045,.15,abs(fract(gradient)-.5));
  float crest = smoothstep(.20,.42,swell)*(1.-smoothstep(.68,.95,swell));
  water += line*crest*float3(.43,.39,.2);
  float u = p.x-size.x*.5;
  float v = p.y-size.y*.63;
  float tick = abs(fract(6.*u/(size.x-112.)+.5)-.5);
  if(abs(u)<size.x*.5-54. && abs(v)<8. && tick<.026) water = float3(.97);
  return water;
}
half4 main(float2 p) {
  float2 lens = float2(56.+(size.x-112.)*hour/6.,size.y*.63);
  float d = surface(p,lens);
  float3 color = sea(p);
  if(d<0.) {
    float2 n = float2(surface(p+float2(1.,0.),lens),surface(p+float2(0.,1.),lens))-d;
    float rim = exp(d*.106);
    float2 q = p-n*(rim*17.+3.);
    color = float3(sea(q-n*rim*2.7).r,sea(q).g,sea(q+n*rim*2.7).b);
    color = mix(color,float3(.76,.92,1.),.19+.23*rim);
    float glint = pow(abs(dot(n,float2(-.56,-.83))),6.);
    color += (glint*.76+.22)*(exp(d*.53)+.6*rim);
    float2 grip = abs(p-lens);
    color = mix(color,float3(1.),(1.-smoothstep(1.4,2.,grip.x))*(1.-smoothstep(14.,16.,grip.y)));
  } else {
    color *= 1.-.40*exp(-d*.135);
  }
  return half4(clamp(color,0.,1.),1.);
}`)!;
const levels = ["1.4", "1.9", "2.3", "2.5", "2.3", "1.9", "1.4"];

export default function TidalGlass(): ReactElement {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [hour, setHour] = useState(1);
  const position = useSharedValue(1);
  const raised = useSharedValue(0);
  const uniforms = useDerivedValue(() => ({ size: [width, height], hour: position.value, raised: raised.value }));
  const change = (i: number): void => {
    setHour(i);
    void Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => Math.round(position.value),
    (next, prev) => {
      if (prev !== null && next !== prev) scheduleOnRN(change, next);
    },
  );
  const drag = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      if (!reduced) raised.value = withSpring(1, { duration: 300, dampingRatio: 1 });
    },
    onUpdate: (e) => {
      position.value = Math.max(0, Math.min(6, ((e.x - 56) * 6) / (width - 112)));
    },
    onFinalize: (e) => {
      const i = Math.max(0, Math.min(6, Math.round(((e.x - 56) * 6) / (width - 112))));
      position.value = withSpring(i, { duration: 330, dampingRatio: 1 });
      raised.value = withSpring(0, { duration: 360, dampingRatio: 1 });
    },
  });
  return (
    <View style={s.page}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill>
          <Shader source={tide} uniforms={uniforms} />
        </Fill>
      </Canvas>
      <View style={{ paddingTop: safe.top + 52, paddingHorizontal: 30 }}>
        <Text maxFontSizeMultiplier={1.35} style={s.station}>
          WHITBY / NORTH SEA
        </Text>
        <Text maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit style={s.level}>
          {levels[hour]} m
        </Text>
        <Text maxFontSizeMultiplier={1.5} style={s.time}>
          {hour + 10}:00 {hour === 3 ? "High tide" : hour < 3 ? "Rising" : "Falling"}
        </Text>
      </View>
      <GestureDetector gesture={drag}>
        <View
          style={[s.track, { top: height * 0.63 - 70 }]}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Tide by hour"
          accessibilityValue={{
            min: 10,
            max: 16,
            now: hour + 10,
            text: hour + 10 + " o’clock, " + levels[hour] + " metres",
          }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) => {
            position.value = Math.min(6, Math.max(0, hour + (e.nativeEvent.actionName === "increment" ? 1 : -1)));
          }}
        />
      </GestureDetector>
      <View style={[s.foot, { bottom: safe.bottom + 27 }]}>
        <Text maxFontSizeMultiplier={1.5} style={s.station}>
          10:00
        </Text>
        <Text maxFontSizeMultiplier={1.5} style={s.station}>
          DRAG LENS
        </Text>
        <Text maxFontSizeMultiplier={1.5} style={s.station}>
          16:00
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#072840" },
  station: { fontFamily: "Menlo", color: "white", fontSize: 12, letterSpacing: 1.1 },
  level: { fontWeight: "300", letterSpacing: -6, fontSize: 101, color: "white", fontVariant: ["tabular-nums"] },
  time: { color: "white", fontSize: 22, fontWeight: "600", fontVariant: ["tabular-nums"] },
  track: { position: "absolute", left: 0, right: 0, height: 140 },
  foot: { flexDirection: "row", justifyContent: "space-between", position: "absolute", left: 29, right: 29 },
});
