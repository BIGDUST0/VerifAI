# T-027: Measure the call limits of the validation tests on the fastest of three calls

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.10, Misura dei limiti sulla chiamata
- **Requirements:** FUN-002
- **Depends on:** T-026

## Goal

The eight tests of `tests/template/validate.test.ts` that limit the duration of `validateUpload` apply their limit to the fastest of three calls.

## Context

- **Why:** each of these tests times one call, so one busy moment of the computer fails it. It stopped T-025: `checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms` took 596 ms and 512 ms against 500 ms, with correct results and unchanged product code. Measured by Claude on 2026-12-15 with 8 busy processes: 3 single calls in 9 were above 500 ms, up to 1428 ms. The fastest of each group of three stayed between 352 and 430 ms.
- **The eight tests** are the ones that contain `performance.now()`:
  1. `reports V01 for a row numbered 40000000 within 500 ms`
  2. `checks 5000 rows sharing a 1000000-character ID within 1000 ms`
  3. `checks 498 rows sharing a 1000000-character Requirement within 1000 ms`
  4. `checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms`
  5. `reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms`
  6. `checks 2500 rows sharing a two-run rich-text Requirement within 500 ms`
  7. `checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms`
  8. `checks 5000 rows sharing a 1000000-character Traceability within 1000 ms`
- **The change** has three parts, written exactly as below.
  1. The import of line 3 becomes:
     ```ts
     import { cellText, validateUpload, type ValidationResult } from "../../src/template/validate";
     ```
  2. After the function `setRow`, inside `describe("validateUpload", …)`, one empty line and this function are added:
     ```ts
       async function fastestOfThree(bytes: ArrayBuffer) {
         const results: ValidationResult[] = [];
         const times: number[] = [];
         for (let call = 0; call < 3; call++) {
           const start = performance.now();
           results.push(await validateUpload(bytes));
           times.push(performance.now() - start);
         }
         return { results, elapsed: Math.min(...times) };
       }
     ```
  3. In each of the eight tests, these four lines (`V01` in test 1, `V12` in the others):
     ```ts
         const start = performance.now();
         const result = await validateUpload(bytes);
         const elapsed = performance.now() - start;
         expect(result).toEqual({ ok: false, errors: [{ code: "V12" }] });
     ```
     become these two, with the same code as before:
     ```ts
         const { results, elapsed } = await fastestOfThree(bytes);
         expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V12" }] }));
     ```
- **What stays:** the test names, the fixtures, the lines `expect(elapsed).toBeLessThan(500);` and `expect(elapsed).toBeLessThan(1000);`, and the third argument of every `it`.
- **The checks:** `tests/scripts/t027/check-timing.cjs` and `tests/scripts/t009/limits.cjs`, written by Claude. Do not change them. `tests/scripts/t025claude/` belongs to Claude's analysis: do not run it.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The test file is the committed one | `git diff --numstat -- tests/template/validate.test.ts` | exit 0; no output |
| P2 | Each of the eight tests times one call | `node tests/scripts/t027/check-timing.cjs` | exit 0; the 6 lines of Table A, column Before |
| P3 | The time limits are the ones of T-009 and T-013 | `node tests/scripts/t009/limits.cjs` | exit 0; the 9 lines of Table B |
| P4 | The suite passes, apart from the defect this task fixes | `npm.cmd test` | either exit 0 with `Tests  342 passed (342)`; or exit 1 where every failed test is one of the eight above and failed with `to be less than 500` or `to be less than 1000` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

Both results of P4 count as passing. Record which one you got.

**Table A, output of `check-timing.cjs`:**

| Before | After |
|--------|-------|
| `16 performance.now()` | `2 performance.now()` |
| `0 await fastestOfThree(bytes);` | `8 await fastestOfThree(bytes);` |
| `0 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V01" }] }));` | `1 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V01" }] }));` |
| `0 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V12" }] }));` | `7 expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "V12" }] }));` |
| `3 expect(elapsed).toBeLessThan(500);` | `3 expect(elapsed).toBeLessThan(500);` |
| `5 expect(elapsed).toBeLessThan(1000);` | `5 expect(elapsed).toBeLessThan(1000);` |

**Table B, output of `limits.cjs`, the same before and after:**

```text
2000 reads a file with a value in row 1048576 within 2000 ms
60000 reports V01 for a row numbered 40000000 within 500 ms
15000 checks 5000 rows sharing a 1000000-character ID within 1000 ms
15000 checks 498 rows sharing a 1000000-character Requirement within 1000 ms
15000 checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms
15000 reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms
120000 checks 2500 rows sharing a two-run rich-text Requirement within 500 ms
120000 checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms
15000 checks 5000 rows sharing a 1000000-character Traceability within 1000 ms
```

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `node tests/scripts/t027/check-timing.cjs` runs | it prints the 6 lines of Table A, column After, in that order | V2 | fails |
| AC2 | `node tests/scripts/t009/limits.cjs` runs | it prints the 9 lines of Table B, in that order | V3 | passes |
| AC3 | `git diff --numstat -- tests/template/validate.test.ts` runs | it prints exactly `28	33	tests/template/validate.test.ts`, fields separated by tabs | V4 | fails |
| AC4 | the validation tests run | all 66 pass | V5 | not required: the failure depends on timing; AC1 is the red evidence |

## Verification

Run from the repository root, in this order.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `node tests/scripts/t027/check-timing.cjs` | exit 0; the 6 lines of Table A, column After |
| V3 | `node tests/scripts/t009/limits.cjs` | exit 0; the 9 lines of Table B |
| V4 | `git diff --numstat -- tests/template/validate.test.ts` | exit 0; `28	33	tests/template/validate.test.ts` |
| V5 | `npx.cmd vitest run tests/template/validate.test.ts` | exit 0; the Vitest summary reports `Tests  66 passed (66)` |
| V6 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  17 passed (17)` and `Tests  342 passed (342)` |
| V7 | the P5 command, after V6 | exit 0; prints `free` |

Run P4, V5 and V6 one after the other, when the computer runs no other heavy work (spec § 8.10). If the only failure of P4 or V6 is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report.

A warning of git about line endings on standard error is not output of P1 or V4.

The task is done when every command gives its expected result.

## Files

- **May change:** `tests/template/validate.test.ts`, only the three parts named in Context
- **May create:** `docs/reports/T-027-report.md`

## Out of Scope

- Any change to `src/`, to the fixtures, to the limits of 500 and 1000 ms, or to the third argument of `it`.
- Any change to the tests of `validate.test.ts` that do not contain `performance.now()`, or to other test files, such as the 5000 ms limit in `tests/server/startup.test.ts`.
- Any change to `vitest.config.ts`.
- The results table of T-025.
