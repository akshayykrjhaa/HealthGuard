import { describe, expect, test } from "vitest";
import first from "../corpus/tuning-1.json";
import second from "../corpus/tuning-2.json";
import third from "../corpus/tuning-3.json";
import { scanAd } from "@/lib/scanner";

const ads = [...first, ...second, ...third];
const wrong = (label: string, verdicts: string[]) =>
  ads.filter((ad) => ad.label === label && verdicts.includes(scanAd(ad.text).verdict)).map((ad) => ad.text);

describe("labelled ads used while writing the rules", () => {
  test("no deceptive ad is passed as clear", () => expect(wrong("fake", ["clear"])).toEqual([]));
  test("no honest health ad is accused", () => expect(wrong("legit", ["strong", "some"])).toEqual([]));
  test("no unrelated ad gets a health verdict", () => expect(wrong("not_health", ["strong", "some", "clear"])).toEqual([]));
  test("at least nine in ten deceptive ads raise a warning", () => {
    const fakes = ads.filter((ad) => ad.label === "fake");
    const caught = fakes.filter((ad) => ["strong", "some"].includes(scanAd(ad.text).verdict));
    expect(caught.length / fakes.length).toBeGreaterThanOrEqual(0.9);
  });
});
