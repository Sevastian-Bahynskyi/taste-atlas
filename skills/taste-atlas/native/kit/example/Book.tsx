// Booking, inside a native form sheet. One question per line, the error where the mistake is, and the button says how it went.
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Button, Chip, Chips, Field, IconButton, SwitchRow, Txt, useTheme } from "..";
import { wait } from "./data";

const days = [{ d: "Sat 26" }, { d: "Sun 27", taken: true }, { d: "Mon 28" }, { d: "Tue 29" }, { d: "Wed 30" }];

export function Book({ onClose, tried = false }: { onClose: () => void; tried?: boolean }) {
  const t = useTheme();
  const [day, setDay] = useState("Mon 28");
  const [plan, setPlan] = useState("Swimming at Lyngskjær");
  const [crew, setCrew] = useState(tried ? "9" : "");
  const [checked, setChecked] = useState(tried);
  const [night, setNight] = useState(false);
  const [tell, setTell] = useState(true);
  const count = Number(crew);
  const crewError = !crew ? "Say how many so there are enough life jackets" : count > 6 ? "Sølvi carries six. Leave some ashore or go twice." : undefined;

  async function book() {
    await wait(1200);
    setTimeout(onClose, 1200);
  }
  return (
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets style={{ backgroundColor: t.colour.sheet }} contentContainerStyle={{ padding: t.space.gutter, paddingTop: 22, paddingBottom: 36, gap: 20 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Txt as="title" style={{ flex: 1 }}>Book Sølvi</Txt>
        <IconButton name="close" label="Close" onPress={onClose} />
      </View>
      <Chips label="Day">
        {days.map(({ d, taken }) => <Chip key={d} single label={d} selected={day === d} disabled={taken} onPress={() => setDay(d)} />)}
      </Chips>
      <Field label="Where to" value={plan} onChangeText={setPlan} returnKeyType="next" helper="The others see this in the log" />
      <Field label="People on board" value={crew} onChangeText={setCrew} placeholder="4" keyboardType="number-pad" maxLength={2} unit="of 6" error={checked ? crewError : undefined} />
      <View>
        <SwitchRow title="Overnight" detail="Back by noon the next day" value={night} onChange={setNight} />
        <SwitchRow title="Tell the others" detail="One message to four households" value={tell} onChange={setTell} />
      </View>
      <Button
        label={`Book ${day}`}
        busy="Booking"
        done={`${day} is yours`}
        stays
        onPress={() => { setChecked(true); return crewError ? undefined : book(); }}
      />
    </ScrollView>
  );
}
