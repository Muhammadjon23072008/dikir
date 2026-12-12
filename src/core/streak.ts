import { addDays, dayKey } from "./dates";
import type { AppState } from "./types";

type Streak = AppState["streak"];

/** The streak to show today: it burns out as soon as one whole day was missed. */
export function currentStreak(streak: Streak, now: Date): number {
  const alive = streak.lastDay === dayKey(now) || streak.lastDay === dayKey(addDays(now, -1));
  return alive ? streak.count : 0;
}

export const practisedToday = (streak: Streak, now: Date): boolean => streak.lastDay === dayKey(now);

/** Called when a session is finished; a second session on the same day changes nothing. */
export function extendStreak(streak: Streak, now: Date): Streak {
  if (practisedToday(streak, now)) return streak;
  const count = currentStreak(streak, now) + 1;
  return { count, best: Math.max(streak.best, count), lastDay: dayKey(now) };
}
