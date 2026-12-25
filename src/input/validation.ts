import type { ValidationError } from "./types.ts";

export interface ValidationRule<T> {
  field: string;
  test: (value: T) => ValidationError[] | undefined;
}

export function requiredRule<T>(
  field: string,
  getValue: (value: T) => unknown,
  message?: string,
): ValidationRule<T> {
  return {
    field,
    test: (value) => {
      const v = getValue(value);
      if (v === undefined || v === null || v === "") {
        return [{ field, message: message ?? `${field} is required` }];
      }
      return undefined;
    },
  };
}

export function nonNegativeNumberRule(
  field: string,
  getValue: (value: unknown) => unknown,
  message?: string,
): ValidationRule<unknown> {
  return {
    field,
    test: (value) => {
      const v = getValue(value);
      if (v === undefined || v === null || v === "") return undefined;
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) {
        return [{ field, message: message ?? `${field} must be a non-negative number` }];
      }
      return undefined;
    },
  };
}

export function enumRule<T>(
  field: string,
  getValue: (value: T) => unknown,
  allowed: readonly unknown[],
  message?: string,
): ValidationRule<T> {
  return {
    field,
    test: (value) => {
      const v = getValue(value);
      if (v === undefined || v === null || v === "") return undefined;
      if (!allowed.includes(v)) {
        return [
          { field, message: message ?? `${field} must be one of: ${allowed.join(", ")}` },
        ];
      }
      return undefined;
    },
  };
}

export function runRules<T>(value: T, rules: readonly ValidationRule<T>[]): ValidationError[] {
  const errors: ValidationError[] = [];
  for (const rule of rules) {
    const result = rule.test(value);
    if (result) errors.push(...result);
  }
  return errors;
}
