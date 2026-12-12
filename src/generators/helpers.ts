import { shuffle, type Rng } from "../core/random";
import type { Option, TaskDraft, Visual } from "../core/types";

/** "12 500" — thousands are separated the way Uzbek textbooks do it. */
export const fmt = (n: number): string =>
  n >= 10000 ? String(n).replace(/\B(?=(\d{3})+$)/g, " ") : String(n);

const swapDigits = (n: number): number => Number(String(n).split("").reverse().join(""));

/** Typical slips: off by one or two, off by ten, digits swapped. */
function nearMisses(answer: number): number[] {
  // Round answers get round neighbours, otherwise the last digit gives the answer away.
  for (const base of [1000, 100, 10]) {
    if (answer >= base * 2 && answer % base === 0) {
      return [base, -base, 2 * base, -2 * base].map((delta) => answer + delta);
    }
  }
  const step = answer >= 1000 ? 100 : 10;
  const near = answer <= 12 ? [1, -1, 2, -2, 3] : [1, -1, 2, -2, step, -step];
  const misses = near.map((delta) => answer + delta);
  if (answer >= 12 && answer < 100 && answer % 10) misses.push(swapDigits(answer));
  return misses;
}

interface NumberOptions {
  visual?: Visual;
  explain: string;
  /** Wrong answers that show a specific misconception; used before the generic ones. */
  traps?: number[];
  min?: number;
  unit?: string;
}

/** A task whose answer is a number, with three believable wrong answers. */
export function numberTask(rng: Rng, prompt: string, answer: number, config: NumberOptions): TaskDraft {
  const { visual, explain, traps = [], min = 0, unit } = config;
  const label = (n: number): Option => ({ label: unit ? `${fmt(n)} ${unit}` : fmt(n) });
  const wrong = new Set<number>();
  // One neighbour with the same last digit, so looking at the units alone is not enough.
  const sameEnding = answer > 12 && answer % 10 ? [answer + (rng() < 0.5 ? 10 : -10)] : [];
  for (const value of [...traps, ...sameEnding, ...shuffle(rng, nearMisses(answer))]) {
    if (wrong.size < 3 && value !== answer && value >= min && Number.isInteger(value)) wrong.add(value);
  }
  for (let value = answer + 3; wrong.size < 3; value++) wrong.add(value);
  return { prompt, visual, explain, options: [label(answer), ...[...wrong].map(label)] };
}

export const expression = (text: string): Visual => ({ kind: "expression", text });
