# T-029 Review

- **Task:** docs/tasks/T-029-notice-spacing.md
- **Report:** docs/reports/T-029-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe, before V3 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/styles.test.ts` | 0 | `Tests  7 passed (7)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  19 passed (19)`, `Tests  362 passed (362)` | PASS |
| V4 | port probe, after V3 | 0 | `free` | PASS |

Every command passed at the first run.

Further checks:

- **The space in the browser.** `tests/scripts/t029review/gap.cjs` renders the real section 3 in headless Edge, 1200 pixels wide, and measures the distance between the upload notice and what follows it:

  | Section 3 shows | Without the rule | With the rule |
  |-----------------|------------------|---------------|
  | errors in the file, then a finished review | 0 px | 16 px |
  | a refused request, then a finished review | 0 px | 16 px |
  | a conflict, then a running review | 16 px | 16 px |

  The distance from section 4 is the same with and without the rule, also when nothing follows the upload notice.
- **Scope.** Codex changed `src/app/globals.css` (the one rule), `tests/app/styles.test.ts` (the one test) and created its report, nothing else.
- **`code-reviewer`:** no defect.
- `security-engineer` was not dispatched: the task adds one style rule.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
