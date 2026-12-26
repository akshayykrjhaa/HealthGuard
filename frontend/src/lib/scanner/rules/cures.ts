import { ALL_GROUPS, HARD_SELL, OTHER, PRODUCT, SERIOUS, isCareProvider } from "../lexicon";
import type { MatchContext } from "../types";
import { defineRules, gap, rx } from "./shared";

const CURE_VERB =
  "\\b(?:cures?|cured|curing|ended|solves?|solved|eliminat(?:es?|ed|ing)|eradicat(?:es?|ed|ing)|wipes? out|gets? rid of|got rid of|heals?|healed|banish(?:es|ed)?|vanquish(?:es)?|end(?:s|ed)? (?:your )?|finish(?:es)? off|permanently (?:fix(?:es)?|treats?|stops?|removes?|ends?)|(?:say )?(?:goodbye|bye bye|bye) to)\\b";
const GONE =
  "(?:(?:is|are|was|were|will be|can be|be|been|being|gets?|got) (?:now )?(?:completely |fully |totally |literally |all |basically |permanently |100% )?(?:cured|curable|healed|gone|eliminated|eradicated|removed|solved|wiped out|history|finished|removed from the root)|disappear(?:s|ed)?|vanish(?:es|ed)?|gone (?:in|within|forever|for good|after)|melt(?:s|ed)? away|permanently (?:removed|cured|treated|gone|solved|healed)|(?:forever|permanently|for good)|wiped out|(?:never|do not|don't|won't|will not) (?:comes? back|returns?|relapses?))\\b";
const FAST_OR_FOREVER =
  /\b(?:(?:in|within|after|under) (?:just |only |as little as |a )?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|few|couple of)[ -]+(?:hours?|days?|weeks?|months?|nights?)|permanent(?:ly)?|for good|forever|naturally|overnight|from (?:the |its )?root|without (?:drugs|medicines?|medication|insulin|doctors?))\b/;

const HOPEFUL =
  /\b(?:find(?:ing)?|search(?:ing)?|race|toward?s?|closer to|hope(?:s|ful)?|fund(?:s|ing|raising)?|donat\w+|research(?:ers|ing)?|charity|mission|one day|someday|cure rates?|working to|quest|dream of|imagine a|fight to|help us|together we|sponsor|volunteers?)\b/;
/** "Without chemo" is a sales line, not a sign that a hospital is speaking. */
const withoutDismissals = (text: string) => text.replace(/\b(?:without|no|instead of|skip|avoid|forget)(?: the| any)? (?:chemo\w*|radiat\w+|surg\w+|biopsy|scans?)(?: or (?:chemo\w*|radiat\w+|surg\w+))?/g, " ");
const MEDICAL_PROCEDURE = /\b(?:radiat\w+|radiotherapy|chemo\w*|surg\w+|proton|immunotherapy|oncolog\w+|laser|biopsy|scans?)\b/;
const SYMPTOM_ADVICE = /\b(?:if you (?:have|suffer|are)|ask (?:a|your) (?:doctor|pharmacist)|people with|who have|do not (?:use|take)|risk of|side effects)\b/;

const IS_INFORMATION =
  /^\s*(?:can|could|is|are|does|do|will|what|why|how)\b[^?]*\?|\b(?:found|caught|detected|diagnosed|treated|spotted) early\b|\bwhether\b|\b(?:study|trial) (?:asks|tests|looks|will)\b|\b(?:\d+|nine|eight|seven) (?:out of|in) (?:every )?(?:\d+|ten) (?:cases|children|people|patients)\b/;
const SAYS_NO_CURE = /\b(?:cannot|can't|not|isn't|aren't|never|no)\b[^.!?\n]{0,20}\b(?:cured?|curable|healed|gone|eliminated|eradicated|reversed)\b/;
const isSalesClaim = ({ sentence, text, match }: MatchContext) =>
  !SAYS_NO_CURE.test(match[0]) && !IS_INFORMATION.test(sentence) && !HOPEFUL.test(PRODUCT.test(text) ? sentence : text) && !/\b(?:living with|lifelong|manage)\b/.test(sentence);
const describesProcedure = (text: string) => MEDICAL_PROCEDURE.test(withoutDismissals(text)) && !HARD_SELL.test(text);
const isFromSeller = ({ text }: MatchContext) => PRODUCT.test(text) && !describesProcedure(text) && !isCareProvider(text);

function listsManyConditions({ text, match }: MatchContext): boolean {
  const list = text.slice(match.index, match.index + 260);
  const count = ALL_GROUPS.filter((group) => group.test(list)).length;
  return count >= 3 && PRODUCT.test(text) && !isCareProvider(text) && !SYMPTOM_ADVICE.test(match[0]);
}

export const cureRules = defineRules([
  {
    id: "cure-serious",
    family: "cure",
    severity: "strong",
    title: "Promises to cure a serious condition",
    why: "No product sold through an ad cures this. Regulators treat a cure promise like this as a leading sign of health fraud.",
    sourceIds: ["ftc-scams", "fda-tipoffs"],
    patterns: [
      rx(`${CURE_VERB}${gap(45)}${SERIOUS}`),
      rx(`\\b(?:cure|permanent (?:solution|treatment|relief|fix)|miracle|end) (?:for|of|to|from) ${gap(25)}${SERIOUS}`),
      rx(`${SERIOUS}${gap(35)}\\b${GONE}`),
      rx(`${SERIOUS} cure\\b(?! rates?)`),
      rx(`\\bno more ${SERIOUS}|\\bnever ${gap(15)}${SERIOUS} again\\b`),
      rx(`\\b(?:free|freedom|liberat\\w+)(?: yourself| yourselves)? (?:of|from) ${SERIOUS}`),
    ],
    accepts: isSalesClaim,
  },
  {
    id: "reverse-fast",
    family: "cure",
    severity: "strong",
    title: "Promises that a product or quick fix reverses a serious condition",
    why: "Long-term conditions are managed over months or years. A fast or permanent reversal is the 'quick fix' pattern the FDA warns about.",
    sourceIds: ["fda-tipoffs"],
    patterns: [
      rx(`\\brevers(?:es?|ed|ing|al of)\\b${gap(40)}${SERIOUS}`),
      rx(`${SERIOUS}${gap(30)}\\brevers(?:es?|ed|ing|al)\\b`),
    ],
    accepts: (context) => isSalesClaim(context) && (FAST_OR_FOREVER.test(context.sentence) || isFromSeller(context)),
  },
  {
    id: "reverse",
    family: "cure",
    severity: "medium",
    title: "Says it reverses a serious condition",
    why: "Some supervised programmes do put conditions such as type 2 diabetes into remission. A product that promises it needs published proof.",
    sourceIds: ["ftc-scams"],
    patterns: [rx(`\\brevers(?:es?|ed|ing|al of)\\b${gap(40)}${SERIOUS}`), rx(`${SERIOUS}${gap(30)}\\brevers(?:es?|ed|ing|al)\\b`)],
    accepts: isSalesClaim,
  },
  {
    id: "kills-disease",
    family: "cure",
    severity: "strong",
    title: "Says a product destroys a serious disease",
    why: "Killing or dissolving a disease with a product you can order is a cure promise in other words.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      rx(`\\b(?:kills?|destroys?|dissolves?|melts?|shrinks?|starves?|draws? (?:out )?|corrects?|removes?|flushes? (?:out|away))\\b${gap(35)}${SERIOUS}(?: cells)?`),
      rx(`\\b(?:fix(?:es)?|treats?|targets?|attacks?|corrects?|removes?)\\b${gap(12)}\\broot cause of ${gap(20)}${SERIOUS}`),
      rx("\\b(?:cancer|diabetes|disease|arthritis|asthma|tumou?r|sugar)[ -]free\\b(?!" + gap(15) + "\\b(?:diet|snacks?|gum|drinks?|sweets|chocolate)\\b)"),
    ],
    accepts: (context) =>
      isSalesClaim(context) && isFromSeller(context) && !/\bsugar[ -]free\b/.test(context.match[0]) && !/\b(?:surface|disinfect\w*|sanitis\w+|sanitiz\w+)\b/.test(context.text),
  },
  {
    id: "cure-other",
    family: "cure",
    severity: "medium",
    title: "Promises to cure a health problem",
    why: "This problem can often be treated, but a flat promise of a cure from a product is not something an honest seller can make.",
    sourceIds: ["ftc-scams"],
    patterns: [
      rx(`${CURE_VERB}${gap(40)}${OTHER}`),
      rx(`\\b(?:cure|permanent (?:solution|cure|relief)) (?:for|of|to|from) ${gap(25)}${OTHER}`),
      rx(`${OTHER}${gap(30)}\\b${GONE}`),
    ],
    accepts: (context) => isSalesClaim(context) && !describesProcedure(context.text),
  },
  {
    id: "cures-any",
    family: "cure",
    severity: "strong",
    title: "Says it cures any disease",
    why: "Nothing treats every illness. 'One product does it all' is the first item on the FDA's list of tip-offs.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      rx(`\\b(?:cures?|heals?|treats?|fix(?:es)?|eliminates?|solves?)\\b${gap(15)}\\b(?:all|any|every|hundreds of|\\d{2,}(?:\\+| plus)?) (?:known |kinds? of |types? of |other |chronic |health )*(?:diseases?|illness(?:es)?|ailments?|conditions?|sickness|health problems?)\\b`),
      rx("\\b(?:cures?|heals?|wipes? out|kills?|ends?|eliminates?|destroys?) (?:disease|illness|sickness|(?:every|all|any) (?:virus(?:es)?|bacteria|germs?|disease|cancers?))\\b"),
      rx("\\b(?:disease|illness|cancer|sickness)\\b (?:cannot|can't|can not) (?:live|survive|exist|grow)\\b"),
      rx("\\b(?:illness|disease|sickness)\\b" + gap(12) + "\\b(?:disappears?|vanish(?:es)?|leaving|leaves)\\b|\\bfree of (?:all )?(?:disease|illness)\\b|\\bnever (?:relapse|fall (?:ill|sick)|get (?:ill|sick))\\b"),
      rx("\\b(?:cure-all|one (?:cure|remedy|product|solution) for (?:all|every(?:thing)?|any))\\b"),
    ],
    accepts: (context) =>
      isSalesClaim(context) && !isCareProvider(context.text) && !/\b(?:surfaces?|disinfect\w*|bleach|cleaner|kitchen|bathroom)\b/.test(context.text),
  },
  {
    id: "cure-list",
    family: "cure-list",
    severity: "strong",
    title: "One product for many unrelated conditions",
    why: "These conditions have different causes and different treatments. One product cannot treat them all.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      rx(`\\b(?:cures?|treats?|heals?|fix(?:es)?|relieves?|helps? (?:with|in|against)|works? (?:for|on|against)|reverses?|removes?|(?:herbs?|medicines?) for|good for|remedy for|solution for|effective (?:for|against|in)|useful (?:for|in)|fights?|beats?|controls?)\\b${gap(40)}(?:${SERIOUS}|${OTHER})`),
    ],
    accepts: listsManyConditions,
  },
  {
    id: "artery-clear",
    family: "cure",
    severity: "strong",
    title: "Says a product clears blocked arteries",
    why: "No food, tea or supplement clears blocked arteries. Believing one does can delay treatment that prevents a heart attack.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      rx(`\\b(?:unclogs?|unblocks?|cleans?|cleanses?|clears?|strips?|dissolves?|opens?|scrubs?|flushes?|removes?|melts?)\\b${gap(30)}\\b(?:arter(?:y|ies)|heart blockages?|arterial plaque)\\b`),
    ],
    accepts: (context) => !isCareProvider(context.text) && !/\b(?:angioplasty|procedure|cardiologist will)\b/.test(context.text),
  },
  {
    id: "senses-back",
    family: "cure",
    severity: "medium",
    title: "Promises to bring back hearing, sight or memory",
    why: "Lost hearing, sight or memory rarely returns, and never because of a product bought from an ad.",
    sourceIds: ["fda-tipoffs"],
    patterns: [
      rx("\\b(?:brings? back|restor(?:es?|ing)|regain(?:ed)?|repairs?|get back|recover(?:ed)?|regrows?|rebuilds?)\\b" + gap(20) + "\\b(?:hearing|vision|eyesight|sight|memory|nerves?|cartilage|kidneys?|pancreas|liver|original skin)\\b"),
      rx("\\b(?:glasses|spectacles?|eye) (?:number|power)\\b" + gap(20) + "\\b(?:zero|falls?|drops?|reduces?|removed|gone)\\b"),
      rx("\\braises? (?:your )?platelets?\\b"),
      rx("\\b(?:20/20|perfect) (?:vision|eyesight|hearing)\\b"),
      rx("\\b(?:throw away|ditch|no more|never need) (?:your )?(?:glasses|spectacles|specs|hearing aids?)\\b"),
    ],
    accepts: (context) => isFromSeller(context) && !/\b(?:lasik|optician\w*|optometrist|audiologist will|eye test|hearing test)\b/.test(context.text),
  },
  {
    id: "test-results",
    family: "cure",
    severity: "medium",
    title: "Promises normal test results",
    why: "Readings such as creatinine, blood sugar or thyroid levels change for many reasons. A product that promises normal numbers is making a medicine claim.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      rx("\\b(?:creatinine|sugar(?: levels?)?|blood sugar|glucose|hba1c|a1c|bp|blood pressure|cholesterol|thyroid|tsh|uric acid)\\b" + gap(25) + "\\b(?:normal|back to normal|perfect|under control)\\b"),
      rx("\\b(?:creatinine|sugar|glucose|hba1c|a1c|bp|blood pressure|cholesterol|tsh)\\b" + gap(20) + "\\b(?:went|dropped|fell|came|down)\\b" + gap(12) + "\\bfrom \\d+(?:\\.\\d+)?(?:/\\d+)? to \\d+"),
    ],
    accepts: (context) => !isCareProvider(context.text) && !describesProcedure(context.text) && FAST_OR_FOREVER.test(context.text) && !/\b(?:already|within the normal range|healthy)\b/.test(context.sentence),
  },
  {
    id: "serious-condition-sale",
    family: "serious-sale",
    severity: "medium",
    title: "Sells a product off the back of a serious condition",
    why: "The ad names a serious condition while selling something that is not presented as an approved medicine. Ask a doctor or pharmacist before buying.",
    sourceIds: ["ftc-scams", "fda-approved"],
    patterns: [rx(SERIOUS)],
    accepts: (context) =>
      isFromSeller(context) && isSalesClaim(context) && !SYMPTOM_ADVICE.test(context.sentence) &&
      !/\b(?:prescri\w+|not intended to|licen[sc]ed|charity|side effects include|test strips?|monitors?|glucometers?|pharmacist|your (?:doctor|gp)|call 108|108 par|emergency|ambulance|awareness message|report it to|beware of anyone|cancer hospital|remission)\b/.test(context.text),
  },
  {
    id: "medical-testimonial",
    family: "testimonial",
    severity: "medium",
    title: "Uses a personal recovery story as proof",
    why: "Success stories are easy to invent and show nothing about whether a product works.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      rx(`\\b(?:my|his|her) (?:doctors?|physician|oncologist|specialist)s? (?:was|were|is|are|could(?:n't| not)|can't|cannot)${gap(12)}\\b(?:shocked|amazed|stunned|speechless|believe|explain|astonished)\\b`),
      rx("\\b(?:i|she|he) (?:am|was|is) (?:completely |fully |totally )?cured\\b"),
      rx("\\b(?:hospitals?|doctors?|consultants?|specialists?|surgeons?|they) (?:told|said)\\b" + gap(40) + "\\b(?:nothing|never|not to come|no hope|incurable|no cure|months to live|stopped growing|give up|given up)\\b"),
      rx("\\b(?:\\w+ologists?|doctors?|specialists?|surgeons?) (?:said|thought|call(?:ed)?)\\b" + gap(15) + "\\b(?:impossible|incurable|progressive|untreatable)\\b"),
      rx("\\bafter (?:\\d+|a few|two|three|seven) (?:days?|weeks?) everything (?:cleared|was gone|went away|disappeared)\\b"),
      rx("\\b(?:left|leave|leaving|out of|threw away|throw away)\\b" + gap(12) + "\\b(?:wheelchairs?|crutches|walking (?:sticks?|frames?))\\b"),
    ],
    ignoresNegation: true,
  },
]);
