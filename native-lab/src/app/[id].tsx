import { useLocalSearchParams } from "expo-router";
import { Stage } from "../stage";

// Each demo is a whole screen: it owns its background, safe areas and status bar. The lab only adds a transparent back button.
export default function Demo() {
  const { id, at } = useLocalSearchParams<{ id: string; at?: string }>();
  return <Stage id={id} at={at} />;
}
