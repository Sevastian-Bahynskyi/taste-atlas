// Home. The garden fills the screen, one line above it says what tonight needs, and the thumb finds everything below.
import { type ReactNode, useCallback, useState } from "react";
import { RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, feel, Loading, Notice, OfflineNote, Press, Row, Section, Txt, useTheme, useToast } from "../../../kit";
import { Edge } from "../art/Cloth";
import { GardenMap } from "../art/Map";
import { Flower, Picture, useInks } from "../art/Print";
import { count, crops, dryBeds, type Garden as GardenData, onTable, ripeBeds, tonight, who } from "../model";
import { useNav } from "../nav";
import { MAP } from "../seed";
import { useGarden } from "../store";
import { Fence, Plant, useSignalNote } from "./parts";

export function Garden({ startPouring = false }: { startPouring?: boolean }) {
  const t = useTheme();
  const c = useInks();
  const safe = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const nav = useNav();
  const toast = useToast();
  const { garden, me, act, undo, phase, reload } = useGarden();
  const note = useSignalNote();
  const [pouring, setPouring] = useState(startPouring);
  const [done, setDone] = useState<string[]>([]);
  const [rainbow, setRainbow] = useState(0);
  const [thanks, setThanks] = useState<string | null>(null); // the id of the watering that finished the garden
  const [planting, setPlanting] = useState<string | null>(null);
  const [head, setHead] = useState(150);
  const [foot, setFoot] = useState(180); // the tallest it has been, so the garden keeps its size when buttons come and go

  const dry = dryBeds(garden), left = dry.filter((b) => !done.includes(b.id));
  const turn = tonight(garden);
  const mine = turn.by === me;
  const planted = garden.beds.some((b) => b.crop);
  // The whole garden on one screen where that costs at most a tenth of its size; otherwise it scrolls.
  const wide = Math.min(width, 520) / MAP.width;
  const k = t.big ? wide : wide * Math.max(0.88, Math.min(1, (height - head - foot + 8) / (MAP.height * wide)));
  const floor = (height - head - foot) / k;

  const finish = useCallback((beds: string[]) => {
    const all = beds.length === dry.length;
    // Saved at once, on this phone. If sending fails the note says so and it goes out later.
    const id = act({ type: "water", beds });
    setPouring(false);
    setDone([]);
    if (all) { feel.done(); setRainbow((n) => n + 1); }
    void id.then((e) => { if (all) setThanks(e.id); else toast({ text: `${count(beds.length)} ${beds.length === 1 ? "bed" : "beds"} watered`, undo: () => undo(e.id) }); }, () => {});
  }, [act, dry.length, toast, undo]);
  const soaked = useCallback((id: string) => {
    if (!dry.some((b) => b.id === id)) return;
    const next = done.includes(id) ? done : [...done, id];
    setDone(next);
    if (next.length === dry.length) setTimeout(() => finish(next), reduced ? 0 : 520);
  }, [done, dry, finish, reduced]);

  if (phase === "failed") {
    return (
      <View style={{ flex: 1, backgroundColor: t.colour.page, paddingTop: safe.top + 24 }}>
        <Notice art={<Fence />} title="The gate is stuck" text="The garden didn’t load, and this phone has no older copy to show. Your own notes are safe." action={{ label: "Try again", busy: "Fetching the garden", onPress: reload }} />
      </View>
    );
  }

  const loading = phase === "loading";
  const next = garden.evenings.find((e) => e.day > 0 && !e.rain);
  const lastWatered = garden.diary.find((e) => e.kind === "water");
  const words = loading ? { big: "One moment", small: "Fetching the garden." } : pouring
    ? { big: left.length ? `${count(left.length)} to go` : "All of them", small: "Drag the can over the pale soil." }
    : !planted ? { big: "Bare soil", small: "Press a bed and say what grows there." }
    : dry.length ? { big: `${count(dry.length)} dry ${dry.length === 1 ? "bed" : "beds"}`, small: mine ? "Tonight is yours." : turn.by ? `${who(turn.by).name} waters tonight.` : "Nobody is down for tonight." }
    : { big: "All watered", small: `${lastWatered ? `By ${lastWatered.by === me ? "you" : who(lastWatered.by).name}, ${lastWatered.at}. ` : ""}${next?.by ? `${next.by === me ? "You are" : `${who(next.by).name} is`} next.` : ""}` };

  const bar = (
    <View onLayout={(e) => { const h = e.nativeEvent.layout.height; setFoot((was) => Math.max(was, h)); }}>
      <Edge colour={t.colour.page} />
      <View style={{ backgroundColor: t.colour.page, paddingHorizontal: 12, paddingTop: 6, paddingBottom: Math.max(safe.bottom, 12), gap: 8 }}>
        {note && <View style={{ borderRadius: 12, overflow: "hidden" }}><OfflineNote text={note} /></View>}
        {pouring ? (
          <Pair>
            <Button look="quiet" label="Stop" onPress={() => { setPouring(false); setDone([]); }} style={t.big ? undefined : { width: 116 }} />
            <Button label={done.length ? `Done, ${done.length} ${done.length === 1 ? "bed" : "beds"}` : `All ${dry.length} are done`} onPress={() => finish(done.length ? done : dry.map((b) => b.id))} style={t.big ? undefined : { flex: 1 }} />
          </Pair>
        ) : thanks && !dry.length ? (
          <Animated.View entering={reduced ? undefined : FadeIn.duration(200)} style={{ gap: 10, paddingHorizontal: 6 }}>
            <Txt as="heading">{`Thank you, ${who(me).name}`}</Txt>
            <Pair>
              <Button look="quiet" label="Undo" onPress={() => { undo(thanks); setThanks(null); setRainbow(0); }} style={t.big ? undefined : { width: 116 }} />
              <Button label="Good night" onPress={() => { setThanks(null); setRainbow(0); }} style={t.big ? undefined : { flex: 1 }} />
            </Pair>
          </Animated.View>
        ) : (
          <>
            {dry.length > 0 && !loading && <Button look={mine || !turn.by ? "main" : "quiet"} label={mine ? "Pick up the can" : turn.by ? "I’ll water instead" : "I’ll water tonight"} onPress={() => setPouring(true)} />}
            <Pair>
              <Door label="Turns" fact={mine ? "You tonight" : turn.by ? `${who(turn.by).name} tonight` : "Open tonight"} onPress={() => nav.go({ name: "turns" })} />
              <Door label="Ripe" fact={ripeBeds(garden).length ? `In ${ripeBeds(garden).length} beds` : "Nothing yet"} onPress={() => nav.go({ name: "ripe" })} />
              <Door label="Free" fact={onTable(garden).length ? `${onTable(garden).length} things` : "Empty table"} onPress={() => nav.go({ name: "table" })} />
            </Pair>
          </>
        )}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.lawn, overflow: "hidden" }}>
      <ScrollView
        scrollEnabled={!pouring}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => { void reload().catch(() => {}); }} tintColor={t.colour.onBrand} progressViewOffset={safe.top} />}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View onLayout={(e) => setHead(e.nativeEvent.layout.height)} style={{ zIndex: 1, paddingTop: safe.top + 6, paddingHorizontal: t.space.gutter, paddingBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
          <View style={{ flex: 1 }} accessible accessibilityRole="header" accessibilityLiveRegion="polite" accessibilityLabel={`${words.big}. ${words.small}`}>
            <Txt as="display" tone="onBrand" numberOfLines={t.big ? 2 : 1} adjustsFontSizeToFit style={!t.big && words.big.length > 13 ? { fontSize: 33 } : undefined}>{words.big}</Txt>
            <Txt as="strong" tone="onBrand">{words.small}</Txt>
          </View>
          {!pouring && (
            <Press kind="card" onPress={() => nav.go({ name: "you" })} accessibilityLabel={`You are ${who(me).name}. Settings and diary`}><Flower of={who(me)} size={52} /></Press>
          )}
        </View>
        <View style={{ alignItems: "center" }}>
          <Loading on={loading} label="Fetching the garden">
            <GardenMap garden={garden} k={k} pouring={pouring} rainbow={rainbow} floor={t.big ? undefined : floor} onSoaked={soaked} onBed={(id) => (garden.beds.find((b) => b.id === id)?.crop ? nav.go({ name: "bed", bed: id }) : setPlanting(id))} onTurns={() => nav.go({ name: "turns" })} onTable={() => nav.go({ name: "table" })} />
          </Loading>
        </View>
        {t.big && <View style={{ marginTop: 16 }}>{bar}<InWords garden={garden} onBed={(bed) => nav.go({ name: "bed", bed })} /></View>}
        {!t.big && <View style={{ height: foot }} />}
      </ScrollView>
      {!t.big && <View style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>{bar}</View>}
      <Plant bed={planting} onClose={() => setPlanting(null)} />
    </View>
  );
}

/** Side by side, or one under another when the letters are large. */
function Pair({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <View style={{ flexDirection: t.big ? "column" : "row", gap: 8 }}>{children}</View>;
}

function Door({ label, fact, onPress }: { label: string; fact: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} accessibilityLabel={`${label}. ${fact}`} outer={t.big ? undefined : { flex: 1 }} style={{ minHeight: 60, borderRadius: 18, paddingVertical: 6, paddingHorizontal: 6, alignItems: "center", justifyContent: "center", backgroundColor: t.colour.surface }}>
      <Txt as="button" style={{ lineHeight: undefined }}>{label}</Txt>
      <Txt as="note" tone="soft" numberOfLines={1} maxFontSizeMultiplier={1.6} >{fact}</Txt>
    </Press>
  );
}

/** At the largest letters the map's labels are too small to be the only way in, so the beds are also a list. */
function InWords({ garden, onBed }: { garden: GardenData; onBed: (id: string) => void }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.colour.page, paddingBottom: 48 }}>
      <Section title="Every bed">
        {garden.beds.filter((b) => b.crop).map((b) => (
          <Row key={b.id} leading={<Picture kind={b.crop!} size={52} />} title={crops[b.crop!].name} detail={[b.dry ? "Dry" : "Watered", b.ripe ? `${b.ripe} ripe` : b.soon].filter(Boolean).join(". ")} onPress={() => onBed(b.id)} />
        ))}
      </Section>
    </View>
  );
}
