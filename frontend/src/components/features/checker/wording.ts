import type { ScanResult, Severity, UnclearReason } from "@/lib/scanner";

export interface VerdictWording {
  title: string;
  body: string;
  className: string;
}

const UNCLEAR: Record<UnclearReason, Omit<VerdictWording, "className">> = {
  "too-short": { title: "Not enough to go on", body: "There is too little text to judge. Paste the whole ad, including the small print." },
  language: { title: "Cannot read this one", body: "The checker reads English, Hindi and Hinglish. We have not judged this ad, so do not take this as good news." },
  "not-health": { title: "Not a health ad", body: "We found nothing about health or medicine here, so there is nothing for this checker to judge." },
  report: { title: "Reads like a warning", body: "This looks like news or advice about scams rather than an ad, so we have not judged it. Any marked words are claims it mentions." },
  claims: {
    title: "We cannot vouch for this",
    body: "The ad makes health claims or promises our rules do not recognise. Treat them as unproven, and ask a pharmacist or doctor before you buy.",
  },
};

export function verdictWording({ verdict, unclearReason }: ScanResult): VerdictWording {
  switch (verdict) {
    case "strong":
      return {
        title: "Do not rely on this ad",
        body: "It makes claims that regulators list as signs of health fraud. They are marked below, with the reasons.",
        className: "bg-label-red text-white",
      };
    case "some":
      return {
        title: "Check before you buy",
        body: "Some of the wording is suspicious. That does not prove the ad is fake, but the seller owes you evidence.",
        className: "bg-label-yellow",
      };
    case "clear":
      return {
        title: "No known warning signs",
        body: "None of the wording matches claims we know to be false. That is not proof that the product works or the seller is honest.",
        className: "bg-paper",
      };
    case "unclear":
      return { ...UNCLEAR[unclearReason ?? "claims"], className: "bg-tray" };
  }
}

export const SEVERITY_LABEL: Record<Severity, string> = { strong: "Serious", medium: "Suspicious", weak: "Minor" };
export const SEVERITY_MARK: Record<Severity, string> = {
  strong: "bg-mark-strong decoration-label-red",
  medium: "bg-mark-medium decoration-ink",
  weak: "bg-mark-weak decoration-soft",
};

export function shareText(result: ScanResult): string {
  const { title, body } = verdictWording(result);
  const reasons = result.findings.map((f) => `- "${f.quote.replace(/\s+/g, " ")}": ${f.title}. ${f.why}`);
  return [`${title.toUpperCase()}`, body, ...reasons, "Checked with HealthGuard. It checks wording, not products."].join("\n");
}

export const EXAMPLES = [
  {
    name: "Sugar cure, in Hindi",
    lang: "hi",
    text: "शुगर के मरीज ध्यान दें! मधुनाशिनी चूर्ण से शुगर 30 दिन में जड़ से खत्म। इंसुलिन और गोली दोनों बंद। कोई साइड इफेक्ट नहीं, 100% गारंटी। आज ही फोन करें।",
  },
  {
    name: "Knee oil, in Hinglish",
    lang: "hi-Latn",
    text: "Ghutno ka dard aur gathiya sirf 7 din mein gayab! Vaatveer tel lagaye, operation ki koi zaroorat nahi. Hazaro log theek ho chuke hain. Aaj order karne par 50% chhoot.",
  },
  {
    name: "Slimming tea",
    lang: "en",
    text: "Our mountain slimming tea helps with bloating and gently melts belly fat. 4,000 happy customers and a money-back guarantee. Free delivery this week.",
  },
  {
    name: "Vitamin tablet",
    lang: "en",
    text: "Sunwell Vitamin D3 tablets help maintain normal bones and muscles. Take one a day as part of a balanced diet. Do not exceed the recommended dose. If you are pregnant or taking other medicines, ask your pharmacist first.",
  },
] as const;

const MAX_LISTED = 12;

/** Shown after a picture is read. Reading is never perfect, so doubtful words are named. */
export function readingNotice(unsureWords: readonly string[]): string {
  if (unsureWords.length === 0) return "Compare this with your picture and fix anything that differs, then check it.";
  const listed = unsureWords.slice(0, MAX_LISTED).map((word) => `“${word}”`).join(", ");
  const more = unsureWords.length > MAX_LISTED ? " and others" : "";
  return `Please compare these words with your picture, because they were hard to read: ${listed}${more}.`;
}
