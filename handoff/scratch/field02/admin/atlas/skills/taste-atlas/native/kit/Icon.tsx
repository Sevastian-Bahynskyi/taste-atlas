// SF Symbols on iOS, Material Symbols on Android and web, behind names that say what they mean in this app.
// Add a line per icon you need; browse iOS names in the SF Symbols app and the others at fonts.google.com/icons.
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Platform } from "react-native";
import { type Colour, useInk, useTheme } from "./theme";

const icons = {
  add: { ios: "plus", android: "add", web: "add" },
  back: { ios: "chevron.left", android: "arrow_back", web: "arrow_back" },
  close: { ios: "xmark", android: "close", web: "close" },
  next: { ios: "chevron.right", android: "chevron_right", web: "chevron_right" },
  check: { ios: "checkmark", android: "check", web: "check" },
  more: { ios: "ellipsis", android: "more_horiz", web: "more_horiz" },
  settings: { ios: "slider.horizontal.3", android: "tune", web: "tune" },
  key: { ios: "key", android: "key", web: "key" },
  fuel: { ios: "fuelpump", android: "local_gas_station", web: "local_gas_station" },
  wind: { ios: "wind", android: "air", web: "air" },
  receipt: { ios: "receipt", android: "receipt_long", web: "receipt_long" },
  tools: { ios: "wrench.and.screwdriver", android: "build", web: "build" },
} satisfies Record<string, Exclude<SymbolViewProps["name"], string>>;

export type IconName = keyof typeof icons;

/** Decorative by default: the control around it carries the label. */
export function Icon({ name, size = 22, tone }: { name: IconName; size?: number; tone?: Colour }) {
  const t = useTheme();
  const ink = useInk();
  return (
    <SymbolView
      name={icons[name]} size={size} tintColor={t.colour[tone ?? ink]} weight={Platform.OS === "ios" ? "semibold" : undefined}
      accessibilityElementsHidden importantForAccessibility="no" />
  );
}
