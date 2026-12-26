import { REST, oneOf, words } from "./script";

const NAHI = "nahi+n?|nahee|nhi|nai|नहीं|नही";
export const NOT_NEEDED = `(?:ki|की)? ?(?:koi |कोई )?(?:[zj]ar(?:oo|u)rat|naubat|आवश्यकता|जरूरत|नौबत) ?(?:hi |ही |bhi |भी )?(?:${NAHI}|khatam|खत्म)`;

/** Conditions on the Schedule to the 1954 Act, plus others that Indian sellers target. */
export const DISEASE = words(
  "(?:blood )?sugar(?![ -]free)(?= |,|\\?|$)", `diabet${REST}`, "madhumeh", "शुगर", "मधुमेह", `डायब[िी]टीज`, "डायबिटिज",
  "cancers?", "tumou?rs?", "कैंसर", "ट्यूमर", "rasoli", "रसौली", "(?:high )?b\\.?p\\.?", "(?:high )?blood pressure", "high pressure", "बीपी", "ब्लड प्रेशर", "रक्तचाप", "uchch raktchap",
  "heart (?:attack|blockages?|disease|patients?)", "blockages?", "bypass", "हार्ट(?: अटैक| ब्लॉकेज)?", "ब्लॉकेज", "हृदय रोग", "दिल की (?:सारी )?(?:नसें|नलियां|बीमारी)", "dil ki (?:nas\\w*|bimari|nali\\w*)",
  "kidney(?: fail\\w*)?", "creatinine", "gurd[ae]", "किडनी", "गुर्द[ाे]", "क्रिएटिनिन",
  "gathiya", "gathia", "arthritis", "sciatica", "ghutn\\w+", "knee\\w*", "गठिया", "साइटिका", `घुटन${REST}`, "cartilage", "slip disc", "स्लिप डिस्क",
  "dama", "asthma", "saans ki \\w+", "दमा", "अस्थमा", "सांस की (?:तकलीफ|बीमारी)",
  "thyroid", "थायरा?इड", "थायरॉ[इय]ड", "goitre", "safed daag", "safed dag", "white patches", "vitiligo", "leucoderma", "सफेद दाग", "psoriasis", "सोरायसिस",
  "ba[wv]as[ei]+r", "piles", "fissure", "fistula", "bhagandar", "बवासीर", "भगंदर", "पाइल्स", "pathri", "(?:kidney|gall ?bladder) stones?", "पथरी", "hernia", "हर्निया", "hydrocele",
  "mirgi", "epilepsy", "मिर्गी", "lakwa", "lakva", "paralysis", "लकवा", "autism", "ऑटिज्म", "pagalpan", "पागलपन", "depression", "डिप्रेशन",
  "hiv", "aids", "एड्स", "एचआईवी", "syphilis", "hepatitis(?: b| c)?", "हेपेटाइटिस", "cirrhosis", "fatty liver", "liver", "ली?लि?वर", "piliya", "पीलिया", "jaundice", "dengue", "platelets?", "डेंगू", "प्लेटलेट्स?",
  "motiyabind", "cataracts?", "मोतियाबिंद", "glaucoma", "banjhpan", "infertility", "blocked tubes", "बांझपन", "बंद नलि(?:यां|यों)", "prostate", "प्रोस्टेट", "tb", "टीबी", "pcod", "pcos", "पीसीओडी", "ulcers?", "अल्सर",
  "gaa?nth\\w*", "cysts?", "सिस्ट", "band (?:nas\\w*|tubes?)", "(?:बंद |दिल की |सारी )नसें", "bandh tube", "गांठ(?:ें|ों)?", "uric acid", "यूरिक एसिड", "cholesterol", "कोलेस्ट्रॉल", "nas\\w* ki kam[zj]ori", "नसों की कमजोरी", "behra ?pan", "बहरापन", "li[ck]oria", "safed pani", "सफेद पानी", "ल्यूकोरिया", "varicose \\w+", "corona", "covid", "कोरोना", "chikungunya", "चिकनगुनिया", "parkinson\\w*", "alzheimer\\w*", "swine flu", "मंदबुद्धि", "mandbuddhi", "फेफड\\S*", "phephd\\w*",
);

/** Everyday complaints that honest shop products do help with. Only a promise of a lasting cure counts against them. */
export const MINOR_COMPLAINT = words(
  "jod\\w* (?:ke |ka )?dard", "kamar dard", "joint pains?", "जोडों (?:का|के) दर्द", "कमर दर्द", "migraine", "माइग्रेन", "kabz", "कब्ज", "gas", "acidity", "गैस", "एसिडिटी", "eczema", "ec[zj]ima", "एक्जिमा", "daad", "khujli", "दाद", "खुजली", "allergy", "एलर्जी", "sinus", "साइनस", "muha+se", "मुंहासे",
);
export const LASTING_CURE = words("jad+ se(?: hi)? \\w+", "जड से(?: ही)? \\S+", "(?:hamesha|sada) ke liye", "(?:हमेशा|सदा) के लिए", "shartiya", "शर्तिया", "pakka ilaa?j", "पक्का इलाज", "(?:do+ba?a?ra|दोबारा) (?:kabhi |कभी )?(?:nahi+n?|नहीं)", "permanent \\w+");

/** Phrases that promise an end to the condition. */
export const ENDS_IT = words(
  `jad+ se(?: hi)? (?:khat${REST}|gayab|mita${REST}|theek|thik|samapt|door|dur|saaf|nikal${REST}|ukhad${REST}|ilaa?j)`, `जड से(?: ही)? (?:खत्म|खतम|गायब|मिट${REST}|ठीक|समाप्त|दूर|साफ|निकाल${REST}|उखाड${REST}|इलाज)`, "from (?:the |its )?roots?", "root se \\w+",
  `(?:hamesha|sada|zindagi bhar) ke liye (?:\\w+ )?(?:khat${REST}|theek|thik|chh?${REST}|gayab|hat${REST}|band|chala|door|dur|mukt\\w*|alvida)`, `(?:हमेशा|सदा|जिंदगी भर) के लिए (?:${REST} )?(?:खत्म|ठीक|छुट${REST}|गायब|हट${REST}|बंद|चला|दूर|मुक्त${REST}|अलविदा)`,
  "(?:pakk[aie]|shartiya|safal|achook|achuk|gua?rant\\w+|gaurant\\w+|permanent|100%|raamba+n|rambaan) (?:aur \\w+ )?(?:ilaa?j|upchaa?r|dawa\\w*|samadhan|nuskha|solution|treatment)", "(?:पक्का|पक्की|शर्तिया|सफल|अचूक|गारंटीड?|परमानेंट|100%|सौ प्रतिशत|स्थायी|रामबाण) (?:इलाज|उपचार|दवा|औषधि|समाधान|नुस्खा)", "rambaan", "रामबाण",
  "gayab", "गायब", "chh?utkara", "छुटकारा", "मुक्ति", "mukti", `mit ja${REST}`, `मिट जा${REST}`, "khat?tt?a?m ho (?:ja|ga|chuk)\\w*", `खत्म हो (?:जा|ग|चुक)${REST}`, `(?:khatam|khatm) (?:kare|karta|karti|karega|karein)\\w*`, `खत्म (?:करे|करता|करती|करें)${REST}`,
  "(?:do+ba?a?ra|phir|fir) (?:kabhi )?(?:nahi+n?|na)", "(?:दोबारा|फिर) (?:कभी )?(?:नहीं|न)", `(?:log|mareez|marij|patients?|bilkul|poori tarah|puri tarah|purn\\w*) (?:bhi )?(?:theek|thik|swasth)`, "(?:लोग|मरीज|मरीज भी|बिल्कुल|पूरी तरह|पूर्णतः)(?: से)? (?:ठीक|स्वस्थ|पूरी तरह ठीक)",
  `(?:gal|ghul|kat) (?:kar|ke|ja)${REST}`, `(?:गल|घुल|कट) (?:कर|जा)${REST}`, `khul (?:ja|ga)${REST}`, `खुल (?:जा|ग)${REST}`, "opens? \\d+% blockages?", "gone forever", "settled within \\w+", "are getting well", "removes? disease", "never (?:returns?|comes? back)", "goodbye",
  "normal lifetime", "formed again", `(?:samanya|normal) ho (?:ja|ga)${REST}`, `सामान्य हो (?:जा|ग)${REST}`, `(?:theek|thik) kar(?:e|ein|en|ta|ti|te|ega|egi|do|de)?`, `ठीक (?:करे|करें|करता|करती|करेगा|कर दे|होगा|होगी)${REST}`, `saaf (?:kar|ho)${REST}`, `साफ (?:कर|हो)${REST}`, "(?:nahi+n?|nai) laut\\w*", "नहीं लौट\\S*", "alvida", "अलविदा", "se (?:azadi|chh?utti|nijaat)", "से (?:आजादी|छुट्टी|निजात)", "kha+tma", "खात्मा", "(?:sampoorn|sampurn|poora) ilaa?j", "(?:संपूर्ण|पूरा) इलाज", "outgrow the condition", "speak(?:ing)? normally", "चिंता (?:अब )?खत्म", "(?:apne aap|khud) (?:baith|ghul|gal|theek|thik|khul|nikal)\\w*(?: ga\\w+)?", "(?:अपने आप|खुद) (?:बैठ|घुल|गल|ठीक|खुल|निकल)\\S*", "(?:poori tarah|puri tarah) (?:samapt|khatam|gayab|theek)", "पूरी तरह(?: से)? (?:समाप्त|खत्म|गायब|ठीक)", "(?:nahi+n?) milt[ai]", "नहीं मिलत[ाी]", "(?:apni jagah|asli aakar)", "(?:अपनी जगह|असली आकार)", "बच्चों जैसा",
  "चला जाता है", "chala jata hai", "chali jati hai", "चली जाती है",
);

/** Treatment a doctor prescribes. */
export const TREATMENT = words(
  "insulin", "gol[iy]+(?:a+n?|on?)?", "daw[ae]\\w*", "davai?\\w*", "su+[iy]a?n?", "inhalers?", "dialysis", "chemo\\w*", "tablets?", "pills?", "injections?", "medicines?", "machine", "pump", "पंप", "मशीन", "nebuli[sz]er",
  "इंसुलिन", `गोली|गोलि${REST}`, `दवा${REST}`, "सुई", "इनहेलर", "डायलिसिस", "कीमो(?:थेरेपी)?", "इंजेक्शन", "टैबलेट",
);
export const OPERATION = words("operation", "surgery", "bypass", "transplant", "angioplasty", "stent", "dialysis", "chemo\\w*", "ivf", "chee?ra", "laser", "replacement", "biopsy", "physiotherapy", "surgeon", "सर्जन", "बायोप्सी", "स्टेंट", "ऑपरेशन", "आपरेशन", "सर्जरी", "बाईपास", "बायपास", "ट्रांसप्लांट", "एंजियोप्लास्टी", "डायलिसिस", "कीमो(?:थेरेपी)?", "आईवीएफ", "चीरा", "लेजर", "प्रत्यारोपण");

export const REMEDY = words(
  "churna?", "kadha", "kwath", "ark", "tel", "oil", "ras", "syrup", "capsules?", "goli", "powder", "chai", "tea", "drops?", "boo?nd\\w*", "pudiya", "jadi ?buti\\w*", "nuskha", "dawa\\w*", "dawai\\w*", "cream", "lep", "malham", "sachets?", "tonic", "kit", "course", "bhabhut", "prasad", "vaidya?", "hakim", "baba", "herb\\w*", "belt", "bracelet", "medicine",
  "चूर्ण", "काढ[ाे]", "अर्क", "तेल", "रस", "सिरप", "कैप्सूल", "पाउडर", "चाय", "बूंद(?:ें|ों)?", "पुडिया", "जडी[- ]?बूटि?ी?(?:यों|यां)?", "जडी", "भस्म", "अवलेह", "रसायन", "bhasm", "avaleh", "rasayan", "ghee", "घी", "ghol", "घोल", "vati", "वटी", "tablets?", "टैबलेट", "health drink", "dabbe", "डिब्बे", "gummies", "नुस्ख[ाे]", "दवा(?:ई|एं|ओं)?", "औषधि", "क्रीम", "लेप", "मलहम", "टॉनिक", "किट", "कोर्स", "भभूत", "प्रसाद", "वैद्य", "हकीम", "बाबा", "मिश्रण", "पत्तों", "बूटी", "खीर", "शिविर",
);

const NUMBER = "(?:\\d+|ek|do|teen|char|chaar|paanch|panch|chhe|saat|aath|das|kuch|kuchh|chand|dhai|एक|दो|तीन|चार|पांच|छह|सात|आठ|दस|पंद्रह|इक्कीस|कुछ|चंद|ढाई|one|two|three|four|five|six|few)";
const UNIT = "(?:ghant[aeo]n?|din(?:on)?|haft[aeo]n?|mahin[aeo]n?|maah|hours?|days?|weeks?|months?|घंट(?:े|ों|ा)|दिन(?:ों)?|हफ्त(?:े|ों|ा)|सप्ताह|महीन(?:े|ों|ा)|माह)";
export const IN_A_SHORT_TIME = `(?<![\\p{L}\\p{N}])${oneOf(`(?:sirf |bas |मात्र |सिर्फ |केवल )?${NUMBER}[ -](?:hi |ही )?${UNIT} (?:hi |ही )?(?:me+i?n?|mei|के भीतर|के अंदर|में|ke andar|ke bheetar|baad|बाद|se|से|piye|पीने)`, `(?:in|within|by|after) (?:just |only |about )?(?:the )?(?:${NUMBER}|first|second|third) ${UNIT}`)}`;
