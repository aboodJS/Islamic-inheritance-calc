export type HeirGender = "male" | "female";

export type HeirRelationship =
  | "spouse"
  | "son"
  | "daughter"
  | "father"
  | "mother"
  | "paternal_grandfather"
  | "maternal_grandmother"
  | "paternal_grandmother"
  | "full_brother"
  | "full_sister"
  | "paternal_brother"
  | "paternal_sister"
  | "maternal_brother"
  | "maternal_sister"
  | "paternal_uncle"
  | "paternal_aunt"
  | "maternal_uncle"
  | "maternal_aunt"
  | "daughter_of_son"
  | "daughter_of_full_brother"
  | "daughter_of_paternal_brother"
  | "granddaughter"
  | "other"
  | "unknown";

export type HeirStatus =
  | "alive"
  | "deceased"
  | "missing"
  | "disqualified"
  | "unknown";

export type HeirPresence = "present" | "absent" | "unknown";

export interface Fraction {
  numerator: number;
  denominator: number;
}

export interface Heir {
  id: string;
  name: string;
  relationship: HeirRelationship;
  gender: HeirGender;
  status: HeirStatus;
  presence: HeirPresence;
  isHijabBlocked: boolean;
  prescribedShare?: Fraction;
  residuaryShare?: Fraction;
  calculatedShare?: Fraction;
  priority: number;
  notes?: string;
}

export interface Heirs {
  heirs: Heir[];
}

export function makeHeir(input: {
  id: string;
  name: string;
  relationship: HeirRelationship;
  gender: HeirGender;
  status?: HeirStatus;
  presence?: HeirPresence;
  isHijabBlocked?: boolean;
  prescribedShare?: Fraction;
  residuaryShare?: Fraction;
  priority?: number;
  notes?: string;
}): Heir {
  return {
    id: input.id,
    name: input.name,
    relationship: input.relationship,
    gender: input.gender,
    status: input.status ?? "alive",
    presence: input.presence ?? "present",
    isHijabBlocked: input.isHijabBlocked ?? false,
    prescribedShare: input.prescribedShare,
    residuaryShare: input.residuaryShare,
    priority: input.priority ?? 0,
    notes: input.notes,
    calculatedShare: undefined,
  };
}

export function emptyFraction(): Fraction {
  return { numerator: 0, denominator: 1 };
}

export function fraction(numerator: number, denominator: number = 1): Fraction {
  if (denominator === 0) {
    throw new Error("Fraction denominator cannot be zero");
  }
  return { numerator, denominator };
}

export function isValidFraction(f: Fraction): boolean {
  return (
    f.denominator !== 0 &&
    Number.isFinite(f.numerator) &&
    Number.isFinite(f.denominator)
  );
}

export function equalFractions(a: Fraction, b: Fraction): boolean {
  return a.numerator * b.denominator === b.numerator * a.denominator;
}

export function addFractions(a: Fraction, b: Fraction): Fraction {
  return {
    numerator: a.numerator * b.denominator + b.numerator * a.denominator,
    denominator: a.denominator * b.denominator,
  };
}

export function multiplyFractions(a: Fraction, b: Fraction): Fraction {
  return {
    numerator: a.numerator * b.numerator,
    denominator: a.denominator * b.denominator,
  };
}

export function fractionToNumber(f: Fraction): number {
  return f.numerator / f.denominator;
}

export function sumShares(heirs: Heir[]): Fraction {
  return heirs.reduce((acc, h) => {
    const share = h.calculatedShare ?? emptyFraction();
    return addFractions(acc, share);
  }, emptyFraction());
}

export function livingHeirs(heirs: Heir[]): Heir[] {
  return heirs.filter((h) => h.status === "alive" && h.presence === "present");
}

export function heirsByRelationship(
  heirs: Heir[],
  relationship: HeirRelationship,
): Heir[] {
  return heirs.filter((h) => h.relationship === relationship);
}

export function isBlockedByHijab(heir: Heir): boolean {
  return heir.isHijabBlocked;
}
