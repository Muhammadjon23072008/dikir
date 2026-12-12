import type { Reward, SessionMode, SessionResult } from "./types";

export type Tab = "home" | "map" | "stats" | "profile";

export type Screen =
  | { name: Tab }
  | { name: "missions" }
  | { name: "parent" }
  | { name: "session"; mode: SessionMode; lessonId?: string }
  | { name: "result"; result: SessionResult; rewards: Reward[] };

export type Navigate = (screen: Screen) => void;
