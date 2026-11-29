import { runCodeChecks, type CodeCheckResults } from "../checks/code-checks";
import { scoreRequirement, type AiCheckResults } from "../checks/score";
import type { UploadedRequirement, VerificationMethod } from "../template/validate";
import type { RequirementReview } from "./response";
import type { ReviewItem, ReviewRequirements } from "./reviewer";
import { recallVerdicts, rememberVerdicts } from "./verdict-memory";

export const REVIEW_GROUP_SIZE = 10;

export type RequirementResult = {
  row: number;
  id: string;
  text: string;
  verificationMethods: VerificationMethod[];
  codeChecks: CodeCheckResults;
  review: RequirementReview | null;
  source: "memory" | "ai" | null;
  model: string | null;
  notEvaluatedReason: "schema" | "rule" | "error" | "refusal" | null;
  score: number | null;
  status: "GREEN" | "YELLOW" | "RED" | "NOT EVALUATED";
};

export type ReviewProgress = { processed: number; total: number };

export type ReviewJobOptions = {
  reviewRequirements: ReviewRequirements;
  requestedModel: string;
  memoryPath: string;
  onProgress: (progress: ReviewProgress) => void;
};

type Evaluation = Pick<RequirementResult, "review" | "source" | "model" | "notEvaluatedReason">;

export async function runReview(
  requirements: UploadedRequirement[],
  options: ReviewJobOptions,
): Promise<RequirementResult[]> {
  const total = requirements.length;
  const codeChecks = requirements.map(runCodeChecks);
  const items: ReviewItem[] = requirements.map(({ id, text, verificationMethods }, index) => {
    const { C1, C2, C3 } = codeChecks[index];
    return { id, text, verificationMethods, codeChecks: { C1, C2, C3 } };
  });

  const recalled = recallVerdicts(options.memoryPath, options.requestedModel, items);
  const evaluations: Evaluation[] = [];
  const pending: number[] = [];
  for (const [index, stored] of recalled.entries()) {
    if (stored) {
      evaluations[index] = {
        review: stored.review, source: "memory", model: stored.model, notEvaluatedReason: null,
      };
    } else {
      pending.push(index);
    }
  }

  let processed = total - pending.length;
  options.onProgress({ processed, total });

  for (let start = 0; start < pending.length; start += REVIEW_GROUP_SIZE) {
    const group = pending.slice(start, start + REVIEW_GROUP_SIZE);
    const groupItems = group.map((index) => items[index]);
    const batch = await options.reviewRequirements(groupItems);

    for (const [position, index] of group.entries()) {
      const outcome = batch.outcomes[position];
      evaluations[index] = outcome.ok
        ? { review: outcome.review, source: "ai", model: batch.model, notEvaluatedReason: null }
        : { review: null, source: null, model: null, notEvaluatedReason: outcome.reason };
    }

    try {
      rememberVerdicts(options.memoryPath, options.requestedModel, groupItems, batch);
    } catch {
      // A memory write failure must not interrupt the review.
    }
    processed += group.length;
    options.onProgress({ processed, total });
  }

  return requirements.map(({ row, id, text, verificationMethods }, index) => {
    const evaluation = evaluations[index];
    const { review } = evaluation;
    const aiChecks: AiCheckResults | null = review === null ? null : {
      A1: review.A1.result,
      A2: review.A2.result,
      A3: review.A3.result,
      A4: review.A4.result,
      A5: review.A5.result,
      A6: review.A6.result,
      A7: review.A7.result,
      A8: review.A8.result,
      S1: review.S1.result,
    };
    return {
      row, id, text, verificationMethods, codeChecks: codeChecks[index],
      ...evaluation,
      ...scoreRequirement(items[index].codeChecks, aiChecks),
    };
  });
}
