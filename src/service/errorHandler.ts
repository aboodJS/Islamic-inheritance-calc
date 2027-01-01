import type { ParseResult } from "../input/types.ts";
import type { Heir, EstateAmount, Fraction } from "../models/heirs.js";
import type {
  EstateAmount as LibEstateAmount,
  DistributionResult,
  IndividualShare,
  Amount,
} from "../models/amount.js";

/** Map library ParseResult errors to user-friendly messages */
export function parseResultToErrors(
  result: ParseResult<unknown>,
  context: string,
): string[] {
  if (result.ok) return [];
  return result.errors.map((err) => `${context}: ${err.message}`);
}

/** Map library validation errors to user-friendly messages */
export function validateAmountErrors(
  errors: string[],
): string[] {
  return errors.map((err) => `Estate: ${err}`);
}

/** Heuristic: detect common input issues and suggest fixes */
export function suggestFixes(
  error: string,
): { message: string; hint?: string } {
  const lower = error.toLowerCase();

  if (lower.includes("denominator")) {
    return {
      message: "Check the share denominator",
      hint: "Denominator cannot be zero. Use 1 for whole numbers.",
    };
  }
  if (lower.includes("non-negative")) {
    return {
      message: "Ensure the value is non-negative",
      hint: "Enter a number >= 0 for estate values.",
    };
  }
  if (lower.includes("required")) {
    const field = lower.match(/(\w+) is required/)?.[1];
    return {
      message: `Missing required field: ${field ?? "unknown"}`,
      hint: "Fill in all required fields before calculating.",
    };
  }
  if (lower.includes("gender")) {
    return {
      message: "Select a valid gender",
      hint: "Choose either 'male' or 'female'.",
    };
  }
  if (lower.includes("relationship")) {
    return {
      message: "Select a valid relationship",
      hint: "Choose from the listed relationships.",
    };
  }

  return { message: error, hint: "Review the input values." };
}

/** Wrap a library function call with error handling and async support */
export function withErrorHandling<T, R>(
  fn: (...args: never[]) => T,
  onError: (error: string) => void = (e) => console.error(e),
): [T, string[]] {
  try {
    const result = fn();
    return [result, []];
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : String(e);
    onError(errorMsg);
    return [null as unknown as T, [errorMsg]];
  }
}

/** Async wrapper for library calculation functions */
export async function asyncCalculate<T>(
  fn: () => T,
): Promise<{ success: true; data: T } | { success: false; errors: string[] }> {
  try {
    const data = fn();
    return { success: true, data };
  } catch (e) {
    const errors = [e instanceof Error ? e.message : String(e)];
    return { success: false, errors };
  }
}

/** Format a library error into a user notification message */
export function formatUserError(
  error: string,
  context: string = "Calculation",
): string {
  const { message, hint } = suggestFixes(error);
  return `${context}: ${message}${hint ? ` ${hint}` : ""}`;
}

/** Validate estate amount using library validator and return user errors */
export function validateEstateForUI(
  estate: Partial<EstateAmount>,
): { valid: boolean; errors: string[]; formatted: Record<string, string> } {
  const libErrors = validateAmount(estate as unknown as Amount);
  const userErrors = validateAmountErrors(libErrors);
  const formatted: Record<string, string> = {
    grossEstate: estate.grossEstate !== undefined
      ? `${estate.grossEstate}`
      : "0",
    debts: estate.debts !== undefined ? `${estate.debts}` : "0",
    funeralExpenses: estate.funeralExpenses !== undefined
      ? `${estate.funeralExpenses}`
      : "0",
    bequests: estate.bequests !== undefined ? `${estate.bequests}` : "0",
    netEstate: estate.netEstate !== undefined ? `${estate.netEstate}` : "0",
  };
  return {
    valid: userErrors.length === 0,
    errors: userErrors,
    formatted,
  };
}

/** Extract and format heir calculation errors */
export function formatHeirErrors(
  errors: string[],
  heirIndex: number,
): string[] {
  return errors.map((err) => `Heir #${heirIndex + 1}: ${err}`);
}
