# T-026: Update the Software User Manual to Baseline T-024

- **Spec:** `docs/specs/2026-11-18-ecss-documentation-design.md` § Il lotto di aggiornamento, § Contenuto per lotto (SUM)
- **Requirements:** none
- **Depends on:** T-024

## Goal

`docs/ecss/SUM.md` describes what the user can see and do with the application at Baseline T-024: the page in four sections, the upload of a file, its errors, the review and its progress, the API key and the verdict memory.

## Context

- **Why:** this is the SUM task of documentation batch 3 (`AGENTS.md`, ECSS Documents). The batch closes when this task is `APPROVED`. Delegate the writing to `documentation_engineer`.
- **Sources.** `docs/ecss/DDF.md` has Baseline T-024, the last approved development task, so you may use it as context: section 5.4 describes `page.tsx` and `review-sections.tsx`. Take every text the page shows from the code, character for character: `src/app/page.tsx` and `src/app/review-sections.tsx`. Document what the code does today.
- **What the user can see and do at T-024, new since T-015** (T-018 to T-024):
  - **The page** has the heading `Requirements Reviewer` and four sections, each with a heading: `1. Template`, `2. Convert your file`, `3. Upload and review`, `4. Results`.
  - **Section 1** holds a description of the template's columns and the link `Download template`, which downloads the same workbook as before.
  - **Section 2** has a heading only. State in section 6 that it `has no content at this Baseline`.
  - **Section 3**, in order:
    - without an API key, a warning: `The API key is missing: reviews cannot start.` followed by the steps to create `.env.local`;
    - the file picker, labelled `File in the template format (.xlsx)`, and the button `Review file`, which reads `Uploading…` while the file is sent;
    - the note on `data/verdict-memory.json`;
    - the answer to the upload, then the progress of the review.
  - **When the picker can be used.** The picker and the button are disabled until the page has received the state of the review, during an upload, and while a review runs. The button stays disabled until a file is chosen.
  - **The answers to an upload:**
    - a file that breaks the template rules: the number of errors, and a table with the columns Code, Row, Column, Message. Past 500 errors, `Only the first 500 are listed.` The message of each code V01–V12 is in `validationMessage` in `src/app/review-sections.tsx`;
    - a valid file without a key: `The file is valid: <n> requirements. The review cannot start because the API key is missing (see the notice above).`;
    - a review already running, also from another tab: its warning, and the progress of that review;
    - a refused request, no answer, or any other answer: the three error notices of `sendReview`;
    - a valid file with a key: the review starts.
  - **The review:**
    - `Reviewing: <processed> of <total> requirements processed.` with a progress bar, refreshed every second. Requirements found in the verdict memory count as processed at once;
    - at the end, `Last review complete: <n> requirements. The results are in section 4.`;
    - the warnings for a review that stopped, a review that was lost, and an application that does not respond during a review (`Retrying…`).
  - **One review at a time**, for the whole application.
  - **Section 4** shows only a note on the state of the results, one of the five notes in `ReviewSections`. It shows no results at this Baseline.
  - **The API key.** Reviews need the key of the user's Anthropic account, in a file `.env.local` in the application folder (the folder that holds `package.json`), with the line `ANTHROPIC_API_KEY=<your key>`. A key added while the application runs takes effect after a restart. A review needs access to `api.anthropic.com`, and its requests are billed to the Anthropic account of the key.
  - **The verdict memory.** The application creates `data/verdict-memory.json` in the application folder. While another program holds that file open, the verdicts of a review are not saved, and the next review sends those requirements to the API again; the review itself goes on.
  - **Stopping.** Stopping the application loses a running review and the state of the last one. The verdicts already saved stay.
- **What the user cannot see, and the SUM must not describe:** results, statuses, scores and their colours; details of a requirement; the clear memory control; the converter; the export of a reviewed file; the simulated AI and its environment variable; the address `/reviews`. Describe no planned feature either.
- **Unchanged since T-016**, every fact checked in a review. Keep it, with Baseline T-015 replaced by T-024 wherever it is named: environment (Windows 11, Node.js 24, npm 11, a current desktop browser on the same computer); install and start commands; addresses `http://127.0.0.1:3000` and `http://localhost:3000`; port 3000 and `EADDRINUSE`; `Forbidden` (HTTP 403); `Ctrl+C`; the template workbook, its cells and the meaning of `Traceability`.
- **Sections.** Every section keeps its heading. Change what the new Baseline requires; these texts are fixed:

  | Section | Fixed content |
  |---------|---------------|
  | Header | Issue / Revision `3 / 0`, Baseline `T-024`, Date the day you write it |
  | Change Log | Keep the three lines; add `\| 3 / 0 \| <that date> \| T-024 \| Documentation batch 3: the page in four sections, the upload and review of a file, the API key and the verdict memory \|` |
  | 1, 2 | Baseline T-015 becomes T-024 |
  | 3 | Keep the five rows. Add the three rows of Table A |
  | 5 | Replace the sentence `Uploading a requirements file and reviewing it are not available at this Baseline.` with `The results of a review are not shown at this Baseline: the page shows only that the review has ended.` |
  | 6 | The four section headings, and the sentence that section 2 `has no content at this Baseline`. Keep the template table and the meaning of `Traceability` |
  | 9.2 | Also how to set the key: `.env.local`, the line `ANTHROPIC_API_KEY=<your key>`, the folder that holds `package.json`, and the restart |
  | 9.8 | Exactly the three lines of Table B, and nothing else |
  | 9.9 | Keep the current text. Add the two sentences of Table C, verbatim |
  | 10.3 | The four section headings, the label `File in the template format (.xlsx)` and the button `Review file` |
  | 10.5 | Keep the two rows. Add a row for each notice the page shows when something goes wrong, with its text as shown, and one row per validation code V01–V12 with its message |
  | 11.3 | Keep the template check of step 2 (cells A1–D1). Then: write one requirement in row 2, save, upload it with `Review file`, wait for `Last review complete`, then stop |

  In the Change Log row above, each `\|` stands for a plain `|`; it is escaped only because the row sits in a table.

  **Table A**, rows to add to section 3, verbatim:

  ```
  | API key | The key of your Anthropic account. The application uses it to send requirements to the Anthropic API for review. |
  | Review | The check of every requirement of a valid uploaded file, made by the application with the Anthropic API. |
  | Verdict memory | The file `data/verdict-memory.json`, where the application saves the review result of each requirement and reuses it, without sending the requirement to the Anthropic API again, while the requirement text and its verification method do not change. |
  ```

  **Table B**, the whole content of 9.8:

  ```
  - Reloading the page while a review runs shows its progress again; the review continues.
  - If the application stops during a review, the review is lost. Start the application again and upload the same file: the verdicts already saved in the verdict memory are reused, not paid for again.
  - If a review stops because of an internal error, upload the same file again: the verdicts already saved in the verdict memory are reused.
  ```

  **Table C**, sentences to add to 9.9, verbatim:

  ```
  During a review, the application sends the ID, the text and the verification method of each requirement not found in the verdict memory, with the results of its own checks of that text, to the Anthropic API at `api.anthropic.com`, using your API key. The `Traceability` column is never sent.
  The page never shows the API key.
  ```

- **Unchanged sections.** "How This Document Is Maintained", 10.2, 12 and the FPGA line of 7.2 stay exactly as they are.
- **Suite and machine load.** Run `npm.cmd test` (P4, V2) while the computer runs no other heavy work (spec § 8.10). Two failures come from the computer, not from the code:
  - a timing test of `tests/template/validate.test.ts` failing under CPU load;
  - `tests/server/startup.test.ts` failing with `JavaScript heap out of memory` during `next build` when little memory is free (`docs/ecss/TR.md` § 5.2, PB-9).

  If one of these is the only failure, close other programs and run `npm.cmd test` once more, recording both runs in the report. The second run must give the expected result. Any other failure follows `AGENTS.md`.
- **The check.** `tests/scripts/t026/check-sum.cjs` checks:
  - the headings, the header, the Change Log and the unchanged sections;
  - that no other section is empty or only `Not applicable`;
  - the fixed texts of the Sections table, section by section;
  - that T-007 and T-015 remain only in their Change Log lines;
  - the required facts and the forbidden text of AC6 and AC7.

  Claude wrote it; do not change it.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-024 is approved and the DDF has Baseline T-024 | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(r('docs/tasks/INDEX.md').split('\n').find(x=>x.includes('(T-024-')).includes('APPROVED'), r('docs/ecss/DDF.md').includes('\| Baseline \| T-024 \|'))"` | exit 0; prints `true true` |
| P2 | The SUM has Baseline T-015 | `node -e "console.log(require('fs').readFileSync('docs/ecss/SUM.md','utf8').includes('\| Baseline \| T-015 \|'))"` | exit 0; prints `true` |
| P3 | The check fails on the current SUM | `node tests/scripts/t026/check-sum.cjs` | exit 1; 63 lines, each starting with `FAIL` |
| P4 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  17 passed (17)` and `Tests  342 passed (342)` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P1 and P2 each `\|` stands for a plain `|`; it is escaped only because the command sits in a table.

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `docs/ecss/SUM.md` is read | its headings are the skeleton's, in the same order | V1 | passes |
| AC2 | the same | the header and the Change Log are as stated in Context; "How This Document Is Maintained", 10.2, 12 and the FPGA line of 7.2 are unchanged | V1 | fails |
| AC3 | the same | 9.8 holds exactly Table B; every other section has content that is not only a "Not applicable" line | V1 | fails |
| AC4 | the same | sections 3, 5, 6, 9.2, 9.9, 10.3, 10.5 and 11.3 hold the fixed texts of the Sections table, Tables A and C included | V1 | fails |
| AC5 | the same | `T-007` and `T-015` appear only in their Change Log lines; sections 1 and 2 name `T-024` | V1 | fails |
| AC6 | the same | it contains `npm.cmd install`, `npm.cmd start`, `npm start`, `http://127.0.0.1:3000`, `http://localhost:3000`, `Requirements Reviewer`, `Download template`, `requirements-template-v1.xlsx`, `Verification Method`, `Traceability`, `template_version`, `_meta`, `Forbidden`, `EADDRINUSE`, `Node.js 24`, `npm 11`, `Ctrl+C`, `ANTHROPIC_API_KEY`, `.env.local`, `data/verdict-memory.json`, `api.anthropic.com`, `Reviewing:`, `Last review complete` | V1 | fails |
| AC7 | the same | it contains none of `Uploading a requirements file and reviewing it are not available at this Baseline.`, `Pending`, `REVIEWER_FAKE_AI`, `fake`, `simulated`, `next dev`, `npm run dev`, `-reviewed`, `Score`, `score`, `GREEN`, `YELLOW`, `NOT EVALUATED`, `Clear memory`, `Details`, `export`, `Export`, `/reviews`, `V1.1`, `TBD` | V1 | fails |
| AC8 | the 342 existing tests run | all pass, unchanged | V2 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node tests/scripts/t026/check-sum.cjs` | exit 0; prints `OK` |
| V2 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  17 passed (17)` and `Tests  342 passed (342)` |
| V3 | the P5 command | exit 0; prints `free` |
| V4 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V2 | exit 0; prints `false 0` |

The task is done when every command gives its expected result.

## Files

- **May change:** `docs/ecss/SUM.md`
- **May create:** `docs/reports/T-026-report.md`

## Out of Scope

- Any change to the code, the tests, `tests/scripts/t026/check-sum.cjs`, or another document in `docs/ecss/`.
- Describing a feature that is planned but not built: results, details, clear memory, converter, export, the traceability check.
- Running a real review against the Anthropic API to describe it: the code and the DDF are the sources.
- Screenshots or images.
- Developer topics: the development server, the test suite, the source code layout, the simulated AI.
