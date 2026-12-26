import { REST, near, oneOf, pattern, within, words } from "../../india/script";
import { DISEASE, REMEDY } from "../../india/words";
import { isAboutHealth } from "../../lexicon";
import type { MatchContext } from "../../types";
import { indianRule } from "./shared";

const sellsRemedy = ({ text }: MatchContext) =>
  pattern(REMEDY, "u").test(text) && (isAboutHealth(text) || pattern(oneOf(DISEASE, words("ilaa?j", "इलाज", "dard", "दर्द", "bimari", "बीमारी", "motapa", "वजन", "dima+g", "दिमाग", "syrup", "drink")), "u").test(text));

export const indianPitchRules = [
  indianRule({
    id: "india-secret-drinking",
    family: "secret-dosing",
    severity: "strong",
    title: "Tells you to drug someone without their knowledge",
    why: "Mixing a powder into a person's food in secret is dangerous and wrong. Alcohol dependence is an illness that doctors and counsellors can treat.",
    sourceIds: ["india-dmr", "fda-fraud"],
    patterns: [pattern(near(words("sharab\\w*", "nash[ae]\\w*", "alcohol\\w*", "liquor", "drink\\w*", "शराब\\S*", "नश[ाे]\\S*"), words("bina bataye?", "without (?:his|her|their) knowledge", "secretly", "without telling \\w+", "khane me\\w* mila\\w*", "nafrat", "बिना बताए", "खाने में मिला\\S*", "नफरत", "हाथ नहीं लगाए\\S*"), 80))],
    accepts: ({ sentence }) => !/kendra|helpline|counsel|salah|केंद्र|हेल्पलाइन|सलाह/.test(sentence),
  }),
  indianRule({
    id: "india-guarantee",
    family: "guarantee",
    severity: "medium",
    title: "Guarantees a medical result",
    why: "Honest doctors do not guarantee results, because bodies differ. Phrases like \"guaranteed cure\" are a well-known mark of quack ads.",
    sourceIds: ["india-dmr", "fda-tipoffs"],
    patterns: [
      pattern(words("shartiya", "शर्तिया", "(?:100%|sau pratishat|सौ प्रतिशत) (?:gua?rant\\w*|asar\\w*|pakka|result|गारंटी|असर\\S*|ayurvedic asar)", "gua?rant\\w* (?:ke saath|warna|ya)", "गारंटी के साथ", "pakki dawa", "(?:written|likhit(?: me\\w*)?|लिखित(?: में)?) (?:gua?rant\\w*|garanti|गारंटी)", "achook", "achuk", "अचूक", "ramban", "रामबाण", "chamatkari", "चमत्कारी")),
    ],
    accepts: sellsRemedy,
  }),
  indianRule({
    id: "india-no-side-effects",
    family: "no-side-effects",
    severity: "medium",
    title: "Says there are no side effects",
    why: "Anything strong enough to act on the body can have side effects. Some \"pure herbal\" powders have been found to contain hidden steroids.",
    sourceIds: ["fda-tipoffs", "india-ayush"],
    patterns: [pattern(words("(?:koi |कोई )?(?:side effects?|nuksaa?n|साइड इफेक्ट\\S*|नुकसान|दुष्प्रभाव) (?:bhi |भी )?(?:nahi+n?|नहीं)", "bina (?:kisi )?side effects?(?: ke)?", "बिना (?:किसी )?(?:साइड इफेक्ट|नुकसान|दुष्प्रभाव)(?: के)?"))],
    mayBeNegative: true,
    accepts: ({ text }) => !/(?:doctor|surgeon|डॉक्टर) (?:se|से|will)/.test(text),
  }),
  indianRule({
    id: "india-approval",
    family: "approval",
    severity: "medium",
    title: "Uses AYUSH or FSSAI as proof that it works",
    why: "An FSSAI number is a food business licence and an AYUSH licence is permission to manufacture. FSSAI does not allow its products to claim that they prevent, treat or cure disease.",
    sourceIds: ["india-fssai", "india-ayush"],
    patterns: [
      pattern(`${words("ayush", "fssai", "gmp", "iso", "government", "govt", "sarkar\\w*", "bharat sarkar", "आयुष", "एफएसएसएआई", "सरकार\\S*")} (?:mantralaya |ministry |मंत्रालय |se |से |dwara |द्वारा )?${words("approved?", "certified", "pramanit", "manyata prapt", "recommended", "प्रमाणित", "मान्यता प्राप्त", "स्वीकृत")}`),
    ],
    accepts: (context) => sellsRemedy(context) && pattern(oneOf(DISEASE, words("cures?", "ilaa?j", "इलाज")), "u").test(context.text) && !/hospital|insurance|lab(?:s|oratory)\b/.test(context.sentence),
  }),
  indianRule({
    id: "india-forward",
    family: "forward",
    severity: "medium",
    title: "Asks you to forward a home cure",
    why: "\"Send this to every group\" is how false cures spread. A real medical finding does not need forwarding to reach patients.",
    sourceIds: ["ftc-scams"],
    patterns: [
      pattern(words("(?:sab(?:hi)?|har) (?:ko |group\\w* (?:me |ko )?)?(?:forward|bheje\\w*|share)\\w*", "forward kar\\w*(?: sab\\w*)?", "punya milega", "(?:सभी|सब) को (?:फॉरवर्ड|शेयर|भेजें)\\S*", "forwarded as received", "send to all groups", "you may save (?:one|a) life", "पुण्य मिलेगा")),
    ],
    accepts: ({ text }) => pattern(near(DISEASE, oneOf(REMEDY, words("piye", "pilao", "pila\\w*", "patt[aeo]\\w*", "boil", "leaves", "पीने", "पिएं", "पत्त\\S*")), 140), "u").test(text),
  }),
  indianRule({
    id: "india-kitchen-cure",
    family: "cure",
    severity: "medium",
    title: "Offers a home recipe for a serious illness",
    why: "Leaves, juices and spices cannot open a blocked artery or treat dengue. Treat the emergency as an emergency.",
    sourceIds: ["fda-fraud", "india-dmr"],
    patterns: [
      pattern(`${words("(?:papit|papay|peepal|pipal|karel|neem|giloy|gilo|jamun|lehsun|adrak|nimbu|tulsi|methi|haldi|custard apple)\\w*", "पपीत\\S*", "पीपल", "करेल\\S*", "नीम", "गिलोय", "जामुन", "लहसुन", "अदरक", "नींबू", "मेथी", "हल्दी")}${within(110)}${oneOf(DISEASE, words("cancer cells", "platelets?"))}`),
      pattern(`${DISEASE}${within(120)}${words("(?:papit|peepal|pipal|karel|giloy|jamun|lehsun)\\w*", "पपीत\\S*", "पीपल", "करेल\\S*", "गिलोय", "जामुन", "लहसुन")}`),
    ],
    accepts: ({ text }) => !/aspatal (?:me|le)|doctor (?:ko|se)|डॉक्टर (?:से|को)|balanced|consult/.test(text),
  }),
  indianRule({
    id: "india-child-brain",
    family: "child-brain",
    severity: "medium",
    title: "Says a tonic makes a child cleverer or taller",
    why: "No syrup or health drink raises marks, memory or height beyond what ordinary food and sleep allow. These ads work by worrying parents.",
    sourceIds: ["india-fssai", "ftc-scams"],
    patterns: [
      pattern(`${words("bach?ch\\w*", "child(?:ren)?", "kids?", "बच्च\\S*")}${within(80)}${words("dima+g\\w*(?: \\w+)? (?:computer|tez)\\w*", "\\d+ (?:times|x) (?:sharper|smarter|taller)", "(?:noticeably )?(?:sharper|taller|smarter)", "(?:memory|yaad ?dasht) (?:tez|badh)\\w*", "दिमाग (?:तेज|कंप्यूटर)\\S*", "याददाश्त (?:तेज|बढ)\\S*")}`),
      pattern(words("(?:first|1st) rank pakki", "dimaa?g me\\w* chh?ap\\w*", "दिमाग में छप\\S*", "topper (?:bach\\w*|banay\\w*)", "kabhi nahi bhoole\\w*", "कभी नहीं भूले\\S*")),
    ],
    mayBeNegative: true,
    accepts: sellsRemedy,
  }),
  indianRule({
    id: "india-advance-fee",
    family: "payment",
    severity: "strong",
    title: "Wants a fee or an OTP for something free",
    why: "Government schemes do not ask for a registration charge over UPI, and nobody genuine needs your OTP. Sharing it can empty your bank account.",
    sourceIds: ["ftc-scams"],
    patterns: [
      pattern(near(words("muft", "free", "sarkari", "lucky draw", "selected", "मुफ्त", "सरकारी", "लकी ड्रॉ"), words("otp (?:bata\\w*|share|bhej\\w*|de)", "registration (?:charge|fee)[^.!?\\n।]{0,20}upi", "ओटीपी (?:बता|भेज|दे)\\S*"), 160)),
      pattern(`${words("muft", "free", "मुफ्त", "योजना", "yojana?")}[^\\n]{0,120}?\\d+ (?:rupa?ye?|rs|रुपये)${within(20)}${words("gst", "registration", "processing", "जीएसटी", "रजिस्ट्रेशन", "प्रोसेसिंग")}`),
      pattern(words("otp (?:bata\\w*|share kar\\w*|bhej\\w*)", "ओटीपी (?:बता|भेज)\\S*")),
    ],
    accepts: ({ sentence }) => !/(?:kisi (?:ko|se)|किसी (?:को|से))[^.!?\n।]{0,20}(?:otp|ओटीपी)/.test(sentence),
  }),
  indianRule({
    id: "india-quack",
    family: "quack",
    severity: "medium",
    title: "Comes from an unqualified healer",
    why: "\"Khandani hakim\" and \"Bengali clinic\" ads name no degree or registration number. A doctor in India must be registered with a medical council, and you can ask to see it.",
    sourceIds: ["india-dmr", "ftc-scams"],
    patterns: [
      pattern(words("kha+nda+ni (?:hakim|vaidya?|dawakhana)", "ba+nga+li (?:clinic|dawakhana|doctor|baba)", "bengali (?:clinic|dawakhana|baba)", "(?:खानदानी|बंगाली) (?:हकीम|वैद्य|दवाखाना|क्लीनिक|क्लिनिक|डॉक्टर|बाबा)")),
      pattern(`${words("hakim", "vaidya", "हकीम", "वैद्य")} ${REST}${within(60)}${words("ke paas", "ke saamne", "ke samne", "road", "station", "bus adda", "bus stand", "के पास", "के सामने", "रोड", "स्टेशन", "अड्डे")}`),
    ],
  }),
];
