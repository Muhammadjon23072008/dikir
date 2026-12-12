import type { Grade, Lesson, Skill } from "../core/types";
import {
  addPictures, addTens, addThree, addThroughTen, addTwoDigit, addUpTo, chain, missingAddend, missingInSubtraction,
  subFromHundred, subPictures, subTens, subThroughTen, subTwoDigit, subUpTo,
} from "../generators/addSub";
import { addFractions, compareFractions, fractionOfNumber, motion, readFraction } from "../generators/fractions";
import { chooseUnit, convertUnits, duration, mixedUnits, readClock, rulerLength } from "../generators/measures";
import {
  divideBig, divideByTens, divideRemainder, divideTable, equalGroups, equation, multiplyBig, multiplyTwoDigit,
  orderOfOperations, productAndSum, sumToProduct, timesTable, twoProducts,
} from "../generators/mulDiv";
import {
  compareExpressions, compareNumbers, countItems, growingSequence, neighbours, numberSequence, pickExtreme, placeValueBig, roundNumbers, tensAndUnits,
} from "../generators/numbers";
import { area, oddOneOut, pattern, perimeter, shapeNames, shapeSides, sideFromArea, trianglePerimeter } from "../generators/shapes";
import {
  addStories, compareStories, divStories, mulStories, priceStories, subStories, threeStepStories, twoStepStories, twoStepStories100,
} from "../generators/wordProblems";

/**
 * Lessons of each grade in learning order. To add a topic, add an entry here.
 * Skill ids are the keys of saved progress: never rename or reuse them.
 */
export const LESSONS: Record<Grade, Lesson[]> = {
  1: [
    { id: "g1-count", title: "10 ichida sanash", glyph: "123", color: "teal", skills: [countItems, neighbours("next-10", "Keyingi va oldingi son", 10)] },
    { id: "g1-add", title: "10 ichida qo‘shish", glyph: "+", color: "coral", skills: [addPictures("add-pic", "Rasm bilan qo‘shish"), addUpTo("add-10", "Sonlarni qo‘shish", 10)] },
    { id: "g1-sub", title: "10 ichida ayirish", glyph: "−", color: "violet", skills: [subPictures("sub-pic", "Rasm bilan ayirish"), subUpTo("sub-10", "Sonlarni ayirish", 10)] },
    { id: "g1-compare", title: "Sonlarni taqqoslash", glyph: "< >", color: "green", skills: [compareNumbers("cmp-20", "Katta, kichik, teng", 1, 20), pickExtreme("extreme-20", "Eng katta va eng kichik", 1, 20), compareExpressions("cmp-expr-20", "Ifodalarni taqqoslash", 20)] },
    { id: "g1-twenty", title: "20 ichida qo‘shish va ayirish", glyph: "±", color: "blue", skills: [addThroughTen, subThroughTen, missingAddend("missing-20", "Yashiringan son", 20), addThree("add-three-20", "Uchta sonni qo‘shish", 20)] },
    { id: "g1-shapes", title: "Shakllar", glyph: "△", color: "yellow", skills: [shapeNames("shape-1", "Shakllarni tanish", ["circle", "triangle", "square", "rectangle", "star"]), shapeSides("sides-1", "Tomon va burchaklar", ["triangle", "square", "rectangle"])] },
    { id: "g1-logic", title: "O‘xshashlik va farq", glyph: "≠", color: "teal", skills: [oddOneOut("odd-1", "Ortiqchasini toping"), pattern("pattern-1", "Qonuniyatni davom ettiring")] },
    { id: "g1-words", title: "Kichik masalalar", glyph: "?", color: "coral", skills: [addStories("word-add-20", "Qo‘shishga doir masalalar", 20), subStories("word-sub-20", "Ayirishga doir masalalar", 20)] },
  ],
  2: [
    { id: "g2-add", title: "100 ichida qo‘shish", glyph: "+", color: "coral", skills: [addTens, addTwoDigit("add-100", "Ikki xonali sonlarni qo‘shish", false), addTwoDigit("add-100-carry", "O‘nlikdan o‘tib qo‘shish", true), addThree("add-three-100", "Uchta sonni qo‘shish", 100)] },
    { id: "g2-sub", title: "100 ichida ayirish", glyph: "−", color: "violet", skills: [subTens, subTwoDigit("sub-100", "Ikki xonali sonlarni ayirish", false), subTwoDigit("sub-100-borrow", "O‘nlikni maydalab ayirish", true), subFromHundred, chain] },
    { id: "g2-compare", title: "Sonlarni taqqoslash", glyph: "< >", color: "green", skills: [tensAndUnits, compareNumbers("cmp-100", "Katta, kichik, teng", 10, 99), pickExtreme("extreme-100", "Eng katta va eng kichik", 10, 99), compareExpressions("cmp-expr-100", "Ifodalarni taqqoslash", 100)] },
    {
      id: "g2-units", title: "O‘lchov birliklari", glyph: "cm", color: "blue",
      skills: [
        rulerLength, chooseUnit,
        convertUnits("units-2", "dm va cm, m va dm", [{ big: "dm", small: "cm", factor: 10, max: 9 }, { big: "m", small: "dm", factor: 10, max: 9 }]),
        mixedUnits("units-mixed", "Aralash birliklar", [{ big: "dm", small: "cm", factor: 10, max: 9 }, { big: "m", small: "dm", factor: 10, max: 9 }]),
        readClock("clock-30", "Soatga qarash", 15),
      ],
    },
    { id: "g2-shapes", title: "Shakllar", glyph: "△", color: "yellow", skills: [shapeNames("shape-2", "Shakllarni tanish", ["triangle", "square", "rectangle", "pentagon", "hexagon", "circle"]), shapeSides("sides-2", "Tomon va burchaklar", ["triangle", "square", "rectangle", "pentagon", "hexagon"]), perimeter("perimeter-2", "Perimetr", 15), trianglePerimeter] },
    { id: "g2-logic", title: "O‘xshashlik va farq", glyph: "≠", color: "teal", skills: [oddOneOut("odd-2", "Ortiqchasini toping"), pattern("pattern-2", "Qonuniyatni davom ettiring"), numberSequence("seq-2", "Sonlar qatori", [3, 4, 5, 6, 9, 10], 30), growingSequence] },
    { id: "g2-words", title: "Matnli masalalar", glyph: "?", color: "coral", skills: [addStories("word-add-100", "Qo‘shishga doir masalalar", 100), subStories("word-sub-100", "Ayirishga doir masalalar", 100), compareStories, twoStepStories100] },
    { id: "g2-missing", title: "Yashiringan son", glyph: "□", color: "violet", skills: [missingAddend("missing-50", "50 ichida", 50), missingAddend("missing-100", "100 ichida", 100), missingInSubtraction("missing-sub", "Ayirishda yashiringan son", 100)] },
    { id: "g2-mul", title: "Ko‘paytirishga kirish", glyph: "×", color: "green", skills: [equalGroups, sumToProduct, timesTable("mul-2-3", "2 va 3 ga ko‘paytirish", [2, 3]), timesTable("mul-4-5", "4 va 5 ga ko‘paytirish", [4, 5]), productAndSum, divideTable("div-intro", "Bo‘lishga kirish", [2, 3, 4, 5])] },
  ],
  3: [
    { id: "g3-sums", title: "1000 ichida hisoblash", glyph: "±", color: "coral", skills: [addUpTo("add-1000", "Uch xonali sonlarni qo‘shish", 1000, 100), subUpTo("sub-1000", "Uch xonali sonlarni ayirish", 1000, 100)] },
    { id: "g3-mul", title: "Ko‘paytirish jadvali", glyph: "×", color: "green", skills: [timesTable("mul-6-7", "6 va 7 ga ko‘paytirish", [6, 7]), timesTable("mul-8-9", "8 va 9 ga ko‘paytirish", [8, 9]), timesTable("mul-all", "Butun jadval", [2, 3, 4, 5, 6, 7, 8, 9])] },
    { id: "g3-div", title: "Bo‘lish", glyph: ":", color: "violet", skills: [divideTable("div-2-5", "2 dan 5 gacha bo‘lish", [2, 3, 4, 5]), divideTable("div-6-9", "6 dan 9 gacha bo‘lish", [6, 7, 8, 9]), divideRemainder] },
    { id: "g3-order", title: "Amallar tartibi", glyph: "( )", color: "blue", skills: [orderOfOperations("order", "Avval ko‘paytirish", false), orderOfOperations("brackets", "Qavsli ifodalar", true), twoProducts] },
    { id: "g3-fractions", title: "Ulushlar", glyph: "½", color: "yellow", skills: [readFraction, compareFractions] },
    { id: "g3-area", title: "Perimetr va yuza", glyph: "▭", color: "teal", skills: [perimeter("perimeter-3", "Perimetr", 25), area, sideFromArea] },
    { id: "g3-time", title: "Vaqt", glyph: "3:00", color: "blue", skills: [readClock("clock-5", "Soat va daqiqa", 5), convertUnits("units-time", "Soat, kun va hafta", [{ big: "soat", small: "daqiqa", factor: 60, max: 5 }, { big: "kun", small: "soat", factor: 24, max: 4 }, { big: "hafta", small: "kun", factor: 7, max: 8 }]), duration] },
    { id: "g3-words", title: "Matnli masalalar", glyph: "?", color: "coral", skills: [mulStories, divStories, twoStepStories] },
  ],
  4: [
    { id: "g4-numbers", title: "Ko‘p xonali sonlar", glyph: "9999", color: "teal", skills: [placeValueBig, compareNumbers("cmp-big", "Katta, kichik, teng", 1000, 99000), roundNumbers] },
    { id: "g4-sums", title: "Katta sonlarni qo‘shish va ayirish", glyph: "±", color: "coral", skills: [addUpTo("add-10000", "Qo‘shish", 10000, 1000), subUpTo("sub-10000", "Ayirish", 10000, 1000)] },
    { id: "g4-mul", title: "Katta sonlarni ko‘paytirish", glyph: "×", color: "green", skills: [multiplyBig("mul-2x1", "Bir xonali songa", "x1"), multiplyBig("mul-tens", "Yaxlit o‘nliklarga", "tens"), multiplyTwoDigit] },
    { id: "g4-div", title: "Katta sonlarni bo‘lish", glyph: ":", color: "violet", skills: [divideBig, divideByTens] },
    { id: "g4-fractions", title: "Kasrlar", glyph: "¾", color: "yellow", skills: [fractionOfNumber, addFractions] },
    { id: "g4-units", title: "O‘lchov birliklari", glyph: "km", color: "blue", skills: [convertUnits("units-length", "Uzunlik", [{ big: "km", small: "m", factor: 1000, max: 12 }, { big: "m", small: "cm", factor: 100, max: 12 }]), convertUnits("units-mass", "Massa", [{ big: "t", small: "kg", factor: 1000, max: 12 }, { big: "kg", small: "g", factor: 1000, max: 12 }]), mixedUnits("units-mixed-4", "Aralash birliklar", [{ big: "km", small: "m", factor: 1000, max: 9 }, { big: "m", small: "cm", factor: 100, max: 9 }, { big: "kg", small: "g", factor: 1000, max: 9 }])] },
    { id: "g4-motion", title: "Tezlik, vaqt, masofa", glyph: "➜", color: "teal", skills: [motion("distance", "Masofani topish", "distance"), motion("speed", "Tezlikni topish", "speed"), motion("time", "Vaqtni topish", "time")] },
    { id: "g4-equations", title: "Tenglamalar", glyph: "x", color: "violet", skills: [equation("eq-add", "Qo‘shish va ayirish bilan", "add"), equation("eq-mul", "Ko‘paytirish va bo‘lish bilan", "mul")] },
    { id: "g4-words", title: "Murakkab masalalar", glyph: "?", color: "coral", skills: [priceStories, threeStepStories] },
  ],
};

export const skillsOfGrade = (grade: Grade): Skill[] => LESSONS[grade].flatMap((lesson) => lesson.skills);

const SKILLS = new Map<string, Skill>(
  Object.values(LESSONS).flatMap((lessons) => lessons.flatMap((lesson) => lesson.skills)).map((skill) => [skill.id, skill]),
);

export const skillName = (id: string): string => SKILLS.get(id)?.name ?? id;
