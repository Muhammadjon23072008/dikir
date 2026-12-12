import { int, pick, shuffle, type Rng } from "../core/random";
import type { ItemName, Skill } from "../core/types";
import { expression, fmt, numberTask } from "./helpers";

export const countItems: Skill = {
  id: "count-10", name: "Narsalarni sanash", quick: true,
  generate: (rng) => {
    const count = int(rng, 2, 10);
    return numberTask(rng, "Nechta narsa bor?", count, {
      visual: { kind: "items", item: pick<ItemName>(rng, ["apple", "star", "ball", "leaf"]), groups: [count] },
      explain: `Birma-bir sanaymiz: ${Array.from({ length: count }, (_, i) => i + 1).join(", ")}.`,
      min: 1,
    });
  },
};

export const neighbours = (id: string, name: string, max: number): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const n = int(rng, 2, max - 1);
    const after = rng() < 0.5;
    const answer = after ? n + 1 : n - 1;
    return numberTask(rng, after ? `${n} dan keyin qaysi son keladi?` : `${n} dan oldin qaysi son keladi?`, answer, {
      visual: { kind: "numbers", values: after ? [n - 1, n, null] : [null, n, n + 1] },
      explain: `Sanaymiz: ${n - 1}, ${n}, ${n + 1}. Javob: ${answer}.`,
      traps: [after ? n - 1 : n + 1, n],
    });
  },
});

/** Two numbers that are easy to mix up: same tens, same units or swapped digits. */
function closePair(rng: Rng, min: number, max: number): [number, number] {
  const a = int(rng, min, max);
  if (rng() < 0.2) return [a, a];
  const deltas = max > 1000 ? [10, 100, 1000, 90, 900] : max > 20 ? [1, 9, 10, 20, 11] : [1, 2, 3];
  const delta = pick(rng, deltas) * pick(rng, [1, -1]);
  const b = a + delta < min || a + delta > max ? a - delta : a + delta;
  return [a, b];
}

export const compareNumbers = (id: string, name: string, min: number, max: number): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const [a, b] = closePair(rng, min, max);
    const sign = (x: number, y: number) => (x < y ? "<" : x > y ? ">" : "=");
    const right = sign(a, b);
    const explain = a === b
      ? `Ikkala son bir xil, shuning uchun “=” qo‘yamiz.`
      : `${fmt(Math.max(a, b))} kattaroq. Belgining ochiq tomoni doim katta songa qaraydi: ${fmt(a)} ${right} ${fmt(b)}.`;
    return {
      prompt: "Qaysi belgi to‘g‘ri keladi?",
      visual: expression(`${fmt(a)} ? ${fmt(b)}`),
      options: [{ label: right }, ...["<", "=", ">"].filter((s) => s !== right).map((label) => ({ label }))],
      fixedOrder: ["<", "=", ">"],
      explain,
    };
  },
});

export const pickExtreme = (id: string, name: string, min: number, max: number): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const numbers = new Set<number>();
    if (max === 99) {
      // 47, 74, 49, 94 ...: the same few digits, so every place has to be read.
      const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const pairs = digits.flatMap((a) => digits.filter((b) => b !== a).map((b) => a * 10 + b));
      shuffle(rng, pairs).slice(0, 4).forEach((n) => numbers.add(n));
    }
    while (numbers.size < 4) numbers.add(int(rng, min, max));
    const biggest = rng() < 0.5;
    const sorted = [...numbers].sort((a, b) => (biggest ? b - a : a - b));
    return {
      prompt: biggest ? "Eng katta sonni toping" : "Eng kichik sonni toping",
      options: [{ label: fmt(sorted[0]) }, ...sorted.slice(1).map((n) => ({ label: fmt(n) }))],
      explain: `Tartib bilan yozamiz: ${sorted.map(fmt).join(biggest ? " > " : " < ")}. Javob: ${fmt(sorted[0])}.`,
    };
  },
});

/** "5 ta o‘nlik va 3 ta birlik" → 53 */
export const tensAndUnits: Skill = {
  id: "place-100", name: "O‘nliklar va birliklar", quick: true,
  generate: (rng) => {
    // More than nine units ("4 ta o‘nlik va 13 ta birlik") have to be regrouped.
    const many = rng() < 0.5;
    const tens = int(rng, 1, many ? 8 : 9);
    const units = many ? int(rng, 11, 19) : pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((u) => u !== tens));
    const answer = tens * 10 + units;
    const parts = [`${tens} ta o‘nlik`, `${units} ta birlik`];
    const [first, second] = rng() < 0.5 ? parts : [parts[1], parts[0]];
    return numberTask(rng, `${first} va ${second} — qaysi son?`, answer, {
      explain: `${tens} ta o‘nlik — ${tens * 10}. Unga ${units} ni qo‘shamiz: ${tens * 10} + ${units} = ${answer}.`,
      traps: many ? [tens * 10 + (units % 10)] : [units * 10 + tens, tens + units],
    });
  },
};

const PLACES = ["birliklar", "o‘nliklar", "yuzliklar", "mingliklar"];

export const placeValueBig: Skill = {
  id: "place-big", name: "Sonning xonalari", quick: true,
  generate: (rng) => {
    const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const n = Number(digits.join(""));
    const place = int(rng, 0, 3);
    const answer = digits[3 - place];
    return {
      prompt: `${PLACES[place][0].toUpperCase()}${PLACES[place].slice(1)} xonasida qaysi raqam turibdi?`,
      visual: expression(String(n)),
      options: [{ label: String(answer) }, ...digits.filter((d) => d !== answer).map((d) => ({ label: String(d) }))],
      explain: `O‘ngdan chapga: birliklar — ${digits[3]}, o‘nliklar — ${digits[2]}, yuzliklar — ${digits[1]}, mingliklar — ${digits[0]}.`,
    };
  },
};

export const roundNumbers: Skill = {
  id: "round", name: "Sonlarni yaxlitlash", quick: true,
  generate: (rng) => {
    const base = pick(rng, [10, 100]);
    const low = int(rng, 1, 98) * base;
    const rest = base === 10 ? int(rng, 1, 9) : int(rng, 1, 99);
    const n = low + rest;
    const up = rest >= base / 2;
    const answer = up ? low + base : low;
    const digit = base === 10 ? rest : Math.floor(rest / 10);
    return numberTask(rng, `${fmt(n)} sonini ${base === 10 ? "o‘nliklargacha" : "yuzliklargacha"} yaxlitlang`, answer, {
      explain: `${base === 10 ? "Birliklar" : "O‘nliklar"} xonasida ${digit} turibdi. ${up ? "U 5 yoki undan katta — yuqoriga" : "U 5 dan kichik — pastga"} yaxlitlaymiz: ${fmt(answer)}.`,
      traps: [up ? low : low + base],
    });
  },
};

/** 5, 10, 15, ? */
export const numberSequence = (id: string, name: string, steps: number[], maxStart: number): Skill => ({
  id, name,
  generate: (rng) => {
    const step = pick(rng, steps);
    const down = rng() < 0.35;
    const start = int(rng, 1, maxStart) + (down ? step * 4 : 0);
    const values = Array.from({ length: 5 }, (_, i) => start + i * step * (down ? -1 : 1));
    const hidden = int(rng, 2, 4);
    return numberTask(rng, "Qaysi son tushib qolgan?", values[hidden], {
      visual: { kind: "numbers", values: values.map((v, i) => (i === hidden ? null : v)) },
      explain: `Har safar ${step} ${down ? "ayiriladi" : "qo‘shiladi"}: ${values.join(", ")}.`,
    });
  },
});

/** 35 + 17 ? 60, or an expression on both sides. */
export const compareExpressions = (id: string, name: string, max: number): Skill => ({
  id, name,
  generate: (rng) => {
    const low = Math.ceil(max * 0.1);
    /** A sum or a difference with the given value. */
    const write = (value: number): string => {
      const canSubtract = value + low <= max;
      if (!canSubtract || (value >= 2 * low && rng() < 0.5)) {
        const a = int(rng, low, value - low);
        return `${a} + ${value - a}`;
      }
      const b = int(rng, low, max - value);
      return `${value + b} − ${b}`;
    };
    const left = int(rng, 2 * low, max - low);
    const right = left + pick(rng, max > 20 ? [0, 0, 1, -1, 2, -2, 10, -10] : [0, 0, 1, -1, 2, -2]);
    const [leftText, rightText] = [write(left), rng() < 0.4 ? write(right) : String(right)];
    const sign = left < right ? "<" : left > right ? ">" : "=";
    const solved = [`${leftText} = ${left}`, ...(rightText === String(right) ? [] : [`${rightText} = ${right}`])];
    return {
      prompt: "Qaysi belgi to‘g‘ri keladi?",
      visual: expression(`${leftText} ? ${rightText}`),
      options: [{ label: sign }, ...["<", "=", ">"].filter((s) => s !== sign).map((label) => ({ label }))],
      fixedOrder: ["<", "=", ">"],
      explain: `Avval hisoblaymiz: ${solved.join(", ")}. Demak, ${left} ${sign} ${right}.`,
    };
  },
});

/** Rows where the step itself changes: +2, +3, +4 ... or doubling. */
export const growingSequence: Skill = {
  id: "seq-grow", name: "Murakkab qonuniyatlar",
  generate: (rng) => {
    if (rng() < 0.35) {
      const start = int(rng, 2, 6);
      const values = [1, 2, 4, 8, 16].map((k) => start * k);
      return numberTask(rng, "Keyingi son qaysi?", values[4], {
        visual: { kind: "numbers", values: [...values.slice(0, 4), null] },
        explain: `Har bir son oldingisidan 2 baravar katta: ${values[3]} + ${values[3]} = ${values[4]}.`,
        traps: [values[3] + values[2]],
      });
    }
    const start = int(rng, 1, 20);
    const firstStep = int(rng, 1, 5);
    const steps = [0, 1, 2, 3].map((i) => firstStep + i);
    const values = steps.reduce((row, step) => [...row, row[row.length - 1] + step], [start]);
    return numberTask(rng, "Keyingi son qaysi?", values[4], {
      visual: { kind: "numbers", values: [...values.slice(0, 4), null] },
      explain: `Qo‘shiladigan son har safar 1 ga ortadi: ${steps.map((s) => `+${s}`).join(", ")}. Demak, ${values[3]} + ${steps[3]} = ${values[4]}.`,
      traps: [values[3] + steps[2]],
    });
  },
};
