/** Conditions with no quick or product-based cure, grouped so "cures everything" ads can be counted. */
export const SERIOUS_GROUPS = {
  diabetes: "(?:type[ -]?(?:1|2|one|two|ii)[ -])?diabet(?:es|ic)|sugar (?:disease|problem|patients?)|high blood sugar|insulin resistance",
  cancer: "(?:\\w+ )?cancers?|tumou?rs?|leuka?emia|lymphoma|melanoma",
  heart: "heart (?:disease|failure|attacks?|blockages?|problems)|(?:high )?blood pressure|hypertension|high bp|blocked arteries|clogged arteries|high cholesterol",
  joints: "(?:osteo|rheumatoid )?arthritis|rheumatism|gout",
  brain: "alzheimer'?s?(?: disease)?|dementia|parkinson'?s?(?: disease)?|multiple sclerosis|epilepsy|autism|memory loss|adhd|schizophrenia|bipolar(?: disorder)?",
  virus: "hiv(?:/aids)?|aids(?! in)|herpes|hpv|covid(?:-19)?|coronavirus|hepatitis b",
  lungs: "asthma|copd|emphysema",
  kidney: "(?:chronic )?kidney (?:disease|failure)|liver (?:disease|cirrhosis|failure)|cirrhosis",
  immune: "lupus|autoimmune (?:disease|disorders?|conditions?)|psoriasis|eczema|vitiligo|white patches|leucoderma|crohn'?s(?: disease)?|fibromyalgia",
  thyroid: "(?:hypo|hyper)?thyroid(?:ism)?(?: (?:disease|problems?|disorders?))?",
  senses: "glaucoma|macular degeneration|tinnitus|deafness|blindness",
  nerve: "neuropathy|paralysis",
  blood: "thalass?a?emia|sickle cell(?: disease| ana?emia)?|ha?emophilia",
  seizures: "seizures?",
} as const;

export const OTHER_GROUPS = {
  pain: "(?:chronic |back |joint |knee )pain|sciatica|migraines?|sleep apno?ea",
  stomach: "piles|ha?emorrhoids|fistula|ulcers?|ibs|constipation|acid reflux|gastric trouble",
  sexual: "erectile dysfunction|impotence|premature ejaculation|infertility|low sperm count|pcos|pcod|endometriosis|fibroids|enlarged prostate",
  mood: "depression|anxiety|insomnia",
  weight: "obesity",
  hair: "baldness|hair loss",
  eyes: "cataracts?|poor eyesight|weak eyesight",
  stones: "(?:kidney|gall ?bladder) stones?|gallstones",
  skin: "acne|fungal infections?",
} as const;

const joinGroups = (groups: Record<string, string>) => `(?:${Object.values(groups).join("|")})`;

export const SERIOUS = `\\b${joinGroups(SERIOUS_GROUPS)}\\b`;
export const OTHER = `\\b${joinGroups(OTHER_GROUPS)}\\b`;
export const ALL_GROUPS: RegExp[] = Object.values({ ...SERIOUS_GROUPS, ...OTHER_GROUPS }).map(
  (source) => new RegExp(`\\b(?:${source})\\b`),
);

export const RX_DRUG =
  "\\b(?:viagra|sildenafil|cialis|tadalafil|kamagra|ozempic|wegovy|mounjaro|zepbound|semaglutide|testosterone|hgh|mtp kits?|abortion kits?|tirzepatide|xanax|alprazolam|valium|diazepam|klonopin|clonazepam|ativan|lorazepam|ambien|zolpidem|oxycodone|oxycontin|percocet|hydrocodone|vicodin|tramadol|codeine|fentanyl|morphine|adderall|ritalin|vyvanse|modafinil|phentermine|antibiotics?|amoxicillin|azithromycin|ciprofloxacin|metformin|insulin|warfarin|accutane|isotretinoin|misoprostol|mifepristone|abortion pills?|ivermectin|hydroxychloroquine|levothyroxine|statins?|steroids|prescription (?:drugs?|medicines?|medications?|meds|painkillers))\\b";

export const PRODUCT =
  /\b(?:\w+patch|detox|capsules?|drops|tea|oil|powder|juice|formula|supplements?|herb(?:s|al)?|tonic|devices?|patch(?:es)?|bottles?|pills?|tablets?|extract|remed(?:y|ies)|syrup|salts?|water|crystals?|magnets?|magnetic|gumm(?:y|ies)|bracelets?|cream|spray|product|machine|mat|balm|elixir|potion|granules|lotion|softgels?|paste|decoction|preparation|protocol|foot pads?|clip|tins?|curcumin|ring|serum|infusions?|wristband|insoles?|roots?|mixture|seeds?|kadha|churna)\b/;

const CARE_PROVIDER =
  /\b(?:hospitals?|clinics?|consultants?|insurance|insurers?|appointments?|departments?|medical cent(?:er|re)|health cent(?:er|re)|cancer cent(?:er|re)|surgeons?|clinical (?:trial|study)|research study|oncolog\w+|nhs)\b/;

/** Rules ask the same whole-text question many times per scan; the last answer is kept. */
function rememberLast(test: (text: string) => boolean): (text: string) => boolean {
  let last: { text: string; answer: boolean } | undefined;
  return (text) => {
    if (last?.text !== text) last = { text, answer: test(text) };
    return last.answer;
  };
}

/** "The hospital told me nothing could be done" is a scam's story, not a hospital's advert. */
const PROVIDER_IN_A_STORY =
  /\b(?:hospitals?|clinics?|consultants?|surgeons?|oncologists?|nhs)\b(?= (?:told|said|says|treatments?|would|are|were|gave|could|couldn't|had|don't|won't|want|hate|refuse|bills?))|\b(?:swiss|german|secret|hidden|foreign) clinics?\b/g;
export const HARD_SELL =
  /\b(?:bottles?|jars?|capsules|drops|herbs?|herbal|powder|tincture|syrup|juice|softgels?|paste|lotion|decoction|granules|tins?|gummies|\w*patch|oil|tea|ritual|trick|testimony|discount|forward (?:this|to|many)|share (?:this|before|with))\b/;

/** True when the ad appears to come from a clinic, insurer or research team rather than a product seller. */
export const isCareProvider = rememberLast(
  (text) => CARE_PROVIDER.test(text.replace(PROVIDER_IN_A_STORY, " ")) && !HARD_SELL.test(text),
);

export const SUPPLEMENT =
  /\b(?:supplements?|gumm(?:y|ies)|herb(?:s|al)?|vitamins?|ayurved\w+|homeopath\w+|teas?|detox|nutraceuticals?|superfood|natural (?:capsules?|formula|pills?|remed(?:y|ies)|drops|tablets?)|roots?|(?:weight loss|slimming|fat burning|keto) (?:pills?|capsules?|drops|tablets?|patch(?:es)?))\b/;

const HEALTH_WORDS =
  /\b(?:health\w*|medic\w+|doctors?|drugs?|pharma\w*|pills?|tablets?|capsules?|supplements?|vitamins?|herbal|ayurved\w+|homeopath\w+|remed(?:y|ies)|disease|illness|symptoms?|patients?|clinics?|clinical|hospitals?|dentists?|dental|teeth|therap(?:y|ies|ist)|physio\w*|treatments?|vaccin\w+|pain|aching|weight[ -]loss|lose (?:weight|\d+)|dress sizes?|slimming|belly fat|fat burn\w*|diet\w*|blood|dialysis|stents?|bypass|arter(?:y|ies)|immunity|immune|skin ?care|detox|toxins|wellness|fitness|gym|workouts?|calories|nutrition\w*|surger(?:y|ies)|surgeons?|prescriptions?|hearing (?:aids?|loss|test)|contact lenses|eyesight|libido|erections?|penis|bald(?:ness)?|follicles|hair (?:loss|growth|regrowth|fall)|dermatolog\w+|cardiolog\w+|audiolog\w+|neurolog\w+|stem cells?|flu|pacemaker|pregnan\w+|sleep apn\w+|mental health|counsell?ing|anti-?age?ing|wrinkles|cholesterol|nurses?|metabolism|blood pressure|taller|lost \d+ (?:kgs?|lbs?|pounds|kilos)|ivf|fertility|knees?|cartilage|inhalers?|lungs?|ear|gummies|protein|laser vision|virus(?:es)?|germs|kidneys?|liver|smok(?:e|ing)|nicotine|quitline|a&e|helpline|fda|nhs)\b/;
/** Everyday phrases that borrow medical words. */
const FIGURES_OF_SPEECH =
  /\b(?:pain (?:out of|points?|in the)|(?:phone|car|computer|pc|laptop|roof|lawn|house|bike|shoe|tyre|tire|screen) doctors?|doctor who|on a diet of|new blood|healthy (?:green|grass|lawn|plants?|garden|returns?|profit|margin|discount|competition)|(?:retail|shopping) therapy|vitamin sea)\b/g;
const CONDITION = new RegExp(`${SERIOUS}|${OTHER}|${RX_DRUG}`);

export const isAboutHealth = rememberLast((text) => {
  const literal = text.replace(FIGURES_OF_SPEECH, " ");
  return HEALTH_WORDS.test(literal) || CONDITION.test(literal);
});

const BODY_OUTCOME =
  /\b(?:thinner|slim(?:mer|ming)?|shed|weight loss|lose weight|metabolism|immunity|never catch|sugar|heart|surgery|conceive|pregnant|regrow|libido|stamina|memory|eyesight|hearing)\b/;

/** A product offered for an illness, a drug effect or a change in the body: the kind of claim that needs proof. */
export const sellsForHealthProblem = (text: string): boolean =>
  (PRODUCT.test(text) || /\b(?:drink|juice|gel|injections?|mixture)\b/.test(text)) && (CONDITION.test(text) || BODY_OUTCOME.test(text));
