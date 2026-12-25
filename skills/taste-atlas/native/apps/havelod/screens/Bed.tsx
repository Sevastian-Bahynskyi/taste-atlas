// One bed, close enough to pick from. Every ripe thing is a thing on the screen: press it and it is in your hand.
import { useMemo, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue, useReducedMotion, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { Button, feel, Press, Row, Screen, Section, Txt, useTheme, useToast } from "../../../kit";
import { bed as drawBed, type Crop } from "../art/plants";
import { Flower, Picture, Print, useInks } from "../art/Print";
import { rng, round } from "../art/shapes";
import { amount, crops, who } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";
import { Stepper, useSignalNote, Waves } from "./parts";

const TALL = 296;

export function Bed({ id }: { id: string }) {
  const t = useTheme();
  const nav = useNav();
  const toast = useToast();
  const note = useSignalNote();
  const { garden, me, act, undo } = useGarden();
  const [picked, setPicked] = useState<number[]>([]);
  const b = garden.beds.find((x) => x.id === id);
  if (!b?.crop) return <Screen title="Empty bed" onBack={nav.back} />;
  const crop = crops[b.crop], n = Math.min(picked.length, b.ripe);
  const toggle = (i: number) => { feel.land(); setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i])); };
  const set = (to: number) => setPicked((p) => (to < p.length ? p.slice(0, to) : [...p, ...Array.from({ length: b.ripe }, (_, i) => i).filter((i) => !p.includes(i))].slice(0, to)));

  async function pick(to: "home" | "table") {
    const e = await act({ type: "pick", bed: id, count: n, to });
    setPicked([]);
    toast({ text: `${amount(n, [crop.one, crop.many])} ${to === "home" ? "to take home" : "on the table"}`, undo: () => undo(e.id) });
  }
  async function water() {
    const e = await act({ type: "water", beds: [id] });
    toast({ text: `${crop.name} watered`, undo: () => undo(e.id) });
  }

  return (
    <Screen
      title={crop.name}
      onBack={nav.back}
      offline={note}
      hero={<View><Close crop={b.crop} dry={b.dry} ripe={b.ripe} picked={picked} onPick={toggle} /><View style={{ marginTop: -16 }}><Waves /></View></View>}
      footer={b.ripe > 0 ? (
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: t.big ? "column" : "row", alignItems: t.big ? "flex-start" : "center", justifyContent: "space-between", gap: 8 }}>
            <View style={t.big ? undefined : { flex: 1 }}><Txt as="heading">{n ? "In your hand" : "Pick some?"}</Txt><Txt as="note" tone="soft">{n ? `${b.ripe - n} left for the others` : "Press them, or count here"}</Txt></View>
            <Stepper label={`How many ${crop.many}`} value={n} max={b.ripe} onChange={set} />
          </View>
          {n > 0 && (
            <View style={{ flexDirection: t.big ? "column" : "row", gap: 8 }}>
              <Button look="quiet" label="Take home" busy="Saving" onPress={() => pick("home")} style={t.big ? undefined : { flex: 1 }} />
              <Button label="Give away" busy="Saving" onPress={() => pick("table")} style={t.big ? undefined : { flex: 1 }} />
            </View>
          )}
        </View>
      ) : undefined}
    >
      <Section note={crop.tip}>
        <Row
          leading={b.wateredBy ? <Flower of={who(b.wateredBy)} size={44} /> : undefined}
          title={b.dry ? "The soil is dry" : "Watered"}
          detail={b.wateredBy ? `${b.dry ? "Last watered by" : "By"} ${b.wateredBy === me ? "you" : who(b.wateredBy).name}, ${b.wateredAt}` : "Nobody has watered here yet"}
        />
        {!b.ripe && <Row leading={<Picture kind={b.crop} size={44} />} title={b.soon ?? "All picked for now"} detail="You will see it on the map" />}
      </Section>
      {b.dry && <View style={{ margin: t.space.gutter }}><Button look="quiet" label="I watered this bed" busy="Telling the others" done="Watered" onPress={water} /></View>}
    </Screen>
  );
}

/** The bed at arm's length: leaves behind, everything you can pick in front. */
function Close({ crop, dry, ripe, picked, onPick }: { crop: Crop; dry: boolean; ripe: number; picked: number[]; onPick: (i: number) => void }) {
  const c = useInks();
  const { width } = useWindowDimensions();
  const zoom = 2.1;
  const leaves = useMemo(() => drawBed(crop, width / zoom, TALL / zoom, 0), [crop, width]);
  const soil = useMemo(() => round(width / 2, TALL / 2, (a) => width * 0.78 + 10 * Math.cos(9 * a), 60), [width]);
  // Rows with a little disorder, so nothing hides behind anything else and every target stays 56 or more.
  const spots = useMemo(() => {
    const cols = ripe > 8 ? 5 : ripe > 4 ? 4 : 3, rows = Math.ceil(ripe / cols), roll = rng(crop.length * 7);
    return Array.from({ length: ripe }, (_, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, ripe - row * cols);
      return { x: ((i % cols) + 0.5 + (cols - inRow) / 2) * (width / cols) + (roll() - 0.5) * 14, y: 26 + (row + 0.5) * ((TALL - 66) / rows) + (roll() - 0.5) * 14 };
    });
  }, [crop, ripe, width]);
  const size = ripe > 8 ? 70 : 92;
  return (
    <View style={{ height: TALL, overflow: "hidden", backgroundColor: dry ? c.dust : c.wet }}>
      <Svg width={width} height={TALL} style={{ position: "absolute" }}><Path d={soil} fill={dry ? c.dust : c.wet} /></Svg>
      <Svg width={width} height={TALL} viewBox={`0 0 ${width / zoom} ${TALL / zoom}`} style={{ position: "absolute" }}><Print plates={leaves} c={c} /></Svg>
      {spots.map((s, i) => <Fruit key={i} kind={crop} seed={i + 1} size={size} x={s.x} y={s.y} taken={picked.includes(i)} onPress={() => onPick(i)} label={`${crops[crop].one} ${i + 1} of ${ripe}`} />)}
    </View>
  );
}

function Fruit({ kind, seed, size, x, y, taken, onPress, label }: { kind: Crop; seed: number; size: number; x: number; y: number; taken: boolean; onPress: () => void; label: string }) {
  const c = useInks();
  const reduced = useReducedMotion();
  const lift = useDerivedValue(() => (reduced ? Number(taken) : withSpring(Number(taken), { duration: 520, dampingRatio: 0.55 })));
  const gone = useDerivedValue(() => withTiming(taken ? 0 : 1, { duration: 200 }));
  // Picked things come towards you, half a turn, and leave a pale ring where they grew.
  const style = useAnimatedStyle(() => ({ opacity: 0.25 + 0.75 * gone.value, transform: [{ rotate: `${lift.value * 60}deg` }, { scale: 1 - 0.5 * lift.value }] }));
  return (
    <Press kind="card" onPress={onPress} accessibilityLabel={label} accessibilityRole="checkbox" accessibilityState={{ checked: taken }} outer={{ position: "absolute", left: x - size / 2, top: y - size / 2 }} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {taken && <Svg style={{ position: "absolute" }} width={size} height={size} viewBox="-50 -50 100 100"><Path d={round(0, 0, (a) => 36 + 2 * Math.cos(7 * a), 40)} fill={c.white} /></Svg>}
      <Animated.View style={style}><Picture kind={kind} size={size} seed={seed} /></Animated.View>
    </Press>
  );
}
