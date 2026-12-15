# T-025 Review

- **Task:** docs/tasks/T-025-results-table.md (revision 2)
- **Report:** docs/reports/T-025-report.md (revision 2)
- **Verdict:** APPROVED

## History

- **Revision 1:** BLOCKED at P2 before any change. A timing test of `tests/template/validate.test.ts` exceeded its 500 ms limit. The defect was in the way the test measured, not in this task. T-027 fixed it, and revision 2 depends on T-027.

## Verification

Run by Claude on 2026-12-15, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port probe, before V4 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/review-results.test.tsx` | 0 | `Tests  8 passed (8)` | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  5 passed (5)`, `Tests  48 passed (48)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  18 passed (18)`, `Tests  351 passed (351)` | PASS |
| V6 | prerender manifest check, after V5 | 0 | `false` | PASS |
| V7 | import check | 0 | `true 1` | PASS |
| V8 | data and fixture folder check, after V5 | 0 | `false 0` | PASS |
| V9 | port probe, after V5 | 0 | `free` | PASS |

Every command passed at the first run.

Further checks:

- **The tests prove the criteria.** `tests/scripts/t025review/mutants.cjs` runs the eight new tests against 13 wrong versions of the component: failed checks in the order of the received object, `S1` or `C3` left out, `N/A` counted as failed, a `null` score shown as 0, the wrong badge for `NOT EVALUATED`, the source not translated, no `None`, the ID inserted as HTML, rows reversed, a table with no results, no `tabindex`, no `scope` on the row header. Each one fails at least one test. The unchanged component passes 8 of 8.
- **Appearance.** Claude rendered the real component with `globals.css` in headless Edge, 1200 and 600 pixels wide, with the four statuses, a 279-character ID and an ID holding `<b>` and U+202E. Badges and column alignment are as in the interface specification. The long ID is cut at three lines, the markup shows as text, and the reversed text stays inside its cell. This was a static render with recorded answers, not the running application: the end-to-end test of the V1 plan (order 9) covers that.
- **Existing tests.** In `review-sections.test.tsx` and `review-upload.test.tsx` only the `DONE` fixture and its constants changed; no assertion changed.
- **Scope.** Codex changed only files the task allows. The other uncommitted files belong to T-027 or are Claude's.
- **`code-reviewer`:** no defect.
- `security-engineer` was not dispatched: the task adds no route, input or stored data. Text from the uploaded file is shown only in text nodes (AC5 and the HTML mutant above).

## Anomaly outside the task

Codex's first V5 run exited 1 with all 351 tests passed. In the `afterAll` of `tests/server/startup.test.ts:57`, `taskkill` failed because the process was no longer running. Codex ran V5 again and it passed. The rerun rule of the task does not name this case; the report records both runs. It does not count against T-025: the file was not changed, and Claude's V4 and V5 passed at the first run. It is the first time this failure is recorded. Claude records it in the Test Report at the next documentation batch.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
