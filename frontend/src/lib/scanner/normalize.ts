import type { TextRange } from "./types";

/** Lower-cased, de-disguised text. `starts[i]`/`ends[i]` locate character i in the original. */
export interface NormalizedText {
  text: string;
  starts: number[];
  ends: number[];
  disguised: TextRange[];
}

const LOOKALIKES: Record<string, string> = {
  а: "a", в: "b", с: "c", е: "e", н: "h", к: "k", м: "m", о: "o", р: "p", т: "t", у: "y", х: "x", і: "i", ѕ: "s",
  α: "a", ε: "e", ι: "i", ο: "o", ρ: "p", υ: "u", ν: "v", τ: "t", κ: "k",
  "ँ": "ं", "’": "'", "‘": "'", "`": "'", "“": '"', "”": '"', "–": "-", "—": "-",
};
const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i" };
const INVISIBLE = /[\u00ad\u200b-\u200f\u2060\ufeff\ufe0f]/;
const MARK = /\p{M}/u;
/** Hindi vowel signs are part of the word. Only the dot is dropped, because the same letter is typed with and without it. */
const HINDI_SIGN = /[\u0900-\u093b\u093e-\u094f\u0955-\u0957]/;
const HINDI_DIGIT = /[\u0966-\u096f]/;

/** Words that sellers disguise to get past ad filters. Only these are ever decoded. */
const WATCHED = [
  "cure", "cures", "cured", "cancer", "diabetes", "diabetic", "viagra", "cialis", "xanax", "tramadol", "ozempic",
  "adderall", "oxycodone", "oxycontin", "percocet", "valium", "covid", "arthritis", "miracle", "guaranteed",
  "prescription", "insulin", "chemo", "healed", "shrinks", "tumors", "tumours", "tumor", "tonic", "effects", "weight", "loss", "penis", "hiv", "herpes", "pills", "fda",
];
const WATCHED_SET = new Set(WATCHED);

interface Cell {
  ch: string;
  start: number;
  end: number;
}

function toCells(original: string): Cell[] {
  const cells: Cell[] = [];
  let offset = 0;
  for (const point of original) {
    const start = offset;
    offset += point.length;
    if (INVISIBLE.test(point)) continue;
    const lowered = point.normalize("NFKD").toLowerCase();
    for (const raw of lowered) {
      if (MARK.test(raw) && !HINDI_SIGN.test(raw)) continue;
      const mapped = HINDI_DIGIT.test(raw) ? String(raw.charCodeAt(0) - 0x966) : (LOOKALIKES[raw] ?? raw);
      const ch = /\s/.test(mapped) && mapped !== "\n" ? " " : mapped;
      // One cell per UTF-16 unit, so cell numbers equal string positions even for emoji.
      for (let i = 0; i < ch.length; i += 1) cells.push({ ch: ch[i], start, end: offset });
    }
  }
  return cells;
}

/** Screenshots and forwarded messages wrap mid-sentence; a wrapped line is not a new sentence. */
function unwrapLines(cells: Cell[]): Cell[] {
  const text = joinCells(cells);
  const wraps = new Set([...text.matchAll(/(?<=[^.!?:।\s] {0,3})\n(?= {0,3}[a-z0-9\u0900-\u0963])/g)].map((match) => match.index));
  return cells.map((cell, i) => (wraps.has(i) ? { ...cell, ch: " " } : cell));
}

const joinCells = (cells: readonly Cell[]) => cells.map((c) => c.ch).join("");

function matchesWatched(token: string): string | undefined {
  const decoded = [...token].map((c) => LEET[c] ?? c).join("");
  if (WATCHED_SET.has(decoded)) return decoded;
  if (!token.includes("*")) return undefined;
  return WATCHED.find(
    (word) => word.length === decoded.length && [...decoded].every((c, i) => c === "*" || c === word[i]),
  );
}

/** Rewrites "d1abetes" and "c.u.r.e" to the plain word, keeping original positions. */
function undisguise(cells: Cell[]): { cells: Cell[]; disguised: TextRange[] } {
  const text = joinCells(cells);
  const pieces: Cell[][] = [];
  const disguised: TextRange[] = [];
  const pattern = /(?<![a-z0-9])(?:[a-z0-9@$!][.\-_*·| ]){2,14}[a-z0-9@$!](?![a-z0-9])|[a-z0-9@$!*]{3,16}/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const raw = match[0];
    const spaced = /^(?:.[.\-_*·| ])+.$/.test(raw);
    const compact = spaced ? raw.replace(/[.\-_*·| ]/g, "") : raw;
    const word = spaced || /[^a-z]/.test(raw) ? matchesWatched(compact) : undefined;
    if (!word) continue;
    const from = match.index;
    const to = from + raw.length;
    const range = { start: cells[from].start, end: cells[to - 1].end };
    pieces.push(cells.slice(cursor, from));
    pieces.push([...word].map((ch, i) => (spaced ? { ch, ...range } : { ...cells[from + i], ch })));
    disguised.push(range);
    cursor = to;
  }
  pieces.push(cells.slice(cursor));
  return { cells: pieces.flat(), disguised };
}

export function normalize(original: string): NormalizedText {
  const { cells, disguised } = undisguise(unwrapLines(toCells(original)));
  return {
    text: joinCells(cells),
    starts: cells.map((c) => c.start),
    ends: cells.map((c) => c.end),
    disguised,
  };
}
