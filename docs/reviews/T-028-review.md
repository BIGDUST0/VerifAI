# T-028 Review

- **Task:** docs/tasks/T-028-details-panel.md
- **Report:** docs/reports/T-028-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe, before V4 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/result-details.test.tsx` | 0 | `Tests  9 passed (9)` | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  6 passed (6)`, `Tests  58 passed (58)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  19 passed (19)`, `Tests  361 passed (361)` | PASS |
| V6 | import check | 0 | `true 1 0` twice | PASS |
| V7 | data and fixture folder check, after V5 | 0 | `false 0` | PASS |
| V8 | port probe, after V5 | 0 | `free` | PASS |

Every command passed at the first run. The report's red run shows the failures the task states: the nine new tests, four tests of `review-results.test.tsx`, and the new style test.

Further checks:

- **The tests prove the criteria.** `tests/scripts/t028review/mutants.cjs` runs the nine new tests against 20 wrong versions of the two components. Among them: rows left open when new results arrive, only one row open at a time, rows closed by a refused upload, the button replaced at each click (focus lost), a suggestion shown for `GREEN`, a wrong prefix, two reasons swapped, a finding inserted as HTML, an untrusted value without its `bdi`. Each one fails at least one test. The unchanged components pass 9 of 9.
- **Appearance.** Claude rendered the real components with `globals.css` in headless Edge, 1200 and 600 pixels wide, with three rows open, a 325-character ID, a 300-character word and a finding holding U+202E and `<b>`. The panel has two columns when wide and one when narrow. Long values wrap, the markup shows as text, and the reversed text stays inside its value. The errors table fills its notice, and scrolls inside its region when narrow. This was a static render with recorded answers, not the running application: the end-to-end test of the V1 plan (order 9) covers that.
- **Existing tests.** `review-results.test.tsx` has the seven changes the task lists and no other. `styles.test.ts` has one new test and no other change.
- **Scope.** Codex changed only files the task allows. The other uncommitted files are Claude's.
- **`code-reviewer`:** no defect.
- `security-engineer` was not dispatched: the task adds no route, input or stored data. Untrusted values are shown only as text nodes (AC7 and the HTML mutant above).

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
