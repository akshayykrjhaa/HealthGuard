import { describe, expect, test } from "vitest";
import { scanAd } from "@/lib/scanner";

/** Honest or unrelated messages that a reviewer found wrongly accused. */
const NEVER_ACCUSE = [
  "इंसुलिन कभी बंद न करें। डॉक्टर से मिलें।",
  "अपनी दवा कभी बंद न करें।",
  "Insulin kabhi band na karein.",
  "Doctor ki salah ke bina dawa kabhi band na karein.",
  "Buy a BP machine and get a fitness band free with it.",
  "Insulin cooling pouch with elastic band for travel.",
  "Tablet strip organiser with rubber band, for your medicines.",
  "शर्मा मेडिकल स्टोर: दवा की दुकान रविवार को बंद रहेगी।",
  "हमारे अस्पताल में डायलिसिस सेवा रविवार को बंद रहेगी।",
  "Our washing machine repair service: machine band ho jaye to call karein.",
  "Polio ke do boond pilayein, polio paas bhi nahi aayega. Sarkari tikakaran booth.",
  "टीका मत छोड़िए। पोलियो आपके बच्चे के पास भी नहीं आएगा, दो बूंद पिलाएं।",
  "Vaccine ke liye parchi ki zaroorat nahi. Sarkari kendra par aayen.",
  "Bina doctor ki salah dawa lena zehar ho sakta hai. Doctor se poochein.",
  "डॉक्टर की सलाह के बिना दवा लेना जहर हो सकता है।",
  "शुगर जांच शिविर: सुबह 9 से 12 तक। डॉक्टर की सलाह मुफ्त।",
  "Diabetes camp: sugar test 100 se 50 rupaye.",
  "Badhai ho, ladka hua! Our maternity hospital congratulates all new parents.",
  "Kids yoga class: height aur lambai badhne ki umar me healthy aadatein sikhayein. 3 months course.",
  "Weight loss diet plan: bina bhookhe rahe 2 kg wajan kam karein, dietitian ke saath.",
  "Ayushman card muft banta hai. Kisi ko OTP bataye bina jaanch karayein, sarkari aspatal me.",
  "Nasha mukti kendra me parivar ko bina bataye bhi salah le sakte hain.",
];
/** Sales talk with a "don't" in it must not hide the claim. */
const STILL_CAUGHT = [
  "Sugar jad se khatam, yeh mauka mat chookiye! Aaj hi order karein hamara churna.",
  "Na khana chhodo na mithai, sugar jad se khatam hogi hamare churna se.",
  "शुगर जड़ से खत्म, यह मौका मत गंवाइए! आज ही चूर्ण मंगवाएं।",
];

describe("honest Indian messages", () => {
  test.each(NEVER_ACCUSE)("does not accuse: %s", (text) => expect(scanAd(text).findings).toEqual([]));
  test.each(STILL_CAUGHT)("still catches: %s", (text) => expect(scanAd(text).verdict).toBe("strong"));
  test.each([
    "Speak to your pharmacist about the vaccine to help protect the family.",
    "Talk to the pharmacist about the tablets to take for the pain.",
  ])("plain English is not mistaken for Hindi: %s", (text) => expect(scanAd(text).unclearReason).not.toBe("not-health"));
});

describe("long pastes", () => {
  test.each(["शुगर कैप्सूल ", "शुगर ", "diabetes capsule ", "1", "muft ", "kabhi "])("40,000 characters of %s are checked quickly", (unit) => {
    const text = `diabetes capsule ${unit.repeat(40_000 / unit.length)}`.slice(0, 40_000);
    const start = performance.now();
    scanAd(text);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});
