# T-010: Validate the response of the AI service

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.4, § 8.4, § 8.6
- **Requirements:** IF-002; the response rules of FUN-009, FUN-010, FUN-011, FUN-012, FUN-013, FUN-014
- **Depends on:** T-009

## Goal

`validateReviewResponse(response, codeChecks)` returns, for each requirement of a group, either its validated AI review or the reason it has none: the response does not match the schema, or the requirement's entry breaks a rule.

## Context

- **Why:** IF-002. The AI's answer is untrusted data. A response that does not match the schema gives no result for the whole group. An entry that matches the schema but breaks a rule of spec § 8.8.4 gives no result for that requirement only (decided by the human partner). This task builds the schema and the validation only: no AI call, no SDK, no `reviewRequirements`.
- **Dependency:** install zod with exactly `npm.cmd install --save-exact zod@4.6.7`. That command is the only change allowed to `package.json` and `package-lock.json`.
- **The module** `src/review/response.ts` exports exactly:

  ```ts
  import { z } from "zod";
  import type { CodeCheckResults } from "../checks/code-checks";
  import type { VerificationMethod } from "../template/validate";

  type Judged<R extends string> = { result: R; finding: string | null };
  export type ReviewEntry = {
    index: number;
    A1: Judged<"PASS" | "FAIL" | "N/A">; A2: Judged<"PASS" | "FAIL">; A3: Judged<"PASS" | "FAIL">;
    A4: Judged<"PASS" | "FAIL">; A5: Judged<"PASS" | "FAIL">; A6: Judged<"PASS" | "FAIL" | "N/A">;
    A7: Judged<"PASS" | "FAIL">; A8: Judged<"PASS" | "FAIL" | "N/A">;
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

  export const reviewResponseSchema: z.ZodType<ReviewResponse>;
  export function validateReviewResponse(
    response: unknown,
    codeChecks: Pick<CodeCheckResults, "C1" | "C2" | "C3">[],
  ): ReviewOutcome[];
  ```

  The schema is built with zod: every object rejects unknown keys, `index` is an integer, and every field above is required (`null` where the type allows it). The next task passes the same schema to the SDK as the structured output format.
- **`validateReviewResponse`** returns one outcome per element of `codeChecks`, in the same order. Element `k` (0-based) is the requirement whose `index` is `k + 1`; the order of `reviews` in the response does not matter.
  1. **Schema.** If `reviewResponseSchema` rejects `response`, or `reviews` does not hold exactly one entry for each `index` from 1 to `codeChecks.length`, every outcome is `{ ok: false, reason: "schema" }`.
  2. **Rules.** Otherwise each entry is checked against the rules below. "Not blank" means `.trim() !== ""`. A FAIL check is any of C1–C3 (from `codeChecks`), A1–A8 or S1 whose result is `"FAIL"`.
     - Rule 1: for each of A1–A8, `finding` is a not-blank string if `result` is `"FAIL"`, and `null` otherwise.
     - Rule 2: for S1, `corrections` has at least one pair if `result` is `"FAIL"`, and is empty otherwise; in every pair `wrong` and `correct` are not blank and `wrong !== correct`.
     - Rule 3: `A8.result` is `"N/A"` if and only if C3 is `"FAIL"`.
     - Rule 4: with no FAIL check, `suggestedRequirements` is empty; with at least one, it has exactly 1 element if `A3.result` is `"PASS"` and at least 2 if it is `"FAIL"`; every element is not blank.
     - Rule 5: if `A8.result` or C3 is `"FAIL"`, `suggestedVerificationMethods` has at least one element and no repeated element, and `methodRationale` is not blank; otherwise they are `[]` and `null`.

     An entry that breaks rules gives `{ ok: false, reason: "rule", rule: n }`, with `n` the lowest rule it breaks. An entry that breaks none gives `{ ok: true, review }`, where `review` is the entry without `index`, values unchanged (not trimmed).
- **Tests** go in `tests/review/response.test.ts`, in a `describe("validateReviewResponse", …)` block. Every `it.each` uses the title `"$name"`. They define these helpers and constants exactly:

  ```ts
  const pass = { result: "PASS", finding: null } as const;
  const allPass = (index: number) => ({
    index, A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
    S1: { result: "PASS", corrections: [] },
    suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
  });
  const fail = { result: "FAIL", finding: "F" } as const;
  const DECLARED = { C1: "PASS", C2: "PASS", C3: "PASS" } as const;
  const NO_METHOD = { C1: "PASS", C2: "PASS", C3: "FAIL" } as const;
  const NO_SHALL = { C1: "FAIL", C2: "PASS", C3: "PASS" } as const;
  ```

  A row of Table A or B has `{ name, checks, entry }`. The test calls `validateReviewResponse({ reviews: [{ ...allPass(1), ...entry }] }, [checks])`. For Table A it expects `[{ ok: true, review }]`, where `review` is `{ ...allPass(1), ...entry }` without `index`. For Table B it expects `[{ ok: false, reason: "rule", rule }]`. Assertions use `toEqual`.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| P2 | zod is not a dependency, and the new files do not exist | `node -e "const f=require('fs');console.log(require('./package.json').dependencies.zod, ['src/review','tests/review'].some(p=>f.existsSync(p)))"` | exit 0; prints `undefined false` |
| P3 | The types this task imports exist | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(r('src/checks/code-checks.ts').includes('export type CodeCheckResults = {'), r('src/template/validate.ts').includes('export type VerificationMethod = \"T\" \| \"A\" \| \"R\" \| \"I\";'))"` | exit 0; prints `true true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P3 the `\|` stands for a plain `|`; it is escaped only because the command sits in a table.

## Acceptance Criteria

Test ids are `tests/review/response.test.ts::validateReviewResponse > <name>`. Every test fails before the change, because `src/review/response.ts` does not exist.

| # | When | Then | Test name |
|---|------|------|-----------|
| AC1 | each row of Table A | `[{ ok: true, review }]` as in Context | one test per row, `it.each` |
| AC2 | each row of Table B | `[{ ok: false, reason: "rule", rule }]` | one test per row, `it.each` |
| AC3 | each row of Table C, with `codeChecks` `[DECLARED, DECLARED]` | `[{ ok: false, reason: "schema" }, { ok: false, reason: "schema" }]` | one test per row, `it.each` from rows `{ name, response }` |
| AC4 | `codeChecks` `[DECLARED, DECLARED, DECLARED]`; `reviews` holds, in this order, `allPass(3)`, `{ ...allPass(2), A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] }`, `allPass(1)` | `[{ ok: true, review: R }, { ok: false, reason: "rule", rule: 1 }, { ok: true, review: R }]`, where `R` is `allPass(1)` without `index` | `judges each requirement of a group separately` |
| AC5 | `codeChecks` `[DECLARED]`; entry `{ ...allPass(1), A2: { result: "FAIL", finding: null } }`, which breaks rules 1 and 4 | `[{ ok: false, reason: "rule", rule: 1 }]` | `reports the lowest rule broken` |
| AC6 | the 149 existing tests run | all pass, unchanged | V4 |

**Table A, valid entries (AC1):**

| name | checks | entry |
|------|--------|-------|
| `accepts a requirement that passes every check` | `DECLARED` | `{}` |
| `accepts a failed check with a finding and a suggestion` | `DECLARED` | `{ A2: fail, suggestedRequirements: ["S"] }` |
| `accepts a spelling error with its correction` | `DECLARED` | `{ S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] }, suggestedRequirements: ["S"] }` |
| `accepts a split requirement` | `DECLARED` | `{ A3: fail, suggestedRequirements: ["S1", "S2"] }` |
| `accepts a missing method with a suggested method` | `NO_METHOD` | `{ A8: { result: "N/A", finding: null }, suggestedRequirements: ["S"], suggestedVerificationMethods: ["T", "A"], methodRationale: "R" }` |
| `accepts an unsuited method with a suggested method` | `DECLARED` | `{ A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["I"], methodRationale: "R" }` |
| `accepts a failed code check with a suggestion` | `NO_SHALL` | `{ suggestedRequirements: ["S"] }` |
| `accepts A1 and A6 not applicable` | `DECLARED` | `{ A1: { result: "N/A", finding: null }, A6: { result: "N/A", finding: null } }` |

**Table B, entries that break a rule (AC2):**

| name | checks | entry | rule |
|------|--------|-------|------|
| `rejects a failed check without a finding` | `DECLARED` | `{ A2: { result: "FAIL", finding: null }, suggestedRequirements: ["S"] }` | 1 |
| `rejects a failed check with a blank finding` | `DECLARED` | `{ A2: { result: "FAIL", finding: "  " }, suggestedRequirements: ["S"] }` | 1 |
| `rejects a passed check with a finding` | `DECLARED` | `{ A2: { result: "PASS", finding: "F" } }` | 1 |
| `rejects a not applicable check with a finding` | `DECLARED` | `{ A1: { result: "N/A", finding: "F" } }` | 1 |
| `rejects a spelling error without corrections` | `DECLARED` | `{ S1: { result: "FAIL", corrections: [] }, suggestedRequirements: ["S"] }` | 2 |
| `rejects corrections without a spelling error` | `DECLARED` | `{ S1: { result: "PASS", corrections: [{ wrong: "recieve", correct: "receive" }] } }` | 2 |
| `rejects a correction with a blank word` | `DECLARED` | `{ S1: { result: "FAIL", corrections: [{ wrong: " ", correct: "receive" }] }, suggestedRequirements: ["S"] }` | 2 |
| `rejects a correction that changes nothing` | `DECLARED` | `{ S1: { result: "FAIL", corrections: [{ wrong: "receive", correct: "receive" }] }, suggestedRequirements: ["S"] }` | 2 |
| `rejects A8 not applicable with a declared method` | `DECLARED` | `{ A8: { result: "N/A", finding: null } }` | 3 |
| `rejects A8 judged without a declared method` | `NO_METHOD` | `{ suggestedRequirements: ["S"], suggestedVerificationMethods: ["T"], methodRationale: "R" }` | 3 |
| `rejects a suggestion with no failed check` | `DECLARED` | `{ suggestedRequirements: ["S"] }` | 4 |
| `rejects a failed check without a suggestion` | `DECLARED` | `{ A2: fail }` | 4 |
| `rejects a failed code check without a suggestion` | `NO_SHALL` | `{}` | 4 |
| `rejects one suggestion for a split requirement` | `DECLARED` | `{ A3: fail, suggestedRequirements: ["S"] }` | 4 |
| `rejects two suggestions for a single requirement` | `DECLARED` | `{ A2: fail, suggestedRequirements: ["S1", "S2"] }` | 4 |
| `rejects a blank suggestion` | `DECLARED` | `{ A2: fail, suggestedRequirements: [" "] }` | 4 |
| `rejects an unsuited method without a suggested method` | `DECLARED` | `{ A8: fail, suggestedRequirements: ["S"] }` | 5 |
| `rejects a missing method without a suggested method` | `NO_METHOD` | `{ A8: { result: "N/A", finding: null }, suggestedRequirements: ["S"] }` | 5 |
| `rejects a repeated suggested method` | `DECLARED` | `{ A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["T", "T"], methodRationale: "R" }` | 5 |
| `rejects a suggested method without a rationale` | `DECLARED` | `{ A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["A"] }` | 5 |
| `rejects a blank rationale` | `DECLARED` | `{ A8: fail, suggestedRequirements: ["S"], suggestedVerificationMethods: ["A"], methodRationale: " " }` | 5 |
| `rejects a suggested method that is not needed` | `DECLARED` | `{ suggestedVerificationMethods: ["T"] }` | 5 |
| `rejects a rationale that is not needed` | `DECLARED` | `{ methodRationale: "R" }` | 5 |

**Table C, responses that do not match the schema (AC3):**

| name | response |
|------|----------|
| `rejects a response that is not an object` | `"reviews"` |
| `rejects a response without reviews` | `{}` |
| `rejects an unknown key in the response` | `{ reviews: [allPass(1), allPass(2)], note: "x" }` |
| `rejects an unknown key in an entry` | `{ reviews: [{ ...allPass(1), note: "x" }, allPass(2)] }` |
| `rejects a missing field` | `{ reviews: [allPass(1), { ...allPass(2), methodRationale: undefined }] }` |
| `rejects A2 not applicable` | `{ reviews: [{ ...allPass(1), A2: { result: "N/A", finding: null } }, allPass(2)] }` |
| `rejects S1 not applicable` | `{ reviews: [{ ...allPass(1), S1: { result: "N/A", corrections: [] } }, allPass(2)] }` |
| `rejects an unknown result` | `{ reviews: [{ ...allPass(1), A1: { result: "MAYBE", finding: null } }, allPass(2)] }` |
| `rejects a finding that is not text` | `{ reviews: [{ ...allPass(1), A2: { result: "FAIL", finding: 1 } }, allPass(2)] }` |
| `rejects an unknown method` | `{ reviews: [{ ...allPass(1), suggestedVerificationMethods: ["X"] }, allPass(2)] }` |
| `rejects a fractional index` | `{ reviews: [{ ...allPass(1), index: 1.5 }, allPass(2)] }` |
| `rejects an index out of range` | `{ reviews: [allPass(1), allPass(3)] }` |
| `rejects a repeated index` | `{ reviews: [allPass(1), allPass(1)] }` |
| `rejects a missing entry` | `{ reviews: [allPass(1)] }` |
| `rejects an extra entry` | `{ reviews: [allPass(1), allPass(2), allPass(3)] }` |

In "rejects a missing field" the key `methodRationale` holds `undefined`, which zod treats as a missing required field.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node -e "console.log(require('./package.json').dependencies.zod)"` | exit 0; prints `4.6.7` |
| V2 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V3 | `npx.cmd vitest run tests/review/response.test.ts` | exit 0; the Vitest summary reports `48 passed` and no failed test |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `197 passed` and no failed test |
| V5 | the P4 command | exit 0; prints `free` |

Test count: Table A 8, Table B 23, Table C 15, AC4 and AC5 one each: 48. The suite grows from 149 to 197.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/review/response.ts`, `tests/review/response.test.ts`, `docs/reports/T-010-report.md`
- **May change:** `package.json` and `package-lock.json`, only through `npm.cmd install --save-exact zod@4.6.7`

## Out of Scope

- The Anthropic SDK, the call to the AI service, the request, the system prompt, `reviewRequirements` and its fake implementation (T-011 and later).
- Composing the text shown to the user: the `<ID>.<n> ` prefixes, the `wrong → correct` lines, the reason of `NOT EVALUATED`.
- Any change to `src/checks/`, `src/template/` or `src/app/`.
