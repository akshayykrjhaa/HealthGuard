import { describe, expect, test } from "vitest";
import { readingNotice } from "@/components/features/checker/wording";
import { enlargement, measureTones } from "@/lib/ocr-image";
import { averageConfidence, hasMisreadHindi, insertWord, preferEnglishNumbers, preferHindiWords, toText, unreadPlaces, unsureWordsIn, type ReadWord } from "@/lib/ocr-words";

const word = (text: string, x0: number, confidence = 95, y0 = 0): ReadWord => ({ text, confidence, box: { x0, y0, x1: x0 + 50, y1: y0 + 20 } });

describe("combining the two readings of a picture", () => {
  test("a digit dropped by the Hindi reader is restored from the English one", () => {
    const hindi = [[word("फोन", 0), word("4320", 60)]];
    const english = [[word("BI", 0, 20), word("43210", 60)]];
    expect(toText(preferEnglishNumbers(hindi, english))).toBe("फोन 43210");
  });
  test("an unsure English number does not replace the Hindi reading", () => {
    expect(toText(preferEnglishNumbers([[word("999", 0)]], [[word("9g9", 0, 40)]]))).toBe("999");
  });
  test("a word the Hindi reader skipped is found and put back in order", () => {
    const hindi = [[word("और", 0), word("दोनों", 120)]];
    const width = 200;
    const data = new Uint8ClampedArray(width * 20 * 4).fill(255);
    for (const x of [5, 30, 62, 68, 74, 80, 86, 130, 160]) data.fill(0, (10 * width + x) * 4, (10 * width + x) * 4 + 3);
    const [gap, ...others] = unreadPlaces({ data, width }, hindi);
    expect(others).toEqual([]);
    expect(gap).toMatchObject({ x0: 62, x1: 86 });
    const filled = insertWord(hindi, { text: "गोली", confidence: 0, box: gap });
    expect(toText(filled)).toBe("और गोली दोनों");
    expect(unsureWordsIn(filled)).toEqual(["गोली"]);
  });
  test("a skipped line of its own goes between its neighbours", () => {
    expect(toText(insertWord([[word("one", 0)], [word("three", 0, 95, 80)]], word("two", 0, 0, 40)))).toBe("one\ntwo\nthree");
  });
  test("where lines touch, the word joins the closest one", () => {
    const lines = [[word("one", 0)], [word("two", 0, 95, 12)]];
    expect(toText(insertWord(lines, word("more", 60, 0, 13)))).toBe("one\ntwo more");
  });
  test("a Hindi word forced into English letters is corrected", () => {
    const mixed = [[word("Tamme", 0, 40), word("को", 60), word("खत्म", 120)]];
    expect(hasMisreadHindi(mixed)).toBe(true);
    expect(toText(preferHindiWords(mixed, [[word("शुगर", 0, 90)]]))).toBe("शुगर को खत्म");
  });
  test("a clear English word in a Hindi ad is left alone", () => {
    const mixed = [[word("WhatsApp", 0, 96), word("करें", 60), word("अभी", 120)]];
    expect(hasMisreadHindi(mixed)).toBe(false);
    expect(toText(preferHindiWords(mixed, [[word("व्हाट", 0, 97)]]))).toBe("WhatsApp करें अभी");
  });
  test("an empty reading has no confidence", () => expect(averageConfidence([])).toBe(0));
});

describe("preparing a picture", () => {
  const tones = (pixels: Record<number, number>) => Array.from({ length: 256 }, (_, i) => pixels[i] ?? 0);
  test("light text on a dark ground is recognised as dark", () => {
    expect(measureTones(tones({ 20: 900, 230: 100 }))).toEqual({ low: 20, high: 230, isDark: true });
    expect(measureTones(tones({ 20: 100, 230: 900 })).isDark).toBe(false);
  });
  test("small pictures are enlarged, big ones are not, and very long ones stay within limits", () => {
    expect(enlargement(200, 300)).toBe(3);
    expect(enlargement(400, 600)).toBe(2);
    expect(enlargement(2400, 1600)).toBe(1);
    expect(enlargement(400, 8000)).toBe(0.5);
  });
});

test("doubtful words are named, up to a dozen", () => {
  expect(readingNotice([])).toContain("Compare this with your picture");
  expect(readingNotice(["gayabl"])).toContain("“gayabl”");
  expect(readingNotice(Array.from({ length: 20 }, (_, i) => `w${i}`))).toContain("and others");
});
