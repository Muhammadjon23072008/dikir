import { int, pick } from "../core/random";
import type { Skill } from "../core/types";
import { expression, fmt, numberTask } from "./helpers";

export const rulerLength: Skill = {
  id: "ruler", name: "Chizg‘ich bilan o‘lchash",
  generate: (rng) => {
    const start = rng() < 0.6 ? 0 : int(rng, 1, 4);
    const length = int(rng, 2, 12 - start);
    const end = start + length;
    return numberTask(rng, "Qalamning uzunligi qancha?", length, {
      visual: { kind: "ruler", length, start },
      unit: "cm",
      min: 1,
      traps: start ? [end] : [],
      explain: start
        ? `Qalam ${start} dan boshlanib, ${end} da tugaydi: ${end} − ${start} = ${length} cm.`
        : `Qalam 0 dan boshlanib, ${length} da tugaydi. Uzunligi — ${length} cm.`,
    });
  },
};

interface UnitPair { big: string; small: string; factor: number; max: number }

/** "3 dm = ? cm" and back. */
export const convertUnits = (id: string, name: string, pairs: UnitPair[]): Skill => ({
  id, name, quick: true,
  generate: (rng) => {
    const { big, small, factor, max } = pick(rng, pairs);
    const n = int(rng, 1, max);
    const total = n * factor;
    const rule = `1 ${big} = ${fmt(factor)} ${small}.`;
    if (rng() < 0.6) {
      return numberTask(rng, "Nechaga teng?", total, {
        visual: expression(`${n} ${big} = ? ${small}`),
        unit: small,
        explain: `${rule} Demak, ${n} ${big} = ${fmt(total)} ${small}.`,
        traps: [10, 100, 1000].filter((f) => f !== factor).map((f) => n * f),
      });
    }
    return numberTask(rng, "Nechaga teng?", n, {
      visual: expression(`${fmt(total)} ${small} = ? ${big}`),
      unit: big,
      min: 1,
      explain: `${rule} Demak, ${fmt(total)} ${small} = ${n} ${big}.`,
      traps: [n * 10],
    });
  },
});

/** "3 dm 4 cm = ? cm" */
export const mixedUnits = (id: string, name: string, pairs: UnitPair[]): Skill => ({
  id, name,
  generate: (rng) => {
    const { big, small, factor, max } = pick(rng, pairs);
    const n = int(rng, 1, max);
    const rest = int(rng, 1, factor - 1);
    const total = n * factor + rest;
    return numberTask(rng, "Nechaga teng?", total, {
      visual: expression(`${n} ${big} ${rest} ${small} = ? ${small}`),
      unit: small,
      explain: `${n} ${big} = ${fmt(n * factor)} ${small}. Yana ${rest} ${small} qo‘shamiz: ${fmt(total)} ${small}.`,
      traps: [n + rest, ...(factor > 10 ? [n * (factor / 10) + rest] : [])],
    });
  },
});

/** What is measured with which unit: no arithmetic, only sense. */
export const chooseUnit: Skill = {
  id: "choose-unit", name: "Qaysi birlikda o‘lchaymiz",
  generate: (rng) => {
    const [thing, unit, why] = pick(rng, [
      ["Qalam uzunligi", "cm", "Qalam qisqa — uni santimetrda o‘lchaymiz."],
      ["Daftar eni", "cm", "Daftar kichik — uni santimetrda o‘lchaymiz."],
      ["Uyning balandligi", "m", "Uy baland — uni metrda o‘lchaymiz."],
      ["Hovlining uzunligi", "m", "Hovli uzun — uni metrda o‘lchaymiz."],
      ["Tarvuzning massasi", "kg", "Og‘irlikni kilogrammda o‘lchaymiz."],
      ["Bir qop kartoshka", "kg", "Og‘irlikni kilogrammda o‘lchaymiz."],
      ["Chelakdagi suv", "litr", "Suyuqlikni litrda o‘lchaymiz."],
      ["Bankadagi sut", "litr", "Suyuqlikni litrda o‘lchaymiz."],
    ] as const);
    return {
      prompt: `${thing} — qaysi birlikda o‘lchaymiz?`,
      options: [{ label: unit }, ...["cm", "m", "kg", "litr"].filter((u) => u !== unit).map((label) => ({ label }))],
      fixedOrder: ["cm", "m", "kg", "litr"],
      explain: why,
    };
  },
};

const time = (hour: number, minute: number) => `${hour}:${String(minute).padStart(2, "0")}`;

export const readClock = (id: string, name: string, step: number): Skill => ({
  id, name,
  generate: (rng) => {
    const hour = int(rng, 1, 12);
    const minute = int(rng, 0, 60 / step - 1) * step;
    const right = time(hour, minute);
    const nextHour = (hour % 12) + 1;
    const beforeHour = ((hour + 10) % 12) + 1;
    const candidates = [
      time(nextHour, minute),
      time(hour, (minute + 30) % 60),
      ...(minute ? [time(minute / 5 || 12, (hour % 12) * 5)] : []),
      time(beforeHour, minute),
      time(nextHour, (minute + 30) % 60),
    ];
    const wrong = [...new Set(candidates)].filter((t) => t !== right).slice(0, 3);
    return {
      prompt: "Soat necha bo‘ldi?",
      visual: { kind: "clock", hour, minute },
      options: [{ label: right }, ...wrong.map((label) => ({ label }))],
      explain: minute
        ? `Kalta mil ${hour} dan o‘tgan, uzun mil ${minute} daqiqani ko‘rsatyapti. Vaqt — ${right}.`
        : `Kalta mil ${hour} da, uzun mil 12 da. Vaqt — ${right}.`,
    };
  },
});

export const duration: Skill = {
  id: "duration", name: "Qancha vaqt o‘tdi",
  generate: (rng) => {
    const hour = int(rng, 8, 17);
    const start = int(rng, 0, 6) * 5;
    const answer = int(rng, 2, (55 - start) / 5) * 5;
    const end = start + answer;
    return numberTask(rng, `Mashg‘ulot ${time(hour, start)} da boshlanib, ${time(hour, end)} da tugadi. U necha daqiqa davom etdi?`, answer, {
      unit: "daqiqa",
      traps: [answer + 5, answer - 5, end].filter((n) => n > 0),
      explain: `Soat bir xil, daqiqalarni ayiramiz: ${end} − ${start} = ${answer} daqiqa.`,
    });
  },
};
