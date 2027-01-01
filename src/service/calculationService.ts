import type {
  Heir,
  HeirRelationship,
  HeirGender,
  HeirStatus,
  HeirPresence,
  Fraction,
} from "../models/heirs.js";
import type {
  EstateAmount,
  IndividualShare,
  DistributionResult,
  ClaimPriority,
  Amount,
} from "../models/amount.js";
import type {
  CalculationResult,
  FormValidationErrors,
  CalculationMode,
} from "./types.ts";
import {
  makeHeir,
  makeEstateAmount,
  distributeShares,
  applyResiduary,
  sumShares,
  livingHeirs,
  heirsByRelationship,
  isBlockedByHijab,
  emptyFraction,
  fraction,
  fractionToNumber,
} from "../models/index.js";
import type { ParseResult } from "../input/types.ts";
import {
  withErrorHandling,
  asyncCalculate,
  formatUserError,
  validateEstateForUI,
  formatUserError as formatErr,
} from "./errorHandler.ts";
import type { HTMLFormElement } from "https://deno.land/x/typespec_vite_mcp/types-dom/mod.ts";

/** Progress callback type for calculation updates */
type ProgressCallback = (progress: {
  phase: string;
  percentage: number;
  message: string;
}) => void;

/** Result of a calculation operation */
export type CalculationStatus =
  | "idle"
  | "calculating"
  | "complete"
  | "error";

export interface CalculationProgress {
  status: CalculationStatus;
  phase: string;
  percentage: number;
  message: string;
}

/** Main calculation service state */
export class CalculationService {
  private status: CalculationStatus = "idle";
  private progress: CalculationProgress = {
    status: "idle",
    phase: "",
    percentage: 0,
    message: "",
  };
  private onProgress?: (progress: CalculationProgress) => void;

  /** Set progress callback */
  public onUpdate(callback: (progress: CalculationProgress) => void): void {
    this.onProgress = callback;
  }

  /** Notify progress update */
  private notify(phase: string, percentage: number, message: string): void {
    this.progress = { status: this.status, phase, percentage, message };
    this.onProgress?.(this.progress);
  }

  /** Update status */
  private setStatus(status: CalculationStatus): void {
    this.status = status;
    this.notify(this.status, this.progress.percentage, this.progress.message);
  }

  /** Calculate estate amount from form values */
  public async calculateEstateFromForm(
    form: HTMLFormElement,
    progress?: (p: CalculationProgress) => void,
  ): Promise<{
    success: boolean;
    estate?: EstateAmount;
    errors: string[];
    formatted: Record<string, string>;
  }> {
    if (progress) this.onUpdate = progress;

    this.setStatus("calculating");
    this.notify("parsing form", 5, "Parsing estate form values...");

    const { values, errors: formErrors } = parseEstateForm(form);

    if (formErrors.grossEstate || formErrors.debts || formErrors.funeralExpenses) {
      this.setStatus("error");
      return {
        success: false,
        errors: formatHeirErrors(formErrors as string[], 0),
        formatted: {},
      };
    }

    this.notify("validating estate", 50, "Validating estate amount...");

    const validation = validateEstateForUI(values as unknown as Amount);
    if (!validation.valid) {
      this.setStatus("error");
      return {
        success: false,
        errors: validation.errors,
        formatted: validation.formatted,
      };
    }

    this.notify("computing estate", 80, "Calculating net estate...");

    const [estate, estateErr] = withErrorHandling(() =>
      makeEstateAmount({
        grossEstate: values.grossEstate,
        debts: values.debts,
        funeralExpenses: values.funeralExpenses,
        bequests: values.bequests,
        currency: values.currency,
      })
    );

    if (estateErr.length > 0) {
      this.setStatus("error");
      return {
        success: false,
        errors: estateErr,
        formatted: {},
      };
    }

    this.setStatus("complete");
    this.notify("complete", 100, "Estate calculated successfully");

    return {
      success: true,
      estate,
      errors: [],
      formatted: {
        grossEstate: `${estate.grossEstate}`,
        debts: `${estate.debts}`,
        funeralExpenses: `${estate.funeralExpenses}`,
        bequests: estate.bequests !== undefined ? `${estate.bequests}` : "0",
        netEstate: `${estate.netEstate}`,
        currency: estate.currency ?? "USD",
      },
    };
  }

  /** Calculate distribution from heirs and shares map */
  public async calculateDistributionFromHeirs(
    estate: EstateAmount,
    heirs: Heir[],
    sharesMap: Map<string, Fraction>,
    progress?: (p: CalculationProgress) => void,
  ): Promise<{
    success: boolean;
    distribution?: DistributionResult;
    errors: string[];
    ui: ReturnType<typeof import("./service/formIntegration.ts").distributionToUI>;
  }> {
    if (progress) this.onUpdate = progress;

    this.setStatus("calculating");
    this.notify("distributing", 5, "Calculating shares distribution...");

    const [distribution, distErr] = withErrorHandling(() =>
      distributeShares(estate, heirs, sharesMap)
    );

    if (distErr.length > 0) {
      this.setStatus("error");
      return {
        success: false,
        errors: distErr,
        ui: { netEstate: "0", totalDistributed: "0", remainder: "0", shares: [], currency: "USD" },
      };
    }

    this.notify("applying residuary", 50, "Applying residuary rules...");

    const [finalResult, residErr] = withErrorHandling(() =>
      applyResiduary(distribution, estate, heirs.filter(h => h.status === "alive" && h.presence === "present"), new Map())
    );

    if (residErr.length > 0) {
      this.setStatus("error");
      return {
        success: false,
        errors: residErr,
        ui: { netEstate: "0", totalDistributed: "0", remainder: "0", shares: [], currency: "USD" },
      };
    }

    this.setStatus("complete");
    this.notify("complete", 100, "Distribution calculated successfully");

    const ui = distributionToUI(finalResult, estate.currency);

    return {
      success: true,
      distribution: finalResult,
      errors: [],
      ui,
    };
  }

  /** Calculate full distribution from raw form values and heir data */
  public async calculateFullFromForm(
    estateForm: HTMLFormElement,
    heirForms: HTMLFormElement[],
    progress?: (p: CalculationProgress) => void,
  ): Promise<{
    success: boolean;
    result?: CalculationResult;
    errors: string[];
  }> {
    if (progress) this.onUpdate = progress;

    this.setStatus("calculating");
    this.notify("starting", 5, "Starting full calculation...");

    // Calculate estate first
    const estateResult = await this.calculateEstateFromForm(estateForm, progress);
    if (!estateResult.success) {
      this.setStatus("error");
      return {
        success: false,
        errors: estateResult.errors,
        result: undefined,
      };
    }

    this.notify("estate complete", 30, "Estate calculated, now processing heirs...");

    // Parse heir forms
    const parsedHeirs: Heir[] = [];
    const heirErrors: string[][] = [];

    for (let i = 0; i < heirForms.length; i++) {
      const { values, errors } = parseHeirForm(heirForms[i]);
      heirErrors.push(errors);

      if (errors.length > 0) {
        // Continue with valid heirs, mark invalid ones
        continue;
      }

      try {
        const heir = makeHeir({
          id: values.id,
          name: values.name,
          relationship: values.relationship,
          gender: values.gender,
          status: values.status ?? "alive",
          presence: values.presence ?? "present",
          isHijabBlocked: values.isHijabBlocked,
          prescribedShare: values.prescribedShareNumerator && values.prescribedShareDenominator
            ? fraction(values.prescribedShareNumerator, values.prescribedShareDenominator)
            : undefined,
          residuaryShare: values.residuaryShareNumerator && values.residuaryShareDenominator
            ? fraction(values.residuaryShareNumerator, values.residuaryShareDenominator)
            : undefined,
          priority: values.priority ?? 0,
          notes: values.notes,
        });
        parsedHeirs.push(heir);
      } catch (e) {
        heirErrors[i].push(`Failed to create heir: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    this.notify("heirs parsed", 60, `Parsed ${parsedHeirs.length} valid heirs`);

    // Filter living and present heirs
    const living = livingHeirs(parsedHeirs);

    this.notify("distributing", 70, "Calculating share distribution...");

    // Build shares map from heir prescribed shares
    const sharesMap = new Map<string, Fraction>();
    for (const heir of living) {
      if (heir.prescribedShare) {
        sharesMap.set(heir.id, heir.prescribedShare);
      }
    }

    // Calculate distribution
    const distResult = await this.calculateDistributionFromHeirs(
      estateResult.estate!,
      living,
      sharesMap,
      progress,
    );
    if (!distResult.success) {
      this.setStatus("error");
      return {
        success: false,
        errors: distResult.errors,
        result: undefined,
      };
    }

    this.notify("formatting", 90, "Formatting results for UI...");

    // Format results
    const individualShares = distResult.distribution!.shares.map((share) => {
      const heir = parsedHeirs.find((h) => h.id === share.heirId);
      if (!heir) return null;
      return {
        id: heir.id,
        name: heir.name,
        relationship: heir.relationship,
        gender: heir.gender,
        status: heir.status,
        presence: heir.presence,
        isHijabBlocked: heir.isHijabBlocked,
        prescribedShare: heir.prescribedShare
          ? `${heir.prescribedShare.numerator}/${heir.prescribedShare.denominator}`
          : "0/1",
        residuaryShare: heir.residuaryShare
          ? `${heir.residuaryShare.numerator}/${heir.residuaryShare.denominator}`
          : undefined,
        calculatedShare: share.share
          ? `${share.share.numerator}/${share.share.denominator}`
          : undefined,
        amount: share.amount.toLocaleString(),
        priority: share.priority,
        notes: heir.notes ?? "",
      };
    }).filter((s): s is NonNullNotUndefined<ReturnType<typeof import("./service/formIntegration.ts").CalculatedHeir>> => s !== null);

    const formattedResult: CalculationResult = {
      netEstate: estateResult.estate!.netEstate,
      totalDistributed: distResult.distribution!.totalDistributed,
      remainder: distResult.distribution!.remainder,
      currency: estateResult.estate!.currency ?? "USD",
      individualShares,
    };

    this.setStatus("complete");
    this.notify("complete", 100, "Full calculation complete");

    return {
      success: true,
      result: formattedResult,
      errors: [],
    };
  }
}

export { CalculationService, CalculationProgress, CalculationStatus };
