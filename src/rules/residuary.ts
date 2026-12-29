import type { HeirRelationship } from "../models/heirs.ts";
import type { Fraction } from "../models/heirs.ts";
import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface ResiduaryInput {
  relationship: HeirRelationship;
  gender: HeirGender;
  hasPrescribedShare: boolean;
  maleEquivalentPresent: boolean;
}

export interface ResiduaryOutput {
  isResiduary: boolean;
  share?: Fraction;
  reason?: string;
}

export const RESIDUARY_RULES: Rule<ResiduaryInput, ResiduaryOutput>[] = [
  {
    meta: {
      id: "resid-001",
      name: "Son as residuary",
      description: "Son is a residuary heir; takes remainder after prescribed shares, with two shares per female equivalent.",
      category: "residuary",
      appliesTo: ["son"],
      evidence: [
        { source: "Quran", reference: "Surah An-Nisa 4:11" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "residuary",
    evaluate: (input) => {
      if (input.relationship !== "son") return { applicable: false, isResiduary: false };
      return { applicable: true, isResiduary: true, reason: "Residuary (asaba) by self." };
    },
  },
  {
    meta: {
      id: "resid-002",
      name: "Father as residuary",
      description: "Father becomes residuary when there is no descendant, taking the remainder.",
      category: "residuary",
      appliesTo: ["father"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }],
    },
    category: "residuary",
    evaluate: (input) => {
      if (input.relationship !== "father") return { applicable: false, isResiduary: false };
      return { applicable: true, isResiduary: !input.hasPrescribedShare, reason: !input.hasPrescribedShare ? "Residuary when no descendant." : undefined };
    },
  },
  {
    meta: {
      id: "resid-003",
      name: "Full brother as residuary",
      description: "Full brother is residuary when not excluded by father/paternal grandfather.",
      category: "residuary",
      appliesTo: ["full_brother"],
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }],
    },
    category: "residuary",
    evaluate: (input) => {
      if (input.relationship !== "full_brother") return { applicable: false, isResiduary: false };
      return { applicable: true, isResiduary: !input.hasPrescribedShare, reason: !input.hasPrescribedShare ? "Residuary when not excluded." : undefined };
    },
  },
];

export const residuaryRuleset: RuleMeta[] = RESIDUARY_RULES.map((r) => r.meta);
