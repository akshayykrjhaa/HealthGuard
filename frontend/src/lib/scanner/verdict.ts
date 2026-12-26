import { hasUnjudgedClaimsInHindi, isAboutHealthInHindi, isAnotherTrade, looksHindi } from "./india/context";
import { isAboutHealth, sellsForHealthProblem } from "./lexicon";
import type { Finding, ScanResult, UnclearReason } from "./types";

const MIN_WORDS = 6;
const MIN_ENGLISH_SHARE = 0.12;
const MEDIUM_FAMILIES_FOR_STRONG = 3;
const WEAK_FAMILIES_FOR_SOME = 3;

const COMMON_ENGLISH = new Set(
  "the a an and or but of to in on for with from by at as is are was were be been it its this that these those you your we our us i my me he she they them their his her not no can will may do does have has had if when what who how all any more most your's now today just only than then so up out about after before without into over ask help helps new get".split(" "),
);

const wordsIn = (text: string) => text.match(/\p{L}[\p{L}\p{M}']*/gu) ?? [];

function looksEnglish(words: string[]): boolean {
  const latin = words.filter((word) => /^[a-z']+$/.test(word));
  if (latin.length / words.length < 0.7) return false;
  const common = latin.filter((word) => COMMON_ENGLISH.has(word)).length;
  return common / words.length >= MIN_ENGLISH_SHARE;
}

function reasonToAbstain(text: string): UnclearReason | undefined {
  const words = wordsIn(text);
  if (words.length > 0 && !looksEnglish(words) && !looksHindi(words) && words.length >= 3) return "language";
  if (words.length < MIN_WORDS) return "too-short";
  const isAboutHealthHere = looksHindi(words) ? isAboutHealthInHindi(text) : isAboutHealth(text) || isAboutHealthInHindi(text);
  if (!isAboutHealthHere || isAnotherTrade(text)) return "not-health";
  return undefined;
}

/** Signs of an ordinary, accountable health message. */
const ACCOUNTABLE =
  /\b(?:(?:your|a|their) (?:doctor|gp|pharmacist|physician|nurse|midwife|dentist|optician|care team|healthcare (?:provider|professional))|valid prescription|prescription[ -]only|bring (?:a|your) prescription|not intended to|side effects|clinical (?:trial|study)|(?:funds?|support|cancer|medical) research|participants|registered (?:pharmac\w+|dietitian|charity|nurse)|licen[sc]ed|accredited|charity|donat\w+|appointments?|book (?:a|an|your)|insurance|cover(?:ed|age)?|nhs|public health|vaccines? (?:are|is) (?:free|available|safe)|(?:get|book) (?:your|the|a) (?:\w+ )?(?:vaccine|jab)|screening|balanced|varied diet|(?:always )?read (?:the|all)|use as directed|quitline|helpline|support group|our clinic|cancer cent(?:er|re)|(?:your|an) oncologist|specialist nurses?|risks?|fundrais\w+|your (?:monthly )?gift|(?:is|has) no (?:known )?(?:cure|evidence|treatment)|as directed|donors?|test kits?|physio\w*|therapists?|dietiti?ans?|hygienists?|opticians?|audiologists?|as part of|helps? (?:support|maintain|relieve|protect)|government health cent(?:er|re)s?|anganwadi|ambulance|call 108|diagnostics?|eye testing|yoga|voluntary|depends on|results (?:vary|differ)|dermatologist|jan aushadhi|medical advice)\b/;
/** Phrases that go with a promise, even when no rule recognises the promise itself. */
const PROMISE =
  /\b(?:(?:in|within|after|by) (?:just |only |under |as little as )?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a) (?:minutes?|hours?|days?|weeks?|sessions?|doses?|nights?)|forever|for good|guaranteed?|impossible|\d+% of|for life|ever again|never again|overnight|instantly|no matter (?:how|what)|root cause|outgrow|normally again|speaking normally|discover(?:ed|y)|scientists|testimony|changed my life|every trace|brand new|like new|transform\w*)\b/;

/** What a real medicine or medical device ad has to state. Scam ads leave these out. */
const LABELLED = /\b(?:side effects? (?:can |may |might )?(?:include|are)|do not (?:exceed|use if|take (?:with|if))|not suitable for|valid prescription|prescription[ -]only|temporary relief)\b/;

/** A health ad with no recognised claim is only called clear when it looks accountable and promises nothing. */
/** A lab saying when reports are ready is not promising a result. */
const withoutService = (text: string) => text.replace(/\b(?:reports?|results|delivery|fasting)\b[^.!?\n]{0,20}\b\d+ hours\b/g, " ");

const hasUnjudgedEnglishClaims = (text: string) =>
  PROMISE.test(withoutService(text)) || !ACCOUNTABLE.test(text) || (sellsForHealthProblem(text) && !LABELLED.test(text));

const hasUnjudgedClaims = (text: string) =>
  looksHindi(wordsIn(text)) ? PROMISE.test(text) || hasUnjudgedClaimsInHindi(text) : hasUnjudgedEnglishClaims(text);

const familyCount = (findings: Finding[], severity: Finding["severity"]) =>
  new Set(findings.filter((f) => f.severity === severity).map((f) => f.family)).size;

export function decide(text: string, findings: Finding[], isReport: boolean): ScanResult {
  const strong = familyCount(findings, "strong");
  const medium = familyCount(findings, "medium");
  if (isReport && strong + medium > 0) return { verdict: "unclear", unclearReason: "report", findings };
  if (strong > 0 || medium >= MEDIUM_FAMILIES_FOR_STRONG) return { verdict: "strong", findings };
  if (medium > 0) return { verdict: "some", findings };

  const abstain = reasonToAbstain(text);
  if (abstain) return { verdict: "unclear", unclearReason: abstain, findings };
  if (isReport) return { verdict: "unclear", unclearReason: "report", findings };
  if (familyCount(findings, "weak") >= WEAK_FAMILIES_FOR_SOME) return { verdict: "some", findings };
  if (hasUnjudgedClaims(text)) return { verdict: "unclear", unclearReason: "claims", findings };
  return { verdict: "clear", findings };
}
