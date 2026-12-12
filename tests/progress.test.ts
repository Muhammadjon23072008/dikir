import { describe, expect, it } from "vitest";
import { exportBackup, importBackup, parseState } from "../src/core/backup";
import { weekDays, weekKey } from "../src/core/dates";
import { finishSession, POINTS, recordAnswer } from "../src/core/progress";
import { planSession } from "../src/core/session";
import { initialState } from "../src/core/state";
import { currentStreak, extendStreak } from "../src/core/streak";
import type { AppState, SessionResult } from "../src/core/types";
import { weeklyProgress } from "../src/core/weekly";
import { LESSONS } from "../src/data/curriculum";

const day = (d: number, hour = 12) => new Date(2026, 11, d, hour);
const start = (): AppState => ({ ...initialState(), profile: { name: "Ali", grade: 2, fur: "sand", accessory: "none" } });
const answer = (correct: boolean, retry = false) => ({ skillId: "add-tens", question: "q", given: "1", expected: "2", correct, retry });
const session = (extra: Partial<SessionResult> = {}): SessionResult => ({ mode: "forYou", grade: 2, correct: 8, total: 8, seconds: 60, ...extra });

describe("dates", () => {
  it("starts the week on Monday, also on Sundays and across years", () => {
    expect(weekKey(day(13))).toBe("2026-12-07");
    expect(weekKey(day(14))).toBe("2026-12-14");
    expect(weekDays(new Date(2027, 0, 1))[0]).toBe("2026-12-28");
  });
});

describe("streak", () => {
  it("grows once a day and burns out after a missed day", () => {
    let streak = extendStreak({ count: 0, best: 0, lastDay: null }, day(1, 0));
    streak = extendStreak(streak, day(1, 23));
    expect(streak.count).toBe(1);
    streak = extendStreak(streak, day(2));
    expect(streak.count).toBe(2);
    expect(currentStreak(streak, day(3, 23))).toBe(2);
    expect(currentStreak(streak, day(4, 0))).toBe(0);
    expect(extendStreak(streak, day(4))).toEqual({ count: 1, best: 2, lastDay: "2026-12-04" });
  });
});

describe("answers", () => {
  it("gives points, keeps the best run and stores mistakes", () => {
    let state = recordAnswer(start(), answer(true), day(1));
    state = recordAnswer(state, answer(true, true), day(1));
    state = recordAnswer(state, answer(false), day(1));
    expect(state.points).toBe(POINTS.correct + POINTS.retry);
    expect(state.run).toEqual({ current: 0, best: 2 });
    expect(state.mistakes).toHaveLength(1);
    expect(state.days["2026-12-01"]).toMatchObject({ answered: 3, correct: 2 });
  });
});

describe("backup", () => {
  it("restores everything except the PIN", () => {
    let state: AppState = { ...recordAnswer(start(), answer(false), day(1)), pin: "1234" };
    state = { ...state, profile: { ...state.profile!, name: "Zayniddin o‘g‘li" } };
    const code = exportBackup(state);
    expect(importBackup(` ${code.slice(0, 40)}\n${code.slice(40)} `)).toEqual({ ...state, pin: null });
  });
  it("refuses broken data", () => {
    const code = exportBackup(start());
    for (const bad of ["", "salom", "DIKIR1:", "DIKIR1:%%%", code.slice(0, -30)]) expect(importBackup(bad)).toBeNull();
    for (const bad of [null, [], {}, { version: 2 }, { version: 1, days: null }, { version: 1, profile: { name: "A", grade: 9 } }]) expect(parseState(bad)).toBeNull();
  });
  it("fills in fields missing from an old save", () => {
    expect(parseState({ version: 1, points: 5 })).toEqual({ ...initialState(), points: 5 });
  });
});

describe("sessions", () => {
  it("gives a crown once, when every skill of the lesson is mastered", () => {
    const lesson = LESSONS[2][0];
    let state = start();
    for (const skill of lesson.skills) {
      const plan = planSession(state, 2, "lesson", lesson.id, day(1));
      expect(plan.focusSkillId).toBe(skill.id);
      expect(state.crowns).toEqual({});
      state = finishSession(state, session({ mode: "lesson", lessonId: lesson.id, focusSkillId: plan.focusSkillId }), day(1)).state;
    }
    expect(state.crowns).toEqual({ [lesson.id]: "2026-12-01" });
    const again = finishSession(state, session({ mode: "lesson", lessonId: lesson.id }), day(1));
    expect(again.rewards.map((r) => r.kind)).toEqual(["session"]);
  });

  it("does not master a skill below 75%", () => {
    const { state } = finishSession(start(), session({ mode: "lesson", lessonId: "g2-add", focusSkillId: "add-tens", correct: 5 }), day(1));
    expect(state.skills["add-tens"]?.mastered).toBeFalsy();
  });

  it("pays the daily bonus once a day, with the same tasks all day", () => {
    const first = finishSession(start(), session({ mode: "daily" }), day(1));
    expect(first.rewards.some((r) => r.kind === "daily")).toBe(true);
    expect(finishSession(first.state, session({ mode: "daily" }), day(1)).rewards.some((r) => r.kind === "daily")).toBe(false);
    const ids = (d: number) => planSession(start(), 2, "daily", undefined, day(d)).skills.map((s) => s.id).join();
    expect(ids(1)).toBe(ids(1));
    expect(ids(1)).not.toBe(ids(2));
  });

  it("rewards a weekly goal once and resets on Monday", () => {
    let state = start();
    let weekly = 0;
    for (const d of [7, 8, 9, 10, 11]) {
      const done = finishSession(state, session(), day(d));
      state = done.state;
      weekly += done.rewards.filter((r) => r.kind === "weekly").length;
    }
    expect(weekly).toBe(1);
    expect(state.notices[0].text).toContain("Barakalla, Ali!");
    expect(weeklyProgress(state, day(13)).find((g) => g.id === "days")?.done).toBe(true);
    expect(weeklyProgress(state, day(14)).find((g) => g.id === "days")?.value).toBe(0);
  });

  it("keeps the points total equal to the sum of the days", () => {
    let state = start();
    for (const d of [1, 2, 3]) {
      state = recordAnswer(state, answer(true), day(d));
      state = finishSession(state, session({ mode: "challenge", correct: 15 }), day(d)).state;
    }
    expect(Object.values(state.days).reduce((sum, x) => sum + x.points, 0)).toBe(state.points);
    expect(state.challengeBest[2]).toBe(15);
  });

  it("keeps topics that were not reached out of the challenge and the daily set", () => {
    for (const mode of ["challenge", "daily"] as const) {
      const ids = planSession(start(), 2, mode, undefined, day(1)).skills.map((s) => s.id);
      const reached = LESSONS[2][0].skills.map((s) => s.id);
      expect(ids.every((id) => reached.includes(id))).toBe(true);
    }
  });

  it("plans every mode for every grade", () => {
    for (const grade of [1, 2, 3, 4] as const) {
      for (const mode of ["lesson", "forYou", "daily", "challenge", "mistakes"] as const) {
        expect(planSession(start(), grade, mode, undefined, day(1)).skills.length).toBeGreaterThanOrEqual(mode === "challenge" ? 2 : 8);
      }
    }
  });
});
