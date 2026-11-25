# T-008 Review

- **Task:** docs/tasks/T-008-sum-baseline-t007.md
- **Report:** docs/reports/T-008-report.md
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-24, PowerShell and Git Bash, after the report was written.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node tests/scripts/t008/check-sum.cjs` | 0 | `OK` | PASS |
| V2 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V3 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

V2 is the fourth run of the review. The first three failed while a `du` command started by Claude on Codex's temporary directory (below) was still running and loading the disk. The first failed 2 tests, the known unstable test (`docs/ecss/TR.md` § 5.1, PB-5) and `validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms`, whose cause was not recorded. The second and third failed only the PB-5 test, with `Test timed out in 15000ms`. Claude then found the orphaned `du.exe` still running and stopped it. The fourth run, on an idle machine, passed. Codex's own V2 passed at the first run.

Additional checks by Claude:

- **Scope:** commit `3d8abf1` (2026-11-24 21:09, by the human partner) precedes Codex's work. Since then the working tree has only `docs/ecss/SUM.md` modified and `docs/reports/T-008-report.md` created. `tests/scripts/t008/check-sum.cjs` has no diff against the commit.
- **Content:** every statement of the SUM matches the code at Baseline T-007 or a fact checked in an earlier review: the page (`src/app/page.tsx`), the template (`src/template/generate.ts`, T-004 AC2–AC3), the two addresses and `Forbidden` (T-002), `EADDRINUSE` on a taken port (T-001 review), `npm.cmd` under PowerShell (T-001 BLOCKED). No planned feature is described.
- **`Ctrl+C` stops the application:** not covered by any earlier check, so Claude tested it with `tests/scripts/t008r/ctrlc.cjs`. The script starts `cmd /c npm.cmd start` in its own console, waits for HTTP 200, sends a real `CTRL_C_EVENT` to that console, and probes the port.
  - **Started by WMI**, outside Claude's process tree, as a terminal opened by the user is: the server answered after 24 s, and port 3000 was free 3 ms after Ctrl+C. PASS.
  - **Started from Claude's process tree:** the port stayed busy. Processes there inherit the "ignore Ctrl+C" attribute of the tool's process group, so this result says nothing about a user's terminal.
  - In both runs the `cmd.exe` console stayed open after the server stopped, most likely on cmd's `Terminate batch job (Y/N)?` prompt for a `.cmd` file. The SUM does not mention the prompt. This is not an issue: the statement "press `Ctrl+C` to stop it" is true.
- **Report:** Codex installed the dependencies in a temporary copy, `C:\Users\39342\AppData\Local\Temp\requirements-reviewer-t008-2de6b24c8a6f4f3187270c4440ba3d37`, and could not remove it. The task's Files section covers the repository only, and `AGENTS.md` has no rule against writing on drive C:, so this is not an issue of the task. It is reported to the human partner.
- `code-reviewer` was not dispatched: the task changes no code and no test. The content was checked against the code by Claude, above. `security-engineer` was not dispatched: the SUM's security statements (section 9.9) only restate DES-007 and DES-008, verified in T-001 and T-002.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None.
