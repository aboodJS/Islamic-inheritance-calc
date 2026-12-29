import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface SpecialCaseInput {
  scenario: string;
  details: Record<string, unknown>;
}

export interface SpecialCaseOutput {
  handled: boolean;
  ruling?: string;
  requiresScholarReview: boolean;
}

export const SPECIAL_CASE_RULES: Rule<SpecialCaseInput, SpecialCaseOutput>[] = [
  {
    meta: {
      id: "spec-001",
      name: "Pregnant widow / unborn child",
      description: "If a widow is pregnant at the time of death, inheritance shares are calculated accounting for the unborn child once born (live birth).",
      category: "special_case",
      appliesTo: ["spouse", "unborn_child"],
      evidence: [{ source: "Ijma'", reference: "Majority of fuqaha" }],
    },
    category: "special_case",
    evaluate: (_input) => ({
      applicable: true,
      value: true,
      handled: true,
      requiresScholarReview: true,
      ruling: "Pending live birth; shares held in abeyance.",
    }),
  },
  {
    meta: {
      id: "spec-002",
      name: "Missing person (mafqood)",
      description: "A missing heir's share is reserved until their status (alive/dead) is determined.",
      category: "special_case",
      appliesTo: ["all_heirs"],
      evidence: [{ source: "Ijma'", reference: "Majority of fuqaha" }],
    },
    category: "special_case",
    evaluate: (_input) => ({
      applicable: true,
      value: true,
      handled: true,
      requiresScholarReview: true,
      ruling: "Share reserved pending determination of status.",
    }),
  },
  {
    meta: {
      id: "spec-003",
      name: "Simultaneous death (tawafi jami')",
      description: "When two heirs die together and order of death is unknown, neither inherits from the other.",
      category: "special_case",
      appliesTo: ["all_heirs"],
      evidence: [{ source: "Ijma'", reference: "Majority of fuqaha" }],
    },
    category: "special_case",
    evaluate: (_input) => ({
      applicable: true,
      value: true,
      handled: true,
      requiresScholarReview: true,
      ruling: "No mutual inheritance when order of death is unknown.",
    }),
  },
];

export const specialCaseRuleset: RuleMeta[] = SPECIAL_CASE_RULES.map((r) => r.meta);
