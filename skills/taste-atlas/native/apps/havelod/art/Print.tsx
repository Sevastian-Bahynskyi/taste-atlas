// Puts plates on the screen. Everything drawn in the app goes through here.
import { memo } from "react";
import Svg, { G, Path } from "react-native-svg";
import { useLoading, useTheme } from "../../../kit";
import type { Household } from "../model";
import { inks, type Inks } from "./inks";
import { type Plate, plant, type Produce, produce } from "./plants";

export const useInks = () => inks(useTheme().isDark);

export const Print = memo(function Print({ plates, c }: { plates: Plate[]; c: Inks }) {
  return <>{plates.map((plate, i) => <Path key={i} d={plate.d} fill={c[plate.ink]} />)}</>;
});

/** One picked thing. */
export function Picture({ kind, size, seed = 1 }: { kind: Produce; size: number; seed?: number }) {
  const c = useInks();
  const grey = useLoading();
  if (grey) return <Svg width={size} height={size} />;
  return <Svg width={size} height={size} viewBox="-50 -50 100 100"><Print plates={produce(kind, 44, seed)} c={c} /></Svg>;
}

/** A household's plant, on a round of oilcloth. It stands where other apps put a face. */
export function Flower({ of, size }: { of: Household; size: number }) {
  const c = useInks();
  return (
    <Svg width={size} height={size} viewBox="-50 -50 100 100">
      <Path d="M-50 0a50 50 0 1 0 100 0a50 50 0 1 0 -100 0Z" fill={of.flower === "dahlia" ? c.leafDark : c.leafLight} />
      <G scale={0.92}><Print plates={of.flower === "dahlia" ? produce("dahlia", 46, of.seed) : plant(of.flower, of.flower === "cabbage" ? 44 : 40, of.seed)} c={c} /></G>
    </Svg>
  );
}
