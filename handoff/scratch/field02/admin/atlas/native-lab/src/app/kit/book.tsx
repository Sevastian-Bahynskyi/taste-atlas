import { router, useLocalSearchParams } from "expo-router";
import { Book } from "../../../../skills/taste-atlas/native/kit/example/Book";

export default function KitBook() {
  const { tried } = useLocalSearchParams<{ tried?: string }>();
  return <Book tried={!!tried} onClose={() => router.back()} />;
}
