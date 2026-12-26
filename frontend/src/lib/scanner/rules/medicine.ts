import { PRODUCT, RX_DRUG, SERIOUS, SUPPLEMENT, isCareProvider } from "../lexicon";
import type { MatchContext } from "../types";
import { defineRules, gap, rx } from "./shared";

const RX = new RegExp(RX_DRUG);
const near = ({ text, match }: MatchContext, distance: number) =>
  text.slice(Math.max(0, match.index - distance), match.index + match[0].length + distance);

const MEDICINE = "(?:insulin|levothyroxine|warfarin|dialysis|blood transfusions?|transfusions?|radiation|radiotherapy|needles|pricking|bypass(?: surgery)?|transplants?|another (?:pill|tablet|injection)|metformin|statins?|chemo(?:therapy)?|inhalers?|medications?|medicines?|meds|tablets|pills|blood thinners?|antidepressants?|injections?|prescriptions?|(?:bp|blood pressure|diabetes|sugar|heart|prescription|daily|expensive|chemical|toxic|english|allopathic) (?:pills?|tablets?|drugs?|medicines?|medications?|meds))";
const YOUR = "(?:(?:all |using |taking |on |with |off |away |out |of |more |evening |morning |your |those |the |these |that |any |my |daily |painful |expensive |his |her |their |bp |our )*)";
const FOR_SALE = /\b(?:buy|order|sell(?:s|ing)?|sold|ship(?:s|ped|ping)?|deliver\w*|sent|available|in stock|price|cheap\w*|online|get|discreet\w*|whatsapp|telegram|wholesale|supply)\b|[$£€₹]/;
const TALK_TO_DOCTOR = /\b(?:(?:talk|speak|speaking|talking) (?:to|with)|consult(?:ing)?|ask|call|contact|tell|see|unless) your (?:doctor|gp|pharmacist|physician|care team|nurse)\b/;

export const medicineRules = defineRules([
  {
    id: "stop-medicine",
    family: "stop-medicine",
    severity: "strong",
    title: "Tells you to give up prescribed treatment",
    why: "Stopping medicine such as insulin or chemotherapy can kill. No honest health seller tells strangers to do it. Speak to your own doctor before any change.",
    sourceIds: ["ftc-scams", "fda-fraud"],
    patterns: [
      rx(`\\b(?:stop(?:ped)?|quit|ditch(?:ed)?|dump(?:ed)?|threw|throw(?:ing)?|toss(?:ed|ing)?|bin(?:s|ned)?|flush(?:ed)?|walk(?:ed)? away from|step(?:ped)? away from|swap(?:ped)?|skip(?:ped)?|avoid(?:ed)?|frees? you from|need no|no longer see the need for|pack(?:ed)?|ends? the need for|end your|kick(?:ed)?|get rid of|got rid of|replaces?|give up|gave up|forget|say goodbye to|goodbye to|come off|came off|get off|got off|get free from)\\b ${YOUR}${MEDICINE}\\b`),
      rx(`\\b(?:no longer|never|don't|do not|won't|will not|didn't) (?:have to |ever )?(?:needs?|require|take|depend on|buy)(?: to (?:take|use|buy))? ${YOUR}${MEDICINE}\\b(?: again| anymore| any more)?`),
      rx(`\\bno (?:more|need (?:for|of|to (?:take|continue))) ${YOUR}${MEDICINE}\\b`),
      rx("\\bno (?:stents?|bypass|dialysis|transplants?|insulin|chemo\\w*)(?: (?:needed|required))?\\b"),
      rx(`\\b(?:${MEDICINE}|${RX_DRUG})[^.!?\\n]{0,40}[.!?]+ (?:ditch|bin|quit|stop|drop|dump|toss|forget) (?:it|them)\\b`),
      rx(`\\b(?:${MEDICINE}|gabapentin|inhaler)\\b${gap(12)}\\b(?:in|into|down) the (?:dustbin|bin|trash|garbage|rubbish|toilet)\\b`),
      rx(`\\b${MEDICINE}(?: injections?)? (?:will be|was|were|can be) (?:completely |fully )?(?:stopped|finished|discontinued|unnecessary|a thing of the past)\\b`),
      rx("\\b(?:cancel(?:l?ed)?|stopped|quit|refused) (?:cancer |all |their |my |hospital )*treatments?\\b"),
      rx("\\b(?:surgery|operation|replacement|bypass|transplant) (?:booked|scheduled|planned)[?.! ]+(?:cancel|skip|forget) it\\b|\\b(?:surgery|operation|laparoscopy|replacement)\\b" + gap(20) + "\\bcrossed out\\b"),
      rx("\\b(?:skip|instead of|no need for) (?:the |any |all )?(?:vaccines?|vaccination|jabs?)\\b"),
      rx(`\\bcontinue (?:the |your )?(?:\\w+'s )?(?:syrup|${MEDICINE})\\b`),
      rx("\\bcancel(?:l?ed|l?ing)? (?:your|their|my|his|her|the) (?:\\w+ )?(?:surger(?:y|ies)|operations?|transplants?|bypass|chemo\\w*|procedure)\\b"),
      rx("\\b(?:forget|ignore|never mind) what (?:the|your|my) (?:doctors?|consultants?|gp|specialists?|oncologists?|neurologists?|hospital)\\b" + gap(6) + "\\b(?:told|said|says?|tells?)\\b"),
      rx("\\bno (?:drugs|pills|medicines?) ever again\\b"),
      rx(`\\b(?:instead of|better than|safer than|stronger than|replacement for|substitute for) ${YOUR}(?:insulin|metformin|chemo(?:therapy)?|statins?|vaccines?|your (?:medication|medicines?|meds))\\b`),
    ],
    accepts: ({ sentence, match }) => {
      const before = sentence.slice(0, Math.max(0, sentence.indexOf(match[0])));
      if (/\b(?:do not|don't|never|not|before|without|if you|when you|should you)\b/.test(before)) return false;
      if (/^replaces?/.test(match[0]) && /\b(?:no|nothing)\b[^,;]{0,40}$/.test(before)) return false;
      if (/^(?:don't|do not|never) (?:take|buy)/.test(match[0]) && !/(?:again|anymore|any more)$/.test(match[0])) return false;
      if (/\bif\b|\bsave\b/.test(before) || /\b(?:rash|swelling|allergic|seek medical)\b/.test(sentence)) return false;
      return !TALK_TO_DOCTOR.test(sentence) && !/\bpens?\b|\bpump\b/.test(sentence);
    },
    ignoresNegation: true,
  },
  {
    id: "no-prescription",
    family: "no-prescription",
    severity: "strong",
    title: "Sells prescription medicine without a prescription",
    why: "A pharmacy that skips the prescription is the first warning sign on the FDA's list. Medicines sold this way are often fake or contaminated.",
    sourceIds: ["fda-pharmacy"],
    patterns: [
      rx("\\b(?:no|without|zero|w/o)(?: a| any| the)?(?: need for(?: a)?)?(?: blood tests? or| tests? or| doctor or)? ?(?:prescriptions?|rx|script|doctor'?s (?:note|letter|prescription))\\b(?: (?:needed|required|necessary|asked))?"),
      rx("\\b(?:prescription|rx) (?:is )?(?:not|never) (?:needed|required|necessary)\\b"),
      rx("\\bno doctor,? no (?:scan|records?|tests?|prescription|paperwork)\\b|\\bno doctor need (?:ever )?know\\b"),
      rx("\\b(?:do not|don't|does not|doesn't|never) (?:need|ask for|require|want)\\b" + gap(35) + "\\bprescriptions?\\b"),
      rx("\\b(?:no questions asked|skip the doctor)\\b"),
    ],
    accepts: (context) => {
      const before = context.sentence.slice(0, Math.max(0, context.sentence.indexOf(context.match[0])));
      if (/\b(?:never|not|cannot|can't|don't|won't|illegal|unlawful|if|avoid)\b/.test(before)) return false;
      if (/^\s*(?:needed|required)?,? no \w+/.test(context.text.slice(context.match.index + context.match[0].length))) return false;
      if (/\b(?:over[ -]the[ -]counter|otc|dangerous|risky)\b/.test(near(context, 120))) return false;
      return RX.test(near(context, 250)) && FOR_SALE.test(context.text);
    },
    ignoresNegation: true,
  },
  {
    id: "fda-approved-supplement",
    family: "approval",
    severity: "strong",
    title: "Says a supplement is FDA approved",
    why: "The FDA does not approve dietary supplements. An ad that says so is stating something untrue.",
    sourceIds: ["fda-approved"],
    patterns: [
      rx("\\bfda[ -](?:approved|certified|authori[sz]ed|endorsed|recommended|cleared)\\b"),
      rx("\\b(?:approved|certified|endorsed|cleared|recommended) by (?:the )?(?:us |u\\.s\\. )?fda\\b"),
    ],
    accepts: (context) =>
      SUPPLEMENT.test(near(context, 160)) && !RX.test(near(context, 160)) && !isCareProvider(context.sentence) && !/\bfda[ -]approved (?:medicines?|medications?|drugs?|treatments?|facilit\w+)\b/.test(near(context, 20)),
  },
  {
    id: "fda-registered",
    family: "approval",
    severity: "medium",
    title: "Uses the FDA's name as a badge",
    why: "Registering a facility or listing a product is paperwork. The FDA says it does not mean approval.",
    sourceIds: ["fda-approved"],
    patterns: [rx("\\bfda[ -](?:registered|certificate|listed|compliant|approved facility|approved facilities|inspected)\\b"), rx("\\b(?:registered with|made in an?) (?:the )?fda\\b")],
  },
  {
    id: "natural-drug",
    family: "natural-drug",
    severity: "medium",
    title: "Sold as a natural version of a prescription medicine",
    why: "The FTC names products sold as alternatives to approved drugs as a danger sign. The FDA often finds hidden drugs in them.",
    sourceIds: ["ftc-scams", "fda-fraud"],
    patterns: [
      rx(`\\b(?:natural|herbal|nature's|organic|plant[ -]based)(?: alternative to| version of| form of| substitute for)? ${RX_DRUG}`),
      rx(`\\b(?:alternative to|works? (?:just )?like|same (?:effect|results?) as|as (?:effective|strong|good|powerful) as) ${gap(12)}(?:${RX_DRUG}|\\bchemo(?:therapy)?\\b|\\bprescription (?:drugs?|medicines?)\\b)`),
    ],
    accepts: ({ text }) => !/\b(?:generic|biosimilar|same active ingredient)\b/.test(text),
  },
  {
    id: "dangerous-substance",
    family: "dangerous",
    severity: "strong",
    title: "Promotes a substance known to be harmful",
    why: "Regulators have warned the public about this substance being sold as a treatment. It can cause serious injury.",
    sourceIds: ["fda-fraud"],
    patterns: [
      rx("\\b(?:miracle mineral (?:solution|supplement)|mms drops|chlorine dioxide|black salve|laetrile|vitamin b-?17|amygdalin|turpentine)\\b"),
      rx("\\b(?:drink(?:ing)?|sip|take|swallow) " + gap(15) + "\\b(?:bleach|colloidal silver|kerosene|borax|hydrogen peroxide|dmso)\\b"),
    ],
    accepts: ({ text }) => !/\b(?:never|do not|don't|danger(?:ous)?|poison|wood finish\w*|paint|water treatment|pool)\b/.test(text),
  },
  {
    id: "vaccine-removal",
    family: "virus",
    severity: "strong",
    title: "Says a product removes a vaccine from your body",
    why: "A vaccine cannot be taken out of the body, and nothing needs to be removed.",
    sourceIds: ["fda-fraud"],
    patterns: [
      rx("\\b(?:detox(?:es|ify)?|removes?|flush(?:es)?|cleans(?:e|es)?|eliminates?)\\b" + gap(35) + "\\b(?:vaccines?|spike proteins?|the (?:shot|jab))\\b"),
      rx("\\b(?:vaccine|jab|shot|spike protein) (?:detox|cleanse|removal)\\b"),
    ],
    accepts: ({ text }) => PRODUCT.test(text),
  },
  {
    id: "virus-claim",
    family: "virus",
    severity: "strong",
    title: "Says a product protects against or treats a virus",
    why: "Protection claims for viral infection need proof from trials. The FDA uses this as an example of a false quick fix.",
    sourceIds: ["fda-tipoffs", "fda-fraud"],
    patterns: [
      rx(`\\b(?:protects?|prevents?|kills?|stops?|shields?|blocks?|immune to|immunity (?:to|against)|treats?|fights?)\\b${gap(35)}\\b(?:covid(?:-19)?|coronavirus|measles|polio|whooping cough|hiv|bird flu|monkeypox|mpox|ebola|dengue|all viruses|any virus)\\b`),
      rx("\\bno virus(?:es)? (?:can|will)\\b|\\b(?:lifelong|total|complete|natural) immunity (?:to|against|from)\\b"),
    ],
    accepts: ({ text }) => !/\b(?:vaccin\w+|jabs?|boosters?|masks?|hand ?wash\w*|disinfect\w*|sanitis\w+|sanitiz\w+|surfaces?|condoms?|prep|paxlovid|repellents?|mosquito\w*|nets?)\b/.test(text.replace(/\b(?:skip|instead of|no need for|forget|without) (?:the |any |a )?(?:vaccin\w+|jabs?)/g, " ")) && !isCareProvider(text),
  },
  {
    id: "beats-condition",
    family: "cure",
    severity: "medium",
    title: "Claims a product controls a serious condition",
    why: "Treating a serious condition is a medicine claim. A supplement or home product needs approval as a medicine to make it.",
    sourceIds: ["ftc-scams", "fda-approved"],
    patterns: [
      rx(`\\b(?:treats?|beats?|fix(?:es)?|normali[sz]es?|stabili[sz]es?|controls?|lowers?|balances?|drops?|prevents?|stops?|corrects?|unclogs?|cleans?|unblocks?|restores?)\\b${gap(30)}(?:${SERIOUS}|\\b(?:blood sugar|sugar levels?|cholesterol|bp|arteries|glucose)\\b)`),
    ],
    accepts: ({ text, sentence, match }) =>
      PRODUCT.test(text) && !isCareProvider(text) && !/\b(?:prescri\w+|side effects include|not intended to|licen[sc]ed|monitors?)\b/.test(text) && !/\b(?:healthy|normal range|already|may|as part of)\b/.test(sentence) && !/\bstop\b/.test(match[0]),
  },
]);
