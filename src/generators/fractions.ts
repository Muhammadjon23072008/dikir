import { int, pick, shuffle } from "../core/random";
import type { Skill, TaskDraft } from "../core/types";
import { expression, fmt, numberTask } from "./helpers";

const frac = (a: number, b: number) => `${a}/${b}`;

function fractionOptions(right: string, candidates: string[]): TaskDraft["options"] {
  const wrong = [...new Set(candidates)].filter((c) => c !== right).slice(0, 3);
  return [{ label: right }, ...wrong.map((label) => ({ label }))];
}

export const readFraction: Skill = {
  id: "frac-read", name: "Ulushni o‘qish", quick: true,
  generate: (rng) => {
    const parts = pick(rng, [3, 4, 5, 6, 8]);
    // Halves are skipped: 3/6 and its rest 3/6 would make two right answers.
    const filled = pick(rng, Array.from({ length: parts - 1 }, (_, i) => i + 1).filter((n) => n * 2 !== parts));
    return {
      prompt: "Qancha qismi bo‘yalgan?",
      visual: { kind: "fraction", parts, filled },
      options: fractionOptions(frac(filled, parts), [frac(parts - filled, parts), frac(filled, parts + 1), frac(filled + 1, parts + 1)]),
      explain: `Doira ${parts} ta teng bo‘lakka bo‘lingan, ${filled} tasi bo‘yalgan: ${frac(filled, parts)}.`,
    };
  },
};

export const compareFractions: Skill = {
  id: "frac-compare", name: "Ulushlarni taqqoslash", quick: true,
  generate: (rng) => {
    const bottoms = shuffle(rng, [2, 3, 4, 5, 6, 8, 10]).slice(0, 4).sort((a, b) => a - b);
    const sameParts = rng() < 0.5;
    if (sameParts) {
      const parts = pick(rng, [6, 7, 8, 9]);
      const tops = shuffle(rng, Array.from({ length: parts - 1 }, (_, i) => i + 1)).slice(0, 4).sort((a, b) => b - a);
      return {
        prompt: "Eng katta ulushni toping",
        options: [{ label: frac(tops[0], parts) }, ...tops.slice(1).map((t) => ({ label: frac(t, parts) }))],
        explain: `Bo‘laklar bir xil kattalikda. Qaysi birida bo‘lak ko‘p bo‘lsa, o‘sha katta: ${frac(tops[0], parts)}.`,
      };
    }
    return {
      prompt: "Eng katta ulushni toping",
      options: [{ label: frac(1, bottoms[0]) }, ...bottoms.slice(1).map((b) => ({ label: frac(1, b) }))],
      explain: `Kamroq bo‘lakka bo‘linsa, har bir bo‘lak kattaroq bo‘ladi. Shuning uchun ${frac(1, bottoms[0])} eng katta.`,
    };
  },
};

export const fractionOfNumber: Skill = {
  id: "frac-of", name: "Sonning qismini topish",
  generate: (rng) => {
    const b = pick(rng, [3, 4, 5, 6, 8]);
    const a = int(rng, 1, b - 1);
    const part = int(rng, 2, 12);
    const whole = b * part;
    return numberTask(rng, `${whole} ning ${frac(a, b)} qismini toping`, a * part, {
      explain: `Avval bitta ulush: ${whole} : ${b} = ${part}. ${a > 1 ? `Keyin ${a} ta ulush: ${part} × ${a} = ${a * part}.` : `Javob: ${part}.`}`,
      traps: [part, whole - a * part],
      min: 1,
    });
  },
};

export const addFractions: Skill = {
  id: "frac-add", name: "Bir xil maxrajli kasrlarni qo‘shish va ayirish", quick: true,
  generate: (rng) => {
    const b = pick(rng, [5, 7, 8, 9, 11]);
    const x = int(rng, 1, b - 2);
    const y = int(rng, 1, b - 1 - x);
    const minus = rng() < 0.5;
    const [top, other, result] = minus ? [x + y, y, x] : [x, y, x + y];
    return {
      prompt: "Javobni toping",
      visual: expression(`${frac(top, b)} ${minus ? "−" : "+"} ${frac(other, b)}`),
      options: fractionOptions(frac(result, b), [
        frac(result, minus ? b + 1 : b * 2), frac(result + 1, b), ...(result > 1 ? [frac(result - 1, b)] : []), frac(result + 2, b),
      ]),
      explain: `Maxraj o‘zgarmaydi, faqat suratlar bilan ishlaymiz: ${top} ${minus ? "−" : "+"} ${other} = ${result}. Javob: ${frac(result, b)}.`,
    };
  },
};

export const motion = (id: string, name: string, find: "distance" | "speed" | "time"): Skill => ({
  id, name,
  generate: (rng) => {
    const [who, speed] = pick(rng, [
      ["Velosipedchi", int(rng, 10, 18)], ["Avtobus", int(rng, 5, 8) * 10], ["Poyezd", int(rng, 7, 12) * 10], ["Piyoda", int(rng, 4, 6)],
    ] as const);
    const hours = int(rng, 2, 6);
    const distance = speed * hours;
    if (find === "distance") {
      return numberTask(rng, `${who} soatiga ${speed} km tezlik bilan ${hours} soat yurdi. U necha kilometr yo‘l bosdi?`, distance, {
        unit: "km", traps: [speed + hours, distance + speed],
        explain: `Masofa = tezlik × vaqt: ${speed} × ${hours} = ${distance} km.`,
      });
    }
    if (find === "speed") {
      return numberTask(rng, `${who} ${hours} soatda ${fmt(distance)} km yurdi. U soatiga necha kilometr tezlik bilan yurgan?`, speed, {
        unit: "km", traps: [distance - hours], min: 1,
        explain: `Tezlik = masofa : vaqt: ${distance} : ${hours} = ${speed} km.`,
      });
    }
    return numberTask(rng, `${who} soatiga ${speed} km tezlik bilan ${distance} km yo‘l yurdi. Bunga necha soat ketdi?`, hours, {
      unit: "soat", min: 1,
      explain: `Vaqt = masofa : tezlik: ${distance} : ${speed} = ${hours} soat.`,
    });
  },
});
