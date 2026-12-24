// Every part of the kit in every state, on one page, with the switches that change the theme under it. Copy it into your app
// behind a development flag and re-read it after each change to the theme file.
import { useState } from "react";
import { View } from "react-native";
import {
  Avatar, Button, Card, Chip, Chips, Faces, Field, IconButton, Loading, Notice, NumberRoll, OfflineNote, Photo, Progress, Row, Screen, Section, Segmented, Sheet, SwitchRow,
  Txt, type TypeRole, useTheme, useToast,
} from "..";
import { trips, wait } from "./data";

export type Look = { theme: "Regatta" | "Buoy" | "Logbook"; appearance: "Light" | "Dark"; text: "Normal" | "Large" };
type Props = { look: Look; onLook: (l: Look) => void; onBack: () => void; photo?: string };

const roles: [TypeRole, string][] = [["display", "17:00"], ["title", "Berth 14"], ["heading", "Before you cast off"], ["strong", "Overnight at Kalvøya"], ["body", "Pump by hand until the new float switch is in."], ["note", "Updated 20 minutes ago"]];

export function Parts({ look, onLook, onBack, photo }: Props) {
  const t = useTheme();
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [day, setDay] = useState("Mon");
  const [total, setTotal] = useState(980);
  const [quiet, setQuiet] = useState(true);
  const [litres, setLitres] = useState("140");
  const g = t.space.gutter;
  const block = { marginTop: t.space.section, marginHorizontal: g, gap: 14 } as const;

  return (
    <Screen title="Workshop" onBack={onBack} hero={
      <View style={{ paddingHorizontal: g, paddingBottom: 20, gap: 10 }}>
        <Segmented label="Theme" options={["Regatta", "Buoy", "Logbook"] as const} value={look.theme} onChange={(theme) => onLook({ ...look, theme })} />
        <Segmented label="Appearance" options={["Light", "Dark"] as const} value={look.appearance} onChange={(appearance) => onLook({ ...look, appearance })} />
        <Segmented label="Text size" options={["Normal", "Large"] as const} value={look.text} onChange={(text) => onLook({ ...look, text })} />
      </View>
    }>
      <OfflineNote text="Offline. This is the log as of 09:12." />
      <View style={block}>{roles.map(([role, words]) => <Txt key={role} as={role}>{words}</Txt>)}</View>

      <View style={block}>
        <Txt as="heading">Press</Txt>
        <Button label="Take the key" icon="key" busy="Asking Ingrid" done="It’s yours" onPress={() => wait(1400)} />
        <Button label="Log a trip" look="quiet" busy="Saving" failed="No signal. Try again" onPress={() => wait(1000).then(() => Promise.reject(new Error("offline")))} />
        <Button label="Leave the boat share" look="danger" onPress={() => toast({ text: "You left Sølvi", undo: () => {} })} />
        <Button label="" state="busy" busy="Asking Ingrid" onPress={() => {}} />
        <Button label="" state="done" done="It’s yours" onPress={() => {}} />
        <Button label="" state="failed" failed="No signal. Try again" onPress={() => {}} />
        <Button label="Full on Sunday" disabled onPress={() => {}} />
        <View style={{ flexDirection: "row", gap: 12 }}>
          <IconButton name="add" label="Add" filled onPress={() => setTotal(total + 1140)} /><IconButton name="more" label="More" onPress={() => setSheet(true)} /><IconButton name="receipt" label="Receipts" disabled onPress={() => {}} />
        </View>
      </View>

      <View style={block}>
        <Txt as="heading">Choose</Txt>
        <Chips label="Day">{["Sat", "Sun", "Mon", "Tue"].map((d) => <Chip key={d} single label={d} selected={d === day} disabled={d === "Sun"} onPress={() => setDay(d)} />)}</Chips>
        <Field label="Diesel added" value={litres} onChangeText={setLitres} keyboardType="number-pad" unit="L" error={Number(litres) > 120 ? "The tank holds 120 L" : undefined} helper="From the pump, not the gauge" />
        <Field label="Note for the next crew" placeholder="Fender on the left is losing air" helper="Shown until someone ticks it off" />
      </View>

      <Section title="Rows" note="A note under a section explains the section, not the app.">
        <Row leading={<Avatar name="Berit Aasen" />} title="Overnight at Kalvøya" detail="Berit, 12 to 13 July" value="24 L" onPress={() => {}} />
        <SwitchRow title="Quiet after ten" detail="No messages until morning" value={quiet} onChange={setQuiet} />
        <Row title="Berth" value="14" />
      </Section>

      <View style={block}>
        <Txt as="heading">Amounts</Txt>
        <NumberRoll label="Balance" value={`${total.toLocaleString("en-GB")} kr`} />
        <Progress label="Diesel" value={0.72} text="86 of 120 L" low={0.2} />
        <Progress label="Drinking water" value={0.12} text="5 of 40 L" low={0.2} />
        <Faces names={["Ingrid Moen", "Tariq Lund", "Berit Aasen", "Jonas Vik"]} />
      </View>

      <Loading on><Section title="July">{trips.slice(0, 2).map((x) => <Row key={x.id} leading={<Avatar name={x.who} />} title={x.where} detail={x.when} value="24 L" />)}</Section></Loading>

      <View style={block}>
        <Card fill="brand" onPress={() => setSheet(true)} label="Season card">
          <Txt as="note" style={{ fontWeight: "700" }}>Season card</Txt>
          <Txt as="title" style={{ marginTop: 28 }}>Sølvi, 1971</Txt>
        </Card>
        <Photo alt="Sølvi at her berth in June" source={photo ? { uri: photo } : undefined} ratio={16 / 9} colour="#7fa3b0" />
      </View>

      <Notice title="Nobody’s out" text="The boat is free from Sunday evening until Friday." action={{ label: "Book it", onPress: () => setSheet(true) }} />

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Swap days?">
        <Txt>Tariq has Saturday and would rather have Monday.</Txt>
        <Button label="Swap" busy="Swapping" done="Swapped" onPress={() => wait(900).then(() => setTimeout(() => setSheet(false), 900))} />
        <Button label="Keep Monday" look="quiet" onPress={() => setSheet(false)} />
      </Sheet>
    </Screen>
  );
}
