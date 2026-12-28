// The few things several screens share.
import { useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { feel, Icon, Press, Sheet, Txt, useTheme, useToast } from "../../../kit";
import { Edge } from "../art/Cloth";
import type { Crop } from "../art/plants";
import { Picture, useInks } from "../art/Print";
import { crops } from "../model";
import { useGarden } from "../store";

/** What to say about the connection, or nothing. */
export function useSignalNote() {
  const { signal, waiting } = useGarden();
  const kept = waiting === 1 ? "1 thing waits on this phone and goes" : `${waiting} things wait on this phone and go`;
  if (signal === "none") return waiting ? `No signal. ${kept} out later.` : "No signal. This is the garden as of 19:12.";
  if (signal === "failing" && waiting) return `Couldn’t send. ${kept} out later.`;
  return undefined;
}

/** The waves between the green field and what follows. Goes last in a Screen's `hero`. */
export function Waves() {
  const t = useTheme();
  return <Edge colour={t.colour.page} />;
}

/** − 3 +, with buttons you can hit in gloves. */
export function Stepper({ value, max, min = 0, label, onChange }: { value: number; max: number; min?: number; label: string; onChange: (n: number) => void }) {
  const t = useTheme();
  const step = (by: number) => () => { const n = Math.max(min, Math.min(max, value + by)); if (n !== value) { feel.step(); onChange(n); } };
  const key = (sign: "minus" | "plus", by: number, off: boolean) => (
    <Press onPress={step(by)} disabled={off} accessibilityLabel={by > 0 ? "One more" : "One less"} style={{ width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", backgroundColor: t.colour.sunken }}>
      {sign === "plus" ? <Icon name="add" size={28} /> : <View style={{ width: 18, height: 3.5, backgroundColor: t.colour.ink }} />}
    </Press>
  );
  return (
    <View accessible={false} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      {key("minus", -1, value <= min)}
      <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ now: value, min, max }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)()} style={{ minWidth: 58, alignItems: "center" }}>
        <Txt as="number">{value}</Txt>
      </View>
      {key("plus", 1, value >= max)}
    </View>
  );
}

/** Pictures to choose from, three in a row. */
export function Choices<T extends string>({ options, value, onChoose }: { options: { id: T; name: string; crop: Parameters<typeof Picture>[0]["kind"] }[]; value?: T; onChoose: (id: T) => void }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const columns = t.big ? 2 : 3;
  const size = (Math.min(width, 520) - t.space.gutter * 2 - 8 * (columns - 1)) / columns;
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Press key={o.id} onPress={() => { feel.step(); onChoose(o.id); }} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={o.name} style={{ width: size, minHeight: 104, paddingVertical: 10, borderRadius: 18, alignItems: "center", justifyContent: "center", gap: 4, backgroundColor: on ? t.colour.brand : t.colour.surface }}>
            <Picture kind={o.crop} size={58} />
            <Txt as="note" tone={on ? "onBrand" : "ink"} style={{ textAlign: "center" }}>{o.name}</Txt>
          </Press>
        );
      })}
    </View>
  );
}

export function Plant({ bed, onClose }: { bed: string | null; onClose: () => void }) {
  const { act, undo } = useGarden();
  const toast = useToast();
  return (
    <Sheet open={!!bed} onClose={onClose} title="What grows here?">
      <Choices options={(Object.keys(crops) as Crop[]).map((id) => ({ id, name: crops[id].name, crop: id }))} onChoose={(crop) => {
        if (!bed) return;
        onClose();
        void act({ type: "plant", bed, crop }).then((e) => toast({ text: `${crops[crop].name} planted`, undo: () => undo(e.id) }), () => {});
      }} />
    </Sheet>
  );
}

/** The gate at Svaleager, shut. */
export function Fence() {
  const c = useInks();
  const pales = Array.from({ length: 9 }, (_, i) => { const x = i * 34 + 6, h = 18 + Math.abs(4 - i) * 5; return `M${x} 128V${h + 12}l11 -12l11 12V128Z`; }).join("");
  return (
    <Svg width="100%" height={150} viewBox="0 0 318 140">
      <Path d="M0 118q30 -16 60 0t60 0t60 0t60 0t78 0v22H0Z" fill={c.leaf} />
      <Path d="M0 58h318v12H0ZM0 98h318v12H0Z" fill={c.sun} />
      <Path d={pales} fill={c.white} stroke={c.dark} strokeWidth={0} />
      <Path d="M146 74h26v22h-26ZM151 74v-8a8 8 0 0 1 16 0v8h-4v-8a4 4 0 0 0 -8 0v8Z" fill={c.red} />
      <Path d="M0 124q20 -14 40 0t40 0t40 0t40 0t40 0t40 0t40 0t38 0v16H0Z" fill={c.leafDark} />
    </Svg>
  );
}
