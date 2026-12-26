// The garden from above, and the app's home. At rest it is a map with doors: beds, the shed where the turns hang, the table
// by the gate. With `pouring` on, a finger anywhere picks up the can and every patch of soil its water reaches gets wet.
// The ground is one picture; what changes is cut out of a second picture of the same garden and laid over it.
// All positions are in map units (390 wide) and multiplied by `k`, so touches need no conversion between scaled layers.
import { useEffect, useMemo, useRef, useState } from "react";
import { Image, type ImageSourcePropType, StyleSheet, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, type SharedValue, useAnimatedProps, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { feel, Press, Txt, useLoading, useTheme } from "../../../kit";
import { amount, type Bed, crops, type Garden, onTable } from "../model";
import { MAP, SHED, TABLE } from "../seed";
import { Can, ROSE } from "./Can";
import { grass, LAWN, map, SHOWN, soaked as soakedPictures } from "./pictures";
import { Picture, useInks } from "./Print";
import { round } from "./shapes";
import { FALL, facing, type Patch, patches, rain, REACH } from "./water";

const Stroke = Animated.createAnimatedComponent(Path);

type Props = {
  garden: Garden;
  k: number;
  pouring?: boolean;
  /** Counts up once each time the whole garden has been watered: a thin rainbow in the last of the mist. */
  rainbow?: number;
  /** The lowest line of the map you can see above the buttons, in map units. The can starts above it. */
  floor?: number;
  onBed?: (id: string) => void;
  onTurns?: () => void;
  onTable?: () => void;
  /** Beds that are wet right through, reported while pouring. */
  onSoaked?: (bed: string) => void;
};

export function GardenMap({ garden, k, pouring = false, rainbow = 0, floor = MAP.height, onBed, onTurns, onTable, onSoaked }: Props) {
  const { beds } = garden;
  const reduced = useReducedMotion();
  const loading = useLoading();
  const { isDark } = useTheme();
  const planted = beds.map((b) => b.crop).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the patches only depend on what is planted where
  const soil = useMemo(() => patches(beds), [planted]);
  const wet = useSharedValue<number[]>(soil.map((s) => (beds.find((b) => b.id === s.bed)?.dry ? 0 : 1)));

  // The garden is right and the picture follows: a bed watered on another phone gets wet here too, and undo dries it.
  const state = beds.map((b) => `${b.id}${b.dry}`).join() + pouring;
  useEffect(() => {
    if (pouring) return; // the can decides now
    wet.value = soil.map((s) => (beds.find((b) => b.id === s.bed)?.dry ? 0 : 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `state` is what matters about the beds
  }, [state, soil]);

  const start = { x: 292, y: Math.min(MAP.height, floor) - 74 };
  const x = useSharedValue(start.x), y = useSharedValue(start.y), held = useSharedValue(0), out = useSharedValue(0), side = useSharedValue(1), turned = useSharedValue(1), time = useSharedValue(0);
  useEffect(() => {
    if (pouring) { x.value = start.x; y.value = start.y; side.value = 1; turned.value = 1; }
    out.value = reduced ? Number(pouring) : withSpring(Number(pouring), { duration: 520, dampingRatio: 0.62 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it stands there once, when it is picked up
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

  /** Wets what lies under the water. When seven tenths of a bed is wet the rest follows by itself: nobody hunts for corners. */
  const pour = (px: number, py: number) => {
    "worklet";
    const to = facing(px, side.value, MAP.width);
    if (to !== side.value) { side.value = to; turned.value = withTiming(to, { duration: 200 }); }
    const rx = px - to * REACH, ry = py + FALL;
    let next: number[] | null = null;
    for (let i = 0; i < soil.length; i++) {
      const s = soil[i]!;
      if (wet.value[i] || Math.hypot(s.x - rx, s.y - ry) > 34) continue;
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
      held.value = withSpring(1, { duration: 260, dampingRatio: 0.9 });
      x.value = withTiming(e.x / k, { duration: 90 }); y.value = withTiming(e.y / k, { duration: 90 });
      scheduleOnRN(flow, true);
      pour(e.x / k, e.y / k);
    },
    onUpdate: (e) => { x.value = e.x / k; y.value = e.y / k; pour(x.value, y.value); },
    onFinalize: () => { held.value = withSpring(0, { duration: 420, dampingRatio: 0.8 }); scheduleOnRN(flow, false); },
  });
  /** For a keyboard or a screen reader: one press waters the bed. */
  const pourBed = (id: string) => { wet.value = wet.value.map((v, i) => (soil[i]!.bed === id ? 1 : v)); soaked(id); };

  return (
    <View style={{ width: MAP.width * k, height: MAP.height * k }}>
      <Lawn k={k} />
      <Ground of={loading ? map.empty : map.dry} k={k} />
      {!loading && beds.map((b) => <Bedding key={b.id} bed={b} k={k} soil={soil} wet={wet} pouring={pouring} />)}
      {isDark && <View style={{ position: "absolute", left: -600, right: -600, top: -900, bottom: -900, backgroundColor: "rgba(6,20,66,0.58)", pointerEvents: "none" }} />}
      <Press kind="card" onPress={pouring ? undefined : onTurns} disabled={pouring || !onTurns} accessibilityLabel="The shed. Who waters when" outer={{ position: "absolute", left: SHED.x * k, top: SHED.y * k, opacity: 1 }} style={{ width: SHED.w * k, height: SHED.h * k }}>
        <Tag k={k}>Who waters</Tag>
      </Press>
      {beds.map((b) => <Door key={b.id} bed={b} soaked={through.includes(b.id)} k={k} pouring={pouring} onPress={() => (pouring && b.crop ? pourBed(b.id) : onBed?.(b.id))} />)}
      <TableView garden={garden} k={k} onPress={pouring ? undefined : onTable} />
      {pouring && (
        <GestureDetector gesture={pan}>
          <View style={[StyleSheet.absoluteFill, { touchAction: "none", cursor: "grab" } as object]} />
        </GestureDetector>
      )}
      {!loading && <Can k={k} x={x} y={y} held={held} out={out} side={turned} />}
      {!loading && <Water k={k} x={x} y={y} held={held} side={side} time={time} />}
      {rainbow > 0 && <Rainbow key={rainbow} k={k} />}
    </View>
  );
}

function Water({ k, x, y, held, side, time }: { k: number } & Record<"x" | "y" | "held" | "side" | "time", SharedValue<number>>) {
  const water = useAnimatedProps(() => {
    if (held.value < 0.5 || time.value === 0) return { d: "M0 0" };
    return { d: rain(x.value - side.value * ROSE.x, y.value - 10 * held.value + ROSE.y, side.value, time.value) };
  });
  return <Svg style={[StyleSheet.absoluteFill, { pointerEvents: "none", overflow: "visible" }]} width={MAP.width * k} height={MAP.height * k} viewBox={`0 0 ${MAP.width} ${MAP.height}`}><Stroke fill="#d9efff" fillOpacity={0.92} animatedProps={water} /></Svg>;
}

/** The grass goes on where the picture ends: beside it on a wide screen, below it on a tall one, above it when the letters are large. */
function Lawn({ k }: { k: number }) {
  const { width } = useWindowDimensions(), beside = Math.min(6, Math.ceil((width / k - SHOWN.w) / 2 / LAWN)), across = Math.ceil(SHOWN.w / LAWN);
  const places = [-3, -2, -1, 0, 1, 2, 3, 4].flatMap((row) => Array.from({ length: beside * 2 + across }, (_, n) => n - beside).filter((col) => row < 0 || (row + 1) * LAWN > SHOWN.h || col < 0 || col >= across - 1).map((col) => ({ row, col })));
  return places.map(({ row, col }) => <Image key={`${row} ${col}`} source={grass} fadeDuration={0} accessible={false} style={{ position: "absolute", left: col * LAWN * k, top: (SHOWN.y + row * LAWN) * k, width: LAWN * k + 0.5, height: LAWN * k + 0.5 }} />);
}

/** A picture of the whole garden, laid so that map unit (x, y) is at the corner of whatever holds it. */
function Ground({ of, k, x = 0, y = 0 }: { of: ImageSourcePropType; k: number; x?: number; y?: number }) {
  return <Image source={of} fadeDuration={0} accessible={false} style={{ position: "absolute", left: (SHOWN.x - x) * k, top: (SHOWN.y - y) * k, width: SHOWN.w * k, height: SHOWN.h * k }} />;
}

/** What leaves and shadows need around a bed, in map units. */
const ROOM = { left: 15, top: 17, right: 14, bottom: 13 };
/** The pictures one bed is made of: thirsty and refreshed, and the plants alone for lying over wet soil. */
function pictures(b: Bed) {
  if (!b.crop) return { dry: map.empty, up: map.empty };
  if (b.soon === "Just planted") return { dry: map.dryYoung, up: map.upYoung };
  const picked = b.ripe === 0 && b.most > 0 && !b.soon;
  return picked ? { dry: map.dryPicked, up: map.upPicked, plants: map.plantsPicked } : { dry: undefined, up: map.up, plants: map.plants };
}

function Bedding({ bed: b, k, soil, wet, pouring }: { bed: Bed; k: number; soil: Patch[]; wet: SharedValue<number[]>; pouring: boolean }) {
  const { dry, up, plants } = pictures(b);
  const mine = useMemo(() => soil.flatMap((s, i) => (s.bed === b.id ? [i] : [])), [soil, b.id]);
  const share = useDerivedValue(() => (mine.length ? mine.filter((i) => wet.value[i]).length / mine.length : 1));
  // Leaves come up when the whole bed is wet, a moment after the water: a little too far, and back.
  const fresh = useDerivedValue(() => (share.value === 1 ? withDelay(160, withSpring(1, { duration: 900, dampingRatio: 0.55 })) : withTiming(plants ? 0 : share.value * 0.8, { duration: 300 })));
  const risen = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, fresh.value * 1.25)), transform: [{ scaleY: 0.955 + 0.045 * fresh.value }] }));
  const box = { left: (b.x - ROOM.left) * k, top: (b.y - ROOM.top) * k, width: (b.w + ROOM.left + ROOM.right) * k, height: (b.h + ROOM.top + ROOM.bottom) * k };
  const cut = { k, x: b.x - ROOM.left, y: b.y - ROOM.top };
  return (
    <View style={{ position: "absolute", overflow: "hidden", pointerEvents: "none", ...box }}>
      {dry && <Ground of={dry} {...cut} />}
      {(b.dry || pouring) && plants && (
        <>
          <View style={{ position: "absolute", overflow: "hidden", left: (ROOM.left + 5) * k, top: (ROOM.top + 4) * k, width: (b.w - 10) * k, height: (b.h - 9) * k }}>
            {mine.map((i) => <Splash key={i} i={i} patch={soil[i]!} wet={wet} x={soil[i]!.x - b.x - 5} y={soil[i]!.y - b.y - 4} k={k} />)}
          </View>
          <Ground of={plants} {...cut} />
        </>
      )}
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: "50% 100%" }, risen]}><Ground of={up} {...cut} /></Animated.View>
    </View>
  );
}

/** Water going into dry soil: it starts small, spreads and slows down. */
function Splash({ i, patch, wet, x, y, k }: { i: number; patch: Patch; wet: SharedValue<number[]>; x: number; y: number; k: number }) {
  const size = patch.r * 2.3 * k;
  const grown = useDerivedValue(() => (wet.value[i] ? withDelay((i % 3) * 60, withTiming(1, { duration: 1100 })) : withTiming(0, { duration: 260 })));
  const style = useAnimatedStyle(() => { const g = 1 - (1 - grown.value) ** 3; return { opacity: Math.min(1, g * 1.6), transform: [{ rotate: `${patch.turn}deg` }, { scale: 0.35 + 0.65 * g }] }; });
  return <Animated.View style={[{ position: "absolute", left: x * k - size / 2, top: y * k - size / 2, width: size, height: size }, style]}><Image source={soakedPictures[patch.look]!} style={{ width: size, height: size }} accessible={false} /></Animated.View>;
}

/** The bed as something to press, with its label and its number. */
function Door({ bed: b, soaked, k, pouring, onPress }: { bed: Bed; soaked: boolean; k: number; pouring: boolean; onPress: () => void }) {
  const loading = useLoading();
  const box = { width: b.w * k, height: b.h * k }, outer = { position: "absolute", left: b.x * k, top: b.y * k } as const;
  if (!b.crop) {
    return (
      <Press kind="card" onPress={onPress} accessibilityLabel="Empty bed. Plant something" outer={outer} style={{ ...box, alignItems: "center", justifyContent: "center" }}>
        <Tag k={k} middle>Plant</Tag>
      </Press>
    );
  }
  const label = [crops[b.crop].name, b.dry ? "dry" : "watered", b.ripe ? `${b.ripe} ripe` : b.soon].filter(Boolean).join(", ");
  return (
    <Press kind="card" onPress={onPress} accessibilityLabel={pouring ? `Water the ${crops[b.crop].name.toLowerCase()}` : label} outer={outer} style={box}>
      <Tag k={k} detail={b.dry && !soaked ? "dry" : undefined}>{crops[b.crop].name}</Tag>
      {b.ripe > 0 && !loading && <Sticker n={b.ripe} k={k} />}
    </Press>
  );
}

/** A label stuck in the soil. */
function Tag({ children, k, detail, middle }: { children: string; k: number; detail?: string; middle?: boolean }) {
  const t = useTheme();
  const loading = useLoading();
  return (
    <View style={{ ...(middle ? {} : { position: "absolute", left: 8 * k, bottom: 7 * k } as const), flexDirection: "row", gap: 5, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8, backgroundColor: loading ? t.colour.sunken : t.colour.surface }}>
      <Txt as="note" maxFontSizeMultiplier={1.25} numberOfLines={1} style={{ fontWeight: "700", fontSize: 15 * Math.min(k, 1.15), lineHeight: 20 * Math.min(k, 1.15) }}>{children}</Txt>
      {detail && <Txt as="note" maxFontSizeMultiplier={1.25} tone="soft" style={{ fontSize: 15 * Math.min(k, 1.15), lineHeight: 20 * Math.min(k, 1.15) }}>{detail}</Txt>}
    </View>
  );
}

/** How many are ripe, as a price sticker on a crate. Red, so it is something you may take. */
function Sticker({ n, k }: { n: number; k: number }) {
  const c = useInks();
  const size = 36 * k;
  return (
    <View style={{ position: "absolute", right: -5 * k, top: -7 * k, width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg style={StyleSheet.absoluteFill} width={size} height={size} viewBox="-20 -20 40 40"><Path d={round(0, 0, (a) => 17.5 + 1.2 * Math.cos(12 * a), 48)} fill={c.red} /></Svg>
      <Txt as="number" allowFontScaling={false} style={{ color: "#fff8f5", fontSize: 18 * k, lineHeight: 22 * k, letterSpacing: 0 }}>{n}</Txt>
    </View>
  );
}

function TableView({ garden, k, onPress }: { garden: Garden; k: number; onPress?: () => void }) {
  const loading = useLoading();
  const things = loading ? [] : onTable(garden).slice(0, 3);
  const total = onTable(garden).length;
  return (
    <Press kind="card" onPress={onPress} disabled={!onPress} accessibilityLabel={`The table by the gate. ${total ? things.map((t) => amount(t.count, t.unit)).join(", ") : "Nothing on it"}`} outer={{ position: "absolute", left: TABLE.x * k, top: TABLE.y * k, opacity: 1 }} style={{ width: TABLE.w * k, height: TABLE.h * k }}>
      {things.flatMap((t, i) => Array.from({ length: Math.min(3, t.count) }, (_, n) => {
        const size = 34, a = n * 2.1 + i, far = t.count > 1 ? 8.5 : 0;   // the plates are part of the picture
        return <View key={t.id + n} style={{ position: "absolute", left: (38 + i * 65 + Math.cos(a) * far - size / 2) * k, top: (26 + Math.sin(a) * far * 0.7 - size / 2) * k }}><Picture kind={t.kind} size={size * k} seed={n + 1} /></View>;
      }))}
      <Tag k={k} detail={total ? undefined : "nothing yet"}>Free to take</Tag>
    </Press>
  );
}

/** Water, low sun and a finished job. A thin bow in the last of the mist: it comes, stays for a breath and is gone. */
function Rainbow({ k }: { k: number }) {
  const reduced = useReducedMotion();
  const draw = useSharedValue(reduced ? 1 : 0), leave = useSharedValue(0);
  useEffect(() => {
    if (!reduced) draw.value = withTiming(1, { duration: 1500 });
    leave.value = withDelay(3000, withTiming(1, { duration: 1400 }));
    return () => { cancelAnimation(draw); cancelAnimation(leave); };
  }, [draw, leave, reduced]);
  const length = Math.PI * 230;
  const fade = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - leave.value) }));
  const bow = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - draw.value) }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }, fade]}>
      <Svg width={MAP.width * k} height={MAP.height * k} viewBox={`0 0 ${MAP.width} ${MAP.height}`} style={{ overflow: "visible" }}>
        {["#ff6a5c", "#ffb35c", "#fff07a", "#8fe08a", "#7ab8ff", "#b79aff"].map((ink, i) => <Stroke key={ink} d={`M${195 - 236 + i * 3} 300A${236 - i * 3} ${236 - i * 3} 0 0 1 ${195 + 236 - i * 3} 300`} stroke={ink} strokeWidth={3.2} fill="none" strokeDasharray={[length + 40, length + 40]} animatedProps={bow} />)}
      </Svg>
    </Animated.View>
  );
}
