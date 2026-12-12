import { LESSONS } from "../data/curriculum";
import { dayKey, weekKey } from "./dates";
import { emptyDay, emptySkill } from "./state";
import { extendStreak } from "./streak";
import type { AppState, DayStat, Lesson, Reward, SessionResult } from "./types";
import { weeklyProgress } from "./weekly";

export const POINTS = { correct: 10, retry: 5, session: 20, skill: 30, crown: 100, daily: 50, weekly: 60 };
export const MASTERY_SHARE = 0.75;
const MAX_MISTAKES = 60;
const MAX_NOTICES = 30;
const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100];

function patchDay(state: AppState, now: Date, change: (day: DayStat) => Partial<DayStat>): AppState {
  const key = dayKey(now);
  const day = state.days[key] ?? emptyDay();
  return { ...state, days: { ...state.days, [key]: { ...day, ...change(day) } } };
}

const addPoints = (state: AppState, points: number, now: Date): AppState => ({
  ...patchDay(state, now, (day) => ({ points: day.points + points })),
  points: state.points + points,
});

const addNotice = (state: AppState, id: string, text: string, now: Date): AppState => ({
  ...state,
  notices: [{ id, at: now.getTime(), text, read: false }, ...state.notices].slice(0, MAX_NOTICES),
});

export interface Answer {
  skillId: string;
  question: string;
  given: string;
  expected: string;
  correct: boolean;
  /** A similar task given after a mistake; worth fewer points. */
  retry: boolean;
}

/** Saves one answer. Pure: returns the next state. */
export function recordAnswer(state: AppState, answer: Answer, now: Date): AppState {
  const stat = state.skills[answer.skillId] ?? emptySkill();
  const current = answer.correct ? state.run.current + 1 : 0;
  let next: AppState = {
    ...state,
    skills: {
      ...state.skills,
      [answer.skillId]: {
        ...stat,
        correct: stat.correct + (answer.correct ? 1 : 0),
        wrong: stat.wrong + (answer.correct ? 0 : 1),
      },
    },
    run: { current, best: Math.max(state.run.best, current) },
  };
  next = patchDay(next, now, (day) => ({
    answered: day.answered + 1,
    correct: day.correct + (answer.correct ? 1 : 0),
  }));
  if (answer.correct) return addPoints(next, answer.retry ? POINTS.retry : POINTS.correct, now);

  const mistake = {
    at: now.getTime(),
    skillId: answer.skillId,
    question: answer.question,
    given: answer.given,
    correct: answer.expected,
  };
  return { ...next, mistakes: [mistake, ...next.mistakes].slice(0, MAX_MISTAKES) };
}

/** Time of a session that was left early still belongs in the parent's report. */
export const addTime = (state: AppState, seconds: number, now: Date): AppState =>
  patchDay(state, now, (day) => ({ seconds: day.seconds + seconds }));

export const masteredCount = (state: AppState, lesson: Lesson): number =>
  lesson.skills.filter((skill) => state.skills[skill.id]?.mastered).length;

/** Closes a session: streak, mastery, crowns, daily bonus and weekly goals. */
export function finishSession(
  state: AppState,
  result: SessionResult,
  now: Date,
): { state: AppState; rewards: Reward[] } {
  const rewards: Reward[] = [];
  const name = state.profile?.name ?? "";
  let next = patchDay(state, now, (day) => ({
    sessions: day.sessions + 1,
    seconds: day.seconds + result.seconds,
  }));

  const give = (reward: Reward) => {
    rewards.push(reward);
    next = addPoints(next, reward.points, now);
  };
  give({ kind: "session", text: "Mashq yakunlandi", points: POINTS.session });

  const streak = extendStreak(next.streak, now);
  if (streak !== next.streak) {
    next = { ...next, streak };
    rewards.push({ kind: "streak", text: `${streak.count} kun ketma-ket`, points: 0 });
    if (STREAK_MILESTONES.includes(streak.count)) {
      next = addNotice(next, `streak-${dayKey(now)}`, `${name}, siz ${streak.count} kun ketma-ket mashq qildingiz!`, now);
    }
  }

  const focus = result.focusSkillId;
  const passed = result.total > 0 && result.correct / result.total >= MASTERY_SHARE;
  if (focus && passed && !next.skills[focus]?.mastered) {
    const stat = next.skills[focus] ?? emptySkill();
    next = { ...next, skills: { ...next.skills, [focus]: { ...stat, mastered: true } } };
    next = patchDay(next, now, (day) => ({ skillsMastered: day.skillsMastered + 1 }));
    give({ kind: "skill", text: "Yangi ko‘nikma o‘rganildi", points: POINTS.skill });
  }

  const lesson = LESSONS[result.grade].find((item) => item.id === result.lessonId);
  if (lesson && !next.crowns[lesson.id] && masteredCount(next, lesson) === lesson.skills.length) {
    next = { ...next, crowns: { ...next.crowns, [lesson.id]: dayKey(now) } };
    give({ kind: "crown", text: `“${lesson.title}” uchun toj`, points: POINTS.crown });
    next = addNotice(next, `crown-${lesson.id}`, `Barakalla, ${name}! “${lesson.title}” mavzusi uchun toj oldingiz.`, now);
  }

  if (result.mode === "daily" && !next.days[dayKey(now)].dailyDone) {
    next = patchDay(next, now, () => ({ dailyDone: true }));
    give({ kind: "daily", text: "Kunlik topshiriq bajarildi", points: POINTS.daily });
  }

  if (result.mode === "challenge") {
    next = patchDay(next, now, (day) => ({ bestChallenge: Math.max(day.bestChallenge, result.correct) }));
    if (result.correct > (next.challengeBest[result.grade] ?? 0)) {
      next = { ...next, challengeBest: { ...next.challengeBest, [result.grade]: result.correct } };
      rewards.push({ kind: "record", text: `Yangi rekord: ${result.correct}`, points: 0 });
    }
  }

  // Weekly goals are checked last, because everything above can complete them.
  const week = weekKey(now);
  if (next.weekly.week !== week) next = { ...next, weekly: { week, claimed: [] } };
  for (const goal of weeklyProgress(next, now)) {
    if (!goal.done || next.weekly.claimed.includes(goal.id)) continue;
    next = { ...next, weekly: { week, claimed: [...next.weekly.claimed, goal.id] } };
    give({ kind: "weekly", text: goal.title, points: POINTS.weekly });
    next = addNotice(next, `weekly-${week}-${goal.id}`, `Barakalla, ${name}! Haftalik topshiriq bajarildi: ${goal.title}.`, now);
  }

  return { state: next, rewards };
}
