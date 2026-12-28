// Change or leave a membership without a fight. Every hold on the wall is a visit this month, so a freeze, a swap and a cancel are
// seen on the wall before they are read. Each choice says its date and its amount, and each one can be taken back.
// One wall stays behind every screen (off-the-wall/): ice grows over it, holds fall past the whole screen and are bolted back on.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ReactElement } from "react";
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import { Button, Page, Quiet, Row, chalk, frozen, ink, red, t, tidy, useRing, yellow } from "./off-the-wall/parts";
import { SLOTS } from "./off-the-wall/rig";
import { slotAt, useWorld, type Air, type Scene, type World } from "./off-the-wall/world";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-off-the-wall",
  name: "Leaving the climbing hall",
  job: "Change, pause or cancel a subscription",
  feel: "Your visits hang on a real wall as holds with the day on a strip of tape. Freeze and ice grows over them, cancel and they fall past the whole screen, change your mind and they are bolted back on one by one",
  when: "managing anything that renews. The honest version: what stops, on which day, for how much, and how to undo it",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-gesture-handler", "react-native-worklets", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "plan", name: "What you have" },
    { id: "swap", name: "What would cost less" },
    { id: "freeze", name: "Pause, and see the ice grow" },
    { id: "leave", name: "What stops, and when" },
    { id: "left", name: "Done, with a way back" },
  ],
  states: [
    { id: "failed", name: "The hall didn't answer", after: "leave" },
    { id: "frozen", name: "Frozen until spring", after: "freeze" },
  ],
};

const MONTHLY = 52, VISIT = 9.5, DECEMBER = 11; // ten visits for €95
const BACK = ["", "3 February", "3 March", "3 April"];
type Plan = "monthly" | "frozen" | "card";
type Club = {
  plan: Plan; setPlan: (p: Plan) => void; /** Cancelled, whatever the plan was. */ leaving: boolean; setLeaving: (b: boolean) => void;
  months: number; setMonths: (n: number) => void; trouble: boolean; setTrouble: (b: boolean) => void; world: World; show: (name: string, scene: Scene) => (air: Air, scrolled: SharedValue<number>) => void;
};
const ClubContext = createContext<Club>(null!);
const useClub = (): Club => useContext(ClubContext);
const euro = (n: number): string => (Number.isInteger(n) ? `€${n}` : `€${n.toFixed(2)}`);
const route: Extract<Scene, { shot: "route" }> = { shot: "route", on: true, key: true, book: false, months: 0, note: "", ice: false };

export default function OffTheWall(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Hold: require("../kit/fonts/Unbounded-Bold.ttf"), Wall: require("./off-the-wall/Figtree-Medium.ttf"), WallBold: require("./off-the-wall/Figtree-Bold.ttf") });
  const [plan, setPlan] = useState<Plan>(at === "frozen" ? "frozen" : "monthly"), [leaving, setLeaving] = useState(at === "left");
  const [months, setMonths] = useState(2);
  const [trouble, setTrouble] = useState(true); // the first change of the visit meets a hall that doesn't answer
  const world = useWorld(), first = !at || at === "plan" || at === "frozen" ? ["plan"] : at === "failed" ? ["plan", "freeze"] : ["plan", at];
  // Every page says what it needs of the wall and how much of it it leaves free; the wall follows the page in front.
  const said = useRef<Record<string, { scene: Scene; air?: Air; scrolled?: SharedValue<number> }>>({}), front = useRef(first[first.length - 1]);
  const follow = (name: string): void => { const p = said.current[name]; if (name === front.current && p?.air) { world.set(p.scene, p.air); world.scroll(p.scrolled?.value ?? 0); } };
  const show = (name: string, scene: Scene) => {
    said.current[name] = { ...said.current[name], scene };
    return (air: Air, scrolled: SharedValue<number>): void => { said.current[name] = { scene, air, scrolled }; follow(name); };
  };
  useEffect(() => { follow(front.current); });
  if (!ready) return <View style={{ flex: 1, backgroundColor: "#0a3a2b" }} />;
  return (
    <ClubContext.Provider value={{ plan, setPlan, leaving, setLeaving, months, setMonths, trouble, setTrouble, world, show }}>
      <View style={{ flex: 1, backgroundColor: "#0a3a2b" }}>
        {world.view}
        <FlowStack fade background="transparent" trail={first} onScreen={(name) => { front.current = name; follow(name); }} screens={{ plan: PlanScreen, swap: Swap, freeze: Freeze, leave: Leave, left: Left }} />
      </View>
    </ClubContext.Provider>
  );
}

function PlanScreen(): ReactElement {
  const nav = useNav(), club = useClub(), { height } = useWindowDimensions(), { plan, leaving } = club;
  // Nothing has happened yet when you choose: each headline names the day it will.
  const says: Record<Plan | "leaving", [string, string]> = {
    monthly: ["Monthly, €52", "Renews on Sunday 3 January. Eleven visits in December, so each one cost €4.73."],
    frozen: ["Freezes\n3 January", `Climb as usual until then. After that it is €5 a month, and on ${BACK[club.months]} monthly starts again at €52.`],
    card: ["Ten visits\nfrom 3 January", "€95 once, when your month runs out. The visits never expire."],
    leaving: ["Yours until\n2 January", "Nothing more will be charged. After that you can still climb on a day ticket for €14."],
  };
  const now = leaving ? "leaving" : plan, [title, note] = says[now];
  const undo = (): void => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); if (leaving) club.setLeaving(false); else club.setPlan("monthly"); };
  const onAir = club.show("plan", now === "card" ? { shot: "slots", count: 10, card: true } : { ...route, on: !leaving, months: now === "frozen" ? club.months : 0, note: now === "frozen" ? "from 3 January" : leaving ? "until 2 January" : "" });
  return (
    <Page roll={club.world.roll} onAir={onAir} room={height < 720 ? (now === "monthly" ? 0.36 : 0.3) : now === "monthly" ? 0.44 : 0.36}
      low={<View>
        <View accessibilityLiveRegion="polite" style={{ marginBottom: 12 }}>
          <Text style={s.hidden}>{now === "card" ? "Ten holds on the wall, one for each visit" : leaving ? "The wall is empty but for the marks of eleven holds" : `Eleven holds on the wall, one for each visit in December${now === "frozen" ? ", under ice" : ""}`}</Text>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={t.title}>{title}</Text>
          <Text style={[t.body, { marginTop: 6 }]}>{tidy(note)}</Text>
        </View>
        {now === "monthly" ? <Row label="Freeze it for a while" note="Injured, away, skint. €5 a month" onPress={() => nav.push("freeze")} /> : null}
        {now === "monthly" ? <Row label="Swap for a ten-visit card" note="Cheaper if you come less" onPress={() => nav.push("swap")} /> : null}
        {now === "frozen" ? <Row label="Change how long" note={`${club.months} month${club.months > 1 ? "s" : ""} now, up to three`} onPress={() => nav.push("freeze")} /> : null}
        {leaving ? null : <Row label="Cancel membership" note="Takes two taps" onPress={() => nav.push("leave")} />}
      </View>}
      foot={now === "monthly" ? null : <Button label={leaving ? "Keep my membership" : plan === "frozen" ? "Call off the freeze" : "Stay monthly after all"} onPress={undo} />} />
  );
}

/** The bare part of the wall is the control: touch it, draw along it, or use the arrow keys, and the holds go on and come off. */
function Picker({ visits, set }: { visits: number; set: (n: number) => void }): ReactElement {
  const [focus, ring] = useRing(), size = useRef({ width: 1, height: 1 });
  const touch = (e: GestureResponderEvent): void => set(slotAt(e.nativeEvent.locationX, e.nativeEvent.locationY, size.current.width, size.current.height));
  const key = (e: { key: string; preventDefault: () => void }): void => {
    const to = e.key === "ArrowRight" || e.key === "ArrowUp" ? visits + 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? visits - 1 : e.key === "Home" ? 1 : e.key === "End" ? SLOTS : 0;
    if (to) { e.preventDefault(); set(to); }
  };
  return (
    <View {...focus} {...(Platform.OS === "web" ? ({ tabIndex: 0, onKeyDown: key } as object) : null)} accessible accessibilityRole="adjustable" accessibilityLabel="Visits a month" accessibilityValue={{ min: 1, max: SLOTS, now: visits, text: `${visits} visits` }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => set(visits + (e.nativeEvent.actionName === "increment" ? 1 : -1))}
      onLayout={(e) => { size.current = e.nativeEvent.layout; }} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderGrant={touch} onResponderMove={touch}
      style={[{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderRadius: 12 }, ring, { outlineOffset: -6 }]} />
  );
}

function Swap(): ReactElement {
  const nav = useNav(), club = useClub();
  const [visits, setVisits] = useState(DECEMBER);
  const byCard = visits * VISIT, cheaper = byCard < MONTHLY, most = SLOTS * VISIT;
  const set = (n: number): void => { if (n < 1 || n > SLOTS || n === visits) return; Haptics.selectionAsync(); setVisits(n); };
  const swap = (): void => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); club.setPlan("card"); nav.back(); };
  const onAir = club.show("swap", { shot: "slots", count: visits });
  return (
    <Page back roll={club.world.roll} onAir={onAir} room={0.19} wall={<Picker visits={visits} set={set} />}
      head={<Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[t.title, s.onWall]}>How often{"\n"}will you come?</Text>}
      low={<View>
        <Text style={t.strong}>{visits === 1 ? "Once" : visits === 2 ? "Twice" : `${visits} times`} a month{visits === DECEMBER ? ", like December" : ""}</Text>
        <View style={{ gap: 9, marginTop: 8 }}>
          {([["Monthly", MONTHLY, !cheaper], ["Ten-visit card", byCard, cheaper]] as const).map(([name, cost, wins]) => (
            <View key={name} accessible accessibilityLabel={`${name}, ${cost.toFixed(2)} euros a month`}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}><Text style={t.body}>{name}</Text><Text maxFontSizeMultiplier={1.4} style={[s.cost, wins && { color: yellow }]}>{euro(cost)}</Text></View>
              <View style={s.bar}><View style={{ height: 12, borderRadius: 2, width: `${(cost / most) * 100}%`, backgroundColor: wins ? yellow : "#ff9dbd" }} /></View>
            </View>
          ))}
        </View>
        <Text accessibilityLiveRegion="polite" style={[t.body, { marginTop: 10, minHeight: 46 }]}>{tidy(cheaper ? `The card saves you about ${euro(MONTHLY - byCard)} a month.` : `Monthly saves you about ${euro(byCard - MONTHLY)} a month. The card wins at five visits or fewer.`)}</Text>
      </View>}
      foot={<View><Button label={cheaper ? "Swap on 3 January" : "Stay monthly"} onPress={cheaper ? swap : () => nav.back()} /><Quiet label={cheaper ? "Stay monthly" : "Swap anyway"} onPress={cheaper ? () => nav.back() : swap} /></View>} />
  );
}

function Month({ n, on, busy, onPress }: { n: number; on: boolean; busy: boolean; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing(true);
  return (
    <Pressable {...focus} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: busy }} accessibilityLabel={`${n} month${n > 1 ? "s" : ""}`} onPress={onPress} style={({ pressed }) => [s.month, on && { backgroundColor: frozen }, pressed && { opacity: 0.7 }, ring]}>
      <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: "Hold", fontSize: 27, lineHeight: 32, color: on ? "#ffffff" : frozen }}>{n}</Text>
      <Text maxFontSizeMultiplier={1.4} style={[t.note, { color: on ? "#ffffff" : frozen }]}>month{n > 1 ? "s" : ""}</Text>
    </Pressable>
  );
}
function Freeze(): ReactElement {
  const { at } = useContext(FlowHost);
  const nav = useNav(), club = useClub(), was = useRef(club.months), again = club.plan === "frozen";
  const [months, setMonths] = useState(club.months), [busy, setBusy] = useState(false), [failed, setFailed] = useState(at === "failed");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = (): void => {
    setBusy(true); setFailed(false); nav.lock(true);
    timer.current = setTimeout(() => {
      setBusy(false); nav.lock(false);
      if (club.trouble) { club.setTrouble(false); setFailed(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); return; }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      club.setMonths(months); club.setPlan("frozen"); nav.home();
    }, 1200);
  };
  const small = useWindowDimensions().height < 720, onAir = club.show("freeze", { ...route, months, ice: true }), dark = { color: frozen };
  return (
    <Page back busy={busy} roll={club.world.roll} pull={club.world.pull} onAir={onAir} room={failed ? (small ? 0.13 : 0.18) : 0.2}
      low={<View>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[t.title, dark, small && { fontSize: 24, lineHeight: 30 }]}>Freeze for{small ? " " : "\n"}how long?</Text>
        <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 10, marginTop: 14 }}>
          {[1, 2, 3].map((n) => <Month key={n} n={n} on={months === n} busy={busy} onPress={() => { Haptics.selectionAsync(); setMonths(n); }} />)}
        </View>
        {failed ? <View accessibilityRole="alert" style={{ marginTop: 12 }}><Text style={[t.strong, { color: red }]}>The hall's system didn't answer</Text><Text style={[t.note, dark]}>{again ? `Nothing has changed. It is still ${was.current} month${was.current > 1 ? "s" : ""}.` : "Nothing has changed. You are not frozen yet."}</Text></View> : null}
        <View style={{ marginTop: failed ? 10 : 16, gap: 10 }}>
          {[["3 January", "€5 instead of €52, and again each month"], ["Under the ice", "Your locker stays yours, and two visits a month are on the house"], [BACK[months], "Monthly starts again at €52. We write to you a week before"]].map(([when, what]) => (
            <View key={when}><Text style={[t.strong, dark]}>{when}</Text><Text style={[t.body, dark, { fontSize: 16, lineHeight: 21 }]}>{tidy(what)}</Text></View>
          ))}
        </View>
      </View>}
      foot={
        <Button dark busy={busy} label={busy ? "Asking the hall" : failed ? "Try again" : `Freeze, ${euro(months * 5)} in all`} onPress={go} />} />
  );
}

/** Four days, and the wall shows each of them: touch a day and see what is still there. */
function Day({ when, what, on, busy, onPress }: { when: string; what: string; on: boolean; busy: boolean; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing(), tall = useWindowDimensions().fontScale > 1.5; // large type: the date stands above its line
  return (
    <Pressable {...focus} disabled={busy} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: busy }} accessibilityLabel={`${when}. ${what}`} onPress={onPress} style={({ pressed }) => [s.day, tall && { flexDirection: "column", alignItems: "stretch" }, on && { backgroundColor: "#ffffff1f" }, pressed && { opacity: 0.7 }, ring]}>
      <Text maxFontSizeMultiplier={tall ? undefined : 1.3} style={[t.strong, { minWidth: 88, color: on ? yellow : chalk }]}>{when}</Text><Text style={[t.body, { fontSize: 16, lineHeight: 21 }, !tall && { flex: 1, minWidth: 170 }]}>{tall ? what : tidy(what)}</Text>
    </Pressable>
  );
}
function Leave(): ReactElement {
  const nav = useNav(), club = useClub();
  const [busy, setBusy] = useState(false), [day, setDay] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const leave = (): void => {
    setBusy(true); nav.lock(true);
    timer.current = setTimeout(() => {
      nav.lock(false); setBusy(false); club.setLeaving(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      nav.push("left");
    }, 1400);
  };
  const keep = (): void => { if (busy) { clearTimeout(timer.current); setBusy(false); nav.lock(false); } nav.back(); };
  const next = club.plan === "card" ? "€95" : club.plan === "frozen" ? "€5" : "€52";
  const onAir = club.show("leave", { ...route, on: day === 0, key: day < 2, book: day === 3, months: club.plan === "frozen" ? club.months : 0 });
  return (
    <Page back busy={busy} roll={club.world.roll} onAir={onAir} room={0.2}
      low={<View>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[t.title, { fontSize: 26, lineHeight: 31 }]}>If you cancel now</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="What happens on which day" style={{ marginTop: 8, gap: 2 }}>
          {[["Sat 2 Jan", "Last day to climb, already paid."], ["Sun 3 Jan", `The ${next} is not taken any more.`], ["9 Jan", "Hand in the key of locker 118."], ["For good", "Your logbook stays, 214 routes."]].map(([when, what], i) => (
            <Day key={when} when={when} what={what} on={day === i} busy={busy} onPress={() => { Haptics.selectionAsync(); setDay(i); }} />
          ))}
        </View>
        {club.plan === "frozen" ? null : <Link label="Away for a while? Freeze for €5 a month" busy={busy} onPress={() => nav.push("freeze")} />}
      </View>}
      foot={<View><Button busy={busy} label={busy ? "Cancelling" : "Cancel membership"} onPress={leave} /><Quiet label={busy ? "Stop, I'm keeping it" : "Keep it"} onPress={keep} /></View>} />
  );
}
function Link({ label, busy, onPress }: { label: string; busy: boolean; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return <Pressable {...focus} disabled={busy} accessibilityRole="button" accessibilityState={{ disabled: busy }} onPress={onPress} style={({ pressed }) => [{ minHeight: 46, justifyContent: "center", borderRadius: 8 }, (pressed || busy) && { opacity: 0.45 }, ring]}><Text style={[t.body, { textDecorationLine: "underline", fontSize: 16 }]}>{label}</Text></Pressable>;
}

function Left(): ReactElement {
  const nav = useNav(), club = useClub(), { height } = useWindowDimensions();
  const [why, setWhy] = useState(""), kept = !club.leaving;
  const goes = club.plan === "card" ? "Your card starts on 3 January, as before." : club.plan === "frozen" ? "It freezes on 3 January, as before." : "€52 on Sunday 3 January, as before.";
  const onAir = club.show("left", { ...route, on: kept, months: club.plan === "frozen" ? club.months : 0 });
  return (
    <Page roll={club.world.roll} onAir={onAir} room={height < 720 ? 0.28 : 0.36}
      low={<View>
        <View accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={t.title}>{kept ? "Back on\nthe wall" : "Cancelled.\nNo hard feelings"}</Text>
          <Text style={[t.body, { marginTop: 8 }]}>{kept ? tidy(`Nothing was lost. ${goes}`) : tidy("Climb until Saturday 2 January. Nothing more will be charged. This is in your mail too.")}</Text>
        </View>
        {kept ? null : (
          <View style={{ marginTop: 18 }}>
            <Text accessibilityLiveRegion="polite" style={t.strong}>{why ? "Thank you, the hall reads these." : "What was it? Only if you like."}</Text>
            <View accessibilityRole="radiogroup" style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>{["Moving", "Hurt", "Too dear", "Too full"].map((w) => <Why key={w} label={w} on={why === w} onPress={() => { Haptics.selectionAsync(); setWhy(why === w ? "" : w); }} />)}</View>
          </View>
        )}
      </View>}
      foot={<View><Button label={kept ? "Good" : "Done"} onPress={() => nav.finish("plan")} />{kept ? null : <Quiet label="Changed my mind, keep it" onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); club.setLeaving(false); }} />}</View>} />
  );
}
function Why({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return <Pressable {...focus} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPress} style={[s.why, on && { backgroundColor: chalk }, ring]}><Text style={[t.strong, { fontSize: 16 }, on && { color: ink }]}>{label}</Text></Pressable>;
}

const s = StyleSheet.create({
  // the wall itself is a picture; this says it to a screen reader
  hidden: { position: "absolute", width: 1, height: 1, overflow: "hidden", color: "transparent" },
  onWall: { textShadowColor: "#02241aaa", textShadowRadius: 12, textShadowOffset: { width: 0, height: 1 }, paddingBottom: 6 },
  cost: { fontFamily: "Hold", fontSize: 19, lineHeight: 25, color: chalk },
  bar: { height: 12, borderRadius: 2, backgroundColor: "#ffffff1c", marginTop: 3 },
  month: { flex: 1, minHeight: 72, borderRadius: 18, borderCurve: "continuous", backgroundColor: "#ffffffb8", alignItems: "center", justifyContent: "center", paddingVertical: 8 },
  day: { flexDirection: "row", flexWrap: "wrap", columnGap: 8, minHeight: 46, alignItems: "center", marginHorizontal: -12, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, borderCurve: "continuous" },
  why: { minHeight: 46, paddingHorizontal: 12, justifyContent: "center", borderRadius: 23, backgroundColor: "#ffffff22" },
});
