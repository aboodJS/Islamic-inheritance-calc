import type {
  HeirFormValues,
  EstateFormValues,
  FormValidationErrors,
} from "./types.ts";
import type { Heir, Fraction } from "../models/heirs.js";
import type { EstateAmount } from "../models/amount.js";
import { makeHeir, makeEstateAmount, fraction, isValidFraction } from "../models/index.js";

function sanitizeString(value: string | undefined | null): string {
  if (value === undefined || value === null) return "";
  return value.trim();
}

function sanitizeNumber(value: string | undefined | null, min?: number): number {
  const str = sanitizeString(value);
  if (str === "") return min ?? 0;
  const n = Number(str);
  return Number.isFinite(n) && (min === undefined || n >= min) ? n : min ?? 0;
}

function sanitizeBoolean(value: string | undefined | null): boolean {
  if (value === undefined || value === null) return false;
  return ["true", "1", "yes", "on"].includes(value.trim().toLowerCase());
}

function validateRequired(value: string | undefined, field: string): string | null {
  const sanitized = sanitizeString(value);
  if (sanitized === "") return `${field} is required`;
  return null;
}

function validateNonNegativeNumber(value: string | undefined, field: string): string | null {
  const sanitized = sanitizeString(value);
  if (sanitized === "") return `${field} is required`;
  const n = Number(sanitized);
  if (!Number.isFinite(n) || n < 0) return `${field} must be a non-negative number`;
  return null;
}

function validateFraction(
  num: string | undefined,
  den: string | undefined,
  field: string,
): { valid: boolean; fraction?: Fraction; error?: string } {
  const numStr = sanitizeString(num);
  const denStr = sanitizeString(den ?? "1");

  if (numStr === "") return { valid: false, error: `${field} numerator is required` };

  const numerator = Number(numStr);
  const denominator = Number(denStr);

  if (!Number.isFinite(numerator)) {
    return { valid: false, error: `${field} numerator must be a number` };
  }
  if (!Number.isFinite(denominator) || denominator === 0) {
    return { valid: false, error: `${field} denominator must be a non-zero number` };
  }
  if (!isValidFraction({ numerator, denominator })) {
    return { valid: false, error: `${field} fraction is invalid` };
  }
  return { valid: true, fraction: { numerator, denominator } };
}

/** Parse HTMLFormElement into EstateFormValues */
export function parseEstateForm(form: HTMLFormElement): {
  values: EstateFormValues;
  errors: FormValidationErrors["estate"];
} {
  const grossEstateErr = validateRequired(form.grossEstate?.value, "Gross Estate");
  const debtsErr = validateNonNegativeNumber(form.debts?.value, "Debts");
  const funeralErr = validateNonNegativeNumber(form.funeralExpenses?.value, "Funeral Expenses");
  const bequestsErr = form.bequests?.value !== undefined
    ? validateNonNegativeNumber(form.bequests?.value, "Bequests")
    : null;

  const errors: FormValidationErrors["estate"] = {};
  if (grossEstateErr) errors.grossEstate = grossEstateErr;
  if (debtsErr) errors.debts = debtsErr;
  if (funeralErr) errors.funeralExpenses = funeralErr;
  if (bequestsErr) errors.bequests = bequestsErr;

  const values: EstateFormValues = {
    grossEstate: sanitizeNumber(form.grossEstate?.value),
    debts: sanitizeNumber(form.debts?.value),
    funeralExpenses: sanitizeNumber(form.funeralExpenses?.value),
    bequests: form.bequests?.value !== undefined
      ? sanitizeNumber(form.bequests?.value)
      : undefined,
    currency: sanitizeString(form.currency?.value),
  };

  return { values, errors };
}

/** Parse HTMLFormElement into HeirFormValues */
export function parseHeirForm(form: HTMLFormElement): {
  values: HeirFormValues;
  errors: string[];
} {
  const errors: string[] = [];

  const idErr = validateRequired(form.id?.value, "ID");
  if (idErr) errors.push(idErr);

  const nameErr = validateRequired(form.name?.value, "Name");
  if (nameErr) errors.push(nameErr);

  const relationshipOptions = [
    "spouse", "son", "daughter", "father", "mother",
    "paternal_grandfather", "maternal_grandmother",
    "full_brother", "full_sister", "paternal_brother", "paternal_sister",
    "maternal_brother", "maternal_sister", "paternal_uncle", "paternal_aunt",
    "maternal_uncle", "maternal_aunt", "daughter_of_son", "daughter_of_full_brother",
    "daughter_of_paternal_brother", "granddaughter", "other", "unknown",
  ];
  const relationship = sanitizeString(form.relationship?.value);
  if (!relationshipOptions.includes(relationship)) {
    errors.push("Relationship is invalid");
  }

  const genderOptions = ["male", "female"];
  const gender = sanitizeString(form.gender?.value);
  if (!genderOptions.includes(gender)) {
    errors.push("Gender must be 'male' or 'female'");
  }

  const status = form.status?.value;
  const statusValue = status ? sanitizeString(status) : "alive";
  if (!["alive", "deceased", "missing", "disqualified", "unknown"].includes(statusValue)) {
    errors.push("Status is invalid");
  }

  const presence = form.presence?.value;
  const presenceValue = presence ? sanitizeString(presence) : "present";
  if (!["present", "absent", "unknown"].includes(presenceValue)) {
    errors.push("Presence is invalid");
  }

  const hijabBlocked = sanitizeBoolean(form.isHijabBlocked?.value);

  const fracResult = validateFraction(
    form.prescribedShareNumerator?.value,
    form.prescribedShareDenominator?.value,
    "Prescribed Share",
  );
  if (!fracResult.valid) {
    errors.push(fracResult.error ?? "Invalid prescribed share");
  }

  const residFracResult = validateFraction(
    form.residuaryShareNumerator?.value,
    form.residuaryShareDenominator?.value,
    "Residuary Share",
  );
  if (!residFracResult.valid) {
    errors.push(residFracResult.error ?? "Invalid residuary share");
  }

  const priority = sanitizeNumber(form.priority?.value, 0);

  const notes = sanitizeString(form.notes?.value);

  const values: HeirFormValues = {
    id: sanitizeString(form.id?.value),
    name: sanitizeString(form.name?.value),
    relationship,
    gender,
    status: statusValue,
    presence: presenceValue,
    isHijabBlocked: hijabBlocked,
    prescribedShareNumerator: fracResult.fraction?.numerator,
    prescribedShareDenominator: fracResult.fraction?.denominator,
    residuaryShareNumerator: residFracResult.fraction?.numerator,
    residuaryShareDenominator: residFracResult.fraction?.denominator,
    priority,
    notes,
  };

  return { values, errors };
}

/** Convert library Heir to CalculatedHeir UI representation */
export function heirToCalculated(heir: Heir): CalculatedHeir {
  const prescribedShare = heir.prescribedShare
    ? `${heir.prescribedShare.numerator}/${heir.prescribedShare.denominator}`
    : "0/1";
  const residuaryShare = heir.residuaryShare
    ? `${heir.residuaryShare.numerator}/${heir.residuaryShare.denominator}`
    : undefined;
  const calculatedShare = heir.calculatedShare
    ? `${heir.calculatedShare.numerator}/${heir.calculatedShare.denominator}`
    : undefined;

  const amount = heir.calculatedShare
    ? `${fractionToNumber(heir.calculatedShare).toLocaleString()}`
    : undefined;

  return {
    id: heir.id,
    name: heir.name,
    relationship: heir.relationship,
    gender: heir.gender,
    status: heir.status,
    presence: heir.presence,
    isHijabBlocked: heir.isHijabBlocked,
    prescribedShare,
    residuaryShare,
    calculatedShare,
    amount,
    priority: heir.priority.toString(),
    notes: heir.notes ?? "",
  };
}

/** Convert library EstateAmount to UI values */
export function estateToUI(estate: EstateAmount): {
  grossEstate: string;
  debts: string;
  funeralExpenses: string;
  bequests: string;
  netEstate: string;
  currency: string;
} {
  return {
    grossEstate: formatAmount(estate.grossEstate, estate.currency),
    debts: formatAmount(estate.debts, estate.currency),
    funeralExpenses: formatAmount(estate.funeralExpenses, estate.currency),
    bequests: estate.bequests > 0 ? formatAmount(estate.bequests, estate.currency) : "0.00",
    netEstate: formatAmount(estate.netEstate, estate.currency),
    currency: estate.currency ?? "USD",
  };
}

/** Convert library IndividualShare to UI row info */
export function individualShareToUI(share: IndividualShare): {
  heirId: string;
  basis: string;
  priority: string;
  fraction: string;
  amount: string;
} {
  return {
    heirId: share.heirId,
    basis: share.basis,
    priority: share.priority,
    fraction: `${share.share.numerator}/${share.share.denominator}`,
    amount: formatAmount(share.amount, share.currency),
  };
}

/** Convert library DistributionResult to UI array */
export function distributionToUI(
  result: DistributionResult,
  estateCurrency?: string,
): {
  netEstate: string;
  totalDistributed: string;
  remainder: string;
  shares: ReturnType<typeof individualShareToUI>[];
  currency: string;
} {
  return {
    netEstate: formatAmount(result.netEstate, estateCurrency),
    totalDistributed: formatAmount(result.totalDistributed, estateCurrency),
    remainder: formatAmount(result.remainder, estateCurrency),
    shares: result.shares.map(individualShareToUI),
    currency: estateCurrency ?? "USD",
  };
}
