# T-030 Review

- **Task:** docs/tasks/T-030-highlight-changes.md
- **Report:** docs/reports/T-030-report.md (revision 2)
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-12-16, PowerShell, after the report was written. No other `node` process was running when they started.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe, before V5 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/word-diff.test.ts` | 0 | `Tests  8 passed (8)` | PASS |
| V3 | `npx.cmd vitest run tests/app/result-details.test.tsx` | 0 | `Tests  12 passed (12)` | PASS |
| V4 | `npx.cmd vitest run tests/app` | 0 | `Test Files  7 passed (7)`, `Tests  71 passed (71)` | PASS |
| V5 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Tests  18 passed (18)` | PASS |
| V6 | `npm.cmd test` | 0 | `Test Files  20 passed (20)`, `Tests  374 passed (374)` | PASS |
| V7 | import, data and fixture folder check, after V6 | 0 | `false false 0` | PASS |
| V8 | port probe, after V6 | 0 | `free` | PASS |

Every command passed at the first run.

Further checks, with `tests/scripts/t030review/check.cjs`:

- **The comparison follows its definition.** On 60 000 random pairs of texts of up to 9 words, with repeated words, letter case, punctuation and mixed white space, `diffWords` gives exactly the parts of the task's definition, computed by trying every subset of words. `code-reviewer` made the same check independently, on 60 000 other pairs, with the same outcome.
- **Time.** 1000 words against 1000: 15 ms. 1000 against 10 000: 119 ms.
- **The tests prove the criteria.** The tests of the two files fail on each of 11 wrong versions: letter case ignored, full stops ignored, a greedy comparison, white space misplaced, one `ins` per word, the end of the text lost, the highlighting inverted, the two texts swapped, no note, no class on the `ins`, the ID included in the comparison. They pass on the unchanged code.
- **Appearance.** Claude rendered the real panel with `globals.css` in headless Edge, 1200 pixels wide: a split requirement, a highlight over three lines, a suggestion that only removes words, and one with `<b>`, U+202E and a 200-character word. The highlight and the note are as in the interface specification. The markup shows as text and the reversed text stays inside its value. This was a static render with recorded answers, not the running application: the end-to-end test of the V1 plan (order 9) covers that.
- **Scope.** Codex changed only files the task allows. The rule `#outcome .notice` and its test, in the same uncommitted diff, belong to T-029.
- **`code-reviewer`:** no defect.
- `security-engineer` was not dispatched: the task adds no route, input or stored data, and untrusted text is still shown only as text nodes.

## Anomaly outside the task

The report records two Codex sessions that ran P2 at the same time in this folder. Both built into `.next`, and one run failed with `Could not find a production build in the '.next' directory` and three tests at their time limit. A later run failed because temporary copies of the tests had TypeScript names, so Vitest and Next.js picked them up. The accepted P2 run and all of Claude's runs passed, and no temporary file was left. It does not count against T-030. Claude records it in the Test Report at the next documentation batch.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
