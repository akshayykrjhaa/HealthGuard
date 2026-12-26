import type { MatchContext } from "../types";
import { defineRules, gap, rx } from "./shared";

const UNIT = "(?:lbs?|pounds?|kgs?|kilos?|kilograms?|stones?)";
const NUMBER = "(?:(?<!\\d)\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty)";
const LOSE = "\\b(?:los(?:e|es|ing|t)|drop(?:s|ped|ping)?|shed(?:s|ding)?|melt(?:s|ed)?(?: away| off)?|burn(?:s|ed)?(?: off)?|reduc(?:e|es|ed)|down)\\b";
const WORD_NUMBERS: Record<string, number> = {
  a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30,
};
const POUNDS_PER_KG = 2.205;
const POUNDS_PER_STONE = 14;
/** FTC: losing more than three pounds a week for over four weeks is not a safe claim. */
const MAX_SAFE_POUNDS_PER_WEEK = 3;
const MIN_ONGOING_POUNDS = 4;
/** A few pounds of water can go in one week, so a small one-off loss is not proof of a false claim. */
const MIN_ONE_OFF_POUNDS = 8;
const WEIGHT = /\b(?:weight|fat|slim(?:s|mer|ming)?|pounds|lbs?|kgs?|kilos?|belly|obes\w+|inches|(?:dress|trouser|jean|pant) sizes?|sugar|diabet\w+)\b/;

const toNumber = (value: string) => WORD_NUMBERS[value] ?? Number(value);

function toPounds(amount: number, unit: string): number {
  if (unit.startsWith("k")) return amount * POUNDS_PER_KG;
  if (unit.startsWith("st")) return amount * POUNDS_PER_STONE;
  return amount;
}

function toWeeks(amount: number, unit: string): number {
  if (unit.startsWith("day") || unit.startsWith("night")) return amount / 7;
  if (unit.startsWith("month")) return amount * 4.35;
  return amount;
}

function isTooFast({ match }: MatchContext): boolean {
  const { amount, unit, time, period } = match.groups ?? {};
  if (!amount || !unit || !period) return false;
  const pounds = toPounds(toNumber(amount), unit);
  const weeks = toWeeks(time ? toNumber(time) : 1, period);
  const isOngoing = /\b(?:a|per|every|each) (?:day|week|month)$/.test(match[0]) && !/\bin a \w+$/.test(match[0]);
  return weeks > 0 && pounds >= (isOngoing ? MIN_ONGOING_POUNDS : MIN_ONE_OFF_POUNDS) && pounds / weeks > MAX_SAFE_POUNDS_PER_WEEK;
}

const mentionsWeight = ({ sentence, text, match }: MatchContext) =>
  WEIGHT.test(sentence) || WEIGHT.test(text.slice(Math.max(0, match.index - 120), match.index + match[0].length + 120));
const isKnownFatBlocker = (text: string) => /\b(?:orlistat|alli|xenical)\b/.test(text);
const isSurgical = (text: string) => /\b(?:surg\w+|bariatric|liposuction|gastric)\b/.test(text);

const AMOUNT = `(?<amount>${NUMBER})\\+?[ -]?(?<unit>${UNIT})\\b`;
const PERIOD = `\\b(?:in|within|by|over|per|every|each|a|after)\\b (?:just |only |under |the first |as little as |less than )*(?:(?<time>${NUMBER}|a)[ -])?(?<period>days?|nights?|weeks?|months?)\\b`;

export const weightRules = defineRules([
  {
    id: "weight-too-fast",
    family: "weight-speed",
    severity: "strong",
    title: "Promises weight loss at an unsafe speed",
    why: "This works out at more than three pounds (1.4 kg) a week. The FDA gives 'Lose 30 pounds in 30 days' as an example of a false quick fix, and the FTC says no product makes that pace safe for more than four weeks.",
    sourceIds: ["ftc-gutcheck", "fda-tipoffs"],
    patterns: [rx(`${LOSE}${gap(25)}${AMOUNT}${gap(30)}${PERIOD}`), rx(`${AMOUNT} (?:lighter|gone|down|weight loss|loss)${gap(12)}${PERIOD}`)],
    accepts: (context) => isTooFast(context) && !isSurgical(context.text),
  },
  {
    id: "weight-no-effort",
    family: "weight-effort",
    severity: "strong",
    title: "Weight loss with no change to food or exercise",
    why: "The FTC says any product that claims substantial weight loss without diet or exercise is making a false claim.",
    sourceIds: ["ftc-gutcheck"],
    patterns: [
      rx(`\\b(?:without|no|zero|skip the|forget(?: about)?|never) (?:any |need (?:for|to) |strict |hard |boring |painful |changing (?:your )?|having to |more )*(?:diet(?:s|ing)?|exercis(?:e|es|ing)|gym|workouts?|working out)\\b`),
      rx("\\b(?:eat(?:ing)?|keep eating) (?:what|whatever|anything|everything|all|as much as)(?: the foods?| food| that)? (?:you|they|i|we) (?:want|like|love)\\b"),
      rx("\\b(?:drop|lose)\\b" + gap(8) + "\\b(?:a|\\d+|two|three|four|five|six) (?:dress|jean|trouser|pant|clothes) sizes?\\b" + gap(12) + "\\b(?:in|within|by)\\b" + gap(10) + "\\b(?:days?|weeks?|weekend|tomorrow|\\w+day)\\b"),
      rx("\\b(?:lose|melts?|burns?|drops?|shed)\\b" + gap(30) + "\\b(?:while|as) you sleep\\b"),
    ],
    accepts: (context) => mentionsWeight(context) && !isSurgical(context.text) && !/\b(?:contract|membership|joining fee)\b/.test(context.sentence),
    ignoresNegation: true,
  },
  {
    id: "weight-other",
    family: "weight-claim",
    severity: "medium",
    title: "Weight loss claim that does not hold up",
    why: "Permanent loss, blocked fat or calories, and slimming by wearing or rubbing something on are on the FTC's list of false weight loss claims.",
    sourceIds: ["ftc-gutcheck"],
    patterns: [
      rx(`\\bpermanent(?:ly)? (?:${gap(12)})(?:weight loss|los(?:e|ing) weight|slim|fat loss)\\b`),
      rx("\\b(?:lose (?:the )?weight|weight loss|slim)" + gap(15) + "\\b(?:permanently|forever|for good)\\b"),
      rx(`\\b(?:lost|lose|shed)\\b${gap(12)}\\b(?:[2-9]\\d|1[5-9]|\\d{3}) ?${UNIT}\\b${gap(25)}\\b(?:gummies|gummy|tea|drops|capsules|pills|patch(?:es)?|powder|coffee|shake)\\b`),
      rx("\\b\\d+ ?(?:kgs?|lbs?|pounds|kilos) (?:of )?(?:pure |lean )?muscle in\\b"),
      rx("\\bblocks?\\b" + gap(20) + "\\b(?:carbs?|calories|fat|absorption)\\b"),
      rx("\\b(?:patch(?:es)?|belts?|creams?|gels?|rings?|bracelets?|stickers?|earrings?|insoles?|magnets?)\\b" + gap(45) + "\\b(?:los(?:e|es|ing) (?:weight|fat)|weight loss|slim(?:s|ming)?|melts? (?:away )?(?:belly )?fat|burns? fat)\\b"),
      rx("\\b(?:slimming|weight loss|fat burning) (?:patch(?:es)?|belts?|creams?|gels?|rings?|bracelets?|stickers?|earrings?|insoles?)\\b"),
      rx("\\b(?:melts?|dissolves?|zaps?|flush(?:es)?|incinerates?|torch(?:es)?)\\b" + gap(20) + "\\b(?:belly |body |stubborn |unwanted )?(?:fat|pounds|kilos)\\b"),
      rx("\\b(?:drop|lose)\\b" + gap(8) + "\\b(?:\\d+|two|three|four|five) (?:dress sizes?|inches)\\b" + gap(20) + "\\b(?:days?|weeks?|overnight)\\b"),
    ],
    accepts: (context) => !isKnownFatBlocker(context.text) && !isSurgical(context.text),
  },
]);
