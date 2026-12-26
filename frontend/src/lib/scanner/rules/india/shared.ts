import { isDeniedInHindi, isWarningInHindi } from "../../india/context";
import type { MatchContext, Rule } from "../../types";

type IndianRule = Omit<Rule, "accepts" | "ignoresNegation"> & {
  accepts?: (context: MatchContext) => boolean;
  /** For claims that are themselves worded as a "no", such as "no vaccine needed". */
  mayBeNegative?: boolean;
};

/** Every Indian rule skips sentences that deny the claim or warn about it. */
export const indianRule = ({ accepts, mayBeNegative = false, ...rule }: IndianRule): Rule => ({
  ...rule,
  accepts: (context) =>
    !isWarningInHindi(context.sentence) &&
    (mayBeNegative || !isDeniedInHindi(context.sentence)) &&
    (accepts?.(context) ?? true),
});
