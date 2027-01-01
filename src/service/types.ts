import type {
  Fraction,
  Heir,
  HeirGender,
  HeirRelationship,
  HeirStatus,
  HeirPresence,
} from "../models/heirs.js";
import type {
  EstateAmount,
  IndividualShare,
  DistributionResult,
  ClaimPriority,
  Amount,
} from "../models/amount.js";

export interface HeirFormValues {
  id: string;
  name: string;
  relationship: HeirRelationship;
  gender: HeirGender;
  status?: HeirStatus;
  presence?: HeirPresence;
  isHijabBlocked: boolean;
  prescribedShareNumerator?: number;
  prescribedShareDenominator?: number;
  residuaryShareNumerator?: number;
  residuaryShareDenominator?: number;
  priority?: number;
  notes?: string;
}

export interface EstateFormValues {
  grossEstate: number;
  debts: number;
  funeralExpenses: number;
  bequests?: number;
  currency?: string;
}

export interface CalculatedHeir {
  id: string;
  name: string;
  relationship: string;
  gender: string;
  status: string;
  presence: string;
  isHijabBlocked: boolean;
  prescribedShare: string;
  residuaryShare?: string;
  calculatedShare?: string;
  amount?: string;
  priority: string;
  notes?: string;
}

export interface CalculationResult {
  netEstate: number;
  totalDistributed: number;
  remainder: number;
  currency: string;
  individualShares: CalculatedHeir[];
}

export interface FormValidationErrors {
  estate: {
    grossEstate?: string;
    debts?: string;
    funeralExpenses?: string;
    bequests?: string;
  };
  heirs: {
    [key: string]: {
      name?: string;
      relationship?: string;
      gender?: string;
    };
  };
}

export type CalculationMode = "full" | "distribution-only" | "residuary-only";
