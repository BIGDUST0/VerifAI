# T-016 Review

- **Task:** docs/tasks/T-016-sum-baseline-t015.md
- **Report:** docs/reports/T-016-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-29, Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port probe, before V2 | 0 | `free` | PASS |
| V1 | `node tests/scripts/t016/check-sum.cjs` | 0 | `OK` | PASS |
| V2 | `npm.cmd test` | 0 | `Test Files  10 passed (10)`, `Tests  254 passed (254)` | PASS |
| V3 | port probe, after V2 | 0 | `free` | PASS |

V2 passed at the first run.

Further checks:

- **Scope:** the diff of `docs/ecss/SUM.md` changes only the lines the task allows:
  - the header and the new Change Log line;
  - T-007 → T-015 in sections 1, 2 and 5;
  - the term `Traceability` in section 3;
  - D1 and the meaning of the column in section 6;
  - D1 in step 2 of section 11.3.

  Sections 9.5 and 10.3 do not list the columns, so they rightly stay unchanged. Codex also created `docs/reports/T-016-report.md`.
- **Files Codex did not touch:**
  - `tests/scripts/t016/check-sum.cjs` was last modified at 21:39, when Claude wrote it, before Codex's work (SUM at 21:57).
  - `docs/ecss/DDF.md`, `DJF.md` and `TR.md` were last modified at 21:33–21:38 by Claude.
  - The other untracked files (`docs/specs/2026-11-29-readme-design.md`, `docs/tasks/T-017-readme.md`, `tests/scripts/t017/`) belong to task T-017, written in another session.
- **Content:** every new statement matches the code at Baseline T-015:
  - D1 holds `Traceability` (`src/template/definition.ts`, `TEMPLATE_COLUMNS`);
  - the four headers are the only populated cells (`src/template/generate.ts`);
  - the meaning of the column is the sentence the task prescribes, from spec V1 § 8.2.

  No feature that the user cannot reach is described (AC7, checked by V1).
- **Red run:** the report's red run shows the 15 `FAIL` lines of P3. They match the lines Claude saw when it wrote the task.
- `code-reviewer` was not dispatched: the task changes no code and no test, and the content was checked against the code above. `security-engineer` was not dispatched: the security statements of section 9.9 are unchanged since T-008.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
