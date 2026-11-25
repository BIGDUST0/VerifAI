# T-008 Report

- **Task:** docs/tasks/T-008-sum-baseline-t007.md
- **Status:** DONE
- **Revision:** 1

## Result

The Software User Manual now documents installation, startup, local access, template download and shutdown at Baseline T-007.

## Preconditions

All checks ran before editing the manual. P5 ran after the P4 server stopped.

| # | Result |
|---|--------|
| P1 | PASS. Exit 0, output `true`. |
| P2 | PASS. Exit 0, output `true`. |
| P3 | PASS. Exit 1 and exactly 23 lines beginning with `FAIL`, as expected for the skeleton. See Red Run. |
| P4 | PASS. Exit 0, `Tests  149 passed (149)`. |
| P5 | PASS. Exit 0, output `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V1 confirmed the skeleton headings and order. |
| AC2 | PASS | V1 confirmed issue/revision 1 / 0, Baseline T-007, the matching dates, the Change Log and the maintenance section. The new Change Log line was checked against the task. |
| AC3 | PASS | V1 confirmed the required section structure, populated leaf sections, preserved FPGA and analytical index text, and the two Not applicable sections. Manual inspection confirmed the two lines match the task exactly. |
| AC4 | PASS | V1 confirmed the required text. The availability sentence appears in chapter 5. |
| AC5 | PASS | V1 found none of the forbidden text. |
| AC6 | PASS | V2 reported 149 passing tests. |

## Verification

All commands ran from the repository root after the manual edit. V3 ran after V2 completed.

### V1

```powershell
node tests/scripts/t008/check-sum.cjs
```

Exit code: 0.

```text
OK
```

### V2

```powershell
npm.cmd test
```

Exit code: 0.

```text
> requirements-reviewer@0.1.0 test
> vitest run


 RUN  v5.1.1 D:/VSCode/Projects/AI Agents

(node:22284) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.
(Use `node --trace-deprecation ...` to show where the warning was created)

 Test Files  5 passed (5)
      Tests  149 passed (149)
   Start at  21:13:49
   Duration  35.55s (tests 90%, import 10%)
```

### V3

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code: 0.

```text
free
```

The documentation agent checked both relative document links. `npm.cmd install` in PowerShell and `npm install` in cmd both exited 0 in a temporary copy of the package manifest and lock file. The full suite exercises `npm.cmd start`. A supplemental check ran `npm start` from cmd and made requests over loopback using both documented Host values. It exited 0 and printed:

```text
cmd npm start: both local addresses return HTTP 200
Template: requirements-template-v1.xlsx
Disallowed Host: 403 Forbidden
```

The probe after that process stopped also exited 0 and printed `free`.

## Red Run

`node tests/scripts/t008/check-sum.cjs` exited 1 on the original skeleton with the expected 23 lines. The checker reported no heading or maintenance-section mismatch.

```text
FAIL missing line: | Issue / Revision | 1 / 0 |
FAIL missing line: | Baseline | T-007 |
FAIL missing Change Log line: | 1 / 0 | <date> | T-007 | <change> |
FAIL the Date row does not equal the date of the 1 / 0 Change Log line
FAIL ### 9.8 Recover runs: must hold exactly one line starting with 'Not applicable: '
FAIL ### 10.2 Help method: must hold exactly one line starting with 'Not applicable: '
FAIL missing text: npm.cmd install
FAIL missing text: npm.cmd start
FAIL missing text: npm start
FAIL missing text: http://127.0.0.1:3000
FAIL missing text: http://localhost:3000
FAIL missing text: Requirements Reviewer
FAIL missing text: Download template
FAIL missing text: requirements-template-v1.xlsx
FAIL missing text: Verification Method
FAIL missing text: template_version
FAIL missing text: _meta
FAIL missing text: Forbidden
FAIL missing text: Node.js 24
FAIL missing text: npm 11
FAIL missing text: Ctrl+C
FAIL missing text: Uploading a requirements file and reviewing it are not available at this Baseline.
FAIL forbidden text present: Pending
```

The P4 run confirmed the passing AC6 baseline with all 149 tests.

## Iterations

None. The first full verification run passed. The PB-5 retry was not needed.

## Files Changed

- `docs/ecss/SUM.md` updates the English user manual to Baseline T-007 and issue/revision 1 / 0.
- `docs/reports/T-008-report.md` records the preconditions, acceptance criteria and verification results.

## Notes

- The full suite emitted the existing Node DEP0190 diagnostic from the startup harness.
- The scratch installation emitted existing dependency audit notices. The temporary install directory remains because execution policy rejected its recursive removal.
