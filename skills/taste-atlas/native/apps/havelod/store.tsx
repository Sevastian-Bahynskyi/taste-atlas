// One garden, shared. Holds the events of this session, sends them on, and tells the screens how the sending went.
// Replace `send` with your backend and keep the rest: the screens only know act(), undo() and the garden.
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { type Doing, type Event, type Garden, play, refuse } from "./model";
import { august, firstDay } from "./seed";

export type Signal = "good" | "none" | "failing";
export type Phase = "loading" | "ready" | "failed";

type Store = {
  garden: Garden;
  me: string;
  joined: boolean;
  join: (household: string) => void;
  /** Does it at once on this phone. Resolves when the others have it, or straight away when it has to wait for a signal. */
  act: (doing: Doing) => Promise<Event>;
  undo: (id: string) => void;
  signal: Signal;
  setSignal: (s: Signal) => void;
  waiting: number;
  retry: () => Promise<void>;
  phase: Phase;
  reload: () => Promise<void>;
  startOver: (empty: boolean) => void;
};
const Context = createContext<Store | null>(null);
export function useGarden() {
  const store = useContext(Context);
  if (!store) throw new Error("useGarden needs a <GardenProvider> above it");
  return store;
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
type Shared = { events: Event[]; gone: string[] };
type Message = ({ kind: "hello" } | { kind: "all" } & Shared) & { from: string };

type Props = {
  me?: string;
  empty?: boolean;
  phase?: Phase;
  signal?: Signal;
  /** Phones in the same room see each other. In the browser that is any other tab or frame; a real app puts its server here. */
  room?: string;
  children: ReactNode;
};

export function GardenProvider({ me: known, empty = false, phase: firstPhase = "ready", signal: firstSignal = "good", room, children }: Props) {
  const [me, setMe] = useState(known ?? "");
  const [first, setFirst] = useState(empty ? firstDay : august);
  const [shared, setShared] = useState<Shared>({ events: [], gone: [] });
  const [unsent, setUnsent] = useState<string[]>([]);
  const [signal, setSignalState] = useState(firstSignal);
  const [phase, setPhase] = useState(firstPhase);
  const phone = useRef(Math.random().toString(36).slice(2)).current;
  const channel = useRef<BroadcastChannel | null>(null);
  // What the callbacks below read, so they never work with an old garden.
  const now = useRef({ shared, unsent, signal, first });
  now.current = { shared, unsent, signal, first };

  const garden = useMemo(() => play(first, shared.events), [first, shared.events]);

  const tell = useCallback((state: Shared, holdBack: string[]) => {
    channel.current?.postMessage({ kind: "all", from: phone, events: state.events.filter((e) => !holdBack.includes(e.id)), gone: state.gone } satisfies Message);
  }, [phone]);

  useEffect(() => {
    if (!room || typeof BroadcastChannel === "undefined") return;
    const line = new BroadcastChannel(`havelod-${room}`);
    channel.current = line;
    line.onmessage = ({ data }: MessageEvent<Message>) => {
      if (data.from === phone || now.current.signal !== "good") return;
      if (data.kind === "hello") return tell(now.current.shared, now.current.unsent);
      setShared((mine) => {
        const gone = [...new Set([...mine.gone, ...data.gone])];
        const known = new Map([...data.events, ...mine.events].map((e) => [e.id, e]));
        const events = [...known.values()].filter((e) => !gone.includes(e.id)).sort((a, b) => (a.id < b.id ? -1 : 1));
        const same = events.length === mine.events.length && gone.length === mine.gone.length;
        return same ? mine : { events, gone };
      });
    };
    line.postMessage({ kind: "hello", from: phone } satisfies Message);
    return () => { line.close(); channel.current = null; };
  }, [room, phone, tell]);

  const change = useCallback((next: Shared, waiting: string[]) => {
    now.current = { ...now.current, shared: next, unsent: waiting };
    setShared(next);
    setUnsent(waiting);
  }, []);

  /** Stands in for the server: 500 ms, and "failing" for looking at the bad day. */
  const send = useCallback(async (id: string) => {
    await wait(500);
    if (now.current.signal !== "good") throw new Error("Not sent");
    const left = now.current.unsent.filter((x) => x !== id);
    change(now.current.shared, left);
    tell(now.current.shared, left);
  }, [change, tell]);

  const act = useCallback(async (doing: Doing) => {
    const { shared: s, unsent: u, first: f, signal: sig } = now.current;
    const no = refuse(play(f, s.events), doing);
    if (no) throw new Error(no);
    // Ids sort by time, so every phone plays the events in the same order.
    const event = { ...doing, id: `${Date.now().toString(36)}-${phone}`, by: me, at: clock() } as Event;
    change({ ...s, events: [...s.events, event] }, [...u, event.id]);
    if (sig !== "none") await send(event.id);
    return event;
  }, [change, me, phone, send]);

  const undo = useCallback((id: string) => {
    const { shared: s, unsent: u } = now.current;
    const next = { events: s.events.filter((e) => e.id !== id), gone: [...s.gone, id] };
    change(next, u.filter((x) => x !== id));
    if (now.current.signal === "good") tell(next, now.current.unsent);
  }, [change, tell]);

  const retry = useCallback(async () => { for (const id of [...now.current.unsent]) await send(id); }, [send]);
  const setSignal = useCallback((s: Signal) => {
    now.current = { ...now.current, signal: s };
    setSignalState(s);
    if (s !== "good") return;
    channel.current?.postMessage({ kind: "hello", from: phone } satisfies Message);
    void retry();
  }, [phone, retry]);

  const reload = useCallback(async () => {
    setPhase("loading");
    await wait(900);
    const ok = now.current.signal === "good";
    setPhase(ok ? "ready" : "failed");
    if (!ok) throw new Error("Not loaded");
  }, []);
  const startOver = useCallback((bare: boolean) => { setFirst(bare ? firstDay : august); change({ events: [], gone: [] }, []); setPhase("ready"); }, [change]);

  const value = useMemo<Store>(
    () => ({ garden, me: me || "emre", joined: !!me, join: setMe, act, undo, signal, setSignal, waiting: unsent.length, retry, phase, reload, startOver }),
    [garden, me, act, undo, signal, setSignal, unsent.length, retry, phase, reload, startOver],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The demo's evening starts at 19:20 and runs at normal speed. */
const opened = Date.now();
/** A page around the app may say what time it is in the garden (web.tsx). */
export const hour: { at?: string } = {};
function clock() {
  if (hour.at) return hour.at;
  const minutes = 19 * 60 + 20 + Math.floor((Date.now() - opened) / 60000);
  return `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, "0")}`;
}
