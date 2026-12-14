# T-026 Review

- **Task:** docs/tasks/T-026-sum-baseline-t024.md
- **Report:** docs/reports/T-026-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-12-14, PowerShell, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node tests/scripts/t026/check-sum.cjs` | 0 | `OK` | PASS |
| P5 | port probe, before V2 | 0 | `free` | PASS |
| V2 | `npm.cmd test` | 0 | `Test Files  17 passed (17)`, `Tests  342 passed (342)` | PASS |
| V3 | port probe, after V2 | 0 | `free` | PASS |
| V4 | data and fixture folder check, after V2 | 0 | `false 0` | PASS |

V2 passed at the first run.

Further checks:

- **Report.** The first P4 run of Codex failed one timing test, `tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms` (1190 ms against 1000 ms). The rerun passed. This is the timing case the task allows a second run for, and both runs are recorded. Every other result in the report matches mine.
- **Scope.** The batch documents, the task and the check script were committed by the human partner in `bad5f6a` before this review. `git diff HEAD --name-only` lists only `docs/ecss/SUM.md`, and the only new file is `docs/reports/T-026-report.md`. `tests/scripts/t026/check-sum.cjs` is unchanged since that commit. `tests/scripts/t026/texts.cjs` is Claude's review script.
- **Red run.** The report's red run shows the 63 `FAIL` lines of P3, the same lines Claude saw when it wrote the task.
- **Content against the code.**
  - `node tests/scripts/t026/texts.cjs` checks that each page text quoted in the SUM, in backticks or in quotation marks, appears in `src/app/review-sections.tsx` or `src/app/page.tsx`. Placeholders such as `<column>` are allowed. 30 of the 35 texts match the code exactly.
  - Four of the five others are composed in the code with the number of requirements, `Last review complete: …` and `The file is valid: …`, each in its singular and plural form. Claude compared them by hand with the template literals of `sendReview` and of the progress region: they match. The fifth is the example requirement that the tutorial asks the user to type.
  - The V01–V12 messages of section 10.5 match `validationMessage`; V05 names template version 1, the value of `TEMPLATE_VERSION`.
  - The other statements match the behaviour of `ReviewSections`: when the picker and the button are disabled; the selection cleared after an upload; the progress bar shown only when the total is above 0; the five notes of section 4, none of them shown while the page is loading. They also match DDF § 5.4 and § 7.2: one review at a time; stopping the application loses the review state; the memory file is in `data/`.
  - Nothing that the user cannot reach is described (AC7, checked by V1).
- `code-reviewer` was not dispatched: the task changes no code and no test, and the content was checked against the code above. `security-engineer` was not dispatched: the new statements of section 9.9 are the sentences of Table C of the task, taken from IF-003 and DDF § 5.4.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
