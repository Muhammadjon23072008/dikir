import { int, pick, shuffle, type Rng } from "../core/random";
import type { Figure, FigureColor, ShapeName, Skill } from "../core/types";
import { numberTask } from "./helpers";

const COLORS: FigureColor[] = ["coral", "teal", "yellow", "violet", "green"];
const COLOR_NAMES: Record<FigureColor, string> = {
  coral: "qizg‘ish", teal: "havorang", yellow: "sariq", violet: "binafsha", green: "yashil",
};
export const SHAPE_NAMES: Record<ShapeName, string> = {
  circle: "Doira", triangle: "Uchburchak", square: "Kvadrat", rectangle: "To‘g‘ri to‘rtburchak",
  pentagon: "Beshburchak", hexagon: "Oltiburchak", star: "Yulduz",
};
const SIDES: Partial<Record<ShapeName, number>> = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
const HINTS: Record<ShapeName, string> = {
  circle: "Uning burchagi yo‘q, u dumaloq — bu doira.",
  triangle: "Uning 3 ta tomoni va 3 ta burchagi bor — bu uchburchak.",
  square: "Uning 4 ta tomoni bir xil uzunlikda — bu kvadrat.",
  rectangle: "Uning 4 ta burchagi bor, qarama-qarshi tomonlari teng — bu to‘g‘ri to‘rtburchak.",
  pentagon: "Uning 5 ta burchagi bor — bu beshburchak.",
  hexagon: "Uning 6 ta burchagi bor — bu oltiburchak.",
  star: "Uning uchlari nur kabi — bu yulduz.",
};

const figureLabel = (f: Figure) => `${SHAPE_NAMES[f.shape]}, ${COLOR_NAMES[f.color]}${f.size && f.size < 1 ? ", kichik" : ""}`;
const asOption = (figure: Figure) => ({ label: figureLabel(figure), figure });

export const shapeNames = (id: string, name: string, shapes: ShapeName[]): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const shape = pick(rng, shapes);
    // Every square is also a rectangle, so "rectangle" is never offered as a wrong answer for it.
    const others = shapes.filter((s) => s !== shape && !(shape === "square" && s === "rectangle"));
    return {
      prompt: "Bu qaysi shakl?",
      visual: { kind: "figure", figure: { shape, color: pick(rng, COLORS) } },
      options: [{ label: SHAPE_NAMES[shape] }, ...shuffle(rng, others).slice(0, 3).map((s) => ({ label: SHAPE_NAMES[s] }))],
      explain: HINTS[shape],
    };
  },
});

export const shapeSides = (id: string, name: string, shapes: ShapeName[]): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const shape = pick(rng, shapes);
    const sides = SIDES[shape]!;
    const what = pick(rng, ["tomoni", "burchagi"]);
    return numberTask(rng, `Bu shaklning nechta ${what} bor?`, sides, {
      visual: { kind: "figure", figure: { shape, color: pick(rng, COLORS) } },
      explain: `Birma-bir sanaymiz: ${Array.from({ length: sides }, (_, i) => i + 1).join(", ")}. ${SHAPE_NAMES[shape]}ning ${sides} ta ${what} bor.`,
      min: 2,
    });
  },
});

/** Three figures share something, one does not. */
export const oddOneOut = (id: string, name: string): Skill => ({
  id, name,
  generate: (rng) => {
    const shapes = shuffle<ShapeName>(rng, ["circle", "triangle", "square", "hexagon", "star"]);
    const colors = shuffle(rng, COLORS);
    const kind = pick(rng, ["shape", "color", "size"] as const);
    const build: Record<typeof kind, { odd: Figure; rest: Figure[]; explain: string }> = {
      shape: {
        odd: { shape: shapes[1], color: colors[3] },
        rest: [0, 1, 2].map((i) => ({ shape: shapes[0], color: colors[i] })),
        explain: `Uchta shakl bir xil: ${SHAPE_NAMES[shapes[0]].toLowerCase()}. Ortiqchasi — ${SHAPE_NAMES[shapes[1]].toLowerCase()}.`,
      },
      color: {
        odd: { shape: shapes[3], color: colors[1] },
        rest: [0, 1, 2].map((i) => ({ shape: shapes[i], color: colors[0] })),
        explain: `Uchta shaklning rangi bir xil — ${COLOR_NAMES[colors[0]]}. Ortiqchasining rangi — ${COLOR_NAMES[colors[1]]}.`,
      },
      size: {
        odd: { shape: shapes[3], color: colors[3], size: 0.5 },
        rest: [0, 1, 2].map((i) => ({ shape: shapes[i], color: colors[i] })),
        explain: "Uchta shakl katta, bittasi kichik. Ortiqchasi — kichigi.",
      },
    };
    const { odd, rest, explain } = build[kind];
    return { prompt: "Qaysi biri ortiqcha?", options: [asOption(odd), ...rest.map(asOption)], explain };
  },
});

const PATTERNS = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]];

export const pattern = (id: string, name: string): Skill => ({
  id, name,
  generate: (rng) => {
    const shapes = shuffle<ShapeName>(rng, ["circle", "triangle", "square", "star"]);
    const colors = shuffle(rng, COLORS);
    const figures: Figure[] = shapes.map((shape, i) => ({ shape, color: colors[i] }));
    const rule = pick(rng, PATTERNS);
    const length = rule.length === 2 ? int(rng, 4, 5) : int(rng, 5, 6);
    const right = figures[rule[length % rule.length]];
    return {
      prompt: "Keyingi shakl qaysi?",
      visual: { kind: "sequence", figures: Array.from({ length }, (_, i) => figures[rule[i % rule.length]]) },
      options: [asOption(right), ...figures.filter((f) => f !== right).map(asOption)],
      explain: `Shakllar shu tartibda takrorlanadi: ${rule.map((i) => SHAPE_NAMES[figures[i].shape].toLowerCase()).join(", ")}. Keyingisi — ${SHAPE_NAMES[right.shape].toLowerCase()}.`,
    };
  },
});

/** Wider than tall, so the two labels never swap meaning. */
const sides = (rng: Rng, max: number): [number, number] => {
  const width = int(rng, 3, max);
  return [width, int(rng, 2, width)];
};

export const perimeter = (id: string, name: string, max: number): Skill => ({
  id, name,
  generate: (rng) => {
    const [width, height] = sides(rng, max);
    const answer = 2 * (width + height);
    return numberTask(rng, "Perimetrni toping", answer, {
      visual: { kind: "rect", width, height, unit: "cm" },
      unit: "cm",
      explain: `Perimetr — hamma tomonlar yig‘indisi: ${width} + ${height} + ${width} + ${height} = ${answer} cm.`,
      traps: [width + height, width * height],
    });
  },
});

export const area: Skill = {
  id: "area", name: "To‘g‘ri to‘rtburchak yuzasi",
  generate: (rng) => {
    const [width, height] = sides(rng, 9);
    const answer = width * height;
    return numberTask(rng, "Yuzasini toping", answer, {
      visual: { kind: "rect", width, height, unit: "cm", grid: true },
      unit: "cm²",
      explain: `Yuza — bo‘yi va eni ko‘paytmasi: ${width} × ${height} = ${answer} cm².`,
      traps: [2 * (width + height), width + height],
    });
  },
};
