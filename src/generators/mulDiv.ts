import { int, pick } from "../core/random";
import type { Skill } from "../core/types";
import { expression, fmt, numberTask } from "./helpers";

const ASK = "Javobni toping";
const repeated = (n: number, times: number) => Array(times).fill(n).join(" + ");

/** Equal rows of dots: the meaning of multiplication. */
export const equalGroups: Skill = {
  id: "mul-groups", name: "Teng guruhlar",
  generate: (rng) => {
    const rows = int(rng, 3, 5);
    const cols = int(rng, 3, 8);
    return numberTask(rng, `${rows} qator, har birida ${cols} tadan. Hammasi nechta?`, rows * cols, {
      visual: { kind: "array", rows, cols },
      explain: `${cols} ni ${rows} marta qo‘shamiz: ${repeated(cols, rows)} = ${rows * cols}. Bu ${cols} × ${rows} degani.`,
      traps: [rows + cols, rows * cols + cols, rows * cols - cols],
    });
  },
};

/** 4 + 4 + 4 = 4 × ? */
export const sumToProduct: Skill = {
  id: "mul-as-sum", name: "Yig‘indini ko‘paytma bilan yozish",
  generate: (rng) => {
    const n = int(rng, 3, 9);
    const times = pick(rng, [2, 3, 4, 5].filter((t) => t !== n));
    const right = `${n} × ${times}`;
    const wrong = [`${n} + ${times}`, `${n} × ${times + 1}`, `${n + 1} × ${times}`];
    return {
      prompt: "Qaysi ko‘paytma bunga teng?",
      visual: expression(repeated(n, times)),
      options: [{ label: right }, ...wrong.map((label) => ({ label }))],
      explain: `${n} soni ${times} marta takrorlangan. Demak, ${right} = ${n * times}.`,
    };
  },
};

export const timesTable = (id: string, name: string, tables: number[], maxFactor = 10): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const a = pick(rng, tables);
    const b = int(rng, 3, maxFactor);
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
    const explain = b <= 5
      ? `${a} ni ${b} marta qo‘shamiz: ${repeated(a, b)} = ${a * b}.`
      : `${a} × 5 = ${a * 5}${b === 10 ? `, yana shuncha: ${a * 5} + ${a * 5}` : `, yana ${a} × ${b - 5} = ${a * (b - 5)}. Qo‘shamiz: ${a * 5} + ${a * (b - 5)}`} = ${a * b}.`;
    return numberTask(rng, ASK, a * b, {
      visual: expression(`${x} × ${y}`), explain,
      traps: [a * (b + 1), a * (b - 1), a + b],
    });
  },
});

export const divideTable = (id: string, name: string, divisors: number[]): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const d = pick(rng, divisors);
    const q = int(rng, 2, 10);
    return numberTask(rng, ASK, q, {
      visual: expression(`${d * q} : ${d}`),
      explain: `Qaysi sonni ${d} ga ko‘paytirsak, ${d * q} bo‘ladi? ${q} × ${d} = ${d * q}. Demak, javob ${q}.`,
      min: 1,
    });
  },
});

export const divideRemainder: Skill = {
  id: "div-rem", name: "Qoldiqli bo‘lish",
  generate: (rng) => {
    const d = int(rng, 3, 9);
    const q = int(rng, 2, 9);
    const r = int(rng, 1, d - 1);
    const n = d * q + r;
    const label = (a: number, b: number) => ({ label: `${a} (qoldiq ${b})` });
    return {
      prompt: "Bo‘ling va qoldiqni toping",
      visual: expression(`${n} : ${d}`),
      options: [label(q, r), label(q + 1, r), label(q, r === 1 ? 2 : r - 1), label(q - 1, r)],
      explain: `${d} × ${q} = ${d * q} — ${n} dan oshmaydigan eng katta son. Qoldiq: ${n} − ${d * q} = ${r}.`,
    };
  },
};

/** 2 + 3 × 4, with or without brackets. */
export const orderOfOperations = (id: string, name: string, brackets: boolean): Skill => ({
  id, name,
  generate: (rng) => {
    const [a, b, c] = brackets
      ? [int(rng, 3, 9), int(rng, 2, 8), int(rng, 3, 8)]
      : [int(rng, 8, 60), int(rng, 3, 9), int(rng, 3, 9)];
    if (brackets) {
      const answer = (a + b) * c;
      return numberTask(rng, "Amallarni tartib bilan bajaring", answer, {
        visual: expression(`(${a} + ${b}) × ${c}`),
        explain: `Avval qavs ichini hisoblaymiz: ${a} + ${b} = ${a + b}. Keyin ko‘paytiramiz: ${a + b} × ${c} = ${answer}.`,
        traps: [a + b * c, a * c + b],
      });
    }
    const minus = rng() < 0.5;
    const start = minus ? b * c + a : a;
    const answer = minus ? a : a + b * c;
    return numberTask(rng, "Amallarni tartib bilan bajaring", answer, {
      visual: expression(`${start} ${minus ? "−" : "+"} ${b} × ${c}`),
      explain: `Avval ko‘paytiramiz: ${b} × ${c} = ${b * c}. Keyin: ${start} ${minus ? "−" : "+"} ${b * c} = ${answer}.`,
      traps: [minus ? (start - b) * c : (a + b) * c],
    });
  },
});

export const multiplyBig = (id: string, name: string, mode: "x1" | "tens"): Skill => ({
  id, name,
  generate: (rng) => {
    const a = int(rng, 12, 89);
    const tens = a - (a % 10);
    const m = int(rng, 2, 9);
    if (mode === "tens") {
      return numberTask(rng, ASK, a * m * 10, {
        visual: expression(`${a} × ${m * 10}`),
        explain: `Avval ${a} × ${m} = ${a * m}. Keyin 10 ga ko‘paytiramiz — oxiriga bitta nol yozamiz: ${fmt(a * m * 10)}.`,
        traps: [a * m, a * m * 10 + a * 10],
      });
    }
    return numberTask(rng, ASK, a * m, {
      visual: expression(`${a} × ${m}`),
      explain: a % 10
        ? `${tens} × ${m} = ${tens * m}, ${a % 10} × ${m} = ${(a % 10) * m}. Qo‘shamiz: ${tens * m} + ${(a % 10) * m} = ${a * m}.`
        : `${tens / 10} × ${m} = ${(tens / 10) * m}, oxiriga bitta nol yozamiz: ${a * m}.`,
      traps: [a * m + 10, a * m - 10],
    });
  },
});

/** 84 : 4 split into 80 : 4 and 4 : 4. */
export const divideBig: Skill = {
  id: "div-big", name: "Ikki va uch xonali sonni bo‘lish",
  generate: (rng) => {
    const d = int(rng, 2, 9);
    const q = int(rng, 12, 99);
    const tens = q - (q % 10);
    const rest = q % 10;
    return numberTask(rng, ASK, q, {
      visual: expression(`${d * q} : ${d}`),
      explain: rest
        ? `${d * q} = ${d * tens} + ${d * rest}. ${d * tens} : ${d} = ${tens}, ${d * rest} : ${d} = ${rest}. Javob: ${q}.`
        : `${d} × ${q} = ${d * q}. Demak, javob ${q}.`,
      traps: [q + 10, q - 10],
    });
  },
};

/** x + 25 = 60 or x × 6 = 42 */
export const equation = (id: string, name: string, kind: "add" | "mul"): Skill => ({
  id, name,
  generate: (rng) => {
    const prompt = "x ni toping";
    if (kind === "mul") {
      const x = int(rng, 2, 12);
      const k = int(rng, 2, 9);
      if (rng() < 0.5) {
        return numberTask(rng, prompt, x, { visual: expression(`x × ${k} = ${x * k}`), explain: `x ni topish uchun bo‘lamiz: ${x * k} : ${k} = ${x}.`, traps: [x * k - k], min: 1 });
      }
      return numberTask(rng, prompt, x * k, { visual: expression(`x : ${k} = ${x}`), explain: `x ni topish uchun ko‘paytiramiz: ${x} × ${k} = ${x * k}.`, traps: [x + k, x * k + k] });
    }
    const x = int(rng, 11, 400);
    const k = int(rng, 11, 400);
    if (rng() < 0.5) {
      return numberTask(rng, prompt, x, { visual: expression(`x + ${k} = ${x + k}`), explain: `x ni topish uchun ayiramiz: ${x + k} − ${k} = ${x}.`, traps: [x + 2 * k] });
    }
    return numberTask(rng, prompt, x + k, { visual: expression(`x − ${k} = ${x}`), explain: `x ni topish uchun qo‘shamiz: ${x} + ${k} = ${x + k}.`, traps: [Math.abs(x - k)] });
  },
});

/** 4 × 7 + 15 */
export const productAndSum: Skill = {
  id: "mul-plus", name: "Ko‘paytirish va yana bir amal",
  generate: (rng) => {
    const a = int(rng, 2, 5);
    const b = int(rng, 3, 9);
    const product = a * b;
    const plus = rng() < 0.5 || product < 10;
    const c = plus ? int(rng, 5, 40) : int(rng, 3, product - 2);
    const sign = plus ? "+" : "−";
    const answer = plus ? product + c : product - c;
    return numberTask(rng, ASK, answer, {
      visual: expression(`${a} × ${b} ${sign} ${c}`),
      explain: `Avval ko‘paytiramiz: ${a} × ${b} = ${product}. Keyin: ${product} ${sign} ${c} = ${answer}.`,
      traps: [plus ? a + b + c : product + c],
    });
  },
};

/** 6 × 7 + 4 × 8 */
export const twoProducts: Skill = {
  id: "two-products", name: "Ikkita ko‘paytma",
  generate: (rng) => {
    const [a, b, c, d] = [int(rng, 5, 9), int(rng, 5, 9), int(rng, 2, 6), int(rng, 3, 9)];
    const [first, second] = [a * b, c * d];
    const minus = first > second && rng() < 0.5;
    const sign = minus ? "−" : "+";
    const answer = minus ? first - second : first + second;
    return numberTask(rng, "Amallarni tartib bilan bajaring", answer, {
      visual: expression(`${a} × ${b} ${sign} ${c} × ${d}`),
      explain: `Avval ko‘paytiramiz: ${a} × ${b} = ${first}, ${c} × ${d} = ${second}. Keyin: ${first} ${sign} ${second} = ${answer}.`,
      traps: [minus ? first + second : first + c],
    });
  },
};

/** 34 × 26 = 34 × 20 + 34 × 6 */
export const multiplyTwoDigit: Skill = {
  id: "mul-2x2", name: "Ikki xonali songa",
  generate: (rng) => {
    const a = int(rng, 12, 79);
    const tens = int(rng, 1, 5) * 10;
    const units = int(rng, 2, 9);
    const b = tens + units;
    return numberTask(rng, ASK, a * b, {
      visual: expression(`${a} × ${b}`),
      explain: `${a} × ${tens} = ${a * tens}, ${a} × ${units} = ${a * units}. Qo‘shamiz: ${a * tens} + ${a * units} = ${a * b}.`,
      traps: [a * b + 10, a * (b + 1)],
    });
  },
};

/** 840 : 20 */
export const divideByTens: Skill = {
  id: "div-tens", name: "Yaxlit o‘nliklarga bo‘lish",
  generate: (rng) => {
    const d = int(rng, 2, 9);
    const q = int(rng, 11, 60);
    return numberTask(rng, ASK, q, {
      visual: expression(`${d * q * 10} : ${d * 10}`),
      explain: `Ikkala sonni 10 marta kichraytiramiz: ${d * q} : ${d} = ${q}.`,
      traps: [q * 10],
    });
  },
};
