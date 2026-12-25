import type {
  Fraction,
  Heir,
  HeirGender,
  HeirPresence,
  HeirRelationship,
  HeirStatus,
} from "../models/heirs.ts";
import type { EstateAmount } from "../models/amount.ts";
import { fraction, makeEstateAmount, makeHeir } from "../models/index.ts";
import type {
  ParseResult,
  RawEstateAmountInput,
  RawHeirInput,
  ValidationError,
} from "./types.ts";

function required(field: string, value: string | undefined): ValidationError[] {
  return value === undefined || value === "" || value === null
    ? [{ field, message: `${field} is required` }]
    : [];
}

export function parseNonNegativeNumber(
  value: string | undefined,
  field: string,
): ParseResult<number> {
  const missing = required(field, value);
  if (missing.length) return { ok: false, errors: missing };

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return {
      ok: false,
      errors: [{ field, message: `${field} must be a non-negative number` }],
    };
  }

  return { ok: true, value: parsed };
}

export function parseFraction(
  numerator: string | undefined,
  denominator: string | undefined,
  field: string,
): ParseResult<Fraction> {
  const errors: ValidationError[] = [];

  if (numerator === undefined || numerator === "") {
    errors.push({ field, message: `${field} numerator is required` });
  }

  const num = Number(numerator);
  const den = Number(denominator ?? "1");

  if (!Number.isFinite(num)) {
    errors.push({ field, message: `${field} numerator must be a number` });
  }
  if (!Number.isFinite(den) || den === 0) {
    errors.push({ field, message: `${field} denominator must be a non-zero number` });
  }

  if (errors.length) return { ok: false, errors };

  return { ok: true, value: fraction(num, den) };
}

export function parseBooleanish(value: string | undefined): ParseResult<boolean> {
  if (value === undefined || value === "") {
    return { ok: true, value: false };
  }
  const normalized = String(value).trim().toLowerCase();
  if (
    normalized === "true" ||
    normalized === "1" ||
    normalized === "on" ||
    normalized === "yes"
  ) {
    return { ok: true, value: true };
  }
  if (
    normalized === "false" ||
    normalized === "0" ||
    normalized === "off" ||
    normalized === "no"
  ) {
    return { ok: true, value: false };
  }
  return {
    ok: false,
    errors: [{ field: "value", message: "must be a boolean value" }],
  };
}

export function parseHeir(input: RawHeirInput): ParseResult<Heir> {
  const errors: ValidationError[] = [];
  const { id, name, relationship, gender } = input;

  if (!id) errors.push({ field: "id", message: "id is required" });
  if (!name) errors.push({ field: "name", message: "name is required" });
  if (!relationship) {
    errors.push({ field: "relationship", message: "relationship is required" });
  }
  if (!["male", "female"].includes(gender)) {
    errors.push({ field: "gender", message: "gender must be 'male' or 'female'" });
  }

  const hijab = parseBooleanish(input.isHijabBlocked);
  if (hijab.ok === false) errors.push(...hijab.errors);

  const prescribed = parseFraction(
    input.prescribedShareNumerator,
    input.prescribedShareDenominator,
    "prescribedShare",
  );
  const residuary = parseFraction(
    input.residuaryShareNumerator,
    input.residuaryShareDenominator,
    "residuaryShare",
  );
  const priority = parseNonNegativeNumber(input.priority, "priority");

  if (prescribed.ok === false) errors.push(...prescribed.errors);
  if (residuary.ok === false) errors.push(...residuary.errors);
  if (priority.ok === false) errors.push(...priority.errors);

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    value: makeHeir({
      id,
      name,
      relationship: relationship as HeirRelationship,
      gender: gender as HeirGender,
      status: (input.status ?? "alive") as HeirStatus,
      presence: (input.presence ?? "present") as HeirPresence,
      isHijabBlocked: hijab.value,
      prescribedShare: prescribed.value,
      residuaryShare: residuary.value,
      priority: priority.value,
      notes: input.notes,
    }),
  };
}

export function parseEstateAmount(input: RawEstateAmountInput): ParseResult<EstateAmount> {
  const gross = parseNonNegativeNumber(input.grossEstate, "grossEstate");
  const debts = parseNonNegativeNumber(input.debts, "debts");
  const funeral = parseNonNegativeNumber(input.funeralExpenses, "funeralExpenses");
  const bequests =
    input.bequests === undefined || input.bequests === ""
      ? { ok: true, value: 0 }
      : parseNonNegativeNumber(input.bequests, "bequests");

  const errors = [...gross.errors, ...debts.errors, ...funeral.errors, ...bequests.errors];
  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    value: makeEstateAmount({
      grossEstate: gross.value,
      debts: debts.value,
      funeralExpenses: funeral.value,
      bequests: bequests.value,
      currency: input.currency,
    }),
  };
}

export function parseOptionalFraction(
  numerator: string | undefined,
  denominator: string | undefined,
): Fraction | undefined {
  if (numerator === undefined || numerator === "") return undefined;
  return fraction(Number(numerator), Number(denominator ?? "1"));
}
