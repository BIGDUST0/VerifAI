# T-009 Review

- **Task:** docs/tasks/T-009-test-time-limits.md (revision 3)
- **Report:** docs/reports/T-009-report.md (revision 3)
- **Verdict:** APPROVED

## History

- **Revision 1:** BLOCKED at P3. The precondition expected exactly 2 timeouts while 8 busy processes ran. Codex's run had 4 timeouts (AC14, AC27, AC28, AC29) and 2 failed call limits (AC23 and AC25, about 3 s against 1000 ms). A run under that much load is not reproducible. Claude revised the spec (§ 8.10): the suite must pass when the machine runs no other heavy work. The load checks were removed.
- **Revision 2:** BLOCKED at P3. The precondition accepted a timeout of AC27 or of AC28, but Codex's run had both. Claude widened P3 to accept one or both.

Both blocks were defects of the task, not of the implementation: in each case a precondition on a timing-dependent result was narrower than the defect it described.

## Verification

Run by Claude on 2026-11-24, PowerShell, after the report was written. V4, V5 and V6 ran one after the other, with no other heavy work on the machine.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `node tests/scripts/t009/limits.cjs` | 0 | the 8 lines of Table A, column After | PASS |
| V3 | `git diff --numstat -- tests/template/validate.test.ts` | 0 | `3	3	tests/template/validate.test.ts` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V5 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V6 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V7 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** the diff of `tests/template/validate.test.ts` has three hunks: `}, 15000);` becomes `}, 60000);` after AC21 and `}, 120000);` after AC27 and AC28. No fixture, assertion or `toBeLessThan` limit changed. Codex also created `docs/reports/T-009-report.md`. The other modified files in the working tree are Claude's (spec, task, index, TR, `AGENTS.md`) or belong to T-008. Nothing was left on drive C:.
- **Red evidence:** before the change `limits.cjs` printed the Before column. Claude ran it before handing off each revision, and Codex recorded it in each report. AC1 failed before the change, as the task states.
- **Durations after the change**, from Codex's report: AC27 8.4–10.4 s and AC28 5.9–7.9 s in the whole suite, against limits of 120 000 ms.
- **Deviation from the procedure:** Codex ran V4–V6 as `npm.cmd test -- --reporter=default`. In this shell Vitest's default output does not print the duration lines of passing tests, and Claude's runs confirm it. The task asked Codex to copy those lines, so its instruction could not be followed without the flag. The flag changes only the output. Claude's own V4–V6 used the command as written.
- `code-reviewer` was not dispatched: the change is three numeric literals, each checked line by line against the task above. `security-engineer` was not dispatched: the change touches only test time limits.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
