/**
 * Indian ads arrive in English, in Hindi written with Latin letters ("Hinglish") and in Devanagari, often mixed.
 * Patterns list all spellings side by side. `\b` does not work for Devanagari, so word edges are spelled out here.
 */
const NUKTA = /\u093c/g;
const LETTER = "[\\p{L}\\p{M}\\p{N}]";

/** The same folding that normalize() applies to an ad, so patterns may be typed naturally. */
export const foldDevanagari = (text: string) => text.normalize("NFKD").replace(NUKTA, "").replaceAll("ँ", "ं");

export const oneOf = (...sources: string[]) => `(?:${sources.join("|")})`;
/** Whole words only. */
export const words = (...sources: string[]) => `(?<!${LETTER})${oneOf(...sources)}(?!${LETTER})`;
const compiled = new Map<string, RegExp>();
/** Compiled once and kept, because rules ask for the same patterns on every scan. */
export function pattern(source: string, flags: "gu" | "u" = "gu"): RegExp {
  const key = `${flags}:${source}`;
  const known = compiled.get(key);
  if (known) return known;
  const made = new RegExp(foldDevanagari(source), flags);
  compiled.set(key, made);
  return made;
}
/** Up to n characters inside one sentence, Hindi full stop included. */
export const within = (n: number) => `[^.!?\\n।]{0,${n}}?`;
/** Either order, close together. */
export const near = (a: string, b: string, distance = 60) => `${a}${within(distance)}${b}|${b}${within(distance)}${a}`;
/** Any ending on a Devanagari or Latin stem. */
export const REST = "[\\p{L}\\p{M}]*";
