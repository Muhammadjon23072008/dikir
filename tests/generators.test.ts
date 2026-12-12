import { describe, expect, it } from "vitest";
import { seededRng } from "../src/core/random";
import type { Grade } from "../src/core/types";
import { LESSONS, skillsOfGrade } from "../src/data/curriculum";
import { createTask } from "../src/generators/createTask";

const GRADES: Grade[] = [1, 2, 3, 4];
const all = GRADES.flatMap(skillsOfGrade);
const RUNS = 1500;

const toNumber = (label: string) => Number(label.replace(/ (?=\d{3}(\D|$))/g, "").match(/-?\d+/)?.[0]);

/** Independent evaluator for "a + b", "a − b × c", "(a + b) × c", "a : b". */
function evaluate(text: string): number {
  const source = text.replace(/ (?=\d{3}( |$))/g, "").replaceAll("−", "-").replaceAll("×", "*").replaceAll(":", "/");
  if (!/^[\d\s+\-*/()]+$/.test(source)) return NaN;
  return Function(`return (${source})`)() as number;
}

describe("curriculum", () => {
  it("has unique lesson and skill ids", () => {
    const ids = [...all.map((s) => s.id), ...GRADES.flatMap((g) => LESSONS[g].map((l) => l.id))];
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("gives every grade quick skills for the challenge", () => {
    for (const grade of GRADES) expect(skillsOfGrade(grade).filter((s) => s.quick).length).toBeGreaterThan(3);
  });
});

describe.each(all.map((skill) => [skill.id, skill] as const))("%s", (_, skill) => {
  it("makes valid tasks", () => {
    const rng = seededRng(42);
    const positions = new Set<number>();
    for (let i = 0; i < RUNS; i++) {
      const task = createTask(skill, rng);
      const labels = task.options.map((o) => o.label);
      const context = JSON.stringify(task);
      positions.add(task.correctIndex);
      expect(labels.length, context).toBeGreaterThanOrEqual(3);
      expect(labels.length, context).toBeLessThanOrEqual(4);
      expect(new Set(labels).size, context).toBe(labels.length);
      expect(task.options[task.correctIndex], context).toBeDefined();
      expect(context).not.toMatch(/NaN|undefined|null(?!,|\])|Infinity/);
      expect(labels.join(" "), context).not.toMatch(/(^| )-\d/);
      expect(task.explain.length, context).toBeGreaterThan(5);
    }
    expect(positions.size).toBeGreaterThan(1);
  });

  it("marks the right answer", () => {
    const rng = seededRng(7);
    for (let i = 0; i < RUNS; i++) {
      const task = createTask(skill, rng);
      const { visual } = task;
      const right = task.options[task.correctIndex].label;
      const context = JSON.stringify(task);
      if (visual?.kind === "expression") {
        if (visual.text.includes("/")) {
          const [a, b, op] = [...visual.text.matchAll(/(\d+)\/(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]).concat([[visual.text.includes("+") ? 1 : -1]]);
          expect(right, context).toBe(`${a[0] + op[0] * b[0]}/${a[1]}`);
        } else if (right.includes("qoldiq")) {
          const [n, d] = visual.text.split(" : ").map(Number);
          expect(right, context).toBe(`${Math.floor(n / d)} (qoldiq ${n % d})`);
        } else if (/[<>=]/.test(right)) {
          const [a, b] = visual.text.split(" ? ").map(toNumber);
          expect(right, context).toBe(a < b ? "<" : a > b ? ">" : "=");
        } else if (/^[x?\d].*=/.test(visual.text) && !/[a-wyz]/.test(visual.text)) {
          const [left, total] = visual.text.replace(/[x?]/, right).split(" = ");
          expect(evaluate(left), context).toBe(Number(total));
        } else if (right.includes("×")) {
          expect(evaluate(right), context).toBe(evaluate(visual.text));
          const others = task.options.filter((o) => o.label !== right).map((o) => evaluate(o.label));
          expect(others, context).not.toContain(evaluate(right));
        } else {
          const value = evaluate(visual.text);
          if (!Number.isNaN(value) && /[+−×:]/.test(visual.text)) expect(toNumber(right), context).toBe(value);
        }
      }
      if (visual?.kind === "array") expect(toNumber(right)).toBe(visual.rows * visual.cols);
      if (visual?.kind === "items") expect(toNumber(right)).toBe(visual.groups.reduce((a, b) => a + b, 0) - (visual.crossed ?? 0));
      if (visual?.kind === "fraction") expect(right).toBe(`${visual.filled}/${visual.parts}`);
      if (visual?.kind === "ruler") expect(visual.start + visual.length).toBeLessThanOrEqual(12);
      // Every calculation written out in an explanation must be true as well.
      const explain = task.explain.replace(/(?<=\d) (?=\d{3}(\D|$))/g, "");
      for (const [, left, total] of explain.matchAll(/(?<!\d)(?<![+−×:] )(\d+(?: [+−×:] \d+)+) = (\d+)/g)) {
        expect(evaluate(left), context).toBe(Number(total));
      }
    }
  });
});
