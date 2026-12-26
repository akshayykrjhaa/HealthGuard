import type { Finding, Severity } from "./scanner";

export interface Segment {
  text: string;
  severity?: Severity;
  /** Numbers of the notes that start here. */
  notes: number[];
}

const RANK: Record<Severity, number> = { strong: 0, medium: 1, weak: 2 };

/** Cuts the ad into plain and marked pieces. Overlapping findings share a piece and take the most serious colour. */
export function markText(text: string, findings: readonly Finding[]): Segment[] {
  const edges = [...new Set([0, text.length, ...findings.flatMap((f) => [f.start, f.end])])].sort((a, b) => a - b);
  return edges.slice(0, -1).map((start, i) => {
    const covering = findings.filter((f) => f.start <= start && f.end > start);
    const severity = covering.map((f) => f.severity).sort((a, b) => RANK[a] - RANK[b])[0];
    const notes = findings.flatMap((f, index) => (f.start === start ? [index + 1] : []));
    return { text: text.slice(start, edges[i + 1]), severity, notes };
  });
}
