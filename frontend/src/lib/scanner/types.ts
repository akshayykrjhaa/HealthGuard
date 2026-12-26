export type Severity = "strong" | "medium" | "weak";
export type Verdict = "strong" | "some" | "clear" | "unclear";
export type UnclearReason = "too-short" | "language" | "not-health" | "report" | "claims";

export interface Source {
  id: string;
  publisher: string;
  title: string;
  url: string;
}

export interface TextRange {
  start: number;
  end: number;
}

/** What a rule may look at when deciding whether a pattern match really counts. */
export interface MatchContext {
  text: string;
  sentence: string;
  match: RegExpExecArray;
}

export interface Rule {
  id: string;
  /** Rules in one family describe the same problem; only the most serious is kept per phrase. */
  family: string;
  severity: Severity;
  title: string;
  why: string;
  sourceIds: readonly string[];
  patterns: readonly RegExp[];
  /** Extra condition. Return false to discard the match. */
  accepts?: (context: MatchContext) => boolean;
  /** Set for phrases that contain their own negative, such as "no prescription needed". */
  ignoresNegation?: boolean;
}

export interface Finding extends TextRange {
  ruleId: string;
  family: string;
  severity: Severity;
  title: string;
  why: string;
  quote: string;
  sources: Source[];
}

export interface ScanResult {
  verdict: Verdict;
  unclearReason?: UnclearReason;
  findings: Finding[];
}
