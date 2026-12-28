// All text in the app. `as` picks a role from the theme, `tone` a colour role. Inside <Loading> it draws itself as a bar of the
// same height, so a skeleton always has the layout of the real thing.
import { Text, type TextProps, View } from "react-native";
import { useLoading } from "./Loading";
import { type Colour, textStyle, type TypeRole, useInk, useTheme } from "./theme";

type Props = TextProps & { as?: TypeRole; tone?: Colour };

export function Txt({ as = "body", tone, style, maxFontSizeMultiplier, children, ...rest }: Props) {
  const t = useTheme();
  const ink = useInk();
  const loading = useLoading();
  const max = maxFontSizeMultiplier ?? t.type[as].max;
  const text = (
    <Text
      accessibilityRole={as === "title" || as === "heading" ? "header" : undefined}
      dynamicTypeRamp={t.type[as].ramp}
      maxFontSizeMultiplier={max}
      textBreakStrategy="balanced"
      lineBreakStrategyIOS="push-out"
      {...rest}
      style={[textStyle(t, as, max), { color: loading ? "transparent" : t.colour[tone ?? ink] }, style]}
    >
      {children}
    </Text>
  );
  if (!loading) return text;
  return (
    <View style={{ alignSelf: "flex-start", flexShrink: 1 }}>
      {text}
      <View style={{ position: "absolute", left: 0, right: 0, top: "18%", bottom: "18%", borderRadius: Math.min(t.radius.control, 8), backgroundColor: t.colour.sunken }} />
    </View>
  );
}
