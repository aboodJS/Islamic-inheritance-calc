import type { Fraction } from "../models/heirs.ts";
import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface DistributionInput {
  totalPrescribedShare: Fraction;
  totalResiduaryShare: Fraction;
  hasResiduaryHeir: boolean;
}

export interface DistributionOutput {
  adjustment: "none" | "radd" | "aul";
  adjustedTotal: Fraction;
  reason?: string;
}

export const DISTRIBUTION_RULES: Rule<DistributionInput, DistributionOutput>[] = [
  {
    meta: {
      id: "dist-001",
      name: "Aul (proportionate reduction)",
      description: "When the sum of prescribed shares exceeds the estate, shares are reduced proportionately so the total equals the whole.",
      category: "distribution",
      appliesTo: ["prescribed_share_holders"],
      evidence: [
        { source: "Ijma'", reference: "Majority of fuqaha (Umar, companions)" },
      ],
    },
    category: "distribution",
    evaluate: (input) => {
      const { numerator: n1, denominator: d1 } = input.totalPrescribedShare;
      const { numerator: n2, denominator: d2 } = input.totalResiduaryShare;
      const totalNum = n1 * d2 + n2 * d1;
      const totalDen = d1 * d2;
      const exceeds = totalNum > totalDen;
      return {
        applicable: exceeds,
        value: exceeds ? "aul" : "none",
        adjustedTotal: { numerator: totalNum, denominator: totalDen },
        reason: exceeds ? "Prescribed shares exceed whole; proportionate reduction applied." : undefined,
        evidence: [{ source: "Ijma'", reference: "Majority of fuqaha" }],
      };
    },
  },
  {
    meta: {
      id: "dist-002",
      name: "Radd (return/increase)",
      description: "When prescribed shares total less than the whole and there is no residuary heir, the remainder is returned to prescribed-share heirs proportionately (except spouses in some schools).",
      category: "distribution",
      appliesTo: ["prescribed_share_holders"],
      evidence: [
        { source: "Ijma'", reference: "Majority of fuqaha (Hanafi, Maliki, Shafi'i)" },
      ],
    },
    category: "distribution",
    evaluate: (input) => {
      const { numerator: n1, denominator: d1 } = input.totalPrescribedShare;
      const { numerator: n2, denominator: d2 } = input.totalResiduaryShare;
      const totalNum = n1 * d2 + n2 * d1;
      const totalDen = d1 * d2;
      const shortfall = totalNum < totalDen && !input.hasResiduaryHeir;
      return {
        applicable: shortfall,
        value: shortfall ? "radd" : "none",
        adjustedTotal: { numerator: totalNum, denominator: totalDen },
        reason: shortfall ? "No residuary heir; remainder redistributed to prescribed-share heirs." : undefined,
        evidence: [{ source: "Ijma'", reference: "Majority of fuqaha" }],
      };
    },
  },
];

export const distributionRuleset: RuleMeta[] = DISTRIBUTION_RULES.map((r) => r.meta);
