// Change or leave a membership without a fight. Every hold on the wall is a visit this month, so a freeze, a swap and a cancel
// are seen on the wall before they are read. Each choice says its date and its amount, and each one can be taken back.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-off-the-wall",
  name: "Leaving the climbing hall",
  job: "Change, pause or cancel a subscription",
  feel: "Your visits hang on the wall as holds. Freeze and they frost over, cancel and they drop off, change your mind and they bolt back on",
  when: "managing anything that renews. The honest version: what stops, on which day, for how much, and how to undo it",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "plan", name: "What you have" },
    { id: "swap", name: "What would cost less" },
    { id: "freeze", name: "Pause from a sheet" },
    { id: "leave", name: "What stops, and when" },
    { id: "left", name: "Done, with a way back" },
  ],
  states: [
    { id: "failed", name: "The hall didn't answer", after: "leave" },
    { id: "frozen", name: "Frozen until spring", after: "freeze" },
  ],
};

const wall = "#0c7350", deep = "#075039", chalk = "#f4fbf3", mist = "#c6e8d6", pink = "#ffa3c4", yellow = "#ffd23f", ink = "#04251a", ice = "#cfeaf2", red = "#ffc7b8";
const MONTHLY = 52, VISIT = 9.5, DECEMBER = 11; // ten visits for €95
const BACK = ["", "3 February", "3 March", "3 April"];
type Plan = "monthly" | "frozen" | "card" | "leaving";
type Club = { plan: Plan; setPlan: (p: Plan) => void; months: number; setMonths: (n: number) => void; trouble: boolean; setTrouble: (b: boolean) => void };
const ClubContext = createContext<Club>(null!);
const useClub = (): Club => useContext(ClubContext);
const euro = (n: number): string => (Number.isInteger(n) ? `€${n}` : `€${n.toFixed(2)}`);

export default function OffTheWall(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Hold: require("../kit/fonts/Unbounded-Bold.ttf") });
  const [plan, setPlan] = useState<Plan>(at === "frozen" ? "frozen" : at === "left" ? "leaving" : "monthly");
  const [months, setMonths] = useState(2);
  const [trouble, setTrouble] = useState(true); // the first change of the visit meets a hall that doesn't answer
  if (!ready) return <View style={{ flex: 1, backgroundColor: wall }} />;
  const trail = !at || at === "plan" || at === "frozen" ? ["plan"] : at === "failed" ? ["plan", "freeze"] : ["plan", at];
  return (
    <ClubContext.Provider value={{ plan, setPlan, months, setMonths, trouble, setTrouble }}>
      <FlowStack background={wall} trail={trail} sheets={["freeze"]} screens={{ plan: PlanScreen, swap: Swap, freeze: Freeze, leave: Leave, left: Left }} />
    </ClubContext.Provider>
  );
}

function PlanScreen(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const nav = useNav();
  const club = useClub();
  const says: Record<Plan, [string, string]> = {
    monthly: ["Monthly,\n€52", "Renews Sunday 3 January. You came 11 times in December, so a visit cost you €4.73."],
    frozen: ["Frozen\nuntil " + BACK[club.months], `€5 a month from 3 January. Monthly climbing starts again on ${BACK[club.months]} at €52.`],
    card: ["Ten visits,\n€95", "Starts Sunday 3 January, when your month runs out. The visits never expire."],
    leaving: ["Yours until\n2 January", "Nothing more will be charged. After that you can still climb on a day ticket, €14."],
  };
  const [title, note] = says[club.plan];
  const undo = (label: string): ReactElement => <Button label={label} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); club.setPlan("monthly"); }} />;
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(bottom, 14) + 8 }}>
      <Wall top={top} height={height * (club.plan === "monthly" ? 0.38 : 0.5)} mode={club.plan === "frozen" ? "ice" : club.plan === "leaving" ? "off" : "on"} />
      <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 24, marginTop: 18, marginBottom: 22 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.title}>{title}</Text>
        <Text style={[s.body, { marginTop: 12 }]}>{note}</Text>
      </View>
      <View style={{ flex: 1 }} />
      {club.plan === "monthly" ? (
        <View>
          <Row label="Freeze it for a while" note="Injured, away, skint. €5 a month" onPress={() => nav.push("freeze")} />
          <Row label="Swap for a ten-visit card" note="Cheaper if you come less" onPress={() => nav.push("swap")} />
          <Row label="Cancel membership" note="Takes two taps" onPress={() => nav.push("leave")} />
        </View>
      ) : (
        <View style={{ paddingHorizontal: 24 }}>{undo(club.plan === "frozen" ? "Thaw it now" : club.plan === "card" ? "Stay monthly after all" : "Keep my membership")}</View>
      )}
    </ScrollView>
  );
}

function Swap(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const club = useClub();
  const [visits, setVisits] = useState(DECEMBER);
  const byCard = visits * VISIT, cheaper = byCard < MONTHLY;
  const set = (n: number): void => { if (n < 1 || n > 14) return; Haptics.selectionAsync(); setVisits(n); };
  const most = 14 * VISIT;
  return (
    <View style={{ flex: 1 }}>
      <Bar top={top} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 20, flexGrow: 1 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.title}>How often{"\n"}will you come?</Text>
        <View accessible accessibilityRole="adjustable" accessibilityLabel="Visits a month" accessibilityValue={{ min: 1, max: 14, now: visits }} accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) => set(visits + (e.nativeEvent.actionName === "increment" ? 1 : -1))} style={s.pick}>
          {Array.from({ length: 14 }, (_, i) => (
            <Pressable key={i} onPress={() => set(i + 1)} style={{ width: `${100 / 7}%`, height: 52, alignItems: "center", justifyContent: "center" }}>
              {i < visits ? <Animated.View entering={FadeIn.duration(140)}><Hold kind={i} size={44} colour={i % 3 ? pink : yellow} /></Animated.View> : <View style={s.bolt} />}
            </Pressable>
          ))}
        </View>
        <Text style={[s.body, { textAlign: "center" }]}>{visits === 1 ? "Once" : visits === 2 ? "Twice" : `${visits} times`} a month{visits === DECEMBER ? ", like December" : ""}</Text>
        <View style={{ gap: 14, marginTop: 18 }}>
          {([["Monthly", MONTHLY, !cheaper], ["Ten-visit card", byCard, cheaper]] as const).map(([name, cost, wins]) => (
            <View key={name} accessible accessibilityLabel={`${name}, ${cost.toFixed(2)} euros a month`}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}><Text style={s.strong}>{name}</Text><Text maxFontSizeMultiplier={1.4} style={[s.cost, wins && { color: yellow }]}>{euro(cost)}</Text></View>
              <View style={s.bar}><View style={{ height: 14, borderRadius: 7, width: `${(cost / most) * 100}%`, backgroundColor: wins ? yellow : mist }} /></View>
            </View>
          ))}
        </View>
        <Text accessibilityLiveRegion="polite" style={[s.body, { marginTop: 16 }]}>{cheaper ? `The card saves you about ${euro(MONTHLY - byCard)} a month.` : `Monthly saves you about ${euro(byCard - MONTHLY)} a month. The card only wins at five visits or fewer.`}</Text>
      </ScrollView>
      <Foot bottom={bottom}>
        <Button label={cheaper ? "Swap on 3 January" : "Stay monthly"} onPress={() => { if (cheaper) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); club.setPlan("card"); } nav.back(); }} />
        {cheaper ? null : <Quiet label="Swap anyway" onPress={() => { club.setPlan("card"); nav.back(); }} />}
      </Foot>
    </View>
  );
}

function Freeze(): ReactElement {
  const { at } = useContext(FlowHost);
  const { bottom } = useSafeAreaInsets();
  const nav = useNav();
  const club = useClub();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(at === "failed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = (): void => {
    setBusy(true); setFailed(false); nav.lock(true);
    timer.current = setTimeout(() => {
      setBusy(false); nav.lock(false);
      if (club.trouble) { club.setTrouble(false); setFailed(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); return; }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      club.setPlan("frozen"); nav.home();
    }, 1200);
  };
  return (
    <View style={{ flex: 1, backgroundColor: ice }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 44, paddingBottom: 20 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[s.title, { color: ink }]}>Freeze for{"\n"}how long?</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 10, marginTop: 26 }}>
          {[1, 2, 3].map((n) => {
            const on = club.months === n;
            return (
              <Pressable key={n} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`${n} month${n > 1 ? "s" : ""}`} onPress={() => { Haptics.selectionAsync(); club.setMonths(n); }} style={[s.month, on && { backgroundColor: ink }]}>
                <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: "Hold", fontSize: 34, lineHeight: 42, color: on ? ice : ink }}>{n}</Text>
                <Text style={[s.note, { color: on ? ice : ink }]}>month{n > 1 ? "s" : ""}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ marginTop: 26, gap: 16 }}>
          {[["3 January", `€5 instead of €52, and again each month`], ["While frozen", "Your locker stays yours. Two visits a month are on the house"], [BACK[club.months], "Monthly starts again at €52. We write to you a week before"]].map(([when, what]) => (
            <View key={when}><Text style={[s.strong, { color: ink }]}>{when}</Text><Text style={[s.body, { color: ink }]}>{what}</Text></View>
          ))}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: Math.max(bottom, 14) + 4, gap: 12 }}>
        {failed ? <View accessibilityRole="alert"><Text style={[s.strong, { color: "#9c2410" }]}>The hall's system didn't answer</Text><Text style={[s.note, { color: ink }]}>Nothing has changed and you are not frozen yet.</Text></View> : null}
        <Button dark busy={busy} label={busy ? "Asking the hall" : failed ? "Try again" : `Freeze, ${euro(club.months * 5)} in all`} onPress={go} />
      </View>
    </View>
  );
}

function Leave(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const club = useClub();
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const leave = (): void => {
    setBusy(true); nav.lock(true);
    timer.current = setTimeout(() => {
      nav.lock(false); club.setPlan("leaving");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      nav.push("left");
    }, 900);
  };
  return (
    <View style={{ flex: 1 }}>
      <Bar top={top} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 20 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.title}>If you{"\n"}cancel now</Text>
        <View style={{ marginTop: 14 }}>
          {[["Sat 2 Jan", "Last day you can climb. It is already paid."], ["Sun 3 Jan", "The €52 is not taken. Not then, not later."], ["9 Jan", "Empty locker 118 by closing time."], ["For good", "Your logbook stays, all 214 routes. Come back and it carries on."]].map(([when, what]) => (
            <View key={when} style={s.fact}><Text maxFontSizeMultiplier={1.3} style={s.when}>{when}</Text><Text style={[s.body, { flex: 1, minWidth: 180 }]}>{what}</Text></View>
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => nav.push("freeze")} style={({ pressed }) => [{ minHeight: 48, justifyContent: "center", marginTop: 14 }, pressed && { opacity: 0.6 }]}>
          <Text style={[s.body, { textDecorationLine: "underline" }]}>Only away for a while? A freeze is €5 a month</Text>
        </Pressable>
      </ScrollView>
      <Foot bottom={bottom}>
        <Button busy={busy} label={busy ? "Cancelling" : "Cancel membership"} onPress={leave} />
        <Quiet label="Keep it" onPress={() => nav.back()} />
      </Foot>
    </View>
  );
}

function Left(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const nav = useNav();
  const club = useClub();
  const [why, setWhy] = useState("");
  const kept = club.plan === "monthly";
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(bottom, 14) + 4 }}>
      <Wall top={top} height={height * (height < 720 ? 0.27 : 0.36)} mode={kept ? "on" : "off"} from="on" />
      <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 24, marginTop: 18 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.title}>{kept ? "Back on\nthe wall" : "Cancelled.\nNo hard feelings"}</Text>
        <Text style={[s.body, { marginTop: 12 }]}>{kept ? "Nothing was lost. €52 on Sunday 3 January, as before." : "Climb until Saturday 2 January. Nothing more will be charged, and this is in your mail too."}</Text>
      </View>
      {kept ? null : (
        <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
          <Text accessibilityLiveRegion="polite" style={s.strong}>{why ? "Thank you, the hall reads these." : "What was it? Only if you like."}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
            {["Moving", "Hurt", "Too dear", "Too full"].map((w) => (
              <Pressable key={w} accessibilityRole="radio" accessibilityState={{ checked: why === w }} onPress={() => { Haptics.selectionAsync(); setWhy(why === w ? "" : w); }} style={[s.why, why === w && { backgroundColor: chalk }]}><Text style={[s.strong, why === w && { color: ink }]}>{w}</Text></Pressable>
            ))}
          </View>
        </View>
      )}
      <View style={{ flex: 1, minHeight: 24 }} />
      <View style={{ paddingHorizontal: 24, gap: 4 }}>
        <Button label={kept ? "Good" : "Done"} onPress={() => nav.finish("plan")} />
        {kept ? null : <Quiet label="Changed my mind, keep it" onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); club.setPlan("monthly"); }} />}
      </View>
    </ScrollView>
  );
}

const PLACES: [number, number, number, number][] = [[4, 66, 0, 84], [21, 40, 1, 66], [15, 8, 2, 62], [37, 68, 3, 72], [43, 26, 4, 92], [33, 0, 1, 50], [62, 58, 0, 74], [66, 14, 3, 64], [81, 38, 2, 82], [84, 72, 4, 62], [86, 2, 0, 56]];
type Mode = "on" | "ice" | "off";
/** Eleven visits, eleven holds. */
function Wall({ top, height, mode, from = mode }: { top: number; height: number; mode: Mode; from?: Mode }): ReactElement {
  const { width } = useWindowDimensions();
  const clear = top * 0.7, big = Math.min(1.2, (height - clear) / 262); // holds keep clear of the clock
  return (
    <View accessible accessibilityLabel={mode === "off" ? "An empty wall" : `Eleven holds on the wall, one for each visit in December${mode === "ice" ? ", frosted over" : ""}`} style={{ height, overflow: "hidden", backgroundColor: deep }}>
      {PLACES.map(([x, y, kind, size], i) => <Bolted key={i} i={i} x={(x / 100) * width} y={clear + (y / 100) * (height - clear)} kind={kind} size={size * big} mode={mode} from={from} drop={height * 1.3} />)}
    </View>
  );
}
function Bolted({ i, x, y, kind, size, mode, from, drop }: { i: number; x: number; y: number; kind: number; size: number; mode: Mode; from: Mode; drop: number }): ReactElement {
  const reduced = useReducedMotion();
  const fall = useSharedValue(from === "off" ? 1 : 0), cold = useSharedValue(from === "ice" ? 1 : 0);
  useEffect(() => {
    const wait = 350 * (from === mode ? 0 : 1) + ((i * 5) % 11) * 55;
    cold.value = withDelay(reduced ? 0 : i * 40, withTiming(mode === "ice" ? 1 : 0, { duration: reduced ? 0 : 500 }));
    if (reduced) { fall.value = mode === "off" ? 1 : 0; return; }
    fall.value = withDelay(wait, mode === "off" ? withTiming(1, { duration: 620, easing: Easing.in(Easing.quad) }) : withSpring(0, { dampingRatio: 0.7, duration: 700 }));
  }, [mode]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: fall.value * drop }, { rotate: `${fall.value * (i % 2 ? 90 : -70)}deg` }] }));
  const frost = useAnimatedStyle(() => ({ opacity: cold.value }));
  return (
    <View style={{ position: "absolute", left: x, top: y, width: size, height: size * 0.8 }}>
      <View style={[s.bolt, { position: "absolute", left: size / 2 - 5, top: size * 0.4 - 5 }]} />
      <Animated.View style={move}>
        <Hold kind={kind} size={size} colour={i % 3 ? pink : yellow} />
        <Animated.View style={[{ position: "absolute" }, frost]}><Hold kind={kind} size={size} colour={ice} frost /></Animated.View>
      </Animated.View>
    </View>
  );
}
const BLOBS = [
  "M8 46C4 22 28 6 54 8C82 10 98 26 94 48C90 70 66 76 42 72C22 70 10 62 8 46Z", "M14 18C30 2 52 12 66 8C88 4 98 28 86 42C76 54 88 68 66 74C44 78 40 60 24 62C2 62 2 32 14 18Z",
  "M6 38C10 14 46 20 56 10C74 -2 98 16 94 40C92 58 78 52 68 64C52 82 4 72 6 38Z", "M20 12C42 0 84 6 92 28C98 48 74 50 66 60C52 78 20 78 10 56C4 42 6 22 20 12Z", "M6 30C20 26 28 10 50 10C74 10 78 26 94 32C98 46 78 74 50 74C24 74 2 48 6 30Z",
];
function Hold({ kind, size, colour, frost }: { kind: number; size: number; colour: string; frost?: boolean }): ReactElement {
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 100 80">
      <Path d={BLOBS[kind % 5]} fill={colour} />
      {frost ? <Path d="M24 40L34 30M38 54L54 38M60 58L76 42M52 24L58 18" stroke={chalk} strokeWidth={4} strokeLinecap="round" /> : <Path d="M26 28C34 20 44 18 54 19" stroke={chalk} strokeOpacity={0.75} strokeWidth={5} strokeLinecap="round" fill="none" />}
      <Circle cx={50} cy={42} r={7} fill={ink} />
    </Svg>
  );
}

function Row({ label, note, onPress }: { label: string; note: string; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.row, pressed && { backgroundColor: deep }]}>
      <View style={{ flex: 1 }}><Text style={s.strong}>{label}</Text><Text style={s.note}>{note}</Text></View>
      <Svg width={10} height={16}><Path d="M2 2L8 8L2 14" stroke={mist} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
    </Pressable>
  );
}
function Bar({ top }: { top: number }): ReactElement {
  const nav = useNav();
  return (
    <View style={{ paddingTop: top + 4, paddingHorizontal: 12, minHeight: top + 60 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }, pressed && { opacity: 0.5 }]}>
        <Svg width={16} height={22}><Path d="M13 3L4 11L13 19" stroke={chalk} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
      </Pressable>
    </View>
  );
}
const Foot = ({ bottom, children }: { bottom: number; children: React.ReactNode }): ReactElement => <View style={{ paddingHorizontal: 24, paddingTop: 10, paddingBottom: Math.max(bottom, 14) + 4, gap: 4 }}>{children}</View>;
function Button({ label, onPress, busy, dark }: { label: string; onPress: () => void; busy?: boolean; dark?: boolean }): ReactElement {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ busy: !!busy, disabled: !!busy }} disabled={busy} onPress={onPress} style={({ pressed }) => [s.button, dark && { backgroundColor: ink }, busy && { opacity: 0.75 }, pressed && { transform: [{ scale: 0.98 }] }]}>
      <Text maxFontSizeMultiplier={1.5} style={[s.buttonText, dark && { color: ice }]}>{label}</Text>
    </Pressable>
  );
}
function Quiet({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 50, justifyContent: "center" }, pressed && { opacity: 0.5 }]}><Text style={[s.strong, { textAlign: "center" }]}>{label}</Text></Pressable>;
}

const s = StyleSheet.create({
  title: { fontFamily: "Hold", fontSize: 31, lineHeight: 38, letterSpacing: -0.8, color: chalk },
  body: { fontSize: 17, lineHeight: 24, color: chalk },
  strong: { fontSize: 17, lineHeight: 23, fontWeight: "600", color: chalk },
  note: { fontSize: 15, lineHeight: 21, color: mist },
  cost: { fontFamily: "Hold", fontSize: 24, lineHeight: 32, color: chalk },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 72, paddingHorizontal: 24, paddingVertical: 11, borderTopWidth: 1, borderColor: "#ffffff2e" },
  pick: { flexDirection: "row", flexWrap: "wrap", backgroundColor: deep, borderRadius: 26, borderCurve: "continuous", padding: 10, marginTop: 16, marginBottom: 10 },
  bolt: { width: 10, height: 10, borderRadius: 5, backgroundColor: ink },
  bar: { height: 14, borderRadius: 7, backgroundColor: deep, marginTop: 6 },
  month: { flex: 1, minHeight: 104, borderRadius: 26, borderCurve: "continuous", backgroundColor: "#ffffffa8", alignItems: "center", justifyContent: "center" },
  fact: { flexDirection: "row", flexWrap: "wrap", columnGap: 12, paddingVertical: 12, borderTopWidth: 1, borderColor: "#ffffff2e" },
  when: { width: 104, fontSize: 17, lineHeight: 24, fontWeight: "700", color: yellow },
  why: { minHeight: 46, paddingHorizontal: 13, justifyContent: "center", borderRadius: 23, backgroundColor: deep },
  button: { minHeight: 60, borderRadius: 30, backgroundColor: yellow, alignItems: "center", justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { fontFamily: "Hold", fontSize: 17, color: ink, textAlign: "center" },
});
