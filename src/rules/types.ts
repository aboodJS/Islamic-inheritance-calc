export type EvidenceSource = "Quran" | "Sunnah" | "Ijma'" | "Qiyas";

export interface RuleEvidence {
  source: EvidenceSource;
  reference: string;
  note?: string;
}

export interface RuleMeta {
  id: string;
  name: string;
  description: string;
  evidence: RuleEvidence[];
  appliesTo: string[];
  exceptions?: string[];
}

export interface RuleResult<T = unknown> {
  applicable: boolean;
  value?: T;
  reason?: string;
  evidence?: RuleEvidence[];
}

export type RuleCategory =
  | "eligibility"
  | "exclusion"
  | "prescribed_share"
  | "residuary"
  | "estate_calculation"
  | "distribution"
  | "special_case";

export interface Rule<TInput, TOutput = unknown> {
  meta: RuleMeta;
  category: RuleCategory;
  evaluate: (input: TInput) => RuleResult<TOutput>;
}

export interface Ruleset {
  version: string;
  name: string;
  description: string;
  categories: RuleCategory[];
  rules: Rule<unknown, unknown>[];
}
