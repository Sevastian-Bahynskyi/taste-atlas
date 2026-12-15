import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import * as Haptics from "expo-haptics";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-foil-century",
  name: "Century ride in stamped foil",
  element: "cards-galleries",
  feel: "Tilt a finisher’s print under a light. The wheel catches a moving rainbow while the stock stays black.",
  when: "a collectible earned on a rare milestone",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "https://github.com/software-mansion-labs/react-native-shine and https://strava.com",
  fullBleed: true,
};

const wheel = Skia.RuntimeEffect.Make(`
uniform float side;
uniform float2 tilt;
float line(float d,float w) { return 1.-smoothstep(w,w+.003,abs(d)); }
half4 main(float2 xy) {
  float2 p = (xy/side-.5)*2.;
  float r = length(p);
  float a = atan(p.y,p.x+.00001);
  float wave = .046*sin(a*8.)+.018*cos(a*24.);
  float rings = line(fract((r+wave)*24.)-.5,.115);
  float spokes = line(sin(a*32.+r*3.)*r,.005);
  float hub = line(r-.096,.057)+line(r-.012,.009);
  float rim = line(r-.874,.027)+line(r-.936,.006)+line(r-.961,.003);
  float ink = rim + hub + line(r-.798,.006);
  ink += spokes*smoothstep(.15,.16,r)*(1.-smoothstep(.795,.81,r));
  ink += rings*smoothstep(.215,.23,r)*(1.-smoothstep(.71,.74,r));
  ink += line(sin(a*48.),.22)*line(r-.923,.015);
  float amount = dot(p,float2(.81,.33)) + .19*sin(3.*a+tilt.x) + tilt.y*.63+tilt.x*.66;
  float3 rainbow = .52+.48*cos(6.283*(amount+float3(0.,.32,.68)));
  float3 metal = mix(float3(.71,.74,.72),rainbow,.7);
  float2 ray = p-.72*tilt;
  float flash = exp(-6.*dot(ray,ray))+.35*exp(-48.*pow(abs(ray.x+.5*ray.y),2.));
  metal += flash*float3(.88,.9,.82) + .11*cos(2.*a+tilt.x);
  float3 panel = float3(.075,.078,.073)+flash*.046*(1.-smoothstep(.75,1.,r));
  return half4(mix(panel,clamp(metal,0.,1.),min(ink,1.)),1.);
}`)!;

export default function FoilCentury(): ReactElement {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const side = Math.max(130, Math.min(374, width - 72, height - safe.top - safe.bottom - 330));
  const reduced = useReducedMotion();
  const [pose, setPose] = useState(0);
  const x = useSharedValue(-0.36);
  const y = useSharedValue(-0.54);
  const start = useSharedValue([0, 0]);
  const uniforms = useDerivedValue(() => ({ side, tilt: [x.value, y.value] }));
  const rotation = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: (reduced ? 0 : -8 * y.value) + "deg" },
      { rotateY: (reduced ? 0 : 8 * x.value) + "deg" },
    ],
  }));
  const turn = (step: number): void => {
    const next = (pose + step + 4) % 4;
    setPose(next);
    x.value = withSpring(next === 0 || next === 3 ? -0.55 : 0.55, { duration: 360, dampingRatio: 1 });
    y.value = withSpring(next < 2 ? -0.6 : 0.6, { duration: 360, dampingRatio: 1 });
    void Haptics.selectionAsync();
  };
  const drag = usePanGesture({
    onBegin: () => {
      start.value = [x.value, y.value];
    },
    onUpdate: (e) => {
      x.value = Math.max(-1, Math.min(1, start.value[0] + (e.translationX * 2) / side));
      y.value = Math.max(-1, Math.min(1, start.value[1] + (e.translationY * 2) / side));
    },
  });
  return (
    <View style={[s.page, { paddingTop: safe.top + 52, paddingBottom: safe.bottom + 12 }]}>
      <Text maxFontSizeMultiplier={1.5} style={s.label}>
        RIDE COLLECTION / 07
      </Text>
      <GestureDetector gesture={drag}>
        <Animated.View
          style={[s.print, rotation]}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="First 100 kilometre ride, 4 hours 12 minutes"
          accessibilityHint="Adjust the angle of the foil"
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) => turn(e.nativeEvent.actionName === "increment" ? 1 : -1)}
        >
          <View style={[s.line, { width: side }]}>
            <Text maxFontSizeMultiplier={1.15} style={s.serial}>
              N° 0100
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={[s.serial, { color: "#fc5200" }]}>
              14 JUN 26
            </Text>
          </View>
          <Canvas style={{ width: side, height: side }}>
            <Fill>
              <Shader source={wheel} uniforms={uniforms} />
            </Fill>
          </Canvas>
          <Text
            maxFontSizeMultiplier={1}
            adjustsFontSizeToFit
            numberOfLines={1}
            style={{ color: "#f9f8f5", fontWeight: "900", fontSize: side * 0.17, letterSpacing: -2 }}
          >
            CENTURY
          </Text>
          <View style={[s.line, { width: side }]}>
            <Text maxFontSizeMultiplier={1.15} style={s.serial}>
              100 KM
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={s.serial}>
              04:12:00
            </Text>
          </View>
        </Animated.View>
      </GestureDetector>
      <Pressable
        onPress={() => turn(1)}
        accessibilityRole="button"
        style={({ pressed }) => [s.tilt, { opacity: pressed ? 0.57 : 1 }]}
      >
        <Text maxFontSizeMultiplier={1.5} style={s.action}>
          Tilt print
        </Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f9f8f5", alignItems: "center", justifyContent: "space-around" },
  label: { fontFamily: "Menlo", color: "#21211f", fontSize: 12, letterSpacing: 1 },
  print: {
    backgroundColor: "#131413",
    alignItems: "center",
    padding: 16,
    borderCurve: "continuous",
    borderRadius: 20,
    shadowOpacity: 0.24,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 15 },
    elevation: 10,
  },
  line: { flexDirection: "row", justifyContent: "space-between", marginVertical: 6 },
  serial: { color: "#f9f8f5", fontFamily: "Menlo", fontWeight: "700", fontSize: 11 },
  tilt: { minHeight: 52, borderWidth: 1, borderRadius: 28, paddingHorizontal: 32, justifyContent: "center" },
  action: { color: "#21211f", fontSize: 17, fontWeight: "600" },
});
