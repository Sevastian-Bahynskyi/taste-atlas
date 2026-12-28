// Puts the pictures on the screen. Everything that grows in the app goes through here.
import { memo } from "react";
import { Image, View } from "react-native";
import { useLoading, useTheme } from "../../../kit";
import type { Household } from "../model";
import { inks } from "./inks";
import { faces, things } from "./pictures";
import type { Produce } from "./plants";

export const useInks = () => inks(useTheme().isDark);

/** One picked thing, with its shadow. `seed` chooses which of them, so that two apples are not the same apple. */
export const Picture = memo(function Picture({ kind, size, seed = 1 }: { kind: Produce; size: number; seed?: number }) {
  const grey = useLoading();
  const own = things[kind];
  if (grey) return <View style={{ width: size, height: size }} />;
  return <Image source={own[(seed - 1) % own.length]!} style={{ width: size, height: size }} accessible={false} />;
});

/** A household's plant, on a round of oilcloth. It stands where other apps put a face. */
export function Flower({ of, size }: { of: Household; size: number }) {
  const c = useInks();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: of.flower === "dahlia" ? c.leafDark : c.leafLight }}>
      <Image source={faces[of.id]!} style={{ width: size * 0.98, height: size * 0.98 }} accessible={false} />
    </View>
  );
}
