import type { CodeCheckResults } from "./code-checks";

export type AiCheckCode = "A1" | "A2" | "A3" | "A4" | "A5" | "A6" | "A7" | "A8" | "S1";
export type AiCheckOutcome = "PASS" | "FAIL" | "N/A";
export type AiCheckResults = Record<AiCheckCode, AiCheckOutcome>;
export type RequirementScore =
  | { status: "GREEN" | "YELLOW" | "RED"; score: number }
  | { status: "NOT EVALUATED"; score: null };

export const STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 } as const;

export function statusFor(score: number, s1Failed: boolean): "GREEN" | "YELLOW" | "RED" {
  if (s1Failed || score < STATUS_THRESHOLDS.yellowFrom) return "RED";
  if (score < STATUS_THRESHOLDS.greenFrom) return "YELLOW";
  return "GREEN";
}

export function scoreRequirement(
  codeChecks: Pick<CodeCheckResults, "C1" | "C2" | "C3">,
  aiChecks: AiCheckResults | null,
): RequirementScore {
  if (aiChecks === null) return { status: "NOT EVALUATED", score: null };

  const { C1, C2, C3 } = codeChecks;
  const { A1, A2, A3, A4, A5, A6, A7, A8, S1 } = aiChecks;
  let pass = 0;
  let total = 0;
  for (const outcome of [C1, C2, C3, A1, A2, A3, A4, A5, A6, A7, A8, S1]) {
    if (outcome === "N/A") continue;
    total++;
    if (outcome === "PASS") pass++;
  }

  const score = Math.floor((200 * pass + total) / (2 * total));
  return { status: statusFor(score, S1 === "FAIL"), score };
}
