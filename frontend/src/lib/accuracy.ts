/**
 * Results on the ads in tests/corpus/blind.json and tests/corpus/india-blind.json. Only totals were looked at,
 * never the individual ads. A test keeps these figures in step.
 */
export interface BlindResult {
  deceptive: { total: number; warned: number; declined: number; wrong: number };
  honest: { total: number; clear: number; declined: number; wrong: number };
}

export const BLIND_TESTS = {
  india: {
    deceptive: { total: 75, warned: 52, declined: 20, wrong: 3 },
    honest: { total: 90, clear: 45, declined: 41, wrong: 4 },
  },
  abroad: {
    deceptive: { total: 70, warned: 44, declined: 26, wrong: 0 },
    honest: { total: 68, clear: 41, declined: 26, wrong: 1 },
  },
} as const satisfies Record<string, BlindResult>;
