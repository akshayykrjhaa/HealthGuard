import { isNegated, isReported, readsAsReport, sentenceRanges } from "./context";
import { readsAsNews } from "./india/context";
import { normalize, type NormalizedText } from "./normalize";
import { RULES } from "./rules";
import { sourcesFor } from "./sources";
import type { Finding, Rule, ScanResult, TextRange } from "./types";
import { decide } from "./verdict";

export type { Finding, ScanResult, Severity, Source, UnclearReason, Verdict } from "./types";

const RANK = { strong: 0, medium: 1, weak: 2 } as const;

const DISGUISE = {
  ruleId: "disguised-words",
  family: "disguise",
  severity: "medium",
  title: "Spells a word oddly to slip past ad filters",
  why: "Sellers break up words like this so that ad platforms do not catch a banned claim.",
} as const;

function toFinding(rule: Rule, original: string, source: NormalizedText, from: number, to: number): Finding {
  const start = source.starts[from];
  const end = source.ends[to - 1];
  return {
    ruleId: rule.id,
    family: rule.family,
    severity: rule.severity,
    title: rule.title,
    why: rule.why,
    quote: original.slice(start, end),
    sources: sourcesFor(rule.sourceIds),
    start,
    end,
  };
}

/** Returns the first match that survives the context checks; one quote per rule is enough evidence. */
function applyRule(rule: Rule, original: string, source: NormalizedText, sentences: TextRange[]): Finding | undefined {
  const { text } = source;
  for (const pattern of rule.patterns) {
    let sentenceIndex = 0;
    for (const match of text.matchAll(pattern)) {
      while (sentences[sentenceIndex].end <= match.index) sentenceIndex += 1;
      const range = sentences[sentenceIndex];
      const end = match.index + match[0].length;
      const sentence = text.slice(range.start, Math.max(range.end, end));
      if (isReported(sentence)) continue;
      if (!rule.ignoresNegation && isNegated(text.slice(range.start, match.index))) continue;
      if (rule.accepts && !rule.accepts({ text, sentence, match })) continue;
      return toFinding(rule, original, source, match.index, end);
    }
  }
  return undefined;
}

const overlaps = (a: TextRange, b: TextRange) => a.start < b.end && b.start < a.end;

/** Keeps the most serious finding where several of one family cover the same words. */
function removeDuplicates(findings: Finding[]): Finding[] {
  const ordered = [...findings].sort((a, b) => RANK[a.severity] - RANK[b.severity] || a.start - b.start);
  return ordered.reduce<Finding[]>((kept, finding) => {
    const repeated = kept.some((k) => k.ruleId === finding.ruleId || (k.family === finding.family && overlaps(k, finding)));
    return repeated ? kept : [...kept, finding];
  }, []);
}

/** "Mentions a serious condition" adds nothing once a serious claim is marked, and never changes that verdict. */
function dropRedundant(findings: Finding[]): Finding[] {
  const hasStrong = findings.some((f) => f.severity === "strong");
  return hasStrong ? findings.filter((f) => f.family !== "serious-sale") : findings;
}

function disguiseFindings(original: string, source: NormalizedText): Finding[] {
  return source.disguised.map(({ start, end }) => ({
    ...DISGUISE,
    quote: original.slice(start, end),
    sources: sourcesFor(["fda-fraud"]),
    start,
    end,
  }));
}

export function scanAd(original: string): ScanResult {
  const source = normalize(original);
  const sentences = sentenceRanges(source.text);
  const matches = RULES.map((rule) => applyRule(rule, original, source, sentences)).filter((f) => f !== undefined);
  const findings = dropRedundant(removeDuplicates([...matches, ...disguiseFindings(original, source)]));
  return decide(source.text, findings, readsAsReport(source.text) || readsAsNews(source.text));
}
