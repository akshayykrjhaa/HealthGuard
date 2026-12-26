import type { Rule } from "../../types";
import { indianBodyRules } from "./body";
import { indianCureRules } from "./cures";
import { indianPitchRules } from "./pitch";
import { indianTreatmentRules } from "./treatment";

export const indianRules: readonly Rule[] = [...indianCureRules, ...indianTreatmentRules, ...indianBodyRules, ...indianPitchRules];
