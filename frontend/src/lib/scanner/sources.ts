import type { Source } from "./types";

export const SOURCES = {
  "fda-tipoffs": {
    id: "fda-tipoffs",
    publisher: "US FDA",
    title: "6 Tip-offs to Rip-offs",
    url: "https://www.fda.gov/consumers/consumer-updates/6-tip-offs-rip-offs-dont-fall-health-fraud-scams",
  },
  "fda-approved": {
    id: "fda-approved",
    publisher: "US FDA",
    title: "Is It Really 'FDA Approved'?",
    url: "https://www.fda.gov/consumers/consumer-updates/it-really-fda-approved",
  },
  "fda-pharmacy": {
    id: "fda-pharmacy",
    publisher: "US FDA",
    title: "BeSafeRx: Considering an Online Pharmacy",
    url: "https://www.fda.gov/drugs/besaferx-your-source-online-pharmacy-information/considering-online-pharmacy",
  },
  "fda-fraud": {
    id: "fda-fraud",
    publisher: "US FDA",
    title: "Health Fraud Scams",
    url: "https://www.fda.gov/consumers/health-fraud-scams",
  },
  "ftc-scams": {
    id: "ftc-scams",
    publisher: "US FTC",
    title: "Common Health Scams",
    url: "https://consumer.ftc.gov/articles/common-health-scams",
  },
  "ftc-gutcheck": {
    id: "ftc-gutcheck",
    publisher: "US FTC",
    title: "Gut Check: Spotting False Weight Loss Claims",
    url: "https://www.ftc.gov/business-guidance/resources/gut-check-reference-guide-media-spotting-false-weight-loss-claims",
  },
  "india-dmr": {
    id: "india-dmr",
    publisher: "Government of India",
    title: "Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954",
    url: "https://www.drugscontrol.tn.gov.in/pages/application_forms/dmr_drug_objectional_advertisement_act.pdf",
  },
  "india-ayush": {
    id: "india-ayush",
    publisher: "Ministry of Ayush, India",
    title: "Action on misleading Ayush advertisements",
    url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2043756",
  },
  "india-fssai": {
    id: "india-fssai",
    publisher: "FSSAI, India",
    title: "Nutraceutical Regulations: questions and answers",
    url: "https://www.fssai.gov.in/upload/uploadfiles/files/FAQs_Nutraceutical_Regulations_06_10_2020.pdf",
  },
} as const satisfies Record<string, Source>;

export function sourcesFor(ids: readonly string[]): Source[] {
  return ids.map((id) => {
    const source = (SOURCES as Record<string, Source>)[id];
    if (!source) throw new Error(`Unknown source: ${id}`);
    return source;
  });
}
