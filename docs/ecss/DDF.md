# Design Definition File (DDF)

| | |
|---|---|
| Document | DDF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex G |
| Product | Requirements review application |
| Issue / Revision | 1 / 0 |
| Date | 2026-11-24 |
| Baseline | T-007 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: the application as it is after T-001 to T-007 |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- It describes the application as it is at the Baseline, not as it is planned.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This file defines the design of the requirements review application as it stands at Baseline T-007, the seventh approved development task of V1.

At this Baseline the application is a Next.js server that serves one page on `127.0.0.1:3000`, rejects requests addressed to any other host name, and lets the engineer download the requirements template. Three library modules are built and tested but not yet reachable from the page: the validation of an uploaded file, the code checks C1–C3, and the computation of score and status. The AI review, the verdict memory, the review job, the results page and the export are not built yet; they are listed in section 4 as planned functions only, to show where the built parts fit.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| DRD item (G.2.1 <2>b) | Document in this project |
|-----------------------|--------------------------|
| 1 Business agreement | Not applicable: internal project with no customer-supplier contract. |
| 2 System engineering plan | Not applicable as a document: the engineering process is defined in `.claude/CLAUDE.md` and `AGENTS.md`. |
| 3 Coordinate system document | Not applicable: the product has no physical geometry. |
| 4 Technical requirements specification | `docs/ecss/TS.md`, issue 1 / revision 6 |
| 5 Product assurance plan | Not applicable as a document: quality is assured by the review and verification steps of the pipeline in `.claude/CLAUDE.md`. |
| 6 Configuration management plan | Not applicable as a document: configuration is managed with git and `docs/tasks/INDEX.md`. |
| 7 Configuration status report | `docs/tasks/INDEX.md` at the Baseline. |

Higher and lower level DDFs (G.2.1 <2>c): Not applicable, the application is the top-level product and has no lower-level products with their own DDF.

### 2.2 Reference documents

| ID | Document |
|----|----------|
| RD-1 | `docs/ecss/DJF.md` |
| RD-2 | `docs/ecss/SUM.md`, a constituent of the DDF per ECSS-E-ST-40C Rev.1 Annex H |
| RD-3 | `docs/ecss/TR.md` |
| RD-4 | `docs/specs/2026-11-18-v1-requirements-reviewer-design.md`, the V1 design |

## 3 Summary of the Project and Technical Requirements

V1 reads technical requirements from an Excel file, checks each one against the rules of ECSS-E-ST-10-06C clause 8 and the verification methods of ECSS-E-ST-10-02C, and returns a score, a status (RED, YELLOW, GREEN, or NOT EVALUATED), findings, a suggested formulation and a suggested verification method. It runs on the engineer's own computer and calls the Anthropic Claude API for the checks that need judgment.

The TS (`docs/ecss/TS.md`, issue 1 / revision 6) holds 49 requirements: 29 functional (FUN), 6 interface (IF), 4 operational (OPS), 1 configuration (CFG), 9 design (DES). At the Baseline, tasks T-001 to T-007 have implemented 18 of them, in whole or in part:

| Task | Requirements | What it built |
|------|--------------|---------------|
| T-001 | DES-001, OPS-001, DES-007 | Next.js application in strict TypeScript, started with `npm start` on `127.0.0.1:3000` |
| T-002 | DES-008 | HTTP 403 for a foreign `Host` header |
| T-003 | DES-009 | No script starts the Next.js development server |
| T-004 | FUN-001, DES-002 | Template defined in one module, generated and served at `/template` |
| T-005 | FUN-002, FUN-003, FUN-004 | `validateUpload`, the rules V01–V12 of TS Table 7-1 |
| T-006 | FUN-005, FUN-006, FUN-007, FUN-008 | `runCodeChecks`, checks C1–C3 |
| T-007 | FUN-015, FUN-016, FUN-017, DES-003 | `scoreRequirement` and `statusFor` |

The status of each requirement is in DJF section 8.2.4.

## 4 Functional Description

### 4.1 Functional architecture

The application has five functions at the Baseline. F1 and F2 are reachable through HTTP. F3, F4 and F5 are library functions, called only by the tests until the review job (planned) chains them.

```
Browser ──HTTP──▶ F1 Serve on loopback, filter Host ──▶ F2 Provide template
                                                          (GET /template)

Library, not yet reachable from the page:

  file bytes ──▶ F3 Validate upload ──▶ requirements ──▶ F4 Run code checks ──▶ C1–C3
                       │                                                         │
                       └──▶ list of violations                AI results ──▶ F5 Score and status
                                                         (none until F6 exists)        │
                                                                                       ▼
                                                                        status, score
```

Planned functions of V1, not present at the Baseline: F6 AI review (`reviewRequirements`), F7 verdict memory, F8 review job with progress, F9 results page, F10 export of the reviewed file.

### 4.2 Function tree

| Function | Sub-function | Requirements | Built by |
|----------|--------------|--------------|----------|
| F1 Serve the application | F1.1 Start with `npm start`, build then serve | OPS-001 | T-001 |
| | F1.2 Listen on `127.0.0.1:3000` only | DES-007 | T-001 |
| | F1.3 Answer 403 to a foreign `Host` | DES-008 | T-002 |
| F2 Provide the template | F2.1 Define columns, sheets and version in one module | DES-002 | T-004 |
| | F2.2 Generate the `.xlsx` and serve it as a download | FUN-001 | T-004 |
| | F2.3 Link the template from the page | FUN-001 | T-004 |
| F3 Validate an uploaded file | F3.1 Check size and readability (V01, V02) | FUN-002 | T-005 |
| | F3.2 Check structure: sheet, header, version (V03–V05) | FUN-002, FUN-003 | T-005 |
| | F3.3 Check each requirement row (V06–V11), ignoring empty rows | FUN-002, FUN-003, FUN-004 | T-005 |
| | F3.4 Bound the text read (V12) | FUN-002 | T-005 |
| F4 Run code checks | F4.1 C1, `shall` as a whole word | FUN-005 | T-006 |
| | F4.2 C2, the 27 terms of TS Table 7-2, with the terms found | FUN-006, FUN-007 | T-006 |
| | F4.3 C3, at least one verification method | FUN-008 | T-006 |
| F5 Score and status | F5.1 Score from C1–C3 and the AI checks, N/A excluded | FUN-015 | T-007 |
| | F5.2 Status from score, thresholds and S1 | FUN-016, DES-003 | T-007 |
| | F5.3 NOT EVALUATED, with no score, without AI results | FUN-017 | T-007 |

### 4.3 Description of functional chains

**Chain 1, template download (reachable).**
1. The browser sends `GET /template` to `127.0.0.1:3000`.
2. F1.3 checks the `Host` header. Any value other than `localhost:3000` or `127.0.0.1:3000` ends the chain with `403 Forbidden`.
3. F2.2 builds a new workbook from the definition of F2.1 and returns it with `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` and `Content-Disposition: attachment; filename="requirements-template-v1.xlsx"`.

**Chain 2, evaluation of one requirement (library only).**
1. F3 receives the bytes of a file. It returns either the list of violations, or the requirements, each with its Excel row, ID, trimmed text and verification methods.
2. F4 receives the text and the methods of one requirement and returns C1, C2, C3 and the forbidden terms found.
3. F5 receives C1–C3 and the results of the nine AI checks, or no AI results. With AI results it returns the score and the status; without them it returns NOT EVALUATED and no score.

At the Baseline no code calls F3, F4 and F5 in sequence: the review job (F8) will.

## 5 Physical Description

### 5.1 Physical architecture

For this product the physical architecture is the software architecture: components, their decomposition, and their interfaces.

The application is one Node.js process running Next.js 16 with the App Router. Source code is under `src/`, tests under `tests/`.

```
                         ┌──────────────── Node.js process (next start) ───────────────┐
Browser ─HTTP─▶ 127.0.0.1:3000 ─▶ src/proxy.ts ─▶ src/app/page.tsx       (GET /)
                         │                    └─▶ src/app/template/route.ts (GET /template)
                         │                                 │
                         │                                 ▼
                         │                    src/template/generate.ts ─▶ src/template/definition.ts
                         │                                                        ▲
                         │   src/template/validate.ts ────────────────────────────┘
                         │          ▲ (type UploadedRequirement)
                         │   src/checks/code-checks.ts
                         │          ▲ (type CodeCheckResults)
                         │   src/checks/score.ts
                         └──────────────────────────────────────────────────────────────┘
```

Arrows between modules are imports. `validate.ts`, `code-checks.ts` and `score.ts` are imported only by the tests at the Baseline.

### 5.2 Product tree

**Software components** (`src/`):

| Component | File | Function |
|-----------|------|----------|
| Host filter | `src/proxy.ts` | F1.3 |
| Page layout | `src/app/layout.tsx` | F1 |
| Home page | `src/app/page.tsx` | F1, F2.3 |
| Template route | `src/app/template/route.ts` | F2.2 |
| Template definition | `src/template/definition.ts` | F2.1 |
| Template generator | `src/template/generate.ts` | F2.2 |
| Upload validation | `src/template/validate.ts` | F3 |
| Code checks | `src/checks/code-checks.ts` | F4 |
| Score and status | `src/checks/score.ts` | F5 |

**Configuration items:** `package.json` (scripts and pinned versions), `package-lock.json`, `tsconfig.json` (`strict: true`), `vitest.config.ts` (Node environment, `tests/**/*.test.ts`), `.gitignore` (`node_modules/`, `.next/`, `.env.local`), `next-env.d.ts`.

**Tests** (`tests/`): `server/startup.test.ts` (10 tests, against the real `npm start`), `template/generate.test.ts` (3), `template/validate.test.ts` (59), `checks/code-checks.test.ts` (57), `checks/score.test.ts` (20). 149 tests in total.

**External products**, all pinned to an exact version:

| Product | Version | Kind | Used for |
|---------|---------|------|----------|
| Node.js | 24 (24.14.1 measured) | Runtime | Everything |
| npm | 11 (11.11.0 measured) | Package manager | Install, scripts |
| next | 16.4.6 | Dependency | Web server, routing, proxy |
| react, react-dom | 19.3.1 | Dependency | Page rendering |
| exceljs | 4.4.0 | Dependency | Reading and writing `.xlsx` |
| typescript | 6.0.3 | Development | Type checking |
| vitest | 5.1.1 | Development | Tests |
| @types/node | 26.6.6 | Development | Types |
| @types/react | 19.3.0 | Development | Types |

### 5.3 Specification tree

```
docs/ecss/TS.md (issue 1 / rev. 6, V1)
└── docs/specs/2026-11-18-v1-requirements-reviewer-design.md (V1 design, approved 2026-11-18)
    ├── docs/tasks/T-001-serve-app-on-loopback.md
    ├── docs/tasks/T-002-reject-foreign-host-header.md
    ├── docs/tasks/T-003-remove-dev-script.md
    ├── docs/tasks/T-004-download-template.md
    ├── docs/tasks/T-005-validate-uploaded-file.md
    ├── docs/tasks/T-006-code-checks.md
    └── docs/tasks/T-007-score-and-status.md

docs/specs/2026-11-18-ecss-documentation-design.md (documentation process, approved 2026-11-18)
└── docs/ecss/ DDF.md, DJF.md, TR.md, SUM.md
```

Each task is the test specification and test procedure of the requirements it cites (TR section 2.1).

### 5.4 Description of elements of the physical architecture

Item 2 of the DRD, overall product drawings: Not applicable, the product is software and has no drawings; block diagrams appear in 5.1.

**`src/proxy.ts`.** Next.js 16 runs this proxy before every route, since it declares no matcher. It reads the `Host` header and returns `403` with the body `Forbidden` unless the value is exactly `localhost:3000` or `127.0.0.1:3000`. Letter case is not normalised, so `LOCALHOST:3000` is rejected.

**`src/app/page.tsx`, `src/app/layout.tsx`.** One page: an `<h1>` with `Requirements Reviewer` and a link `<a href="/template">Download template</a>`. The layout sets `lang="en"`.

**`src/template/definition.ts`.** The single source of the template (DES-002): `TEMPLATE_VERSION = 1`, `TEMPLATE_FILE_NAME = "requirements-template-v1.xlsx"`, sheet names `Requirements` and `_meta`, key `template_version`, and `TEMPLATE_COLUMNS`, the three columns `ID` (required), `Requirement` (required), `Verification Method` (optional).

**`src/template/generate.ts`.** `generateTemplate()` returns the bytes of a new workbook: sheet `Requirements` with the three headers in row 1, sheet `_meta` with `template_version` in A1 and the number `1` in B1. Nothing else: no example row, no formatting.

**`src/template/validate.ts`.** `validateUpload(bytes)` returns `{ ok: true, requirements }` or `{ ok: false, errors }`. It applies TS Table 7-1 in this order:
1. V02 if the file is larger than 5 242 880 bytes; nothing else is checked.
2. V01 if exceljs cannot load the file, or if sheet `Requirements` has a row numbered above 1 048 576; nothing else is checked.
3. V03, V04 (one error per wrong header cell) and V05. If any of them applies, the rows are not checked.
4. Each row from 2 to the last: the cells of columns A–C are read only if present (`findRow`, `findCell`), through `cellText`, which always returns a string, including for hyperlinks, rich text and merged cells. The running total of characters read is checked after each cell: above 10 000 000 the result is V12 alone. A row whose three cells are empty after trimming is ignored. Otherwise V06, V07 (with both IDs and both rows), V08, V09 (more than 2000 code points) and V10 are checked.
5. V11 if more than 500 rows were checked.

Within one call, values derived from a text (trimmed text, ID key, length, parsed methods) are computed once per distinct string, and the text of a rich-text cell once per rich-text object. These caches and V12 bound the time a file can cost (section 6).

**`src/checks/code-checks.ts`.** `runCodeChecks({ text, verificationMethods })` returns `{ C1, C2, C3, forbiddenTerms }`. One regular expression per term, built at module load, with the `iu` flags. A match is a whole word: the character before, and the character after unless the term ends with a full stop, is not a letter, a digit or `_`. The words of a multi-word term are separated by `\s+`. The terms found are listed once each, in order of first occurrence, in the lower-case form of TS Table 7-2.

**`src/checks/score.ts`.** Defines the type of the AI check results (`A1`–`A8`, `S1`, each `PASS`, `FAIL` or `N/A`), which the AI review will produce. `STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 }` is the only place the thresholds are written (DES-003). `scoreRequirement(codeChecks, aiChecks)` returns NOT EVALUATED with score `null` when `aiChecks` is `null`; otherwise it counts PASS and the outcomes that are not N/A among the 12 checks, computes `floor((200 × pass + total) / (2 × total))`, and takes the status from `statusFor(score, S1 === "FAIL")`.

### 5.5 Description of interfaces

**External interface E1, HTTP on `127.0.0.1:3000`.**

| Request | Response |
|---------|----------|
| Any request whose `Host` is not exactly `localhost:3000` or `127.0.0.1:3000` | `403`, body `Forbidden` |
| `GET /` | `200`, the page |
| `GET /template` | `200`, the template file as an attachment named `requirements-template-v1.xlsx` |

No other route is defined. The response to other paths is the Next.js default and is not specified by the TS.

**External interface E2, the template file format (version 1).** Sheet `Requirements`: row 1 holds `ID`, `Requirement`, `Verification Method` in columns A, B, C; one requirement per row below. Sheet `_meta`: `template_version` in A1, the number `1` in B1. The rules a filled file must meet are TS Table 7-1.

**Internal interfaces I1–I3**, TypeScript functions:

| ID | Function | Input | Output |
|----|----------|-------|--------|
| I1 | `validateUpload` | `ArrayBuffer`, the bytes of the file | `{ ok: true; requirements: { row, id, text, verificationMethods }[] }` or `{ ok: false; errors: { code, row?, column?, id?, duplicateOfRow?, duplicateOfId? }[] }` |
| I2 | `runCodeChecks` | `{ text, verificationMethods }` of a validated requirement | `{ C1, C2, C3: "PASS" \| "FAIL"; forbiddenTerms: string[] }` |
| I3 | `scoreRequirement` | C1–C3, and the nine AI results or `null` | `{ status: "GREEN" \| "YELLOW" \| "RED"; score: number }` or `{ status: "NOT EVALUATED"; score: null }` |

The interface to the AI service (IF-001 to IF-006) does not exist at the Baseline.

## 6 System Technical Budget, Margins and Deviations

Mass, power, and thermal budgets are not applicable to software. The TS sets no performance requirement for V1 (spec § 8.9). The budgets kept here are the input limits of the TS, and the processing time they bound.

| Budget | Limit (TS) | Legitimate maximum | Margin | Status at the Baseline |
|--------|------------|--------------------|--------|------------------------|
| Uploaded file size | 5 242 880 bytes (V02) | — | — | Enforced by `validateUpload` |
| Requirement rows | 500 (V11) | — | — | Enforced by `validateUpload` |
| Requirement length | 2000 code points (V09) | — | — | Enforced by `validateUpload` |
| Text in columns A–C | 10 000 000 characters (V12) | about 1 100 000 (500 × 2000 plus IDs and methods) | about 9 times | Enforced by `validateUpload` |
| Requirements per AI request | 10 (IF-004) | — | — | Not built |

**Processing time of `validateUpload`.** Measured in review (TR section 4.1): every hostile input found in the six review rounds of T-005 runs in milliseconds to a few hundred milliseconds of `validate.ts` time. Two residual costs remain, accepted for V1 by the human partner on 2026-11-23 and bounded by V12: about 2.3 s for a hand-built 25 KB file with hundreds of distinct 16 384-character IDs, and about 1.6 s with 324 MB of short-lived memory for one cell of about 10 000 000 characters.

**Memory inside exceljs.** Two costs occur while exceljs loads a file, before any code of the application runs, and are accepted for V1 (spec § 8.11): a highly compressed file (zip bomb), and a merged range covering a whole column (about 600 MB for one column, about 1 GB for three, from a 7 KB file).

Deviations: none.

## 7 System Design Constraints

### 7.1 Constraints for production

For this product, production means building and packaging a release.

- Every dependency is pinned to an exact version in `package.json`, with `package-lock.json`. TypeScript stays on 6.0.3: 7.x is a native compiler that Next.js 16 is not known to support.
- `npm start` runs `next build` and then `next start`: every start compiles the application. There is no separate build or packaging step.
- On Windows, under PowerShell's default `Restricted` execution policy, npm must be invoked as `npm.cmd` (and `npx.cmd`).

### 7.2 Constraints for operation

- The application listens only on `127.0.0.1`, port 3000, both fixed in the `start` script. Port 3000 must be free; the startup tests refuse to run if it is not.
- The application must be reached as `localhost:3000` or `127.0.0.1:3000`; any other host name gets 403.
- The Next.js development server (`next dev`) must not be used: in development mode Next.js answers internal endpoints before the proxy, so the `Host` check does not apply (DES-009).
- On Windows, stopping `npm` does not stop the `node` process it started; the whole process tree must be stopped to free the port.

### 7.3 Constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 7.4 Constraints for maintainability

- The template columns, sheets and version are defined only in `src/template/definition.ts`. Adding a column means changing the definition, raising `TEMPLATE_VERSION` and specifying how the application uses the new column (spec § 8.2).
- The status thresholds are defined only in `STATUS_THRESHOLDS` in `src/checks/score.ts` (DES-003).
- TypeScript strict mode is on (DES-001); `npx.cmd tsc --noEmit` must report no error.
- Every behaviour has unit tests with exact expected values; the suite runs with `npm.cmd test`, including a test against the real `npm start`.
- The forbidden-terms list in `src/checks/code-checks.ts` is a copy of ECSS-E-ST-10-06C 8.3.3a and changes only with the TS.

## 8 Engineering Data Repository

All engineering data is in the git repository of the project, branch `main`.

| Data | Location |
|------|----------|
| Requirements | `docs/ecss/TS.md` |
| Designs | `docs/specs/` |
| Tasks and their status | `docs/tasks/`, `docs/tasks/INDEX.md` |
| Implementation reports | `docs/reports/` |
| Reviews, with Claude's verification runs | `docs/reviews/` |
| ECSS documents | `docs/ecss/` |
| Source code and configuration | `src/`, repository root |
| Tests | `tests/` |
| Scripts used in reviews (reproductions, prototypes) | `tests/scripts/` |
| Applicable ECSS standards | `ECSS-standard-docs/` |

At the Baseline the last commit is `dd1702e` ("task 5 done"). The work of T-006 and T-007, their tasks, reports and reviews, and the latest revisions of the TS and the V1 design are in the working tree, not yet committed.

## 9 Conclusion

At Baseline T-007 the application serves its page and the template on the loopback interface only, protected by a `Host` check, and the deterministic core of the review is built: validation of the uploaded file, code checks C1–C3, and score and status. These parts are verified by 149 tests (TR section 4.1). The parts that involve the AI service, the verdict memory, the page workflow and the export are not built; they are the remaining tasks of V1 in `docs/tasks/INDEX.md`.
