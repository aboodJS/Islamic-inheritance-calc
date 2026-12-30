export type {
  EvidenceSource,
  RuleEvidence,
  RuleMeta,
  RuleResult,
  RuleCategory,
  Rule,
  Ruleset,
} from "./types.ts";

export type {
  EligibilityInput,
  EligibilityOutput,
} from "./eligibility.ts";
export {
  ELIGIBILITY_RULES,
  eligibilityRuleset,
} from "./eligibility.ts";

export type {
  ExclusionInput,
  ExclusionOutput,
} from "./exclusion.ts";
export {
  EXCLUSION_RULES,
  exclusionRuleset,
} from "./exclusion.ts";

export type {
  PrescribedShareInput,
  PrescribedShareOutput,
} from "./prescribed_share.ts";
export {
  PRESCRIBED_SHARE_RULES,
  prescribedShareRuleset,
} from "./prescribed_share.ts";

export type {
  ResiduaryInput,
  ResiduaryOutput,
} from "./residuary.ts";
export {
  RESIDUARY_RULES,
  residuaryRuleset,
} from "./residuary.ts";

export type {
  EstateCalculationInput,
  EstateCalculationOutput,
} from "./estate_calculation.ts";
export {
  ESTATE_CALCULATION_RULES,
  estateCalculationRuleset,
} from "./estate_calculation.ts";

export type {
  DistributionInput,
  DistributionOutput,
} from "./distribution.ts";
export {
  DISTRIBUTION_RULES,
  distributionRuleset,
} from "./distribution.ts";

export type {
  SpecialCaseInput,
  SpecialCaseOutput,
} from "./special_case.ts";
export {
  SPECIAL_CASE_RULES,
  specialCaseRuleset,
} from "./special_case.ts";

export const ALL_RULE_CATEGORIES: RuleCategory[] = [
  "eligibility",
  "exclusion",
  "prescribed_share",
  "residuary",
  "estate_calculation",
  "distribution",
  "special_case",
];

export const ALL_RULES = [
  ...ELIGIBILITY_RULES,
  ...EXCLUSION_RULES,
  ...PRESCRIBED_SHARE_RULES,
  ...RESIDUARY_RULES,
  ...ESTATE_CALCULATION_RULES,
  ...DISTRIBUTION_RULES,
  ...SPECIAL_CASE_RULES,
];

export function buildRuleset(version: string): Ruleset {
  return {
    version,
    name: "Islamic Inheritance Ruleset (Faraid)",
    description: "Modular structural framework for faraid computation; each rule references Quran, Sunnah, and/or Ijma' evidence.",
    categories: ALL_RULE_CATEGORIES,
    rules: ALL_RULES,
  };
}
