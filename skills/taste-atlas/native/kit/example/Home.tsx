// The boat opens the app: when is it yours, is it ready, and one button. History, costs and people sit below or one push away.
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { Avatar, Button, Card, Faces, IconButton, Icon, NumberRoll, Progress, Reveal, Row, Screen, Section, Segmented, Txt, useTheme } from "..";
import { Boat, Water } from "./art";
import { costs, households, trips, wait } from "./data";

type Props = { onLog: () => void; onBook: () => void; onSettings: () => void };

export function Home({ onLog, onBook, onSettings }: Props) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const [period, setPeriod] = useState<keyof typeof costs>("July");
  const poster = t.name === "Regatta";
  const g = t.space.gutter;

  const hero = (
    <View>
      <Txt as="strong" style={{ paddingHorizontal: g }}>Yours from</Txt>
      <Txt as="display" numberOfLines={1} adjustsFontSizeToFit style={{ paddingHorizontal: g, marginTop: poster ? 4 : 2 }}>Fri 17:00</Txt>
      <View style={{ alignItems: "center", marginTop: poster ? -34 : 8, paddingBottom: poster ? 0 : t.name === "Buoy" ? 10 : 0 }}>
        {!poster && <Water width={width} height={58} />}
        <Reveal id={`boat-${t.name}`} from={poster ? "left" : "below"} distance={poster ? 120 : 30}><Boat width={Math.min(width - (poster ? 24 : 56), 420)} /></Reveal>
        {poster && <Water width={width} height={46} />}
      </View>
    </View>
  );

  return (
    <Screen
      title="Sølvi"
      hero={hero}
      onRefresh={() => wait(900)}
      actions={<><IconButton name="settings" label="Settings" onPress={onSettings} /><IconButton name="add" label="Book the boat" onPress={onBook} /></>}
      footer={<Button label="Ask Ingrid for the key" icon="key" busy="Asking Ingrid" done="She’ll leave it on board" onPress={() => wait(1600)} />}
    >
      <View style={{ marginHorizontal: g, marginTop: t.space.section }}>
        <Progress label="Diesel" value={41 / 120} text="41 of 120 L" low={0.2} />
      </View>
      <Section title="Before you cast off" note="Forecast for Berth 14 from 17:00, updated 20 minutes ago.">
        <Row leading={<Icon name="wind" />} title="Wind" detail="South-west, easing after eight" value="6 m/s" />
        <Row leading={<Icon name="tools" />} title="Bilge pump" detail="Jonas is waiting for a new float switch. Pump by hand." />
        <Row leading={<Avatar name="Ingrid Moen" size={32} />} title="Ingrid has the key" detail="Back at the berth on Friday, about four" />
      </Section>

      <Section title="Last out" action={{ label: "Whole log", onPress: onLog }}>
        {trips.slice(0, 2).map((trip) => <Row key={trip.id} title={trip.where} detail={`${trip.who.split(" ")[0]}, ${trip.when}`} value={`${trip.litres} L`} onPress={onLog} />)}
      </Section>

      <View style={{ marginTop: t.space.section, marginHorizontal: g, gap: 14 }}>
        <Txt as="heading">Your share</Txt>
        <Segmented label="Period" options={["June", "July", "Season"] as const} value={period} onChange={setPeriod} />
        <Card fill={t.shape.list === "tiles" ? "surface" : "page"} style={t.shape.list === "tiles" ? undefined : { padding: 0, borderRadius: 0 }}>
          <NumberRoll label="Your share" value={costs[period].share} />
          <View style={{ flexDirection: t.big ? "column" : "row", alignItems: t.big ? "flex-start" : "center", gap: 12, marginTop: 10 }}>
            <Faces names={households} size={34} on={t.shape.list === "tiles" ? t.colour.surface : t.colour.page} />
            <Txt as="note" tone="soft" style={t.big ? undefined : { flex: 1 }}>One fifth of what the boat cost, minus what you paid</Txt>
          </View>
        </Card>
      </View>
    </Screen>
  );
}
