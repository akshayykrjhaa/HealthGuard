import type { TextRange } from "./types";

const SENTENCE_END = /[!?]+|\.(?=\s|$)|\n+|[•|।॥]/g;

/** Run-on text is cut here so that no single "sentence" can make matching slow. */
const MAX_SENTENCE = 400;

function splitLong({ start, end }: TextRange): TextRange[] {
  const count = Math.max(1, Math.ceil((end - start) / MAX_SENTENCE));
  return Array.from({ length: count }, (_, i) => ({
    start: start + i * MAX_SENTENCE,
    end: Math.min(end, start + (i + 1) * MAX_SENTENCE),
  }));
}

export function sentenceRanges(text: string): TextRange[] {
  const ends = [...text.matchAll(SENTENCE_END)].map((match) => match.index + match[0].length);
  const stops = ends.at(-1) === text.length ? ends : [...ends, text.length];
  return stops.flatMap((end, i) => splitLong({ start: i === 0 ? 0 : stops[i - 1], end }));
}

const NEGATIVE = /\b(?:no|not|never|nor|neither|cannot|can't|won't|don't|doesn't|didn't|isn't|aren't|wasn't|without|nothing|none|hasn't|haven't|unable to|rather than)\b/g;
const FALSE_NEGATIVE = /^(?:not (?:just|only|merely|a scam|a joke|a lie|a gimmick)|no (?:more|matter|doubt|wonder|joke|need|fuss|gimmicks?|scam)|never (?:again|fails?|before)|nothing else)/;
const CLAUSE_BREAK = /[,;:()]|\s-\s|\b(?:but|yet|however|because|so that|until|and)\b/;

/** True when a "not"/"never"/"no" earlier in the same clause applies to the claim. */
export function isNegated(beforeMatch: string): boolean {
  for (const match of beforeMatch.matchAll(NEGATIVE)) {
    const rest = beforeMatch.slice(match.index);
    if (FALSE_NEGATIVE.test(rest)) continue;
    if (/\b(?:intended|meant|designed) to\b/.test(rest)) return true;
    if (!CLAUSE_BREAK.test(rest) && rest.length < 90) return true;
  }
  return false;
}

const REPORTED = [
  /\b(?:warn(?:s|ed|ing)?|caution(?:s|ed)?|alert(?:s|ed)?)\b[^.!?\n]{0,60}\b(?:about|against|that|of|to|consumers|people|public)\b/,
  /\bbeware of\b[^.!?\n]{0,40}\b(?:ads?|adverts?|products?|sellers|websites?|anyone|claims?|claiming|promis\w+)\b/,
  /\b(?:be (?:wary|suspicious|sceptical|skeptical) of|watch out for|steer clear of|don't (?:trust|believe|fall for)|do not (?:trust|believe|fall for)|never (?:trust|believe|buy)|avoid (?:anyone|any|products?|sellers?|sites?|websites?))\b/,
  /\b(?:falsely|false(?:ly)? claims?|claim(?:s|ed|ing)? (?:to|that|it|they)|unproven|misleading|fraudulent|bogus|debunked|no (?:good |reliable |scientific )?evidence|is a myth|myth:|fake (?:ads?|cures?|medicines?|products?))\b/,
  /\b(?:is|are) (?:false|untrue|a lie|illegal|not true)\b|\bads? (?:promising|claiming|that (?:promise|claim|say))\b|\b(?:says|according to) the (?:fda|ftc|mhra|asa|asci|nhs|federal|food and drug)\b/,
  /\burg(?:e|es|ed|ing)\b[^.!?\n]{0,50}\bnot to\b|\bfound to contain\b|\bcounterfeit\b|\bhospitali[sz]ed\b/,
  /\b(?:fad diets?|red flags|withdrawn|unproven|fined)\b/,
  /\b(?:callers?|people|someone) posing as\b|\b(?:advertised|marketed|passed off) as (?:a|an)\b|\braided\b/,
  /\b(?:scammers?|fraudsters?|con artists?)\b/,
];

/** "Unlike misleading ads, our drops cure..." is still the seller talking. */
const OWN_PRODUCT =
  /\bour (?:\w+ ){0,3}(?:capsules?|drops|tea|oil|powder|syrup|pills?|tablets?|gummies|patch(?:es)?|formula|supplements?|remed(?:y|ies)|tonic|cream|juice|products?)\b|\bours\b/;

/** True when the sentence describes someone else's claim in order to question it. */
export const isReported = (sentence: string): boolean =>
  !OWN_PRODUCT.test(sentence) && REPORTED.some((pattern) => pattern.test(sentence));

const REGULATOR_ACTION =
  /\b(?:fda|ftc|federal trade commission|food and drug administration|mhra|asci|asa|tga|who|regulators?|trading standards|health (?:ministry|officials|department|canada)|police|court)\b[^.!?\n]{0,60}\b(?:warn\w*|warning letters?|urg\w+|fined?|banned|seized|sued|charged|ruled|said|says|found|ordered)\b/;
const SELLING = /\b(?:order|buy|whatsapp|telegram|shop|add to cart|cash on delivery|free shipping|discount|our (?:capsules?|products?|formula|pills?|tea|oil|supplements?)|call now|dm us|click)\b/;

const ADVICE =
  /\b(?:how to spot|spot (?:a|the) (?:scam|fake)|red flags|health scams?|recall notice|fact[ -]check|consumer (?:watch|alert|warning)|(?:has|have|had|been) (?:withdrawn|recalled|fined|banned)|(?:court|judge|tribunal)\b[^.!?\n]{0,30}\b(?:fined|ruled|found|ordered))\b/;

/** News and warnings about scams quote the same words as the scams themselves. */
export function readsAsReport(text: string): boolean {
  return !OWN_PRODUCT.test(text) && (REGULATOR_ACTION.test(text) || ADVICE.test(text)) && !SELLING.test(text);
}
