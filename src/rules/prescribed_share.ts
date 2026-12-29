import type { HeirRelationship, HeirGender } from "../models/heirs.ts";
import type { Fraction } from "../models/heirs.ts";
import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface PrescribedShareInput {
  relationship: HeirRelationship;
  gender: HeirGender;
  hasDescendant: boolean;
  hasAscendant: boolean;
  spousePresent: boolean;
  fullSisterOnly: boolean;
  paternalSisterOnly: boolean;
  daughterCount: number;
  sonCount: number;
}

export interface PrescribedShareOutput {
  share?: Fraction;
  hasPrescribedShare: boolean;
  reason?: string;
}

export const PRESCRIBED_SHARE_RULES: Rule<PrescribedShareInput, PrescribedShareOutput>[] = [
  {
    meta: {
      id: "share-001",
      name: "Husband's prescribed share",
      description: "Husband receives 1/2 if no descendant, 1/4 if there is a descendant.",
      category: "prescribed_share",
      appliesTo: ["spouse"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:12" }],
    },
    category: "prescribed_share",
    evaluate: (input) => {
      if (input.relationship !== "spouse" || input.gender !== "male") {
        return { applicable: false, hasPrescribedShare: false };
      }
      const share = input.hasDescendant ? { numerator: 1, denominator: 4 } : { numerator: 1, denominator: 2 };
      return { applicable: true, hasPrescribedShare: true, share, evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:12" }] };
    },
  },
  {
    meta: {
      id: "share-002",
      name: "Wife's prescribed share",
      description: "Wife receives 1/4 if no descendant, 1/8 if there is a descendant.",
      category: "prescribed_share",
      appliesTo: ["spouse"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:12" }],
    },
    category: "prescribed_share",
    evaluate: (input) => {
      if (input.relationship !== "spouse" || input.gender !== "female") {
        return { applicable: false, hasPrescribedShare: false };
      }
      const share = input.hasDescendant ? { numerator: 1, denominator: 8 } : { numerator: 1, denominator: 4 };
      return { applicable: true, hasPrescribedShare: true, share, evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:12" }] };
    },
  },
  {
    meta: {
      id: "share-003",
      name: "Daughter's prescribed share",
      description: "Single daughter receives 1/2; two or more daughters receive 2/3 collectively.",
      category: "prescribed_share",
      appliesTo: ["daughter"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }],
    },
    category: "prescribed_share",
    evaluate: (input) => {
      if (input.relationship !== "daughter") return { applicable: false, hasPrescribedShare: false };
      if (input.sonCount > 0) return { applicable: true, hasPrescribedShare: false, reason: "Converts to residuary alongside son." };
      const share = input.daughterCount === 1 ? { numerator: 1, denominator: 2 } : { numerator: 2, denominator: 3 };
      return { applicable: true, hasPrescribedShare: true, share, evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }] };
    },
  },
  {
    meta: {
      id: "share-004",
      name: "Father's prescribed share",
      description: "Father receives 1/6 when there is a descendant.",
      category: "prescribed_share",
      appliesTo: ["father"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }],
    },
    category: "prescribed_share",
    evaluate: (input) => {
      if (input.relationship !== "father") return { applicable: false, hasPrescribedShare: false };
      if (!input.hasDescendant) return { applicable: true, hasPrescribedShare: false, reason: "Father becomes residuary when no descendant." };
      return { applicable: true, hasPrescribedShare: true, share: { numerator: 1, denominator: 6 }, evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }] };
    },
  },
  {
    meta: {
      id: "share-005",
      name: "Mother's prescribed share",
      description: "Mother receives 1/6 when there is a descendant or two+ siblings; 1/3 otherwise.",
      category: "prescribed_share",
      appliesTo: ["mother"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }],
    },
    category: "prescribed_share",
    evaluate: (input) => {
      if (input.relationship !== "mother") return { applicable: false, hasPrescribedShare: false };
      if (input.hasDescendant) {
        return { applicable: true, hasPrescribedShare: true, share: { numerator: 1, denominator: 6 }, evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }] };
      }
      return { applicable: true, hasPrescribedShare: true, share: { numerator: 1, denominator: 3 }, evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }] };
    },
  },
];

export const prescribedShareRuleset: RuleMeta[] = PRESCRIBED_SHARE_RULES.map((r) => r.meta);
