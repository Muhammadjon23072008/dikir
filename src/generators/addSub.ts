import { int, pick, type Rng } from "../core/random";
import type { ItemName, Skill, TaskDraft } from "../core/types";
import { expression, fmt, numberTask } from "./helpers";

const ITEMS: ItemName[] = ["apple", "star", "ball", "leaf"];
const ASK = "Javobni toping";

/** Splits by place value: 47 + 28 → 40 + 20 = 60, 7 + 8 = 15, 60 + 15 = 75. */
export function explainAdd(a: number, b: number): string {
  const sum = a + b;
  if (a < 10 || b < 10) {
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const toTen = (10 - (big % 10)) % 10;
    if (toTen > 0 && small > toTen) {
      return `Avval yaxlit songacha to‘ldiramiz: ${big} + ${toTen} = ${big + toTen}. Yana ${small - toTen} qo‘shamiz: ${big + toTen} + ${small - toTen} = ${sum}.`;
    }
    return `${big} dan boshlab yana ${small} ta sanaymiz. ${a} + ${b} = ${sum}.`;
  }
  if (a >= 1000) return `Sonlarni ustun qilib yozib, birliklardan boshlab qo‘shamiz: ${fmt(a)} + ${fmt(b)} = ${fmt(sum)}.`;
  if (a >= 100 || b >= 100) {
    const hundreds = Math.floor(b / 100) * 100;
    const rest = b - hundreds;
    if (!hundreds || !rest) return `${a} + ${b} = ${sum}.`;
    return `Avval yuzliklarni qo‘shamiz: ${a} + ${hundreds} = ${a + hundreds}. Keyin qolganini: ${a + hundreds} + ${rest} = ${sum}.`;
  }
  const [ta, tb, ua, ub] = [a - (a % 10), b - (b % 10), a % 10, b % 10];
  if (ua + ub === 0) return `${ta / 10} ta o‘nlik va ${tb / 10} ta o‘nlik — ${sum / 10} ta o‘nlik. Javob: ${sum}.`;
  if (!ua || !ub) return `O‘nliklar: ${ta} + ${tb} = ${ta + tb}. Yana ${ua + ub} ta birlik bor. Hammasi: ${ta + tb} + ${ua + ub} = ${sum}.`;
  return `O‘nliklar: ${ta} + ${tb} = ${ta + tb}. Birliklar: ${ua} + ${ub} = ${ua + ub}. Hammasi: ${ta + tb} + ${ua + ub} = ${sum}.`;
}

/** Takes the second number away in two easy steps. */
export function explainSub(a: number, b: number): string {
  const diff = a - b;
  if (b < 10) {
    const toTen = a % 10;
    if (a > 10 && toTen > 0 && b > toTen) {
      return `Avval ${toTen} ni ayiramiz: ${a} − ${toTen} = ${a - toTen}. Yana ${b - toTen} ni ayiramiz: ${a - toTen} − ${b - toTen} = ${diff}.`;
    }
    return `${a} dan orqaga ${b} ta sanaymiz. ${a} − ${b} = ${diff}.`;
  }
  if (a >= 1000) return `Tekshiramiz: ${fmt(diff)} + ${fmt(b)} = ${fmt(a)}. Demak, javob ${fmt(diff)}.`;
  const base = b >= 100 ? 100 : 10;
  const big = Math.floor(b / base) * base;
  const rest = b - big;
  if (!rest) return `${a} − ${b} = ${diff}. Tekshiramiz: ${diff} + ${b} = ${a}.`;
  return `Avval ${big} ni ayiramiz: ${a} − ${big} = ${a - big}. Keyin ${rest} ni: ${a - big} − ${rest} = ${diff}.`;
}

export const addTask = (rng: Rng, a: number, b: number): TaskDraft =>
  numberTask(rng, ASK, a + b, {
    visual: expression(`${fmt(a)} + ${fmt(b)}`),
    explain: explainAdd(a, b),
    // Forgetting to carry the ten is the classic slip.
    traps: (a % 10) + (b % 10) >= 10 && a + b > 20 ? [a + b - 10] : [],
  });

export const subTask = (rng: Rng, a: number, b: number): TaskDraft =>
  numberTask(rng, ASK, a - b, {
    visual: expression(`${fmt(a)} − ${fmt(b)}`),
    explain: explainSub(a, b),
    traps: a % 10 < b % 10 && a > 20 ? [a - b + 10] : [],
  });

export const addPictures = (id: string, name: string): Skill => ({
  id, name,
  generate: (rng) => {
    const a = int(rng, 1, 5);
    const b = int(rng, 1, 5);
    return numberTask(rng, "Hammasi bo‘lib nechta?", a + b, {
      visual: { kind: "items", item: pick(rng, ITEMS), groups: [a, b] },
      explain: explainAdd(a, b),
    });
  },
});

export const subPictures = (id: string, name: string): Skill => ({
  id, name,
  generate: (rng) => {
    const a = int(rng, 3, 10);
    const b = int(rng, 1, a - 1);
    return numberTask(rng, "Chizilganlarini olib tashlasak, nechta qoladi?", a - b, {
      visual: { kind: "items", item: pick(rng, ITEMS), groups: [a], crossed: b },
      explain: `Jami ${a} ta edi, ${b} tasini olib tashladik. ${a} − ${b} = ${a - b}.`,
    });
  },
});

/** Sums up to `max`, both parts at least `min`. */
export const addUpTo = (id: string, name: string, max: number, min = 1): Skill => ({
  id, name, quick: max <= 100,
  generate: (rng) => {
    const a = int(rng, min, max - min);
    return addTask(rng, a, int(rng, min, max - a));
  },
});

export const subUpTo = (id: string, name: string, max: number, min = 1): Skill => ({
  id, name, quick: max <= 100,
  generate: (rng) => {
    const a = int(rng, min * 2, max);
    return subTask(rng, a, int(rng, min, a - min));
  },
});

/** Crossing ten: 8 + 5. */
export const addThroughTen: Skill = {
  id: "add-20", name: "O‘ndan o‘tib qo‘shish", quick: true,
  generate: (rng) => {
    const a = int(rng, 4, 9);
    return addTask(rng, a, int(rng, 11 - a, 9));
  },
};

export const subThroughTen: Skill = {
  id: "sub-20", name: "O‘ndan o‘tib ayirish", quick: true,
  generate: (rng) => {
    const a = int(rng, 11, 18);
    return subTask(rng, a, int(rng, a - 9, 9));
  },
};

export const addTens: Skill = {
  id: "add-tens", name: "O‘nliklarni qo‘shish", quick: true,
  generate: (rng) => {
    const a = int(rng, 2, 6);
    const b = int(rng, 2, 8 - a);
    if (rng() < 0.4) return addTask(rng, a * 10, int(rng, 2, 10 - a) * 10);
    const c = int(rng, 1, 10 - a - b);
    const total = (a + b + c) * 10;
    return numberTask(rng, ASK, total, {
      visual: expression(`${a * 10} + ${b * 10} + ${c * 10}`),
      explain: `O‘nliklarni sanaymiz: ${a} + ${b} + ${c} = ${a + b + c} ta o‘nlik. Javob: ${total}.`,
    });
  },
};

export const subTens: Skill = {
  id: "sub-tens", name: "O‘nliklarni ayirish", quick: true,
  generate: (rng) => {
    const a = int(rng, 5, 10);
    return subTask(rng, a * 10, int(rng, 2, a - 1) * 10);
  },
};

/** 34 + 25 (carry = false) or 37 + 25 (carry = true); the sum stays within 100. */
export const addTwoDigit = (id: string, name: string, carry: boolean): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const ua = carry ? int(rng, 2, 9) : int(rng, 1, 7);
    const ub = carry ? int(rng, 11 - ua, 9) : int(rng, 1, 8 - ua);
    const ta = int(rng, 2, 6);
    const tb = int(rng, 2, (carry ? 8 : 9) - ta);
    return addTask(rng, ta * 10 + ua, tb * 10 + ub);
  },
});

/** 58 − 23 (borrow = false) or 52 − 28 (borrow = true). */
export const subTwoDigit = (id: string, name: string, borrow: boolean): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const ua = borrow ? int(rng, 0, 7) : int(rng, 3, 9);
    const ub = borrow ? int(rng, ua + 1, 9) : int(rng, 1, ua - 1);
    const ta = int(rng, 5, 9);
    const tb = int(rng, 2, ta - (borrow ? 2 : 1));
    return subTask(rng, ta * 10 + ua, tb * 10 + ub);
  },
});

/** "? + 7 = 15" */
export const missingAddend = (id: string, name: string, max: number): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const total = int(rng, Math.round(max * 0.4), max);
    const known = int(rng, Math.round(max * 0.1), total - Math.ceil(max * 0.1));
    const answer = total - known;
    return numberTask(rng, "Qaysi son yashiringan?", answer, {
      visual: expression(pick(rng, [`? + ${known} = ${total}`, `${known} + ? = ${total}`])),
      explain: `Yashiringan sonni topish uchun ayiramiz: ${total} − ${known} = ${answer}.`,
      traps: [total + known],
    });
  },
});

/** "? − 27 = 45" or "83 − ? = 36" */
export const missingInSubtraction = (id: string, name: string, max: number): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const total = int(rng, Math.round(max * 0.5), max);
    const taken = int(rng, Math.round(max * 0.15), total - Math.round(max * 0.1));
    const left = total - taken;
    if (rng() < 0.5) {
      return numberTask(rng, "Qaysi son yashiringan?", total, {
        visual: expression(`? − ${taken} = ${left}`),
        explain: `Olingan qismini qaytarib qo‘shamiz: ${left} + ${taken} = ${total}.`,
        traps: [Math.abs(left - taken)],
      });
    }
    return numberTask(rng, "Qaysi son yashiringan?", taken, {
      visual: expression(`${total} − ? = ${left}`),
      explain: `Qancha olinganini topamiz: ${total} − ${left} = ${taken}.`,
      traps: [total + left],
    });
  },
});

/** 27 + 35 + 18, the sum stays within `max`. */
export const addThree = (id: string, name: string, max: number): Skill => ({
  id, name,
  generate: (rng) => {
    const low = Math.round(max * 0.11);
    const a = int(rng, low, Math.round(max * 0.45));
    const b = int(rng, low, Math.round(max * 0.4));
    const c = int(rng, Math.min(low, max - a - b), max - a - b);
    const total = a + b + c;
    return numberTask(rng, ASK, total, {
      visual: expression(`${a} + ${b} + ${c}`),
      explain: `Avval ikkitasini qo‘shamiz: ${a} + ${b} = ${a + b}. Keyin uchinchisini: ${a + b} + ${c} = ${total}.`,
      traps: [a + b],
    });
  },
});

export const subFromHundred: Skill = {
  id: "sub-from-100", name: "100 dan ayirish", quick: true,
  generate: (rng) => subTask(rng, 100, int(rng, 1, 8) * 10 + int(rng, 1, 9)),
};

/** 54 − 18 + 27: every step stays between 1 and 100. */
export const chain: Skill = {
  id: "chain-100", name: "Ikki amalli misollar",
  generate: (rng) => {
    const minusFirst = rng() < 0.6;
    const a = minusFirst ? int(rng, 45, 95) : int(rng, 15, 50);
    const b = minusFirst ? int(rng, 12, a - 20) : int(rng, 12, 95 - a);
    const middle = minusFirst ? a - b : a + b;
    const plusSecond = minusFirst ? rng() < 0.7 : false;
    const c = plusSecond ? int(rng, 5, 100 - middle) : int(rng, 5, middle - 5);
    const total = plusSecond ? middle + c : middle - c;
    const [first, second] = [minusFirst ? "−" : "+", plusSecond ? "+" : "−"];
    return numberTask(rng, ASK, total, {
      visual: expression(`${a} ${first} ${b} ${second} ${c}`),
      explain: `Chapdan o‘ngga hisoblaymiz: ${a} ${first} ${b} = ${middle}. Keyin: ${middle} ${second} ${c} = ${total}.`,
      traps: [plusSecond ? middle - c : middle + c].filter((n) => n <= 100),
    });
  },
};
