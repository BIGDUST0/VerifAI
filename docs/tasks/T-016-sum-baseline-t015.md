# T-016: Update the Software User Manual to Baseline T-015

- **Spec:** `docs/specs/2026-11-18-ecss-documentation-design.md` § Il lotto di aggiornamento, § Contenuto per lotto (SUM)
- **Requirements:** none
- **Depends on:** T-015

## Goal

`docs/ecss/SUM.md` describes what the user can see and do with the application at Baseline T-015, including the `Traceability` column of the template.

## Context

- **Why:** this is the SUM task of documentation batch 2 (`AGENTS.md`, ECSS Documents). The batch closes when this task is `APPROVED`. Delegate the writing to `documentation_engineer`.
- **Sources.** `docs/ecss/DDF.md` has Baseline T-015, the last approved development task, so you may use it as context. The other sources are the code under `src/app/` and `src/template/`, and spec § 8.2 of `docs/specs/2026-11-18-v1-requirements-reviewer-design.md`. Document what the code does today.
- **The one change the user can see since Baseline T-007** (T-013): the template has a fourth column.
  - Sheet `Requirements` of `requirements-template-v1.xlsx` holds `ID`, `Requirement`, `Verification Method`, `Traceability` in cells A1, B1, C1, D1, and nothing else.
  - The file name, the sheet `_meta` (`template_version` in A1, the number `1` in B1), and the absence of example rows and formatting are unchanged.
  - Column D is optional. Its meaning, to state in chapter 6 with exactly these words: `the IDs of the customer requirements that the requirement derives from`.
- **Everything else the user can see and do is unchanged since T-008**, every fact checked in a review. Keep it, with Baseline T-007 replaced by T-015 wherever it is named:
  - environment: Windows 11, Node.js 24, npm 11, a current desktop browser on the same computer;
  - install with `npm.cmd install`, start with `npm.cmd start` (PowerShell) or `npm install`, `npm start` (cmd, Git Bash); every start builds, then serves;
  - the page at `http://127.0.0.1:3000` and `http://localhost:3000`: the heading `Requirements Reviewer` and one link, `Download template`;
  - port 3000 only, `EADDRINUSE` when it is taken; `Forbidden` (HTTP 403) for any other address; `Ctrl+C` to stop;
  - the sentence of chapter 5, kept exactly: `Uploading a requirements file and reviewing it are not available at this Baseline.`
- **What the user cannot see, and the SUM must not describe:** the AI review, the AI service and its key, the simulated AI, the verdict memory and its folder. They exist only as library code that the page cannot reach. Describe no planned feature either.
- **Sections.** Every section of the current SUM keeps its heading. Change only what the template change and the new Baseline require:

  | Section | Change |
  |---------|--------|
  | Header | Issue / Revision `2 / 0`, Baseline `T-015`, Date the day you write it |
  | Change Log | Keep the two lines; add `\| 2 / 0 \| <that date> \| T-015 \| Documentation batch 2: the template gains the \`Traceability\` column \|` |
  | 1, 2, 5 | Baseline T-007 becomes T-015 |
  | 3 | Add the term `Traceability` with the meaning above |
  | 6 | The table row of sheet `Requirements` names D1 and `Traceability`, with the meaning above |
  | 9.5, 10.3 | Only if they describe the columns: add column D |
  | 11.3 | Step 2 also checks that D1 shows `Traceability` |

  In the Change Log row above, each `\|` stands for a plain `|`, and each `` \` `` for a plain backtick; they are escaped only because the row sits in a table.
- **Unchanged sections.** "How This Document Is Maintained", 9.8, 10.2, 12 and the FPGA line of 7.2 stay exactly as they are.
- **Suite and machine load.** Run `npm.cmd test` (P4, V2) while the computer runs no other heavy work (spec § 8.10). Two failures come from the computer, not from the code:
  - a timing test of `tests/template/validate.test.ts` failing under CPU load;
  - `tests/server/startup.test.ts` failing with `JavaScript heap out of memory` during `next build` when little memory is free (`docs/ecss/TR.md` § 5.2, PB-9).

  If one of these is the only failure, close other programs and run `npm.cmd test` once more, recording both runs in the report. The second run must give the expected result. Any other failure follows `AGENTS.md`.
- **The check.** `tests/scripts/t016/check-sum.cjs` checks:
  - the headings, the header and the Change Log;
  - the unchanged sections, and that no other section is empty;
  - D1 and `Traceability` in sections 6 and 11.3, and the meaning in section 6;
  - that T-007 remains only in the 1 / 0 Change Log line;
  - the required facts and the forbidden text.

  Claude wrote it; do not change it.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-015 is approved and the DDF has Baseline T-015 | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(r('docs/tasks/INDEX.md').split('\n').find(x=>x.includes('(T-015-')).includes('APPROVED'), r('docs/ecss/DDF.md').includes('\| Baseline \| T-015 \|'))"` | exit 0; prints `true true` |
| P2 | The SUM has Baseline T-007 | `node -e "console.log(require('fs').readFileSync('docs/ecss/SUM.md','utf8').includes('\| Baseline \| T-007 \|'))"` | exit 0; prints `true` |
| P3 | The check fails on the current SUM | `node tests/scripts/t016/check-sum.cjs` | exit 1; 15 lines, each starting with `FAIL` |
| P4 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `254 passed` and no failed test |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

In P1 and P2 each `\|` stands for a plain `|`; it is escaped only because the command sits in a table.

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `docs/ecss/SUM.md` is read | its headings are the skeleton's, in the same order | V1 | passes |
| AC2 | the same | the header and the Change Log are as stated in Context; "How This Document Is Maintained" is unchanged | V1 | fails |
| AC3 | the same | 9.8, 10.2, 12 and the FPGA line of 7.2 are unchanged; every other section has content that is not a "Not applicable" line | V1 | passes |
| AC4 | the same | sections 6 and 11.3 name D1 and `Traceability`; section 6 holds `the IDs of the customer requirements that the requirement derives from` | V1 | fails |
| AC5 | the same | `T-007` appears only in the 1 / 0 Change Log line; sections 1 and 2 name `T-015` | V1 | fails |
| AC6 | the same | it contains `npm.cmd install`, `npm.cmd start`, `npm start`, `http://127.0.0.1:3000`, `http://localhost:3000`, `Requirements Reviewer`, `Download template`, `requirements-template-v1.xlsx`, `Verification Method`, `Traceability`, `template_version`, `_meta`, `Forbidden`, `EADDRINUSE`, `Node.js 24`, `npm 11`, `Ctrl+C`, and the sentence `Uploading a requirements file and reviewing it are not available at this Baseline.` | V1 | fails |
| AC7 | the same | it contains none of `Pending`, `ANTHROPIC`, `Anthropic`, `REVIEWER_FAKE_AI`, `.env.local`, `verdict`, `data/`, `next dev`, `npm run dev`, `-reviewed`, `Score (%)`, `V1.1`, `TBD` | V1 | passes |
| AC8 | the 254 existing tests run | all pass, unchanged | V2 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node tests/scripts/t016/check-sum.cjs` | exit 0; prints `OK` |
| V2 | `npm.cmd test` | exit 0; the Vitest summary reports `254 passed` and no failed test |
| V3 | the P5 command | exit 0; prints `free` |

The task is done when every command gives its expected result.

## Files

- **May change:** `docs/ecss/SUM.md`
- **May create:** `docs/reports/T-016-report.md`

## Out of Scope

- Any change to the code, the tests, `tests/scripts/t016/check-sum.cjs`, or another document in `docs/ecss/`.
- Describing a feature that is planned but not built, or built only as library code: upload, review, results, export, verdict memory, AI service and its key, the traceability check.
- How the `Traceability` cell is read (separators, repeated IDs): no function the user can reach reads it at this Baseline.
- Screenshots or images.
- Developer topics: the development server, the test suite, the source code layout.
