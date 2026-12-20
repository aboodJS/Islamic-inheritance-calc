import type { Fraction, HeirGender, HeirRelationship, HeirStatus, HeirPresence } from "../models/heirs.js";
import type { EstateAmount } from "../models/amount.js";

export type ParseError = { field: string; message: string; value: unknown };

export function parseMoney(value: unknown, field = "amount"): { value: number; errors: ParseError[] } {
  const errors: ParseError[] = [];
  if (value === null || value === undefined || value === "") {
    return { value: 0, errors: [{ field, message: `${field} is required`, value }] };
  }
  const num = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(num)) {
    errors.push({ field, message: `${field} must be a valid number`, value });
    return { value: 0, errors };
  }
  if (num < 0) {
    errors.push({ field, message: `${field} must be non-negative`, value });
    return { value: 0, errors };
  }
  return { value: num, errors };
}

export function parseFraction(
  value: unknown,
  field = "fraction",
): { fraction: Fraction; errors: ParseError[] } {
  const errors: ParseError[] = [];
  if (value === null || value === undefined || value === "") {
    return { fraction: { numerator: 0, denominator: 1 }, errors: [{ field, message: `${field} is required`, value }] };
  }
  const text = String(value).trim();
  const slash = text.indexOf("/");
  let numerator: number;
  let denominator = 1;
  if (slash !== -1) {
    numerator = Number(text.slice(0, slash).trim());
    denominator = Number(text.slice(slash + 1).trim());
  } else {
    numerator = Number(text);
  }
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    errors.push({ field, message: `${field} must be a valid fraction (e.g. 1/2)`, value });
    return { fraction: { numerator: 0, denominator: 1 }, errors };
  }
  if (denominator === 0) {
    errors.push({ field, message: `${field} denominator cannot be zero`, value });
    return { fraction: { numerator: 0, denominator: 1 }, errors };
  }
  return { fraction: { numerator, denominator }, errors };
}

export function parseGender(value: unknown, field = "gender"): { gender: HeirGender; errors: ParseError[] } {
  const errors: ParseError[] = [];
  const text = String(value ?? "").trim().toLowerCase();
  if (text === "male" || text === "m") return { gender: "male", errors: [] };
  if (text === "female" || text === "f") return { gender: "female", errors: [] };
  errors.push({ field, message: `${field} must be 'male' or 'female'`, value });
  return { gender: "unknown", errors };
}

export function parseRelationship(
  value: unknown,
  field = "relationship",
): { relationship: HeirRelationship; errors: ParseError[] } {
  const errors: ParseError[] = [];
  const text = String(value ?? "").trim().toLowerCase().replace(/\s+/g, "_");
  const valid: HeirRelationship[] = [
    "spouse", "son", "daughter", "father", "mother", "paternal_grandfather",
    "maternal_grandmother", "paternal_grandmother", "full_brother", "full_sister",
    "paternal_brother", "paternal_sister", "maternal_brother", "maternal_sister",
    "paternal_uncle", "paternal_aunt", "maternal_uncle", "maternal_aunt",
    "daughter_of_son", "daughter_of_full_brother", "daughter_of_paternal_brother",
    "granddaughter", "other", "unknown",
  ];
  if (valid.includes(text as HeirRelationship)) {
    return { relationship: text as HeirRelationship, errors: [] };
  }
  errors.push({ field, message: `${field} is not a recognized relationship`, value });
  return { relationship: "unknown", errors };
}

export function parseStatus(
  value: unknown,
  field = "status",
): { status: HeirStatus; errors: ParseError[] } {
  const errors: ParseError[] = [];
  const text = String(value ?? "").trim().toLowerCase();
  const valid: HeirStatus[] = ["alive", "deceased", "missing", "disqualified", "unknown"];
  if (valid.includes(text as HeirStatus)) {
    return { status: text as HeirStatus, errors: [] };
  }
  errors.push({ field, message: `${field} must be one of: ${valid.join(", ")}`, value });
  return { status: "unknown", errors };
}

export function parsePresence(
  value: unknown,
  field = "presence",
): { presence: HeirPresence; errors: ParseError[] } {
  const errors: ParseError[] = [];
  const text = String(value ?? "").trim().toLowerCase();
  const valid: HeirPresence[] = ["present", "absent", "unknown"];
  if (valid.includes(text as HeirPresence)) {
    return { presence: text as HeirPresence, errors: [] };
  }
  errors.push({ field, message: `${field} must be one of: ${valid.join(", ")}`, value });
  return { presence: "unknown", errors };
}

export function parseBoolean(value: unknown, field = "field"): { value: boolean; errors: ParseError[] } {
  const errors: ParseError[] = [];
  if (value === true || value === "true" || value === "1" || value === 1) return { value: true, errors: [] };
  if (value === false || value === "false" || value === "0" || value === 0) return { value: false, errors: [] };
  errors.push({ field, message: `${field} must be a boolean`, value });
  return { value: false, errors };
}

export function parseEstateAmount(input: {
  grossEstate?: unknown;
  debts?: unknown;
  funeralExpenses?: unknown;
  bequests?: unknown;
  currency?: string;
}): { estate: EstateAmount; errors: ParseError[] } {
  const errors: ParseError[] = [];
  const gross = parseMoney(input.grossEstate, "grossEstate");
  const debts = parseMoney(input.debts, "debts");
  const funeral = parseMoney(input.funeralExpenses, "funeralExpenses");
  const bequests = parseMoney(input.bequests ?? 0, "bequests");
  errors.push(...gross.errors, ...debts.errors, ...funeral.errors, ...bequests.errors);
  const netEstate = Math.max(0, gross.value - debts.value - funeral.value - bequests.value);
  return {
    estate: {
      grossEstate: gross.value,
      debts: debts.value,
      funeralExpenses: funeral.value,
      bequests: bequests.value,
      netEstate,
      currency: input.currency,
    },
    errors,
  };
}

export function hasErrors(errors: ParseError[]): boolean {
  return errors.length > 0;
}

export function formatErrors(errors: ParseError[]): string {
  return errors.map((e) => `${e.field}: ${e.message}`).join("; ");
}
