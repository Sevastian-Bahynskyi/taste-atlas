// Sound is off until the visitor turns it on: <button data-sound-toggle aria-pressed="false">Sound</button>
// Then any [data-sound="tap | tick | yes | no"] plays on press, or call play("yes"). All synthesised: no files, 40 to 250 ms.
import { listen, store } from "./env.js";
let context, on = store.get("sound") === "on";

const voices = {                      // [frequency, to, seconds, shape, volume, delay]
  tap: [[520, 380, 0.05, "sine", 0.16, 0]],
  tick: [[1900, 1500, 0.02, "triangle", 0.07, 0]],
  yes: [[523, 523, 0.12, "sine", 0.13, 0], [784, 784, 0.2, "sine", 0.13, 0.08]],
  no: [[220, 165, 0.18, "triangle", 0.18, 0]],
};
export function play(name) {
  if (!on || !voices[name]) return;
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume();
  for (const [from, to, length, shape, volume, delay] of voices[name]) {
    const t = context.currentTime + delay, tone = context.createOscillator(), gain = context.createGain();
    tone.type = shape;
    tone.frequency.setValueAtTime(from, t);
    tone.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    tone.connect(gain).connect(context.destination);
    tone.start(t);
    tone.stop(t + length + 0.02);
  }
}
document.addEventListener("pointerdown", (e) => play(e.target.closest?.("[data-sound]")?.dataset.sound));

export default function mount(el) {
  const { on: listenTo, off } = listen();
  const show = () => el.setAttribute("aria-pressed", on);
  listenTo(el, "click", () => { on = !on; store.set("sound", on ? "on" : null); show(); play("yes"); });
  show();
  return { destroy: off };
}
