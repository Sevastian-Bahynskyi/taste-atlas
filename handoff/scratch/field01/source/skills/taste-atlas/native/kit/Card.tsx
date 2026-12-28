// One object someone picks up: a trip, a ticket, a recipe. Not a wrapper for text, and never a card inside a card.
// If you are about to draw three in a row, you want a Section with Rows.
import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { Press } from "./Press";
import { type Colour, Ink, mix, useInk, useTheme } from "./theme";

type Props = { children: ReactNode; fill?: Colour; onPress?: () => void; label?: string; style?: ViewStyle };

export function Card({ children, fill = "surface", onPress, label, style }: Props) {
  const t = useTheme();
  const colour = t.colour[fill];
  const face: ViewStyle = { padding: 18, borderRadius: t.radius.card, borderCurve: "continuous", overflow: "hidden", backgroundColor: colour, ...style };
  const ink = useInk();
  const inside = <Ink value={fill === "brand" ? "onBrand" : fill === "action" ? "onAction" : ink}>{children}</Ink>;
  if (!onPress) return <View style={face}>{inside}</View>;
  return <Press kind="card" onPress={onPress} accessibilityLabel={label} edge={mix(colour, "#000000", 0.22)} style={face}>{inside}</Press>;
}
