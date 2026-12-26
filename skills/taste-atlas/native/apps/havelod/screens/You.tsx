// This phone: whose it is, whether it buzzes, and, with ?try=1 in the address, the switches that make the bad days easy to look at.
import { useState } from "react";
import { View } from "react-native";
import { Button, feel, Row, Screen, Section, setHaptics, SwitchRow, Txt, useTheme } from "../../../kit";
import { Flower } from "../art/Print";
import { who } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";
import { useSignalNote, Waves } from "./parts";

let buzzing = true; // lives as long as the app runs; a real app writes it to storage

export function You() {
  const t = useTheme();
  const nav = useNav();
  const note = useSignalNote();
  const { me, garden, signal, setSignal, startOver } = useGarden();
  const [buzz, setBuzz] = useState(buzzing);
  const home = who(me);
  return (
    <Screen
      title={home.name}
      onBack={nav.back}
      offline={note}
      hero={
        <View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: t.space.gutter, paddingBottom: 18 }}>
            <Flower of={home} size={92} />
            <View style={{ flex: 1 }}><Txt as="strong">{home.plot}</Txt>{home.with && <Txt as="strong">{`with ${home.with}`}</Txt>}<Txt as="note">Svaleager</Txt></View>
          </View>
          <Waves />
        </View>
      }
    >
      <Section>
        <Row title="Diary" detail={garden.diary[0] ? `Last entry ${garden.diary[0].at}` : "Nothing yet"} onPress={() => nav.go({ name: "diary" })} />
        <Row title="This is somebody else’s phone" detail="Choose another household" onPress={() => nav.go({ name: "join" })} />
        <SwitchRow title="Buzz when soil gets wet" detail="And when something is saved" value={buzz} onChange={(on) => { buzzing = on; setHaptics(on); setBuzz(on); if (on) feel.done(); }} />
      </Section>
      {nav.trying && <Section title="For trying things out" note="This garden is an example that lives on this phone. Svaleager and its people are made up.">
        <SwitchRow title="No signal" detail="As behind the shed" value={signal === "none"} onChange={(on) => setSignal(on ? "none" : "good")} />
        <SwitchRow title="Sending fails" detail="Things stay on the phone and wait" value={signal === "failing"} onChange={(on) => setSignal(on ? "failing" : "good")} />
      </Section>}
      <View style={{ padding: t.space.gutter, gap: 10 }}>
        <Button look="quiet" label="See the first day" onPress={() => { startOver(true); nav.go({ name: "garden" }); }} />
        <Button look="quiet" label="Start this evening again" onPress={() => { startOver(false); nav.go({ name: "garden" }); }} />
      </View>
    </Screen>
  );
}
