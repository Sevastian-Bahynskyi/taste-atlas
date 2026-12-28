// What each bird sings and when. A song is a list of notes: from and to in seconds, pitch at the start and at the end, 0 to 10.
// A real app fills the same shape from the microphone.
import type { BirdId } from "./birds";

export type Note = [from: number, to: number, start: number, end: number];
export type Bird = { id: BirdId; name: string; look: string; say: string; from: string; song: Note[] };
export const BIRDS: Bird[] = [
  { id: "blackbird", name: "Blackbird", look: "Black all over", say: "Slow and fluted, with a scratchy ending", from: "04:10", song: [[0.2, 1.3, 3, 4.4], [1.7, 2.6, 4.6, 3.4], [3, 4.4, 3.6, 5.2], [4.8, 5.6, 5, 4], [6, 6.3, 7, 9], [6.6, 6.9, 9, 6.6], [7.2, 7.5, 7, 9.2], [8.4, 9.6, 4, 3]] },
  { id: "robin", name: "Robin", look: "Orange chest", say: "Thin and falling, like water", from: "03:50", song: [[0.2, 0.9, 8, 9], [1.1, 1.6, 9, 6], [1.8, 2.6, 6, 8.4], [2.9, 3.3, 9, 7], [3.5, 4.4, 7, 5], [5.4, 6, 9, 8], [6.2, 6.7, 8, 5.4], [7, 8, 6, 8.6], [8.2, 9.4, 8, 5]] },
  { id: "tit", name: "Great tit", look: "Yellow belly", say: "Two notes, over and over", from: "04:40", song: [[0.3, 0.8, 7.4, 7.6], [1.1, 1.8, 5, 5.2], [2.3, 2.8, 7.4, 7.6], [3.1, 3.8, 5, 5.2], [4.3, 4.8, 7.4, 7.6], [5.1, 5.8, 5, 5.2], [6.3, 6.8, 7.4, 7.6], [7.1, 7.8, 5, 5.2]] },
  { id: "wren", name: "Wren", look: "Tiny, tail up", say: "Tiny bird, enormous trill", from: "04:30", song: [[0.2, 0.7, 6, 8], ...Array.from({ length: 9 }, (_, i): Note => [1.2 + i * 0.42, 1.36 + i * 0.42, 5, 9]), [5.4, 6.2, 8, 6], [6.6, 7.2, 7, 9], [7.6, 9, 6, 7]] },
  { id: "thrush", name: "Song thrush", look: "Spotted front", say: "Says everything three times", from: "04:00", song: [[0.2, 0.7, 5, 7], [1, 1.5, 5, 7], [1.8, 2.3, 5, 7], [3.4, 3.8, 8, 6], [4.1, 4.5, 8, 6], [4.8, 5.2, 8, 6], [6.6, 7.3, 4, 5], [7.6, 8.3, 4, 5], [8.6, 9.3, 4, 5]] },
];
export const bird = (id: BirdId): Bird => BIRDS.find((b) => b.id === id) ?? BIRDS[0];
export const SECONDS = 10, ENOUGH = 4;

/** Everything that began before you stopped listening. */
export const heardIn = (song: Note[], seconds: number): Note[] => song.filter(([from]) => from < seconds).map(([a, b, lo, hi]) => (b > seconds ? [a, seconds, lo, lo + ((hi - lo) * (seconds - a)) / (b - a)] : [a, b, lo, hi]));
/** Which of the notes you heard lie on this song: the same moment, within half a second, and the same pitch, within one step. */
export const fits = (heard: Note[], song: Note[]): boolean[] => heard.map(([a, , lo, hi]) => song.some(([x, y, s, e]) => Math.abs(a - x) < 0.45 && Math.abs(lo - s) < 1.1 && (Math.abs(hi - e) < 1.1 || y > 9.9 || Math.sign(hi - lo) === Math.sign(e - s))));

/** How loud a song is at a moment, 0 to 1. */
export function loud(song: Note[], t: number): number {
  "worklet";
  for (let i = 0; i < song.length; i++) { const [a, b] = song[i]; if (t >= a && t <= b) return Math.pow(Math.sin(((t - a) / (b - a)) * Math.PI), 0.6) * (0.72 + 0.28 * Math.sin(t * 31) * Math.sin(t * 13)); }
  return 0;
}
