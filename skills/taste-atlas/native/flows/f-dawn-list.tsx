// First run without a sign-up: the first screen already knows the hour and what could be singing, the microphone is asked for
// when it is needed, and the first find opens the list. No microphone? The same list opens by looking.
// One garden stays behind every screen (dawn-list/) and the sun comes up while you go through them: before it is up you hear
// birds and cannot see who they are, on the match the light arrives, and the bird you kept lands on your wire in the morning.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, FadeIn, SlideInDown, useReducedMotion, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BirdId } from "./dawn-list/birds";
import { Button, Page, PerchContext, Quiet, cream, deep, ink, t, tidy, useRing } from "./dawn-list/parts";
import { BIRDS, ENOUGH, SECONDS, bird, fits, heardIn } from "./dawn-list/songs";
import { FAR, behind, useWorld, type Air, type Scene, type World } from "./dawn-list/world";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-dawn-list",
  name: "The first bird on your list",
  job: "First run to first result",
  feel: "Five dark birds on a wire before sunrise. One sings and its breath hangs in the cold air as notes; the sun comes up, shows you who it was, and it lands on your list",
  when: "a first run where one real input gives a real result in under a minute, and a permission stands in between",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-gesture-handler", "react-native-worklets", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "now", name: "Who sings at this hour" },
    { id: "listen", name: "Ten seconds of song" },
    { id: "match", name: "Your recording and the blackbird's song" },
    { id: "list", name: "One bird on the wire" },
  ],
  states: [
    { id: "ask", name: "Asked when needed", after: "now" },
    { id: "looks", name: "No microphone", after: "now" },
    { id: "short", name: "Too little to tell", after: "listen" },
  ],
};

const AT_WINDOW: BirdId[] = ["blackbird", "robin", "thrush", "wren", "tit"], COUNT = ["No", "One", "Two", "Three", "Four", "Five"];
/** Minutes after five. You look at 05:12, the first find is at 05:14, the next ones three minutes apart. */
const clock = (minutes: number): string => `05:${String(minutes).padStart(2, "0")}`;
const early = (from: string): string => { const m = Number(from.slice(0, 2)) * 60 + Number(from.slice(3)) - 5; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

type Find = {
  singing: BirdId; guess: BirdId; setGuess: (b: BirdId) => void;
  /** Seconds of the recording that is kept. 0 when you went by looks. */
  heard: number; setHeard: (n: number) => void;
  mic: "unasked" | "on" | "off"; setMic: (m: "on" | "off") => void; list: BirdId[]; add: (b: BirdId) => void;
  world: World; screen: string; show: (name: string, scene: Scene) => (air: Air, scrolled: SharedValue<number>) => void;
};
const FindContext = createContext<Find>(null!);
const useFind = (): Find => useContext(FindContext);

export default function DawnList(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ DawnHead: require("./fonts/Jost-Bold.ttf"), Dawn: require("./dawn-list/Jost-Medium.ttf") });
  const [guess, setGuess] = useState<BirdId>("blackbird");
  const [heard, setHeard] = useState(at === "match" || at === "list" ? SECONDS : 0);
  const [mic, setMic] = useState<Find["mic"]>(at === "looks" ? "off" : at && at !== "now" && at !== "ask" ? "on" : "unasked");
  const [list, setList] = useState<BirdId[]>(at === "list" ? ["blackbird"] : []);
  const [screen, setScreen] = useState(!at || at === "ask" ? "now" : at === "short" ? "listen" : at);
  const singing = AT_WINDOW.find((b) => !list.includes(b)) ?? "blackbird"; // stands in for what the microphone hears
  const world = useWorld(screen === "listen" ? { shot: "listen", singing, seconds: at === "short" ? 2 : 1, on: at !== "short", list } : screen === "match" ? { shot: "match", guess, singing, heard, others: [] } : screen === "looks" ? { shot: "looks" } : screen === "list" ? { shot: "list", list } : { shot: "now", list, watch: at === "ask" });
  // Every page says what it needs and how much room it leaves; the garden follows the one in front.
  const said = useRef<Record<string, { scene: Scene; air?: Air; scrolled?: SharedValue<number> }>>({}), front = useRef(screen);
  const follow = (name: string): void => { const p = said.current[name]; if (name === front.current && p?.air) { world.set(p.scene, p.air); world.scroll(p.scrolled?.value ?? 0); } };
  const show = (name: string, scene: Scene) => {
    said.current[name] = { ...said.current[name], scene };
    return (air: Air, scrolled: SharedValue<number>): void => { said.current[name] = { scene, air, scrolled }; follow(name); };
  };
  useEffect(() => { follow(front.current); });
  if (!ready) return <View style={{ flex: 1, backgroundColor: "#131c38" }} />;
  const trail = screen === "now" ? ["now"] : at === "looks" ? ["now", "looks"] : at === "list" ? ["list"] : at === "match" ? ["now", "listen", "match"] : ["now", "listen"];
  return (
    <FindContext.Provider value={{ singing, guess, setGuess, heard, setHeard, mic, setMic, list, add: (b) => setList((l) => (l.includes(b) ? l : [...l, b])), world, screen, show }}>
      <View style={{ flex: 1, backgroundColor: "#131c38" }}>
        {world.view}
        <FlowStack fade background="transparent" trail={trail0(at, trail)} onScreen={(name) => { front.current = name; setScreen(name); }} screens={{ now: Now, listen: Listen, match: Match, looks: Looks, list: List }} />
      </View>
    </FindContext.Provider>
  );
}
/** The stack only reads its trail once, when it opens. */
const trail0 = (at: string | undefined, now: string[]): string[] => (!at || at === "now" || at === "ask" ? ["now"] : now);

function Now(): ReactElement {
  const { at } = useContext(FlowHost);
  const nav = useNav(), find = useFind(), n = find.list.length;
  const [asking, setAsking] = useState(at === "ask" && find.mic === "unasked");
  const listen = (): void => (find.mic === "on" ? nav.push("listen") : find.mic === "off" ? nav.push("looks") : setAsking(true));
  const answer = (mic: "on" | "off"): void => { setAsking(false); find.setMic(mic); nav.push(mic === "on" ? "listen" : "looks"); };
  const last = find.list[n - 1], who = n === 1 && last ? `The ${bird(last).name.toLowerCase()} is on your list. Four more could be singing.` : n === 5 ? "All five are on your list. Listen as long as you like." : n ? `${COUNT[n]} are on your list. ${COUNT[5 - n]} more could be singing.` : "Five birds could be singing.";
  const time = clock(12 + n * 3);
  const onAir = find.show("now", { shot: "now", list: find.list, watch: asking });
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }} accessibilityElementsHidden={asking} importantForAccessibility={asking ? "no-hide-descendants" : "auto"}>
        <Page roll={find.world.roll} onAir={onAir} room={0.38}
          title={<View accessible accessibilityRole="header" accessibilityLabel={`It is ${time}. ${who}`}><Text maxFontSizeMultiplier={1.1} style={t.clock}>{time}</Text><Text maxFontSizeMultiplier={1.4} style={t.line}>{tidy(who)}</Text></View>}
          low={<Text style={t.body}>{tidy(n === 5 ? "You can tell all of them apart now, even in the dark." : n ? `The ones you know are easy to see now. ${n === 4 ? "The last one is" : "The others are"} still only a sound.` : "It is too dark to see who is who. Ten seconds of song will tell you.")}</Text>}
          foot={<View style={{ gap: 2 }}><Button label={n === 5 ? "Listen again" : n ? "Listen for another" : "Listen for one"} onPress={listen} /><Quiet label="I can see one instead" onPress={() => nav.push("looks")} /></View>} />
      </View>
      {asking ? <Ask onAnswer={answer} /> : null}
    </View>
  );
}

/** Stands in for the system question, and says so: in an app this is requestPermissionsAsync() and iOS draws it. All five birds look at you. */
function Ask({ onAnswer }: { onAnswer: (mic: "on" | "off") => void }): ReactElement {
  const reduced = useReducedMotion(), { bottom } = useSafeAreaInsets();
  return (
    <View accessibilityViewIsModal style={[StyleSheet.absoluteFill, { justifyContent: "flex-end" }]}>
      <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: "#07122066" }]} />
      <Animated.ScrollView entering={reduced ? FadeIn : SlideInDown.duration(320).easing(Easing.out(Easing.cubic))} style={s.ask} contentContainerStyle={{ padding: 24, gap: 6, paddingBottom: Math.max(bottom, 14) + 8 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={[t.title, { fontSize: 32, lineHeight: 35 }]}>{tidy("May we listen for ten seconds?")}</Text>
        <Text style={t.body}>{tidy("The song is matched on this phone. Nothing is kept or sent.")}</Text>
        <View style={{ height: 8 }} />
        <Button label="Allow" onPress={() => onAnswer("on")} />
        <Quiet label="Don't allow" onPress={() => onAnswer("off")} />
        <Text style={[t.note, { textAlign: "center" }]}>In an app the system asks this. Try both.</Text>
      </Animated.ScrollView>
    </View>
  );
}

function Listen(): ReactElement {
  const { at } = useContext(FlowHost);
  const nav = useNav(), find = useFind();
  const [began, setBegan] = useState(at === "listen" ? 1 : at === "short" ? 2 : at === "match" ? SECONDS : 0); // where this run of the clock starts
  const [secs, setSecs] = useState(began), [on, setOn] = useState(at !== "short" && at !== "match");
  const short = !on && secs < ENOUGH;
  const done = (n: number): void => {
    setOn(false); setSecs(n); find.setHeard(n); find.setGuess(find.singing);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    nav.push("match");
  };
  useEffect(() => {
    if (!on || !find.world.ready) return;
    const start = Date.now() - began * 1000;
    const beat = setInterval(() => { const now = Math.floor((Date.now() - start) / 1000); setSecs(Math.min(SECONDS, now)); if (now >= SECONDS) { clearInterval(beat); done(SECONDS); } }, 200);
    return () => clearInterval(beat);
  }, [on, find.world.ready]);
  const stop = (): void => {
    if (secs >= ENOUGH) { done(secs); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOn(false);
  };
  const again = (): void => { setBegan(0); setSecs(0); setOn(true); };
  const left = SECONDS - secs;
  const onAir = find.show("listen", { shot: "listen", singing: find.singing, seconds: on ? began : secs, on: on && find.world.ready, list: find.list });
  return (
    <Page back pin={on} roll={find.world.roll} onAir={onAir}
      title={<View accessibilityLiveRegion="polite"><Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={t.title}>{on ? (secs < 1 ? "Hold still." : secs < ENOUGH ? "There it is." : "That is a good stretch of it.") : short ? tidy("Too short to tell.") : "Heard it."}</Text></View>}
      low={<View><Text maxFontSizeMultiplier={1.6} style={t.body}>{tidy(on ? (secs < ENOUGH ? "Point the bottom of the phone at the window." : "What you see is the song. High notes hang high, long notes hang long.") : short ? `${secs < 1 ? "Less than a second" : secs === 1 ? "One second" : `${secs} seconds`} came through. Four are enough. Try it at an open window.` : `Your ${secs} seconds of song are still here.`)}</Text></View>}
      foot={on ? (
        <View style={{ gap: 10 }}><View style={{ flexDirection: "row", gap: 5 }} accessible accessibilityRole="timer" accessibilityLabel={left === 1 ? "1 second left" : `${left} seconds left`}>{Array.from({ length: SECONDS }, (_, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < secs ? cream : "#fff6e63d" }} />)}</View>
          <Text maxFontSizeMultiplier={1.6} style={[t.note, { textAlign: "center", fontVariant: ["tabular-nums"] }]}>{left === 1 ? "1 second left" : `${left} seconds left`}</Text><Button label={secs >= ENOUGH ? "That's enough, name it" : "Stop"} onPress={stop} /></View>
      ) : short ? <View style={{ gap: 2 }}><Button label="Listen again" onPress={again} /><Quiet label="Go by looks instead" onPress={() => nav.push("looks")} /></View>
        : <View style={{ gap: 2 }}><Button label="Name this recording" onPress={() => done(secs)} /><Quiet label="Listen again" onPress={again} /></View>} />
  );
}

/** Two or four other birds on a low wire, each with its name under it. */
function Others({ ids, onPick, say }: { ids: BirdId[]; onPick: (b: BirdId) => void; say: (name: string) => string }): ReactElement {
  const perch = useContext(PerchContext);
  return (
    <View onLayout={(e) => perch(0, e.nativeEvent.layout.y + 72)} style={{ flexDirection: "row", marginHorizontal: -4 }}>
      {ids.map((id) => <Other key={id} id={id} say={say(bird(id).name)} onPress={() => onPick(id)} />)}
    </View>
  );
}
function Other({ id, say, onPress }: { id: BirdId; say: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel={say} onPress={onPress} style={({ pressed }) => [{ flex: 1, paddingTop: 80, minHeight: 104, borderRadius: 18 }, pressed && { backgroundColor: "#ffffff1c" }, ring]}>
      <Text maxFontSizeMultiplier={1.3} style={[t.strong, { fontSize: 17, textAlign: "center" }]}>{bird(id).name}</Text>
    </Pressable>
  );
}

function Match(): ReactElement {
  const nav = useNav(), find = useFind(), b = bird(find.guess), sound = find.heard > 0;
  const others = sound ? [find.singing, ...AT_WINDOW.filter((id) => id !== find.singing)].slice(0, 3).filter((id) => id !== find.guess) : BIRDS.map((x) => x.id).filter((id) => id !== find.guess);
  const notes = heardIn(bird(find.singing).song, find.heard), on = fits(notes, b.song).filter(Boolean).length, sure = find.guess === find.singing;
  const keep = (): void => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); find.add(find.guess); nav.finish("list"); };
  const onAir = find.show("match", { shot: "match", guess: find.guess, singing: find.singing, heard: find.heard, others });
  return (
    <Page back roll={find.world.roll} onAir={onAir} rows={1} room={0.255}
      title={<View accessibilityLiveRegion="polite"><Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={t.title}>{!sound ? `${b.name},\nby its looks.` : sure ? `${b.name},\nalmost surely.` : `A ${b.name.toLowerCase()},\nthen?`}</Text></View>}
      low={<View>
        {sound ? <Text accessibilityLabel={`${on} of the ${notes.length} notes you heard are in the ${b.name.toLowerCase()}'s song.`} style={t.strong}>{on} of {notes.length} notes <Text style={{ color: "#ffd05e" }}>lie on its song</Text></Text> : null}
        <Text style={[t.body, { marginTop: 2 }]}>{tidy(`${b.say}. Starts around ${b.from} this week.`)}</Text>
        <Text style={[t.note, { marginTop: 10 }]}>{sound ? "Not sure? Hold another one against it." : "Or was it one of these?"}</Text>
        <Others ids={others} say={(name) => (sound ? `Compare with ${name}` : `It was the ${name}`)} onPick={(id) => { Haptics.selectionAsync(); find.setGuess(id); }} />
      </View>}
      foot={<Button label="Yes, that's the one" onPress={keep} />} />
  );
}

function Looks(): ReactElement {
  const nav = useNav(), find = useFind();
  const onAir = find.show("looks", { shot: "looks" });
  return (
    <Page back roll={find.world.roll} onAir={onAir} rows={5} room={0.02}
      title={<Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={t.title}>What did you{"\n"}notice first?</Text>}
      pull={22} low={<View>
        <Text style={t.note}>{tidy(find.mic === "off" ? "The microphone is off, so go by looks. You can turn it on in Settings whenever you like." : "One thing is enough. These five are about at this hour.")}</Text>
        <View style={{ height: 14 }} />
        {BIRDS.map((b, i) => <Feature key={b.id} i={i} look={b.look} name={b.name} onPress={() => { Haptics.selectionAsync(); find.setHeard(0); find.setGuess(b.id); nav.push("match"); }} />)}
      </View>} />
  );
}
function Feature({ i, look, name, onPress }: { i: number; look: string; name: string; onPress: () => void }): ReactElement {
  const perch = useContext(PerchContext), [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityLabel={`${look}, like the ${name.toLowerCase()}`} onLayout={(e) => perch(i, e.nativeEvent.layout.y + e.nativeEvent.layout.height - 22)} onPress={onPress}
      style={({ pressed }) => [{ minHeight: 100, paddingLeft: 176, paddingBottom: 30, justifyContent: "flex-end", marginHorizontal: -10, borderRadius: 18 }, pressed && { backgroundColor: "#ffffff1c" }, ring]}>
      <Text maxFontSizeMultiplier={1.5} style={t.heading}>{look}</Text>
    </Pressable>
  );
}

function List(): ReactElement {
  const nav = useNav(), find = useFind();
  const [remind, setRemind] = useState(false), [focus, ring] = useRing();
  const next = (["wren", ...AT_WINDOW] as BirdId[]).map(bird).find((b) => !find.list.includes(b.id));
  const n = find.list.length, last = bird(find.list[n - 1] ?? "blackbird");
  const onAir = find.show("list", { shot: "list", list: find.list });
  return (
    <Page roll={find.world.roll} onAir={onAir} over={(air) => <Missing names={behind(find.list).map((id) => (find.list.includes(id) ? "" : bird(id).name))} y={air.from + (air.to - air.from) * FAR} />}
      title={<Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={t.title}>{n < 2 ? "Your list has\na bird on it." : n === 5 ? "All five are\non your list." : `${COUNT[n]} birds\non your list.`}</Text>}
      low={<View>
        <Text style={t.strong}>{last.name}, today at {clock(11 + n * 3)}</Text>
        <Text style={t.note}>{n === 5 ? "The swifts come back in May." : `${find.heard ? "Heard" : "Seen"} from your window. ${COUNT[5 - n]} still to find.`}</Text>
        {next ? <Pressable {...focus} accessibilityRole="switch" accessibilityState={{ checked: remind }} onPress={() => { Haptics.selectionAsync(); setRemind(!remind); }} style={[s.remind, ring]}>
          <View style={{ flex: 1 }}><Text style={t.strong}>{remind ? `Tomorrow at ${early(next.from)}` : `Wake me for the ${next.name.toLowerCase()}`}</Text><Text style={t.note}>{remind ? "Five minutes before it starts" : `It sings from ${next.from} until about six`}</Text></View>
          <View style={[s.track, remind && { backgroundColor: "#ffc24a" }]}><View style={[s.thumb, remind && { marginLeft: 20, backgroundColor: "#0d2430" }]} /></View>
        </Pressable> : null}
      </View>}
      foot={<Button label={next ? "Listen for another" : "Back to the window"} onPress={() => nav.finish("now")} />} />
  );
}

/** The names of the shapes on the wire behind, in the same order. */
function Missing({ names, y }: { names: string[]; y: number }): ReactElement {
  const reduced = useReducedMotion();
  return (
    <Animated.View key={names.length} entering={reduced ? undefined : FadeIn.delay(1300).duration(600)} style={{ position: "absolute", top: y + 6, left: 0, right: 0, flexDirection: "row" }}>
      {names.map((name, i) => <Text key={i} maxFontSizeMultiplier={1.15} accessibilityLabel={name ? `${name}, still to find` : undefined} style={[t.note, { flex: 1, color: ink, fontSize: 15, lineHeight: 17, textAlign: "center", paddingHorizontal: 12 }]}>{name}</Text>)}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  ask: { backgroundColor: deep, borderTopLeftRadius: 30, borderTopRightRadius: 30, borderCurve: "continuous", flexGrow: 0, maxHeight: "92%" },
  remind: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 66, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderColor: "#fff6e62e", borderRadius: 4 },
  track: { width: 52, height: 32, borderRadius: 16, backgroundColor: "#8fa39c", padding: 3 },
  thumb: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#ffffff" },
});
