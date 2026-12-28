// What happened, newest first, under four weeks of evenings: whose flower stands there is who came with the can.
import { useWindowDimensions, View } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { Notice, Row, Screen, Section, Txt, useTheme } from "../../../kit";
import { Flower, Picture, useInks } from "../art/Print";
import { circle, leaf } from "../art/shapes";
import { day, type Entry, who } from "../model";
import { useNav } from "../nav";
import { lastWeeks } from "../seed";
import { useGarden } from "../store";
import { useSignalNote, Waves } from "./parts";

export function Diary() {
  const t = useTheme();
  const nav = useNav();
  const note = useSignalNote();
  const { garden, me } = useGarden();
  const { width } = useWindowDimensions();
  const days = [...new Set(garden.diary.map((e) => e.day))];
  const cell = (Math.min(width, 520) - t.space.gutter * 2) / 7;
  const came = lastWeeks.filter((w) => w && w !== "rain").length, rained = lastWeeks.filter((w) => w === "rain").length;
  const tonightBy = garden.diary.find((e) => e.day === 0 && e.kind === "water" && e.at > "17")?.by;

  if (!garden.diary.length) {
    return <Screen title="Diary" onBack={nav.back} offline={note} hero={<Waves />}><Notice title="Page one" text="The first time somebody waters, picks or puts something out, it is written here by itself." action={{ label: "To the garden", onPress: nav.back }} /></Screen>;
  }
  return (
    <Screen
      title="Diary"
      onBack={nav.back}
      offline={note}
      hero={
        <View>
          <View accessible accessibilityLabel={`The last four weeks: somebody came on ${came} evenings, it rained on ${rained}, and once nobody came.`} style={{ paddingHorizontal: t.space.gutter, flexDirection: "row", flexWrap: "wrap" }}>
            {[...lastWeeks.slice(1), tonightBy ?? "tonight"].map((w, i) => (
              <View key={i} style={{ width: cell, height: cell, alignItems: "center", justifyContent: "center" }}>
                {w === "rain" ? <Drop size={cell - 8} /> : w === null || w === "tonight" ? <Blank size={cell - 8} tonight={w === "tonight"} /> : <Flower of={who(w)} size={cell - 6} />}
              </View>
            ))}
          </View>
          <Txt as="note" style={{ paddingHorizontal: t.space.gutter, paddingTop: 8, paddingBottom: 18 }}>{`Four weeks: ${came} evenings watered by hand, ${rained} by rain. On 29 July nobody came.`}</Txt>
          <Waves />
        </View>
      }
    >
      {days.map((d) => (
        <Section key={d} title={d === 0 ? "Today" : d === -1 ? "Yesterday" : `${day(d).weekday} ${day(d).date} ${day(d).month}`}>
          {garden.diary.filter((e) => e.day === d).map((e) => <Line key={e.id} entry={e} me={me} />)}
        </Section>
      ))}
    </Screen>
  );
}

function Line({ entry: e, me }: { entry: Entry; me: string }) {
  return <Row leading={e.picture ? <Picture kind={e.picture} size={46} /> : <Flower of={who(e.by)} size={46} />} title={`${e.by === me ? "You" : who(e.by).name} ${e.text}`} detail={e.at} />;
}

function Drop({ size }: { size: number }) {
  const c = useInks();
  return <Svg width={size} height={size} viewBox="-50 -50 100 100"><Path d={leaf(0, -44, Math.PI / 2, 84, 66, 0.86, 0.9)} fill={c.blue} /></Svg>;
}
function Blank({ size, tonight }: { size: number; tonight: boolean }) {
  const c = useInks();
  return <Svg width={size} height={size} viewBox="-50 -50 100 100"><G><Path d={circle(0, 0, 41)} fill={tonight ? "none" : c.dust} stroke={c.dark} strokeWidth={tonight ? 7 : 0} strokeDasharray={[14, 11]} /></G></Svg>;
}
