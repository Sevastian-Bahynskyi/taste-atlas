import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Easing, useDerivedValue, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-dust-print",
  name: "Dust off a test print",
  element: "transitions",
  feel: "An unwanted print breaks up from one edge. The ink lifts in specks of different weights for 700 ms. Undo settles the same grains back into place.",
  when: "a recoverable delete with enough space around the object to see it leave",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-worklets", "expo-haptics"],
  credit: "https://wcandillon.github.io/react-native-skia/docs/shaders/overview/",
  fullBleed: true,
};

const dust = Skia.RuntimeEffect.Make(`
uniform float side;
uniform float time;
float hash(float2 p) {
  float3 n = fract(p.xyx*float3(.091,.081,.073));
  n += dot(n,n.zxy+34.89);
  return fract((n.x+n.y)*n.z);
}
float3 plate(float2 p) {
  float3 ink = float3(.073,.073,.065);
  float3 orange = float3(.99,.23,.041);
  float r = length(p);
  float z = sqrt(max(0.,1.-r*r));
  float a = atan(p.y,p.x+.00001);
  float l = dot(float3(p,z),float3(-.66,-.59,.46));
  float distortion = .08*sin(4.*a+2.*z)*r+.18*z;
  float dots = abs(fract(27.*(p.y+.26*p.x+distortion))-.5);
  float line = smoothstep(.44-.48*l,.49-.48*l,dots);
  float3 recorded = mix(ink,orange,smoothstep(.04,.66,l)*.57+line*.43);
  recorded += .12*pow(1.-z,2.)*float3(1.,.51,.02);
  float2 ring = float2(.94*p.x-.34*p.y,(.34*p.x+.94*p.y)*4.);
  float orbit = abs(length(ring)-1.38);
  if((r>1. || ring.y>0.) && orbit<.094) recorded = mix(orange,ink,smoothstep(.43,.48,abs(fract(orbit*57.)-.5)));
  else if(r>1.) recorded = ink;
  return recorded+(hash(floor(p*215.))-.5)*.069;
}
half4 main(float2 p) {
  float2 uv = p/side-float2(.12,.275);
  float3 paper = float3(.946,.925,.885);
  float3 color = paper;
  for(int i=0;i<8;i++) {
    float layer = float(i);
    float2 wind = float2(.115+.044*layer,-.54+.062*layer);
    float t = clamp((time-.54*(1.-uv.x/.76))/(.46+.54*wind.x/.76),0.,1.);
    float2 origin = uv-wind*t;
    float2 grid = origin*side*.5;
    float2 cell = floor(grid);
    float n = hash(cell);
    float phase = clamp((time-.54*(1.-origin.x/.76)-n*.054)/.406,0.,1.);
    if(origin.x<0. || origin.y<0. || origin.x>.76 || origin.y>.88) continue;
    if(floor(n*8.)!=layer) continue;
    if(phase>.0 && max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5))>.5*(1.-phase)) continue;
    float3 pigment = plate((origin-float2(.38,.44))/.268);
    color = mix(pigment,paper,smoothstep(.32,1.,phase));
  }
  return half4(clamp(color,0.,1.),1.);
}`)!;

export default function DustPrint(): ReactElement {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const side = Math.max(175, Math.min(width, (height - safe.top - safe.bottom - 220) / 1.18));
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  const uniforms = useDerivedValue(() => ({ side, time: progress.value }));
  const settle = (deleted: boolean): void => {
    setRemoved(deleted);
    setBusy(false);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };
  const change = (): void => {
    const next = !removed;
    setBusy(true);
    if (reduced) {
      progress.value = Number(next);
      settle(next);
      return;
    }
    progress.value = withTiming(Number(next), { duration: 700, easing: Easing.linear }, (done) => {
      if (done) scheduleOnRN(settle, next);
    });
  };
  return (
    <View style={[s.page, { paddingTop: safe.top + 52, paddingBottom: safe.bottom + 16 }]}>
      <Text maxFontSizeMultiplier={1.5} style={s.label}>
        TEST PRINT / 03
      </Text>
      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <Canvas style={{ width: side, height: side * 1.18 }}>
          <Fill>
            <Shader source={dust} uniforms={uniforms} />
          </Fill>
        </Canvas>
        {removed && !busy && <Text style={s.empty}>Removed</Text>}
      </View>
      <Text maxFontSizeMultiplier={1.25} style={s.title}>
        Orbit study
      </Text>
      <Pressable
        onPress={change}
        disabled={busy}
        accessibilityRole="button"
        style={({ pressed }) => [s.toggle, { opacity: pressed || busy ? 0.66 : 1 }]}
      >
        <Text style={s.action} maxFontSizeMultiplier={1.5}>
          {removed ? "Undo" : "Delete print"}
        </Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f1ece2", alignItems: "center", justifyContent: "space-around" },
  label: { color: "#24221c", fontSize: 13, fontFamily: "Menlo", letterSpacing: 1.4 },
  empty: { position: "absolute", textAlign: "center", color: "#665f56", fontSize: 19 },
  title: { color: "#24221c", fontSize: 40, fontWeight: "600", letterSpacing: -1.7 },
  toggle: {
    borderWidth: 1,
    borderRadius: 36,
    borderColor: "#24221c",
    minHeight: 55,
    paddingHorizontal: 32,
    justifyContent: "center",
  },
  action: { color: "#24221c", fontWeight: "600", fontSize: 17 },
});
