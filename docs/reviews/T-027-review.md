# T-027 Review

- **Task:** docs/tasks/T-027-fastest-of-three.md
- **Report:** docs/reports/T-027-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-12-15, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port probe, before V5 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `node tests/scripts/t027/check-timing.cjs` | 0 | the 6 lines of Table A, column After | PASS |
| V3 | `node tests/scripts/t009/limits.cjs` | 0 | the 9 lines of Table B | PASS |
| V4 | `git diff --numstat -- tests/template/validate.test.ts` | 0 | `28	33	tests/template/validate.test.ts` | PASS |
| V5 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  66 passed (66)` | PASS |
| V6 | `npm.cmd test` | 0 | `Test Files  17 passed (17)`, `Tests  342 passed (342)` | PASS |
| V7 | port probe, after V6 | 0 | `free` | PASS |

V5 and V6 passed at the first run. Every result in the report matches.

Further checks:

- **The tests still detect a slow validator.** `tests/scripts/t027claude/mutants.cjs` runs each of the eight tests of the changed file, one process per test, against the real validator and against a slow one that returns the same result. All eight pass with the real one. Fastest of three calls with the slow one:

  | Test | Slow validator | Result |
  |------|----------------|--------|
  | row 40000000 | row count checked after the scan | fails, 4422 ms against 500 |
  | 1000000-character ID | no text caches, V12 reported after the scan | fails, 4695 ms against 1000 |
  | 1000000-character Requirement | same | fails, 6446 ms against 1000 |
  | 1000000-character Verification Method | same | fails, `Test timed out in 15000ms` |
  | 1000000-space ID | same | fails, 5015 ms against 1000 |
  | rich-text Requirement | no rich-text cache, V12 reported after the scan | fails, 1986 ms against 500 |
  | hyperlinked rich-text Verification Method | same | fails, 2148 ms against 500 |
  | 1000000-character Traceability | no text caches, V12 after the scan, and the column's text processed for every row | fails, `Test timed out in 15000ms` |

  The Traceability test passes against the slow validator used for the ID. That validator is not slow on this column: its single calls take 222–357 ms, those of the real one 278–517 ms (`tests/scripts/t027claude/traceability.cjs`). The test is not weaker than before.
- **The defect is gone.** With 8 busy processes, `tests/template/validate.test.ts` passed 2 runs in 2, 66 tests each. The spec does not require this (§ 8.10).
- **Assertions.** All three results are asserted, with the same expected value as before. The limits, the names, the fixtures and the time limits of `it` are unchanged.
- **Scope.** Codex changed `tests/template/validate.test.ts` and created `docs/reports/T-027-report.md`, nothing else. The other uncommitted files are Claude's.
- **`code-reviewer`:** no defect. It confirmed that `validateUpload` keeps no state between calls and does not change its input, so each of the three calls does the full work.
- `security-engineer` was not dispatched: the task changes one test file.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
