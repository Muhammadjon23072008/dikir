import { getState } from "./store";

type Tone = [frequency: number, start: number, length: number];

const TUNES = {
  correct: [[660, 0, 0.12], [880, 0.09, 0.2]],
  wrong: [[300, 0, 0.16], [250, 0.13, 0.22]],
  tap: [[520, 0, 0.05]],
  win: [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.36]],
} satisfies Record<string, Tone[]>;

let context: AudioContext | null = null;

/** Synthesised sounds: nothing to download, so they work offline. Call from a tap handler (iOS rule). */
export function play(tune: keyof typeof TUNES): void {
  if (!getState().sound) return;
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume();
    const now = context.currentTime;
    for (const [frequency, start, length] of TUNES[tune]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.22, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now + start);
      oscillator.stop(now + start + length + 0.02);
    }
  } catch {
    // Sound is a bonus: never break the lesson because of it.
  }
}
