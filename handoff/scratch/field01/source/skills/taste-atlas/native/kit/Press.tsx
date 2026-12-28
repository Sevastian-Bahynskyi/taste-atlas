// Press feedback, by what is being pressed. Buttons shrink or, in a theme with an edge, sink like a key. Rows light up and keep
// their text still. Cards give a little. Icons dim. It starts on touch down, not on release.
import type { ReactNode } from "react";
import { Pressable, type StyleProp, StyleSheet, View, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useTheme } from "./theme";

type Props = Omit<ViewProps, "style" | "hitSlop"> & {
  kind?: "button" | "row" | "card" | "icon";
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  /** Colour of the solid lower edge, in themes that have one. */
  edge?: string;
  /** The face: background, padding, corners. */
  style?: StyleProp<ViewStyle>;
  /** The outside: flex, margins, alignSelf. */
  outer?: StyleProp<ViewStyle>;
  hitSlop?: ViewProps["hitSlop"];
  children: ReactNode;
};

export function Press({ kind = "button", edge, style, outer, disabled, children, ...rest }: Props) {
  const t = useTheme();
  const down = useSharedValue(0);
  const to = (v: number) => () => { down.value = withSpring(v, t.motion.press); };
  const depth = edge ? t.shape.edge : 0;
  const { scale, dim } = t.press;

  const face = useAnimatedStyle(() => {
    const d = down.value;
    if (kind === "row") return {};
    if (kind === "icon") return { opacity: 1 - 0.5 * d };
    if (depth) return { transform: [{ translateY: depth * d }] };
    const give = kind === "card" ? 0.985 : scale;
    return { opacity: 1 - (1 - dim) * d, transform: [{ scale: 1 - (1 - give) * d }] };
  });
  const light = useAnimatedStyle(() => ({ opacity: down.value }));
  const corners = StyleSheet.flatten(style)?.borderRadius ?? 0;

  return (
    <Pressable accessibilityRole="button" {...rest} disabled={disabled} onPressIn={to(1)} onPressOut={to(0)} style={[{ paddingBottom: depth, opacity: disabled ? 0.42 : 1 }, outer]}>
      {depth > 0 && <View style={[StyleSheet.absoluteFill, { top: depth, borderRadius: corners, borderCurve: "continuous", backgroundColor: edge }]} />}
      <Animated.View style={[{ borderCurve: "continuous" }, style, face]}>
        {kind === "row" && <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: corners, backgroundColor: t.colour.sunken }, light]} />}
        {children}
      </Animated.View>
    </Pressable>
  );
}
