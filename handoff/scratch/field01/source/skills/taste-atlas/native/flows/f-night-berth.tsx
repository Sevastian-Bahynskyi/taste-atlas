// Book a bed on a night train, lying in it. One window stays on the screen from the first tap to the last, and every choice
// changes the view: the night brings its weather, the bunk moves your eye, a hold is a blind that sinks, and the ticket is
// the whole night to drag through. The room is one canvas behind the screens (night-berth/), the words lie on your sheet.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, FadeIn, cancelAnimation, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { Button, Choice, Coach, NightWindow, amber, bad, cream, ink, keys, night as deep, paper, soft, t, useRing } from "./night-berth/parts";
import { Compartment, glassOf, useRoom, type Room } from "./night-berth/room";
import { CARDS, HOLD, LINE, RUSH, STOPS, TIERS, clock, dateOf, left as minutes, nightReel, nightsOf, spanOf, tierOf, tripReel, type Drink, type Night, type Ticket, type Way } from "./night-berth/trip";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-night-berth",
  name: "From your pillow",
  job: "Browse, choose, pay, keep the ticket",
  feel: "Lie down and look out: swipe the night's weather past your window, move your eye from bunk to bunk, and drag the paid ticket from Copenhagen's lamps to pink Alps",
  when: "booking something scarce with a place in space: a bed, a seat, a cabin, a table with a view",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-gesture-handler", "react-native-worklets", "react-native-svg", "expo-haptics", "expo-font"],
  fullBleed: true,
  screens: [
    { id: "nights", name: "Pick a night" },
    { id: "berth", name: "Pick a bed" },
    { id: "pay", name: "Pay while the blind sinks" },
    { id: "ticket", name: "The whole night, to drag" },
    { id: "morning", name: "07:15, the Alps" },
  ],
  states: [
    { id: "full", name: "No bed that night", after: "nights" },
    { id: "taken", name: "Somebody was faster", after: "berth" },
    { id: "declined", name: "Card refused", after: "pay" },
    { id: "expired", name: "The hold ran out", after: "pay" },
  ],
};

type Trip = {
  way: Way; nights: Night[]; night: number; setNight: (n: number) => void; bed: number | null; setBed: (n: number | null) => void;
  gone: number[]; lost: number | null; lose: (n: number | null) => void; free: (n: number, night?: number) => boolean; watched: string[]; watch: (key: string) => void;
  drink: Drink; setDrink: (d: Drink) => void; left: number; hold: () => void; card: number; setCard: (n: number) => void; refused: boolean; setRefused: (b: boolean) => void;
  tickets: Ticket[]; open: number; visiting: boolean; openTicket: (n: number) => void; buy: () => void; cancel: (n: number) => void; turnRound: () => void;
  room: Room; screen: string; settle: (name: string, y: number) => void;
};
const TripContext = createContext<Trip>(null!);
const useTrip = (): Trip => useContext(TripContext);
const still = { duration: 0 }, slowly = { duration: 700, easing: Easing.inOut(Easing.cubic) };

export default function NightBerth(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Bed: require("./fonts/Besley-Medium.ttf"), BedHead: require("./fonts/Besley-ExtraBold.ttf") });
  const reduced = useReducedMotion(), { height } = useWindowDimensions();
  const sold = at === "ticket" || at === "morning", paying = at === "pay" || at === "declined" || at === "expired";
  const [way, setWay] = useState<Way>(0);
  const [arrived, setArrived] = useState(1);
  const nights = nightsOf(way, arrived);
  const [night, setNight] = useState(at === "full" ? 1 : 0);
  const [bed, setBed] = useState<number | null>(at === "taken" ? RUSH : at === "berth" ? 23 : paying ? 25 : sold ? 23 : null);
  const [gone, setGone] = useState<number[]>(at === "taken" ? [RUSH] : []);
  const [lost, setLost] = useState<number | null>(at === "taken" ? RUSH : null);
  const [watched, setWatched] = useState<string[]>([]);
  const [drink, setDrink] = useState<Drink>("Coffee");
  const [until, setUntil] = useState(() => Date.now() + (at === "expired" ? 0 : HOLD * 1000));
  const [left, setLeft] = useState(at === "expired" ? 0 : HOLD);
  const [card, setCard] = useState(at === "declined" ? 1 : 0);
  const [refused, setRefused] = useState(at === "declined");
  const [tickets, setTickets] = useState<Ticket[]>(sold ? [{ way: 0, night: nights[3], bed: 23, drink: "Coffee", card: "0932", price: 69 }] : []);
  const [open, setOpen] = useState(0);
  const [visiting, setVisiting] = useState(false); // the ticket was opened from its stub
  const [screen, setScreen] = useState(sold ? "ticket" : paying ? "pay" : at === "berth" || at === "taken" ? "berth" : "nights");
  const ticket = tickets[open];

  // The first picture is already right: nothing slides into place when a state is opened directly.
  const reel = sold && ticket ? tripReel(0, ticket.night) : nightReel(way, nights);
  const room = useRoom({ reel, pos: at === "morning" ? 4 : sold ? 0 : night, eye: bed ? tierOf(bed).eye : 0, sheet: height * 0.56, lamp: at === "morning" ? 0.15 : 1, blind: at === "pay" || at === "declined" ? 0.42 : 0, curtain: at === "taken" ? 0.62 : 0, hand: at === "taken" ? 1 : 0, coffee: sold && at !== "morning" ? 0 : 1, tea: 0 });

  // Counted from the clock, not from ticks: a phone in a pocket stops timers.
  useEffect(() => {
    const beat = setInterval(() => setLeft(Math.max(0, Math.round((until - Date.now()) / 1000))), 500);
    return () => clearInterval(beat);
  }, [until]);

  // What is outside belongs to the screen in front. When the whole reel changes, the blind comes down over the change.
  const outside = screen === "ticket" && ticket ? `ticket ${ticket.way} ${ticket.night.day}` : `nights ${way} ${arrived}`;
  const shown = useRef(outside), swap = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (shown.current === outside) return;
    shown.current = outside;
    const next = screen === "ticket" && ticket ? tripReel(ticket.way, ticket.night) : nightReel(way, nights), pos = screen === "ticket" ? 0 : night;
    const shut = room.blind.value > 0.9;
    room.blind.value = withTiming(1, reduced ? still : { duration: shut ? 0 : 420 });
    clearTimeout(swap.current);
    swap.current = setTimeout(() => {
      room.reel.value = next; room.pos.value = pos;
      if (screen === "ticket") { room.coffee.value = 0; room.tea.value = 0; } // it comes with the knock
      room.blind.value = withTiming(0, reduced ? still : { duration: 1300, easing: Easing.inOut(Easing.cubic) });
    }, reduced ? 0 : shut ? 500 : 460);
  }, [outside]);
  useEffect(() => () => clearTimeout(swap.current), []);

  // The rest of the room follows the choices.
  useEffect(() => { room.eye.value = withTiming(screen === "nights" ? 0 : tierOf((screen === "ticket" ? ticket?.bed : bed) ?? 23).eye, reduced ? still : { duration: 900, easing: Easing.bezier(0.5, 0, 0.15, 1) }); }, [screen, bed, open]);
  useEffect(() => {
    if (screen === "ticket") return; // on the ticket the drink comes with the morning
    room.coffee.value = withTiming(drink === "Coffee" ? 1 : 0, reduced ? still : { duration: 260 });
    room.tea.value = withTiming(drink === "Tea" ? 1 : 0, reduced ? still : { duration: 260 });
    room.lamp.value = withTiming(1, reduced ? still : slowly);
  }, [screen, drink]);
  useEffect(() => {
    if (screen === "ticket" || shown.current !== outside || room.blind.value > 0.97) return;
    // Half open while the bed is yours, a little lower every second. When the time is up it lets go and rolls up.
    room.blind.value = screen !== "pay" ? withTiming(0, reduced ? still : slowly) : left === 0 ? (reduced ? withTiming(0, still) : withSpring(0, { dampingRatio: 0.55, duration: 600 })) : withTiming(0.42 + 0.4 * (1 - left / HOLD), reduced ? still : { duration: 900 });
  }, [screen, left]);

  const settled = useRef<Record<string, number>>({});
  const settle = (name: string, y: number): void => {
    const first = !Object.keys(settled.current).length;
    settled.current[name] = y;
    if (name === screen) room.sheet.value = withTiming(y, first || reduced ? still : { duration: 420, easing: Easing.out(Easing.cubic) });
  };
  useEffect(() => { const y = settled.current[screen]; if (y !== undefined) room.sheet.value = withTiming(y, reduced ? still : { duration: 520, easing: Easing.inOut(Easing.cubic) }); }, [screen]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: "#10151a" }} />;
  const trip: Trip = {
    way, nights, night, bed, setBed, gone, lost, watched, drink, setDrink, left, card, setCard, refused, setRefused, tickets, open, visiting, room, screen, settle,
    setNight: (n) => { if (n !== night) { setNight(n); setBed(null); setLost(null); } },
    lose: (n) => { setLost(n); if (n) setGone((all) => [...all, n]); },
    free: (n, i = night) => !nights[i].taken.includes(n) && !gone.includes(n) && !tickets.some((k) => !k.off && k.way === way && k.night.day === nights[i].day && k.bed === n),
    watch: (key) => setWatched((all) => all.includes(key) ? all.filter((k) => k !== key) : [...all, key]),
    hold: () => { setUntil(Date.now() + HOLD * 1000); setLeft(HOLD); setRefused(false); },
    openTicket: (n) => { setOpen(n); setVisiting(true); },
    buy: () => { const n = nights[night], b = bed ?? 23; setTickets((all) => [...all, { way, night: n, bed: b, drink, card: CARDS[card].no, price: n.from + tierOf(b).price }]); setOpen(tickets.length); setVisiting(false); },
    cancel: (n) => setTickets((all) => all.map((k, i) => (i === n ? { ...k, off: true } : k))),
    turnRound: () => { if (ticket) { setArrived(ticket.night.day + 1); setWay(ticket.way ? 0 : 1); } setNight(0); setBed(null); setGone([]); setLost(null); setRefused(false); setCard(0); },
  };
  const trail = sold ? ["ticket"] : paying ? ["nights", "berth", "pay"] : at === "berth" || at === "taken" ? ["nights", "berth"] : ["nights"];
  return (
    <TripContext.Provider value={trip}>
      <View style={{ flex: 1, backgroundColor: "#10151a" }}>
        <Compartment room={room} />
        <OnTheSill />
        <FlowStack fade background="transparent" trail={trail} onScreen={setScreen} screens={{ nights: Nights, berth: Berth, pay: Pay, ticket: TicketScreen }} />
      </View>
    </TripContext.Provider>
  );
}

const money = (n: Night, bed: number): number => n.from + tierOf(bed).price;
const beds = (trip: Trip, i: number): number => TIERS.flatMap((tier) => [1, 2, 3, 4, 5, 6].map((c) => c * 10 + tier.n)).filter((n) => trip.free(n, i)).length;

/** The price as a folded card on the sill, and the number of your bed on the wall. They move with the room. */
function OnTheSill(): ReactElement {
  const trip = useTrip(), { room, screen, nights, night, bed } = trip;
  const { width } = useWindowDimensions(), { top } = useSafeAreaInsets();
  const n = nights[night], full = !beds(trip, night), ticket = trip.tickets[trip.open];
  const card = useAnimatedStyle(() => {
    const g = glassOf(width, top, room.sheet.value, room.eye.value);
    return { opacity: Math.max(0, 1 - room.curtain.value * 3), transform: [{ translateX: g.x + 34 * g.s }, { translateY: Math.min(g.y + g.h + 18 * g.s, room.sheet.value - 44 * g.s) - 66 }] };
  });
  const plate = useAnimatedStyle(() => {
    const g = glassOf(width, top, room.sheet.value, room.eye.value);
    return { opacity: Math.max(0, 1 - room.curtain.value * 3), transform: [{ translateX: g.x - g.w + 42 * g.s }, { translateY: g.y - g.h - (room.eye.value < 0 ? 40 + 12 * room.eye.value : 40) * g.s }] };
  });
  const number = screen === "ticket" ? ticket?.bed : screen === "nights" ? null : bed;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {screen === "ticket" ? null : (
        <Animated.View entering={FadeIn.duration(300)} style={StyleSheet.absoluteFill}>
          <Animated.View style={[{ position: "absolute", left: 0, top: 0, width: 116, height: 66 }, card]}>
            <Svg width={132} height={74} style={{ position: "absolute", left: -6, top: 0 }}>
              <Path d="M2 67C30 62 100 62 130 68C110 73 30 74 2 67Z" fill="#000" opacity={0.42} /><Path d="M16 3L118 6L128 66L6 66Z" fill="#c9b795" /><Path d="M12 4L114 4L122 67L4 67Z" fill="#fdf4e1" /><Path d="M12 4L114 4L114.500 8L11.600 8Z" fill="#fff" /><Path d="M80 4L114 4L122 67L98 67Z" fill="#f0d8a8" opacity={0.45} />
            </Svg>
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 5 }}>
              {full ? <Text maxFontSizeMultiplier={1.15} style={s.price}>Full</Text> : (
                <><Text maxFontSizeMultiplier={1.15} style={s.from}>{bed && screen !== "nights" ? tierOf(bed).name.toLowerCase() : "from"}</Text><Text maxFontSizeMultiplier={1.15} style={s.price}>€{bed && screen !== "nights" ? money(n, bed) : n.from}</Text></>
              )}
            </View>
          </Animated.View>
        </Animated.View>
      )}
      {number ? (
        <Animated.View style={[s.plate, plate]}><Text maxFontSizeMultiplier={1} style={s.plateText}>{number}</Text></Animated.View>
      ) : null}
    </View>
  );
}

/** The words on the sheet. It tells the room how far to pull the sheet up, and never covers the window: long words scroll. */
function Sheet({ name, children, foot, most = 0.6 }: { name: string; children: ReactNode; foot: ReactNode; most?: number }): ReactElement {
  const { height, width, fontScale } = useWindowDimensions(), { bottom } = useSafeAreaInsets();
  const trip = useTrip();
  const [body, setBody] = useState(0), [low, setLow] = useState(0);
  const want = body && low ? Math.min(body + low + 30, height * (fontScale > 1.4 ? Math.max(most, 0.7) : height < 700 ? most + 0.03 : most)) : 0;
  useEffect(() => { if (want) trip.settle(name, height - want); }, [want, height]);
  const side = Math.max(20, (width - 460) / 2);
  return (
    <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: want || height * 0.44, paddingTop: 30, opacity: want ? 1 : 0 }}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} onContentSizeChange={(_, h) => setBody(h)} contentContainerStyle={{ paddingHorizontal: side, paddingTop: 6, paddingBottom: 12 }}>{children}</ScrollView>
      <View onLayout={(e) => setLow(e.nativeEvent.layout.height)} style={{ paddingHorizontal: side, paddingTop: 6, paddingBottom: Math.max(bottom, 14) + 2, gap: 8 }}>{foot}</View>
    </View>
  );
}

function Back(): ReactElement {
  const nav = useNav(), { top } = useSafeAreaInsets(), [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [s.back, { top: Math.max(top - 6, 6) }, pressed && { opacity: 0.6 }, ring]}>
      <Svg width={12} height={20}><Path d="M10 2L2 10L10 18" stroke={cream} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
    </Pressable>
  );
}

/** The glass as a control: a thumb, a mouse or the arrow keys move what is behind it. */
function Glass({ say, value, axis, onMove, onEnd, onStart, step }: { say: string; value: string; axis: "x" | "y"; onStart?: () => void; onMove: (d: number) => void; onEnd: (d: number, speed: number) => void; step: (by: number) => void }): ReactElement {
  const { width } = useWindowDimensions(), { top } = useSafeAreaInsets(), { room } = useTrip();
  const [focus, ring] = useRing();
  const pan = usePanGesture({
    activeOffsetX: axis === "x" ? [-6, 6] : undefined, activeOffsetY: axis === "y" ? [-6, 6] : undefined,
    onActivate: () => { "worklet"; if (onStart) onStart(); },
    onUpdate: (e) => { "worklet"; onMove(axis === "x" ? e.translationX : e.translationY); },
    onDeactivate: (e) => { "worklet"; onEnd(axis === "x" ? e.translationX : e.translationY, axis === "x" ? e.velocityX : e.velocityY); },
  });
  const place = useAnimatedStyle(() => { const g = glassOf(width, top, room.sheet.value, room.eye.value); return { left: g.x - g.w, top: g.y - g.h, width: g.w * 2, height: g.h * 2 }; });
  return (
    <GestureDetector gesture={pan}>
      <Animated.View {...focus} {...keys({ ArrowRight: () => step(1), ArrowLeft: () => step(-1), ArrowUp: () => step(axis === "y" ? -1 : 1), ArrowDown: () => step(axis === "y" ? 1 : -1) })} tabIndex={0} accessible accessibilityRole="adjustable" accessibilityLabel={say} accessibilityValue={{ text: value }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
        style={[{ position: "absolute", borderRadius: 34 }, ring, ring && { outlineColor: "#ffe9b8" }, place]} />
    </GestureDetector>
  );
}

function Nights(): ReactElement {
  const nav = useNav(), trip = useTrip(), { room, nights, night, way } = trip;
  const { width, height } = useWindowDimensions(), reduced = useReducedMotion();
  const [list, setList] = useState(false);
  const line = LINE[way], n = nights[night], day = dateOf(n.day), count = beds(trip, night), key = `${way} ${n.day}`, told = trip.watched.includes(key);
  const start = useSharedValue(0), last = nights.length - 1;
  const go = (i: number): void => {
    const to = Math.min(last, Math.max(0, i));
    if (to !== night) Haptics.selectionAsync();
    trip.setNight(to);
    room.pos.value = withTiming(to, reduced ? still : { duration: 620, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  };
  const inner = Math.min(width - 40, 460), one = (inner - 4 * 7) / 5, big = height < 700;
  const kept = trip.tickets.map((k, i) => ({ k, i })).filter(({ k }) => !k.off);
  return (
    <View style={{ flex: 1 }}>
      <Glass axis="x" say="Tonight's view. Swipe for the next night" value={`${day.full}. ${n.words}`} step={(by) => go(night + by)}
        onStart={() => { "worklet"; start.value = room.pos.value; }}
        onMove={(d) => { "worklet"; const to = Math.max(-0.0, Math.min(last, start.value - d / (width * 0.8))); room.run.value += (to - room.pos.value) * 500; room.pos.value = to; }}
        onEnd={(d, speed) => { "worklet"; const by = -d / (width * 0.8) - speed / 2600; scheduleOnRN(go, Math.round(start.value) + (Math.abs(by) < 0.16 ? 0 : Math.sign(by) * Math.max(1, Math.round(Math.abs(by))))); }} />
      <Sheet name="nights" most={list ? 0.66 : 0.6} foot={count
        ? <Button label="Choose a bed" onPress={() => { Haptics.selectionAsync(); nav.push("berth"); }} />
        : <Button quiet={told} label={told ? "Stop watching this night" : "Tell me if a bed frees up"} onPress={() => { Haptics.selectionAsync(); trip.watch(key); }} />}>
        <Text style={t.note}>{line.from} {line.leaves} to {line.to} {line.there}</Text>
        <View accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={t.title}>{day.full}</Text>
          <Text style={[t.body, { marginTop: 2 }]}>{count ? `${n.words}. ${count} ${count === 1 ? "bed" : "beds"} left.` : told ? "We will tell you if a bed frees up." : `${n.full}.`}</Text>
        </View>
        {list ? (
          <View accessibilityRole="radiogroup" style={{ marginTop: 12, gap: 6 }}>
            {nights.map((k, i) => {
              const d = dateOf(k.day), c = beds(trip, i);
              return (
                <Choice key={k.day} on={i === night} say={`${d.full}, ${k.words}, ${c ? `${c} beds from ${k.from} euros` : "full"}`} onPress={() => go(i)} style={{ alignItems: "stretch", paddingHorizontal: 12 }}>
                  <View style={{ flexDirection: "row", gap: 12, justifyContent: "space-between" }}>
                    <Text style={[t.strong, { flexShrink: 1 }]}>{d.full}</Text><Text style={t.strong}>{c ? `€${k.from}` : "Full"}</Text>
                  </View>
                  <Text style={[t.note, { color: ink }]}>{k.words}{c ? `, ${c} left` : ""}</Text>
                </Choice>
              );
            })}
          </View>
        ) : (
          <View accessibilityRole="radiogroup" accessibilityLabel="Five nights" style={{ flexDirection: "row", gap: 7, marginTop: big ? 10 : 14 }}>
            {nights.map((k, i) => {
              const d = dateOf(k.day), on = i === night, c = beds(trip, i);
              return (
                <Choice key={k.day} on={on} say={`${d.full}, ${k.words}, ${c ? `from ${k.from} euros` : "full"}`} onPress={() => go(i)} style={{ width: one, paddingHorizontal: 3, paddingVertical: 4, gap: 2 }}>
                  <NightWindow n={k} id={`${way}${i}`} way={way} width={one - 10} />
                  <Text maxFontSizeMultiplier={1.25} style={[t.strong, { fontSize: 14, lineHeight: 18 }]}>{d.short}</Text>
                </Choice>
              );
            })}
          </View>
        )}
        <Quiet label={list ? "Show the five windows" : "Show the nights as a list"} onPress={() => setList(!list)} />
        {kept.map(({ k, i }) => <Stub key={i} ticket={k} onPress={() => { trip.openTicket(i); nav.push("ticket"); }} />)}
      </Sheet>
    </View>
  );
}

function Quiet({ label, onPress, tone = ink }: { label: string; onPress: () => void; tone?: string }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start", borderRadius: 6 }, pressed && { opacity: 0.55 }, ring]}>
      <Text style={[t.body, { color: tone, textDecorationLine: "underline" }]}>{label}</Text>
    </Pressable>
  );
}

/** The ticket you already have. It stays here until you travel. */
function Stub({ ticket, onPress }: { ticket: Ticket; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing(), day = dateOf(ticket.night.day), line = LINE[ticket.way];
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel={`Your ticket, ${day.full}, ${line.from} to ${line.to}, bed ${ticket.bed}. Open it`} onPress={onPress} style={({ pressed }) => [s.stub, pressed && { transform: [{ scale: 0.98 }] }, ring]}>
      <Text style={[t.strong, { flexShrink: 1 }]}>Your ticket, {day.short} {day.date}</Text><Text style={t.note}>{line.from} to {line.to}, bed {ticket.bed}</Text>
      <View style={[s.bite, { left: -9 }]} /><View style={[s.bite, { right: -9 }]} />
    </Pressable>
  );
}

function Berth(): ReactElement {
  const nav = useNav(), trip = useTrip(), { room, free, bed, lost } = trip;
  const { width } = useWindowDimensions(), reduced = useReducedMotion();
  const n = trip.nights[trip.night], day = dateOf(n.day);
  const [busy, setBusy] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);
  // The first free bed at a height. The upper one we show first is the one somebody else is looking at too.
  const firstAt = (tier: number): number | undefined => (tier === 5 ? [4, 2, 1, 6, 5, 3] : [2, 1, 4, 6, 5, 3]).map((c) => c * 10 + tier).find((b) => free(b));
  useEffect(() => { if (!bed) trip.setBed(firstAt(3) ?? firstAt(1) ?? firstAt(5) ?? null); }, []);
  const tier = bed ? tierOf(bed) : TIERS[1];
  const same = lost ? Math.floor(lost / 10) * 10 : 0;
  const near = lost ? [same + 3, same + 1, same + 5, 25, 23, 13, 61, 63, 55].find((b) => free(b)) ?? null : null;
  const choose = (b: number): void => {
    if (busy) return;
    Haptics.selectionAsync();
    if (lost) { // open the curtain again on another bed
      trip.lose(null);
      room.hand.value = 0;
      room.curtain.value = withTiming(0, reduced ? still : { duration: 900, easing: Easing.inOut(Easing.cubic) });
    }
    trip.setBed(b);
  };
  const climb = (by: number): void => { const i = TIERS.indexOf(tier) + by, to = TIERS[i] && firstAt(TIERS[i].n); if (to) choose(to); };
  const go = (): void => {
    if (!bed) return;
    if (lost && near) return choose(near);
    if (bed === RUSH && trip.way === 0) {
      // A hand from outside takes the edge of your curtain and pulls it shut.
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setBusy(true); nav.lock(true);
      room.hand.value = withTiming(1, reduced ? still : { duration: 420, easing: Easing.out(Easing.cubic) });
      room.curtain.value = withDelay(reduced ? 0 : 430, withTiming(0.62, reduced ? still : { duration: 950, easing: Easing.inOut(Easing.cubic) }));
      wait.current = setTimeout(() => { setBusy(false); nav.lock(false); trip.lose(RUSH); }, reduced ? 0 : 1150);
      return;
    }
    trip.hold(); nav.push("pay");
  };
  useEffect(() => { if (trip.screen !== "berth" && room.curtain.value) { room.curtain.value = withTiming(0, still); room.hand.value = 0; if (lost) { trip.lose(null); trip.setBed(null); } } }, [trip.screen]);
  return (
    <View style={{ flex: 1 }}>
      <Glass axis="y" say="The view from this bed. Swipe up or down to change bunk" value={tier.name} step={climb} onMove={() => { "worklet"; }} onEnd={(d) => { "worklet"; if (Math.abs(d) > 24) scheduleOnRN(climb, d > 0 ? -1 : 1); }} />
      <Back />
      <Sheet name="berth" foot={<Button busy={busy} label={lost ? near ? `Take bed ${near} instead` : "Pick another bed" : bed ? `Hold bed ${bed} for ten minutes` : "Choose a bed"} disabled={!bed || (!!lost && !near)} onPress={go} />}>
        <View accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={[t.title, !!lost && { color: bad }]}>{lost ? "Somebody was faster" : "Which bed?"}</Text>
          <Text style={[t.body, { marginTop: 2, minHeight: 44 }]}>{lost ? `Bed ${lost} went a moment ago. ${near ? `${near} is free ${near - same < 10 && near > same ? `in the same compartment, ${tierOf(near).name.toLowerCase()} bunk` : "a few doors along"}.` : ""}` : tier.room}</Text>
        </View>
        <View accessibilityRole="radiogroup" accessibilityLabel="Height" style={{ flexDirection: "row", gap: 7, marginTop: 10 }}>
          {TIERS.map((k, i) => {
            const b = firstAt(k.n), on = !lost && !!bed && k === tier;
            return (
              <Choice key={k.n} on={on} disabled={!b || busy} say={b ? `${k.name} bunk, ${n.from + k.price} euros` : `${k.name} bunk, none left`} onPress={() => b && choose(b)} style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: 58, paddingHorizontal: 6 }}>
                <Svg width={16} height={30}>{[0, 1, 2].map((j) => <Rect key={j} x={1} y={3 + j * 10} width={14} height={j === i ? 6 : 3} rx={1.5} fill={ink} opacity={j === i ? 1 : 0.35} />)}<Path d="M1 1V30M15 1V30" stroke={ink} strokeWidth={1.4} opacity={0.5} /></Svg>
                <View><Text maxFontSizeMultiplier={1.5} style={t.strong}>{k.name}</Text><Text maxFontSizeMultiplier={1.5} style={[t.note, { color: ink }]}>{b ? `€${n.from + k.price}` : "None left"}</Text></View>
              </Choice>
            );
          })}
        </View>
        <Text style={[t.note, { marginTop: 10, marginBottom: 6 }]}>Coach 7. A lit window is a free bed.</Text>
        <Coach width={Math.min(width - 40, 460)} tier={lost ? tierOf(lost).n : tier.n} chosen={lost ? null : bed} free={free} lost={lost} onPick={choose} />
      </Sheet>
    </View>
  );
}

function Pay(): ReactElement {
  const nav = useNav(), trip = useTrip(), { room, refused, card, drink } = trip;
  const { fontScale } = useWindowDimensions(), reduced = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timer.current.forEach(clearTimeout), []);
  const bed = trip.bed ?? 23, n = trip.nights[trip.night], day = dateOf(n.day), price = money(n, bed), over = trip.left === 0 && !busy, knock = LINE[trip.way].knock;
  const pay = (): void => {
    if (over) { Haptics.selectionAsync(); trip.hold(); return; }
    setBusy(true); trip.setRefused(false); nav.lock(true);
    // A real app sends one idempotency key per bed held, so a second try can never pay twice.
    timer.current.push(setTimeout(() => {
      if (card === 0) {
        setBusy(false); nav.lock(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        trip.setRefused(true); trip.setCard(1);
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      room.blind.value = withTiming(1, reduced ? still : { duration: 620, easing: Easing.in(Easing.quad) }); // yours: pull it down
      timer.current.push(setTimeout(() => { nav.lock(false); trip.buy(); nav.finish("ticket"); }, reduced ? 0 : 900));
    }, 1300));
  };
  const row = fontScale > 1.5 ? "column" : "row";
  return (
    <View style={{ flex: 1 }}>
      {busy ? null : <Back />}
      <Sheet name="pay" most={0.62} foot={<>
        <Button busy={busy} label={over ? "Hold it again" : busy ? "Asking your bank" : `Pay €${price} with ${CARDS[card].no}`} onPress={pay} />
        <Text style={[t.note, { textAlign: "center" }]}>This is an example. No money moves.</Text>
      </>}>
        <View accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={[t.title, (over || refused) && { color: bad }]}>{over ? "Your time ran out" : refused ? "The bank said no" : <>Yours for {minutes(trip.left)}</>}</Text>
          <Text style={[t.body, { marginTop: 2 }]}>{over ? `Nothing was charged. Bed ${bed} is still free, and we kept your choices.` : refused ? <>Nothing was charged. The bed is still yours for {minutes(trip.left)}, so try the other card.</> : `Bed ${bed}, ${tierOf(bed).name.toLowerCase()} bunk, ${day.short} ${day.date}. The blind sinks as the time runs.`}</Text>
        </View>
        <Text style={[t.strong, { marginTop: 12, marginBottom: 7 }]}>{drink === "Nothing" ? `Let me sleep, no knock at ${knock}` : `Knock at ${knock} with ${drink.toLowerCase()}`}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Morning drink" style={{ flexDirection: row, gap: 7 }}>
          {(["Coffee", "Tea", "Nothing"] as Drink[]).map((d) => <Choice key={d} on={drink === d} disabled={busy} say={d} onPress={() => { Haptics.selectionAsync(); trip.setDrink(d); }} style={{ flex: row === "row" ? 1 : undefined, minHeight: 46 }}><Text style={t.strong}>{d}</Text></Choice>)}
        </View>
        <View accessibilityRole="radiogroup" accessibilityLabel="Card" style={{ flexDirection: row, gap: 7, marginTop: 9 }}>
          {CARDS.map(({ kind, no }, i) => (
            <Choice key={no} on={card === i} disabled={busy} say={`${kind} card ending ${no}${refused && !i ? ", refused" : ""}`} onPress={() => { Haptics.selectionAsync(); trip.setCard(i); }} style={{ flex: row === "row" ? 1 : undefined, flexDirection: "row", gap: 9, minHeight: 56 }}>
              <Svg width={30} height={21}><Rect x={0.75} y={0.75} width={28.5} height={19.5} rx={3} fill={i ? "#2c5a5c" : "#8a4a2c"} stroke={ink} strokeWidth={1.5} /><Rect x={4} y={6} width={6} height={5} rx={1} fill="#ffd98a" /><Path d="M4 15.500H18" stroke={cream} strokeWidth={1.6} />{refused && !i ? <Path d="M3 19L27 2" stroke={bad} strokeWidth={3} /> : null}</Svg>
              <View style={{ flexShrink: 1 }}><Text style={t.strong}>{no}</Text><Text style={[t.note, { color: refused && !i ? bad : ink }]}>{refused && !i ? "Refused" : kind}</Text></View>
            </Choice>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

function TicketScreen(): ReactElement {
  const { at } = useContext(FlowHost);
  const nav = useNav(), trip = useTrip(), { room } = trip, reduced = useReducedMotion();
  const { width, fontScale } = useWindowDimensions();
  const mine = useRef(trip.open).current, ticket = trip.tickets[mine]; // the one this screen was opened with
  const stops = STOPS[ticket?.way ?? 0], last = stops.length - 1, way = ticket?.way ?? 0, drink = ticket?.drink;
  const [here, setHere] = useState(at === "morning" ? 4 : 0);
  const [minute, setMinute] = useState(stops[at === "morning" ? 4 : 0].min);
  const [asking, setAsking] = useState(false), [playing, setPlaying] = useState(false);
  const start = useSharedValue(0), wake = way ? 3 : 4;
  const track = Math.min(width - 40, 460) - 44;
  // The words follow the window, the lamp goes out while you sleep, and the drink arrives with the knock.
  const seen = (p: number): void => {
    const i = Math.min(last - 1, Math.floor(p)), k = p - i;
    setHere(Math.round(p)); setMinute(Math.round(stops[i].min + (stops[i + 1].min - stops[i].min) * k));
  };
  const lamps = way ? [1, 0.55, 0.4, 0.15, 0] : [1, 0.8, 0.8, 0.4, 0.15, 0];
  useAnimatedReaction(() => Math.round(room.pos.value * 60) / 60, (p, was) => {
    if (p === was || trip.screen !== "ticket" || room.reel.value.length !== lamps.length) return;
    const i = Math.min(last - 1, Math.floor(p));
    room.lamp.value = lamps[i] + (lamps[i + 1] - lamps[i]) * (p - i);
    const cup = Math.min(1, Math.max(0, (p - wake + 0.35) * 4));
    room.coffee.value = drink === "Coffee" ? cup : 0; room.tea.value = drink === "Tea" ? cup : 0;
    scheduleOnRN(seen, p);
  }, [trip.screen, drink]);
  if (!ticket) return <View />;

  const line = LINE[way], day = dateOf(ticket.night.day);
  const stop = (): void => { cancelAnimation(room.pos); setPlaying(false); };
  const go = (i: number): void => { stop(); const to = Math.min(last, Math.max(0, i)); Haptics.selectionAsync(); room.pos.value = withTiming(to, reduced ? still : { duration: 900 + Math.abs(to - room.pos.value) * 260, easing: Easing.inOut(Easing.cubic) }); };
  const play = (): void => {
    if (playing) return stop();
    const from = room.pos.value > last - 0.05 ? 0 : Math.floor(room.pos.value + 0.01);
    if (!from) room.pos.value = 0;
    setPlaying(true);
    room.pos.value = withSequence(...Array.from({ length: last - from }, (_, i) => withDelay(i ? 2100 : 500, withTiming(from + i + 1, { duration: 1700, easing: Easing.inOut(Easing.cubic) }, (done) => { if (done && from + i + 1 === last) scheduleOnRN(setPlaying, false); }))));
  };
  const drag = (px: number): { onStart: () => void; onMove: (d: number) => void; onEnd: (d: number, speed: number) => void } => ({
    onStart: () => { "worklet"; cancelAnimation(room.pos); start.value = room.pos.value; scheduleOnRN(setPlaying, false); },
    onMove: (d) => { "worklet"; const to = Math.max(0, Math.min(last, start.value + d * px)); room.run.value += (to - room.pos.value) * 900; room.pos.value = to; },
    onEnd: (_, speed) => { "worklet"; const to = Math.max(0, Math.min(last, Math.round(room.pos.value + speed * px * 0.12))); room.pos.value = withSpring(to, { dampingRatio: 1, duration: 700 }); },
  });
  return (
    <View style={{ flex: 1 }}>
      <Glass axis="x" say="The night from your pillow. Drag through it" value={`${clock(minute)}, ${stops[here]?.name}. ${stops[here]?.words}`} step={(by) => go(here + by)} {...drag(-1 / (width * 0.8))} />
      {trip.visiting ? <Back /> : null}{/* right after paying there is nothing to go back to */}
      <Sheet name="ticket" most={0.53} foot={null}>
        <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <View accessible accessibilityRole="header" style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 10 }}><Text maxFontSizeMultiplier={1.4} style={[t.title, { minWidth: 80 }]}>{clock(minute)}</Text><Text maxFontSizeMultiplier={1.4} style={t.title}>{stops[here]?.name}</Text></View>
            <Text style={t.body}>{here === wake && drink !== "Nothing" ? `A knock, and your ${drink?.toLowerCase()} is on the sill.` : stops[here]?.words}</Text>
          </View>
          {reduced ? null : <Play on={playing} onPress={play} />}
        </View>
        <Track stops={stops} width={track} here={here} go={go} drag={drag(1 / (track / last))} />
        <View style={[s.ticket, ticket.off && { opacity: 0.75 }]}>
          <Text style={[t.note, { marginBottom: 3 }]}>{spanOf(ticket.night.day)}</Text>
          <View style={{ flexDirection: fontScale > 1.5 ? "column" : "row", gap: 12, justifyContent: "space-between" }}>
            <View accessible style={{ flexShrink: 1 }}><Text maxFontSizeMultiplier={1.4} style={s.city}>{line.from}</Text><Text style={t.strong}>{line.leaves}, platform {line.platform}</Text></View>
            <View accessible style={{ flexShrink: 1, alignItems: fontScale > 1.5 ? "flex-start" : "flex-end" }}><Text maxFontSizeMultiplier={1.4} style={s.city}>{line.to}</Text><Text style={t.strong}>{line.there}</Text></View>
          </View>
          <View style={s.tear}><View style={[s.bite, { left: -27, top: -8, marginTop: 0 }]} /><View style={[s.bite, { right: -27, top: -8, marginTop: 0 }]} /></View>
          <Text style={t.strong}>Coach 7, bed {ticket.bed}, {tierOf(ticket.bed).name.toLowerCase()} bunk</Text>
          <Text style={[t.note, { marginTop: 2, minHeight: 40 }]}>{ticket.drink === "Nothing" ? "No knock, sleep on." : `${ticket.drink} at ${line.knock}.`} Paid €{ticket.price} with {ticket.card}. The conductor finds you by your bed.</Text>
          {ticket.off ? <View pointerEvents="none" style={s.void}><Text maxFontSizeMultiplier={1.2} style={s.voidText}>Cancelled</Text></View> : null}
        </View>
        <View style={{ marginTop: 14, gap: 8 }}>
          {ticket.off ? <>
            <Text accessibilityLiveRegion="polite" style={t.body}>€{ticket.price} goes back to card {ticket.card} within three days.</Text>
            <Button label="Pick another night" onPress={() => { trip.setNight(0); trip.setBed(null); nav.finish("nights"); }} />
          </> : asking ? <>
            <Text accessibilityLiveRegion="polite" style={t.body}>Give bed {ticket.bed} back? You get the whole €{ticket.price}.</Text>
            <Button label={`Cancel and refund €${ticket.price}`} onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); trip.cancel(mine); setAsking(false); }} />
            <Button quiet label="Keep my bed" onPress={() => setAsking(false)} />
          </> : <>
            {trip.tickets.some((k) => !k.off && k.way !== way) ? <Button quiet label="All nights" onPress={() => nav.finish("nights")} /> : <Button quiet label="Book the way back" onPress={() => { trip.turnRound(); nav.finish("nights"); }} />}
            <Quiet label={`Cancel this bed, free until ${dateOf(ticket.night.day - 1).name}`} onPress={() => setAsking(true)} />
          </>}
        </View>
      </Sheet>
    </View>
  );
}
function Play({ on, onPress }: { on: boolean; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel={on ? "Stop" : "Play the night"} onPress={onPress} style={({ pressed }) => [s.play, pressed && { transform: [{ scale: 0.94 }] }, ring]}>
      <Svg width={18} height={18}>{on ? <Path d="M4 2H7.500V16H4ZM10.500 2H14V16H10.500Z" fill={cream} /> : <Path d="M4 1.500L16 9L4 16.500Z" fill={cream} />}</Svg>
    </Pressable>
  );
}

/** The line on the map, with your coach on it. */
function Track({ stops, width, here, go, drag }: { stops: { min: number; name: string }[]; width: number; here: number; go: (i: number) => void; drag: { onStart: () => void; onMove: (d: number) => void; onEnd: (d: number, speed: number) => void } }): ReactElement {
  const { room } = useTrip(), last = stops.length - 1, step = width / last;
  const pan = usePanGesture({ activeOffsetX: [-3, 3], onActivate: () => { "worklet"; drag.onStart(); }, onUpdate: (e) => { "worklet"; drag.onMove(e.translationX); }, onDeactivate: (e) => { "worklet"; drag.onEnd(e.translationX, e.velocityX); } });
  const coach = useAnimatedStyle(() => ({ transform: [{ translateX: Math.max(0, Math.min(last, room.pos.value)) * step }] }));
  return (
    <GestureDetector gesture={pan}>
      <View style={{ height: 58, marginTop: 4, width: width + 44 }}>
        <Svg width={width + 44} height={58} style={StyleSheet.absoluteFill}>
          <Path d={`M22 27H${22 + width}`} stroke={ink} strokeWidth={3} />{Array.from({ length: Math.floor(width / 9) }, (_, i) => <Path key={i} d={`M${24 + i * 9} 32V36`} stroke={ink} strokeWidth={2} opacity={0.45} />)}
          {stops.map((k, i) => <Circle key={k.min} cx={22 + i * step} cy={27} r={6} fill={i === here ? amber : paper} stroke={ink} strokeWidth={2.4} />)}
        </Svg>
        {stops.map((k, i) => <Halt key={k.min} name={`${clock(k.min)}, ${k.name}`} x={i * step} on={i === here} time={clock(k.min)} onPress={() => go(i)} />)}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, top: 4 }, coach]}>
          <Svg width={44} height={26}><Path d="M3 8C3 3 6 2 10 2H34C38 2 41 3 41 8V18H3Z" fill={deep} /><Path d="M3 13.500H41V16H3Z" fill={amber} />{[8, 18.500, 29].map((x) => <Rect key={x} x={x} y={5.500} width={7} height={5.500} rx={1.500} fill="#ffe0a0" />)}<Circle cx={12} cy={20} r={3.600} fill={ink} /><Circle cx={32} cy={20} r={3.600} fill={ink} /></Svg>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
function Halt({ name, x, on, time, onPress }: { name: string; x: number; on: boolean; time: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel={`Go to ${name}`} accessibilityState={{ selected: on }} onPress={onPress} style={[{ position: "absolute", left: x - 2, top: 2, width: 48, height: 56, alignItems: "center", justifyContent: "flex-end", borderRadius: 8 }, ring]}>
      <Text maxFontSizeMultiplier={1.15} style={[t.note, { fontSize: 13, lineHeight: 17, color: on ? ink : soft }, on && { fontFamily: "BedHead" }]}>{time}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  back: { position: "absolute", left: 10, width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: "#0b1024c4", paddingRight: 3 },
  from: { fontFamily: "Bed", fontSize: 14, lineHeight: 16, color: soft },
  price: { fontFamily: "BedHead", fontSize: 27, lineHeight: 31, color: ink },
  plate: { position: "absolute", left: 0, top: 0, minWidth: 44, height: 27, borderRadius: 5, backgroundColor: "#f3ead4", borderWidth: 2, borderColor: "#23304a", alignItems: "center", justifyContent: "center", paddingHorizontal: 7 },
  plateText: { fontFamily: "BedHead", fontSize: 17, lineHeight: 21, color: "#23304a" },
  stub: { backgroundColor: paper, borderRadius: 4, paddingHorizontal: 20, paddingVertical: 10, minHeight: 58, justifyContent: "center", marginTop: 2, overflow: "hidden", shadowColor: "#2a1d08", shadowOpacity: 0.25, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  bite: { position: "absolute", top: "50%", marginTop: -9, width: 18, height: 18, borderRadius: 9, backgroundColor: "#ded3bd" },
  ticket: { marginTop: 8, backgroundColor: paper, borderRadius: 5, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 12, shadowColor: "#2a1d08", shadowOpacity: 0.3, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  city: { fontFamily: "BedHead", fontSize: 22, lineHeight: 27, color: ink, letterSpacing: -0.3 },
  tear: { borderBottomWidth: 2, borderStyle: "dashed", borderColor: "#171d3866", marginVertical: 11 },
  void: { position: "absolute", left: 0, right: 0, top: 26, alignItems: "center", transform: [{ rotate: "-7deg" }] },
  voidText: { fontFamily: "BedHead", fontSize: 30, lineHeight: 36, color: bad, borderWidth: 4, borderColor: bad, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 2, backgroundColor: "#fffaf0d0" },
  play: { width: 50, height: 50, borderRadius: 25, backgroundColor: deep, alignItems: "center", justifyContent: "center", paddingLeft: 2 },
});
