import type { HeirRelationship, HeirGender, HeirStatus, HeirPresence } from "../models/heirs.ts";
import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface EligibilityInput {
  relationship: HeirRelationship;
  gender: HeirGender;
  status: HeirStatus;
  presence: HeirPresence;
  isFetus: boolean;
  isMissing: boolean;
}

export interface EligibilityOutput {
  eligible: boolean;
  disqualifyingReason?: string;
}

export const ELIGIBILITY_RULES: Rule<EligibilityInput, EligibilityOutput>[] = [
  {
    meta: {
      id: "elig-001",
      name: "Muslim heir requirement",
      description: "An heir must be Muslim to inherit from a deceased Muslim.",
      category: "eligibility",
      appliesTo: ["all_heirs"],
      evidence: [
        {
          source: "Sunnah",
          reference: "Sahih al-Bukhari, Sahih Muslim",
          note: "No inheritance between a Muslim and a non-Muslim.",
        },
      ],
    },
    category: "eligibility",
    evaluate: (_input) => ({
      applicable: true,
      value: true,
      reason: "Base eligibility rule; religious status verified at application layer.",
      evidence: [{ source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" }],
    }),
  },
  {
    meta: {
      id: "elig-002",
      name: "Living and present requirement",
      description: "An heir must be alive and present at the time of death.",
      category: "eligibility",
      appliesTo: ["all_heirs"],
      evidence: [
        { source: "Quran", reference: "Surah An-Nisa 4:7-12" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "eligibility",
    evaluate: (input) => {
      const eligible = input.status === "alive" && input.presence === "present";
      return {
        applicable: true,
        value: eligible,
        reason: eligible
          ? undefined
          : `Heir is ${input.status} and ${input.presence}.`,
        evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:7-12" }],
      };
    },
  },
  {
    meta: {
      id: "elig-003",
      name: "Slave heir disqualification",
      description: "A slave cannot inherit while in bondage.",
      category: "eligibility",
      appliesTo: ["all_heirs"],
      evidence: [
        { source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "eligibility",
    evaluate: (_input) => ({
      applicable: true,
      value: true,
      reason: "Freedom status verified at application layer.",
    }),
  },
];

export const eligibilityRuleset: RuleMeta[] = ELIGIBILITY_RULES.map((r) => r.meta);
