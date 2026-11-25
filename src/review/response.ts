import { z } from "zod";
import type { CodeCheckResults } from "../checks/code-checks";
import type { VerificationMethod } from "../template/validate";

type Judged<R extends string> = { result: R; finding: string | null };

export type ReviewEntry = {
  index: number;
  A1: Judged<"PASS" | "FAIL" | "N/A">;
  A2: Judged<"PASS" | "FAIL">;
  A3: Judged<"PASS" | "FAIL">;
  A4: Judged<"PASS" | "FAIL">;
  A5: Judged<"PASS" | "FAIL">;
  A6: Judged<"PASS" | "FAIL" | "N/A">;
  A7: Judged<"PASS" | "FAIL">;
  A8: Judged<"PASS" | "FAIL" | "N/A">;
  S1: { result: "PASS" | "FAIL"; corrections: { wrong: string; correct: string }[] };
  suggestedRequirements: string[];
  suggestedVerificationMethods: VerificationMethod[];
  methodRationale: string | null;
};
export type ReviewResponse = { reviews: ReviewEntry[] };
export type RequirementReview = Omit<ReviewEntry, "index">;
export type ReviewOutcome =
  | { ok: true; review: RequirementReview }
  | { ok: false; reason: "schema" }
  | { ok: false; reason: "rule"; rule: 1 | 2 | 3 | 4 | 5 };

const passFail = z.enum(["PASS", "FAIL"]);
const judged = z.strictObject({ result: passFail, finding: z.string().nullable() });
const judgedWithNA = z.strictObject({
  result: z.enum(["PASS", "FAIL", "N/A"]),
  finding: z.string().nullable(),
});

export const reviewResponseSchema: z.ZodType<ReviewResponse> = z.strictObject({
  reviews: z.array(z.strictObject({
    index: z.int(),
    A1: judgedWithNA,
    A2: judged,
    A3: judged,
    A4: judged,
    A5: judged,
    A6: judgedWithNA,
    A7: judged,
    A8: judgedWithNA,
    S1: z.strictObject({
      result: passFail,
      corrections: z.array(z.strictObject({ wrong: z.string(), correct: z.string() })),
    }),
    suggestedRequirements: z.array(z.string()),
    suggestedVerificationMethods: z.array(z.enum(["T", "A", "R", "I"])),
    methodRationale: z.string().nullable(),
  })),
});

function notBlank(text: string | null): boolean {
  return text !== null && text.trim() !== "";
}

function firstBrokenRule(
  review: RequirementReview,
  checks: Pick<CodeCheckResults, "C1" | "C2" | "C3">,
): 1 | 2 | 3 | 4 | 5 | undefined {
  const { A1, A2, A3, A4, A5, A6, A7, A8, S1 } = review;
  const judgedChecks = [A1, A2, A3, A4, A5, A6, A7, A8];
  if (judgedChecks.some(({ result, finding }) =>
    result === "FAIL" ? !notBlank(finding) : finding !== null
  )) return 1;

  const { corrections } = S1;
  const spellingFailed = S1.result === "FAIL";
  if (spellingFailed !== (corrections.length > 0) || corrections.some(({ wrong, correct }) =>
    !notBlank(wrong) || !notBlank(correct) || wrong === correct
  )) return 2;

  const noMethod = checks.C3 === "FAIL";
  if ((A8.result === "N/A") !== noMethod) return 3;

  const suggestions = review.suggestedRequirements;
  const hasFailure = checks.C1 === "FAIL" || checks.C2 === "FAIL" || noMethod ||
    spellingFailed || judgedChecks.some(({ result }) => result === "FAIL");
  if (hasFailure) {
    const countIsValid = A3.result === "FAIL" ? suggestions.length >= 2 : suggestions.length === 1;
    if (!countIsValid || suggestions.some((suggestion) => !notBlank(suggestion))) return 4;
  } else if (suggestions.length !== 0) {
    return 4;
  }

  const { suggestedVerificationMethods: methods, methodRationale } = review;
  if (noMethod || A8.result === "FAIL") {
    if (methods.length === 0 || new Set(methods).size !== methods.length || !notBlank(methodRationale)) return 5;
  } else if (methods.length !== 0 || methodRationale !== null) {
    return 5;
  }
}

export function validateReviewResponse(
  response: unknown,
  codeChecks: Pick<CodeCheckResults, "C1" | "C2" | "C3">[],
): ReviewOutcome[] {
  const rejectGroup = (): ReviewOutcome[] => codeChecks.map(() => ({ ok: false, reason: "schema" }));
  const parsed = reviewResponseSchema.safeParse(response);
  if (!parsed.success || parsed.data.reviews.length !== codeChecks.length) return rejectGroup();

  const reviews = [...parsed.data.reviews].sort((left, right) => left.index - right.index);
  if (reviews.some((entry, position) => entry.index !== position + 1)) return rejectGroup();

  return reviews.map(({ index, ...review }, position) => {
    const rule = firstBrokenRule(review, codeChecks[position]);
    return rule === undefined ? { ok: true, review } : { ok: false, reason: "rule", rule };
  });
}
