// The screens do not know which router they live in. The lab passes expo-router, the website a small stack in memory.
import { createContext, useContext } from "react";

export type Place =
  | { name: "garden" } | { name: "join" } | { name: "ripe" } | { name: "bed"; bed: string } | { name: "turns" }
  | { name: "table"; thing?: string } | { name: "put" } | { name: "diary" } | { name: "you" };
type Nav = { go: (to: Place) => void; back: () => void; /** Shows the switches for bad days in the settings: ?try=1 */ trying?: boolean };

const Context = createContext<Nav>({ go: () => {}, back: () => {} });
export const NavProvider = Context.Provider;
export const useNav = () => useContext(Context);
