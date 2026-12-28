import { useLocalSearchParams } from "expo-router";
import { screen } from "../../../../skills/taste-atlas/native/apps/havelod/App";
import type { Place } from "../../../../skills/taste-atlas/native/apps/havelod/nav";

export default function HavelodPlace() {
  const params = useLocalSearchParams<{ place: string; bed?: string; thing?: string }>();
  return screen({ name: params.place, bed: params.bed ?? "glass", thing: params.thing } as Place);
}
