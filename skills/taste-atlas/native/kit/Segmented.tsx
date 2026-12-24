// Two to five views of the same thing. If you do not need the theme's shape, @expo/ui's segmented picker is the system's own;
// for one you can drag with a thumb see demos/toggles-segmented/n-drag-segments.
import { useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue, withSpring } from "react-native-reanimated";
import { feel } from "./haptics";
import { Press } from "./Press";
import { useTheme } from "./theme";
import { Txt } from "./Txt";

type Props<T extends string> = { label: string; options: readonly T[]; value: T; onChange: (v: T) => void };

export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const index = options.indexOf(value);
  const pad = t.shape.list === "tiles" ? 5 : 0;
  const slot = (width - pad * 2) / options.length;
  const column = t.big && options.length > 2; // three long words do not fit side by side at the largest sizes
  const x = useDerivedValue(() => withSpring(index * slot, t.motion.move));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const radius = Math.max(0, t.radius.control - pad);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: column ? "column" : "row", padding: pad, borderRadius: t.radius.control, borderCurve: "continuous", backgroundColor: t.colour.sunken }}
    >
      {width > 0 && !column && (
        <Animated.View style={[{ position: "absolute", left: pad, top: pad, bottom: pad, width: slot, borderRadius: radius, borderCurve: "continuous", backgroundColor: t.colour.ink }, thumb]} />
      )}
      {options.map((o, i) => (
        <Press
          key={o}
          kind="icon"
          accessibilityRole="radio"
          accessibilityState={{ checked: i === index }}
          onPress={() => { if (i !== index) { feel.step(); onChange(o); } }}
          outer={column ? undefined : { flex: 1 }}
          style={{ minHeight: 44, paddingHorizontal: 6, alignItems: "center", justifyContent: "center", borderRadius: radius, backgroundColor: column && i === index ? t.colour.ink : undefined }}
        >
          <Txt as="strong" tone={i === index ? "page" : "ink"} maxFontSizeMultiplier={1.6} numberOfLines={1}>{o}</Txt>
        </Press>
      ))}
    </View>
  );
}
