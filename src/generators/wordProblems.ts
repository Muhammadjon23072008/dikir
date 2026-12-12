import { int, pick, shuffle, type Rng } from "../core/random";
import type { Skill, TaskDraft } from "../core/types";
import { explainAdd, explainSub } from "./addSub";
import { fmt, numberTask } from "./helpers";

// Names and things that take Uzbek case endings without changing their stem.
const NAMES = ["Lola", "Anvar", "Dilnoza", "Jasur", "Madina", "Sardor", "Nilufar", "Bobur", "Zuhra", "Temur"];
const THINGS = ["olma", "daftar", "sharcha", "kitob", "qalam", "yong‘oq", "konfet", "rasm"];

interface Story { text: string; answer: number; explain: string; traps?: number[]; unit?: string }
type Template = (rng: Rng) => Story;

const twoNames = (rng: Rng) => shuffle(rng, NAMES).slice(0, 2);

const story = (id: string, name: string, templates: Template[]): Skill => ({
  id, name,
  generate: (rng): TaskDraft => {
    const { text, answer, explain, traps, unit } = pick(rng, templates)(rng);
    return numberTask(rng, text, answer, { explain, traps, unit });
  },
});

export const addStories = (id: string, name: string, max: number): Skill => {
  const numbers = (rng: Rng) => {
    const a = int(rng, Math.round(max * 0.1) + 1, Math.round(max * 0.6));
    const b = int(rng, Math.round(max * 0.05) + 1, max - a);
    return { a, b, answer: a + b, traps: [Math.abs(a - b)], explain: `Ko‘paydi — demak, qo‘shamiz. ${explainAdd(a, b)}` };
  };
  return story(id, name, [
    (rng) => {
      const { a, b, ...rest } = numbers(rng);
      const [who, thing] = [pick(rng, NAMES), pick(rng, THINGS)];
      return { ...rest, text: `${who}da ${a} ta ${thing} bor edi. Unga yana ${b} ta ${thing} berishdi. ${who}da nechta ${thing} bo‘ldi?` };
    },
    (rng) => {
      const { a, b, ...rest } = numbers(rng);
      return { ...rest, text: `Avtobusda ${a} ta yo‘lovchi bor edi. Bekatda avtobusga yana ${b} ta yo‘lovchi chiqdi. Endi avtobusda nechta yo‘lovchi bor?` };
    },
    (rng) => {
      const { a, b, ...rest } = numbers(rng);
      const [who, other] = twoNames(rng);
      const thing = pick(rng, THINGS);
      return { ...rest, explain: `Ikkalasinikini birga sanaymiz — qo‘shamiz. ${explainAdd(a, b)}`, text: `${who}da ${a} ta, ${other}da ${b} ta ${thing} bor. Ikkalasida birga nechta ${thing} bor?` };
    },
  ]);
};

export const subStories = (id: string, name: string, max: number): Skill => {
  const numbers = (rng: Rng) => {
    const a = int(rng, Math.round(max * 0.4), max);
    const b = int(rng, Math.round(max * 0.1) + 1, a - 1);
    return { a, b, answer: a - b, traps: [a + b], explain: `Kamaydi — demak, ayiramiz. ${explainSub(a, b)}` };
  };
  return story(id, name, [
    (rng) => {
      const { a, b, ...rest } = numbers(rng);
      const [who, other] = twoNames(rng);
      const thing = pick(rng, THINGS);
      return { ...rest, text: `${who}da ${a} ta ${thing} bor edi. U ${other}ga ${b} ta ${thing} berdi. ${who}da nechta ${thing} qoldi?` };
    },
    (rng) => {
      const { a, b, ...rest } = numbers(rng);
      return { ...rest, text: `Daraxtda ${a} ta qush o‘tirgan edi. ${b} tasi uchib ketdi. Daraxtda nechta qush qoldi?` };
    },
    (rng) => {
      const { a, b, ...rest } = numbers(rng);
      return { ...rest, text: `Kitob ${a} bet. ${pick(rng, NAMES)} ${b} betini o‘qidi. Yana necha bet qoldi?` };
    },
  ]);
};

/** "Nechta ko‘p / kam" */
export const compareStories: Skill = story("word-compare", "Nechta ko‘p, nechta kam", [
  (rng) => {
    const b = int(rng, 5, 60);
    const diff = int(rng, 3, 30);
    const a = b + diff;
    const [who, other] = twoNames(rng);
    const thing = pick(rng, THINGS);
    return {
      text: `${who}da ${a} ta, ${other}da ${b} ta ${thing} bor. ${who}da nechta ko‘p?`, answer: diff, traps: [a + b],
      explain: `Farqni topish uchun kattasidan kichigini ayiramiz. ${explainSub(a, b)}`,
    };
  },
  (rng) => {
    const a = int(rng, 10, 60);
    const diff = int(rng, 3, 30);
    const [who, other] = twoNames(rng);
    const thing = pick(rng, THINGS);
    return {
      text: `${who}da ${a} ta ${thing} bor. ${other}da undan ${diff} ta ko‘p. ${other}da nechta ${thing} bor?`, answer: a + diff, traps: [Math.abs(a - diff)],
      explain: `“${diff} ta ko‘p” — demak, qo‘shamiz. ${explainAdd(a, diff)}`,
    };
  },
]);

export const mulStories: Skill = story("word-mul", "Ko‘paytirishga doir masalalar", [
  (rng) => {
    const [boxes, each] = [int(rng, 3, 9), int(rng, 3, 9)];
    const thing = pick(rng, THINGS);
    return {
      text: `${boxes} ta qutining har birida ${each} tadan ${thing} bor. Hammasi bo‘lib nechta ${thing}?`, answer: boxes * each, traps: [boxes + each],
      explain: `Har birida teng miqdorda — ko‘paytiramiz: ${each} × ${boxes} = ${boxes * each}.`,
    };
  },
  (rng) => {
    const [days, pages] = [int(rng, 3, 9), int(rng, 4, 9)];
    return {
      text: `${pick(rng, NAMES)} har kuni ${pages} bet kitob o‘qiydi. U ${days} kunda necha bet o‘qiydi?`, answer: days * pages, traps: [days + pages],
      explain: `Har kuni bir xil — ko‘paytiramiz: ${pages} × ${days} = ${days * pages}.`,
    };
  },
]);

export const divStories: Skill = story("word-div", "Bo‘lishga doir masalalar", [
  (rng) => {
    const [kids, each] = [int(rng, 2, 9), int(rng, 3, 9)];
    const thing = pick(rng, THINGS);
    return {
      text: `${kids * each} ta ${thing} ${kids} ta bolaga teng bo‘lib berildi. Har biriga nechtadan tegdi?`, answer: each, traps: [kids * each - kids],
      explain: `Teng bo‘lish — bo‘lish amali: ${kids * each} : ${kids} = ${each}.`,
    };
  },
  (rng) => {
    const [boxes, each] = [int(rng, 3, 9), int(rng, 3, 9)];
    const thing = pick(rng, THINGS);
    return {
      text: `${boxes * each} ta ${thing}ni har bir qutiga ${each} tadan joylashdi. Nechta quti kerak bo‘ldi?`, answer: boxes, traps: [boxes * each - each],
      explain: `${boxes * each} ichida nechta ${each} bor? ${boxes * each} : ${each} = ${boxes}.`,
    };
  },
]);

export const twoStepStories: Skill = story("word-two", "Ikki amalli masalalar", [
  (rng) => {
    const [boxes, each] = [int(rng, 3, 8), int(rng, 4, 9)];
    const total = boxes * each;
    const gone = int(rng, 3, total - 3);
    const thing = pick(rng, THINGS);
    return {
      text: `${boxes} ta qutida ${each} tadan ${thing} bor edi. ${gone} tasini olishdi. Nechta ${thing} qoldi?`, answer: total - gone, traps: [total + gone, total],
      explain: `1) ${each} × ${boxes} = ${total}. 2) ${total} − ${gone} = ${total - gone}.`,
    };
  },
  (rng) => {
    const a = int(rng, 10, 40);
    const more = int(rng, 3, 20);
    const [who, other] = twoNames(rng);
    return {
      text: `${who} ${a} ta gul ekdi, ${other} esa undan ${more} ta ko‘p ekdi. Ikkalasi birga nechta gul ekdi?`, answer: a + a + more, traps: [a + more],
      explain: `1) ${a} + ${more} = ${a + more}. 2) ${a} + ${a + more} = ${2 * a + more}.`,
    };
  },
]);

export const priceStories: Skill = story("word-price", "Narx, miqdor, qiymat", [
  (rng) => {
    const price = int(rng, 2, 12) * 500;
    const count = int(rng, 2, 8);
    const thing = pick(rng, ["daftar", "qalam", "konfet", "kitob"]);
    return {
      text: `Bitta ${thing} ${fmt(price)} so‘m turadi. ${count} ta ${thing} necha so‘m turadi?`, answer: price * count, unit: "so‘m", traps: [price * (count + 1), price * (count - 1)],
      explain: `Qiymat = narx × miqdor: ${fmt(price)} × ${count} = ${fmt(price * count)} so‘m.`,
    };
  },
  (rng) => {
    const price = int(rng, 2, 9) * 1000;
    const count = int(rng, 2, 6);
    const extra = int(rng, 1, 5) * 1000;
    const paid = price * count + extra;
    return {
      text: `${pick(rng, NAMES)} ${fmt(price)} so‘mdan ${count} ta kitob oldi va ${fmt(paid)} so‘m berdi. Unga necha so‘m qaytim berishadi?`, answer: extra, unit: "so‘m", traps: [paid - price],
      explain: `1) ${fmt(price)} × ${count} = ${fmt(price * count)}. 2) ${fmt(paid)} − ${fmt(price * count)} = ${fmt(extra)} so‘m.`,
    };
  },
]);

/** Two steps within 100. */
export const twoStepStories100: Skill = story("word-two-100", "Ikki amalli masalalar", [
  (rng) => {
    const a = int(rng, 20, 55);
    const b = int(rng, 11, 95 - a);
    const c = int(rng, 8, a + b - 10);
    const [who, other] = twoNames(rng);
    const thing = pick(rng, THINGS);
    return {
      text: `${who}da ${a} ta ${thing} bor edi. Unga yana ${b} ta berishdi. Keyin u ${other}ga ${c} ta ${thing} berdi. ${who}da nechta ${thing} qoldi?`,
      answer: a + b - c, traps: [a + b, ...(a > c ? [a - c] : [])],
      explain: `1) ${a} + ${b} = ${a + b}. 2) ${a + b} − ${c} = ${a + b - c}.`,
    };
  },
  (rng) => {
    const a = int(rng, 12, 40);
    const more = int(rng, 4, 100 - 2 * a);
    const [who, other] = twoNames(rng);
    return {
      text: `${who} ${a} ta gul ekdi, ${other} esa undan ${more} ta ko‘p ekdi. Ikkalasi birga nechta gul ekdi?`,
      answer: 2 * a + more, traps: [a + more],
      explain: `1) ${a} + ${more} = ${a + more}. 2) ${a} + ${a + more} = ${2 * a + more}.`,
    };
  },
  (rng) => {
    const red = int(rng, 11, 35);
    const green = int(rng, 11, 35);
    const yellow = int(rng, 5, 100 - red - green);
    const total = red + green + yellow;
    return {
      text: `Savatda ${total} ta olma bor. ${red} tasi qizil, ${green} tasi yashil, qolgani sariq. Nechta sariq olma bor?`,
      answer: yellow, traps: [total - red, red + green],
      explain: `1) ${red} + ${green} = ${red + green}. 2) ${total} − ${red + green} = ${yellow}.`,
    };
  },
]);

/** Two or three steps with bigger numbers. */
export const threeStepStories: Skill = story("word-three", "Ko‘p amalli masalalar", [
  (rng) => {
    const [n, a, m, b] = [int(rng, 3, 8), int(rng, 12, 45), int(rng, 2, 7), int(rng, 12, 45)];
    const thing = pick(rng, THINGS);
    return {
      text: `Do‘konga ${n} ta qutida ${a} tadan va yana ${m} ta qutida ${b} tadan ${thing} keltirildi. Hammasi bo‘lib nechta ${thing} keltirildi?`,
      answer: n * a + m * b, traps: [(n + m) * a, n * a + b],
      explain: `1) ${a} × ${n} = ${n * a}. 2) ${b} × ${m} = ${m * b}. 3) ${n * a} + ${m * b} = ${n * a + m * b}.`,
    };
  },
  (rng) => {
    const [speedA, speedB, hours] = [int(rng, 5, 8) * 10, int(rng, 7, 11) * 10 + 5, int(rng, 2, 5)];
    return {
      text: `Ikki mashina bir joydan qarama-qarshi tomonga yo‘lga chiqdi. Birining tezligi soatiga ${speedA} km, ikkinchisiniki ${speedB} km. ${hours} soatdan keyin ular orasidagi masofa necha kilometr bo‘ladi?`,
      answer: (speedA + speedB) * hours, unit: "km", traps: [speedA + speedB, speedA * hours + speedB],
      explain: `1) ${speedA} + ${speedB} = ${speedA + speedB}. 2) ${speedA + speedB} × ${hours} = ${(speedA + speedB) * hours} km.`,
    };
  },
]);
