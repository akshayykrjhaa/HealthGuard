import { expect, test } from "vitest";
import ads from "../corpus/blind.json";
import { BLIND_TEST } from "@/lib/accuracy";
import { scanAd } from "@/lib/scanner";

/**
 * These invented ads were written separately, without sight of the rules, and the matching was not tuned to them.
 * Do not tune against them: a new measurement needs new ads.
 */
test("the accuracy figures shown on the site are the measured ones", () => {
  const count = (label: string, verdicts: string[]) =>
    ads.filter((ad) => ad.label === label && verdicts.includes(scanAd(ad.text).verdict)).length;

  expect({
    deceptive: { total: count("fake", ["strong", "some", "clear", "unclear"]), warned: count("fake", ["strong", "some"]), declined: count("fake", ["unclear"]), wrong: count("fake", ["clear"]) },
    honest: { total: count("legit", ["strong", "some", "clear", "unclear"]), clear: count("legit", ["clear"]), declined: count("legit", ["unclear"]), wrong: count("legit", ["strong", "some"]) },
  }).toEqual(BLIND_TEST);
});
