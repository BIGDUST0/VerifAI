# T-016 Report

- **Task:** docs/tasks/T-016-sum-baseline-t015.md
- **Status:** DONE
- **Revision:** 1

## Result

The Software User Manual documents the application at Baseline T-015, including the optional `Traceability` column in the downloadable requirements template.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-015 approval and DDF baseline check printed `true true`. |
| P2 | PASS | Exit 0. The starting SUM baseline check printed `true`. |
| P3 | PASS | Exit 1. The SUM checker printed 15 lines beginning with `FAIL`, as expected. See Red Run. |
| P4 | PASS | Exit 0. `npm.cmd test` printed `Test Files  10 passed (10)` and `Tests  254 passed (254)`. |
| P5 | PASS | Exit 0. The loopback port check printed `free`, including after P4. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | V1 confirmed the skeleton headings and their order. |
| AC2 | PASS | V1 confirmed issue/revision `2 / 0`, Baseline `T-015`, matching dates, the three Change Log rows and the maintenance section. The header and new Change Log row both show `2026-11-29`. |
| AC3 | PASS | V1 confirmed section content and the protected lines. The diff confirmed the required unchanged sections and FPGA line. |
| AC4 | PASS | V1 confirmed `D1` and `Traceability` in sections 6 and 11.3 and the exact definition in section 6. |
| AC5 | PASS | V1 confirmed `T-015` in sections 1 and 2 and retained `T-007` only in the historical Change Log row. |
| AC6 | PASS | V1 found all required commands, URLs, labels, workbook details and the availability sentence. |
| AC7 | PASS | V1 found none of the forbidden text. |
| AC8 | PASS | V2 reported 254 passing tests. |

## Verification

**V1** ran `node tests/scripts/t016/check-sum.cjs`. Exit 0.

```text
OK
```

**V2** ran `npm.cmd test`. Exit 0.

```text
 Test Files  10 passed (10)
      Tests  254 passed (254)
   Duration  39.75s (tests 86%, import 13%)
```

**V3** ran the P5 loopback check after V2. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

`node tests/scripts/t016/check-sum.cjs` exited 1 against the T-007 manual before the edit.

```text
FAIL missing line: | Issue / Revision | 2 / 0 |
FAIL missing line: | Baseline | T-015 |
FAIL missing Change Log line: | 2 / 0 | <date> | T-015 | Documentation batch 2: the template gains the `Traceability` column |
FAIL the Date row does not equal the date of the 2 / 0 Change Log line
FAIL the Change Log must hold exactly 3 lines, found 2
FAIL ## 6 External View of the Software: must name cell D1 and Traceability
FAIL ### 11.3 Using the software on a typical task: must name cell D1 and Traceability
FAIL ## 6 External View of the Software: missing the meaning of the Traceability column
FAIL line 10 still names T-007
FAIL line 29 still names T-007
FAIL line 37 still names T-007
FAIL line 54 still names T-007
FAIL ## 1 Introduction: must name Baseline T-015
FAIL ## 2 Applicable and Reference Documents: must name Baseline T-015
FAIL missing text: Traceability
```

## Iterations

None.

## Files Changed

- `docs/ecss/SUM.md` updates the baseline, adds `Traceability` to the glossary and workbook description, and adds the D1 check to the tutorial.
- `docs/reports/T-016-report.md` records the manual update and verification evidence.

## Notes

The manual update was delegated to `documentation_engineer`. The existing startup tests exercise `npm.cmd start`, the local page and the template download. Both Markdown links in section 2 resolve.
