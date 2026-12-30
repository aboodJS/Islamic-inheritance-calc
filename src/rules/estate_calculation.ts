import type { Rule, RuleMeta, RuleCategory, RuleEvidence } from "./types.ts";

export interface EstateCalculationInput {
  grossEstate: number;
  funeralExpenses: number;
  debts: number;
  bequests: number;
}

export interface EstateCalculationOutput {
  netEstate: number;
  deductibles: { funeralExpenses: number; debts: number; bequests: number };
}

export const ESTATE_CALCULATION_RULES: Rule<EstateCalculationInput, EstateCalculationOutput>[] = [
  {
    meta: {
      id: "estate-001",
      name: "Funeral expenses priority",
      description: "Funeral expenses are paid from the estate before debts and bequests.",
      category: "estate_calculation",
      appliesTo: ["all"],
      evidence: [
        { source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "estate_calculation",
    evaluate: (input) => ({
      applicable: true,
      value: input.funeralExpenses,
      evidence: [{ source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" }],
    }),
  },
  {
    meta: {
      id: "estate-002",
      name: "Debts priority",
      description: "Debts of the deceased are paid from the estate before bequests and inheritance shares.",
      category: "estate_calculation",
      appliesTo: ["all"],
      evidence: [
        { source: "Quran", reference: "Surah An-Nisa 4:12" },
        { source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "estate_calculation",
    evaluate: (input) => ({
      applicable: true,
      value: input.debts,
      evidence: [{ source: "Quran", reference: "Surah An-Nisa 4:12" }],
    }),
  },
  {
    meta: {
      id: "estate-003",
      name: "Bequest limit (1/3)",
      description: "Bequests (wasiyyah) cannot exceed one-third of the net estate after funeral expenses and debts, and cannot be made to an heir.",
      category: "estate_calculation",
      appliesTo: ["all"],
      evidence: [
        { source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" },
        { source: "Ijma'", reference: "Majority of fuqaha" },
      ],
    },
    category: "estate_calculation",
    evaluate: (input) => {
      const afterFuneralAndDebts = Math.max(0, input.grossEstate - input.funeralExpenses - input.debts);
      const maxBequest = afterFuneralAndDebts / 3;
      const exceeds = input.bequests > maxBequest;
      return {
        applicable: true,
        value: Math.min(input.bequests, maxBequest),
        reason: exceeds ? `Bequest capped at 1/3 of net estate (${maxBequest})." : undefined,
        evidence: [{ source: "Sunnah", reference: "Sahih al-Bukhari, Sahih Muslim" }],
      };
    },
  },
  {
    meta: {
      id: "estate-004",
      name: "Net estate formula",
      description: "Net estate = gross estate - funeral expenses - debts - valid bequests.",
      category: "estate_calculation",
      appliesTo: ["all"],
      evidence: [{ source: "Ijma'", reference: "Majority of fuqaha" }],
    },
    category: "estate_calculation",
    evaluate: (input) => ({
      applicable: true,
      value: Math.max(0, input.grossEstate - input.funeralExpenses - input.debts - input.bequests),
    }),
  },
];

export const estateCalculationRuleset: RuleMeta[] = ESTATE_CALCULATION_RULES.map((r) => r.meta);
