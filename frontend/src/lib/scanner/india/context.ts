import { rememberLast } from "../remember";
import { DISEASE, IN_A_SHORT_TIME, NOT_NEEDED } from "./words";
import { REST, oneOf, pattern, words } from "./script";

/** Leaves out Hinglish words that are also common English ones: "the", "to", "me", "do". */
const HINDI_COMMON = new Set(
  ("ka ki ke hai hain se mein mai aur ko ye yeh wo bhi nahi nahin na par ne kar kare karein karen karo ho hota hoti hote raha rahe rahi tha thi apne apni apna aap aapka aapke hum humne hamare humare humari koi kisi kuch sab sabhi sirf bina liye tak jo ab ek ghar baad pehle roz din saal jaye jate gaya gayi kya kaise le lo de diya dijiye lagaye par chahiye mere meri " +
    "का की के है हैं से में और को यह ये वह वे भी नहीं न पर ने कर करें करे करो हो होता होती होते था थी थे अपने अपनी अपना आप आपका आपके हम हमारे हमारी हमारा कोई किसी कुछ सब सभी सिर्फ केवल बिना लिए तक जो तो अब एक घर बाद पहले रोज आज साथ या इस दो किए गई गए").split(" "),
);
const MIN_HINDI_SHARE = 0.15;

export const looksHindi = (textWords: string[]): boolean =>
  textWords.filter((word) => HINDI_COMMON.has(word)).length / Math.max(1, textWords.length) >= MIN_HINDI_SHARE;

const NAHI = words("nahi+n?", "nhi", "na", "mat", "नहीं", "नही", "न", "ना", "मत");
const STOPPING = "(?:band|bandh|chh?od|rok|बंद|छोड|रोक)";
/** "No side effects", "never comes back" and "operation not needed" sell the claim; they do not deny it. */
const SELLING_NEGATIVE = pattern(
  words(
    NOT_NEEDED,
    `(?:side effects?|nuksaa?n|parhej|साइड इफेक्ट|नुकसान|दुष्प्रभाव|परहेज) (?:bhi |भी )?(?:nahi+n?|नहीं)`,
    `(?:do+ba?a?ra|phir|fir|kabhi|wapas|दोबारा|फिर|कभी|वापस)(?:(?!${STOPPING})[^.!?\\n।]){0,20}?(?:nahi+n?|na|नहीं|न)(?! ?${STOPPING})`,
    "(?:mauka|offer|मौका|ऑफर) (?:mat|na|मत|न)(?: [\\p{L}\\p{M}]+)?",
    "(?:nahi+n?|नहीं) (?:laut|लौट)\\S*",
    "(?:ab|अब) (?:laa?ilaa?j|लाइलाज) (?:nahi+n?|नहीं)",
    "(?:nirash|निराश) (?:na|न) ?\\w*",
    "(?:na|न|ना) [\\p{L}\\p{M}]+(?: [\\p{L}\\p{M}]+)?,? (?:na|न|ना) [\\p{L}\\p{M}]+",
    "(?:nahi+n?|नहीं) (?:milt[ai]|मिलत[ाी])",
    "(?:sui|सुई) (?:nahi+n?|नहीं) \\S+|(?:zaroori|जरूरी) (?:nahi+n?|नहीं)",
    `(?:theek|thik|ठीक) (?:nahi+n?|नहीं) ho`,
    `(?:haath|हाथ|paas|पास) (?:nahi+n?|नहीं)`,
  ),
);
const DENIED = pattern(NAHI, "u");

/** Hindi puts the "no" after the claim, so the whole sentence is checked. */
export const isDeniedInHindi = (sentence: string): boolean => DENIED.test(sentence.replace(SELLING_NEGATIVE, " "));

const WARNING = pattern(
  words(
    "sa+vdhaa?n", "jh?oo?th\\w*", "far[zj]i", "nakli", "dhokh\\w*", "thag\\w*", "afwah\\w*", "neem hakim\\w*", "vigyapan\\w* (?:se|par|ki|me)", "aise ad", "daa?va kar\\w*", "dawa kar(?:ne|te) wal\\w*", "se door rah\\w*", "bharosa na", "shikayat", "khatra", "khatar?naa?k", "jaanleva", "janleva", "zabt", "jabt", "andhvishwas", "galat (?:dharna|soch)", "bhram\\w*", "ke naam par", "chh?a+pa\\w*", "giraftaa?r\\w*", "pakd[ie] ga\\w+",
    `सावधान`, `झूठ${REST}`, "फर्जी", "नकली", `धोख${REST}`, `ठग${REST}`, `अफवाह${REST}`, "नीम हकीम", "विज्ञापनों? (?:से|पर|की|में)", `दावा कर${REST}`, "से दूर रहें", "न छोडें", "मत छोडें", "बताकर", "भरोसा न", "शिकायत", "खतरा", "खतरनाक", "जानलेवा", "जब्त", "अंधविश्वास", "गलत धारणा",  "भ्रम", "भ्रामक", "के नाम पर", "छापा", "छापे", "गिरफ्तार", "पकडी गई", "गंभीर दौरा", "कानूनन अपराध",
    "(?:chh?odne|band karne) (?:se|par)", "(?:छोडने|बंद करने) (?:से|पर)",
  ),
  "u",
);
/** "Beware of imitations" is a sales line. */
const IMITATIONS = pattern("(?:nakli|nakk?aa?l\\w*|नकली|नक्कालों)(?: (?:dawa\\w*|maal|product|दवा(?:ओं)?|माल|सामान))? se (?:sa+vdhaa?n|bach\\w*)|(?:नकली|नक्कालों)(?: (?:दवा(?:ओं)?|माल|सामान))? से (?:सावधान|बचें)|sa+vdhaa?n rahe\\w* nakli\\w*");

/** True for a sentence that warns about such claims instead of making them. */
export const isWarningInHindi = (sentence: string): boolean => WARNING.test(sentence.replace(IMITATIONS, " "));

const HEALTH = pattern(
  words(
    "sugar (?:jad+|ki|ke|ko|level|control|khatam|patients?)",
    `daw[ae]${REST}`, `dava${REST}`, "bimar\\w*", "ro+g(?:i|iyon)?", "mareez\\w*", "marij\\w*", "ilaa?j", "upchaa?r", "aspatal\\w*", "hospital", "doctor", "sehat", "swasth\\w*", "dard", "vaidya?\\w*", "hakim", "ayurved\\w*", "jadi ?buti", "wa[zj]an", "motapa", "charbi", "khoon", "raktdaan", "tika\\w*", "teeka\\w*", "garbh\\w*", "khansi", "bukhar", "daant\\w*", "netra", "aankh\\w*", "chashma", "baal", "ganjapan", "kamzori", "kamjori", "sharab", "nasha\\w*", "yoga", "polio", "goli", "neend", "ors", "bp", "twacha",
    `दवा${REST}`, `औषधि`, `बीमार${REST}`, `रोग${REST}`, `मरीज${REST}`, "इलाज", "उपचार", `अस्पताल${REST}`, `डॉक्टर${REST}`, "चिकित्सक", "सेहत", `स्वास्थ्य`, `स्वस्थ`, "दर्द", "वैद्य", "हकीम", `आयुर्वेद${REST}`, "जडी-?बूटी", "वजन", "मोटापा", "चर्बी", "रक्त", "रक्तदान", `टीक[ाे]${REST}`, `गर्भ${REST}`, "खांसी", "बुखार", `दांत${REST}`, `नेत्र${REST}`, `आंख${REST}`, "चश्मा", "बाल", "गंजापन", "कमजोरी", "शराब", `नशा${REST}`, "योग", "पोलियो", "नींद", "त्वचा", `हृदय`, "सिरदर्द", "हेल्पलाइन", "लू",
  ),
  "u",
);
const FIGURES_OF_SPEECH = pattern("(?:बिल|bill|kira[ay]\\w*|किराए)[^.!?\\n।]{0,15}?(?:दर्द|dard)|gaadi bimar\\w*|gaadiyon ka asli doctor|(?:दिल का दौरा|सिरदर्द|dil ka daura|sir ?dard)[^.!?\\n।]{0,40}?(?:\\?|बिल|bill)|रोगन");
const NAMES_A_DISEASE = pattern(DISEASE, "u");
/** Shops, schools and employers that borrow medical words. */
const OTHER_TRADE = pattern(words("neet", "coaching", "biryani", "restaurant", "vacancy", "salary", "bio ?data", "वेतन", "बायोडाटा", "भर्ती", "कोचिंग", "ac", "gaa?di\\w*", "mobile", "solar", "panel", "gha+di\\w*", "servicing", "repair\\w*", "gas filling", "plot", "showroom", "laptop", "furniture", "tractor", "एसी", "गाडी\\S*", "मोबाइल", "सोलर", "पैनल", "घडी", "घडियों", "मरम्मत", "रिपेयर\\S*", "प्लॉट", "शोरूम", "लैपटॉप", "फर्नीचर", "ट्रैक्टर"), "u");
const TREATS_PEOPLE = pattern(words("ilaa?j", "mareez\\w*", "marij\\w*", "daw[ae]\\w*", "patients?", "इलाज", "मरीज\\S*", "दवा\\S*", "रोगी", "raktdaan", "रक्तदान", "sunne", "सुनने", "hearing"), "u");

export const isAnotherTrade = rememberLast((text) => OTHER_TRADE.test(text) && !TREATS_PEOPLE.test(text));

export const isAboutHealthInHindi = (text: string): boolean => {
  const literal = text.replace(FIGURES_OF_SPEECH, " ");
  return HEALTH.test(literal) || NAMES_A_DISEASE.test(literal.replace(/\bsugar\b/g, " "));
};

const ACCOUNTABLE = pattern(
  words(
    "doctor (?:se|ko|ka|ki)", "(?:mbbs|bds|mds|md|ms) ?\\w*", "salah", "parch\\w+ (?:laa?na|zaroori|saath)", "aspatal\\w*", "sarkari", "jaa?nch", "shivir", "helpline", "phc", "label", "raktdaan", "tikakaran", "policy", "shart\\w+ dhyan", "clinic", "diagnostics", "ethics committee", "counsell?or", "audiologist", "nutritionist", "yoga class", "booth", "blood donation", "vaidya ya doctor", "instructor",
    `डॉक्टर (?:से|को|का|की)`, "चिकित्सक से", "परामर्श", "सलाह", "पर्चा साथ", "पर्चा", `अस्पताल${REST}`, "सरकारी", "जांच", "रक्तदान", "हेल्पलाइन", "बूथ", "दान", "लक्षण", "नेत्रालय", "टीकाकरण", "विशेषज्ञ", "पॉलिसी", "बीमा", "क्विटलाइन", "परामर्शदाता", "नियमित दवा\\S*", "अस्थायी राहत", "दवा नहीं",
  ),
  "u",
);
const PROMISE = pattern(
  oneOf(
    IN_A_SHORT_TIME,
    `(?<!\\d)\\d+ (?:ghant|din|haft|mahin|घंट|दिन|हफ्त|महीन)${REST} (?:me+i?n?|में|ke andar|के अंदर|के भीतर)`,
    words("gua?rant\\w*", "gaurant\\w*", "गारंटी", "jad+ se", "जड से", "hamesha", "sada ke liye", "हमेशा", "सदा के लिए", "chamatkar\\w*", `चमत्कार${REST}`, "gayab", "गायब", "bina operation", "बिना ऑपरेशन", "100%", "shartiya", "शर्तिया", "farak", "फर्क", "zaroorat (?:hi )?nahi", "जरूरत (?:ही )?नहीं", "chh?utkara", "छुटकारा", "mukti", "मुक्ति", "chh?u+t ga\\w*", "छूट ग\\S*", "laa?bh", "लाभ", "asar\\w*", `असर${REST}`, "nuskha", "नुस्खा", "जादू\\S*", "jaad?u\\w*", "naya jaisa", "apne aap", "अपने आप", "raa?sta chh?od\\w*", "रास्ता छोड\\S*", "साफ है", "saaf hai", "मुक्त", "mukt", "tez dimaag", "computer jaisa", "theek ho\\w*", "ठीक हो\\S*", "ab khud", "forward", "फॉरवर्ड"),
  ),
  "u",
);
/** Sending people for a check or a check-up is not a promise even when it names a time or an illness. */
const LABELLED = pattern(words("ye kisi bimari ki dawa nahi", "dawa nahi", "दवा नहीं", "aaram ke liye", "अस्थायी राहत", "label dhyan", "bahari (?:upyog|istemal)", "बाहरी उपयोग", "parcha", "पर्चा", "doctor ko dikhaye?", "डॉक्टर से", "चिकित्सक से"), "u");
const SELLS = pattern(words("kwath", "avaleh", "pudi[ay]", "क्वाथ", "अवलेह", "घृत", "वटी", "पुडिया", "शीशी", "भस्म", "\\w+amrit", "capsules?", "churna?", "kadha", "tel", "syrup", "powder", "goli", "ras", "ark", "drops?", "cream", "juice", "कैप्सूल", "चूर्ण", "काढा", "तेल", "सिरप", "पाउडर", "अर्क", "रस", "क्रीम", "बूंदें", "जूस"), "u");

const CARE_PROVIDER = pattern(
  words("sarkari", "aspa+ta+l\\w*", "hospital\\w*", "surgeon", "visheshagya", "mbbs", "opd", "phc", "raktdaan", "सरकारी", "अस्पताल\\S*", "सर्जन", "विशेषज्ञ", "ओपीडी", "नेत्रालय", "स्वास्थ्य केंद्र", "परामर्श"),
  "u",
);
/** Words a hospital or health department does not use, and a seller of remedies does. */
const QUACK_TALK = pattern(
  words(
    "kwath", "avaleh", "pudi[ay]", "क्वाथ", "अवलेह", "घृत", "वटी", "पुडिया", "शीशी", "भस्म", "\\w+amrit", "shartiya", "gua?rant\\w*", "garanti", "jad+ se", "hakim", "vaidya?", "baba", "ashram", "pudiya", "kadha", "churna?", "capsules?", "syrup", "ark", "ras", "tel", "nuskha", "mangwa\\w*", "order", "forward", "loo?t", "hamare grahak", "bh?angali", "bengali", "bina operation", "band kar\\w*(?! na)", "bhool jao",
    "शर्तिया", "गारंटी", "जड से", "हकीम", "वैद्य", "बाबा", "आश्रम", "पुडिया", "काढा", "चूर्ण", "कैप्सूल", "सिरप", "अर्क", "रस", "तेल", "नुस्खा", "मंगवा\\S*", "मंगा\\S*", "ऑर्डर", "फॉरवर्ड", "लूट", "ग्राहक", "बंगाली", "बिना ऑपरेशन", "बोतल", "भस्म", "बूंद\\S*",
  ),
  "u",
);
/** The Hindi counterpart of isCareProvider: a hospital, doctor or health department is speaking. */
export const isCareProviderInHindi = rememberLast((text) => CARE_PROVIDER.test(text) && !QUACK_TALK.test(text));

/** A doctor, a prescription or a proper label: what sellers of quack remedies leave out. */
const RESPONSIBLE = pattern(
  words("consult(?:ing)? (?:a|your|the|an) \\w+", "medical advice", "prescription", "not intended", "not a substitute", "if you (?:are pregnant|have a)", "emergency", "108", "trained", "balanced diet", "not a medicine", "external use", "doctor (?:se|ko)", "parcha", "salah", "bahari (?:upyog|istemal)", "kisi bimari ki dawa nahi", "डॉक्टर (?:से|को) (?!छुट)\\S*", "चिकित्सक", "पर्चा", "सलाह", "बाहरी उपयोग", "दवा नहीं"),
  "u",
);
export const readsAsResponsible = rememberLast((text) => RESPONSIBLE.test(text));

const NEWS = pattern(
  words(
    "raids?", "raided", "seized", "(?:drug|food) inspectors?", "officials", "arrested", "police",
    "chh?a+pa\\w*", "zabt", "jabt", "giraftaa?r\\w*", "adhikari\\w*", "vibhag ne", "namune", "police ne",
    "छाप[ाे]\\S*", "जब्त", "गिरफ्तार", "अधिकारियों", "विभाग ने", "नमूने", "पुलिस ने", "मामला दर्ज",
  ),
);
const SELLING = pattern(words("order\\w*", "buy", "whatsapp", "call (?:now|kar\\w*|today)", "phone kar\\w*", "mangwa\\w*", "discount", "ऑर्डर", "मंगवा\\S*", "फोन कर\\S*", "व्हाट्सएप", "छूट"), "u");
const MIN_NEWS_WORDS = 2;
/** Doctors, fact checkers and former victims repeat a false claim in order to answer it. */
const DEBUNKING = pattern(
  words(
    "please don't(?: (?:do this|believe))?", "fact[ -]?check", "(?:has|have) not been (?:proven|shown)", "no (?:powder|tea|herb|oil|juice)\\w* (?:or \\w+ )?(?:that )?cures?", "i lost (?:\\w+ )?(?:months|weeks|time)", "(?:a|the) (?:baba|hakim|healer) (?:promised|told|said)",
    "ais[ae] (?:bilkul )?(?:mat|na|nahi)", "ye (?:sach nahi|galat hai|jh?ooth hai)", "wale (?:ad|vigyapan|baba|babao)\\w* (?:se|ki)", "(?:apni|khud ki) mar[zj]i se (?:\\w+ )?(?:band|chh?od)\\w*", "jaa?nleva", "ilaa?j nahi hai", "nahi bechte",
    "फैक्ट चेक", "ऐसा (?:बिल्कुल )?(?:मत|न|नहीं)", "यह (?:सच नहीं|गलत है|झूठ है)", "दावा (?:झूठा|गलत)", "(?:चमत्कारी|जादुई) (?:नुस्खा|दवा|इलाज) नहीं", "खुद से मत", "अपनी मर्जी से (?:\\S+ )?(?:बंद|छोड)\\S*", "जानलेवा",
  ),
  "u",
);

/** News about a raid quotes the quack's words. One such word can turn up in an ad, so two are needed. */
export const readsAsNews = (text: string): boolean =>
  (DEBUNKING.test(text) || new Set([...text.matchAll(NEWS)].map((match) => match[0])).size >= MIN_NEWS_WORDS) && !SELLING.test(text);

/** The Hindi counterpart of the English check for claims that no rule recognised. */
export const hasUnjudgedClaimsInHindi = (text: string): boolean =>
  PROMISE.test(text.replace(/koi (?:guarantee|garanti) nahi|गारंटी नहीं/gu, " ")) || !ACCOUNTABLE.test(text) || (SELLS.test(text) && !LABELLED.test(text));
