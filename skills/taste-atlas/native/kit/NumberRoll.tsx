// A figure people watch change. Each digit turns to its new value; signs, separators and currency stay put.
// Digits are keyed from the right, so 980 to 1,020 adds a column in front instead of rolling every one of them.
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { type Colour, textStyle, type TypeRole, useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = { /** Already formatted, for example with Intl.NumberFormat. */ value: string; label?: string; as?: TypeRole; tone?: Colour };

export function NumberRoll({ value, label, as = "number", tone = "ink" }: Props) {
  const t = useTheme();
  // Digits sit in windows of a fixed height, so this text takes the user's size up to the role's limit and scales the window too.
  const scale = Math.min(t.textScale, t.type[as].max ?? 1.3);
  const { size, line } = t.type[as];
  const height = Math.round(line * scale);
  const style = { ...textStyle(t, as), fontSize: size * scale, lineHeight: height };
  const chars = [...value];
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={label ? `${label}, ${value}` : value} style={{ flexDirection: "row", height, overflow: "hidden" }}>
      {chars.map((ch, i) => (
        <Animated.View key={chars.length - i} layout={LinearTransition.duration(t.motion.fade)} entering={FadeIn} exiting={FadeOut}>
          {/\d/.test(ch) ? <Digit n={Number(ch)} height={height} style={style} tone={tone} /> : <Txt as={as} tone={tone} allowFontScaling={false} style={style}>{ch === " " ? "\u00a0" : ch}</Txt>}
        </Animated.View>
      ))}
    </View>
  );
}

const DIGITS = "0\n1\n2\n3\n4\n5\n6\n7\n8\n9";

function Digit({ n, height, style, tone }: { n: number; height: number; style: object; tone: Colour }) {
  const t = useTheme();
  const y = useSharedValue(-n * height);
  useEffect(() => { y.value = withSpring(-n * height, t.motion.land); }, [n, height, t.motion.land, y]);
  const reel = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <View style={{ height, overflow: "hidden" }}>
      <Animated.View style={[{ height: height * 10 }, reel]}><Txt tone={tone} allowFontScaling={false} style={[style, { textAlign: "center" }]}>{DIGITS}</Txt></Animated.View>
    </View>
  );
}
