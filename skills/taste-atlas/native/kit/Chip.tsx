// A small choice: a filter, a day, a tag you can take off. Several chips wrap; they never scroll away at the largest text size.
import type { ReactNode } from "react";
import { View } from "react-native";
import { feel } from "./haptics";
import { Press } from "./Press";
import { mix, useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = { label: string; selected?: boolean; onPress: () => void; disabled?: boolean; /** One of a set, or on its own? */ single?: boolean };

export function Chip({ label, selected = false, onPress, disabled, single }: Props) {
  const t = useTheme();
  const fill = selected ? t.colour.brand : t.colour.surface;
  return (
    <Press
      accessibilityRole={single ? "radio" : "checkbox"}
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={() => { feel.step(); onPress(); }}
      edge={selected ? mix(fill, "#000000", 0.3) : t.colour.line}
      style={{ minHeight: 40, paddingHorizontal: 14, paddingVertical: 8, justifyContent: "center", borderRadius: t.radius.chip, borderWidth: t.shape.edge ? 0 : 1, borderColor: selected ? t.colour.brand : t.colour.line, backgroundColor: fill }}
    >
      <Txt as="note" tone={selected ? "onBrand" : "ink"} style={{ fontWeight: "700", textDecorationLine: disabled ? "line-through" : "none" }}>{label}</Txt>
    </Press>
  );
}

export function Chips({ label, children }: { label: string; children: ReactNode }) {
  return <View accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{children}</View>;
}
