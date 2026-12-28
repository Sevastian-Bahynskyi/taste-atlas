// The log: loading, a filter with an empty answer, removing with undo, and a costs view that failed once.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Avatar, Chip, Chips, IconButton, Loading, Notice, Row, Screen, Section, Segmented, useTheme, useToast } from "..";
import { Boat } from "./art";
import { costs, households, trips as all, wait } from "./data";

type Props = { onBack: () => void; onBook: () => void; /** Fixed states for previews. */ show?: "loading" | "error" | "offline" | "empty" };

export function Log({ onBack, onBook, show }: Props) {
  const t = useTheme();
  const toast = useToast();
  const [view, setView] = useState<"Trips" | "Costs">(show === "error" ? "Costs" : "Trips");
  const [who, setWho] = useState<string | null>(show === "empty" ? "Jonas Vik" : null);
  const [trips, setTrips] = useState(show === "empty" ? all.filter((x) => x.who !== "Jonas Vik") : all);
  const [ready, setReady] = useState(false);
  const [costsOk, setCostsOk] = useState(false);
  useEffect(() => { if (show !== "loading") void wait(show ? 0 : 900).then(() => setReady(true)); }, [show]);

  function remove(id: number) {
    const before = trips;
    setTrips(trips.filter((x) => x.id !== id));
    toast({ text: "Trip removed from the log", undo: () => setTrips(before) });
  }
  const shown = trips.filter((x) => !who || x.who === who);
  const name = who?.split(" ")[0];

  return (
    <Screen title="Log" onBack={onBack} offline={show === "offline" ? "Offline. This is the log as of 09:12; new trips are sent when you’re back." : undefined}>
      <View style={{ marginHorizontal: t.space.gutter, marginTop: 20, gap: 16 }}>
        <Segmented label="Show" options={["Trips", "Costs"] as const} value={view} onChange={setView} />
        {view === "Trips" && (
          <Chips label="Household">
            {households.map((h) => <Chip key={h} label={h.split(" ")[0]} selected={who === h} onPress={() => setWho(who === h ? null : h)} />)}
          </Chips>
        )}
      </View>
      {view === "Trips" ? (
        <Loading on={!ready} label="Loading the log">
          {shown.length ? (
            <Section title="July">
              {shown.map((trip) => (
                <Row
                  key={trip.id}
                  leading={<Avatar name={trip.who} />}
                  title={trip.where}
                  detail={`${trip.when}, ${trip.litres} L`}
                  trailing={ready ? <IconButton name="close" label={`Remove ${trip.where}`} onPress={() => remove(trip.id)} /> : undefined}
                />
              ))}
            </Section>
          ) : (
            <Notice art={<View style={{ marginBottom: 8 }}><Boat width={210} /></View>} title={`${name} hasn’t been out`} text="Nothing logged in July. The boat is free from Sunday evening until Friday." action={{ label: "Book it", onPress: onBook }} />
          )}
        </Loading>
      ) : costsOk ? (
        <Section title="July" note="Settled on the first of every month.">
          {costs.July.lines.map(([what, paid, sum]) => <Row key={what} title={what} detail={paid} value={sum} />)}
        </Section>
      ) : (
        <Notice title="Costs didn’t load" text="The log is fine. The shared account isn’t answering; it is usually back in a minute." action={{ label: "Try again", busy: "Asking again", onPress: () => wait(900).then(() => setCostsOk(true)) }} />
      )}
    </Screen>
  );
}
