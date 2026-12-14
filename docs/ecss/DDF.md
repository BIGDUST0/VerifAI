# Design Definition File (DDF)

| | |
|---|---|
| Document | DDF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex G |
| Product | Requirements review application |
| Issue / Revision | 3 / 0 |
| Date | 2026-12-14 |
| Baseline | T-024 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: the application as it is after T-001 to T-007 |
| 2 / 0 | 2026-11-29 | T-015 | Documentation batch 2: the application as it is after T-009 to T-015. New: the `Traceability` column of the template, the AI review library (`src/review/`) and the verdict memory |
| 3 / 0 | 2026-12-14 | T-024 | Documentation batch 3: the application as it is after T-018 to T-024. New: the review job, the `/reviews` route and its handlers, the page in four sections with the upload and the progress of a review, and the retried rename of the verdict memory file |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- It describes the application as it is at the Baseline, not as it is planned.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This file defines the design of the requirements review application as it stands at Baseline T-024, the twenty-first approved development task of V1.

At this Baseline the application is a Next.js server on `127.0.0.1:3000` that rejects requests addressed to any other host name. It serves one page in four sections. Through the page the engineer can:
- download the requirements template (section 1);
- upload a file in the template format (section 3), and see either the list of its violations or the start of a review;
- follow the progress of the running review, which survives a reload of the page;
- see that the last review ended, failed or was lost.

The review runs through Claude, or through the simulated AI when `REVIEWER_FAKE_AI=1`. Without an API key the page says so and a file is still validated.

Not built yet: the results table and the details of section 4, the converter of section 2 (its heading is already there), the clear memory control and the export. Section 4 lists them as planned functions, to show where the built parts fit.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| DRD item (G.2.1 <2>b) | Document in this project |
|-----------------------|--------------------------|
| 1 Business agreement | Not applicable: internal project with no customer-supplier contract. |
| 2 System engineering plan | Not applicable as a document: the engineering process is defined in `.claude/CLAUDE.md` and `AGENTS.md`. |
| 3 Coordinate system document | Not applicable: the product has no physical geometry. |
| 4 Technical requirements specification | `docs/ecss/TS.md`, issue 2 / revision 4 |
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
| RD-5 | `docs/specs/2026-11-25-v1.1-traceability-design.md`, the V1.1 design (traceability to customer requirements), approved but not started except for the template column |
| RD-6 | `docs/specs/2026-12-13-v1-page-and-converter-design.md`, the design of the page, the converter and the clear memory control (V1) |
| RD-7 | `docs/specs/2026-12-13-v1-page-interface-design.md`, the interface of the page: layout, components, texts, accessibility, design tokens |

## 3 Summary of the Project and Technical Requirements

V1 reads technical requirements from an Excel file and checks each one against the rules of ECSS-E-ST-10-06C clause 8 and the verification methods of ECSS-E-ST-10-02C. For each requirement it returns a score, a status (RED, YELLOW, GREEN, or NOT EVALUATED), findings, a suggested formulation and a suggested verification method. It runs on the engineer's own computer and calls the Anthropic Claude API for the checks that need judgment. Since the design of 2026-12-13 (RD-6), V1 also converts the engineer's own requirements table into the template format. V1.1, designed on 2026-11-25, adds a check of the traceability of each requirement to the customer's requirements.

The TS (`docs/ecss/TS.md`, issue 2 / revision 4) holds 107 requirements:

| Version | FUN | IF | OPS | CFG | DES | Total |
|---------|-----|----|-----|-----|-----|-------|
| V1 | 42 (FUN-001 to FUN-029, FUN-058 to FUN-070) | 6 | 4 | 1 | 9 | 62 |
| V1.1 | 28 (FUN-030 to FUN-057) | 4 | 3 | 1 | 9 | 45 |

At the Baseline, the 21 development tasks T-001 to T-007, T-009 to T-015 and T-018 to T-024 have implemented 44 requirements of V1, in whole or in part. T-008 and T-016 are the documentation tasks of batches 1 and 2; T-017 wrote the README.

| Task | Requirements | What it built |
|------|--------------|---------------|
| T-001 | DES-001, OPS-001, DES-007 | Next.js application in strict TypeScript, started with `npm start` on `127.0.0.1:3000` |
| T-002 | DES-008 | HTTP 403 for a foreign `Host` header |
| T-003 | DES-009 | No script starts the Next.js development server |
| T-004 | FUN-001, DES-002 | Template defined in one module, generated and served at `/template` |
| T-005 | FUN-002, FUN-003, FUN-004 | `validateUpload`, the rules V01–V12 of TS Table 7-1 |
| T-006 | FUN-005 to FUN-008 | `runCodeChecks`, checks C1–C3 |
| T-007 | FUN-015, FUN-016, FUN-017, DES-003 | `scoreRequirement` and `statusFor` |
| T-009 | FUN-002 | Time limits of three validation tests that cover their fixture (test change only) |
| T-010 | IF-002; response rules of FUN-009 to FUN-014 | `reviewResponseSchema` and `validateReviewResponse` |
| T-011 | DES-006 (simulated AI) | Types of the review interface; `fakeReviewRequirements` with recorded responses |
| T-012 | DES-005; IF-003 (request content) | `SYSTEM_PROMPT`, `SYSTEM_PROMPT_VERSION`, `buildReviewRequest` |
| T-013 | FUN-001, FUN-002 (V04, V12), FUN-004, IF-003 | Column D `Traceability` in the template, read by the validation and never sent to the AI |
| T-014 | IF-001, IF-003, IF-005, DES-004, DES-006 | `reviewRequirements` through the Anthropic Messages API, and its selection by `REVIEWER_FAKE_AI` |
| T-015 | FUN-026, FUN-027 (in part), FUN-029, FUN-058, CFG-001 | Verdict memory in `data/verdict-memory.json` |
| T-018 | IF-004, OPS-003, FUN-026, FUN-027, FUN-059, FUN-017 (C1–C3); progress count of FUN-018 | `runReview`, the review job: verdict memory first, then groups of 10 |
| T-019 | FUN-002, FUN-003, FUN-061, FUN-062 (state served), OPS-002; state served for FUN-018 | `reviewSetup` and `createReviewHandlers` in `src/server/reviews.ts`: upload, one review at a time, state of the last review |
| T-020 | FUN-002 (V01, V02), OPS-002, through the running app | The route `src/app/reviews/route.ts` at `/reviews` |
| T-021 | OPS-002 (notice), FUN-060 | The page in four sections, the stylesheet with the design tokens, the missing key notice, the memory notice; component test tooling |
| T-022 | FUN-018, FUN-062 | The page asks for the state of the review on load and every second while it runs |
| T-023 | FUN-003, OPS-002, FUN-061 (refusal shown) | The file picker of section 3, the upload and every answer of the server, the table of violations |
| T-024 | FUN-027 | The rename of the verdict memory file retried when Windows reports it locked |

The status of each requirement is in DJF section 8.2.4.

## 4 Functional Description

### 4.1 Functional architecture

The application has ten functions at the Baseline. F1, F2, F9 and F10 are reachable through HTTP. F3 to F8 are library functions; F9 chains them for an upload.

```
Browser ──HTTP──▶ F1 Serve on loopback, filter Host
                    ├─▶ F2 Provide template            (GET /template)
                    ├─▶ F10 Page, sections 1, 3, 4     (GET /)
                    └─▶ F9 Review service              (POST /reviews, GET /reviews)
                              │
   file bytes ──▶ F3 Validate upload ──▶ violations (422)  or  requirements
                                                                  │
                                                                  ▼
                                         F8 Review job (in the background, one at a time)
                                           ├─▶ F4 Run code checks ──▶ C1–C3
                                           ├─▶ F7 Verdict memory (recall once, remember per group)
                                           ├─▶ F6 AI review, groups of 10 (Claude or simulated)
                                           └─▶ F5 Score and status
                                                                  │
                                         state of the last review ◀┘  (read by F10 every second)
```

Planned functions of V1, not present at the Baseline:
- F10, extended: the results table of section 4, its details, and the differences highlighted in the suggested requirement;
- F11, the clear memory control;
- F12, the converter of section 2;
- F13, the export of the reviewed file.

### 4.2 Function tree

| Function | Sub-function | Requirements | Built by |
|----------|--------------|--------------|----------|
| F1 Serve the application | F1.1 Start with `npm start`, build then serve | OPS-001 | T-001 |
| | F1.2 Listen on `127.0.0.1:3000` only | DES-007 | T-001 |
| | F1.3 Answer 403 to a foreign `Host`, on every path | DES-008 | T-002, T-020 |
| F2 Provide the template | F2.1 Define columns, sheets and version in one module | DES-002 | T-004, T-013 |
| | F2.2 Generate the `.xlsx` with columns A–D and serve it as a download | FUN-001 | T-004, T-013 |
| | F2.3 Link the template from section 1 of the page | FUN-001 | T-004, T-021 |
| F3 Validate an uploaded file | F3.1 Check size and readability (V01, V02) | FUN-002 | T-005 |
| | F3.2 Check structure: sheet, four headers, version (V03–V05) | FUN-002, FUN-003 | T-005, T-013 |
| | F3.3 Check each requirement row (V06–V11), ignoring rows empty in A–D | FUN-002, FUN-003, FUN-004 | T-005, T-013 |
| | F3.4 Bound the text read in A–D (V12) | FUN-002 | T-005, T-013 |
| F4 Run code checks | F4.1 C1, `shall` as a whole word | FUN-005 | T-006 |
| | F4.2 C2, the 27 terms of TS Table 7-2, with the terms found | FUN-006, FUN-007 | T-006 |
| | F4.3 C3, at least one verification method | FUN-008 | T-006 |
| F5 Score and status | F5.1 Score from C1–C3 and the AI checks, N/A excluded | FUN-015 | T-007 |
| | F5.2 Status from score, thresholds and S1 | FUN-016, DES-003 | T-007 |
| | F5.3 NOT EVALUATED, with no score, without AI results | FUN-017 | T-007 |
| F6 AI review of a group | F6.1 Build the request: fixed system prompt, and per requirement only index, ID, text, methods, C1–C3 | IF-003, DES-005 | T-012, T-013 |
| | F6.2 Call Claude: one non-streaming request, model `claude-opus-5-5`, refusal fallback, structured output | IF-001, IF-005, DES-004 | T-014 |
| | F6.3 Validate the response: schema, one entry per index, rules 1–5 per requirement | IF-002, FUN-009 to FUN-014 (rules) | T-010 |
| | F6.4 Simulated AI with recorded responses, selected only by `REVIEWER_FAKE_AI=1` | DES-006 | T-011, T-014, T-019 |
| F7 Verdict memory | F7.1 Key: SHA-256 of text, sorted methods, checklist version, requested model, prompt version | FUN-026 | T-015 |
| | F7.2 Recall stored results for a list of requirements | FUN-026, FUN-029 | T-015 |
| | F7.3 Remember only valid results, with the model that answered | FUN-027 | T-015 |
| | F7.4 Read an unreadable file as an empty memory | FUN-058 | T-015 |
| | F7.5 Retry the rename of the file up to 10 times when Windows reports it locked | FUN-027 | T-024 |
| F8 Review job | F8.1 Run C1–C3 on every requirement, and read the memory once for all of them | FUN-017, FUN-026 | T-018 |
| | F8.2 Send the requirements not found, in file order, in groups of 10, one group after the other | IF-004, FUN-026 | T-018 |
| | F8.3 Store the valid results of each group under the requested model; a failed store does not stop the review | FUN-027, FUN-059 | T-018 |
| | F8.4 Continue with the next group when a request fails | OPS-003 | T-018 |
| | F8.5 Count progress: memory hits at once, then one group at a time | FUN-018 | T-018 |
| | F8.6 Return one result per requirement: C1–C3, review, source, model, reason, score, status | FUN-017 | T-018 |
| F9 Review service | F9.1 Refuse a `POST` whose `Origin` is not the application's, before reading the body | none (spec § 8.8.1, § 8.11) | T-019, T-020 |
| | F9.2 Read at most 5 242 880 bytes of the body, then validate | FUN-002 | T-019, T-020 |
| | F9.3 Report the first 500 violations and their number, IDs cut at 100 characters | FUN-003 | T-019 |
| | F9.4 Choose the reviewer at every upload; without a key validate only | OPS-002, DES-006 | T-019 |
| | F9.5 Start one review at a time, and keep the state of the last one | FUN-061, FUN-062 | T-019, T-020 |
| | F9.6 Serve the state: none, running with progress, done with results, failed | FUN-018, FUN-062 | T-019, T-020 |
| F10 Page | F10.1 Four sections in the order of the engineer's path; rendered at every request | FUN-060, OPS-002 | T-021 |
| | F10.2 Missing key notice, and the memory notice before an upload | OPS-002, FUN-060 | T-021 |
| | F10.3 Ask for the state on load and every second while a review runs; show progress, end, failure, loss | FUN-018, FUN-062 | T-022 |
| | F10.4 Pick and upload a file; show the violations, the start, a missing key, a review already running, a refused or failed request | FUN-003, OPS-002, FUN-061 | T-023 |

### 4.3 Description of functional chains

**Chain 1, template download.**
1. The browser sends `GET /template` to `127.0.0.1:3000`.
2. F1.3 checks the `Host` header. Any value other than `localhost:3000` or `127.0.0.1:3000` ends the chain with `403 Forbidden`.
3. F2.2 builds a new workbook from the definition of F2.1. It returns the workbook with `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` and `Content-Disposition: attachment; filename="requirements-template-v1.xlsx"`.

**Chain 2, upload and review.**
1. In section 3 the engineer picks an `.xlsx` file and presses `Review file`. The page sends `POST /reviews` with the file as the body. The browser adds `Origin`.
2. F1.3 checks the `Host`. Next.js then buffers the body, up to 10 MiB, before the handler runs (spec § 8.8.1).
3. F9.1 checks the `Origin`. F9.2 reads the body, stopping past 5 242 880 bytes, and F3 validates it. A rejected file ends the chain with 422 and the list of F9.3. Its content never reaches F6.
4. F9.4 reads the environment. Without a key and without the simulated AI the chain ends with 503 and the number of valid requirements.
5. F9.5 refuses with 409 if a review is running. Otherwise it records a new running review, starts F8 without waiting for it, and answers 202 with the number of requirements.
6. F8 runs C1–C3 (F4) and reads the memory once (F7.2). The requirements found count as processed at once. The others go to F6 in groups of 10. After each group F7.3 stores its valid results, and the processed count rises by the size of the group. A failed request makes its group NOT EVALUATED and the job goes on. A failed store is ignored.
7. F8 scores each requirement (F5) and returns the results. F9 records them and marks the review `done`. An exception in F8 marks it `failed`.

**Chain 3, page load and progress.**
1. `GET /` renders the page on the server at every request. It reads the environment only to decide whether the missing key notice is shown. The browser receives a boolean, never the key.
2. On load the page sends `GET /reviews` once. The picker stays disabled until the answer arrives.
3. While the state is `running` the page asks again every 1000 ms and shows `Reviewing: <processed> of <total> requirements processed.` with a progress bar. A request that fails during a review shows a retry warning, and the page keeps asking.
4. At `done` the page says the review is complete and that the results are in section 4. At `failed` it says the review stopped. If the state falls back to `none` during a review, the application was restarted, and the page says the review was lost.

At the Baseline section 4 shows only a note on the state of the results: the table is the next task (T-025).

## 5 Physical Description

### 5.1 Physical architecture

For this product the physical architecture is the software architecture: components, their decomposition, and their interfaces.

The application is one Node.js process running Next.js 16 with the App Router. Source code is under `src/`, tests under `tests/`. The page has a server part (`page.tsx`) and a client part (`review-sections.tsx`) that runs in the browser.

```
                ┌──────────────────────── Node.js process (next start) ─────────────────────────┐
Browser ─HTTP─▶ 127.0.0.1:3000 ─▶ src/proxy.ts ─┬─▶ src/app/page.tsx (GET /) ── reviewSetup (boolean only)
   ▲                              (Host filter) │     └─ src/app/review-sections.tsx ("use client", runs in the browser)
   │                                            ├─▶ src/app/template/route.ts (GET /template) ─▶ src/template/generate.ts
   │                                            └─▶ src/app/reviews/route.ts (POST, GET /reviews)
   │                                                     │
   └── fetch("/reviews") from the browser                ▼
                │                         src/server/reviews.ts ─▶ src/template/validate.ts
                │                                  │  (reviewSetup, createReviewHandlers, state of the last review)
                │                                  ▼
                │                         src/review/job.ts ─▶ src/checks/code-checks.ts, src/checks/score.ts
                │                                  ├─▶ src/review/verdict-memory.ts ── data/verdict-memory.json
                │                                  └─▶ reviewRequirements: src/review/review-requirements.ts
                │                                                            ── @anthropic-ai/sdk ──HTTPS──▶ api.anthropic.com
                │                                                          or src/review/fake.ts
                └───────────────────────────────────────────────────────────────────────────────────────┘
```

Arrows are imports or requests, simplified. `review-sections.tsx` imports only `TEMPLATE_COLUMNS` and `TEMPLATE_VERSION` from `src/template/definition.ts`, and the type `ValidationError`; it imports nothing from `src/server/` or `src/review/`. The modules under `src/review/` import each other as in batch 2 (`review-requirements.ts` imports `fake.ts`, `prompt.ts`, `response.ts` and `reviewer.ts`; `verdict-memory.ts` imports `prompt.ts`, `response.ts` and `reviewer.ts`).

### 5.2 Product tree

**Software components** (`src/`):

| Component | File | Function |
|-----------|------|----------|
| Host filter | `src/proxy.ts` | F1.3 |
| Page layout | `src/app/layout.tsx` | F10 |
| Stylesheet and design tokens | `src/app/globals.css` | F10 |
| Page, server part | `src/app/page.tsx` | F2.3, F10.1, F10.2 |
| Page, sections 3 and 4 | `src/app/review-sections.tsx` | F10.2–F10.4 |
| Template route | `src/app/template/route.ts` | F2.2 |
| Reviews route | `src/app/reviews/route.ts` | F9 |
| Review handlers and setup | `src/server/reviews.ts` | F9 |
| Template definition | `src/template/definition.ts` | F2.1 |
| Template generator | `src/template/generate.ts` | F2.2 |
| Upload validation | `src/template/validate.ts` | F3 |
| Code checks | `src/checks/code-checks.ts` | F4 |
| Score and status | `src/checks/score.ts` | F5 |
| Review interface types | `src/review/reviewer.ts` | F6 |
| System prompt and request | `src/review/prompt.ts` | F6.1 |
| Response schema and validation | `src/review/response.ts` | F6.3 |
| Simulated AI | `src/review/fake.ts` | F6.4 |
| Claude review and selection | `src/review/review-requirements.ts` | F6.2, F6.4 |
| Verdict memory | `src/review/verdict-memory.ts` | F7 |
| Review job | `src/review/job.ts` | F8 |

**Configuration items:**
- `package.json`, with the scripts and the pinned versions, and `package-lock.json`;
- `tsconfig.json` (`strict: true`) and `next-env.d.ts`;
- `vitest.config.ts`: Node environment, files `tests/**/*.test.ts` and `tests/**/*.test.tsx`. The page tests select `jsdom` with a `// @vitest-environment jsdom` comment in their first line;
- `.gitignore`, which excludes `node_modules/`, `.next/`, every `.env*` file, `/data/` and `/tests/tmp/`.

**Data created at run time:**
- `data/verdict-memory.json`, written by F7 after each group of a review, and `data/verdict-memory.json.tmp` while it is written;
- `.env.local`, written by the engineer, which can hold `ANTHROPIC_API_KEY`;
- the state of the last review, in the memory of the server process only. It is lost when the application stops.

**Tests** (`tests/`), 342 in 17 files:

| File | Tests |
|------|-------|
| `server/startup.test.ts` (against the real `npm start`) | 18 |
| `server/reviews.test.ts` | 26 |
| `app/page.test.tsx` (jsdom) | 6 |
| `app/review-sections.test.tsx` (jsdom) | 13 |
| `app/review-upload.test.tsx` (jsdom) | 16 |
| `app/styles.test.ts` | 4 |
| `template/generate.test.ts` | 3 |
| `template/validate.test.ts` | 66 |
| `checks/code-checks.test.ts` | 57 |
| `checks/score.test.ts` | 20 |
| `review/response.test.ts` | 48 |
| `review/fake.test.ts` | 12 |
| `review/prompt.test.ts` | 5 |
| `review/review-requirements.test.ts` | 18 |
| `review/verdict-memory.test.ts` | 15 |
| `review/verdict-memory-rename.test.ts` | 4 |
| `review/job.test.ts` | 11 |

No test calls the real AI service. The startup test runs the application with `ANTHROPIC_API_KEY` set to one space and `REVIEWER_FAKE_AI=0`, so a valid upload gets 503 and no review starts, whatever `.env.local` holds. No test writes in `data/`: the job and handler tests use folders under `tests/tmp/`, which they remove.

**External products**, all pinned to an exact version:

| Product | Version | Kind | Used for |
|---------|---------|------|----------|
| Node.js | 24 (24.14.1 measured) | Runtime | Everything |
| npm | 11 (11.11.0 measured) | Package manager | Install, scripts |
| next | 16.4.6 | Dependency | Web server, routing, proxy |
| react, react-dom | 19.3.1 | Dependency | Page rendering, the interactive sections 3 and 4 |
| exceljs | 4.4.0 | Dependency | Reading and writing `.xlsx` |
| zod | 4.6.7 | Dependency | Schema of the AI response, and of the verdict memory entries |
| @anthropic-ai/sdk | 1.8.0 | Dependency | Calls to the Anthropic Messages API |
| typescript | 6.0.3 | Development | Type checking |
| vitest | 5.1.1 | Development | Tests |
| jsdom | 29.1.1 | Development | Browser environment of the page tests; the last version that accepts Node.js 24.14.1 |
| @testing-library/react | 16.3.3 | Development | Rendering the page in the page tests |
| @testing-library/dom | 10.4.2 | Development | Queries of the page tests; required by `@testing-library/react` |
| @types/node | 26.6.6 | Development | Types |
| @types/react | 19.3.0 | Development | Types |
| Anthropic Messages API, model `claude-opus-5-5` | beta `server-side-fallback-2026-07-01` | External service | The AI checks A1–A8 and S1 |

### 5.3 Specification tree

```
docs/ecss/TS.md (issue 2 / rev. 4: V1 in development, V1.1 designed)
├── docs/specs/2026-11-18-v1-requirements-reviewer-design.md (V1 design, approved 2026-11-18, revised during the tasks)
│   ├── docs/tasks/T-001 … T-007 (batch 1)
│   ├── docs/tasks/T-009 … T-015 (batch 2; T-013 also from the V1.1 design § 7.2)
│   ├── docs/tasks/T-018-review-job.md
│   ├── docs/tasks/T-019-review-handlers.md
│   ├── docs/tasks/T-020-reviews-route.md
│   └── docs/tasks/T-024-memory-rename-retry.md
├── docs/specs/2026-12-13-v1-page-and-converter-design.md (page, converter, clear memory; approved 2026-12-13)
│   ├── docs/specs/2026-12-13-v1-page-interface-design.md (interface of the page, written by ui-designer)
│   ├── docs/tasks/T-021-page-foundation.md
│   ├── docs/tasks/T-022-review-progress.md
│   └── docs/tasks/T-023-review-upload.md
└── docs/specs/2026-11-25-v1.1-traceability-design.md (V1.1 design, approved 2026-11-25; its tasks follow the close of V1)

docs/specs/2026-11-18-ecss-documentation-design.md (documentation process, approved 2026-11-18)
└── docs/ecss/ DDF.md, DJF.md, TR.md, SUM.md (SUM through T-008, T-016 and the SUM task of each batch)

docs/specs/2026-11-29-readme-design.md
└── docs/tasks/T-017-readme.md (README.md)
```

Each task is the test specification and test procedure of the requirements it cites (TR section 2.1).

### 5.4 Description of elements of the physical architecture

Item 2 of the DRD, overall product drawings: Not applicable, the product is software and has no drawings; block diagrams appear in 5.1.

**`src/proxy.ts`.** Next.js 16 runs this proxy before every route, since it declares no matcher. It reads the `Host` header and returns `403` with the body `Forbidden` unless the value is exactly `localhost:3000` or `127.0.0.1:3000`. Letter case is not normalised, so `LOCALHOST:3000` is rejected. Because a proxy is present, Next.js reads the whole body of a `POST`, keeping at most 10 MiB, before the route handler runs.

**`src/app/layout.tsx`.** It sets `lang="en"`, the page title `Requirements Reviewer`, and imports `globals.css`.

**`src/app/globals.css`.** The only stylesheet.
- `:root` defines the 42 design tokens of the interface spec § 6: colours, status colours, typography, spacing and measures.
- Base rules for the page, links, headings, notices, notes, the focus ring and the hidden caption; the rules of the `progress` bar (T-022); the 13 rules of the picker, the buttons and the error table (T-023).
- One media query, `@media (max-width: 47.99rem)`, reduces the side padding of `.page` on narrow screens.

**`src/app/page.tsx`.** Rendered on the server at every request: it exports `dynamic = "force-dynamic"`, so `/` is not prerendered. It calls `reviewSetup(process.env)` and passes only `missingKey`, a boolean, to `ReviewSections`. It renders the heading `Requirements Reviewer` and four sections:
1. `1. Template`, a description of the columns and the link `Download template`;
2. `2. Convert your file`, a heading only at the Baseline;
3. and 4., rendered by `ReviewSections`.

**`src/app/review-sections.tsx`.** The client component of sections 3 and 4 (`"use client"`).
- **Section 3, in order:** the missing key notice (only when `missingKey`), with the steps to create `.env.local` and restart; the picker (label, file input limited to `.xlsx`, button `Review file`); the memory notice about `data/verdict-memory.json` (FUN-060); the outcome region; the status region `#progress`.
- **State polling.** On mount it sends `GET /reviews` (`cache: "no-store"`) once, and again 1000 ms after each answer while the state is `running`. Only one request is in flight at a time. On unmount it stops and drops any late answer.
  - `running`: `Reviewing: <processed> of <total> requirements processed.` and a `progress` element when the total is above 0. A failed request during a review adds `The application is not responding. Retrying…` and the page keeps asking.
  - `done`, `failed`: a success or error notice in section 3. `none` after `running`: the review was lost.
  - A failed first request, or an unknown answer: the error `The application did not respond…` in the outcome region.
- **Upload.** The picker and the button are disabled until the first answer, during an upload and while a review runs. The button stays disabled until a file is chosen. `POST /reviews` sends the file as the body. Each answer maps to one outcome:
  - 202: progress starts at 0 of the total, and the focus moves to the progress text;
  - 422: `<n> errors found…` (singular for one), `Only the first 500 are listed.` past 500, and a table with columns Code, Row, Column, Message. The message of each rule V01–V12 is fixed text; V07 shows both IDs in `<bdi class="data">`;
  - 503: a warning that the file is valid, with its number of requirements, and that the review cannot start without the key;
  - 409: a warning that a review started from another tab is running, and the page asks for the state at once;
  - 403: `The request was refused. Reload the page and try again.`;
  - no answer: `The application did not respond…`; any other status or a body that is not JSON: `An internal error occurred…`.

  After every answer the file input is reset, and the focus moves to the first paragraph of the outcome.
- Values from the file (IDs, rows, columns) are rendered as React text nodes only, never as HTML.
- **Section 4:** a note on the state of the results: none yet, coming when the review ends, results of the last review, no requirements, or no results because the review stopped.

**`src/app/reviews/route.ts`.** It creates the handlers once, at module load, with `getSetup: () => reviewSetup(process.env)` and `memoryPath: "data/verdict-memory.json"`, and exports their `POST` and `GET`. Both methods share one registry. The route sets no headers, so no CORS header is sent. `/reviews` is not prerendered.

**`src/server/reviews.ts`.**
- Constants: `MAX_UPLOAD_BYTES = 5242880`, `MAX_REPORTED_ERRORS = 500`, `MAX_REPORTED_ID_LENGTH = 100`, `ALLOWED_ORIGINS` = `http://localhost:3000` and `http://127.0.0.1:3000`.
- `reviewSetup(env)` returns the simulated AI with the requested model `fake-model` when `REVIEWER_FAKE_AI` is exactly `1`; otherwise Claude with `claude-opus-5-5` when `anthropicClientOptions(env)` finds a key; otherwise `null`.
- `createReviewHandlers({ getSetup, memoryPath })` keeps the last review: its state (`running`, `done`, `failed`), `processed`, `total` and, once done, the results.
- `POST` applies these checks in order; the first that fails gives the answer:
  1. `Origin` exactly one of `ALLOWED_ORIGINS`, else 403 `{ result: "forbidden_origin" }`, before the body is touched;
  2. a `Content-Length` above the limit, or a streamed body that passes it, gives 422 with V02 alone. The reader is cancelled as soon as the total passes the limit;
  3. `validateUpload`; an exception gives 500 `{ result: "internal_error" }`, with no message;
  4. a rejected file gives 422 `{ result: "invalid", errors, errorCount }`, with the first 500 errors. `id` and `duplicateOfId` are cut after 100 code points, followed by `…`;
  5. `getSetup()` is read at each upload. `null` gives 503 `{ result: "missing_api_key", total }`;
  6. a running review gives 409 `{ result: "review_running" }`. There is no `await` between this check and the start, so two simultaneous uploads cannot start two reviews;
  7. otherwise the review starts in the background, and the answer is 202 `{ result: "started", total }`.
- `GET` answers 200 with `{ state: "none" }` before the first review, otherwise `{ state, processed, total }`, plus `results` when the state is `done`.

**`src/review/job.ts`.** `runReview(requirements, { reviewRequirements, requestedModel, memoryPath, onProgress })`, with `REVIEW_GROUP_SIZE = 10`.
1. It runs `runCodeChecks` on every requirement, and builds the review items with exactly `id`, `text`, `verificationMethods` and C1–C3. The forbidden terms found are not sent.
2. It calls `recallVerdicts` once for all the items.
3. It reports `onProgress({ processed, total })` with the requirements found in memory counted as processed.
4. It sends the others, in file order, in groups of 10, awaiting each group before the next.
5. After each group it calls `rememberVerdicts` with the requested model, inside an empty `try/catch`, then reports the progress.
6. It returns one `RequirementResult` per requirement, in file order: `row`, `id`, `text`, `verificationMethods`, `codeChecks` (with the forbidden terms), `review` or `null`, `source` (`memory`, `ai` or `null`), `model`, `notEvaluatedReason` (`schema`, `rule`, `error`, `refusal` or `null`), and `score` and `status` from `scoreRequirement`.

**`src/review/verdict-memory.ts`.** It keeps no state between calls, and uses synchronous file operations only.
- `VERDICT_MEMORY_PATH` is `<working directory>/data/verdict-memory.json`. The route passes the relative path `data/verdict-memory.json`, which resolves to the same file when the application is started from the repository root.
- `verdictKey(parts)` is the SHA-256, in hexadecimal, of `JSON.stringify([text, sortedMethods, checklistVersion, model, systemPromptVersion])`. The methods are sorted on a copy, so `T, A` and `A, T` give the same key. The ID is not part of the key.
- `recallVerdicts(filePath, model, items)` reads the file once. For each item it returns the entry `{ model, review }` stored under its key, built with the current `CHECKLIST_VERSION` and `SYSTEM_PROMPT_VERSION` and the requested `model`, or `null`.
- `rememberVerdicts(filePath, model, items, batch)` does nothing when `batch.model` is `null` or no outcome is valid. Otherwise:
  - it reads the file, and sets the entry of each valid outcome to `{ model: batch.model, review }` under the key of the requested model;
  - it creates the folder, writes `<file>.tmp` once, and renames it over the file. A stop during a write leaves the old file or the new one, never half of one;
  - a rename that fails with `EPERM`, `EACCES` or `EBUSY` is retried after a synchronous wait of 50 ms (`Atomics.wait` on a module-level `Int32Array` over a 4-byte `SharedArrayBuffer`), up to 11 calls in all. Any other error, or the error of the 11th call, is thrown unchanged, and the `.tmp` file stays until the next save overwrites it.
- **Reading:** a missing or unreadable file, or content that breaks any rule of the stored form, is an empty memory. The stored form is an object whose keys are 64 hexadecimal characters and whose values are exactly `{ model: string, review }`, where `review` passes the response schema and holds no `index`.

The modules described in issue 2 of this file and not changed since are unchanged here: `definition.ts`, `generate.ts`, `validate.ts`, `code-checks.ts`, `score.ts`, `reviewer.ts`, `prompt.ts`, `response.ts`, `fake.ts`, `review-requirements.ts`. Their descriptions follow.

**`src/template/definition.ts`.** The single source of the template (DES-002):
- `TEMPLATE_VERSION = 1` and `TEMPLATE_FILE_NAME = "requirements-template-v1.xlsx"`;
- the sheet names `Requirements` and `_meta`, and the key `template_version`;
- `TEMPLATE_COLUMNS`, four columns: `ID` (required), `Requirement` (required), `Verification Method` (optional), `Traceability` (optional).

The page reads `TEMPLATE_COLUMNS` and `TEMPLATE_VERSION` for the column letters and the V05 message of the error table.

**`src/template/generate.ts`.** `generateTemplate()` returns the bytes of a new workbook. Sheet `Requirements` holds the four headers in row 1. Sheet `_meta` holds `template_version` in A1 and the number `1` in B1. Nothing else: no example row, no formatting.

**`src/template/validate.ts`.** `validateUpload(bytes)` returns `{ ok: true, requirements }` or `{ ok: false, errors }`. It applies TS Table 7-1 in this order:
1. V02 if the file is larger than 5 242 880 bytes; nothing else is checked.
2. V01 if exceljs cannot load the file, or if sheet `Requirements` has a row numbered above 1 048 576; nothing else is checked.
3. V03, V04 (one error per wrong header cell among A1–D1) and V05. If any of them applies, the rows are not checked.
4. Each row from 2 to the last:
   - the cells of columns A–D are read only if present (`findRow`, `findCell`), through `cellText`, which always returns a string, including for hyperlinks, rich text and merged cells;
   - the running total of characters read is checked after each cell: above 10 000 000 the result is V12 alone;
   - a row whose four cells are empty after trimming is ignored;
   - otherwise V06, V07 (with both IDs and both rows), V08, V09 (more than 2000 code points) and V10 are checked.

   Column D is read only for the empty-row rule and for V12. It is not part of the returned requirement.
5. V11 if more than 500 rows were checked.

Within one call, values derived from a text are computed once per distinct string, and the text of a rich-text cell once per rich-text object. These caches and V12 bound the time a file can cost (section 6).

**`src/checks/code-checks.ts`.** `runCodeChecks({ text, verificationMethods })` returns `{ C1, C2, C3, forbiddenTerms }`. There is one regular expression per term, built at module load, with the `iu` flags. A match is a whole word; the words of a multi-word term are separated by `\s+`. The terms found are listed once each, in order of first occurrence, in the lower-case form of TS Table 7-2.

**`src/checks/score.ts`.** It defines the type of the AI check results (`A1`–`A8`, `S1`, each `PASS`, `FAIL` or `N/A`). `STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 }` is the only place the thresholds are written (DES-003). `scoreRequirement(codeChecks, aiChecks)` returns NOT EVALUATED with score `null` when `aiChecks` is `null`; otherwise it computes `floor((200 × pass + total) / (2 × total))` over the checks that are not N/A, and the status from `statusFor(score, S1 === "FAIL")`.

**`src/review/reviewer.ts`.** Types only: `ReviewItem` `{ id, text, verificationMethods, codeChecks: { C1, C2, C3 } }`; `ItemOutcome`, a valid review or `{ ok: false, reason }` with `schema`, `rule`, `error` or `refusal`; `BatchReview` `{ model: string | null, outcomes }`, one outcome per item in item order; `ReviewRequirements` `(items) => Promise<BatchReview>`.

**`src/review/prompt.ts`.** `SYSTEM_PROMPT`, the fixed system prompt of 7 273 characters reviewed by the human partner; `SYSTEM_PROMPT_VERSION = 1` and `CHECKLIST_VERSION = 1`; `buildReviewRequest(items)`, a compact JSON array whose elements hold exactly `index` (from 1), `id`, `text`, `verificationMethods` and `codeChecks` with C1–C3 (IF-003).

**`src/review/response.ts`.** `reviewResponseSchema`, a zod schema strict at every level, and `validateReviewResponse(response, codeChecks)`, which returns `schema` for the whole group when the schema or the set of indexes is wrong, and otherwise, per requirement, the review or the lowest-numbered broken rule among rules 1–5 of spec § 8.8.4.

**`src/review/fake.ts`.** `fakeReviewRequirements` answers from `FAKE_RECORDINGS`, nine recordings keyed by the exact text of a requirement, through `validateReviewResponse`. A text without a recording makes the whole group `error`. The model reported is `fake-model`.

**`src/review/review-requirements.ts`.** The only module that imports `@anthropic-ai/sdk` (DES-004).
- One non-streaming request per group: model `claude-opus-5-5`, `max_tokens` 16 000, the beta `server-side-fallback-2026-07-01` with `fallbacks: "default"`, the system prompt with ephemeral `cache_control`, effort `high` and a `json_schema` output format.
- A failed call gives `error` for every requirement, a refusal gives `refusal`, a cut or malformed answer gives `schema`. It never throws.
- `anthropicClientOptions(env)` takes the key from `ANTHROPIC_API_KEY` without surrounding spaces, with the host fixed to `https://api.anthropic.com`, or returns `null`. Every request carries the key in per-request headers, which no environment header can replace.
- `selectReviewer(env)` chooses the simulated AI only when `REVIEWER_FAKE_AI` is exactly `1`.

### 5.5 Description of interfaces

**External interface E1, HTTP on `127.0.0.1:3000`.**

| Request | Response |
|---------|----------|
| Any request whose `Host` is not exactly `localhost:3000` or `127.0.0.1:3000` | `403`, body `Forbidden` |
| `GET /` | `200`, the page, rendered for this request |
| `GET /template` | `200`, the template file as an attachment named `requirements-template-v1.xlsx` |
| `POST /reviews`, body the `.xlsx` file | `403` `{ result: "forbidden_origin" }`; `422` `{ result: "invalid", errors, errorCount }`; `500` `{ result: "internal_error" }`; `503` `{ result: "missing_api_key", total }`; `409` `{ result: "review_running" }`; `202` `{ result: "started", total }` (section 5.4) |
| `GET /reviews` | `200` `{ state: "none" }`, or `{ state: "running" \| "failed", processed, total }`, or `{ state: "done", processed, total, results }` with one `RequirementResult` per requirement |

No other route is defined. The response to other paths is the Next.js default and is not specified by the TS. No route sends CORS headers.

**External interface E2, the template file format (version 1).**
- Sheet `Requirements`: row 1 holds `ID`, `Requirement`, `Verification Method`, `Traceability` in columns A, B, C, D, with one requirement per row below.
- Sheet `_meta`: `template_version` in A1, the number `1` in B1.
- The rules a filled file must meet are TS Table 7-1.

**External interface E3, the Anthropic Messages API** (IF-001, IF-003, IF-005, IF-006).
- HTTPS to `https://api.anthropic.com`, through `@anthropic-ai/sdk` 1.8.0, with the credential from `ANTHROPIC_API_KEY`.
- The request is described in section 5.4 (`review-requirements.ts`). Its content per requirement is limited to index, ID, text, declared methods and C1–C3, at most 10 requirements per request (IF-004).
- The response is accepted only if it validates against `reviewResponseSchema` and rules 1–5 (IF-002).
- At the Baseline the review job calls this interface for every review started from the page with a key.

**External interface E4, the verdict memory file** `data/verdict-memory.json`.
- A JSON object, written by the application only, after each group of a review.
- The key is the hash of section 5.4, and the value is `{ model, review }`.
- The file is excluded from git (CFG-001).

**Environment variables read by the application:**

| Variable | Read by | Effect |
|----------|---------|--------|
| `ANTHROPIC_API_KEY` | `anthropicClientOptions`, through `reviewSetup` at every page request and every upload, and at each AI request | The API key. Next.js loads it from `.env.local` into the environment at start, unless the variable is already set (IF-006; loading from `.env.local` is verified by the live test planned at the end of V1) |
| `REVIEWER_FAKE_AI` | `reviewSetup`, at every page request and every upload | `1` selects the simulated AI, with or without a key; any other value selects Claude |

**Internal interfaces I1–I10**, TypeScript functions:

| ID | Function | Input | Output |
|----|----------|-------|--------|
| I1 | `validateUpload` | `ArrayBuffer`, the bytes of the file | `{ ok: true; requirements: { row, id, text, verificationMethods }[] }` or `{ ok: false; errors: { code, row?, column?, id?, duplicateOfRow?, duplicateOfId? }[] }` |
| I2 | `runCodeChecks` | `{ text, verificationMethods }` of a validated requirement | `{ C1, C2, C3: "PASS" \| "FAIL"; forbiddenTerms: string[] }` |
| I3 | `scoreRequirement` | C1–C3, and the nine AI results or `null` | `{ status: "GREEN" \| "YELLOW" \| "RED"; score: number }` or `{ status: "NOT EVALUATED"; score: null }` |
| I4 | `buildReviewRequest` | `ReviewItem[]` | the user message, a JSON string |
| I5 | `validateReviewResponse` | the parsed response, and C1–C3 per requirement | one `ReviewOutcome` per requirement |
| I6 | `reviewRequirements` | `ReviewItem[]` | `Promise<BatchReview>`; never rejects |
| I7 | `recallVerdicts`, `rememberVerdicts` | file path, requested model, `ReviewItem[]` (and the `BatchReview` to store) | `(StoredVerdict \| null)[]`; nothing, or the error of the last rename |
| I8 | `runReview` | validated requirements; reviewer, requested model, memory path, `onProgress` | `Promise<RequirementResult[]>`, one per requirement in file order |
| I9 | `reviewSetup` | the environment | `{ reviewRequirements, requestedModel }` or `null` |
| I10 | `createReviewHandlers` | `{ getSetup, memoryPath }` | `{ POST(request): Promise<Response>, GET(): Response }`, sharing one registry |

## 6 System Technical Budget, Margins and Deviations

Mass, power, and thermal budgets are not applicable to software. The TS sets one time requirement for V1, the refresh of the progress (FUN-018); spec § 8.9 sets no other performance requirement. The budgets kept here are the input limits of the TS, the limits of one AI request, the progress refresh, and the processing times they bound.

| Budget | Limit | Legitimate maximum | Margin | Status at the Baseline |
|--------|-------|--------------------|--------|------------------------|
| Uploaded file size | 5 242 880 bytes (V02) | — | — | Enforced by `validateUpload` and by the `POST /reviews` handler, which stops reading past the limit |
| Body buffered by Next.js before the handler | 10 485 760 bytes (Next.js default) | 5 242 880 bytes | 2 times | Next.js keeps at most this much of any `POST` body in memory; accepted (spec § 8.8.1) |
| Requirement rows | 500 (V11) | — | — | Enforced by `validateUpload` |
| Requirement length | 2000 code points (V09) | — | — | Enforced by `validateUpload` |
| Text in columns A–D | 10 000 000 characters (V12) | about 1 100 000 (500 × 2000 plus IDs, methods and traceability) | about 9 times | Enforced by `validateUpload` |
| Violations reported | 500, IDs cut at 100 code points | — | — | Enforced by the `POST /reviews` handler (FUN-003) |
| Requirements per AI request | 10 (IF-004) | — | — | Enforced by `runReview` (`REVIEW_GROUP_SIZE`) |
| Output of one AI request | `max_tokens` 16 000 | not measured | not known | A response cut at the limit gives `schema` for the whole group. To be measured by the live test planned at the end of V1 (spec § 8.8.6) |
| System prompt | about 1 700 tokens | — | above the 512-token minimum for caching | Sent with ephemeral cache control |
| Progress refresh (FUN-018) | at most 2 s | the page asks every 1000 ms after each answer | about 1 s, less the time of one `GET /reviews` | Met by the page |
| Server blocked by one save of the memory | — | about 0.5 s per group (10 waits of 50 ms) when the file stays locked | below the 2 s of FUN-018 | The wait is synchronous by design (spec § 8.8.3) |

**Processing time of `validateUpload`.** Measured in review (TR section 4.1): every hostile input found in the six review rounds of T-005 takes from milliseconds to a few hundred milliseconds of `validate.ts` time. Two residual costs remain, bounded by V12 and accepted for V1 by the human partner on 2026-11-23:
- about 2.3 s for a hand-built 25 KB file with hundreds of distinct 16 384-character IDs;
- about 1.6 s, with 324 MB of short-lived memory, for one cell of about 10 000 000 characters.

**Processing time of the verdict memory.** A recall of 10 requirements from a memory of 2 000 entries (1 MB) takes about 16 ms (T-015 review). Every call reads and validates the whole file: the job reads it once per review, and once more for each group it stores.

**Memory inside exceljs.** Two costs occur while exceljs loads a file, before any code of the application runs, and are accepted for V1 (spec § 8.11): a highly compressed file (zip bomb), and a merged range covering a whole column (about 600 MB for one column, about 1 GB for three, from a 7 KB file).

Deviations: none.

## 7 System Design Constraints

### 7.1 Constraints for production

For this product, production means building and packaging a release.

- Every dependency is pinned to an exact version in `package.json`, with `package-lock.json`. TypeScript stays on 6.0.3: 7.x is a native compiler that Next.js 16 is not known to support. `@anthropic-ai/sdk` is 1.8.0, the newest release published at least two weeks before T-014. `jsdom` stays on 29.1.1: versions 30 and 31 require Node.js 24.15.
- `npm start` runs `next build` and then `next start`: every start compiles the application. There is no separate build or packaging step.
- On Windows, under PowerShell's default `Restricted` execution policy, npm must be invoked as `npm.cmd` (and `npx.cmd`).
- `next build` type-checks the whole project. With little free memory on the computer it can stop with "JavaScript heap out of memory" (TR section 5.2, PB-9).
- `npm audit` reports findings in dependencies of exceljs 4.4.0 (`uuid`, `unzipper`, `glob`, `archiver` and their users). The application does not reach the vulnerable code; the risk is accepted (spec § 8.11, TR PB-2 and PB-15).

### 7.2 Constraints for operation

- The application listens only on `127.0.0.1`, port 3000, both fixed in the `start` script. Port 3000 must be free; the startup tests refuse to run if it is not.
- The application must be reached as `localhost:3000` or `127.0.0.1:3000`; any other host name gets 403, and a `POST /reviews` from another origin gets 403.
- The Next.js development server (`next dev`) must not be used: in development mode Next.js answers internal endpoints before the proxy, so the `Host` check does not apply (DES-009).
- On Windows, stopping `npm` does not stop the `node` process it started; the whole process tree must be stopped to free the port.
- The AI review needs `ANTHROPIC_API_KEY`, in the environment or in `.env.local`, and HTTPS access to `api.anthropic.com`. The application starts without it, says so in the page, and still validates files. A key added later takes effect after a restart, because Next.js loads `.env.local` at start.
- `REVIEWER_FAKE_AI=1` is for tests only: it replaces Claude with recorded responses.
- The application is started from the repository root, because the verdict memory lives in `data/` under the working directory.
- One review runs at a time. Its state is kept only in the server process: stopping the application loses the running review and the results of the last one. The verdicts already stored in the memory are kept.
- While `data/verdict-memory.json` is open in another program that locks it, each group of a review waits about 0.5 s and its verdicts are not stored; the review goes on.

### 7.3 Constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 7.4 Constraints for maintainability

- The template columns, sheets and version are defined only in `src/template/definition.ts`. The page reads the column headers and the version from there. Adding a column means changing the definition and specifying how the application uses the new column (spec § 8.2).
- The status thresholds are defined only in `STATUS_THRESHOLDS` in `src/checks/score.ts` (DES-003).
- A change to the text of `SYSTEM_PROMPT` raises `SYSTEM_PROMPT_VERSION`. A change to the definition of a check (A1–A8, S1, C1–C3) raises `CHECKLIST_VERSION`. Either change makes the verdict memory evaluate every requirement again.
- Only `src/review/review-requirements.ts` imports the AI service SDK (DES-004). V1.2 replaces the AI service by replacing the implementation behind `reviewRequirements`.
- The logic of an HTTP route lives in a module under `src/server/`, tested without a server; the route file under `src/app/` only connects it to `process.env` and to the data path.
- The design tokens are defined only in `:root` of `src/app/globals.css`; every rule uses them. The texts of the page are written in `src/app/page.tsx` and `src/app/review-sections.tsx`, as decided in the interface spec (RD-7).
- TypeScript strict mode is on (DES-001); `npx.cmd tsc --noEmit` must report no error.
- Every behaviour has unit tests with exact expected values. The suite runs with `npm.cmd test`, including a test against the real `npm start`, and must pass when the computer runs no other heavy work (spec § 8.10).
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
| Scripts used in reviews (reproductions, prototypes, mutation runs) | `tests/scripts/` |
| Applicable ECSS standards | `ECSS-standard-docs/` |

At the Baseline the last commit is `9cd17f1` ("loading page creation tasks"), which holds T-021 to T-023 with their tasks, reports and reviews. T-024, its task, report and review, the task file of T-025, and the updates of this batch to the DDF, the DJF and the TR are in the working tree, not yet committed.

## 9 Conclusion

At Baseline T-024 the application serves, on the loopback interface only and behind a `Host` check:
- the four-column template;
- a page in four sections, rendered at every request, that says when the API key is missing;
- the upload of a file from the page, with the list of its violations or the start of a review;
- the review itself: code checks, verdict memory, AI review in groups of 10 through Claude or the simulated AI, score and status, run in the background one review at a time;
- the progress of the review in the page, which survives a reload.

These parts are verified by 342 tests (TR section 4.3). The results table and its details, the clear memory control, the converter and the export are not built: they are the remaining tasks of V1 in `docs/tasks/INDEX.md`, starting with T-025.
