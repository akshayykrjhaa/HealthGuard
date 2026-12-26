import { REST, near, oneOf, pattern, within, words } from "../../india/script";
import { IN_A_SHORT_TIME, REMEDY } from "../../india/words";
import { indianRule } from "./shared";

const SEXUAL = words(
  "mardana (?:kam[zj]ori|taa?qat|takat|shakti)", "gupt ?ro+g\\w*", "sh[ei]+ghra ?pata?n", "swapn?a?dosh", "dhaa?t (?:girna|rog)", "nightfall", "na+mardi", "nam[ai]rdi", "sex power", "loss of timing", "weak (?:in )?married life", "timing problems?", "timing up to \\d+", "size increase", "stamina and timing", "ling (?:ka|ki|ke|mota|lamba)", "patla ling", "timing badha\\w*", "small size",
  "मर्दाना (?:कमजोरी|ताकत|शक्ति)", `गुप्त ?रोग${REST}`, "शीघ्रपतन", "स्वप्नदोष", "धात(?:ु)? (?:गिरना|रोग)", "नामर्दी", "नपुंसकता", "यौन (?:शक्ति|कमजोरी)", "लिंग (?:के|का|को)",
);
const SELLER_OF_SECRETS = words("shartiya", "pakk[ai]", "hakim", "vaidya?", "dawakhana", "permanent", "ilaa?j", "capsules?", "tel", "churna?", "course", "badhay?e\\w*", "guarant\\w*", "solution", "शर्तिया", "पक्का", "हकीम", "वैद्य", "दवाखाना", "इलाज", "कैप्सूल", "तेल", "चूर्ण", "कोर्स", "बढाए\\S*", "गारंटी");
const NO_EFFORT = words("bina (?:kisi )?(?:diet\\w*|exercise|kasrat|gym|bhookhe rahe|vyayam|parhej)", "without (?:any )?(?:diet\\w*|exercise|gym)", "बिना (?:किसी )?(?:डाइट\\S*|व्यायाम|कसरत|जिम|एक्सरसाइज|भूखे रहे|परहेज)");
const FAT = words("motapa", "mota?pe", "wa[zj]an", "vajan", "charbi", "belly fat", "pet ki charbi", "weight", "kilo", "kg", "मोटाप[ाे]", "वजन", "चर्बी", "किलो");
const LOSS = words("kam", "ghat\\w*", "pighl\\w*", "gayab", "lose", "loss", "melt\\w*", "कम", "घट\\S*", "पिघल\\S*", "गायब");
const BALD = words("ganj[ae]\\w*", "bald(?:ness)?", "jhadte baal", "naye (?:\\w+ )?baal", "kha+li hiss\\w*", "banjar sir", "बंजर सिर", "new hair", "गंज\\S*", "बरसों से बाल नहीं", "नए (?:\\S+ )?बाल", "झडते बाल");
const HAIR_BACK = words("ug\\w*", "aa (?:ga|ja)\\w*", "ghane", "regrow\\w*", "full hair", "bhar ga\\w*", "wapas", "naye", "chh?utkara", "छुटकारा", "filled in", "उग\\S*", "आ (?:ग|जा)\\S*", "घने", "भर गई", "वापस");

/** "Nobody can guarantee success" is what an honest clinic says. */
const NO_PROMISE = pattern(`${words("gua?rant\\w*", "garanti", "गारंटी")}${within(20)}${words("nahi+n?", "नहीं")}|(?:no|not|cannot|nobody|never)[^.!?\\n]{0,30}guarant`, "u");

/** Four to eight kilos over several months is what dietitians aim for. */
const SAFE_PACE = pattern(`(?:[3-6]|teen|char|chaar|chhe|three|four|six|तीन|चार|छह) (?:mahin|months|maah|महीन|माह)${REST}${within(20)}(?:se |से |to )?[4-8] ?(?:kilo|kg|किलो)`, "u");

export const indianBodyRules = [
  indianRule({
    id: "india-sexual",
    family: "body-change",
    severity: "strong",
    title: "Sells a secret cure for sexual problems",
    why: "Indian law bans advertising drugs for sexual power or impotence. These problems often come from diabetes, blood pressure or stress, which a doctor can treat in confidence.",
    sourceIds: ["india-dmr"],
    patterns: [pattern(near(SEXUAL, SELLER_OF_SECRETS, 160)), pattern(`${SEXUAL}[^\\n]{0,160}?${words("hakim", "dawakhana", "हकीम", "दवाखाना", "secret parcel", "shartiya", "शर्तिया", "kit", "packet", "guaranteed", "timing", "size", "parcel", "capsules?", "टाइमिंग", "साइज", "कैप्सूल", "पार्सल")}`), pattern(words("increases? (?:\\w+ and )?(?:size|stamina)(?: and \\w+)?(?: permanently)?", "regain your (?:lost )?(?:vigou?r|manhood)", "size bhi badh\\w*"))],
  }),
  indianRule({
    id: "india-son",
    family: "son",
    severity: "strong",
    title: "Promises a baby boy",
    why: "No medicine can decide the sex of a baby, and it is set at conception. Some of these powders have harmed unborn children.",
    sourceIds: ["india-dmr"],
    patterns: [
      pattern(words("putra ?(?:prapti|ratna|ratan|yog)", "पुत्र ?(?:प्राप्ति|रत्न|योग)", "(?:beta|ladka|son) (?:hi )?(?:chahiye|hoga|paye|guaranteed)", "(?:बेटा|लडका) (?:ही )?(?:चाहिए|होगा|पाएं)", "(?:wish(?:ing)?|hoping|hope) for a (?:son|baby boy)", "gives? (?:you )?a (?:son|baby boy)", "ladka hua", "baby boy (?:guarantee\\w*|medicine)", "garbh me (?:beta|ladka)")),
    ],
    accepts: ({ text, match }) => match[0] !== "ladka hua" || pattern(REMEDY, "u").test(text),
  }),
  indianRule({
    id: "india-fertility",
    family: "cure",
    severity: "strong",
    title: "Promises a pregnancy from a powder or potion",
    why: "Blocked tubes or a low sperm count need tests and proper treatment. Couples lose time that matters when they rely on a potion.",
    sourceIds: ["india-dmr"],
    patterns: [
      pattern(`${words("(?:sooni )?god (?:sooni|bhar\\w*|nahi bhari)", "band nali\\w*", "ki+lkari", "khush ?khabri", "santaa?n (?:prapti|sukh)", "blocked tubes?", "(?:nil|zero) (?:sperm|shukra)\\w*", "aulaa?d", "childless", "band tubes?", "औलाद", "निःसंतान", "given up on ivf", "(?:जिनकी )?गोद नहीं भरी", "बंद नलि(?:यां|यों)", "किलकारी", "खुशखबरी", "संतान (?:प्राप्ति|सुख)", "सूनी गोद")}[^\\n]{0,150}?${oneOf(REMEDY, words("usually within", "gua?rant\\w*", "garanti", "गारंटी", "shartiya", "शर्तिया", "sure pregnancy", "babies today", "तीन महीने में"))}`),
      pattern(`${REMEDY}[^\\n]{0,120}?${words("garbh t(?:ha|he)hr?\\w*", "garbh thahar\\w*", "(?:get|become|sure) pregnan\\w*", "godh? (?:sooni|bhar\\w*)", "khush ?khabri", "गर्भ ठहर\\S*", "गोद भर\\S*", "खुशखबरी")}`),
    ],
    accepts: ({ text }) => !NO_PROMISE.test(text) && (!/(?:doctor|asha|aasha|आशा|centre|hospital|अस्पताल|सरकारी|phc) ?(?:se|didi|ko|में|को)?/.test(text) || /pudiya|vaidya|पुडिया|वैद्य/.test(text)),
  }),
  indianRule({
    id: "india-height",
    family: "height",
    severity: "strong",
    title: "Promises extra height",
    why: "Once the growth plates in the bones have closed, no capsule, powder or exercise makes an adult taller. Indian law bans ads for drugs that change a person's height.",
    sourceIds: ["india-dmr"],
    patterns: [
      pattern(near(words("height", "kad", "lambai", "taller", "कद", "लंबाई", "हाइट"), words("badh\\w*", "inch(?:es)?", "increase\\w*", "grow\\w*", "growth plates?", "बढ\\S*", "इंच", "लंबा"), 50)),
      pattern(words("\\d+ (?:to|se|-) \\d+ inch(?:es)? taller", "closed growth plates?")),
    ],
    accepts: ({ sentence }) => !/yoga|योग/.test(sentence) && pattern(oneOf(REMEDY, words("months?", "days?", "mahine", "umar", "age", "capsules?", "महीने", "उम्र", "कैप्सूल", "activates?")), "u").test(sentence),
  }),
  indianRule({
    id: "india-weight",
    family: "weight-effort",
    severity: "strong",
    title: "Promises easy or very fast weight loss",
    why: "Losing weight takes a change in food and activity. Half a kilo to one kilo a week is a safe pace; anything much faster is a false promise or a health risk.",
    sourceIds: ["ftc-gutcheck", "india-dmr"],
    patterns: [
      pattern(near(NO_EFFORT, FAT, 80)),
      pattern(`${IN_A_SHORT_TIME}${within(30)}(?:[5-9]|[1-9]\\d) ?(?:se \\d+ |से \\d+ )?(?:kilo|kg|किलो)${within(30)}${LOSS}`),
      pattern(`(?:[5-9]|[1-9]\\d) ?(?:kilo|kg|किलो)${within(30)}${LOSS}${within(30)}${IN_A_SHORT_TIME}`),
      pattern(words("(?:pet ki |belly )?(?:charbi|fat)(?: ko)? (?:pighl\\w*|melt\\w*)", "(?:पेट की )?चर्बी (?:को )?(?:पिघल\\S*|गला\\S*)")),
    ],
    accepts: ({ text, match }) => !SAFE_PACE.test(match[0]) && !/dieti[ct]ian|nutritionist|डाइटिशियन|आहार विशेषज्ञ/.test(text),
  }),
  indianRule({
    id: "india-eyesight",
    family: "eyesight",
    severity: "strong",
    title: "Says you can throw away your glasses",
    why: "Drops cannot change the shape of the eye, and a cataract is removed only by an operation. Unlicensed eye drops can cause infection and loss of sight.",
    sourceIds: ["india-dmr", "fda-fraud"],
    patterns: [
      pattern(`${words("chashm[ae]", "चश्म[ाे]")}${within(40)}${words("hat\\w*", "utar\\w*", "chh?ut\\w*", "gayab", "हट\\S*", "उतार\\S*", "छुट\\S*", "छूट (?:जा|ग)\\S*", "गायब", "से (?:मुक्ति|छुटकारा)", "dabbe me", "डिब्बे में")}`),
      pattern(near(words("(?:chashme ka |my |minus )?numbers?", "नंबर"), words("utarta", "उतरता", "(?:kam|zero|shoonya)(?: hona| ho)?", "to zero", "शून्य", "कम हो\\S*"), 60)),
      pattern(words("without (?:my )?(?:spectacles|glasses) again", "(?:spectacles|glasses)[^.!?\\n]{0,25}gathering dust")),
    ],
    accepts: ({ text }) => /drop|boond|bund|aankh|eye|netra|spectacles|चश्म|आंख|नेत्र|बूंद|chashm/.test(text) && !/lasik|laser vision/.test(text),
  }),
  indianRule({
    id: "india-hair-skin",
    family: "body-change",
    severity: "medium",
    title: "Promises new hair, fair skin or a new figure",
    why: "No oil brings hair back to a bald scalp, and no cream changes body shape. Fairness creams sold this way have contained mercury and steroids.",
    sourceIds: ["india-dmr", "india-ayush"],
    patterns: [
      pattern(near(BALD, HAIR_BACK, 90)),
      pattern(words("figure \\d+ se \\d+", "(?:breast|stan) (?:size )?(?:badh\\w*|increase)", "sudol\\w*", "cup sizes?", "सुडौल", "वक्ष\\S* बढ\\S*", "(?:dark )?skin fair\\w*", "fair(?:er)? (?:skin|complexion) in", "(?:\\w+ )?shades? (?:lighter|fairer)", "turns? dark skin", "gora+pan", "gori twacha", "(?:\\d+ din me )?gora", "गोरापन", "गोरी त्वचा", "रंग गोरा")),
      pattern(`${words("daag", "दाग")}${within(40)}${words("rang badal\\w*", "mit ja\\w*", "रंग बदल\\S*", "मिट जा\\S*")}`),
    ],
  }),
];
