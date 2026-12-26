import { PRODUCT, SERIOUS, isAboutHealth, isCareProvider } from "../lexicon";
import { defineRules, gap, rx } from "./shared";

const HAS_SERIOUS = new RegExp(SERIOUS);
const REGULATED_STEM_CELLS = /\b(?:research|donors?|trials?|participants|placebo|transplant|leuka?emia|lymphoma|blood cancer|bone marrow|donate)\b/;

export const bodyRules = defineRules([
  {
    id: "body-change",
    family: "body-change",
    severity: "strong",
    title: "Promises to enlarge or lengthen part of the body",
    why: "No pill, oil or cream makes an adult taller or permanently enlarges a body part. The FDA often finds hidden drugs in products sold this way.",
    sourceIds: ["fda-fraud", "fda-tipoffs"],
    patterns: [
      rx(`\\b(?:enlarge(?:s|ment)?|bigger|longer|thicker|increase(?:s|d)?|grow(?:s|th)?|add(?:s)?|gain|boosts?)\\b${gap(30)}\\b(?:penis|manhood|penile|breasts?|bust)(?: (?:size|length|enlargement))?\\b`),
      rx("\\b(?:penis|penile|breast|bust|male) enlargement\\b|\\bbigger,? (?:and )?(?:thicker|longer|harder)\\b|\\bpermanent size (?:gain|increase)s?\\b"),
      rx("\\b(?:add|gain|gained|grow|grew|increase)(?: by| up to| an extra)? (?:\\d+|one|two|three|four|five|six)(?: ?(?:to|-) ?\\d+)?(?: extra| full)? (?:inches|cms?|centimet(?:er|re)s)\\b"),
      rx(`\\b(?:grow|gain|add|increase|become|get)\\b${gap(30)}\\b(?:taller|height|(?:inches|cms?|centimet(?:er|re)s) (?:taller|in height|of height))\\b`),
    ],
    accepts: ({ text, sentence }) =>
      PRODUCT.test(text) && /\b(?:height\w*|taller|\w+tall|short|stopped growing|growth (?:plates|hormone)|manhood|pen(?:is|ile)|breasts?|bust|bed|bedroom|hard|male|size)\b/.test(text) && !/\b(?:surg\w+|implants?|cancer|screening|breastfe\w+|child(?:ren)?'s growth|desk|chair|lump|risk)\b/.test(text) && !/\bheight[ -]adjustable\b/.test(sentence),
  },
  {
    id: "hair-age",
    family: "body-change",
    severity: "medium",
    title: "Promises to undo ageing or hair loss",
    why: "A few approved treatments slow hair loss, and none reverse ageing. Fast or complete reversal is a false promise.",
    sourceIds: ["ftc-scams", "fda-tipoffs"],
    patterns: [
      rx(`\\b(?:regrows?|grow back|restores?)\\b${gap(25)}\\b(?:hair|hairline)\\b${gap(30)}\\b(?:days?|weeks?|overnight|guaranteed|permanently|naturally)\\b`),
      rx("\\b(?:regrows?|restores?|wakes? up) (?:lost |your |dead |all )*(?:hair|follicles|hairline)\\b|\\bfull head of hair in\\b|\\b(?:new|thick|fresh) hair (?:fills|grows|appears|sprouts)\\b"),
      rx("\\b(?:erases?|removes?|eliminates?) (?:all |your |deep )*wrinkles\\b"),
      rx("\\b(?:reverses?|stops?|turns? back) (?:the |your )?(?:signs of )?(?:biological )?(?:age?ing|clock|age)\\b|\\blook \\d+ years younger\\b"),
    ],
    accepts: ({ text }) => PRODUCT.test(text),
  },
  {
    id: "fake-science",
    family: "fake-science",
    severity: "medium",
    title: "Leans on scientific-sounding words",
    why: "The FTC warns about impressive terms and prizes used in place of evidence. These words do not describe any accepted treatment.",
    sourceIds: ["ftc-scams"],
    patterns: [
      rx("\\b(?:quantum|scalar|bio-?resonance|bio-?energy|bio-?frequency|bio-?magnetic|negative ions?|tesla|frequency|vibration(?:al)?|magnetic|ionic|structured|alkaline)\\b" + gap(25) + "\\b(?:heal(?:s|ing)?|cures?|medicine|therapy|bracelets?|pendants?|patch(?:es)?|wands?|energy|detox|water|device)\\b"),
      rx("\\bnobel[ -]prize\\b"),
    ],
    accepts: (context) => isAboutHealth(context.text) && !isCareProvider(context.text) && !/\b(?:transcranial|resonance imaging|mri|iontophoresis|battery|batteries)\b/.test(context.text),
  },
  {
    id: "stem-cells-serious",
    family: "stem-cells",
    severity: "strong",
    title: "Sells stem cells for a serious condition",
    why: "No stem cell product is proven for this. Clinics selling it have left patients with infections, tumours and blindness.",
    sourceIds: ["fda-fraud"],
    patterns: [rx("\\b(?:stem[ -]cells?|exosomes?)\\b")],
    accepts: ({ text }) =>
      (HAS_SERIOUS.test(text) || /\b(?:paralys\w+|new organs?|organ tissue|failing (?:heart|kidneys?|lungs?))\b/.test(text)) && !REGULATED_STEM_CELLS.test(text),
  },
  {
    id: "stem-cells",
    family: "stem-cells",
    severity: "medium",
    title: "Sells stem cell or similar treatment for a condition",
    why: "Outside a few blood disorders and registered trials, stem cell treatments sold to the public are unproven.",
    sourceIds: ["fda-fraud"],
    patterns: [rx("\\b(?:stem[ -]cells?|exosomes?)\\b" + gap(60) + "\\b(?:treats?|heals?|cures?|repairs?|regenerat\\w+|restores?|revers\\w+|for (?:autism|arthritis|knees?|back pain|dementia|parkinson'?s|copd|paralysis|ms|joint))\\b")],
    accepts: ({ text }) => !REGULATED_STEM_CELLS.test(text),
  },
]);
