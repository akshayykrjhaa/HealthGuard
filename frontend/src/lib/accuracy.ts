/**
 * Results on tests/corpus/blind.json. Measured when the rules were finished and again after review fixes;
 * only totals were looked at, never the individual ads. A test keeps these figures in step.
 */
export const BLIND_TEST = {
  deceptive: { total: 70, warned: 39, declined: 31, wrong: 0 },
  honest: { total: 68, clear: 38, declined: 29, wrong: 1 },
} as const;
