// The garden from above, and the app's home. At rest it is a map with doors: beds, the shed where the turns hang, the table
// by the gate. With `pouring` on, a finger anywhere picks up the can and every patch of soil its rose passes gets wet.
// All positions are in map units (390 wide) and multiplied by `k`, so touches need no conversion between scaled layers.
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, type SharedValue, useAnimatedProps, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import Svg, { G, Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { feel, Press, Txt, useLoading, useTheme } from "../../../kit";
import { amount, type Bed, crops, type Garden, onTable } from "../model";
import { MAP, SHED, TABLE } from "../seed";
import { thirsty } from "./inks";
import { Can } from "./Can";
import { Checks } from "./Cloth";
import { bed as drawBed, produce } from "./plants";
import { Print, useInks } from "./Print";
import { circle, rng, round } from "./shapes";
import { lean, type Patch, patches, rain, REACH } from "./water";

const Stroke = Animated.createAnimatedComponent(Path);

type Props = {
  garden: Garden;
  k: number;
  pouring?: boolean;
  /** Counts up once each time the whole garden has been watered: the rainbow. */
  rainbow?: number;
  onBed?: (id: string) => void;
  onTurns?: () => void;
  onTable?: () => void;
  /** Beds that are wet right through, reported while pouring. */
  onSoaked?: (bed: string) => void;
};

export function GardenMap({ garden, k, pouring = false, rainbow = 0, onBed, onTurns, onTable, onSoaked }: Props) {
  const { beds } = garden;
  const reduced = useReducedMotion();
  const loading = useLoading();
  const planted = beds.map((b) => b.crop).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the patches only depend on what is planted where
  const soil = useMemo(() => patches(beds), [planted]);
  const wet = useSharedValue<number[]>(soil.map((s) => (beds.find((b) => b.id === s.bed)?.dry ? 0 : 1)));

  // The garden is right and the drawing follows: a bed watered on another phone gets wet here too, and undo dries it.
  const state = beds.map((b) => `${b.id}${b.dry}`).join() + pouring;
  useEffect(() => {
    if (pouring) return; // the can decides now
    wet.value = soil.map((s) => (beds.find((b) => b.id === s.bed)?.dry ? 0 : 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `state` is what matters about the beds
  }, [state, soil]);

  const x = useSharedValue(300), y = useSharedValue(MAP.height - 30), held = useSharedValue(0), out = useSharedValue(0), time = useSharedValue(0);
  useEffect(() => {
    if (pouring) { x.value = 306; y.value = MAP.height - 36; }
    out.value = reduced ? Number(pouring) : withSpring(Number(pouring), { duration: 520, dampingRatio: 0.62 });
  }, [pouring, reduced, out, x, y]);

  const clock = useFrameCallback((f) => { time.value += (f.timeSincePreviousFrame ?? 16) / 1000; }, false);
  const flow = (on: boolean) => clock.setActive(on && !reduced);
  const reported = useRef(new Set<string>());
  const [through, setThrough] = useState<string[]>([]); // soaked in this round, before it is saved
  useEffect(() => { reported.current.clear(); setThrough([]); }, [pouring]);
  const soaked = (id: string) => {
    if (reported.current.has(id)) return;
    reported.current.add(id);
    setThrough([...reported.current]);
    feel.hold();
    onSoaked?.(id);
  };

  /** Wets what lies under the rose. When four fifths of a bed is wet the rest follows by itself: nobody hunts for corners. */
  const pour = (px: number, py: number) => {
    "worklet";
    const a = lean(px, MAP.width), rx = px + Math.sin(a) * (REACH + 22), ry = py - Math.cos(a) * (REACH + 22);
    let next: number[] | null = null;
    for (let i = 0; i < soil.length; i++) {
      const s = soil[i]!;
      if (wet.value[i] || Math.hypot(s.x - rx, s.y - ry) > 38) continue;
      next ??= [...wet.value];
      next[i] = 1;
      const mine = soil.map((q, j) => (q.bed === s.bed ? j : -1)).filter((j) => j >= 0);
      if (mine.filter((j) => next![j]).length >= mine.length * 0.7) { for (const j of mine) next[j] = 1; scheduleOnRN(soaked, s.bed); }
      else scheduleOnRN(feel.step);
    }
    if (next) wet.value = next;
  };
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => {
      held.value = withSpring(1, { duration: 260, dampingRatio: 0.8 });
      x.value = withTiming(e.x / k, { duration: 90 }); y.value = withTiming(e.y / k, { duration: 90 });
      scheduleOnRN(flow, true);
      pour(e.x / k, e.y / k);
    },
    onUpdate: (e) => { x.value = e.x / k; y.value = e.y / k; pour(x.value, y.value); },
    onFinalize: () => { held.value = withSpring(0, { duration: 420, dampingRatio: 0.7 }); scheduleOnRN(flow, false); },
  });
  /** For a keyboard or a screen reader: one press waters the bed. */
  const pourBed = (id: string) => { wet.value = wet.value.map((v, i) => (soil[i]!.bed === id ? 1 : v)); soaked(id); };

  return (
    <View style={{ width: MAP.width * k, height: MAP.height * k }}>
      <Ground k={k} />
      <Shed k={k} onPress={pouring ? undefined : onTurns} />
      {beds.map((b) => (
        <BedView key={b.id} bed={b} soaked={through.includes(b.id)} k={k} soil={soil} wet={wet} pouring={pouring} onPress={() => (pouring && b.crop ? pourBed(b.id) : onBed?.(b.id))} />
      ))}
      <TableView garden={garden} k={k} onPress={pouring ? undefined : onTable} />
      {pouring && (
        <GestureDetector gesture={pan}>
          <View style={[StyleSheet.absoluteFill, { touchAction: "none", cursor: "grab" } as object]} />
        </GestureDetector>
      )}
      {!loading && <Hand k={k} x={x} y={y} held={held} out={out} time={time} />}
      {rainbow > 0 && <Rainbow key={rainbow} k={k} />}
    </View>
  );
}

/** The can and what falls out of it. */
function Hand({ k, x, y, held, out, time }: { k: number } & Record<"x" | "y" | "held" | "out" | "time", SharedValue<number>>) {
  const c = useInks();
  // Takes numbers, not shared values: Reanimated only watches the values a style reads itself, not those inside a helper.
  const place = (px: number, py: number, scale: number) => {
    "worklet";
    return [{ translateX: (px - 60) * k }, { translateY: (py - 115) * k }, { scale: k * scale }, { rotate: `${lean(px, MAP.width)}rad` }];
  };
  // The drawing turns around the body of the can, not the middle of its box.
  const origin = { position: "absolute", width: 120, height: 170, transformOrigin: "60px 115px", pointerEvents: "none" } as const;
  const can = useAnimatedStyle(() => ({ opacity: out.value > 0.02 ? 1 : 0, transform: place(x.value, y.value, out.value * (1 + held.value * 0.12)) }));
  const shadow = useAnimatedStyle(() => ({ opacity: out.value > 0.02 ? 1 : 0, transform: place(x.value + 5 + held.value * 12, y.value + 6 + held.value * 18, out.value) }));
  const water = useAnimatedProps(() => {
    if (held.value < 0.3 || time.value === 0) return { d: "M0 0" };
    const a = lean(x.value, MAP.width);
    return { d: rain(x.value + Math.sin(a) * REACH, y.value - Math.cos(a) * REACH, a, time.value) };
  });
  return (
    <>
      <Animated.View style={[origin, shadow]}><Can shadow /></Animated.View>
      <Svg style={[StyleSheet.absoluteFill, { pointerEvents: "none", overflow: "visible" }]} width={MAP.width * k} height={MAP.height * k} viewBox={`0 0 ${MAP.width} ${MAP.height}`}><Stroke fill={c.blue} animatedProps={water} /></Svg>
      <Animated.View style={[origin, can]}><Can /></Animated.View>
    </>
  );
}

function Ground({ k }: { k: number }) {
  const c = useInks();
  const roll = rng(9);
  // Mown in lanes, up and down, like anyone does who has a mower and an hour.
  const lanes = Array.from({ length: 6 }, (_, i) => `M${i * 72 - 14} -400h36v1600h-36Z`).join("");
  const stones = Array.from({ length: 6 }, (_, i) => round(256 + i * 24 + (roll() - 0.5) * 4, 484 + Math.sin(i) * 7 + i * 5, (a) => 9.5 + 1.4 * Math.cos(3 * a + i), 14)).join("");
  return (
    <Svg style={{ position: "absolute", overflow: "visible" }} width={MAP.width * k} height={MAP.height * k} viewBox={`0 0 ${MAP.width} ${MAP.height}`}>
      <Path d={lanes} fill={c.mown} />
      <Path d={stones} fill={c.white} opacity={0.75} />
    </Svg>
  );
}

function Shed({ k, onPress }: { k: number; onPress?: () => void }) {
  const c = useInks();
  const { w, h } = SHED;
  const boards = Array.from({ length: 6 }, (_, i) => `M${i * 23} 0h10v${h}h-10Z`).join("");
  return (
    <Press kind="card" onPress={onPress} disabled={!onPress} accessibilityLabel="The shed. Who waters when" outer={{ position: "absolute", left: SHED.x * k, top: SHED.y * k, opacity: 1 }}>
      <Svg width={w * k} height={(h + 5) * k} viewBox={`0 0 ${w} ${h + 5}`}>
        <Rect y={5} width={w} height={h} rx={5} fill={c.shade} />
        <Rect width={w} height={h} rx={5} fill={c.plum} />
        <Path d={boards} fill={c.plumLight} />
        <Rect y={h / 2 - 4} width={w} height={8} fill={c.white} />
        <Path d={`${circle(w - 26, 24, 11)}`} fill={c.white} /><Path d={circle(w - 26, 24, 6)} fill={c.dark} />
      </Svg>
      <Tag k={k}>Who waters</Tag>
    </Press>
  );
}

/** A label stuck in the soil. */
function Tag({ children, k, detail }: { children: string; k: number; detail?: string }) {
  const t = useTheme();
  const loading = useLoading();
  return (
    <View style={{ position: "absolute", left: 7 * k, bottom: 9 * k, flexDirection: "row", gap: 5, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8, backgroundColor: loading ? t.colour.sunken : t.colour.surface }}>
      <Txt as="note" maxFontSizeMultiplier={1.25} numberOfLines={1} style={{ fontWeight: "700", fontSize: 15 * Math.min(k, 1.15), lineHeight: 20 * Math.min(k, 1.15) }}>{children}</Txt>
      {detail && <Txt as="note" maxFontSizeMultiplier={1.25} tone="soft" style={{ fontSize: 15 * Math.min(k, 1.15), lineHeight: 20 * Math.min(k, 1.15) }}>{detail}</Txt>}
    </View>
  );
}

type BedProps = { bed: Bed; soaked: boolean; k: number; soil: Patch[]; wet: SharedValue<number[]>; pouring: boolean; onPress: () => void };
function BedView({ bed: b, soaked, k, soil, wet, pouring, onPress }: BedProps) {
  const c = useInks();
  const t = useTheme();
  const loading = useLoading();
  const mine = useMemo(() => soil.flatMap((s, i) => (s.bed === b.id ? [i] : [])), [soil, b.id]);
  const share = useDerivedValue(() => (mine.length ? mine.filter((i) => wet.value[i]).length / mine.length : 1));
  const fresh = useDerivedValue(() => withSpring(share.value, { duration: 700, dampingRatio: 0.5 }));
  const bearing = b.most ? b.ripe / b.most : 0;
  const drawing = useMemo(() => (b.crop ? { all: drawBed(b.crop, b.w, b.h, bearing), a: drawBed(b.crop, b.w, b.h, bearing, 0), b: drawBed(b.crop, b.w, b.h, bearing, 1) } : null), [b.crop, b.w, b.h, bearing]);

  const tired = useAnimatedStyle(() => ({ opacity: share.value === 1 ? 0 : 1, transform: [{ scale: 0.93 + 0.05 * fresh.value }] }));
  const one = useAnimatedStyle(() => ({ opacity: Math.min(1, fresh.value * 1.3), transform: [{ scale: 0.9 + 0.08 * fresh.value }, { rotate: `${(1 - fresh.value) * 5}deg` }] }));
  const two = useAnimatedStyle(() => ({ opacity: Math.min(1, fresh.value * 1.3), transform: [{ scale: 0.86 + 0.12 * fresh.value }, { rotate: `${(fresh.value - 1) * 5}deg` }] }));

  const box = { width: b.w * k, height: b.h * k, viewBox: `0 0 ${b.w} ${b.h}` };
  const layer = (style: object, children: ReactNode) => <Animated.View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }, style]}><Svg {...box} style={{ overflow: "visible" }}>{children}</Svg></Animated.View>;
  const label = b.crop ? [crops[b.crop].name, b.dry ? "dry" : "watered", b.ripe ? `${b.ripe} ripe` : b.soon].filter(Boolean).join(", ") : "Empty bed. Plant something";

  if (!b.crop) {
    return (
      <Press kind="card" onPress={onPress} accessibilityLabel={label} outer={{ position: "absolute", left: b.x * k, top: b.y * k }} style={{ width: b.w * k, height: b.h * k, borderRadius: 12 * k, borderWidth: 3, borderStyle: "dashed", borderColor: t.isDark ? c.leafLight : c.leafDark, alignItems: "center", justifyContent: "center" }}>
        <Txt as="heading" maxFontSizeMultiplier={1.2}>Plant</Txt>
      </Press>
    );
  }
  return (
    <Press kind="card" onPress={onPress} accessibilityLabel={pouring ? `Water the ${crops[b.crop].name.toLowerCase()}` : label} outer={{ position: "absolute", left: b.x * k, top: b.y * k }}>
      <View style={{ width: b.w * k, height: b.h * k }}>
        <View style={[StyleSheet.absoluteFill, { top: 5 * k, bottom: -5 * k, borderRadius: 11 * k, backgroundColor: c.shade }]} />
        <View style={[StyleSheet.absoluteFill, { borderRadius: 11 * k, overflow: "hidden", backgroundColor: c.dust }]}>
          {!loading && mine.map((i) => <Splash key={i} i={i} patch={soil[i]!} wet={wet} x={soil[i]!.x - b.x} y={soil[i]!.y - b.y} k={k} />)}
        </View>
        {!loading && drawing && (
          <>
            {(b.dry || pouring) && layer(tired, <Print plates={drawing.all} c={thirsty(c)} />)}
            {layer(one, <Print plates={drawing.a} c={c} />)}
            {layer(two, <Print plates={drawing.b} c={c} />)}
          </>
        )}
        {b.glass && layer({}, <Panes w={b.w} h={b.h} colour={c.glass} />)}
        <Tag k={k} detail={b.dry && !soaked ? "dry" : undefined}>{crops[b.crop].name}</Tag>
        {b.ripe > 0 && !loading && <Sticker n={b.ripe} k={k} />}
      </View>
    </Press>
  );
}

/** How many are ripe, as a price sticker on a crate. Red, so it is something you may take. */
function Sticker({ n, k }: { n: number; k: number }) {
  const c = useInks();
  const size = 36 * k;
  return (
    <View style={{ position: "absolute", right: -5 * k, top: -7 * k, width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg style={StyleSheet.absoluteFill} width={size} height={size} viewBox="-20 -20 40 40"><Path d={round(0, 0, (a) => 17.5 + 1.2 * Math.cos(12 * a), 48)} fill={c.red} /></Svg>
      <Txt as="heading" allowFontScaling={false} style={{ color: "#fff8f5", fontSize: 18 * k, lineHeight: 23 * k }}>{n}</Txt>
    </View>
  );
}

function Panes({ w, h, colour }: { w: number; h: number; colour: string }) {
  let bars = "";
  for (let i = 0; i <= 5; i++) bars += `M${(i * (w - 3)) / 5} 0h3v${h}h-3Z`;
  return <G><Path d={`M0 0H${w}V${h}H0Z`} fill={colour} opacity={0.2} /><Path d={`M${w * 0.24} 0h34l-46 ${h}h-34ZM${w * 0.7} 0h14l-46 ${h}h-14Z`} fill={colour} opacity={0.32} /><Path d={`${bars}M0 0H${w}v3H0ZM0 ${h - 3}H${w}v3H0ZM0 ${h / 2 - 2}H${w}v4H0Z`} fill={colour} /></G>;
}

function Splash({ i, patch, wet, x, y, k }: { i: number; patch: Patch; wet: SharedValue<number[]>; x: number; y: number; k: number }) {
  const c = useInks();
  const size = patch.r * 2.6;
  const grown = useDerivedValue(() => (wet.value[i] ? withDelay((i % 3) * 40, withSpring(1, { duration: 520, dampingRatio: 0.75 })) : withTiming(0, { duration: 260 })));
  const style = useAnimatedStyle(() => ({ transform: [{ scale: grown.value }] }));
  return (
    <Animated.View style={[{ position: "absolute", left: (x - size / 2) * k, top: (y - size / 2) * k }, style]}>
      <Svg width={size * k} height={size * k} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}><Path d={patch.d} fill={c.wet} /></Svg>
    </Animated.View>
  );
}

function TableView({ garden, k, onPress }: { garden: Garden; k: number; onPress?: () => void }) {
  const c = useInks();
  const loading = useLoading();
  const things = loading ? [] : onTable(garden).slice(0, 3);
  const { w, h } = TABLE;
  const total = onTable(garden).length;
  return (
    <Press kind="card" onPress={onPress} disabled={!onPress} accessibilityLabel={`The table by the gate. ${total ? things.map((t) => amount(t.count, t.unit)).join(", ") : "Nothing on it"}`} outer={{ position: "absolute", left: TABLE.x * k, top: TABLE.y * k, opacity: 1 }}>
      <View style={{ width: w * k, height: h * k }}>
        <View style={[StyleSheet.absoluteFill, { top: 5 * k, bottom: -5 * k, borderRadius: 7 * k, backgroundColor: c.shade }]} />
        <View style={[StyleSheet.absoluteFill, { borderRadius: 7 * k, overflow: "hidden" }]}><Svg width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`}><Checks width={w} height={h} size={13} /></Svg></View>
        <Svg style={StyleSheet.absoluteFill} width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`}>
          {things.map((t, i) => <G key={t.id} x={42 + i * 65} y={29}><Path d={circle(0, 0, 25)} fill={c.white} /><Print plates={produce(t.kind, 18, i + 1)} c={c} /></G>)}
        </Svg>
        <Tag k={k} detail={total ? undefined : "nothing yet"}>Free to take</Tag>
      </View>
    </Press>
  );
}

/** Water, low sun and a finished job. It draws itself over the garden, stays for a breath and leaves by the other side. */
function Rainbow({ k }: { k: number }) {
  const c = useInks();
  const reduced = useReducedMotion();
  const draw = useSharedValue(reduced ? 1 : 0), leave = useSharedValue(0);
  useEffect(() => {
    if (!reduced) draw.value = withTiming(1, { duration: 1100 });
    leave.value = withDelay(2600, withTiming(1, { duration: 800 }));
    return () => { cancelAnimation(draw); cancelAnimation(leave); };
  }, [draw, leave, reduced]);
  const fade = useAnimatedStyle(() => ({ opacity: reduced ? 1 - leave.value : 1 }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }, fade]}>
      <Svg width={MAP.width * k} height={MAP.height * k} viewBox={`0 0 ${MAP.width} ${MAP.height}`} style={{ overflow: "visible" }}>
        {[c.red, c.sun, c.leafLight, c.leaf, c.blue, c.plumLight].map((ink, i) => <Band key={ink} ink={ink} r={236 - i * 21} draw={draw} leave={leave} late={i * 0.05} still={reduced} />)}
      </Svg>
    </Animated.View>
  );
}
function Band({ ink, r, draw, leave, late, still }: { ink: string; r: number; draw: SharedValue<number>; leave: SharedValue<number>; late: number; still: boolean }) {
  const length = Math.PI * r + 580;
  const props = useAnimatedProps(() => {
    const inn = Math.min(1, Math.max(0, (draw.value - late) / 0.75)), gone = still ? 0 : Math.min(1, Math.max(0, (leave.value - late) / 0.75));
    return { strokeDashoffset: length * (1 - inn) - length * gone };
  });
  return <Stroke d={`M${195 - r} 560V270A${r} ${r} 0 0 1 ${195 + r} 270V560`} stroke={ink} strokeWidth={21.5} fill="none" strokeDasharray={[length, length]} animatedProps={props} />;
}
