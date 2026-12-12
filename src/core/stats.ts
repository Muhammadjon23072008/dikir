import { skillsOfGrade, skillName } from "../data/curriculum";
import type { AppState, DayStat, Grade } from "./types";

export interface Totals { answered: number; correct: number; percent: number; minutes: number }

export function totals(days: (DayStat | undefined)[]): Totals {
  let answered = 0, correct = 0, seconds = 0;
  for (const day of days) {
    answered += day?.answered ?? 0;
    correct += day?.correct ?? 0;
    seconds += day?.seconds ?? 0;
  }
  return { answered, correct, percent: answered ? Math.round((correct / answered) * 100) : 0, minutes: Math.round(seconds / 60) };
}

export interface WeakSpot { id: string; name: string; wrong: number; answered: number }

/** Skills with mistakes, the highest share of errors first. */
export const weakSpots = (state: AppState, limit: number): WeakSpot[] =>
  Object.entries(state.skills)
    .filter(([, stat]) => stat.wrong > 0)
    .map(([id, stat]) => ({ id, name: skillName(id), wrong: stat.wrong, answered: stat.correct + stat.wrong }))
    .sort((a, b) => b.wrong / b.answered - a.wrong / a.answered || b.wrong - a.wrong)
    .slice(0, limit);

export const masteredInGrade = (state: AppState, grade: Grade) => ({
  done: skillsOfGrade(grade).filter((skill) => state.skills[skill.id]?.mastered).length,
  all: skillsOfGrade(grade).length,
});
