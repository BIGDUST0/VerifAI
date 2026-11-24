# T-008: Update the Software User Manual to Baseline T-007

- **Spec:** `docs/specs/2026-11-18-ecss-documentation-design.md` § Il lotto di aggiornamento, § Contenuto per lotto (SUM)
- **Requirements:** none
- **Depends on:** T-007

## Goal

`docs/ecss/SUM.md` describes what the user can see and do with the application at Baseline T-007, with every section of the skeleton filled or marked not applicable.

## Context

- **Why:** this is the SUM task of documentation batch 1 (`AGENTS.md`, ECSS Documents). The batch closes when this task is `APPROVED`. Delegate the writing to `documentation_engineer`.
- **Sources.** `docs/ecss/DDF.md` has Baseline T-007, the last approved development task, so you may use it as context. The code under `src/`, `package.json`, and spec § 8.2 and § 8.10 of `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` are the other sources. Document what the code does today.
- **What the user can see and do at Baseline T-007**, every fact checked in a review:
  - **Environment:** a Windows 11 computer with Node.js 24 and npm 11, and a current desktop browser on the same computer.
  - **Install:** from the repository root, `npm.cmd install` in PowerShell, `npm install` in cmd or Git Bash.
  - **Start:** `npm.cmd start` in PowerShell, `npm start` in cmd or Git Bash. PowerShell's default execution policy blocks `npm`, so `npm.cmd` is the form that always works there. Every start first builds the application, then serves it. The page is at `http://127.0.0.1:3000`, and also at `http://localhost:3000`.
  - **Port:** the application uses port 3000 only. If another program already uses port 3000, the application does not start (`EADDRINUSE` in the terminal).
  - **Stop:** `Ctrl+C` in the terminal where the application runs.
  - **The page:** the heading `Requirements Reviewer` and one link, `Download template`.
  - **The template:** the link downloads `requirements-template-v1.xlsx`. Sheet `Requirements` holds `ID`, `Requirement`, `Verification Method` in cells A1, B1, C1, and nothing else. Sheet `_meta` holds `template_version` in A1 and the number `1` in B1. The file has no example row and no formatting.
  - **Access from another address:** a request whose address is neither `127.0.0.1:3000` nor `localhost:3000` (for example the computer's network name or IP address) gets a page with the single word `Forbidden` (HTTP 403). The application cannot be reached from other computers.
  - **Not available:** uploading a file, reviewing requirements, results and export do not exist at this Baseline. The SUM states it with exactly this sentence, in chapter 5: `Uploading a requirements file and reviewing it are not available at this Baseline.` Describe none of those features in any other way.
- **Sections and their content:**

  | Section | Holds |
  |---------|-------|
  | 1 Introduction | Purpose of this manual, the product, the Baseline |
  | 2 Applicable and Reference Documents | `docs/ecss/TS.md`, `docs/ecss/DDF.md`, ECSS-E-ST-40C Rev.1 |
  | 3 Terms, Definitions and Abbreviated Terms | The terms the manual uses (template, requirement, verification method, Baseline) |
  | 4 Conventions | How commands, file names and text shown on screen are written in the manual |
  | 5 Purpose of the Software | What the product is for, as in `docs/ecss/TS.md` section 3, then the sentence of "Not available" above |
  | 6 External View of the Software | The page and the template file, as the user sees them |
  | 7.1–7.4 | Environment, hardware (keep the FPGA line), software (Node.js, npm, browser), constraints (port 3000, same computer only) |
  | 8 Operations Basics | Start, open the page, download, stop: the sequence in one paragraph |
  | 9.1–9.7, 9.9 | General; install; first start; access through the two addresses; normal operation (download the template); stop with `Ctrl+C`; error conditions (port in use, `Forbidden`); secure operation (only the same computer, only the two addresses) |
  | 10.1, 10.3–10.5 | Reference: the page, the commands `npm.cmd install` / `npm.cmd start` and their `npm` forms, the messages `Forbidden` and `EADDRINUSE` |
  | 11.1–11.3 | Tutorial: install, start, download and open the template |

- **Not applicable sections.** These two sections hold exactly one line each, the one given:
  - 9.8 Recover runs: `Not applicable: at this Baseline the application runs no operation that can be interrupted and resumed.`
  - 10.2 Help method: `Not applicable: the application has no help function.`

  Section 12 and the FPGA line of section 7.2 stay as they are in the skeleton.
- **Header:** Issue / Revision `1 / 0`, Baseline `T-007`, Date the day you write it. Add the Change Log line `| 1 / 0 | <that date> | T-007 | Documentation batch 1: what the user can see and do at T-007 |`. Keep the 0 / 0 line and the section "How This Document Is Maintained" unchanged.
- **Known unstable test** (`docs/ecss/TR.md` § 5.1, PB-5): `tests/template/validate.test.ts::validateUpload > checks 2500 rows sharing a two-run rich-text Requirement within 500 ms` can fail with `Test timed out in 15000ms` while it builds its fixture. If `npm.cmd test` (P4 or V2) reports exactly one failed test, that one, with that message, run `npm.cmd test` once more and record both runs in the report. The second run must give the expected result. Any other failure follows `AGENTS.md`. Do not change the test: its fix is a separate task.
- **The check.** `tests/scripts/t008/check-sum.cjs` checks the headings, the header, the Change Log, the not applicable sections, that no other section is empty, the required facts and the forbidden text. Claude wrote it; do not change it.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The SUM is still the skeleton | `node -e "console.log(require('fs').readFileSync('docs/ecss/SUM.md','utf8').includes('\| 0 / 0 (skeleton) \|'))"` | exit 0; prints `true` |
| P2 | The DDF has Baseline T-007 | `node -e "console.log(require('fs').readFileSync('docs/ecss/DDF.md','utf8').includes('\| Baseline \| T-007 \|'))"` | exit 0; prints `true` |
| P3 | The check fails on the skeleton | `node tests/scripts/t008/check-sum.cjs` | exit 1; 23 lines, each starting with `FAIL` |
| P4 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P1 and P2 each `\|` stands for a plain `|`; it is escaped only because the command sits in a table.

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `docs/ecss/SUM.md` is read | its headings are the skeleton's, in the same order | V1 | passes |
| AC2 | the same | the header and the Change Log are as stated in Context; "How This Document Is Maintained" is unchanged | V1 | fails |
| AC3 | the same | 9.8 and 10.2 hold the given lines; 12 and the FPGA line of 7.2 are unchanged; every other section has content that is not a "Not applicable" line | V1 | fails |
| AC4 | the same | it contains `npm.cmd install`, `npm.cmd start`, `npm start`, `http://127.0.0.1:3000`, `http://localhost:3000`, `Requirements Reviewer`, `Download template`, `requirements-template-v1.xlsx`, `Verification Method`, `template_version`, `_meta`, `Forbidden`, `Node.js 24`, `npm 11`, `Ctrl+C`, and the sentence `Uploading a requirements file and reviewing it are not available at this Baseline.` | V1 | fails |
| AC5 | the same | it contains none of `Pending`, `ANTHROPIC_API_KEY`, `REVIEWER_FAKE_AI`, `next dev`, `npm run dev`, `-reviewed`, `Score (%)` | V1 | fails |
| AC6 | the 149 existing tests run | all pass, unchanged | V2 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node tests/scripts/t008/check-sum.cjs` | exit 0; prints `OK` |
| V2 | `npm.cmd test` | exit 0; the Vitest summary reports `149 passed` and no failed test |
| V3 | the P5 command | exit 0; prints `free` |

The task is done when every command gives its expected result.

## Files

- **May change:** `docs/ecss/SUM.md`
- **May create:** `docs/reports/T-008-report.md`

## Out of Scope

- Any change to the code, the tests, `tests/scripts/t008/check-sum.cjs`, or another document in `docs/ecss/`.
- Describing a feature that is planned but not built: upload, review, results, export, verdict memory, AI service key.
- Screenshots or images.
- Developer topics: the development server, the test suite, the source code layout.
