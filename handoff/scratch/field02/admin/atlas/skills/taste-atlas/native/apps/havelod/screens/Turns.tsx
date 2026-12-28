// Who waters when. Fourteen evenings; rain takes some of them.
import { useState } from "react";
import { View } from "react-native";
import { Button, Icon, Ink, Press, Screen, Sheet, Txt, useTheme, useToast } from "../../../kit";
import { Flower, useInks } from "../art/Print";
import { day, type Evening, households, tonight, who } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";
import { useSignalNote, Waves } from "./parts";

export function Turns({ ask }: { ask?: number }) {
  const t = useTheme();
  const nav = useNav();
  const toast = useToast();
  const note = useSignalNote();
  const { garden, me, act, undo } = useGarden();
  const [open, setOpen] = useState<number | null>(ask ?? null);
  const chosen = garden.evenings.find((e) => e.day === open);
  const now = tonight(garden);
  const mine = garden.evenings.find((e) => e.by === me && !e.rain);
  const free = garden.evenings.filter((e) => !e.by && !e.rain).length;

  async function change(evening: Evening, by: string | null) {
    const e = await act({ type: "evening", day: evening.day, taker: by });
    setOpen(null);
    const d = day(evening.day);
    toast({ text: by ? `${evening.day === 0 ? "Tonight" : d.weekday} is yours` : `${evening.day === 0 ? "Tonight" : d.weekday} is open. Everyone can see it`, undo: () => undo(e.id) });
  }

  const hero = (
    <View>
      <View style={{ flexDirection: t.big ? "column" : "row", alignItems: t.big ? "flex-start" : "center", gap: 14, paddingHorizontal: t.space.gutter, paddingBottom: 20 }}>
        {now.by && <Flower of={who(now.by)} size={84} />}
        <View style={t.big ? undefined : { flex: 1 }}>
          <Txt as="heading">{now.by ? (now.by === me ? "You water tonight" : `${who(now.by).name} waters tonight`) : "Tonight is open"}</Txt>
          <Txt as="note">{mine && mine.day > 0 ? `Your next evening is ${day(mine.day).weekday} ${day(mine.day).date}.` : free ? `${free === 1 ? "One evening needs" : `${free} evenings need`} somebody.` : "Every evening has somebody."}</Txt>
        </View>
      </View>
      <Waves />
    </View>
  );

  return (
    <Screen title="Turns" onBack={nav.back} offline={note} hero={hero}>
      <View style={{ paddingHorizontal: 12, paddingTop: 14, gap: 6 }}>
        {garden.evenings.map((e) => <Line key={e.day} evening={e} mine={e.by === me} onPress={() => setOpen(e.day)} />)}
      </View>
      <Sheet open={!!chosen} onClose={() => setOpen(null)} title={chosen ? (chosen.day === 0 ? "Tonight" : day(chosen.day).weekday) : ""}>
        {chosen && <Txt as="strong">{`${day(chosen.day).weekday} ${day(chosen.day).date} ${day(chosen.day).month}`}</Txt>}
        {chosen && (chosen.by === me ? (
          <>
            <Txt>If you can’t come, the evening opens up and the other households see it. Nobody has to answer you.</Txt>
            <Button label="I can’t that evening" busy="Telling the others" onPress={() => change(chosen, null)} />
          </>
        ) : chosen.by ? (
          <>
            <Txt>{`${who(chosen.by).name}${who(chosen.by).with ? `, with ${who(chosen.by).with},` : ""} has this evening. If you take it, ${who(chosen.by).name} gets a message.`}</Txt>
            <Button look="quiet" label={`Take it from ${who(chosen.by).name}`} busy="Changing it" onPress={() => change(chosen, me)} />
          </>
        ) : (
          <>
            <Txt>Nobody is down for this evening yet. It takes about twenty minutes with two cans.</Txt>
            <Button label="I’ll take it" busy="Writing you down" onPress={() => change(chosen, me)} />
          </>
        ))}
      </Sheet>
      <Txt as="note" tone="soft" style={{ margin: t.space.gutter }}>{`Turns go round the ${households.length} households. When rain is certain the evening drops out and everyone keeps their place.`}</Txt>
    </Screen>
  );
}

function Line({ evening: e, mine, onPress }: { evening: Evening; mine: boolean; onPress: () => void }) {
  const t = useTheme();
  const c = useInks();
  const d = day(e.day);
  const open = !e.by && !e.rain;
  const title = e.rain ? "Rain does it" : e.by ? (mine ? "You" : who(e.by).name) : "Nobody yet";
  const detail = e.rain ? `${e.rain} mm expected, stay at home` : e.by ? who(e.by).with ? `with ${who(e.by).with}` : who(e.by).plot : "Press to take it";
  const fill = e.rain ? c.blue : mine ? c.grass : t.colour.surface;
  const body = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 60 }}>
      <View style={{ width: 62 }}>
        <Txt as="number" style={{ fontSize: 32, lineHeight: 34 }} maxFontSizeMultiplier={1.2}>{d.date}</Txt>
        <Txt as="note" maxFontSizeMultiplier={1.3} style={{ marginTop: -2 }}>{e.day === 0 ? "Tonight" : d.short}</Txt>
      </View>
      <View style={{ flex: 1 }}><Txt as="strong">{title}</Txt><Txt as="note">{detail}</Txt></View>
      {e.by ? <Flower of={who(e.by)} size={46} /> : open ? <Icon name="add" size={28} /> : null}
    </View>
  );
  const box = { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: open ? "transparent" : fill, borderWidth: open ? 3 : 0, borderStyle: "dashed", borderColor: t.colour.ink } as const;
  if (e.rain) return <View accessible accessibilityLabel={`${d.weekday} ${d.date}. ${title}, ${detail}`} style={box}><Ink value={t.isDark ? "page" : "surface"}>{body}</Ink></View>;
  return <Press kind="card" onPress={onPress} accessibilityLabel={`${d.weekday} ${d.date}. ${title}, ${detail}`} style={box}>{body}</Press>;
}
