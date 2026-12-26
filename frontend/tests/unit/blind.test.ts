import { expect, test } from "vitest";
import abroad from "../corpus/blind.json";
import india from "../corpus/india-blind.json";
import { BLIND_TESTS } from "@/lib/accuracy";
import { scanAd } from "@/lib/scanner";

/**
 * These invented ads were written separately, without sight of the rules, and the matching was not tuned to them.
 * Do not tune against them: a new measurement needs new ads.
 */
test.each([
  ["india", india],
  ["abroad", abroad],
] as const)("the %s accuracy figures shown on the site are the measured ones", (name, ads) => {
  const results = ads.map((ad) => ({ label: ad.label, verdict: scanAd(ad.text).verdict }));
  const count = (label: string, verdicts: string[]) =>
    results.filter((ad) => ad.label === label && verdicts.includes(ad.verdict)).length;
  const all = ["strong", "some", "clear", "unclear"];

  expect({
    deceptive: { total: count("fake", all), warned: count("fake", ["strong", "some"]), declined: count("fake", ["unclear"]), wrong: count("fake", ["clear"]) },
    honest: { total: count("legit", all), clear: count("legit", ["clear"]), declined: count("legit", ["unclear"]), wrong: count("legit", ["strong", "some"]) },
  }).toEqual(BLIND_TESTS[name]);
});
