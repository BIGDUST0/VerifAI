# T-007: Compute the score and status of a requirement

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.5, § 8.10
- **Requirements:** FUN-015, FUN-016, FUN-017, DES-003
- **Depends on:** T-006

## Goal

`scoreRequirement(codeChecks, aiChecks)` returns the score and status of a requirement from the results of C1–C3 and of the AI checks, or `NOT EVALUATED` with no score when there is no AI result.

## Context

- **Why:** the score and the colour are what the engineer reads first. They are computed by code, never by the AI, from a fixed rule (FUN-015, FUN-016). This task builds the computation only: no AI call, no validation of the AI response, no page.
- **The module** `src/checks/score.ts` exports exactly:

  ```ts
  import type { CodeCheckResults } from "./code-checks";

  export type AiCheckCode = "A1" | "A2" | "A3" | "A4" | "A5" | "A6" | "A7" | "A8" | "S1";
  export type AiCheckOutcome = "PASS" | "FAIL" | "N/A";
  export type AiCheckResults = Record<AiCheckCode, AiCheckOutcome>;
  export type RequirementScore =
    | { status: "GREEN" | "YELLOW" | "RED"; score: number }
    | { status: "NOT EVALUATED"; score: null };

  export const STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 } as const;
  export function statusFor(score: number, s1Failed: boolean): "GREEN" | "YELLOW" | "RED";
  export function scoreRequirement(
    codeChecks: Pick<CodeCheckResults, "C1" | "C2" | "C3">,
    aiChecks: AiCheckResults | null,
  ): RequirementScore;
  ```

  The AI call of a later task will produce `AiCheckResults` and import the type from this module.
- **`statusFor`** (FUN-016): `"RED"` when `s1Failed` is `true` or `score < STATUS_THRESHOLDS.yellowFrom`; otherwise `"YELLOW"` when `score < STATUS_THRESHOLDS.greenFrom`; otherwise `"GREEN"`.
- **`scoreRequirement`:**
  - `aiChecks === null` (FUN-017): return `{ status: "NOT EVALUATED", score: null }`, whatever `codeChecks` holds.
  - Otherwise (FUN-015) take the 12 outcomes `C1`, `C2`, `C3`, `A1`…`A8`, `S1`. `pass` is the number of `"PASS"`, `total` the number of outcomes that are not `"N/A"`. `score = Math.floor((200 * pass + total) / (2 * total))`. This is 100 × pass / total rounded to the nearest integer with halves rounded up, computed with integers so that no floating-point error can change a half. Return `{ status: statusFor(score, aiChecks.S1 === "FAIL"), score }`.
  - `scoreRequirement` does not check where `"N/A"` appears. Accepting `"N/A"` only for A1, A6 and A8 is the job of the AI response validation of a later task (FUN-009). Tests AC2 rows 8 and 9 use `"N/A"` on A2 on purpose, to reach a total of 8 and prove the rounding of halves, which no valid response can produce.
- **DES-003:** the numbers `60` and `85` are written only in `STATUS_THRESHOLDS`. `statusFor` reads the constant.
- **Tests** go in `tests/checks/score.test.ts`, in a `describe("scoreRequirement", …)` block. They build `codeChecks` as `{ C1, C2, C3, forbiddenTerms: [] }` and `aiChecks` as an object with all nine codes set to `"PASS"`, then overridden by the row's `ai` object (`{ ...allPass, ...ai }`). They assert with `toEqual` against the literal values below. Every `it.each` test uses the title `"$name"`, as in `tests/checks/code-checks.test.ts`.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `129 passed` and no failed test |
| P2 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/checks/score.ts','tests/checks/score.test.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P3 | `code-checks.ts` exports the types this task uses | `node -e "const s=require('fs').readFileSync('src/checks/code-checks.ts','utf8');console.log(['export type CodeCheckOutcome = \"PASS\" \| \"FAIL\";','export type CodeCheckResults = {','  C1: CodeCheckOutcome;','  C2: CodeCheckOutcome;','  C3: CodeCheckOutcome;'].every(x=>s.includes(x)))"` | exit 0; prints `true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P3 the `\|` stands for a plain `|` inside the command; it is escaped only because the command sits in a table.

## Acceptance Criteria

Test ids are `tests/checks/score.test.ts::scoreRequirement > <name>`. Every test fails before the change, because `src/checks/score.ts` does not exist.

| # | When | Then | Test name |
|---|------|------|-----------|
| AC1 | `scoreRequirement` receives C1, C2, C3 `"PASS"` and the nine AI checks `"PASS"` | `{ status: "GREEN", score: 100 }` | `scores a requirement that passes every check` |
| AC2 | `scoreRequirement` receives the `code` outcomes and the `ai` overrides of each row of Table A | the result given | one test per row, built with `it.each` from rows `{ name, code, ai, expected }`, where `code` is `[C1, C2, C3]` |
| AC3 | `scoreRequirement` receives C1, C2, C3 `"FAIL"` and the nine AI checks `"FAIL"` | `{ status: "RED", score: 0 }` | `scores a requirement that fails every check` |
| AC4 | `scoreRequirement` receives C1 `"FAIL"`, C2 `"PASS"`, C3 `"FAIL"` and `aiChecks` `null` | `{ status: "NOT EVALUATED", score: null }` | `reports NOT EVALUATED without a score when there is no AI result` |
| AC5 | `statusFor` receives the `score` and `s1Failed` of each row of Table B | the status given | one test per row, built with `it.each` from rows `{ name, score, s1Failed, expected }` |
| AC6 | `STATUS_THRESHOLDS` is read | it equals `{ yellowFrom: 60, greenFrom: 85 }` | `defines the status thresholds` |
| AC7 | the 129 existing tests run | all pass, unchanged | V3 |

**Table A, `scoreRequirement` (AC2).** The `ai` column lists only the checks that are not `"PASS"`.

| name | code | ai | expected |
|------|------|----|----------|
| `one code check fails` | `["FAIL", "PASS", "PASS"]` | `{}` | `{ status: "GREEN", score: 92 }` |
| `two checks fail` | `["PASS", "FAIL", "PASS"]` | `{ A2: "FAIL" }` | `{ status: "YELLOW", score: 83 }` |
| `N/A checks are left out` | `["PASS", "PASS", "PASS"]` | `{ A1: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL" }` | `{ status: "GREEN", score: 89 }` |
| `a score of 60 is yellow` | `["PASS", "PASS", "FAIL"]` | `{ A1: "N/A", A6: "N/A", A2: "FAIL", A3: "FAIL", A4: "FAIL" }` | `{ status: "YELLOW", score: 60 }` |
| `a score of 58 is red` | `["FAIL", "FAIL", "PASS"]` | `{ A2: "FAIL", A3: "FAIL", A4: "FAIL" }` | `{ status: "RED", score: 58 }` |
| `S1 FAIL is red whatever the score` | `["PASS", "PASS", "PASS"]` | `{ S1: "FAIL" }` | `{ status: "RED", score: 92 }` |
| `S1 N/A is not a failure` | `["PASS", "PASS", "PASS"]` | `{ S1: "N/A" }` | `{ status: "GREEN", score: 100 }` |
| `87.5 rounds up to 88` | `["PASS", "PASS", "PASS"]` | `{ A1: "N/A", A2: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL" }` | `{ status: "GREEN", score: 88 }` |
| `62.5 rounds up to 63` | `["PASS", "PASS", "PASS"]` | `{ A1: "N/A", A2: "N/A", A6: "N/A", A8: "N/A", A3: "FAIL", A4: "FAIL", A5: "FAIL" }` | `{ status: "YELLOW", score: 63 }` |

Row 7 also uses an `"N/A"` that no valid response holds (S1 cannot be N/A): it proves that only `"FAIL"` on S1 forces RED.

**Table B, `statusFor` (AC5):**

| name | score | s1Failed | expected |
|------|-------|----------|----------|
| `59 is red` | `59` | `false` | `"RED"` |
| `60 is yellow` | `60` | `false` | `"YELLOW"` |
| `84 is yellow` | `84` | `false` | `"YELLOW"` |
| `85 is green` | `85` | `false` | `"GREEN"` |
| `0 is red` | `0` | `false` | `"RED"` |
| `100 is green` | `100` | `false` | `"GREEN"` |
| `100 with S1 failed is red` | `100` | `true` | `"RED"` |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/checks/score.test.ts` | exit 0; the Vitest summary reports `20 passed` and no failed test |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| V4 | `node -e "const s=require('fs').readFileSync('src/checks/score.ts','utf8');console.log((s.match(/\b60\b/g)\|\|[]).length, (s.match(/\b85\b/g)\|\|[]).length)"` | exit 0; prints `1 1`: each threshold is written once in the module (DES-003) |
| V5 | the P4 command | exit 0; prints `free` |

In V4 each `\|` stands for a plain `|`; the command uses `||`.

Test count: AC1, AC3, AC4 and AC6 are 4 tests; AC2 adds 9 and AC5 adds 7, for 20 in `tests/checks/score.test.ts`. The suite grows from 129 to 149.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/checks/score.ts`, `tests/checks/score.test.ts`, `docs/reports/T-007-report.md`
- **May change:** nothing else

## Out of Scope

- Validating an AI response, including where `"N/A"` is allowed (a later task, FUN-009).
- Reasons for `NOT EVALUATED`, findings, suggestions, colours in the page, or any display of the result.
- Any change to `src/checks/code-checks.ts`, `src/template/`, `src/app/`, `package.json` or any dependency.
