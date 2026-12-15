import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useDerivedValue, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-folio-curl",
  name: "A fold in the folio",
  element: "transitions",
  feel: "Drag the lower corner. The sheet curls around a cylinder, showing a trace of the print on its reverse and a shadow on the next page. Stop halfway to compare.",
  when: "a short zine or a pair of related prints",
  deps: [
    "@shopify/react-native-skia",
    "react-native-reanimated",
    "react-native-gesture-handler",
    "react-native-worklets",
    "expo-haptics",
  ],
  credit: "https://www.youtube.com/watch?v=xNZCQvtnhIU",
  fullBleed: true,
};

const curl = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float turn;
float3 printAt(float2 p, bool back) {
  float2 uv = p/size;
  float2 v = (p-size*.5)/size.x;
  float3 stock = float3(.986,.931,.826);
  float3 blue = float3(.013,.113,.67);
  float3 red = float3(.978,.195,.059);
  float3 col = back ? red : stock;
  float r = length(v);
  if(back) {
    float wave = length((v+.12)*float2(1.,.57))*13.;
    if(r<.46) col = mix(blue,stock,smoothstep(.43,.5,abs(fract(wave)-.5)));
    if(r<.18) col = stock;
  } else {
    float stripe = fract(16.*uv.y);
    float2 w = v+float2(.088*sin(floor(uv.y*16.)*.34),0.);
    if(length(w*float2(1.02,.68))<.362) col = mix(blue,stock,smoothstep(.93,.99,stripe));
    if(length(v-float2(.185,-.275))<.178) col = red;
    if(length(v-float2(-.155,.275))<.10) col = stock;
  }
  return col;
}
half4 main(float2 p) {
  float2 n = normalize(float2(1.,.28));
  float radius = size.x*.068;
  float fold = mix(dot(size,n)-radius*.4,-radius*1.1,turn);
  float d = dot(p,n)-fold;
  float3 color;
  if(d>radius) {
    color = printAt(p,true)*(1.-.32*exp((radius-d)/18.));
  } else {
    float angle = asin(clamp(d/radius,0.,1.));
    float arc = radius*angle;
    float2 front = p+n*(arc-max(d,0.));
    float2 reverse = p+n*(3.141593*radius-arc-min(d,0.)-d);
    if(reverse.x<=size.x && reverse.y<=size.y) {
      float paper = .98+.088*sin(angle*2.7)-.36*pow(angle/1.571,5.);
      color = mix(float3(.947,.903,.807),printAt(reverse,false),.15)*paper;
      color *= 1.-.11*exp(-abs(d)/24.);
    } else {
      float gap = max(reverse.x-size.x,reverse.y-size.y);
      color = printAt(front,false)*(1.-.22*exp(-gap/18.));
    }
  }
  float grain = fract(52.982*fract(dot(floor(p*1.6),float2(.06711,.00584))));
  return half4(clamp(color+(grain-.5)*.045,0.,1.),1.);
}`)!;
const phases = ["Plate I", "Compare", "Plate II"];

export default function FolioCurl(): ReactElement {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const w = Math.max(130, Math.min(390, width - 48, (height - safe.top - safe.bottom - 225) * 0.75));
  const h = (w * 4) / 3;
  const [pose, setPose] = useState(0);
  const position = useSharedValue(0);
  const start = useSharedValue(0);
  const reduced = useReducedMotion();
  const uniforms = useDerivedValue(() => ({ size: [w, h], turn: position.value }));
  const move = (next: number): void => {
    setPose(next);
    position.value = reduced ? next / 2 : withSpring(next / 2, { duration: 390, dampingRatio: 1 });
    if (pose !== next) void Haptics.selectionAsync();
  };
  const drag = usePanGesture({
    onBegin: () => {
      start.value = position.value;
    },
    onUpdate: (e) => {
      if (!reduced) position.value = Math.max(0, Math.min(1, start.value - e.translationX / w));
    },
    onDeactivate: (e) => {
      const d = 0.998;
      const travel = e.translationX + ((e.velocityX / 1000) * d) / (1 - d);
      scheduleOnRN(move, Math.round(2 * Math.max(0, Math.min(1, start.value - travel / w))));
    },
  });
  return (
    <View style={[s.page, { paddingTop: safe.top + 52, paddingBottom: safe.bottom + 15 }]}>
      <Text maxFontSizeMultiplier={1.5} style={s.label}>
        PAPER CUTS / VOL. 2
      </Text>
      <GestureDetector gesture={drag}>
        <View
          accessible
          accessibilityLabel="Turn the sheet"
          accessibilityRole="adjustable"
          style={s.paper}
          accessibilityValue={{ text: phases[pose] }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            move(Math.min(2, Math.max(0, pose + (e.nativeEvent.actionName === "increment" ? 1 : -1))))
          }
        >
          <Canvas style={{ width: w, height: h }}>
            <Fill>
              <Shader source={curl} uniforms={uniforms} />
            </Fill>
          </Canvas>
        </View>
      </GestureDetector>
      <View style={s.controls}>
        {phases.map((name, i) => (
          <Pressable
            key={name}
            onPress={() => move(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: i === pose }}
            style={({ pressed }) => [s.option, pressed && { opacity: 0.63 }]}
          >
            <Text
              maxFontSizeMultiplier={1.4}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[s.choice, pose === i && s.active]}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#252526", alignItems: "center", justifyContent: "space-around" },
  label: { color: "#f7eeda", fontSize: 12, fontFamily: "Menlo", letterSpacing: 1.8 },
  paper: {
    shadowOpacity: 0.45,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
    backgroundColor: "#f7eeda",
  },
  controls: { flexDirection: "row", marginHorizontal: 12, maxWidth: 430 },
  option: { flex: 1, minHeight: 52, justifyContent: "center", alignItems: "center", paddingHorizontal: 6 },
  choice: { color: "#bcbab5", fontSize: 16 },
  active: { color: "#fff8e9", fontWeight: "700", textDecorationLine: "underline" },
});
