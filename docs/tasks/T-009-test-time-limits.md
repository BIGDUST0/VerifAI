# T-009: Give the slow-fixture validation tests a time limit that covers their fixture

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.10, Limiti di tempo dei test
- **Requirements:** FUN-002
- **Depends on:** T-008
- **Revision:** 3.
  - Revision 1 was BLOCKED at P3, a run under 8 busy processes that expected exactly 2 timeouts. Under that load the result depends on everything else the machine runs: Codex's run had 4 timeouts and 2 failed call limits. The spec now requires the suite to pass when the machine runs no other heavy work, and the load checks are removed.
  - Revision 2 was BLOCKED at P3, which accepted one timeout of AC27 or AC28 but not both in the same run. Both are the defect this task fixes, so P3 now accepts one or both.
  - The change to the test file is the same in every revision.

## Goal

`npm.cmd test` passes three times in a row: no test of `tests/template/validate.test.ts` exceeds its time limit while it builds its fixture.

## Context

- **Why:** `docs/ecss/TR.md` § 5.1, PB-5. Three tests of T-005 build a large workbook with exceljs before the call they measure. The time limit of the test, the third argument of `it`, covers that build too. In the whole suite, `validate.test.ts` runs in parallel with `tests/server/startup.test.ts`, which runs `next build`. There AC27 and AC28 take 13–17 s against a limit of 15 000 ms. On 2026-11-24, 4 of 12 whole-suite runs made without artificial load failed this way, including both P4 runs of revision 1.
- **Measured** on this machine on 2026-11-24 with `tests/scripts/t009/measure.cjs`, outside the suite:

  | Test (T-005 AC) | Fixture, idle | Call, idle | Limit now | Limit after |
  |-----------------|---------------|------------|-----------|-------------|
  | AC21 `reports V01 for a row numbered 40000000 within 500 ms` | 5.7–6.5 s | 12–58 ms | 15000 | 60000 |
  | AC27 `checks 2500 rows sharing a two-run rich-text Requirement within 500 ms` | 9.1–10.4 s | 104–160 ms | 15000 | 120000 |
  | AC28 `checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms` | 9.1–10.1 s | 115–167 ms | 15000 | 120000 |

- **The change:** only the third argument of `it` of these three tests, from `15000` to the value in the column "Limit after". Nothing else in the file changes: not the fixtures, not the assertions, not the `toBeLessThan(500)` and `toBeLessThan(1000)` on the call. Those limits detect the costs found in the T-005 review.
- **Machine load:** run V4, V5 and V6 one after the other, while the machine runs no other heavy work: no other test run, build, install, or load script. Under heavy load the suite is not required to pass (spec § 8.10). `tests/scripts/t009/under-load.cjs` and `measure.cjs` belong to the analysis of revision 1: do not run them.
- **The check:** `tests/scripts/t009/limits.cjs`, written by Claude, prints one line `<limit> <test name>` for every test of `validate.test.ts` that passes a time limit to `it`. Do not change it.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The test file is the committed one | `git diff --numstat -- tests/template/validate.test.ts` | exit 0; no output |
| P2 | The time limits are the ones above | `node tests/scripts/t009/limits.cjs` | exit 0; prints the 8 lines of Table A, column Before |
| P3 | The suite passes, apart from PB-5 | `npm.cmd test` | either exit 0 with the Vitest summary `149 passed` and no failed test; or exit 1 where every failed test is AC27 or AC28 above, each failed with `Test timed out in 15000ms`, and all the other tests passed (summary `1 failed \| 148 passed` or `2 failed \| 147 passed`) |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

Every result P3 lists counts as passing: the failures it allows are the defect this task fixes. Record which one you got. In P3 each `\|` stands for the plain `|` that Vitest prints; it is escaped only because the text sits in a table.

**Table A, explicit time limits (`limits.cjs`):**

| Before | After |
|--------|-------|
| `2000 reads a file with a value in row 1048576 within 2000 ms` | `2000 reads a file with a value in row 1048576 within 2000 ms` |
| `15000 reports V01 for a row numbered 40000000 within 500 ms` | `60000 reports V01 for a row numbered 40000000 within 500 ms` |
| `15000 checks 5000 rows sharing a 1000000-character ID within 1000 ms` | `15000 checks 5000 rows sharing a 1000000-character ID within 1000 ms` |
| `15000 checks 498 rows sharing a 1000000-character Requirement within 1000 ms` | `15000 checks 498 rows sharing a 1000000-character Requirement within 1000 ms` |
| `15000 checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms` | `15000 checks 5000 rows sharing a 1000000-character Verification Method within 1000 ms` |
| `15000 reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms` | `15000 reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms` |
| `15000 checks 2500 rows sharing a two-run rich-text Requirement within 500 ms` | `120000 checks 2500 rows sharing a two-run rich-text Requirement within 500 ms` |
| `15000 checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms` | `120000 checks 2500 rows sharing a hyperlinked two-run rich-text Verification Method within 500 ms` |

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `node tests/scripts/t009/limits.cjs` runs | it prints the 8 lines of Table A, column After, in that order | V2 | fails |
| AC2 | `git diff --numstat -- tests/template/validate.test.ts` runs | it prints exactly `3	3	tests/template/validate.test.ts`, fields separated by tabs: three lines changed, nothing else | V3 | fails |
| AC3 | `npm.cmd test` runs three times in a row on a machine with no other heavy work | each run passes all 149 tests | V4, V5, V6 | not required: the failure depends on timing; AC1 is the red evidence |

## Verification

Run from the repository root, in this order.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `node tests/scripts/t009/limits.cjs` | exit 0; the 8 lines of Table A, column After |
| V3 | `git diff --numstat -- tests/template/validate.test.ts` | exit 0; `3	3	tests/template/validate.test.ts` |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| V6 | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| V7 | the P4 command | exit 0; prints `free` |

For V4–V6, copy into the report the lines Vitest prints for AC27 and AC28, which end with their duration in ms.

The task is done when every command gives its expected result.

## Files

- **May change:** `tests/template/validate.test.ts`, only the three numbers named in Context; `docs/reports/T-009-report.md`, raising its revision to 3

## Out of Scope

- Any change to `src/`, to the fixtures, to the assertions, or to the limits `toBeLessThan(500)` and `toBeLessThan(1000)`.
- Any change to `vitest.config.ts`, such as running test files one at a time.
- Making the fixtures faster or smaller.
- Running the suite or the scripts of `tests/scripts/t009/` under artificial load.
