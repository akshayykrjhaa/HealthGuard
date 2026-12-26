import type { Rule } from "../types";

/** Up to n characters without leaving the sentence. Bounded so matching stays fast. */
export const gap = (n: number) => `[^.!?\\n]{0,${n}}?`;
export const rx = (source: string) => new RegExp(source, "g");
export const defineRules = <const T extends readonly Rule[]>(rules: T): T => rules;
