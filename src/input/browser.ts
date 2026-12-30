import type { RawEstateAmountInput, RawHeirInput } from "./types.ts";

function formDataString(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return value === null ? undefined : String(value);
}

export function formDataToHeirInput(formData: FormData): RawHeirInput {
  return {
    id: formDataString(formData, "id") ?? "",
    name: formDataString(formData, "name") ?? "",
    relationship: formDataString(formData, "relationship") ?? "",
    gender: formDataString(formData, "gender") ?? "",
    status: formDataString(formData, "status"),
    presence: formDataString(formData, "presence"),
    isHijabBlocked: formDataString(formData, "isHijabBlocked"),
    prescribedShareNumerator: formDataString(formData, "prescribedShareNumerator"),
    prescribedShareDenominator: formDataString(formData, "prescribedShareDenominator"),
    residuaryShareNumerator: formDataString(formData, "residuaryShareNumerator"),
    residuaryShareDenominator: formDataString(formData, "residuaryShareDenominator"),
    priority: formDataString(formData, "priority"),
    notes: formDataString(formData, "notes"),
  };
}

export function formDataToEstateAmountInput(
  formData: FormData,
): RawEstateAmountInput {
  return {
    grossEstate: formDataString(formData, "grossEstate") ?? "",
    debts: formDataString(formData, "debts") ?? "",
    funeralExpenses: formDataString(formData, "funeralExpenses") ?? "",
    bequests: formDataString(formData, "bequests"),
    currency: formDataString(formData, "currency"),
  };
}

export function searchParamsToHeirInput(params: URLSearchParams): RawHeirInput {
  const get = (name: string): string | undefined => {
    const value = params.get(name);
    return value === null ? undefined : value;
  };
  return {
    id: get("id") ?? "",
    name: get("name") ?? "",
    relationship: get("relationship") ?? "",
    gender: get("gender") ?? "",
    status: get("status"),
    presence: get("presence"),
    isHijabBlocked: get("isHijabBlocked"),
    prescribedShareNumerator: get("prescribedShareNumerator"),
    prescribedShareDenominator: get("prescribedShareDenominator"),
    residuaryShareNumerator: get("residuaryShareNumerator"),
    residuaryShareDenominator: get("residuaryShareDenominator"),
    priority: get("priority"),
    notes: get("notes"),
  };
}

export function searchParamsToEstateAmountInput(
  params: URLSearchParams,
): RawEstateAmountInput {
  const get = (name: string): string | undefined => {
    const value = params.get(name);
    return value === null ? undefined : value;
  };
  return {
    grossEstate: get("grossEstate") ?? "",
    debts: get("debts") ?? "",
    funeralExpenses: get("funeralExpenses") ?? "",
    bequests: get("bequests"),
    currency: get("currency"),
  };
}

export function parseDOMFormHeirInput(form: HTMLFormElement): RawHeirInput {
  return formDataToHeirInput(new FormData(form));
}

export function parseDOMFormEstateAmountInput(
  form: HTMLFormElement,
): RawEstateAmountInput {
  return formDataToEstateAmountInput(new FormData(form));
}

export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("failed to read file"));
    reader.readAsText(file);
  });
}
