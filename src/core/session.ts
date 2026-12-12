import { LESSONS, skillsOfGrade } from "../data/curriculum";
import { createTask } from "../generators/createTask";
import { dayKey } from "./dates";
import { hashString, pick, seededRng, shuffle, type Rng } from "./random";
import type { AppState, Grade, Lesson, SessionMode, Skill, Task } from "./types";

export const LESSON_LENGTH = 8;
export const DAILY_LENGTH = 10;
export const CHALLENGE_SECONDS = 60;
/** At most this many extra "try a similar one" tasks per session. */
export const MAX_RETRIES = 3;

export interface SessionPlan {
  title: string;
  skills: Skill[];
  focusSkillId?: string;
  rng: Rng;
}

const errorShare = (state: AppState, skill: Skill): number => {
  const stat = state.skills[skill.id];
  return stat && stat.wrong ? stat.wrong / (stat.correct + stat.wrong) : 0;
};

/** Skills the child gets wrong, hardest first. */
export const weakSkills = (state: AppState, grade: Grade): Skill[] =>
  skillsOfGrade(grade)
    .filter((skill) => errorShare(state, skill) >= 0.2)
    .sort((a, b) => errorShare(state, b) - errorShare(state, a));

/** The first lesson without a crown, or the last one when the grade is complete. */
export const currentLesson = (state: AppState, grade: Grade): Lesson =>
  LESSONS[grade].find((lesson) => !state.crowns[lesson.id]) ?? LESSONS[grade][LESSONS[grade].length - 1];

/** Everything up to the current lesson plus skills learned out of order: no surprises for the child. */
export function familiarSkills(state: AppState, grade: Grade): Skill[] {
  const reached = LESSONS[grade].indexOf(currentLesson(state, grade));
  return LESSONS[grade].flatMap((lesson, i) =>
    lesson.skills.filter((skill) => i <= reached || state.skills[skill.id]?.mastered));
}

/** Quick familiar skills; at the very start of a grade, those of the previous one. */
function challengeSkills(state: AppState, grade: Grade): Skill[] {
  const quick = familiarSkills(state, grade).filter((skill) => skill.quick);
  return quick.length || grade === 1 ? quick : skillsOfGrade((grade - 1) as Grade).filter((skill) => skill.quick);
}

const fill = (rng: Rng, pool: Skill[], length: number): Skill[] => {
  const result: Skill[] = [];
  while (result.length < length) result.push(...shuffle(rng, pool));
  return result.slice(0, length);
};

export function planSession(
  state: AppState,
  grade: Grade,
  mode: SessionMode,
  lessonId: string | undefined,
  now: Date,
): SessionPlan {
  const rng: Rng = Math.random;
  switch (mode) {
    case "lesson": {
      const lesson = LESSONS[grade].find((item) => item.id === lessonId) ?? currentLesson(state, grade);
      const focus = lesson.skills.find((skill) => !state.skills[skill.id]?.mastered);
      return focus
        ? { title: lesson.title, skills: Array(LESSON_LENGTH).fill(focus), focusSkillId: focus.id, rng }
        : { title: lesson.title, skills: fill(rng, lesson.skills, LESSON_LENGTH), rng };
    }
    case "daily": {
      // The date is the seed: a new set every day.
      const seeded = seededRng(hashString(`${dayKey(now)}:${grade}`));
      return { title: "Kunlik", skills: fill(seeded, familiarSkills(state, grade), DAILY_LENGTH), rng: seeded };
    }
    case "challenge":
      return { title: "Challenge", skills: challengeSkills(state, grade), rng };
    case "mistakes": {
      const weak = weakSkills(state, grade).slice(0, 4);
      return { title: "Xatolar ustida ishlash", skills: fill(rng, weak.length ? weak : currentLesson(state, grade).skills, LESSON_LENGTH), rng };
    }
    case "forYou": {
      // Half weak spots, half what is being learned now and what is already known.
      const weak = weakSkills(state, grade).slice(0, 3);
      const known = skillsOfGrade(grade).filter((skill) => state.skills[skill.id]?.mastered);
      const pool = [...currentLesson(state, grade).skills, ...known];
      const skills = [...(weak.length ? fill(rng, weak, LESSON_LENGTH / 2) : []), ...fill(rng, pool, LESSON_LENGTH)];
      return { title: "Siz uchun", skills: shuffle(rng, skills.slice(0, LESSON_LENGTH)), rng };
    }
  }
}

const signature = (task: Task) => `${task.prompt}|${JSON.stringify(task.visual ?? "")}`;

/** Makes a task that has not been seen in this session (small skills may have to repeat). */
export function nextTask(skill: Skill, rng: Rng, seen: Set<string>): Task {
  let task = createTask(skill, rng);
  for (let i = 0; i < 12 && seen.has(signature(task)); i++) task = createTask(skill, rng);
  seen.add(signature(task));
  return task;
}

export const randomSkill = (plan: SessionPlan): Skill => pick(plan.rng, plan.skills);
