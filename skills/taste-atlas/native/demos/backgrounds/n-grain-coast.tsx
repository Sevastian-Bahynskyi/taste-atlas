import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useDerivedValue, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-grain-coast",
  name: "Three hours on the Baltic",
  element: "backgrounds",
  feel: "Drag the sun down to the sea. The sky mixes in OKLab, the light breaks on waves and a fixed layer of grain holds the print together.",
  when: "choose a light setting or a time of day for a wind-down",
  deps: [
    "@shopify/react-native-skia",
    "react-native-reanimated",
    "react-native-gesture-handler",
    "react-native-worklets",
    "expo-haptics",
  ],
  credit: "https://bottosson.github.io/posts/oklab/ and https://grainient.supply/",
  fullBleed: true,
};

const coast = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float time;
float hash(float2 p) {
  float3 a = fract(p.xyx * float3(.1031,.103,.0973));
  a += dot(a, a.yzx + 33.33);
  return fract((a.x + a.y) * a.z);
}
float3 rgb(float3 c) {
  float3 lms = c.x + float3(.39634,-.10556,-.08948)*c.y + float3(.21580,-.06385,-1.29149)*c.z;
  lms *= lms*lms;
  float3 v = float3(4.0767,-1.2684,-.0042)*lms.x + float3(-3.3077,2.6098,-.7034)*lms.y + float3(.231,-.3414,1.7076)*lms.z;
  return 1.055*pow(max(v,float3(.00313)),float3(1./2.4))-.055;
}
half4 main(float2 xy) {
  float2 p = xy/size;
  float t = time*.5;
  float night = smoothstep(.5,1.,t);
  float horizon = .604;
  float2 light = float2(.33+.36*t,.373+.252*t);
  float2 delta = (p-light)*size/size.x;
  float dist = length(delta);
  float3 top = mix(float3(.39,-.06,-.065), float3(.19,.035,-.084),t);
  float3 amber = mix(float3(.91,.028,.112), float3(.71,.165,.088),t);
  float3 pink = mix(float3(.81,.106,.08),float3(.56,.17,.061),night);
  float3 sky = mix(top, pink, smoothstep(.12,.59,p.y+.043*sin(3.*p.x)));
  sky = mix(sky,amber,smoothstep(.22,.58,p.y)*(1.-.7*night));
  sky.x += .095*exp(-3.8*dist);
  sky = mix(sky,float3(.997,-.01,.07),1.-smoothstep(.15,.152,dist));
  float depth = p.y-horizon;
  float line = floor(depth*size.y/1.6);
  float crest = hash(float2(line,1.));
  float chop = hash(float2(floor(p.x*19.+crest*32.),line));
  float3 water = mix(float3(.235,.012,-.049),pink, .59*exp(-depth*15.));
  water.x += .105*(chop-.38)+.06*crest;
  float reflection = abs(delta.x+(crest-.5)*(.08+.52*depth));
  water = mix(water,amber, (1.-smoothstep(.0,.148,reflection))*smoothstep(.28,.65,chop)*exp(-depth*7.));
  float3 lab = depth>0. ? water : sky;
  float cliff = .563+.06*sin(2.4*p.x)+.008*sin(19.*p.x)+.002*cos(49.*p.x);
  if(p.y>cliff && p.y<.627-.05*p.x) lab = float3(.355,.021,-.039);
  float dune = .797-.165*p.x+.016*sin(p.x*8.)+.002*sin(p.x*44.);
  if(p.y>dune) lab = mix(float3(.155,.018,-.015),float3(.27,.019,-.034),exp(-9.*(p.y-dune)));
  float2 grain = floor(xy*1.65);
  lab.x += (hash(grain) - .5*(hash(grain+1.)+hash(grain-1.))) * .055;
  float dither = (mod(grain.x+2.*grain.y,4.)-1.5)/765.;
  return half4(clamp(rgb(lab)+dither,0.,1.),1.);
}`)!;
const phases = ["Afternoon", "Dusk", "Twilight"];

export default function GrainCoast(): ReactElement {
  const size = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(1);
  const position = useSharedValue(1);
  const origin = useSharedValue(1);
  const uniforms = useDerivedValue(() => ({ size: [size.width, size.height], time: position.value }));
  const choose = (next: number): void => {
    position.value = reduced ? next : withSpring(next, { dampingRatio: 1, duration: 450 });
    if (next !== index) void Haptics.selectionAsync();
    setIndex(next);
  };
  const drag = usePanGesture({
    onBegin: () => {
      origin.value = position.value;
    },
    onUpdate: (e) => {
      if (!reduced)
        position.value = Math.max(
          0,
          Math.min(2, origin.value + e.translationX / (size.width * 0.32) + e.translationY / (size.height * 0.25)),
        );
    },
    onDeactivate: (e) => {
      const t = origin.value + e.translationX / (size.width * 0.32) + e.translationY / (size.height * 0.25);
      scheduleOnRN(choose, Math.round(Math.max(0, Math.min(2, t))));
    },
  });
  return (
    <View style={[s.page, { paddingTop: safe.top + 52, paddingBottom: safe.bottom + 18 }]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill>
          <Shader source={coast} uniforms={uniforms} />
        </Fill>
      </Canvas>
      <GestureDetector gesture={drag}>
        <View
          accessible
          accessibilityLabel="Coastal light"
          accessibilityRole="adjustable"
          style={{ flex: 1 }}
          accessibilityValue={{ text: phases[index] }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            choose(Math.min(2, Math.max(0, index + (e.nativeEvent.actionName === "increment" ? 1 : -1))))
          }
        >
          <Text maxFontSizeMultiplier={1.4} style={s.label}>
            LIGHT STUDY / 55° N
          </Text>
          <Text adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1.2} style={s.title}>
            Bornholm
          </Text>
        </View>
      </GestureDetector>
      <View style={s.options}>
        {phases.map((name, i) => (
          <Pressable
            key={name}
            onPress={() => choose(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: i === index }}
            style={({ pressed }) => [s.option, index === i && s.active, pressed && { opacity: 0.7 }]}
          >
            <Text
              maxFontSizeMultiplier={1.4}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[s.choice, index === i && { color: "#171224" }]}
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
  page: { flex: 1, backgroundColor: "#151127", paddingHorizontal: 20 },
  title: { color: "#fff6dc", fontFamily: "ui-serif", textAlign: "center", fontSize: 61, letterSpacing: -2.7 },
  label: {
    color: "#fff6dc",
    textAlign: "center",
    fontFamily: "Menlo",
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 8,
  },
  options: { flexDirection: "row", padding: 4, borderRadius: 35, backgroundColor: "#ffffff15" },
  option: {
    flex: 1,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 50,
    paddingHorizontal: 5,
  },
  active: { backgroundColor: "#fff6dc" },
  choice: { fontSize: 15, fontWeight: "600", color: "#fff6dc" },
});
