import { useLocalSearchParams } from "expo-router";
import { screen } from "../../../../skills/taste-atlas/native/apps/havelod/App";
import { useGarden } from "../../../../skills/taste-atlas/native/apps/havelod/store";

/** Until the phone knows whose it is there is one question; after that, always the garden. */
export default function HavelodHome() {
  const { joined } = useGarden();
  const { pour } = useLocalSearchParams<{ pour?: string }>();
  return screen({ name: joined ? "garden" : "join" }, !!pour);
}
