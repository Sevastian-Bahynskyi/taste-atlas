// The hall's sound, made in the browser: one struck string and the room it is struck in. Nothing is downloaded, nothing plays until asked.
// The room is the same model as the picture: mirrored sources give the first echoes, then noise that dies over the Sabine time.
const L = 62, W = 17, H = 14, C = 343;
let ctx, room, wet, dry, made = -1;

/** An impulse response for a hall that rings T seconds. Treble dies sooner than bass, because air eats it. */
function impulse(T) {
  const rate = ctx.sampleRate, n = Math.ceil(rate * Math.min(T * 1.02, 11.5)), buffer = ctx.createBuffer(2, n, rate), you = [1.4, 1.3, 34], piano = [0.4, 1.6, 7];
  for (let ch = 0; ch < 2; ch++) {
    const d = buffer.getChannelData(ch); let low = 0, lower = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate, white = Math.random() * 2 - 1, cut = 0.42 * Math.exp(-t * 1.1) + 0.045 + 0.05 * Math.exp(-t * 0.25); // a low-pass that closes as the seconds pass
      low += cut * (white - low); lower += 0.012 * (low - lower);
      d[i] = (low * 0.9 + lower * 5) * Math.exp((-6.91 * t) / (T * 1.057)) * Math.min(1, t * 14) * 0.5;
    }
    for (let x = -2; x <= 2; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { // the first echoes, where the walls really are
      const s = [(x % 2 ? -piano[0] : piano[0]) + x * W, y < 0 ? -piano[1] : y ? 2 * H - piano[1] : piano[1], z < 0 ? -piano[2] : z ? 2 * L - piano[2] : piano[2]], ear = you[0] + (ch ? 0.09 : -0.09), far = Math.hypot(s[0] - ear, s[1] - you[1], s[2] - you[2]), k = Math.round((far / C) * rate), order = Math.abs(x) + Math.abs(y) + Math.abs(z);
      if (order && k < n) for (let j = 0; j < 24; j++) if (k + j < n) d[k + j] += (0.82 ** order * 9 / far) * Math.exp(-j / 6) * (j % 2 ? -0.35 : 1);
    }
  }
  return buffer;
}
/** Wake the audio (must be called from a tap) and build the room for T seconds. */
export async function open(T) {
  if (!ctx) {
    ctx = new AudioContext(); const out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.release.value = 0.4; const level = ctx.createGain(); level.gain.value = 0.85; out.connect(level).connect(ctx.destination);
    wet = ctx.createGain(); wet.gain.value = 0.9; wet.connect(out); dry = ctx.createGain(); dry.gain.value = 0.32; dry.connect(out);
  }
  await ctx.resume(); tune(T);
}
export function tune(T) { // a new room; notes already in the air finish in the old one
  if (!ctx || Math.abs(T - made) < 0.05) return; made = T; room = ctx.createConvolver(); room.normalize = true; room.buffer = impulse(T); room.connect(wet);
}
export const close = () => { rumble(false); ctx?.suspend(); };
export const on = () => ctx?.state === "running";

// Rows of the wall are pitches: a scale without a wrong note, because everything you play is still there when the next one comes.
const SCALE = [0, 3, 5, 7, 10], pitch = (row) => 55 * 2 ** ((SCALE[row % 5] + 12 * Math.floor(row / 5) + 5) / 12);

/** One note, struck by a felt hammer. row 0…19 is the pitch, pan -1…1 is where in the wall. */
export function strike(row, pan = 0, loud = 1) {
  if (!on()) return; const now = ctx.currentTime + 0.01, f = pitch(row), mix = ctx.createGain(), side = ctx.createStereoPanner(); side.pan.value = pan * 0.7; mix.gain.value = 0.2 * loud; mix.connect(side); side.connect(dry); side.connect(room);
  const count = Math.min(14, Math.floor(5200 / f)); // a stiff string: partials a little sharp, high ones short, the hammer an eighth of the way along
  for (let n = 1; n <= count; n++) { const o = ctx.createOscillator(), g = ctx.createGain(), a = Math.abs(Math.sin((n * Math.PI) / 8.3)) / n ** 1.25, life = 3.4 * (110 / f) ** 0.35 / (1 + 0.22 * n); o.frequency.value = f * n * Math.sqrt(1 + 0.00035 * n * n); o.detune.value = (Math.random() - 0.5) * 3; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(a, now + 0.004); g.gain.exponentialRampToValueAtTime(a * 0.32, now + 0.16 + life * 0.12); g.gain.exponentialRampToValueAtTime(1e-4, now + life); o.connect(g).connect(mix); o.start(now); o.stop(now + life + 0.05); }
  const knock = ctx.createBufferSource(), b = ctx.createBuffer(1, 1200, ctx.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < 1200; i++) { v += 0.12 * (Math.random() * 2 - 1 - v); d[i] = v * Math.exp(-i / 190); } knock.buffer = b; const k = ctx.createGain(); k.gain.value = 0.7; knock.connect(k).connect(mix); knock.start(now);
}
/** The shaft bell: three strokes for down, one for stop. */
export function bell(times) {
  if (!on()) return; for (let i = 0; i < times; i++) for (const [r, a, life] of [[1, 1, 1.6], [2.01, 0.6, 1.1], [2.76, 0.7, 0.9], [4.1, 0.4, 0.5], [5.43, 0.5, 0.35], [8.2, 0.25, 0.15]]) { const at = ctx.currentTime + 0.05 + i * 0.62, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 610 * r; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a * 0.09, at + 0.002); g.gain.exponentialRampToValueAtTime(1e-4, at + life); o.connect(g).connect(dry); o.start(at); o.stop(at + life); }
}

/** The cage on its rails: a low, slightly uneven roar for as long as the lift moves. */
let roar;
export function rumble(go) {
  if (!go || !on()) { if (roar) { const { level, src } = roar, now = ctx.currentTime; level.gain.cancelScheduledValues(now); level.gain.setTargetAtTime(0, now, 0.6); src.stop(now + 3); roar = null; } return; }
  if (roar) return;
  const n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let v = 0, w = 0; for (let i = 0; i < n; i++) { v += 0.02 * (Math.random() * 2 - 1 - v); w += 0.0006 * (Math.random() * 2 - 1 - w); d[i] = v * (0.7 + w * 30); } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); }
  const src = ctx.createBufferSource(), low = ctx.createBiquadFilter(), level = ctx.createGain(); src.buffer = b; src.loop = true; src.loopEnd = (n - 4000) / ctx.sampleRate; low.type = "lowpass"; low.frequency.value = 140; level.gain.setValueAtTime(0, ctx.currentTime); level.gain.setTargetAtTime(1.4, ctx.currentTime + 1, 1.8); src.connect(low).connect(level).connect(dry); src.start(); roar = { src, level };
}
