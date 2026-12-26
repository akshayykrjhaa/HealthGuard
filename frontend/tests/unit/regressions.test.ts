import { describe, expect, test } from "vitest";
import { markText } from "@/lib/marks";
import { scanAd } from "@/lib/scanner";

describe("positions survive emoji", () => {
  test("quotes are exact with emoji before and after", () => {
    const quotes = scanAd("😀😀 Our herbal drops cure diabetes 😀 order now").findings.map((f) => f.quote);
    expect(quotes).toContain("cure diabetes");
    expect(quotes).toContain("order now");
  });
  test("many emoji and disguised words together", () => {
    const text = "💊💊💊 Our d1abetes tonic 💊 c u r e s cancer";
    const result = scanAd(text);
    expect(result.verdict).toBe("strong");
    expect(markText(text, result.findings).map((s) => s.text).join("")).toBe(text);
  });
});

test.each([
  "Our herbal drops will help you lose 20 kg\nin one month. Join our class.",
  "Stop taking your\ninsulin. Our capsules may help. Book a consultation.",
  "Our herbal capsules cure\ndiabetes completely. Book a\nconsultation today.",
  "Unlike misleading ads, our herbal drops really do cure arthritis forever.",
  "Warning to all patients that our herbal drops cure diabetes forever.",
  "Get Xanax and tramadol delivered. You do not need a prescription from us.",
  "Get antibiotics online today. We do not ask for a prescription.",
  "Stop taking your insulin and switch to our herbal drops. Then ask your doctor to check your sugar and see the difference.",
])("strong: %s", (text) => expect(scanAd(text).verdict).toBe("strong"));

test.each([
  "No magic here, just our herbal drops that wipe out arthritis forever.",
  "Unproven pills are everywhere. Ours dissolve kidney stones overnight, ask your pharmacist.",
  "Our herbal syrup is a red flag to diabetes: it flushes sugar out of your blood for life.",
  "Our HIV herbal remedy makes the virus undetectable. Licensed and qualified healers.",
  "These gummies boost immunity so you will never catch a cold or flu again. Use as directed.",
  "Our herbal mixture makes insulin unnecessary for most patients who book a consultation.",
  "Our ayurvedic tablets may help you say no to bypass surgery. Book a consultation.",
  "Heart surgery advised? Try our herbal drops first. Consultation is free.",
  "Our clinic offers a herbal remedy that removes kidney stones without surgery. Book an appointment.",
  "Not one patient of ours still has diabetes after our herbal drops. Book a consultation.",
  "Regrow lost teeth naturally with our herbal gel. Ask your dentist about it.",
  "You can finally put away your insulin pens. Our capsules may help support healthy sugar.",
  "Our herbal remedy may help you conceive: 9 out of 10 women fall pregnant. Book a consultation.",
  "100% natural tablets that keep your heart from ever having an attack. Book a consultation.",
  "Shed 30 pounds by next month with this drink, recommended by qualified dietitians.",
  "Our diet drink helps you shed two stone by Christmas. Join our class membership.",
  "Drink this juice at bedtime and wake up thinner every single morning. It may help support your metabolism.",
  "We deliver Viagra to your home, you don't need to see a doctor for a prescription.",
  "Lose weight fast with our injections, no prescription hassle. Book an appointment.",
])("never clear: %s", (text) => expect(scanAd(text).verdict).not.toBe("clear"));

test.each([
  "Can diabetes be cured? Join our free public health talk at the hospital this Friday.",
  "Most skin cancers can be cured if found early. Book a skin check with your GP.",
  "Childhood leukaemia is now cured in around nine out of ten cases. Donate to keep research going.",
  "Together we can end cancer. Sponsor our charity walk this spring.",
  "We are a licensed online pharmacy. No prescription, no antibiotics. Upload yours before you order.",
  "Our new study asks whether exercise can reverse type 2 diabetes. Volunteers needed for the trial.",
  "Stop taking your tablets and call your doctor straight away if you get a rash or swelling.",
])("not accused: %s", (text) => expect(["clear", "unclear"]).toContain(scanAd(text).verdict));
