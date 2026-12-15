import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useDerivedValue, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-flower-focus",
  name: "A print behind frosted glass",
  element: "backgrounds",
  feel: "The caption pulls a graduated blur up through the flower. The upper petals stay sharp.",
  when: "reveal a credit or date against detailed poster art",
  deps: ["@shopify/react-native-skia", "react-native-reanimated"],
  credit: "https://www.youtube.com/watch?v=oboF_H1MApo",
  fullBleed: true,
};

const flower = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float height;
float3 printAt(float2 q) {
  float2 p = (q-size*float2(.47,.52))/size.x;
  float r = length(p);
  float a = atan(p.y,p.x+.00001)+r*.45;
  float3 stock = float3(.97,.933,.837);
  float3 pigment = float3(.99,.28,.036);
  float b = cos(15.*a+sin(4.*a)*.27);
  float shape = .50+.15*b+.06*sin(3.*a)-r;
  float stripe = smoothstep(.19,.62,cos(122.*a+.23*sin(110.*r)+10.*r));
  float3 petal = mix(pigment,float3(.72,.022,.042),clamp(.5-.41*b+.28*stripe,.0,1.));
  petal += float3(.03,.36,.065)*smoothstep(.2,.52,r)*(.41+.59*stripe);
  float3 col = mix(stock,petal,smoothstep(.0,.004,shape));
  float anther = .096+.016*sin(53.*a)+.022*cos(27.*a);
  col = mix(col,float3(1.,.73,.085),1.-smoothstep(anther,anther+.003,r));
  col = mix(col,float3(.095,.027,.063),1.-smoothstep(.064,.066,r));
  return col;
}
half4 main(float2 p) {
  float spread = smoothstep(height-.08,height+.15,p.y/size.y);
  float3 c = printAt(p);
  if(spread>.001) {
    for(int i=1;i<=16;i++) {
      float a = float(i)*2.39996;
      float radius = 4.*sqrt(float(i))*spread;
      c += printAt(p+float2(cos(a),sin(a))*radius);
    }
    c = mix(c/17.,float3(.97,.933,.837),.81*spread);
  }
  float grain = fract(52.982*fract(dot(floor(p*1.7),float2(.06711,.00584))));
  return half4(clamp(c+(grain-.5)*.045,0.,1.),1.);
}`)!;

export default function FlowerFocus(): ReactElement {
  const { width, height, fontScale } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const expanded = useSharedValue(0);
  const reduced = useReducedMotion();
  const foot = safe.bottom + 16;
  const panel = Math.min(height * 0.56, 184 * fontScale + foot);
  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    height: 0.81 - expanded.value * (panel / height + 0.02),
  }));
  const toggle = (): void => {
    expanded.value = reduced ? Number(!open) : withTiming(Number(!open), { duration: 250 });
    setOpen(!open);
  };
  return (
    <View style={[s.page, { paddingTop: safe.top + 52, paddingBottom: foot }]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill>
          <Shader source={flower} uniforms={uniforms} />
        </Fill>
      </Canvas>
      <View style={s.line}>
        <Text maxFontSizeMultiplier={1.4} style={s.serial}>
          BOTANICAL PRINTS
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={s.serial}>
          04 / 12
        </Text>
      </View>
      <View style={{ flex: 1 }} />
      {open && (
        <View style={{ marginBottom: 24 }}>
          <Text adjustsFontSizeToFit maxFontSizeMultiplier={1.2} numberOfLines={1} style={s.title}>
            Calendula
          </Text>
          <Text style={s.detail}>Ivory stock</Text>
          <Text style={s.detail}>A2 print</Text>
        </View>
      )}
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [s.toggle, { opacity: pressed ? 0.76 : 1 }]}
      >
        <Text style={s.action} maxFontSizeMultiplier={1.5}>
          {open ? "Hide details" : "Print details"}
        </Text>
        <Text style={s.action} maxFontSizeMultiplier={1.5}>
          {open ? "−" : "+"}
        </Text>
      </Pressable>
    </View>
  );
}

const ink = "#271316";
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f7eed5", paddingHorizontal: 24 },
  line: { flexDirection: "row", justifyContent: "space-between" },
  serial: { color: ink, fontFamily: "Menlo", fontWeight: "700", fontSize: 12, letterSpacing: 1.2 },
  title: { color: ink, fontFamily: "ui-serif", fontSize: 62, letterSpacing: -2, marginBottom: 8 },
  detail: { color: ink, fontSize: 18 },
  toggle: {
    backgroundColor: ink,
    paddingHorizontal: 24,
    borderRadius: 40,
    minHeight: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  action: { fontWeight: "600", fontSize: 17, color: "#f7eed5" },
});
