// What is ripe, most first, and what is not and when.
import { View } from "react-native";
import { Notice, Row, Screen, Section, useTheme } from "../../../kit";
import { Picture } from "../art/Print";
import { crops, ripeBeds } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";
import { useSignalNote, Waves } from "./parts";

export function Ripe() {
  const { garden } = useGarden();
  const t = useTheme();
  const nav = useNav();
  const note = useSignalNote();
  const ripe = ripeBeds(garden).sort((a, b) => b.ripe - a.ripe);
  const later = garden.beds.filter((b) => b.crop && !b.ripe);
  return (
    <Screen title="Ripe now" onBack={nav.back} offline={note} hero={<Waves />}>
      {ripe.length > 0 ? (
        <Section>
          {ripe.map((b) => <Row key={b.id} leading={<Picture kind={b.crop!} size={64} />} title={crops[b.crop!].name} detail={crops[b.crop!].tip} value={String(b.ripe)} onPress={() => nav.go({ name: "bed", bed: b.id })} />)}
        </Section>
      ) : (
        <Notice title="Nothing yet" text={later.length ? "Give it a few warm days. Whoever sees the first one tells the others here." : "Nothing is planted, so nothing is ripe. Start with a bed on the map."} action={{ label: "Back to the garden", onPress: nav.back }} />
      )}
      {later.length > 0 && (
        <Section title="Leave these">
          {later.map((b) => <Row key={b.id} leading={<View style={{ opacity: t.isDark ? 0.75 : 0.6 }}><Picture kind={b.crop!} size={48} /></View>} title={crops[b.crop!].name} detail={b.soon ?? "All picked for now"} onPress={() => nav.go({ name: "bed", bed: b.id })} />)}
        </Section>
      )}
    </Screen>
  );
}
