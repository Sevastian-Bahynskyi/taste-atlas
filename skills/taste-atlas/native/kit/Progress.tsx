// How much of something there is: fuel, a goal, an upload. Give it words; the bar alone says nothing to a screen reader.
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = { label: string; /** 0 to 1 */ value: number; text: string; /** Under this share the bar and words turn to the warning colour. */ low?: number };

export function Progress({ label, value, text, low = 0 }: Props) {
  const t = useTheme();
  const share = Math.min(1, Math.max(0, value));
  const x = useSharedValue(share);
  useEffect(() => { x.value = withSpring(share, t.motion.land); }, [share, t.motion.land, x]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(0, Math.min(1, x.value)) * 100}%` }));
  const short = share < low;
  const radius = t.radius.control ? t.shape.bar / 2 : 0;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100), text }} style={{ gap: 8 }}>
      <View style={{ flexDirection: t.big ? "column" : "row", justifyContent: "space-between", gap: t.big ? 0 : 12 }}>
        <Txt as="strong">{label}</Txt>
        <Txt as="strong" tone={short ? "badText" : "ink"} style={{ fontVariant: ["tabular-nums"] }}>{text}</Txt>
      </View>
      <View style={{ height: t.shape.bar, borderRadius: radius, overflow: "hidden", backgroundColor: t.colour.sunken }}>
        <Animated.View style={[{ height: "100%", borderRadius: radius, backgroundColor: short ? t.colour.bad : t.colour.brand }, fill]} />
      </View>
    </View>
  );
}
