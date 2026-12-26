export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface ReadWord {
  text: string;
  confidence: number;
  box: Box;
}
/** Lines of words, top to bottom. */
export type Reading = ReadWord[][];

const HAS_DIGIT = /\d/;
const NO_HINDI = /^[^\u0900-\u097f]+$/;
const SURE = 80;

const overlap = (a: Box, b: Box) => {
  const width = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const height = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return width > 0 && height > 0 ? (width * height) / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)) : 0;
};

/** The Hindi reader drops digits from phone numbers and prices, so numbers are taken from the English reader. */
export function preferEnglishNumbers(hindi: Reading, english: Reading): Reading {
  const numbers = english.flat().filter((word) => HAS_DIGIT.test(word.text) && NO_HINDI.test(word.text));
  return hindi.map((line) =>
    line.map((word) => {
      if (!HAS_DIGIT.test(word.text) || !NO_HINDI.test(word.text)) return word;
      const better = numbers.find((number) => overlap(number.box, word.box) > 0.6 && number.confidence >= SURE);
      return better ? { ...word, text: better.text, confidence: better.confidence } : word;
    }),
  );
}

const HINDI = /[\u0900-\u097f]/;
const isDoubtfulLatin = (word: ReadWord) => /[a-z]/i.test(word.text) && !HINDI.test(word.text) && word.confidence < SURELY_LATIN;
const SURELY_LATIN = 90;

/** In a mainly Hindi picture, a shaky English word is often a Hindi word that was forced into Latin letters. */
export function hasMisreadHindi(reading: Reading): boolean {
  const words = reading.flat();
  return words.filter((word) => HINDI.test(word.text)).length > words.length / 2 && words.some(isDoubtfulLatin);
}

/** Swaps each shaky English word for what the Hindi-only reader saw in the same place, if that is Hindi and surer. */
export const preferHindiWords = (mixed: Reading, hindiOnly: Reading): Reading =>
  mixed.map((line) =>
    line.map((word) => {
      if (!isDoubtfulLatin(word)) return word;
      const other = hindiOnly.flat().find((candidate) => HINDI.test(candidate.text) && overlap(candidate.box, word.box) > 0.6);
      return other && other.confidence > word.confidence ? other : word;
    }),
  );

export const toText = (reading: Reading): string =>
  reading.map((line) => line.map((word) => word.text).join(" ")).join("\n").trim();

/** Words the reader was not sure of, each listed once. */
export const unsureWordsIn = (reading: Reading): string[] => [
  ...new Set(reading.flat().filter((word) => word.confidence < SURE && /[\p{L}\p{N}]/u.test(word.text)).map((word) => word.text)),
];

export function averageConfidence(reading: Reading): number {
  const words = reading.flat();
  return words.length === 0 ? 0 : words.reduce((sum, word) => sum + word.confidence, 0) / words.length;
}

const INK_BELOW = 110;
/** Shares of the line height. */
const LETTER_GAP = 0.35;
const NARROWEST_WORD = 0.6;

interface Picture {
  data: Uint8ClampedArray;
  width: number;
}

/** Places on a line of text that hold ink but no word: the Hindi reader sometimes drops a word without a trace. */
export function unreadPlaces({ data, width }: Picture, reading: Reading): Box[] {
  return reading.filter((line) => line.length > 0).flatMap((line) => {
    const y0 = Math.min(...line.map((word) => word.box.y0));
    const y1 = Math.max(...line.map((word) => word.box.y1));
    const height = y1 - y0;
    const isRead = (x: number) => line.some(({ box }) => x >= box.x0 - height * 0.15 && x <= box.x1 + height * 0.15);
    const hasInk = (x: number) => Array.from({ length: height }, (_, i) => data[((y0 + i) * width + x) * 4]).some((tone) => tone < INK_BELOW);

    const inked = Array.from({ length: width }, (_, x) => x).filter((x) => !isRead(x) && hasInk(x));
    const runs = inked.reduce<Box[]>((found, x) => {
      const last = found.at(-1);
      if (last && x - last.x1 <= height * LETTER_GAP) return [...found.slice(0, -1), { ...last, x1: x }];
      return [...found, { x0: x, x1: x, y0, y1 }];
    }, []);
    return runs.filter((run) => run.x1 - run.x0 >= height * NARROWEST_WORD);
  });
}

/** Puts a word back into the line it was missing from, in reading order. */
export function insertWord(reading: Reading, word: ReadWord): Reading {
  const middle = (word.box.y0 + word.box.y1) / 2;
  const distances = reading.map((line) => {
    const y0 = Math.min(...line.map(({ box }) => box.y0));
    const y1 = Math.max(...line.map(({ box }) => box.y1));
    return y0 <= middle && middle <= y1 ? Math.abs((y0 + y1) / 2 - middle) : Infinity;
  });
  const nearest = Math.min(...distances);
  const row = nearest === Infinity ? -1 : distances.indexOf(nearest);
  if (row < 0) {
    const before = reading.filter((line) => line.every(({ box }) => box.y1 < middle)).length;
    return [...reading.slice(0, before), [word], ...reading.slice(before)];
  }
  return reading.map((line, i) => (i === row ? [...line, word].sort((a, b) => a.box.x0 - b.box.x0) : line));
}
