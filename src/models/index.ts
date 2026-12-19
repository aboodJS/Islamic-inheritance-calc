export type {
  HeirGender,
  HeirRelationship,
  HeirStatus,
  HeirPresence,
  Fraction,
  Heir,
  Heirs,
} from "./heirs.js";
export {
  makeHeir,
  emptyFraction,
  fraction,
  isValidFraction,
  equalFractions,
  addFractions,
  multiplyFractions,
  fractionToNumber,
  sumShares,
  livingHeirs,
  heirsByRelationship,
  isBlockedByHijab,
} from "./heirs.js";

export type {
  ClaimPriority,
  EstateAmount,
  IndividualShare,
  DistributionResult,
  Amount,
} from "./amount.js";
export {
  makeEstateAmount,
  distributeShares,
  applyResiduary,
  emptyAmount,
  validateAmount,
  formatAmount,
  CLAIM_PRIORITY_ORDER,
} from "./amount.js";
