// The table by the gate, seen from above. What lies here is anybody's.
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { Button, Press, Screen, Sheet, Txt, useTheme, useToast } from "../../../kit";
import { Checks } from "../art/Cloth";
import { produce } from "../art/plants";
import { Flower, Picture, Print, useInks } from "../art/Print";
import { circle, rng } from "../art/shapes";
import { amount, onTable, type Thing, who } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";
import { Stepper, useSignalNote, Waves } from "./parts";

export function Table({ thing }: { thing?: string }) {
  const t = useTheme();
  const c = useInks();
  const nav = useNav();
  const toast = useToast();
  const note = useSignalNote();
  const { width } = useWindowDimensions();
  const { garden, me, act, undo } = useGarden();
  const [open, setOpen] = useState<string | null>(thing ?? null);
  const [n, setN] = useState(1);
  const things = onTable(garden);
  const chosen = garden.table.find((x) => x.id === open);
  const left = chosen?.count ?? 0, taking = Math.min(n, left);
  const columns = t.big ? 1 : 2, tile = (Math.min(width, 640) - 24) / columns, tall = 214;
  const rows = Math.max(t.big ? 1 : 3, Math.ceil((things.length || 1) / columns));

  async function take(x: Thing) {
    const e = await act({ type: "take", thing: x.id, count: taking });
    setOpen(null);
    toast({ text: `${amount(taking, x.unit)} ${taking === 1 ? "is" : "are"} yours`, undo: () => undo(e.id) });
  }

  return (
    <Screen title="Free to take" onBack={nav.back} offline={note} hero={<Waves />} footer={<Button look={things.length ? "quiet" : "main"} label="Put something out" onPress={() => nav.go({ name: "put" })} />}>
      <View style={{ marginHorizontal: 12, marginVertical: 10, alignSelf: "center", width: tile * columns, minHeight: rows * tall, borderRadius: 10, overflow: "hidden" }}>
        <Svg width={tile * columns} height={rows * tall + 400} style={{ position: "absolute" }}><Checks width={tile * columns} height={rows * tall + 400} size={26} /></Svg>
        {things.length === 0 ? (
          <View style={{ minHeight: rows * tall, justifyContent: "flex-end", padding: 14 }}>
            {/* rings where the plates stood */}
            <Svg style={{ position: "absolute", top: 20, left: 0 }} width={tile * columns} height={220}><Path d={`${circle(100, 90, 62)}${circle(tile * columns - 92, 128, 48)}`} fill="none" stroke={c.white} strokeWidth={7} opacity={0.85} /></Svg>
            <View style={{ backgroundColor: t.colour.surface, borderRadius: 16, padding: 16, gap: 4 }}><Txt as="heading">Nothing today</Txt><Txt>Too many courgettes? Put them here before they turn into marrows.</Txt></View>
          </View>
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {things.map((x) => (
              <Press key={x.id} kind="card" onPress={() => { setN(1); setOpen(x.id); }} accessibilityLabel={`${x.name}, ${amount(x.count, x.unit)}, from ${x.from === me ? "you" : who(x.from).name}, until ${x.until}`} style={{ width: tile, minHeight: tall, alignItems: "center", paddingTop: 12, paddingBottom: 8 }}>
                <Plate thing={x} size={128} />
                <View style={{ marginTop: -14, backgroundColor: t.colour.surface, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 5, alignItems: "center", maxWidth: tile - 12 }}>
                  <Txt as="strong" style={{ textAlign: "center" }}>{x.name}</Txt>
                  <Txt as="note" tone="soft" style={{ textAlign: "center" }}>{`${amount(x.count, x.unit)}, till ${x.until === "tonight" ? "tonight" : x.until.slice(0, 3)}`}</Txt>
                </View>
              </Press>
            ))}
          </View>
        )}
      </View>
      <Sheet open={!!chosen} onClose={() => setOpen(null)} title={chosen?.name ?? ""}>
        {chosen && (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <Flower of={who(chosen.from)} size={52} />
              <View style={{ flex: 1 }}><Txt as="strong">{chosen.from === me ? "From you" : `From ${who(chosen.from).name}`}</Txt><Txt as="note" tone="soft">{`On the table until ${chosen.until}`}</Txt></View>
            </View>
            {chosen.note && <Txt>{chosen.note}</Txt>}
            {left > 0 ? (
              <>
                {left > 1 && <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Txt as="note" tone="soft" style={{ flex: 1 }}>{`${left - taking} left for the others`}</Txt><Stepper label="How many" min={1} max={left} value={taking} onChange={setN} /></View>}
                <Button label={left === 1 ? "Take it" : taking === left ? "Take them all" : `Take ${taking}`} busy="Asking the table" failed="Somebody was faster" onPress={() => take(chosen)} />
              </>
            ) : <Txt as="strong">Somebody was faster. It is all gone.</Txt>}
          </>
        )}
      </Sheet>
    </Screen>
  );
}

/** Up to seven of a thing on a white plate; the label has the real number. */
function Plate({ thing, size }: { thing: Thing; size: number }) {
  const c = useInks();
  const shown = Math.min(thing.count, 7), roll = rng(thing.name.length);
  if (shown === 1) return <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}><Svg style={{ position: "absolute" }} width={size} height={size}><Path d={circle(size / 2, size / 2, size / 2 - 2)} fill={c.white} /></Svg><Picture kind={thing.kind} size={size * 0.8} /></View>;
  const r = shown > 4 ? 19 : shown > 2 ? 22 : 25;
  return (
    <Svg width={size} height={size} viewBox="-64 -64 128 128">
      <Path d={circle(3, 5, 61)} fill={c.dark} opacity={0.18} />
      <Path d={circle(0, 0, 61)} fill={c.white} />
      <Path d={circle(0, 0, 49)} fill="none" stroke={c.pink} strokeWidth={2.5} />
      {Array.from({ length: shown }, (_, i) => {
        const centre = shown > 4 && i === shown - 1, a = (i / (shown > 4 ? shown - 1 : shown)) * 6.28 + roll();
        const far = centre ? 0 : shown > 4 ? 31 : 24;
        return <G key={i} x={Math.cos(a - roll() * 0.2) * far} y={Math.sin(a) * far}><Print plates={produce(thing.kind, r, i + 1)} c={c} /></G>;
      })}
    </Svg>
  );
}
