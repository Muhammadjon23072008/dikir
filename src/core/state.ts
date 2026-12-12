import type { AppState, DayStat, SkillStat } from "./types";

export const emptyDay = (): DayStat => ({
  answered: 0,
  correct: 0,
  points: 0,
  sessions: 0,
  skillsMastered: 0,
  dailyDone: false,
  bestChallenge: 0,
  seconds: 0,
});

export const emptySkill = (): SkillStat => ({ correct: 0, wrong: 0, mastered: false });

export const initialState = (): AppState => ({
  version: 1,
  profile: null,
  points: 0,
  crowns: {},
  skills: {},
  days: {},
  streak: { count: 0, best: 0, lastDay: null },
  run: { current: 0, best: 0 },
  challengeBest: {},
  weekly: { week: "", claimed: [] },
  mistakes: [],
  notices: [],
  pin: null,
  sound: true,
});
