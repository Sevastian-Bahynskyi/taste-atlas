// Book a bed on a night train. The carriage is the picker: you light the berth you want. A hold runs while you pay, so the
// screen can say what a refusal costs you (nothing) and how long the berth is still yours.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactElement, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Easing, FadeIn, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-night-berth",
  name: "A bed on the night train",
  job: "Browse, choose, pay, keep the ticket",
  feel: "Light a berth in a drawn sleeping car, pay while it is held for you, and watch every other lamp go out",
  when: "booking something scarce with a place in space: a seat, a table, a cabin, a slot",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "nights", name: "Pick a night" },
    { id: "berth", name: "Light a berth" },
    { id: "pay", name: "Pay while it is held" },
    { id: "ticket", name: "One lamp left on" },
  ],
  states: [
    { id: "taken", name: "Someone was faster" },
    { id: "declined", name: "Card refused" },
    { id: "expired", name: "The hold ran out" },
  ],
};

const wine = "#2a0c14", raised = "#40161f", line = "#fbe6c82b", cream = "#fbe6c8", soft = "#dcb9a4", lamp = "#ffc64d", bad = "#ffab97";
const TIERS = [{ n: 5, name: "Upper", price: 5, room: "86 cm to the roof, ladder up" }, { n: 3, name: "Middle", price: 0, room: "74 cm of headroom, folds up by day" }, { n: 1, name: "Lower", price: 15, room: "92 cm of headroom, you can sit up" }];
// Every number on every screen comes from this list: what is taken, and what the cheapest berth costs that night.
const NIGHTS: { day: string; date: string; from: number; taken: number[] }[] = [
  { day: "Fri", date: "15 Jan", from: 79, taken: [15, 11, 21, 33, 35, 31, 43, 53, 51, 65] },
  { day: "Sat", date: "16 Jan", from: 94, taken: [11, 15, 21, 23, 25, 31, 33, 35, 41, 43, 45, 51, 53, 55, 61, 65] },
  { day: "Sun", date: "17 Jan", from: 0, taken: [11, 13, 15, 21, 23, 25, 31, 33, 35, 41, 43, 45, 51, 53, 55, 61, 63, 65] },
  { day: "Mon", date: "18 Jan", from: 64, taken: [21, 33, 51, 65] },
  { day: "Tue", date: "19 Jan", from: 64, taken: [31] },
];
const RUSH = 45; // the berth somebody else books while you look at it
const HOLD = 600;
const tierOf = (berth: number) => TIERS.find((t) => t.n === berth % 10) ?? TIERS[1];
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const costs = (night: number, berth: number): number => NIGHTS[night].from + tierOf(berth).price;

type Trip = {
  night: number; setNight: (n: number) => void; berth: number | null; setBerth: (n: number | null) => void; gone: number[]; lose: (n: number) => void;
  left: number; hold: () => void; card: number; setCard: (n: number) => void; refused: boolean; setRefused: (b: boolean) => void; back: boolean; turnRound: () => void;
};
const TripContext = createContext<Trip>(null!);
const useTrip = (): Trip => useContext(TripContext);

export default function NightBerth(): ReactElement | null {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Berth: require("../kit/fonts/SofiaSansExtraCondensed-Black.ttf") });
  const [night, setNight] = useState(0);
  const [berth, setBerth] = useState<number | null>(at === "taken" ? null : at && at !== "nights" ? 23 : null);
  const [gone, setGone] = useState<number[]>(at === "taken" ? [RUSH] : []);
  const [until, setUntil] = useState(() => Date.now() + (at === "expired" ? 0 : HOLD * 1000));
  const [left, setLeft] = useState(at === "expired" ? 0 : HOLD);
  const [card, setCard] = useState(0);
  const [refused, setRefused] = useState(at === "declined");
  const [back, setBack] = useState(false);
  // Counted from the clock, not from ticks: a phone in a pocket stops timers.
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, Math.round((until - Date.now()) / 1000))), 500);
    return () => clearInterval(t);
  }, [until]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: wine }} />;
  const trail = !at || at === "nights" ? ["nights"] : at === "berth" || at === "taken" ? ["nights", "berth"] : at === "ticket" ? ["ticket"] : ["nights", "berth", "pay"];
  return (
    <TripContext.Provider value={{
      night, setNight, berth, setBerth, gone, lose: (n) => setGone((g) => [...g, n]), left, card, setCard, refused, setRefused, back,
      hold: () => { setUntil(Date.now() + HOLD * 1000); setLeft(HOLD); },
      turnRound: () => { setBack(!back); setBerth(null); setGone([]); setRefused(false); setCard(0); },
    }}>
      <FlowStack background={wine} trail={trail} screens={{ nights: Nights, berth: Berth, pay: Pay, ticket: Ticket }} />
    </TripContext.Provider>
  );
}

function Nights(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const trip = useTrip();
  const { width } = useWindowDimensions();
  const big = { fontSize: width * 0.18, lineHeight: width * 0.158 }; // Copenhagen fills the line on every phone
  const [watch, setWatch] = useState(false);
  const cities = trip.back ? ["Basel", "Copenhagen"] : ["Copenhagen", "Basel"];
  return (
    <ScrollView contentContainerStyle={{ paddingTop: top + 12, paddingBottom: bottom + 24 }}>
      <Text style={[s.note, { textAlign: "right", paddingHorizontal: 22 }]}>Vesper Line 471</Text>
      <View accessible accessibilityRole="header" accessibilityLabel={`${cities[0]} 18:45 to ${cities[1]} 08:31`} style={{ paddingHorizontal: 22, marginTop: 26 }}>
        <Text maxFontSizeMultiplier={1} style={[s.city, big]}>{cities[0]}</Text>
        <Text maxFontSizeMultiplier={1} style={[s.city, big, { color: lamp }]}>{cities[1]}</Text>
        <Text style={[s.body, { marginTop: 10 }]}>Leaves 18:45. Coffee at 07:15, there at 08:31.</Text>
      </View>
      <Passing />
      <View style={{ paddingHorizontal: 22 }}>
        {NIGHTS.map(({ day, date, from: price, taken }, i) => {
          const beds = 18 - taken.length;
          return <Pressable key={date} accessibilityRole="button" accessibilityLabel={beds ? `${day} ${date}, from ${price} euros, ${beds} berths left` : `${day} ${date}, full. ${watch ? "We will tell you" : "Tell me if a berth frees up"}`}
            onPress={() => {
              if (!beds) { Haptics.selectionAsync(); setWatch(!watch); return; }
              if (i !== trip.night) trip.setBerth(null);
              trip.setNight(i); nav.push("berth");
            }} style={({ pressed }) => [s.night, pressed && { backgroundColor: raised }]}>
            <Text maxFontSizeMultiplier={1.4} style={[s.day, !beds && { color: soft }]}>{day}  {date}</Text>
            {beds ? (
              <View style={{ alignItems: "flex-end" }}>
                <Text style={s.price}>from €{price}</Text>
                <Text style={s.note}>{beds} berths left</Text>
              </View>
            ) : (
              <View style={{ alignItems: "flex-end", flexShrink: 1 }}>
                <Text style={[s.price, { color: soft }]}>Full</Text>
                <Text style={[s.note, { color: cream, textDecorationLine: watch ? "none" : "underline", textAlign: "right" }]}>{watch ? "We'll tell you if one frees up" : "Tell me if one frees up"}</Text>
              </View>
            )}
          </Pressable>;
        })}
      </View>
    </ScrollView>
  );
}

/** The train itself, going past under the city names. */
function Passing(): ReactElement {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const x = useSharedValue(0.24);
  useEffect(() => {
    if (reduced) return;
    x.value = withTiming(1, { duration: 20000, easing: Easing.linear }, (done) => {
      if (!done) return;
      x.value = 0;
      x.value = withRepeat(withTiming(1, { duration: 26000, easing: Easing.linear }), -1);
    });
    return () => cancelAnimation(x);
  }, [reduced]);
  const w = 1040;
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: reduced ? -40 : width - x.value * (width + w) }] }));
  const lit = [0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1];
  return (
    <View style={{ height: 92, marginTop: 24, marginBottom: 6, overflow: "hidden", borderBottomWidth: 2, borderColor: cream }}>
      <Animated.View style={[{ position: "absolute", bottom: 0 }, move]}>
        <Svg width={w} height={60}>
          <Path d="M0 54V24C0 14 14 8 34 8H1006C1026 8 1040 14 1040 24V54Z" fill={raised} />
          {lit.map((on, i) => <Rect key={i} x={28 + i * 48} y={18} width={34} height={16} rx={4} fill={on ? lamp : "#22080f"} />)}
          {[250, 516, 780].map((gap) => <Rect key={gap} x={gap} y={8} width={6} height={46} fill={wine} />)}
        </Svg>
      </Animated.View>
    </View>
  );
}

function Berth(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const trip = useTrip();
  const short = useWindowDimensions().height < 720;
  const car = useRef<ComponentRef<typeof ScrollView>>(null);
  const [late, setLate] = useState(useContext(FlowHost).at === "taken");
  const free = (n: number): boolean => !NIGHTS[trip.night].taken.includes(n) && !trip.gone.includes(n);
  const choose = (n: number, scroll = false): void => {
    Haptics.selectionAsync();
    trip.setBerth(n);
    setLate(false);
    if (scroll) car.current?.scrollTo({ x: (Math.floor(n / 10) - 1) * 126 - 60, animated: true });
  };
  useEffect(() => { if (late) car.current?.scrollTo({ x: 320, animated: false }); }, []);
  const go = (): void => {
    if (!trip.berth) return;
    if (trip.berth === RUSH) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      trip.lose(RUSH); trip.setBerth(null); setLate(true);
      return;
    }
    trip.hold();
    nav.push("pay");
  };
  const { day, date } = NIGHTS[trip.night];
  const t = trip.berth ? tierOf(trip.berth) : null;
  const next = [41, 43, 55, 25, 65, 13, 61].find(free) ?? 41; // what to offer when the rush berth goes: the same compartment first
  return (
    <View style={{ flex: 1 }}>
      <Bar title={`${day} ${date}, coach 7`} top={top} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingBottom: 12 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.25} style={[s.title, { paddingHorizontal: 22 }]}>Where will{"\n"}you sleep?</Text>
        <ScrollView ref={car} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22 }} style={{ flexGrow: 0, marginVertical: short ? 10 : 16 }}>
          <Carriage bunk={short ? 60 : 76} night={trip.night} chosen={trip.berth} free={free} onPress={choose} />
        </ScrollView>
        <View style={{ paddingHorizontal: 22, flexDirection: "row", gap: 8 }}>
          {TIERS.map((tier) => {
            const first = [2, 1, 4, 6, 5, 3].map((c) => c * 10 + tier.n).find((n) => free(n) && n !== RUSH);
            const on = t?.n === tier.n;
            return (
              <Pressable key={tier.n} accessibilityRole="button" accessibilityState={{ selected: on }} disabled={!first} accessibilityLabel={first ? `${tier.name}, ${costs(trip.night, first)} euros. Lights the first free one` : `${tier.name}, none left`} onPress={() => first && choose(first, true)}
                style={({ pressed }) => [s.tier, on && { backgroundColor: cream }, pressed && { opacity: 0.7 }]}>
                <Text style={[s.strong, on && { color: wine }]}>{tier.name}</Text><Text style={[s.note, on && { color: wine }]}>{first ? `€${costs(trip.night, first)}` : "None left"}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[s.foot, { paddingBottom: Math.max(bottom, 12) + 4 }]}>
        <View accessibilityLiveRegion="polite" style={{ minHeight: 48 }}>
          {late ? (
            <><Text style={[s.strong, { color: bad }]}>Someone took berth 45 just before you</Text><Text style={s.note}>{next} is still free{next < 50 && next > 40 ? " in the same compartment" : ""}, {tierOf(next).name.toLowerCase()} bunk. Or light another.</Text></>
          ) : t ? (
            <><Text style={s.strong}>Berth {trip.berth}, {t.name.toLowerCase()}, €{costs(trip.night, trip.berth ?? next)}</Text><Text style={s.note}>{t.room}. Head by the window.</Text></>
          ) : (
            <><Text style={s.strong}>Lit windows are free</Text><Text style={s.note}>Tap one, or choose a height above.</Text></>
          )}
        </View>
        <Button label={late ? `Take ${next} instead` : trip.berth ? `Hold berth ${trip.berth}` : "Choose a berth"} disabled={!trip.berth && !late} onPress={late ? () => choose(next, true) : go} />
      </View>
    </View>
  );
}

/** Six compartments, three bunks each. Lit: free. Dark with a blanket: somebody is asleep there. */
function Carriage({ bunk, night, chosen, free, onPress }: { bunk: number; night: number; chosen: number | null; free: (n: number) => boolean; onPress: (n: number) => void }): ReactElement {
  return (
    <View>
      <View style={s.body3d}>
        {[1, 2, 3, 4, 5, 6].map((c) => (
          <View key={c} style={{ gap: 8 }}>
            {TIERS.map((t) => {
              const n = c * 10 + t.n, open = free(n), on = chosen === n;
              return (
                <Pressable key={n} disabled={!open} onPress={() => onPress(n)} accessibilityRole="button" accessibilityState={{ selected: on, disabled: !open }}
                  accessibilityLabel={`Berth ${n}, ${t.name.toLowerCase()}, ${open ? `${costs(night, n)} euros` : "taken"}`}
                  style={({ pressed }) => [s.bunk, { height: bunk, backgroundColor: on ? lamp : open ? "#8f4a2c" : "#22080f" }, pressed && { backgroundColor: "#b9683a" }]}>
                  {open ? <Text maxFontSizeMultiplier={1.2} style={[s.bunkNo, on && { color: wine }]}>{n}</Text> : null}
                  {on || !open ? <Sleeper on={on} height={bunk * 0.5} /> : <Svg width={118} height={16} style={s.mattress}><Rect x={8} y={4} width={102} height={7} rx={3.5} fill={cream} opacity={0.55} /></Svg>}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <Svg width={798} height={26}>
        <Rect x={30} y={0} width={738} height={5} fill={raised} />
        {[84, 132, 666, 714].map((x) => <Circle key={x} cx={x} cy={11} r={12} fill={raised} stroke={wine} strokeWidth={3} />)}
      </Svg>
    </View>
  );
}

function Sleeper({ on, height }: { on: boolean; height: number }): ReactElement {
  const skin = on ? wine : "#70303d", blanket = on ? "#d9482b" : "#57202a";
  return (
    <Animated.View entering={on ? FadeIn.duration(180) : undefined} style={s.mattress}>
      <Svg width={118} height={height} viewBox="0 0 118 38" preserveAspectRatio="none">
        <Rect x={8} y={26} width={102} height={7} rx={3.5} fill={on ? wine : "#3a131b"} />
        <Circle cx={22} cy={18} r={8} fill={skin} />
        <Path d="M32 26C32 14 44 10 58 12C70 13 74 7 86 9C98 11 104 18 106 26Z" fill={blanket} />
      </Svg>
    </Animated.View>
  );
}

const CARDS = [["Debit card ·· 4417", "Expires 01/27"], ["Credit card ·· 0932", "Expires 08/29"]];
function Pay(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const trip = useTrip();
  const [busy, setBusy] = useState(false);
  const [drink, setDrink] = useState("Coffee");
  const page = useRef<ComponentRef<typeof ScrollView>>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (trip.refused) page.current?.scrollToEnd({ animated: true }); }, [trip.refused]); // the other card, in view
  const berth = trip.berth ?? 23, t = tierOf(berth), price = costs(trip.night, berth), { day, date } = NIGHTS[trip.night], over = trip.left === 0 && !busy;
  const pay = (): void => {
    if (over) { trip.hold(); return; }
    setBusy(true); trip.setRefused(false); nav.lock(true);
    // A real app sends one idempotency key per berth held, so a retry can never pay twice.
    timer.current = setTimeout(() => {
      setBusy(false); nav.lock(false);
      if (trip.card === 0) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); trip.setRefused(true); return; }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      nav.finish("ticket");
    }, 1500);
  };
  return (
    <View style={{ flex: 1 }}>
      <Bar title="Your night" top={top} />
      <ScrollView ref={page} contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 24 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.25} style={s.title}>Berth {berth},{"\n"}{day} {date}</Text>
        <Text style={[s.body, { marginTop: 8 }]}>{t.name} bunk, coach 7. Sheets, a towel and water are on the bed.</Text>
        <Lamps berth={berth} night={trip.night} />
        <View style={s.rule} />
        <Text style={s.strong}>Knock at 07:15 with</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {["Coffee", "Tea", "Nothing"].map((d) => (
            <Pressable key={d} accessibilityRole="radio" accessibilityState={{ checked: drink === d }} onPress={() => { Haptics.selectionAsync(); setDrink(d); }} style={[s.chip, drink === d && { backgroundColor: cream }]}>
              <Text style={[s.strong, drink === d && { color: wine }]}>{d}</Text>
            </Pressable>
          ))}
        </View>
        <View style={s.rule} />
        <Text style={s.strong}>Pay with</Text>
        <View accessibilityRole="radiogroup" style={{ marginTop: 4 }}>
          {CARDS.map(([name, note], i) => (
            <Pressable key={name} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: trip.card === i }} onPress={() => { Haptics.selectionAsync(); trip.setCard(i); }} style={s.card}>
              <Svg width={24} height={24}><Circle cx={12} cy={12} r={10} stroke={trip.card === i ? lamp : soft} strokeWidth={2} fill="none" />{trip.card === i ? <Circle cx={12} cy={12} r={5.5} fill={lamp} /> : null}</Svg>
              <View style={{ flex: 1 }}>
                <Text style={s.body}>{name}</Text>
                <Text style={[s.note, trip.refused && !i && { color: bad }]}>{trip.refused && !i ? "Your bank said no" : note}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[s.foot, { paddingBottom: Math.max(bottom, 12) + 4 }]}>
        <View accessibilityLiveRegion="polite">
          {over ? <><Text style={[s.strong, { color: bad }]}>The ten minutes are up</Text><Text style={s.note}>Berth {berth} is still free. Nothing you chose is lost.</Text></>
            : trip.refused ? <><Text style={[s.strong, !trip.card && { color: bad }]}>{trip.card ? "Nothing was charged" : "Card 4417 was refused, nothing charged"}</Text><Text style={s.note}>{trip.card ? "Ready to try the credit card." : "Try the other one."} The berth is yours for {clock(trip.left)}.</Text></>
              : <Text style={s.note}>Held for you for <Text style={{ color: cream, fontVariant: ["tabular-nums"], fontWeight: "600" }}>{clock(trip.left)}</Text>. Free to cancel until the day before.</Text>}
        </View>
        <Button busy={busy} label={over ? "Hold it again" : busy ? "Asking your bank" : `Pay €${price}`} onPress={pay} />
      </View>
    </View>
  );
}

function Ticket(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const trip = useTrip();
  const [wake, setWake] = useState(true);
  const berth = trip.berth ?? 23, { day, date } = NIGHTS[trip.night];
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top + 12, paddingBottom: Math.max(bottom, 12) + 4, paddingHorizontal: 22 }}>
      <Text style={[s.note, { textAlign: "right" }]}>Paid, €{costs(trip.night, berth)}</Text>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.25} style={[s.title, { marginTop: 20 }]}>Sleep well,{"\n"}see you {day}</Text>
      <Lamps berth={berth} night={trip.night} out />
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 30, rowGap: 14, marginTop: 24 }}>
        {[["Coach", "7"], ["Berth", String(berth)], ["Platform", "5"], ["Leaves", "18:45"]].map(([k, v]) => (
          <View key={k} accessible><Text style={s.note}>{k}</Text><Text maxFontSizeMultiplier={1.3} style={s.fact}>{v}</Text></View>
        ))}
      </View>
      <Text style={[s.note, { marginTop: 14 }]}>{date}, reference VL 7K2 M4. The conductor finds you by berth, no code to show.</Text>
      <View style={{ flex: 1, minHeight: 20 }} />
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: wake }} onPress={() => { Haptics.selectionAsync(); setWake(!wake); }} style={[s.card, { borderTopWidth: 1, marginBottom: 14 }]}>
        <View style={{ flex: 1 }}><Text style={s.strong}>{wake ? "A knock at 07:15" : "No knock"}</Text><Text style={s.note}>{wake ? "An hour and a quarter before you arrive" : "The train still stops at 08:31"}</Text></View>
        <View style={[s.track, wake && { backgroundColor: lamp }]}><View style={[s.thumb, wake && { marginLeft: 20, backgroundColor: wine }]} /></View>
      </Pressable>
      <Button quiet label="Book the way back" onPress={() => { trip.turnRound(); nav.finish("nights"); }} />
    </ScrollView>
  );
}

/** The coach from outside, small. While you pay the free berths still glow; on the ticket they go out and yours stays on. */
function Lamps({ berth, night, out }: { berth: number; night: number; out?: boolean }): ReactElement {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const glow = useSharedValue(out && reduced ? 0 : 1);
  useEffect(() => { if (out && !reduced) glow.value = withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) }); }, []);
  const dim = useAnimatedStyle(() => ({ opacity: glow.value }));
  const w = (width - 44 - 16) / 6 - 6;
  return (
    <View accessible accessibilityLabel={`Coach 7, berth ${berth} is lit`} style={{ marginTop: 20, padding: 8, backgroundColor: raised, borderRadius: 22, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, borderCurve: "continuous" }}>
      {TIERS.map((tier) => (
        <View key={tier.n} style={{ flexDirection: "row" }}>
          {[1, 2, 3, 4, 5, 6].map((c) => {
            const n = c * 10 + tier.n, mine = n === berth;
            return (
              <View key={c} style={{ margin: 3, width: w, height: w * (out ? 0.92 : 0.42), borderRadius: 7, backgroundColor: mine ? lamp : "#22080f", overflow: "hidden" }}>
                {mine || NIGHTS[night].taken.includes(n) ? null : <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#8f4a2c" }, dim]} />}
                {mine && out ? <View style={{ position: "absolute", bottom: 3, left: 0 }}><Svg width={w} height={w * 0.32} viewBox="0 0 118 38"><Path d="M8 26h102v7H8z" fill={wine} /><Circle cx={22} cy={18} r={8} fill={wine} /><Path d="M32 26C32 14 44 10 58 12C70 13 74 7 86 9C98 11 104 18 106 26Z" fill="#d9482b" /></Svg></View> : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Bar({ title, top }: { title: string; top: number }): ReactElement {
  const nav = useNav();
  return (
    <View style={{ paddingTop: top + 4, paddingHorizontal: 10, minHeight: top + 52, flexDirection: "row", alignItems: "center" }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [s.back, pressed && { opacity: 0.5 }]}>
        <Svg width={12} height={20}><Path d="M10 2L2 10L10 18" stroke={cream} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
      </Pressable>
      <Text style={[s.note, { flex: 1, textAlign: "center", marginRight: 48 }]}>{title}</Text>
    </View>
  );
}

function Button({ label, onPress, disabled, busy, quiet }: { label: ReactNode; onPress: () => void; disabled?: boolean; busy?: boolean; quiet?: boolean }): ReactElement {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled, busy: !!busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [s.button, quiet && { backgroundColor: raised }, (disabled || busy) && { backgroundColor: raised }, pressed && { transform: [{ scale: 0.98 }] }]}>
      <Text maxFontSizeMultiplier={1.6} style={[s.buttonText, (quiet || busy) && { color: cream }, disabled && { color: soft }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  city: { fontFamily: "Berth", fontSize: 82, lineHeight: 72, color: cream, textTransform: "uppercase" },
  title: { fontFamily: "Berth", fontSize: 54, lineHeight: 49, color: cream, textTransform: "uppercase" },
  day: { fontFamily: "Berth", fontSize: 32, lineHeight: 36, color: cream, flexShrink: 1 },
  fact: { fontFamily: "Berth", fontSize: 42, lineHeight: 42, color: cream },
  price: { fontSize: 17, fontWeight: "600", color: cream, fontVariant: ["tabular-nums"] },
  strong: { fontSize: 17, lineHeight: 23, fontWeight: "600", color: cream },
  body: { fontSize: 17, lineHeight: 24, color: cream },
  note: { fontSize: 15, lineHeight: 21, color: soft },
  night: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 14, paddingVertical: 14, paddingHorizontal: 22, marginHorizontal: -22, borderBottomWidth: 1, borderColor: line, minHeight: 74 },
  rule: { height: 1, backgroundColor: line, marginVertical: 22 },
  chip: { minHeight: 46, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderCurve: "continuous", backgroundColor: raised, flexDirection: "row", gap: 8, alignItems: "center" },
  tier: { flex: 1, minHeight: 58, padding: 10, borderRadius: 12, borderCurve: "continuous", backgroundColor: raised, justifyContent: "center" },
  foot: { paddingHorizontal: 22, paddingTop: 14, gap: 14, borderTopWidth: 1, borderColor: line },
  body3d: { flexDirection: "row", gap: 8, backgroundColor: raised, borderRadius: 34, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, borderCurve: "continuous", paddingVertical: 22, paddingHorizontal: 24 },
  bunk: { width: 118, borderRadius: 12, borderCurve: "continuous", overflow: "hidden" },
  bunkNo: { fontFamily: "Berth", fontSize: 28, lineHeight: 30, color: cream, position: "absolute", left: 12, top: 5 },
  mattress: { position: "absolute", left: 0, bottom: 4 },
  card: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 66, paddingVertical: 10, borderBottomWidth: 1, borderColor: line },
  track: { width: 52, height: 32, borderRadius: 16, backgroundColor: "#6b3340", padding: 3 },
  thumb: { width: 26, height: 26, borderRadius: 13, backgroundColor: cream },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: { minHeight: 56, borderRadius: 16, borderCurve: "continuous", backgroundColor: lamp, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, paddingVertical: 12 },
  buttonText: { fontSize: 18, fontWeight: "700", color: wine, textAlign: "center" },
});
