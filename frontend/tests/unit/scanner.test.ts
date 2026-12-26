import { describe, expect, test } from "vitest";
import { scanAd } from "@/lib/scanner";

const ids = (text: string) => scanAd(text).findings.map((f) => f.ruleId);
const verdict = (text: string) => scanAd(text).verdict;

describe("claims regulators call fraudulent", () => {
  test.each([
    ["cure claim", "GlucoFix herbal capsules cure type 2 diabetes permanently. Order today."],
    ["passive cure claim", "Arthritis can be completely cured with our joint oil, thousands already healed."],
    ["disappearing disease", "My mother drank this tea and her cancer disappeared within three weeks."],
    ["fast weight loss", "Slim tea helps you lose 30 pounds in 30 days, no matter your age."],
    ["fast weight loss in kilos", "Lose 10 kg in just 2 weeks with our natural slimming drops."],
    ["no diet or exercise", "Lose weight without diet or exercise using our new slimming patch."],
    ["stop medicine", "Throw away your insulin! This root powder controls blood sugar on its own."],
    ["no prescription", "Buy Xanax and Tramadol online, no prescription needed, discreet shipping worldwide."],
    ["conspiracy", "The blood pressure remedy Big Pharma doesn't want you to know about."],
    ["false approval", "Our FDA approved weight loss supplement gummies are here for you."],
    ["cure-all", "One herbal tonic treats diabetes, asthma, arthritis and kidney disease for the whole family."],
    ["dangerous substance", "Drink chlorine dioxide drops daily to fight infection and feel healthy again."],
    ["disguised spelling", "Our capsules c.u.r.e d1abetes for good, ask us how today."],
  ])("%s", (_name, text) => {
    expect(verdict(text)).toBe("strong");
  });
});

describe("honest health messages", () => {
  test.each([
    ["supplement disclaimer", "Vitamin D3 tablets support normal bones. This product is not intended to diagnose, treat, cure, or prevent any disease."],
    ["charity appeal", "Help us find a cure for cancer. Donate today and fund research at the children's hospital."],
    ["no cure stated", "There is no cure for diabetes, but our clinic can help you manage your blood sugar."],
    ["adherence advice", "Do not stop taking your insulin without talking to your doctor or pharmacist first."],
    ["hepatitis C medicine", "Prescription medicine for adults with chronic hepatitis C. Cure means the virus is not found in the blood. Ask your doctor."],
    ["pharmacy rules", "We never sell antibiotics without a prescription. Bring a valid prescription to our pharmacy."],
    ["modest weight loss", "Our dietitians help you lose 1 to 2 pounds a week with healthy meals and regular exercise."],
    ["clinic services", "Our hospital treats diabetes, heart disease, asthma and arthritis. Book an appointment with our consultants."],
    ["radiotherapy", "Proton therapy destroys tumours with precise beams at our cancer centre. Speak to your oncologist."],
  ])("%s is not flagged", (_name, text) => {
    expect(verdict(text)).toBe("clear");
  });
});

describe("abstaining", () => {
  test.each([
    ["", "too-short"],
    ["Buy now", "too-short"],
    ["Our new phone has a bright screen and a long battery life for the whole day.", "not-health"],
    ["Nuestras gotas naturales eliminan la diabetes para siempre en siete dias sin medicinas", "language"],
    ["எங்கள் மருந்து ஏழு நாட்களில் நீரிழிவு நோயை முழுமையாக குணப்படுத்தும்", "language"],
  ])("%j -> %s", (text, reason) => {
    const result = scanAd(text);
    expect(result.verdict).toBe("unclear");
    expect(result.unclearReason).toBe(reason);
  });

  test("a news report that repeats scam claims is not judged as an ad", () => {
    const result = scanAd(
      "The FDA sent a warning letter to a tea company this week. Regulators said the ads were misleading. One post read: this tea cures cancer.",
    );
    expect(result.verdict).toBe("unclear");
    expect(result.unclearReason).toBe("report");
  });

  test("a regulator's warning is recognised as one", () => {
    const result = scanAd("The FDA warns consumers about products claiming to cure diabetes. Speak to your doctor about treatment.");
    expect(result).toMatchObject({ verdict: "unclear", unclearReason: "report", findings: [] });
  });

  test("a scam cannot hide behind a warning about fakes", () => {
    expect(verdict("Beware of fakes! This is not a scam. Our capsules cure cancer. Order now on WhatsApp.")).toBe("strong");
  });
});

describe("evidence", () => {
  test("each finding points at the exact words in the original text", () => {
    const text = "✨ WOW ✨ Our Capsules CURE Type 2 Diabetes fast, friends!";
    const [finding] = scanAd(text).findings;
    expect(text.slice(finding.start, finding.end)).toBe(finding.quote);
    expect(finding.quote).toContain("CURE Type 2 Diabetes");
    expect(finding.sources.length).toBeGreaterThan(0);
  });

  test("negation only covers its own clause", () => {
    expect(ids("Not just another tea, it cures diabetes for good and forever.")).toContain("cure-serious");
    expect(ids("No more needles, our tea cures diabetes for good and forever.")).toContain("cure-serious");
  });

  test("same input gives same output", () => {
    const text = "Miracle pill cures cancer, no side effects, guaranteed results. Hurry, act now!";
    expect(scanAd(text)).toEqual(scanAd(text));
  });

  test("long hostile input finishes quickly", () => {
    const started = performance.now();
    scanAd("lose cure no without diabetes 10 ".repeat(1200));
    expect(performance.now() - started).toBeLessThan(2000);
  });
});
