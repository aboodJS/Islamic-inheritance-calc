import type {
  Fraction,
  Heir,
  HeirGender,
  HeirPresence,
  HeirRelationship,
  HeirStatus,
} from "../models/heirs.js";
import type { EstateAmount } from "../models/amount.js";

export interface ValidationError {
  field: string;
  message: string;
}

export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: ValidationError[] };

export interface RawHeirInput {
  id: string;
  name: string;
  relationship: string;
  gender: string;
  status?: string;
  presence?: string;
  isHijabBlocked?: string;
  prescribedShareNumerator?: string;
  prescribedShareDenominator?: string;
  residuaryShareNumerator?: string;
  residuaryShareDenominator?: string;
  priority?: string;
  notes?: string;
}

export interface RawEstateAmountInput {
  grossEstate: string;
  debts: string;
  funeralExpenses: string;
  bequests?: string;
  currency?: string;
}

export interface StreamOptions {
  signal?: AbortSignal;
}

export const HEIR_RELATIONSHIPS: HeirRelationship[] = [
  "spouse",
  "son",
  "daughter",
  "father",
  "mother",
  "paternal_grandfather",
  "maternal_grandmother",
  "paternal_grandmother",
  "full_brother",
  "full_sister",
  "paternal_brother",
  "paternal_sister",
  "maternal_brother",
  "maternal_sister",
  "paternal_uncle",
  "paternal_aunt",
  "maternal_uncle",
  "maternal_aunt",
  "daughter_of_son",
  "daughter_of_full_brother",
  "daughter_of_paternal_brother",
  "granddaughter",
  "other",
  "unknown",
];

export const HEIR_GENDERS: HeirGender[] = ["male", "female"];

export const HEIR_STATUSES: HeirStatus[] = [
  "alive",
  "deceased",
  "missing",
  "disqualified",
  "unknown",
];

export const HEIR_PRESENCES: HeirPresence[] = ["present", "absent", "unknown"];
