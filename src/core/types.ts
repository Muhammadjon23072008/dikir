import type { Rng } from "./random";

export type Grade = 1 | 2 | 3 | 4;

/* ---------- Tasks ---------- */

export type ShapeName =
  | "circle" | "triangle" | "square" | "rectangle" | "pentagon" | "hexagon" | "star";
export type FigureColor = "coral" | "teal" | "yellow" | "violet" | "green";
export interface Figure {
  shape: ShapeName;
  color: FigureColor;
  /** Relative size, 1 by default. */
  size?: number;
}
export type ItemName = "apple" | "star" | "ball" | "leaf";

export type Visual =
  | { kind: "expression"; text: string }
  | { kind: "items"; item: ItemName; groups: number[]; crossed?: number }
  | { kind: "array"; rows: number; cols: number }
  | { kind: "figure"; figure: Figure }
  | { kind: "sequence"; figures: Figure[] }
  | { kind: "numbers"; values: (number | null)[] }
  | { kind: "ruler"; length: number; start: number }
  | { kind: "clock"; hour: number; minute: number }
  | { kind: "fraction"; parts: number; filled: number }
  | { kind: "rect"; width: number; height: number; unit: string; grid?: boolean };

export interface Option {
  /** Text on the button; also the spoken name when a figure is drawn. */
  label: string;
  figure?: Figure;
}

/** What a generator returns. The right answer always comes first; `createTask` shuffles. */
export interface TaskDraft {
  prompt: string;
  visual?: Visual;
  options: [Option, ...Option[]];
  explain: string;
  /** Keep the options in the order given by `fixedOrder` (for example < = >). */
  fixedOrder?: string[];
}

export interface Task {
  skillId: string;
  prompt: string;
  visual?: Visual;
  options: Option[];
  correctIndex: number;
  explain: string;
}

export interface Skill {
  id: string;
  name: string;
  /** Short enough for the timed challenge. */
  quick?: boolean;
  generate: (rng: Rng) => TaskDraft;
}

export interface Lesson {
  id: string;
  title: string;
  /** Short text drawn in the round map node. */
  glyph: string;
  color: "teal" | "coral" | "violet" | "yellow" | "green" | "blue";
  skills: Skill[];
}

/* ---------- Saved state ---------- */

export type Fur = "sand" | "ginger" | "grey" | "cocoa";
export type Accessory = "none" | "cap" | "scarf";

export interface Profile {
  name: string;
  grade: Grade;
  fur: Fur;
  accessory: Accessory;
}

export interface SkillStat {
  correct: number;
  wrong: number;
  mastered: boolean;
}

/** Everything that happened on one calendar day. Weekly goals are computed from these records. */
export interface DayStat {
  answered: number;
  correct: number;
  points: number;
  sessions: number;
  skillsMastered: number;
  dailyDone: boolean;
  bestChallenge: number;
  seconds: number;
}

export interface Mistake {
  at: number;
  skillId: string;
  question: string;
  given: string;
  correct: string;
}

export interface Notice {
  id: string;
  at: number;
  text: string;
  read: boolean;
}

export interface AppState {
  version: 1;
  profile: Profile | null;
  points: number;
  /** Lesson id → day the crown was won. */
  crowns: Record<string, string>;
  skills: Record<string, SkillStat>;
  days: Record<string, DayStat>;
  streak: { count: number; best: number; lastDay: string | null };
  /** Right answers in a row. */
  run: { current: number; best: number };
  challengeBest: Partial<Record<Grade, number>>;
  weekly: { week: string; claimed: string[] };
  mistakes: Mistake[];
  notices: Notice[];
  pin: string | null;
  sound: boolean;
}

export type SessionMode = "lesson" | "forYou" | "daily" | "challenge" | "mistakes";

export interface SessionResult {
  mode: SessionMode;
  grade: Grade;
  lessonId?: string;
  /** The skill this session was practising, when there is exactly one to master. */
  focusSkillId?: string;
  correct: number;
  total: number;
  seconds: number;
}

export interface Reward {
  kind: "session" | "skill" | "crown" | "daily" | "weekly" | "streak" | "record";
  text: string;
  points: number;
}
