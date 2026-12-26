import { isCareProviderInHindi, isWarningInHindi, readsAsResponsible } from "../../india/context";
import { near, oneOf, pattern, within, words } from "../../india/script";
import { DISEASE, ENDS_IT, IN_A_SHORT_TIME, LASTING_CURE, MINOR_COMPLAINT, NOT_NEEDED, OPERATION, REMEDY } from "../../india/words";
import { isCareProvider as isEnglishCareProvider } from "../../lexicon";
import { rememberLast } from "../../remember";
import { indianRule } from "./shared";

const WITHOUT = `(?:${words("bina", "बिना", "without", "no")} (?:kisi |किसी |any )?${OPERATION}|${OPERATION} ?(?:${NOT_NEEDED}|${words("bhool jao", "भूल जाएं", "se bache\\w*", "ke \\w+ lakh")}))`;
const ANY_DISEASE = words("har (?:tarah ki |prakar ki )?(?:bimari|rog)", "(?:sabhi|sab) (?:bimari\\w*|rog\\w*)", "(?:हर|सभी|सब) (?:तरह की |प्रकार की |प्रकार के )?(?:बीमारी|बीमारियों|बीमारियां|रोग|रोगों)", "bimari", "बीमारी");
/** Test results that ads boast about: "creatinine 9 se 1". */
const LAB_VALUE = words("creatinine", "hba1c", "platelets?", "sugar", "tsh", "b\\.?p\\.?", "cholesterol", "blockages?", "क्रिएटिनिन", "प्लेटलेट्स?", "शुगर", "बीपी", "ब्लॉकेज");
const RECOVERED = words(
  "normal", "naya jaisa", "bilkul saaf", "theek ho ga\\w+", "thik ho ga\\w+", "negative", "se (?:\\d[\\d.]*) (?:ho|aa) ga\\w+", "chalne lage\\w*", "tika hua",
  "सामान्य", "नॉर्मल", "ठीक हो गए?ी?", "नया जैसा", "नेगेटिव", "चलने लगे?", "सही आई",
);

const GUARANTEES_CURE = pattern(words("100% (?:guarant\\w*|gaurant\\w*|cure|success)", "guaranteed (?:cure|result|relief)", "never returns?", "permanent (?:cure|relief)", "money returned", "single dose", "one time treatment"), "u");
/** A clinic's name does not excuse a guaranteed cure. */
const isCareProvider = rememberLast((text) => !GUARANTEES_CURE.test(text) && (isEnglishCareProvider(text) || isCareProviderInHindi(text)));
const LISTED_DISEASE = words(
  "diabet\\w*", "sugar (?:ki|ke|level|patients?|wal\\w*|report|bimari)", "madhumeh", "cancer", "bp", "blood pressure", "heart", "kidney", "gurd[ae]", "creatinine", "dialysis", "dama", "asthma", "inhalers?", "thyroid", "tsh", "mirgi", "epilepsy", "fits", "lakwa", "paralysis", "autism", "adhd", "hiv", "tb", "hepatitis", "liver", "cataract", "motiyabind", "vitiligo", "safed daag", "ivf", "pathri", "gathiya", "cartilage", "knee replacement",
  "शुगर", "मधुमेह", "डायबिटीज", "कैंसर", "बीपी", "हार्ट", "किडनी", "गुर्द[ाे]", "क्रिएटिनिन", "डायलिसिस", "दमा", "अस्थमा", "इनहेलर", "थायराइड", "मिर्गी", "लकवा", "ऑटिज्म", "एचआईवी", "टीबी", "लिवर", "मोतियाबिंद", "सफेद दाग", "आईवीएफ", "पथरी", "गठिया", "घुटनों",
);
const SOLD_REMEDY = words(
  "capsules?", "churna?", "kadha", "kwath", "ark", "tel", "oil", "ras", "syrup", "powder", "drops?", "pudi[ay]a?", "patch(?:es)?", "kit", "sachets?", "avaleh", "ghee", "honey", "vati", "pendant", "programme", "\\w*amrit",
  "कैप्सूल", "चूर्ण", "काढ[ाे]", "क्वाथ", "अर्क", "तेल", "रस", "सिरप", "पाउडर", "बूंद\\S*", "पुडिया", "अवलेह", "घृत", "शहद", "वटी", "लोटा", "जल", "लेप", "शीशी", "बोतल",
);
const SOLD = pattern(SOLD_REMEDY, "u");
const HAS_PRICE = pattern("(?:rs\\.?|₹|inr) ?\\d|(?<![\\d,])\\d[\\d,]* ?(?:rupa?ye?|rupees|रुपये|रुपए|/-)|(?<!\\d)\\d+ (?:ki|ka|me|में|का|की)(?=[.।,]| *$)|(?:kit|patch|bottle|set|tel|shishi|डिब्बा|शीशी)[^.!?\\n।]{0,20}\\d{3}", "u");
const ON_OFFER = pattern(words("shipped", "courier", "link in bio", "next batch", "enrol\\w*", "dm (?:me|us|kar\\w*)", "cash on delivery", "cod", "order (?:now|today|kar\\w*)", "mangwa\\w*", "whatsapp", "मंगवा\\S*", "मंगा\\S*", "ऑर्डर", "व्हाट्सएप"), "u");

const NOT_A_SHOP = /insurance|policy|donat|trust|बीमा|दान|ट्रस्ट|संस्था/;
const sellsWithoutCare = rememberLast(
  (text) => SOLD.test(text) && (HAS_PRICE.test(text) || ON_OFFER.test(text)) && !readsAsResponsible(text) && !isCareProvider(text) && !NOT_A_SHOP.test(text) && !isWarningInHindi(text),
);
/** Opening hours, prices and check-up camps also put two numbers after the name of a disease. */
const NOT_A_RESULT = /subah|shaam|सुबह|शाम|camp|jaa?nch|जांच|shivir|शिविर|rupa|रुपये|₹/;

/** "Early piles often need no operation" is a doctor's sentence. */
const HEDGED = pattern(words("aksar", "kai baar", "har kisi", "zyadatar", "shuru+ati", "often", "many people", "may", "अक्सर", "कई बार", "हर किसी", "शुरुआती", "ज्यादातर मामलों"), "u");
const TEARS_OUT_THE_ROOT = words("jad+ se(?: hi)? (?:khat\\w+|mita\\w*|gayab|samapt)", "जड से(?: ही)? (?:खत्म|खतम|मिट\\S*|गायब|समाप्त)");
const NAMES_A_DISEASE = pattern(DISEASE, "u");

export const indianCureRules = [
  indianRule({
    id: "india-cure",
    family: "cure",
    severity: "strong",
    title: "Promises to end a disease for good",
    why: "Diabetes, asthma, cancer, piles and similar conditions need proper care, not an advertised cure. India's Drugs and Magic Remedies Act bans ads that offer a drug as a cure for the diseases on its list.",
    sourceIds: ["india-dmr", "india-ayush"],
    patterns: [pattern(near(DISEASE, ENDS_IT, 110)), pattern(near(ANY_DISEASE, ENDS_IT, 50)), pattern(TEARS_OUT_THE_ROOT)],
    accepts: ({ text, sentence }) => (NAMES_A_DISEASE.test(text) || pattern(ANY_DISEASE, "u").test(text)) && !(isCareProvider(text) && !/guarant|gaurant|गारंटी|shartiya|शर्तिया|100%/.test(sentence)),
  }),
  indianRule({
    id: "india-cure-minor",
    family: "cure",
    severity: "medium",
    title: "Promises a lasting cure for a common complaint",
    why: "Back pain, constipation, migraine and skin rashes can be eased, but they often come back. A promise to end them for good needs proof.",
    sourceIds: ["india-ayush", "ftc-scams"],
    patterns: [pattern(near(MINOR_COMPLAINT, LASTING_CURE, 80))],
  }),
  indianRule({
    id: "india-fast-result",
    family: "cure",
    severity: "strong",
    title: "Promises a serious problem will be gone in days",
    why: "Long-term disease does not clear up on a seller's timetable. A fixed number of days or weeks is a sales line, not a medical fact.",
    sourceIds: ["india-dmr", "fda-tipoffs"],
    patterns: [
      pattern(`${DISEASE}${within(90)}${IN_A_SHORT_TIME}${within(50)}${oneOf(ENDS_IT, RECOVERED)}`),
      pattern(`${IN_A_SHORT_TIME}${within(70)}${DISEASE}${within(40)}${oneOf(ENDS_IT, RECOVERED)}`),
      pattern(`${LAB_VALUE}${within(50)}\\d[\\d.,]*(?: hazaa?r| lakh| हजार| लाख)? (?:se|से|to) \\d[\\d.,]*(?: hazaa?r| lakh| हजार| लाख)?(?![\\p{L}\\p{N}])(?! (?:baje|बजे|saal|साल|years?|वर्ष|\\d|%|प्रतिशत))`),
    ],
    accepts: ({ text, sentence }) => !isCareProvider(text) && !(NOT_A_RESULT.test(sentence) && !pattern(oneOf(ENDS_IT, RECOVERED), "u").test(sentence)),
  }),
  indianRule({
    id: "india-no-operation",
    family: "no-operation",
    severity: "strong",
    title: "Says a remedy replaces an operation or hospital care",
    why: "Putting off surgery, dialysis or cancer treatment for a remedy can cost a life. Only the treating doctor can say that an operation is not needed.",
    sourceIds: ["india-dmr", "ftc-scams"],
    patterns: [
      pattern(near(DISEASE, WITHOUT, 100)),
      pattern(`${DISEASE}[!?.] ?${WITHOUT}`),
      pattern(`${REMEDY}${within(90)}${WITHOUT}`),
      pattern(`${OPERATION}${within(35)}(?:se pehle|से पहले|before)${within(40)}${words("ha?mse", "ha?mare", "aa[zj]ma\\w*", "botal", "हमसे", "हमारे", "आजमा\\S*", "बोतल", "पी लीजिए")}`),
      pattern(`${words("biopsy", "operation", "chh?edne", "surgery", "बायोप्सी", "ऑपरेशन", "छेडने")}${within(30)}${words("fail(?:ti|ta|ega|egi)", "फैल(?:ती|ता|ेगा|ेगी)", "spreads?")}`),
      pattern(`${words("dissolv(?:e|es|ing)", "melts?")}${within(30)}${words("growths?", "lumps?", "tumou?rs?", "stones?", "cysts?", "fibroids?")}`),
      pattern(words("hospital mat (?:le )?ja\\w*", "hospital se jawab mil", `(?:hospital|aspatal|doctor|अस्पताल|डॉक्टर)${within(25)}${NOT_NEEDED}`, "doctor ke chakkar chh?od\\w*", "डॉक्टर के चक्कर छोड\\S*", "(?:angioplasty|operation|surgery|bypass) cancel\\w*", "(?:ऑपरेशन|सर्जरी|बाईपास) (?:कैंसिल|रद्द)\\S*", "अस्पताल मत (?:ले )?जा\\S*", "(?:operation|transplant|ऑपरेशन)(?: ki| की)? (?:baat hi khatam|cancel\\w*|बात ही खत्म)", "(?:skip|avoid) (?:the )?(?:hospital|operation|surgery)", "cancelled (?:it|the (?:operation|surgery))", "(?:ghutna|knee) badalwane? (?:ki|se)", "घुटना बदलवाने से पहले")),
    ],
    mayBeNegative: true,
    accepts: ({ text, sentence }) => (!isCareProvider(text) && !(HEDGED.test(sentence) && pattern(OPERATION, "u").test(sentence) && !pattern(REMEDY, "u").test(sentence))) || /baba|बाबा|bengali|bangali|बंगाली/.test(sentence),
  }),
  indianRule({
    id: "india-remedy-sale",
    family: "serious-sale",
    severity: "medium",
    title: "Sells a remedy for a serious illness",
    why: "Indian law bans drug ads for a long list of serious diseases. This ad names a serious condition while selling a remedy, and gives no safety advice. A moving story is not evidence.",
    sourceIds: ["india-dmr", "india-ayush"],
    patterns: [
      pattern(LISTED_DISEASE),
    ],
    mayBeNegative: true,
    accepts: ({ text }) => sellsWithoutCare(text),
  }),
  indianRule({
    id: "india-magic",
    family: "magic",
    severity: "strong",
    title: "Offers magic, mantras or charms for illness",
    why: "India's Drugs and Magic Remedies Act specifically bans ads for talismans, mantras and other magic remedies for disease. Real treatment gets delayed while people pay.",
    sourceIds: ["india-dmr"],
    patterns: [
      pattern(words("jaa?d[ou]o? ?ton[ae]\\w*", "va+shi?karan", "jh?aa?d ?-?ph?oo?n?k\\w*", "tantrik", "ta+[bv]ee?[zj]", "upri hawa", "black magic", "bhabhut", "energi[sz]ed \\w+", "जादू[- ]?टोन[ाे]", "वशीकरण", "झाड[- ]?फूंक", "तांत्रिक", "ताबीज", "ऊपरी हवा", "भभूत", "अभिमंत्रित \\S+", "सिद्ध (?:ताबीज|यंत्र|माला)", "abhimantrit \\w+")),
      pattern(`${words("baba", "pandit", "guru ?ji", "swami", "ashram", "mandir", "darbar", "mantras?", "बाबा", "पंडित", "गुरुजी", "स्वामी", "आश्रम", "मंदिर", "दरबार", "मंत्र")}${within(100)}${words("theek", "thik", "ilaa?j", "dawa\\w*", "maalish", "tel", "disease", "getting well", "ठीक", "इलाज", "दवा(?:एं)?", "तेल")}`),
      pattern(`${words("copper bracelet", "rudraksh\\w*", "रुद्राक्ष", "healing stone", "ratna", "yantra", "यंत्र")}${within(120)}${oneOf(DISEASE, words("dawa", "दवा", "medicines?"))}`),
    ],
  }),
];
