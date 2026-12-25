// First run. The link already knew the garden, so there is one question, and it is answered by pressing your own name.
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, Press, Txt, useTheme } from "../../../kit";
import { Edge } from "../art/Cloth";
import { Flower, useInks } from "../art/Print";
import { households } from "../model";
import { useNav } from "../nav";
import { useGarden } from "../store";

export function Join() {
  const t = useTheme();
  const c = useInks();
  const safe = useSafeAreaInsets();
  const { join } = useGarden();
  const nav = useNav();
  return (
    <ScrollView style={{ backgroundColor: t.colour.page }} contentContainerStyle={{ paddingBottom: safe.bottom + 24 }}>
      <View style={{ backgroundColor: c.grass, paddingTop: safe.top + 28, paddingHorizontal: t.space.gutter, paddingBottom: 22, gap: 6 }}>
        <Txt as="strong" tone="onBrand">Welcome to Svaleager</Txt>
        <Txt as="display" tone="onBrand" accessibilityRole="header">Who is this phone for?</Txt>
      </View>
      <View style={{ backgroundColor: c.grass }}><Edge colour={t.colour.page} /></View>
      <View style={{ paddingHorizontal: 12, paddingTop: 10, gap: 8 }}>
        {households.map((h) => (
          <Press key={h.id} kind="card" onPress={() => { join(h.id); nav.go({ name: "garden" }); }} accessibilityLabel={[h.name, h.with && `with ${h.with}`, h.plot].filter(Boolean).join(", ")} style={{ flexDirection: "row", alignItems: "center", gap: 16, minHeight: 76, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, backgroundColor: t.colour.surface }}>
            <Flower of={h} size={56} />
            <View style={{ flex: 1 }}><Txt as="heading">{h.name}</Txt><Txt as="note" tone="soft">{h.with ? `${h.plot}, with ${h.with}` : h.plot}</Txt></View>
            <Icon name="next" size={24} />
          </Press>
        ))}
      </View>
      <Txt tone="soft" style={{ margin: t.space.gutter }}>Not on the list? Ruth keeps the keys and adds people. She is at plot 1 most mornings.</Txt>
    </ScrollView>
  );
}
