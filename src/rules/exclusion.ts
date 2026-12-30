import type { Heir, HeirRelationship } from "../models/heirs.ts";
import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface ExclusionInput {
  heir: Heir;
  allHeirs: Heir[];
}

export interface ExclusionOutput {
  excluded: boolean;
  excludingHeir?: HeirRelationship;
  reason?: string;
}

export const EXCLUSION_RULES: Rule<ExclusionInput, ExclusionOutput>[] = [
  {
    meta: {
      id: "excl-001",
      name: "Hijab (paternal/grandfather blocking siblings)",
      description: "The presence of a father or paternal grandfather excludes full siblings, paternal siblings, and maternal siblings from inheritance.",
      category: "exclusion",
      appliesTo: [
        "full_brother",
        "full_sister",
        "paternal_brother",
        "paternal_sister",
        "maternal_brother",
        "maternal_sister",
      ],
      evidence: [
        { source: "Quran", reference: "Surah An-Nisa 4:11" },
        { source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "exclusion",
    evaluate: (input) => {
      const { heir, allHeirs } = input;
      const blockers = ["father", "paternal_grandfather"];
      const blocking = allHeirs.some(
        (h) => h.status === "alive" && h.presence === "present" && blockers.includes(h.relationship)
      );
      const isSibling = [
        "full_brother",
        "full_sister",
        "paternal_brother",
        "paternal_sister",
        "maternal_brother",
        "maternal_sister",
      ].includes(heir.relationship as HeirRelationship);
      const excluded = blocking && isSibling;
      return {
        applicable: isSibling,
        value: excluded,
        reason: excluded ? "Blocked by father or paternal grandfather (hijab)." : undefined,
        evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:11" }],
      };
    },
  },
  {
    meta: {
      id: "excl-002",
      name: "Murderer exclusion",
      description: "An heir who intentionally kills the deceased is excluded from inheritance.",
      category: "exclusion",
      appliesTo: ["all_heirs"],
      evidence: [
        { source: "Sunnah", reference: "Sunan an-Nasa'i, Sunan Ibn Majah" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "exclusion",
    evaluate: (_input) => ({
      applicable: true,
      value: false,
      reason: "Intentional killing verified at application layer.",
    }),
  },
];

export const exclusionRuleset: RuleMeta[] = EXCLUSION_RULES.map((r) => r.meta);
