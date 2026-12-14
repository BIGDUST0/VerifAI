# T-023 Review

- **Task:** docs/tasks/T-023-review-upload.md
- **Report:** docs/reports/T-023-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-12-14 from the repository root, in this order: V1–V3, then V4–V8 in one sequence, then V5 three more times.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/review-upload.test.tsx` | 0 | `Test Files  1 passed (1)`, `Tests  16 passed (16)` | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  4 passed (4)`, `Tests  39 passed (39)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 1, then 0 | run 1: `Test Files  1 failed \| 15 passed (16)`, `Tests  1 failed \| 337 passed (338)`; run 2: `Test Files  16 passed (16)`, `Tests  338 passed (338)` | PASS on rerun; see below |
| V6 | prerender manifest includes `/` | 0 | `false` | PASS |
| V7 | `data` exists / `tests/tmp` entries | 0 | `false 0` | PASS |
| V8 | port 3000 check | 0 | `free` | PASS |

**V5.** I ran `npm.cmd test` four times. Runs 2 and 4 passed: 16 files, 338 tests. Runs 1 and 3 failed on one test each. Run 1 kept only the summary, so it does not name the test. Run 3 was logged in full, and its failing test was `tests/review/verdict-memory.test.ts > rememberVerdicts > keeps the stored entries and replaces the entry with the same key`. It threw `Error: EPERM: operation not permitted, rename '…\tests\tmp\verdict-memory-jj0CrQ\verdict-memory.json.tmp' -> '…\verdict-memory.json'` at `src/review/verdict-memory.ts:85` (`renameSync`).

- Neither that test nor that module changed after T-015. No T-023 file is involved.
- The failure is the Windows rename lock recorded as PB-10 in `docs/ecss/TR.md`. Here it is hit by a short-lived handle on a file the test has just written, most likely a scanner, not by the application.
- The task's rerun rule names only `tests/server/startup.test.ts` (heap) and `tests/template/validate.test.ts`. This case is outside both, so I record it here and report it to my human partner as a separate defect. It is not a T-023 issue.

## Checks

- **Tests against the acceptance criteria.** Each AC1–AC16 test in `tests/app/review-upload.test.tsx` exists under its exact name and asserts the values its row demands. That includes:
  - the call counts after `step(999)`, `step(1)` and `step(5000)`;
  - `toBe(file)` for the POST body;
  - `expectFocus` and `expectReset` wherever a row requires them;
  - the success notice and `notes4()` that stay in place in AC7 and AC11;
  - all three sub-cases of AC10, AC11 and AC12.

  `expectOutcome` also checks that `#outcome` has exactly one child, which is stricter than the rows. AC17 (order test, 6/5 children, picker at `[missingKey ? 2 : 1]`) and AC18 (the 13 CSS rules before `@media`) are asserted as specified. The report's red run shows all 18 new or changed tests failing before the change.
- **Copied helpers.** `answers`, `step`, `show`, `section3`, `section4`, `status`, `notes4`, `NONE`, `RUN`, `DONE`, `REFUSE` and `PENDING` are identical to `tests/app/review-sections.test.tsx`. No test file imports another.
- **Texts.** Every text matches the Context tables. `Uploading…` uses U+2026, checked byte by byte (`342 200 246`) in the code and in the test.
- **CSS.** The 13 rules sit before `@media`, with exactly the declarations of the Context table. Every custom property they use is defined in `:root`.
- **Scope.** After the task file was written (21:49:49), only these files changed: `src/app/review-sections.tsx`, `src/app/globals.css`, `tests/app/review-upload.test.tsx`, `tests/app/review-sections.test.tsx`, `tests/app/styles.test.ts` and `docs/reports/T-023-report.md`. All are allowed.
- **Code review.** `code-reviewer` found no Critical or Important issues. In particular:
  - the picker state, answer mapping and focus rules match the Context;
  - only the upload moves the focus, through the layout effect keyed on `inputVersion`;
  - an upload can start only when no poll timer is pending, so there is no second timer after a 202 or a 409;
  - an unmount during an upload causes no state update.
- **Values from the file.** `code`, `row`, `column`, `id`, `duplicateOfId` and `duplicateOfRow` are React text nodes. The V07 IDs are in `<bdi className="data">`, and no attribute takes a value from the file. There is no `dangerouslySetInnerHTML`, and AC8 proves the isolation. The server's upload path did not change, so I did not dispatch `security-engineer`.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
