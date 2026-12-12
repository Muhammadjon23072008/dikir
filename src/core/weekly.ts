import { weekDays } from "./dates";
import type { AppState, DayStat, SessionMode } from "./types";

export interface WeeklyGoal {
  id: string;
  title: string;
  target: number;
  /** Where "Davom etish" leads. */
  mode: Exclude<SessionMode, "mistakes">;
  progress: (days: DayStat[]) => number;
}

const sum = (days: DayStat[], value: (day: DayStat) => number) =>
  days.reduce((total, day) => total + value(day), 0);

export const WEEKLY_GOALS: WeeklyGoal[] = [
  { id: "correct", title: "60 ta to‘g‘ri javob bering", target: 60, mode: "forYou", progress: (d) => sum(d, (x) => x.correct) },
  { id: "days", title: "4 kun mashq qiling", target: 4, mode: "forYou", progress: (d) => d.filter((x) => x.sessions > 0).length },
  { id: "skills", title: "2 ta yangi ko‘nikma o‘rganing", target: 2, mode: "lesson", progress: (d) => sum(d, (x) => x.skillsMastered) },
  { id: "daily", title: "3 marta Kunlik topshiriqni bajaring", target: 3, mode: "daily", progress: (d) => d.filter((x) => x.dailyDone).length },
  { id: "challenge", title: "Challenge’da 10 ta to‘g‘ri javob bering", target: 10, mode: "challenge", progress: (d) => Math.max(0, ...d.map((x) => x.bestChallenge)) },
];

export interface WeeklyProgress extends WeeklyGoal {
  value: number;
  done: boolean;
}

export function weeklyProgress(state: AppState, now: Date): WeeklyProgress[] {
  const days = weekDays(now).flatMap((key) => state.days[key] ?? []);
  return WEEKLY_GOALS.map((goal) => {
    const value = Math.min(goal.target, goal.progress(days));
    return { ...goal, value, done: value >= goal.target };
  });
}
