# T-017: Present the project in a README

- **Spec:** `docs/specs/2026-11-29-readme-design.md` (all sections)
- **Requirements:** none
- **Depends on:** T-016

## Goal

`README.md` at the repository root presents the whole product, then how it was built, and passes `tests/scripts/t017/check-readme.mjs`.

## Context

- **Why:** the repository is going public and will be listed in the human partner's CV. Readers are recruiters and engineers assessing a candidate. They must understand in seconds what the product is, who it is for and where it stands, and then how it was built. Tone: professional, precise, no hype. Write in English. Delegate the writing to `documentation_engineer`.
- **Only this project.** The README mentions no other project, customer, employer or person. It carries no author name, no contact, no email address and no licence section (spec § 3).
- **Sources.** Every fact comes from one of these:
  - `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` for V1;
  - `docs/specs/2026-11-25-v1.1-traceability-design.md` § 1 to § 5 for V1.1;
  - `project_goal` point 2 for V2 (in Italian);
  - `docs/ecss/TS.md`, `package.json`, the code in `src/`, and `.claude/CLAUDE.md` with `AGENTS.md` for the workflow.

  No counts that change over time: no number of tests, tasks, requirements, reviews or commits.
- **State of each version.** Always use these words: V1 `In development`, V1.1 `Designed`, V1.2 `Planned`, V2 `Planned`. Never describe a feature of V1.1, V1.2 or V2, or the parts of V1 the page does not offer yet, as something a user can use today. Today the page offers only the template download. The review modules exist as library code that the page cannot reach yet.
- **Header.** Content before the first `##`:
  - the `#` title `Requirements Reviewer`;
  - the subtitle `AI-assisted review of technical requirements against ECSS-E-ST-10-06C`;
  - five static shields.io badges (`https://img.shields.io/badge/...`) with exactly these alt texts: `Status: V1 in development`, `TypeScript`, `Next.js`, `Claude API`, `Vitest`. Take the versions on the badges from `package.json`;
  - a paragraph presenting the product.
- **Level-2 headings**, exactly these, in this order, with no other `##`: `The problem`, `What it does`, `Example`, `How the review works`, `The checklist`, `Design principles`, `Architecture`, `Roadmap`, `How it was built`, `Getting started`, `Repository layout`, `Acknowledgements`. What each one holds is spec § 7. `###` subheadings are allowed.
- **What it does.** An overview of the whole lifecycle, not only V1:
  - review (V1): score in %, `RED`/`YELLOW`/`GREEN`, rewrite, check of the verification method, against ECSS-E-ST-10-06C;
  - traceability to the customer requirements (V1.1): a PDF or Excel input, coverage, a two-column matrix;
  - test cases and test procedures (V2): generated per ECSS-E-ST-10-03C Rev.1 from the consolidated requirements, that is the requirements already improved with the AI feedback of the earlier phases, with an optional image of the system's functional architecture as context;
  - the local AI model (V1.2).

  Each phase states what it takes, what it returns, and its state.
- **Example.** Use exactly this content (spec § 8). Say that the example is illustrative.
  - Customer requirement `CUS-012`: `The instrument shall provide housekeeping telemetry to the ground segment.`
  - Engineer requirement `SW-042`, declared method `I`, `Traceability` `CUS-012`: `The software should send the housekeeping data in a quick way and store it as far as possible.`
  - A table with header `| Check | Result | Finding |`. Write the code and the result as plain text, with no backticks or bold. The rows, in this order:

    | Check | Result | Finding |
    |-------|--------|---------|
    | C1 | FAIL | No "shall" |
    | C2 | FAIL | Forbidden terms: quick, as far as possible |
    | C3 | PASS | |
    | A1 | FAIL | No measurable value for timeliness |
    | A2 | FAIL | "quick way" and "as far as possible" are ambiguous |
    | A3 | FAIL | Combines two requirements: send and store |
    | A4 | PASS | |
    | A5 | FAIL | Not verifiable as written |
    | A6 | N/A | No parameter stated |
    | A7 | PASS | |
    | A8 | FAIL | Inspection cannot verify a behaviour over time |
    | S1 | PASS | |

    The Finding texts may be reworded. Codes and results may not.
  - Score `36%`, status `RED`: 4 checks pass out of 11 applicable.
  - The rewrite, split because A3 fails:
    - `SW-042.1`: `The software shall transmit each housekeeping telemetry packet to the ground segment within [TBD: maximum latency] of its generation.`
    - `SW-042.2`: `The software shall store each housekeeping telemetry packet in the on-board mass memory.`

    Explain that `[TBD: …]` is there because the AI never invents a missing value.
  - Suggested verification method: `T`. Latency and storage are observable behaviours that a test can measure.
  - The traceability matrix (V1.1): two columns, customer requirement and engineer requirements, with the rows `| CUS-012 | SW-042.1, SW-042.2 |` and `| CUS-013 | *not covered* |`.
  - A test case preview for `SW-042.1` (V2, `Planned`), with the four parts `Objective`, `Preconditions`, `Steps`, `Pass criteria`. Say that V2 is not designed yet.
- **How the review works.** V1 as designed (spec § 8.1, § 8.8, § 8.8.3). Say that V1 is `In development`. Cover:
  - validation of the file;
  - code checks C1–C3;
  - AI checks A1–A8 and S1, in batches of 10;
  - score and status;
  - the results table and the annotated Excel;
  - the verdict memory;
  - `NOT EVALUATED` for a requirement the AI did not assess.
- **The checklist.** One table row per check, citing its clause:

  | Check | Clause |
  |-------|--------|
  | C1 | 10-06C 8.3.2a |
  | C2 | 10-06C 8.3.3 |
  | C3 | 10-06C 8.2.9a |
  | A1 | 10-06C 8.2.1a |
  | A2 | 10-06C 8.2.4 |
  | A3 | 10-06C 8.2.7 |
  | A4 | 10-06C 8.2.8 |
  | A5 | 10-06C 8.2.9a |
  | A6 | 10-06C 8.2.10 |
  | A7 | 10-06C 8.3.1 |
  | A8 | ECSS-E-ST-10-02C |
  | S1 | Project rule |

  Each row starts with the code as plain text (`| C1 |`, no backticks or bold) and contains the clause as written above; other columns may be added. Then the score formula (spec § 8.5), the thresholds (`RED` below 60, `YELLOW` 60 to 84, `GREEN` from 85, and `RED` whenever S1 fails), `N/A`, and `NOT EVALUATED`. The table goes inside a `<details>` block.
- **Design principles.** Spec § 7, row 6. Use the word "untrusted" for the AI responses, and name `127.0.0.1`.
- **Architecture.** A diagram of `src/template`, `src/checks`, `src/review` and `src/app`, showing that the rest of the application calls the model only through `reviewRequirements`. Show the fake AI selected by `REVIEWER_FAKE_AI=1` for tests.
- **How it was built.**
  - The sentence `Built entirely by AI agents, under a spec-driven, reviewed, ECSS-documented workflow.`
  - A diagram: human partner ↔ Claude (design, tasks, review) ↔ Codex (code, tests, report).
  - A `<details>` block linking `docs/specs/`, `docs/tasks/`, `docs/reports/`, `docs/reviews/`, and the five documents `docs/ecss/TS.md`, `docs/ecss/DDF.md`, `docs/ecss/DJF.md`, `docs/ecss/TR.md`, `docs/ecss/SUM.md`, with what each holds.
- **Getting started.**
  - `Node.js 24` and `npm 11`;
  - `ANTHROPIC_API_KEY` in `.env.local`;
  - `npm install`, `npm start`, `npm.cmd start` for PowerShell, `npm test`;
  - the address `http://127.0.0.1:3000`;
  - a `> [!NOTE]` box containing exactly: `V1 is under development: today the application serves the requirements template; uploading and reviewing requirements are not available yet.`
- **Repository layout.** A `<details>` block naming `src/`, `tests/`, `docs/`, `ECSS-standard-docs/`, `.claude/`, `.agents/`, `.codex/`, each with one line of description.
- **Acknowledgements.** A link to `THIRD_PARTY_NOTICES.md` and the ECSS standards the product uses.
- **Diagrams.** Exactly four ```` ```mermaid ```` blocks, one in each of `What it does`, `How the review works`, `Architecture`, `How it was built`, in that order. Each must parse with Mermaid 11.4.1. Use `flowchart` or `sequenceDiagram`. Each block must contain:
  - lifecycle: `V1`, `V1.1`, `V2`;
  - review: `C1`, `A1`, `S1`;
  - architecture: `reviewRequirements`;
  - workflow: `Claude`, `Codex`.

  Do not set colours or a theme: GitHub adapts the diagrams to light and dark mode.
- **`<details>` blocks.** Write a blank line after every `</summary>`. Without it, GitHub does not render the Markdown inside.
- **Links.** Every relative link points to a file or folder that exists, relative to the repository root. Every `#anchor` matches a heading of the README, as GitHub builds it: lowercase, punctuation removed, spaces turned into hyphens.
- **Forbidden text**, in any letter case: `vibe`, `linkedin`, `lorem`, `todo`, and any email address.
- **The check.** `tests/scripts/t017/check-readme.mjs` checks everything above that a command can check. It uses `mermaid` 11.4.1 and `jsdom` 25.0.1, already installed in `tests/scripts/t017/node_modules`. Claude wrote it. Do not change it, its `package.json`, or its dependencies.
- **Suite and machine load.** Run `npm.cmd test` (P4, V2) while the computer runs no other heavy work (spec § 8.10 of the V1 design). Two failures come from the computer, not from the code:
  - a timing test of `tests/template/validate.test.ts` failing under CPU load;
  - a Vitest worker crashing (`exit code 134`, `spawn UNKNOWN`, or `JavaScript heap out of memory` during `next build`) when little memory is free (`docs/ecss/TR.md` PB-9).

  If one of these is the only failure, close other programs and run `npm.cmd test` once more, recording both runs in the report. The second run must give the expected result. Any other failure follows `AGENTS.md`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | There is no README yet | `node -e "console.log(require('fs').existsSync('README.md'))"` | exit 0; prints `false` |
| P2 | The check fails without a README | `node tests/scripts/t017/check-readme.mjs` | exit 1; prints exactly one line, `FAIL README.md does not exist` |
| P3 | The check's dependencies are installed | `node -e "const fs=require('fs');console.log(['mermaid','jsdom'].map(p=>require(fs.realpathSync('tests/scripts/t017/node_modules/'+p+'/package.json')).version).join(' '))"` | exit 0; prints `11.4.1 25.0.1` |
| P4 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `254 passed` and no failed test |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `README.md` is read | it has the `#` title, subtitle and five badges, and the twelve `##` headings in order, none empty | V1 | fails |
| AC2 | the same | every section holds the required strings, rows and links of Context, the example included | V1 | fails |
| AC3 | the same | four Mermaid blocks in the four sections, each parsing with Mermaid 11.4.1 and holding its required strings | V1 | fails |
| AC4 | the same | `<details>` blocks in `The checklist`, `How it was built` and `Repository layout`, each `</summary>` followed by a blank line | V1 | fails |
| AC5 | the same | every relative link and anchor resolves; no forbidden text, no email address | V1 | fails |
| AC6 | the 254 existing tests run | all pass, unchanged | V2 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node tests/scripts/t017/check-readme.mjs` | exit 0; prints `OK` |
| V2 | `npm.cmd test` | exit 0; the Vitest summary reports `254 passed` and no failed test |
| V3 | the P5 command | exit 0; prints `free` |

The task is done when every command gives its expected result.

## Files

- **May create:** `README.md`, `docs/reports/T-017-report.md`

## Out of Scope

- Any change to another file: code, tests, `tests/scripts/t017/` (script, `package.json`, `node_modules`), `THIRD_PARTY_NOTICES.md`, `docs/`.
- A `LICENSE` file or a licence section.
- Images, screenshots, GIFs, or SVG files.
- Diagram colours, themes, or `%%{init}%%` directives.
- Describing any project, customer, employer or person other than this project.
