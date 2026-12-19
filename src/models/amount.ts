import type { Fraction, Heir } from "./heirs.js";

export type ClaimPriority = "funeral_expenses" | "debts" | "bequests" | "inheritance_shares" | "residuary";

export interface EstateAmount {
  grossEstate: number;
  debts: number;
  funeralExpenses: number;
  bequests: number;
  netEstate: number;
  currency?: string;
}

export interface IndividualShare {
  heirId: string;
  share: Fraction;
  amount: number;
  basis: "prescribed" | "residuary" | "bequest" | "other";
  priority: ClaimPriority;
}

export interface DistributionResult {
  netEstate: number;
  shares: IndividualShare[];
  totalDistributed: number;
  remainder: number;
  currency?: string;
}

export interface Amount {
  estate: EstateAmount;
  distribution: DistributionResult;
}

export function makeEstateAmount(input: {
  grossEstate: number;
  debts: number;
  funeralExpenses: number;
  bequests?: number;
  currency?: string;
}): EstateAmount {
  const bequests = input.bequests ?? 0;
  const netEstate = Math.max(0, input.grossEstate - input.debts - input.funeralExpenses - bequests);
  return {
    grossEstate: input.grossEstate,
    debts: input.debts,
    funeralExpenses: input.funeralExpenses,
    bequests,
    netEstate,
    currency: input.currency,
  };
}

export function distributeShares(
  estate: EstateAmount,
  heirs: Heir[],
  shares: Map<string, Fraction>
): DistributionResult {
  const individualShares: IndividualShare[] = [];
  let totalDistributed = 0;

  for (const heir of heirs) {
    const share = shares.get(heir.id);
    if (!share || share.numerator <= 0) continue;

    const amount = (estate.netEstate * share.numerator) / share.denominator;
    individualShares.push({
      heirId: heir.id,
      share,
      amount,
      basis: "prescribed",
      priority: "inheritance_shares",
    });
    totalDistributed += amount;
  }

  const remainder = Math.max(0, estate.netEstate - totalDistributed);

  return {
    netEstate: estate.netEstate,
    shares: individualShares,
    totalDistributed,
    remainder,
    currency: estate.currency,
  };
}

export function applyResiduary(
  result: DistributionResult,
  estate: EstateAmount,
  residuaryHeirs: Heir[],
  residuaryFractions: Map<string, Fraction>
): DistributionResult {
  const remainder = result.remainder;
  const individualShares = [...result.shares];
  let totalDistributed = result.totalDistributed;

  for (const heir of residuaryHeirs) {
    const fraction = residuaryFractions.get(heir.id);
    if (!fraction || fraction.numerator <= 0) continue;

    const amount = (remainder * fraction.numerator) / fraction.denominator;
    individualShares.push({
      heirId: heir.id,
      share: fraction,
      amount,
      basis: "residuary",
      priority: "residuary",
    });
    totalDistributed += amount;
  }

  return {
    netEstate: estate.netEstate,
    shares: individualShares,
    totalDistributed,
    remainder: Math.max(0, estate.netEstate - totalDistributed),
    currency: estate.currency,
  };
}

export function emptyAmount(currency?: string): Amount {
  return {
    estate: makeEstateAmount({ grossEstate: 0, debts: 0, funeralExpenses: 0, currency }),
    distribution: {
      netEstate: 0,
      shares: [],
      totalDistributed: 0,
      remainder: 0,
      currency,
    },
  };
}

export function validateAmount(amount: Amount): string[] {
  const errors: string[] = [];
  const { estate } = amount;
  if (estate.grossEstate < 0) errors.push("grossEstate must be non-negative");
  if (estate.debts < 0) errors.push("debts must be non-negative");
  if (estate.funeralExpenses < 0) errors.push("funeralExpenses must be non-negative");
  if (estate.bequests < 0) errors.push("bequests must be non-negative");
  if (estate.netEstate < 0) errors.push("netEstate cannot be negative");
  return errors;
}

export function formatAmount(value: number, currency?: string): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
  }).format(value);
  return formatted;
}

export const CLAIM_PRIORITY_ORDER: ClaimPriority[] = [
  "funeral_expenses",
  "debts",
  "bequests",
  "inheritance_shares",
  "residuary",
];
