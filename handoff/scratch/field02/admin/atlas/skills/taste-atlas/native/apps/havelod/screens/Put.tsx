// Putting something out. One form, filled by pressing; the keyboard is only needed for a note.
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Button, Chip, Chips, Field, IconButton, Txt, useTheme, useToast } from "../../../kit";
import type { Produce } from "../art/plants";
import { crops, day } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";
import { Choices, Stepper } from "./parts";

type Kind = { id: Produce; crop: Produce; name: string; unit: [string, string] };
const of = (id: keyof typeof crops): Kind => ({ id, crop: id, name: crops[id].name, unit: [crops[id].one, crops[id].many] });
const kinds: Kind[] = [
  of("courgette"), of("tomato"), of("beetroot"), of("bean"), of("dahlia"),
  { id: "apple", crop: "apple", name: "Apples", unit: ["apple", "apples"] },
  { id: "jar", crop: "jar", name: "A jar", unit: ["jar", "jars"] },
  of("lettuce"),
  { id: "box", crop: "box", name: "Something else", unit: ["thing", "things"] },
];
const untils = [0, 1, 2, 3].map((d) => (d ? day(d).weekday : "Tonight"));

export function Put() {
  const t = useTheme();
  const nav = useNav();
  const toast = useToast();
  const { act, undo } = useGarden();
  const [kind, setKind] = useState<Produce>();
  const [n, setN] = useState(3);
  const [until, setUntil] = useState(untils[2]!);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const chosen = kinds.find((k) => k.id === kind);
  const missing = tried && !chosen ? "Say what it is first. Press a picture." : tried && kind === "box" && !note.trim() ? "Say what it is, so people know before they walk over" : undefined;

  function put() {
    setTried(true);
    if (!chosen || (kind === "box" && !note.trim())) return;
    const name = kind === "box" ? note.trim().slice(0, 28) : chosen.name === "A jar" ? "Preserves" : chosen.name;
    return act({ type: "put", kind: chosen.id, name, count: n, unit: chosen.unit, until: until === "Tonight" ? "tonight" : until, note: note.trim() || undefined })
      .then((e) => { nav.back(); toast({ text: "On the table. Everyone can see it", undo: () => undo(e.id) }); });
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets style={{ backgroundColor: t.colour.sheet }} contentContainerStyle={{ padding: t.space.gutter, paddingTop: 20, paddingBottom: 40, gap: 20 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <Txt as="title" style={{ flex: 1 }}>What have you got?</Txt>
        <IconButton name="close" label="Close" onPress={nav.back} />
      </View>
      <Choices options={kinds} value={kind} onChoose={setKind} />
      {missing && !chosen && <Txt as="strong" tone="badText" accessibilityLiveRegion="assertive">{missing}</Txt>}
      <View style={{ flexDirection: t.big ? "column" : "row", justifyContent: "space-between", alignItems: t.big ? "flex-start" : "center" }}>
        <Txt as="heading">How many</Txt>
        <Stepper label="How many" min={1} max={40} value={n} onChange={setN} />
      </View>
      <View style={{ gap: 10 }}>
        <Txt as="heading">Until</Txt>
        <Chips label="Until when">{untils.map((u) => <Chip key={u} single label={u} selected={until === u} onPress={() => setUntil(u)} />)}</Chips>
      </View>
      <Field label={kind === "box" ? "What it is" : "A note, if it needs one"} value={note} onChangeText={setNote} placeholder={kind === "box" ? "Six strawberry plants" : "Please bring the jars back"} maxLength={80} returnKeyType="done" error={chosen ? missing : undefined} />
      <Button label="Put it out" busy="Laying the table" done="On the table" onPress={put} />
    </ScrollView>
  );
}
