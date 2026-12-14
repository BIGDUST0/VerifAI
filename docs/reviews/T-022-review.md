# T-022 Review

- **Task:** docs/tasks/T-022-review-progress.md
- **Report:** docs/reports/T-022-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-12-14 from the repository root, in this order: P5, V1–V8.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port 3000 check | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/review-sections.test.tsx` | 0 | `Test Files  1 passed (1)`, `Tests  13 passed (13)` | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  3 passed (3)`, `Tests  22 passed (22)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  15 passed (15)`, `Tests  321 passed (321)` (first run, no rerun needed) | PASS |
| V6 | prerender manifest includes `/` | 0 | `false` | PASS |
| V7 | `data` exists / `tests/tmp` entries | 0 | `false 0` | PASS |
| V8 | port 3000 check | 0 | `free` | PASS |

## Checks

- **Tests against the acceptance criteria.** Each AC1–AC13 test in `tests/app/review-sections.test.tsx` exists under its exact name and asserts the exact values of its row. That includes call counts after `step(999)` and `step(1)`, the attributes of `progress`, the placement of the warning through `nextElementSibling`, the singular/plural texts, the `#outcome` error and the stop after unmount. AC14 (`tests/app/styles.test.ts > globals.css > defines the progress rule`) asserts the three declarations in the part of the file before `@media`. The new tests fail without the change: the module is missing and the rule is undefined.
- **Texts.** Every text matches the Context table character for character. The `Retrying…` ellipsis is U+2026, checked byte by byte (`342 200 246`) in the code and in the tests.
- **Scope.** After the task file was written, only the six allowed files changed.
  - `src/app/globals.css` differs from the approved T-021 copy only by the `progress` rule (lines 154–158).
  - `tests/app/page.test.tsx` gains only the `fetch` stub in `beforeEach` and `vi.unstubAllGlobals()` in `afterEach`.
  - `tests/app/styles.test.ts` gains only the new test.
  - In `src/app/page.tsx`, only the import and `<ReviewSections missingKey={missingKey} />` are new.
- **Code review.** `code-reviewer` found no Critical or Important issues. In particular:
  - there is no state update after unmount and no timer leak;
  - there is never more than one request in flight;
  - the run prints no `act` warnings;
  - React StrictMode's double effect is harmless, because the first run's answer is dropped.
- **Out-of-contract input.** A `done` answer without a `results` array would throw at `src/app/review-sections.tsx:47`, outside the `try`. `GET /reviews` always sends `results` with `done` (T-019, T-020), so this case is outside the contract the task defines. It is not an issue.
- **Gaps in the task's criteria.** These are mine, not Codex's work. The code handles each case correctly, but no test proves it:
  - a status other than 200 whose body has a valid `state`;
  - a body that is not JSON;
  - unmounting while a request is in flight;
  - the warning placed after the `p` when `total` is 0.

  They become acceptance criteria only if a later task touches this behaviour.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
