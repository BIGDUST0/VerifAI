import type { CodeCheckResults } from "../checks/code-checks";
import type { VerificationMethod } from "../template/validate";
import type { ReviewOutcome } from "./response";

export type ReviewItem = {
  id: string;
  text: string;
  verificationMethods: VerificationMethod[];
  codeChecks: Pick<CodeCheckResults, "C1" | "C2" | "C3">;
};
export type ItemOutcome = ReviewOutcome | { ok: false; reason: "error" } | { ok: false; reason: "refusal" };
export type BatchReview = { model: string | null; outcomes: ItemOutcome[] };
export type ReviewRequirements = (items: ReviewItem[]) => Promise<BatchReview>;
