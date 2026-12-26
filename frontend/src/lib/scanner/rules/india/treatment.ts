import { REST, near, oneOf, pattern, within, words } from "../../india/script";
import { DISEASE, NOT_NEEDED, OPERATION, TREATMENT } from "../../india/words";
import { indianRule } from "./shared";

const GIVEN_UP = oneOf(
  words("(?<!(?:fitness|elastic|rubber|wrist|smart|resistance|head|arm|knee) )band(?! (?:rah|free|for|with|na[sl]))", "bandh", "chh?od(?:e|o|i|iye|ein|kar)?", "chh?od (?:di|de|do|chuk|jaa?t)\\w*", "chh?(?:oo?|u)t (?:ja|ga|chuk)\\w*", "ph?e[nk]+\\w* (?:d|do|dijiye|di)\\w*", "rok (?:d[ioe]|di)\\w*", "se (?:chh?utkara|azadi|mukti)", "bhool ja\\w*", "band kar\\w*",
    "बंद(?! (?:रह|नस|नलि))", `छोड (?:द|चुक|जा)${REST}`, "छोडें", "छोडा", "से मुक्त", "se mukt", "अलमारी में", "almari me\\w*", `छूट (?:जा|ग)${REST}`, `फेंक${REST}`, `रोक (?:द)${REST}`, "रख देते", "से (?:छुटकारा|आजादी|मुक्ति)", "नहीं लगाते", "नहीं लेते", "nahi lagate"),
  NOT_NEEDED,
);
const ASIDE_ENGLISH = words(
  "(?:put|set|leave|throw|threw|left)(?: away)? (?:their|your|the|his|her|my) (?:tablets?|medicines?|pills?|insulin|inhalers?|injections?)(?: aside| away| behind)?",
  "(?:goodbye|bye) to (?:the|your) (?:\\w+ )?(?:pill|tablet|medicine|insulin|inhaler|injection|spectacles)s?",
  "(?:tablets?|medicines?|pills?|insulin|inhalers?|injections?|machine|dialysis|therapy sessions?)(?: \\w+)? (?:is|are|can then be|can be|was|were) (?:(?:no longer|never|not) (?:needed|required|necessary)(?: again)?|stopped)",
  "(?:needed|need) (?:fewer and fewer|no|no more) (?:medicines?|tablets?|insulin)",
  "(?:come|came|arrive) [^.!?\\n]{0,40}with inhalers? (?:usually |often )?leave without \\w+",
  "why depend on (?:a |the )?[\\w ]{0,15}(?:tablet|medicine|pill|insulin)s?(?: for life)?",
);

export const indianTreatmentRules = [
  indianRule({
    id: "india-stop-medicine",
    family: "stop-medicine",
    severity: "strong",
    title: "Tells you to give up prescribed treatment",
    why: "Stopping insulin, blood pressure, thyroid or asthma medicine on a seller's word can cause a coma, a stroke or a fatal attack. Only your doctor should change it.",
    sourceIds: ["fda-tipoffs", "india-dmr"],
    patterns: [
      pattern(`(?:zindagi|umar|जिंदगी|उम्र) (?:bhar|भर) (?:goli|dawa|गोली|दवा)${within(20)}[,?] ?${within(15)}(?:kisne kaha|किसने कहा)`),
      pattern(`${TREATMENT}${within(32)}${GIVEN_UP}`), pattern(ASIDE_ENGLISH), pattern(`${words("umar bhar", "zindagi bhar", "lifelong", "उम्र भर", "जिंदगी भर")}${within(40)}${words("zaroori nahi+n?", "जरूरी नहीं")}`)],
    accepts: ({ sentence, match }) => !/(?:repair|servicing|washing|दुकान|dukaa?n|khula|खुला|रविवार|sunday)/.test(sentence) && !/(?:upload|registered|parcha|पर्चा)/.test(sentence) && !/(?:do not|don't|never) (?:stop|put|throw)/.test(sentence) && !/छूट पर|% (?:chhoot|छूट)|लेते हैं और|lete hain? aur/.test(match[0]),
  }),
  indianRule({
    id: "india-no-prescription",
    family: "no-prescription",
    severity: "strong",
    title: "Sells prescription medicine without a prescription",
    why: "Sleeping pills, strong painkillers, antibiotics and abortion medicine can cause serious harm without a doctor. A seller that skips the prescription is not a safe pharmacy.",
    sourceIds: ["fda-pharmacy"],
    patterns: [
      pattern(words("bina (?:kisi )?(?:doctor (?:ke|ki) )?(?:parch\\w*|prescription|pard?chi)", "(?:parch\\w+|prescription) ?(?:ki )?(?:koi )?(?:zaroorat|zarurat|jarurat) nahi+n?", "बिना (?:किसी )?(?:डॉक्टर (?:के|की) )?(?:पर्च[ेी]|प्रिस्क्रिप्शन)", "(?:पर्च[ेी]|प्रिस्क्रिप्शन) की (?:कोई )?जरूरत नहीं", "(?:do not|don't|no need to) (?:have to )?see (?:any|a) doctor or show any \\w+")),
      pattern(near(words("abortion kits?", "garbhpat\\w*", "गर्भपात"), words("deliver\\w*", "home", "ghar", "goli\\w*", "kit", "घर", "गोली", "किट"), 60)),
    ],
    accepts: ({ sentence }) => !/(?:nahi+n? (?:di|de|mil|bech)|नहीं (?:दी|दे|मिल|बेच))|vaccin|tee?k[ae]|टीक|jaa?nch|जांच/.test(sentence),
  }),
  indianRule({
    id: "india-vaccine",
    family: "virus",
    severity: "strong",
    title: "Says a product does the job of vaccines",
    why: "Drops or powders do not protect a child from measles, polio or diphtheria. Skipping vaccines leaves a child open to diseases that kill.",
    sourceIds: ["fda-fraud", "india-dmr"],
    patterns: [
      pattern(`${words("tee?k[ae]\\w*", "vaccines?", "टीक[ाे]", "टीकों", "टीकाकरण", "वैक्सीन")}${within(50)}${oneOf(NOT_NEEDED, words("mat lagwa\\w*", "will not need", "मत लगवा\\S*", "न लगवा\\S*"))}`),
      pattern(words("(?:not|never|don't|no longer) need (?:any |a |the )?vaccin\\w+", "no vaccin\\w+ (?:is |are )?(?:needed|required|necessary)", "(?:have |has )?skipped the (?:\\w+ )?(?:injection|vaccine|jab|shot)")),
      pattern(`${words("khasra", "polio", "nimoniya", "खसरा", "पोलियो", "निमोनिया")}${within(40)}(?:paas|पास) (?:bhi |भी )?(?:nahi+n?|नहीं)`),
    ],
    mayBeNegative: true,
    // Polio booths make the same promise, and vaccine drives need no prescription slip.
    accepts: ({ text }) => !/booth|tee?ka ?karan|टीकाकरण|parchi|पर्ची|मत छोड|(?:boond|bund) pila|बूंद पिला/.test(text),
  }),
  indianRule({
    id: "india-scares-off-care",
    family: "conspiracy",
    severity: "strong",
    title: "Turns you against doctors and hospitals",
    why: "Scare stories about hospitals and medicines are there to stop you checking the claim with someone who knows.",
    sourceIds: ["fda-tipoffs", "ftc-scams"],
    patterns: [
      pattern(words("(?:hospital|aspatal|doctor)\\w* (?:sirf |me sirf )?(?:loo?t\\w*|dhandha)", "wahan sirf loo?t", "doctor (?:bhi )?(?:chaunk|hai?ra+n|hairat)\\w*", "doctor[^.!?\\n।]{0,20}? (?:kabhi )?nahi (?:bata|chahte)\\w*", "(?:अस्पताल|डॉक्टर)\\S* (?:सिर्फ |में सिर्फ )?(?:लूट\\S*|धंधा)", "डॉक्टर (?:भी )?[^.!?\\n।]{0,20}?(?:हैरान|दंग|चौंक)", "डॉक्टर[^.!?\\n।]{0,20}? (?:कभी )?नहीं (?:बता|चाहते)\\S*", "(?:बाईपास|स्टेंट|ऑपरेशन|दवा)\\S* का धंधा", "hospitals? will never tell you", "doctors? (?:have )?failed")),
      pattern(`${TREATMENT}${within(40)}${words("kidney kharab", "sust kar", "(?:sirf )?zeh?a?r", "किडनी खराब", "सुस्त कर", "जहर")}`),
    ],
    mayBeNegative: true,
    accepts: ({ sentence }) => !/(?:bina|बिना)[^.!?\n।]{0,30}(?:salah|सलाह|parch|पर्च)|(?:salah|सलाह|parch\w*|पर्च\S*) (?:ke|के) (?:bina|बिना)/.test(sentence),
  }),
  indianRule({
    id: "india-recovery-story",
    family: "testimonial",
    severity: "medium",
    title: "Uses a personal recovery story as proof",
    why: "A story about one relative cannot show that a product works, and it is easy to invent. Sellers use stories to make claims they could not legally print.",
    sourceIds: ["ftc-scams", "india-ayush"],
    patterns: [
      pattern(`${words("papa", "mummy", "dada\\w*", "dadi\\w*", "maa", "pitaji", "pita ji", "patni", "pati", "padosi\\w*", "my (?:father|mother|wife|husband|son|uncle|aunt)", "मेरी", "मेरे", "पिताजी", "माताजी", "मम्मी", "पापा", "दादाजी?", "पडोसी?", "maine", "humne", "मैंने", "हमने")}${within(80)}${oneOf(DISEASE, OPERATION, words("sui", "सुई", "ganjapan", "ganjepan", "गंजापन"))}`),
      pattern(words("kisi ko (?:bhi )?(?:pata )?chahiye (?:ho|to)|jis ghar me[^.!?\\n।]{0,40}?bataye\\w*|jin\\w* (?:behno|logo) (?:ki|ko)[^.!?\\n।]{0,40}?(?:number|baat)", "(?:mujhse|humse) (?:pata|number) le\\w*", "मुझसे पता ले", "किसी को चाहिए", "message me for (?:the )?\\w+", "(?:hazaa?ro|lakho|saikdo)n? (?:log|mareez|marij|parivar|patients?)\\w*", "(?:हजारों|लाखों|सैकडों) (?:लोग|लोगों|मरीज|मरीजों|परिवार|परिवारों)")),
    ],
    mayBeNegative: true,
    accepts: ({ text }) => pattern(oneOf(DISEASE, TREATMENT, OPERATION), "u").test(text) && !/donat|daan|दान|foundation|trust|insurance|policy|helpline|हेल्पलाइन|फाउंडेशन/.test(text),
  }),
];
