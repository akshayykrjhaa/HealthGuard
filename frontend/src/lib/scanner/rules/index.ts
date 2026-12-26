import type { Rule } from "../types";
import { bodyRules } from "./body";
import { cureRules } from "./cures";
import { indianRules } from "./india";
import { medicineRules } from "./medicine";
import { pitchRules } from "./pitch";
import { weightRules } from "./weight";

export const RULES: readonly Rule[] = [...cureRules, ...medicineRules, ...weightRules, ...bodyRules, ...pitchRules, ...indianRules];
