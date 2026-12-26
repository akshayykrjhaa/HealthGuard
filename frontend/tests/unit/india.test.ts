import { describe, expect, test } from "vitest";
import first from "../corpus/india-tuning.json";
import second from "../corpus/india-tuning-2.json";
import third from "../corpus/india-tuning-3.json";
import fourth from "../corpus/india-tuning-4.json";
import fifth from "../corpus/india-tuning-5.json";
import honest from "../corpus/india-honest.json";
import { scanAd } from "@/lib/scanner";

const ads = [...first, ...second, ...third, ...fourth, ...fifth, ...honest];
const wrong = (label: string, verdicts: string[]) =>
  ads.filter((ad) => ad.label === label && verdicts.includes(scanAd(ad.text).verdict)).map((ad) => ad.text);

describe("Indian ads used while writing the rules", () => {
  test("no deceptive ad is passed as clear", () => expect(wrong("fake", ["clear"])).toEqual([]));
  test("no honest health message is accused", () => expect(wrong("legit", ["strong", "some"])).toEqual([]));
  test("no unrelated ad gets a health verdict", () => expect(wrong("not_health", ["strong", "some", "clear"])).toEqual([]));
  test.each(["en", "hinglish", "hi"])("at least nine in ten deceptive %s ads raise a warning", (lang) => {
    const fakes = ads.filter((ad) => ad.label === "fake" && ad.lang === lang);
    const caught = fakes.filter((ad) => ["strong", "some"].includes(scanAd(ad.text).verdict));
    expect(caught.length / fakes.length).toBeGreaterThanOrEqual(0.9);
  });
});

describe("Hindi text", () => {
  const ids = (text: string) => scanAd(text).findings.map((f) => f.ruleId);

  test("quotes the exact Hindi words, with their vowel signs", () => {
    const text = "🙏 नमस्ते। हमारे चूर्ण से शुगर जड़ से खत्म हो जाती है। आज ही मंगवाएँ।";
    const finding = scanAd(text).findings.find((f) => f.family === "cure");
    expect(finding?.quote).toContain("शुगर जड़ से खत्म");
    expect(text.slice(finding?.start, finding?.end)).toBe(finding?.quote);
  });
  test("reads both ways of typing the same letter", () => {
    expect(ids("इस तेल से घुटनों का दर्द जड\u093c से गायब हो जाता है।")).toContain("india-cure");
    expect(ids("इस तेल से घुटनों का दर्द ज\u095c से गायब हो जाता है।")).toContain("india-cure");
  });
  test("understands a 'no' that comes after the claim", () => {
    expect(ids("शुगर को जड़ से खत्म करने वाली कोई दवा नहीं है।")).toEqual([]);
    expect(ids("Apni insulin doctor se puche bina band na karein.")).toEqual([]);
    expect(ids("Insulin band kar do, iski koi zaroorat nahi.")).toContain("india-stop-medicine");
  });
  test("a discount on medicines is not advice to give them up", () => {
    expect(ids("Sabhi dawaiyon par 10% chhoot. Doctor ka parcha laana zaroori hai.")).toEqual([]);
  });
  test("'beware of imitations' does not hide a claim", () => {
    expect(scanAd("नकली से सावधान, बवासीर का शर्तिया इलाज केवल हमारे यहां।").verdict).toBe("strong");
  });
  test("an honest product for a minor complaint is not accused", () => {
    expect(ids("कब्ज से छुटकारा पाने के लिए रात को एक चम्मच ईसबगोल गुनगुने पानी के साथ लें।")).toEqual([]);
    expect(ids("Kamar dard se chhutkara, Sheetal Balm lagaye. Sirf bahari upyog ke liye.")).toEqual([]);
    expect(ids("Kabz jad se khatam, dobara kabhi nahi hogi. Aaj hi mangwaye.")).toContain("india-cure-minor");
  });
  test("a story that sells a remedy for a listed disease is flagged, and a labelled product is not", () => {
    expect(ids("मास्टर जी की बीपी की परेशानी अब याद नहीं। रक्तसम अर्क की शीशी 650 रुपये, डाक से मंगवा लें।")).toContain("india-remedy-sale");
    expect(ids("Vanya Chyawanprash, Rs 240. Contains sugar; people with diabetes should consult a doctor before use.")).toEqual([]);
  });
  test("other Indian languages are declined, not guessed at", () => {
    expect(scanAd("இந்த மருந்து நீரிழிவு நோயை முப்பது நாட்களில் முழுமையாக குணப்படுத்தும்").unclearReason).toBe("language");
    expect(scanAd("আমাদের ওষুধ ত্রিশ দিনে ডায়াবেটিস সম্পূর্ণ সারিয়ে দেয় আজই ফোন করুন").unclearReason).toBe("language");
  });
  test("long Hindi input is still checked quickly", () => {
    const start = performance.now();
    scanAd("शुगर की दवा और घुटनों का दर्द 7 दिन में bina operation ilaj ".repeat(700));
    expect(performance.now() - start).toBeLessThan(1500);
  });
});
