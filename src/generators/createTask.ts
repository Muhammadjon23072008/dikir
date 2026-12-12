import { shuffle, type Rng } from "../core/random";
import type { Skill, Task } from "../core/types";

/** Runs a skill's generator and places the right answer at a random position. */
export function createTask(skill: Skill, rng: Rng): Task {
  const { prompt, visual, options, explain, fixedOrder } = skill.generate(rng);
  const right = options[0];
  const ordered = fixedOrder
    ? [...options].sort((a, b) => fixedOrder.indexOf(a.label) - fixedOrder.indexOf(b.label))
    : shuffle(rng, options);
  return { skillId: skill.id, prompt, visual, explain, options: ordered, correctIndex: ordered.indexOf(right) };
}
