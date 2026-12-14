# T-026 Report

- **Task:** docs/tasks/T-026-sum-baseline-t024.md
- **Status:** DONE
- **Revision:** 1

## Result

The Software User Manual now documents the Requirements Reviewer page, workbook upload, validation, review progress, API key and verdict memory at Baseline T-024.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0, `true true` |
| P2 | PASS | Exit 0, `true` |
| P3 | PASS | Exit 1, all 63 output lines start with `FAIL` |
| P4 | PASS on rerun | The first run failed one validation timing assertion. The allowed rerun passed 342 tests in 17 files. |
| P5 | PASS | Exit 0, `free` |

### P4 runs

`npm.cmd test` first exited 1. The validation result assertion succeeded and the runtime assertion exceeded the limit.

```text
 FAIL  tests/template/validate.test.ts > validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms
AssertionError: expected 1190.699099999998 to be less than 1000
 Test Files  1 failed | 16 passed (17)
      Tests  1 failed | 341 passed (342)
```

The machine reported 3% total CPU load before the permitted rerun. `npm.cmd test` then exited 0.

```text
 Test Files  17 passed (17)
      Tests  342 passed (342)
```

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V1 verified all headings and their order. |
| AC2 | PASS | V1 verified the new header and Change Log and the protected text. |
| AC3 | PASS | V1 verified the exact recovery list and the remaining section content. |
| AC4 | PASS | V1 verified the fixed section text, including Tables A and C. |
| AC5 | PASS | V1 verified T-024 in sections 1 and 2 and the placement of the historical baselines. |
| AC6 | PASS | V1 found every required phrase. |
| AC7 | PASS | V1 found none of the forbidden phrases. |
| AC8 | PASS | V2 passed all 342 existing tests in 17 files. |

## Verification

### V1

```powershell
node tests/scripts/t026/check-sum.cjs
```

Exit code 0.

```text
OK
```

### V2

```powershell
npm.cmd test
```

Exit code 0.

```text
 Test Files  17 passed (17)
      Tests  342 passed (342)
```

### V3

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

Exit code 0.

```text
free
```

### V4

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

Exit code 0.

```text
false 0
```

## Red Run

`node tests/scripts/t026/check-sum.cjs` exited 1 with the expected 63 `FAIL` lines on the T-015 manual. The heading check already passed. The baseline tests passed on the allowed P4 rerun.

```text
FAIL missing line: | Issue / Revision | 3 / 0 |
FAIL missing line: | Baseline | T-024 |
FAIL missing Change Log line: | 3 / 0 | <date> | T-024 | Documentation batch 3: the page in four sections, the upload and review of a file, the API key and the verdict memory |
FAIL the Date row does not equal the date of the 3 / 0 Change Log line
FAIL the Change Log must hold exactly 4 lines, found 3
FAIL ### 9.8 Recover runs: must hold exactly ["- Reloading the page while a review runs shows its progress again; the review continues.","- If the application stops during a review, the review is lost. Start the application again and upload the same file: the verdicts already saved in the verdict memory are reused, not paid for again.","- If a review stops because of an internal error, upload the same file again: the verdicts already saved in the verdict memory are reused."]
FAIL ## 3 Terms, Definitions and Abbreviated Terms: missing "| API key | The key of your Anthropic account. The application uses it to send requirements to the Anthropic API for review. |"
FAIL ## 3 Terms, Definitions and Abbreviated Terms: missing "| Review | The check of every requirement of a valid uploaded file, made by the application with the Anthropic API. |"
FAIL ## 3 Terms, Definitions and Abbreviated Terms: missing "| Verdict memory | The file `data/verdict-memory.json`, where the application saves the review result of each requirement and reuses it, without sending the requirement to the Anthropic API again, while the requirement text and its verification method do not change. |"
FAIL ## 5 Purpose of the Software: missing "The results of a review are not shown at this Baseline: the page shows only that the review has ended."
FAIL ## 6 External View of the Software: missing "1. Template"
FAIL ## 6 External View of the Software: missing "2. Convert your file"
FAIL ## 6 External View of the Software: missing "3. Upload and review"
FAIL ## 6 External View of the Software: missing "4. Results"
FAIL ## 6 External View of the Software: missing "has no content at this Baseline"
FAIL ### 9.2 Set-up and initialisation: missing "`.env.local`"
FAIL ### 9.2 Set-up and initialisation: missing "`ANTHROPIC_API_KEY=<your key>`"
FAIL ### 9.2 Set-up and initialisation: missing "`package.json`"
FAIL ### 9.9 Secure installation and operation: missing "During a review, the application sends the ID, the text and the verification method of each requirement not found in the verdict memory, with the results of its own checks of that text, to the Anthropic API at `api.anthropic.com`, using your API key. The `Traceability` column is never sent."
FAIL ### 9.9 Secure installation and operation: missing "The page never shows the API key."
FAIL ### 10.3 Screen definitions and operations: missing "1. Template"
FAIL ### 10.3 Screen definitions and operations: missing "2. Convert your file"
FAIL ### 10.3 Screen definitions and operations: missing "3. Upload and review"
FAIL ### 10.3 Screen definitions and operations: missing "4. Results"
FAIL ### 10.3 Screen definitions and operations: missing "File in the template format (.xlsx)"
FAIL ### 10.3 Screen definitions and operations: missing "Review file"
FAIL ### 10.5 Error messages: missing "The API key is missing: reviews cannot start."
FAIL ### 10.5 Error messages: missing "The review cannot start because the API key is missing"
FAIL ### 10.5 Error messages: missing "The application did not respond. Check that it is still running, then try again."
FAIL ### 10.5 Error messages: missing "An internal error occurred. Try again; if it happens again, restart the application."
FAIL ### 10.5 Error messages: missing "The request was refused. Reload the page and try again."
FAIL ### 10.5 Error messages: missing "A review is already running, started from another tab or window. Its progress is shown below."
FAIL ### 10.5 Error messages: missing "The application is not responding. Retrying…"
FAIL ### 10.5 Error messages: missing "The review stopped because of an internal error."
FAIL ### 10.5 Error messages: missing "The review in progress was lost because the application stopped."
FAIL ### 10.5 Error messages: missing "Only the first 500 are listed."
FAIL ### 10.5 Error messages: missing "V01"
FAIL ### 10.5 Error messages: missing "V02"
FAIL ### 10.5 Error messages: missing "V03"
FAIL ### 10.5 Error messages: missing "V04"
FAIL ### 10.5 Error messages: missing "V05"
FAIL ### 10.5 Error messages: missing "V06"
FAIL ### 10.5 Error messages: missing "V07"
FAIL ### 10.5 Error messages: missing "V08"
FAIL ### 10.5 Error messages: missing "V09"
FAIL ### 10.5 Error messages: missing "V10"
FAIL ### 10.5 Error messages: missing "V11"
FAIL ### 10.5 Error messages: missing "V12"
FAIL ### 11.3 Using the software on a typical task: missing "Review file"
FAIL ### 11.3 Using the software on a typical task: missing "Last review complete"
FAIL line 10 still names T-015
FAIL line 30 still names T-015
FAIL line 38 still names T-015
FAIL line 56 still names T-015
FAIL ## 1 Introduction: must name Baseline T-024
FAIL ## 2 Applicable and Reference Documents: must name Baseline T-024
FAIL missing text: ANTHROPIC_API_KEY
FAIL missing text: .env.local
FAIL missing text: data/verdict-memory.json
FAIL missing text: api.anthropic.com
FAIL missing text: Reviewing:
FAIL missing text: Last review complete
FAIL forbidden text present: Uploading a requirements file and reviewing it are not available at this Baseline.
```

## Iterations

None.

## Files Changed

- `docs/ecss/SUM.md` updates the manual to Baseline T-024, issue/revision 3 / 0, with the current page, operations, notices, and tutorial.
- `docs/reports/T-026-report.md` records the execution evidence.

## Notes

The manual uses 2026-12-14, the client date in Europe/Rome, in its header and Change Log. The writing was delegated to `documentation_engineer`. The startup tests emitted the existing Node.js DEP0190 warning.
