# T-006 Review

- **Task:** docs/tasks/T-006-code-checks.md
- **Report:** docs/reports/T-006-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-23, Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/checks` | 0 | `Tests  57 passed (57)` | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  129 passed (129)` | PASS |
| V4 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

- **Scope:** Codex created only `src/checks/code-checks.ts`, `tests/checks/code-checks.test.ts` and `docs/reports/T-006-report.md`. No tracked file was modified by Codex (`docs/tasks/INDEX.md` was changed by Claude at hand-off).
- **Tests:** the 57 tests match AC1–AC6 and Tables A–C name by name and value by value, assert with `toEqual`, and keep their own literal list of the 27 terms. The only imports from `src/` are `runCodeChecks` and the type `VerificationMethod`. The report's red run shows the 57 tests failing on the missing module and the 72 existing tests passing.
- **Implementation:** matches the task: word character `[\p{L}\p{N}_]` with the `u` flag; before-check always, after-check only for terms ending with a word character; `iu` flags; each space of a term as `\s+`; one `exec` per term without the `g` flag; stable sort by first-match index; regular expressions built at module load.
- **Differential check:** before hand-off Claude verified the 57 expected values against a throwaway prototype (`tests/scripts/t006/proto.cjs`). After the report, Claude compared the transpiled implementation with that prototype on 35 further edge inputs (digits and accented letters next to terms, parentheses and quotes, `etc.x`, tabs, em space, `first-rate`, case folding of `ſ` and `K`, combining marks): no difference (`tests/scripts/t006/diff.cjs`).
- `code-reviewer` was dispatched and found no issue. `security-engineer` was not dispatched: the function is pure, has no network, file or process access, and receives only texts already validated by T-005 (at most 2000 code points); its regular expressions are literal apart from `\s+` and run in linear time.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
