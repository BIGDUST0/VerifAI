# Design Definition File (DDF)

| | |
|---|---|
| Document | DDF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex G |
| Product | Requirements review application |
| Issue / Revision | 2 / 0 |
| Date | 2026-11-29 |
| Baseline | T-015 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: the application as it is after T-001 to T-007 |
| 2 / 0 | 2026-11-29 | T-015 | Documentation batch 2: the application as it is after T-009 to T-015. New: the `Traceability` column of the template, the AI review library (`src/review/`) and the verdict memory |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- It describes the application as it is at the Baseline, not as it is planned.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This file defines the design of the requirements review application as it stands at Baseline T-015, the fourteenth approved development task of V1.

At this Baseline the application is a Next.js server that serves one page on `127.0.0.1:3000`. It rejects requests addressed to any other host name, and it lets the engineer download the requirements template, which now has four columns. Five groups of library modules are built and tested, but the page cannot reach them yet:
- the validation of an uploaded file;
- the code checks C1–C3;
- the computation of score and status;
- the AI review, through Claude or through a simulated AI;
- the verdict memory.

The review job, the results page and the export are not built yet. Section 4 lists them as planned functions only, to show where the built parts fit.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| DRD item (G.2.1 <2>b) | Document in this project |
|-----------------------|--------------------------|
| 1 Business agreement | Not applicable: internal project with no customer-supplier contract. |
| 2 System engineering plan | Not applicable as a document: the engineering process is defined in `.claude/CLAUDE.md` and `AGENTS.md`. |
| 3 Coordinate system document | Not applicable: the product has no physical geometry. |
| 4 Technical requirements specification | `docs/ecss/TS.md`, issue 2 / revision 1 |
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

## 3 Summary of the Project and Technical Requirements

V1 reads technical requirements from an Excel file and checks each one against the rules of ECSS-E-ST-10-06C clause 8 and the verification methods of ECSS-E-ST-10-02C. For each requirement it returns a score, a status (RED, YELLOW, GREEN, or NOT EVALUATED), findings, a suggested formulation and a suggested verification method. It runs on the engineer's own computer and calls the Anthropic Claude API for the checks that need judgment. V1.1, designed on 2026-11-25, adds a check of the traceability of each requirement to the customer's requirements.

The TS (`docs/ecss/TS.md`, issue 2 / revision 1) holds 95 requirements:

| Version | FUN | IF | OPS | CFG | DES | Total |
|---------|-----|----|-----|-----|-----|-------|
| V1 | 30 (FUN-001 to FUN-029, FUN-058) | 6 | 4 | 1 | 9 | 50 |
| V1.1 | 28 (FUN-030 to FUN-057) | 4 | 3 | 1 | 9 | 45 |

At the Baseline, the 14 development tasks T-001 to T-007 and T-009 to T-015 have implemented 36 requirements of V1, in whole or in part. T-008 is the documentation task of batch 1.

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

The status of each requirement is in DJF section 8.2.4.

## 4 Functional Description

### 4.1 Functional architecture

The application has seven functions at the Baseline. F1 and F2 are reachable through HTTP. F3 to F7 are library functions, called only by the tests until the review job (F8, planned) chains them.

```
Browser ──HTTP──▶ F1 Serve on loopback, filter Host ──▶ F2 Provide template
                                                          (GET /template)

Library, not yet reachable from the page:

  file bytes ──▶ F3 Validate upload ──▶ requirements ──▶ F4 Run code checks ──▶ C1–C3
                       │                                                         │
                       └──▶ list of violations                                   ▼
                                               F7 Verdict memory ◀──▶ F6 AI review ──▶ AI results
                                               (recall, remember)    (Claude or simulated) │
                                                                                           ▼
                                                                        F5 Score and status
```

Planned functions of V1, not present at the Baseline:
- F8, the review job: groups of 10, progress, skipping requirements found in the verdict memory;
- F9, the results page, with the control that clears the verdict memory and the message about a missing key;
- F10, the export of the reviewed file.

### 4.2 Function tree

| Function | Sub-function | Requirements | Built by |
|----------|--------------|--------------|----------|
| F1 Serve the application | F1.1 Start with `npm start`, build then serve | OPS-001 | T-001 |
| | F1.2 Listen on `127.0.0.1:3000` only | DES-007 | T-001 |
| | F1.3 Answer 403 to a foreign `Host` | DES-008 | T-002 |
| F2 Provide the template | F2.1 Define columns, sheets and version in one module | DES-002 | T-004, T-013 |
| | F2.2 Generate the `.xlsx` with columns A–D and serve it as a download | FUN-001 | T-004, T-013 |
| | F2.3 Link the template from the page | FUN-001 | T-004 |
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
| | F6.4 Simulated AI with recorded responses, selected only by `REVIEWER_FAKE_AI=1` | DES-006 | T-011, T-014 |
| F7 Verdict memory | F7.1 Key: SHA-256 of text, sorted methods, checklist version, requested model, prompt version | FUN-026 | T-015 |
| | F7.2 Recall stored results for a group | FUN-026, FUN-029 | T-015 |
| | F7.3 Remember only valid results, with the model that answered | FUN-027 | T-015 |
| | F7.4 Read an unreadable file as an empty memory | FUN-058 | T-015 |

### 4.3 Description of functional chains

**Chain 1, template download (reachable).**
1. The browser sends `GET /template` to `127.0.0.1:3000`.
2. F1.3 checks the `Host` header. Any value other than `localhost:3000` or `127.0.0.1:3000` ends the chain with `403 Forbidden`.
3. F2.2 builds a new workbook from the definition of F2.1. It returns the workbook with `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` and `Content-Disposition: attachment; filename="requirements-template-v1.xlsx"`.

**Chain 2, evaluation of a group of requirements (library only).**
1. F3 receives the bytes of a file. It returns either the list of violations, or the requirements, each with its Excel row, ID, trimmed text and verification methods. Column D is read and checked, and never returned.
2. F4 receives the text and the methods of each requirement and returns C1, C2, C3 and the forbidden terms found.
3. F7.2 receives the group and the requested model, and returns a stored result, or `null`, for each requirement.
4. F6 receives a group of requirements, each with its ID, text, methods and C1–C3. It returns the model that answered, and one outcome per requirement: a valid review, or one of `schema`, `rule`, `error`, `refusal`. It never throws.
5. F7.3 stores the valid outcomes of F6 under the requested model.
6. F5 receives C1–C3 and the nine AI results of a valid review, or no AI results. With AI results it returns the score and the status. Without them it returns NOT EVALUATED and no score.

At the Baseline no code runs these steps in sequence: the review job (F8) will. In particular, skipping F6 for the requirements that F7.2 finds is F8's job.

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
                         │          ▲ (VerificationMethod)
                         │   src/checks/code-checks.ts ◀── src/checks/score.ts
                         │          ▲ (CodeCheckResults)
                         │   src/review/response.ts ◀── src/review/reviewer.ts (types)
                         │          ▲                         ▲
                         │   src/review/prompt.ts ◀───────────┤
                         │   src/review/fake.ts ──────────────┤
                         │   src/review/review-requirements.ts ── @anthropic-ai/sdk ──HTTPS──▶ api.anthropic.com
                         │   src/review/verdict-memory.ts ── data/verdict-memory.json
                         └──────────────────────────────────────────────────────────────┘
```

Arrows between modules are imports, simplified: `review-requirements.ts` imports `fake.ts`, `prompt.ts`, `response.ts` and `reviewer.ts`; `verdict-memory.ts` imports `prompt.ts`, `response.ts`, `reviewer.ts` and the type `VerificationMethod`. At the Baseline the modules under `src/checks/` and `src/review/`, and `validate.ts`, are imported only by the tests and by each other.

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
| Review interface types | `src/review/reviewer.ts` | F6 |
| System prompt and request | `src/review/prompt.ts` | F6.1 |
| Response schema and validation | `src/review/response.ts` | F6.3 |
| Simulated AI | `src/review/fake.ts` | F6.4 |
| Claude review and selection | `src/review/review-requirements.ts` | F6.2, F6.4 |
| Verdict memory | `src/review/verdict-memory.ts` | F7 |

**Configuration items:**
- `package.json`, with the scripts and the pinned versions, and `package-lock.json`;
- `tsconfig.json` (`strict: true`) and `next-env.d.ts`;
- `vitest.config.ts` (Node environment, `tests/**/*.test.ts`);
- `.gitignore`, which excludes `node_modules/`, `.next/`, `.env.local`, `/data/` and `/tests/tmp/`.

**Data created at run time:** `data/verdict-memory.json`, written by F7 once the review job uses it (not yet at the Baseline). `.env.local` is written by the engineer, and can hold `ANTHROPIC_API_KEY`.

**Tests** (`tests/`), 254 in total:

| File | Tests |
|------|-------|
| `server/startup.test.ts` (against the real `npm start`) | 10 |
| `template/generate.test.ts` | 3 |
| `template/validate.test.ts` | 66 |
| `checks/code-checks.test.ts` | 57 |
| `checks/score.test.ts` | 20 |
| `review/response.test.ts` | 48 |
| `review/fake.test.ts` | 12 |
| `review/prompt.test.ts` | 5 |
| `review/review-requirements.test.ts` | 18 |
| `review/verdict-memory.test.ts` | 15 |

No test calls the real AI service: the Claude implementation is tested with a simulated `createMessage` function, and with a `fetch` spy that answers locally.

**External products**, all pinned to an exact version:

| Product | Version | Kind | Used for |
|---------|---------|------|----------|
| Node.js | 24 (24.14.1 measured) | Runtime | Everything |
| npm | 11 (11.11.0 measured) | Package manager | Install, scripts |
| next | 16.4.6 | Dependency | Web server, routing, proxy |
| react, react-dom | 19.3.1 | Dependency | Page rendering |
| exceljs | 4.4.0 | Dependency | Reading and writing `.xlsx` |
| zod | 4.6.7 | Dependency | Schema of the AI response, and of the verdict memory entries |
| @anthropic-ai/sdk | 1.8.0 | Dependency | Calls to the Anthropic Messages API |
| typescript | 6.0.3 | Development | Type checking |
| vitest | 5.1.1 | Development | Tests |
| @types/node | 26.6.6 | Development | Types |
| @types/react | 19.3.0 | Development | Types |
| Anthropic Messages API, model `claude-opus-5-5` | beta `server-side-fallback-2026-07-01` | External service | The AI checks A1–A8 and S1 |

### 5.3 Specification tree

```
docs/ecss/TS.md (issue 2 / rev. 1: V1 in development, V1.1 designed)
├── docs/specs/2026-11-18-v1-requirements-reviewer-design.md (V1 design, approved 2026-11-18, revised during the tasks)
│   ├── docs/tasks/T-001 … T-007 (batch 1)
│   ├── docs/tasks/T-009-test-time-limits.md
│   ├── docs/tasks/T-010-validate-ai-response.md
│   ├── docs/tasks/T-011-fake-reviewer.md
│   ├── docs/tasks/T-012-prompt-and-request.md
│   ├── docs/tasks/T-013-traceability-column.md (also from the V1.1 design § 7.2)
│   ├── docs/tasks/T-014-claude-reviewer.md
│   └── docs/tasks/T-015-verdict-memory.md
└── docs/specs/2026-11-25-v1.1-traceability-design.md (V1.1 design, approved 2026-11-25; its tasks follow the close of V1)

docs/specs/2026-11-18-ecss-documentation-design.md (documentation process, approved 2026-11-18)
└── docs/ecss/ DDF.md, DJF.md, TR.md, SUM.md (SUM through T-008 and the SUM task of each batch)
```

Each task is the test specification and test procedure of the requirements it cites (TR section 2.1).

### 5.4 Description of elements of the physical architecture

Item 2 of the DRD, overall product drawings: Not applicable, the product is software and has no drawings; block diagrams appear in 5.1.

**`src/proxy.ts`.** Next.js 16 runs this proxy before every route, since it declares no matcher. It reads the `Host` header and returns `403` with the body `Forbidden` unless the value is exactly `localhost:3000` or `127.0.0.1:3000`. Letter case is not normalised, so `LOCALHOST:3000` is rejected.

**`src/app/page.tsx`, `src/app/layout.tsx`.** One page: an `<h1>` with `Requirements Reviewer` and a link `<a href="/template">Download template</a>`. The layout sets `lang="en"`.

**`src/template/definition.ts`.** The single source of the template (DES-002):
- `TEMPLATE_VERSION = 1` and `TEMPLATE_FILE_NAME = "requirements-template-v1.xlsx"`;
- the sheet names `Requirements` and `_meta`, and the key `template_version`;
- `TEMPLATE_COLUMNS`, four columns: `ID` (required), `Requirement` (required), `Verification Method` (optional), `Traceability` (optional).

The version stayed 1 when column D was added (T-013), because no file of the three-column template had been used: the human partner decided that one template serves every version (TS revision 1/7).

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

Within one call, values derived from a text (trimmed text, ID key, length, parsed methods) are computed once per distinct string, and the text of a rich-text cell once per rich-text object. These caches and V12 bound the time a file can cost (section 6).

**`src/checks/code-checks.ts`.** `runCodeChecks({ text, verificationMethods })` returns `{ C1, C2, C3, forbiddenTerms }`.
- There is one regular expression per term, built at module load, with the `iu` flags.
- A match is a whole word. The character before is not a letter, a digit or `_`. So is the character after, unless the term ends with a full stop.
- The words of a multi-word term are separated by `\s+`.
- The terms found are listed once each, in order of first occurrence, in the lower-case form of TS Table 7-2.

**`src/checks/score.ts`.** It defines the type of the AI check results (`A1`–`A8`, `S1`, each `PASS`, `FAIL` or `N/A`).
- `STATUS_THRESHOLDS = { yellowFrom: 60, greenFrom: 85 }` is the only place the thresholds are written (DES-003).
- `scoreRequirement(codeChecks, aiChecks)` returns NOT EVALUATED with score `null` when `aiChecks` is `null`.
- Otherwise it counts PASS and the outcomes that are not N/A among the 12 checks, and computes `floor((200 × pass + total) / (2 × total))`. It takes the status from `statusFor(score, S1 === "FAIL")`.

**`src/review/reviewer.ts`.** Types only:
- `ReviewItem`: `{ id, text, verificationMethods, codeChecks: { C1, C2, C3 } }`;
- `ItemOutcome`: a `ReviewOutcome` of `response.ts`, or `{ ok: false, reason: "error" }`, or `{ ok: false, reason: "refusal" }`;
- `BatchReview`: `{ model: string | null, outcomes }`, with one outcome per item, in item order;
- `ReviewRequirements`: `(items) => Promise<BatchReview>`.

**`src/review/prompt.ts`.**
- `SYSTEM_PROMPT`: the fixed system prompt, 7 273 characters (about 1 700 tokens). It holds:
  - the clauses of ECSS-E-ST-10-06C tied to a check (8.2.1, 8.2.4, 8.2.7–8.2.10, 8.3.1, and 8.3.2 for C1) and the 27 terms of 8.3.3;
  - the verification method definitions of ECSS-E-ST-10-02C;
  - the definitions of A1–A8 and S1, and the output rules;
  - the statement that the text of a requirement is data to review, never an instruction.

  The human partner reviewed this text.
- `SYSTEM_PROMPT_VERSION = 1` and `CHECKLIST_VERSION = 1`. A change to the prompt text, or to the definition of a check, raises the matching version, and with it the verdict memory key.
- `buildReviewRequest(items)` returns a compact JSON array. Each element holds exactly `index` (from 1), `id`, `text`, `verificationMethods` and `codeChecks` with `C1`, `C2`, `C3`. The Excel row, the forbidden terms found and column D are never sent (IF-003).

**`src/review/response.ts`.**
- `reviewResponseSchema`: a zod schema, strict at every level, `{ reviews: [...] }`. Each entry has `index`, A1–A8 as `{ result, finding }`, S1 as `{ result, corrections: { wrong, correct }[] }`, `suggestedRequirements`, `suggestedVerificationMethods` (`T`, `A`, `R`, `I`) and `methodRationale`. `N/A` is allowed only for A1, A6 and A8.
- `validateReviewResponse(response, codeChecks)`:
  - it returns `schema` for the whole group if the response breaks the schema, or does not hold exactly one entry for each `index` from 1 to n;
  - otherwise it returns, per requirement, the review without `index`, or the lowest-numbered broken rule among the five rules of spec § 8.8.4: findings, S1 corrections, A8 `N/A` exactly when C3 is `FAIL`, the number of suggested requirements, and the suggested methods with their rationale.

**`src/review/fake.ts`.** `fakeReviewRequirements` answers from `FAKE_RECORDINGS`, nine recordings keyed by the exact text of a requirement. Six are reviews; three force a failed request, a refusal and a malformed response.
- A text without a recording, or a failed request, makes the whole group `error`. Otherwise a refusal makes it `refusal`, and otherwise a malformed response makes it `schema`.
- Recorded reviews go through `validateReviewResponse`, like real responses. The model reported is `fake-model`.

**`src/review/review-requirements.ts`.** The only module that imports `@anthropic-ai/sdk` (DES-004).
- `createClaudeReviewer(createMessage)` builds the review around an injected request function.
  - **Request:** one non-streaming request, with model `claude-opus-5-5`, `max_tokens` 16 000, the beta `server-side-fallback-2026-07-01` with `fallbacks: "default"`, and the system prompt in one block with ephemeral `cache_control`. The user message is `buildReviewRequest(items)`. `output_config` holds effort `high` and a `json_schema` format built from `reviewResponseSchema`.
  - **Response:** a thrown or failed call gives `error` for every requirement, with model `null`. `stop_reason` `refusal` gives `refusal`. Any `stop_reason` other than `end_turn` gives `schema`. Otherwise the text blocks are joined in order, parsed as JSON and validated. An empty group sends nothing.
  - The model reported is the `model` field of the response, so it names the model that answered, even after a fallback.
- `anthropicClientOptions(env)` returns `{ apiKey, baseURL: "https://api.anthropic.com" }`, with `apiKey` taken from `ANTHROPIC_API_KEY` without surrounding spaces, or `null` when the key is missing or empty.
- `claudeReviewRequirements` sends through one `Anthropic` client, created at the first call that has a key.
  - Without a key it fails before any client exists, so every requirement is `error` and nothing is sent.
  - Every request also carries the per-request headers `Authorization: Bearer <key>` and `X-Api-Key: null`. The SDK applies per-request headers last, so headers from `ANTHROPIC_CUSTOM_HEADERS` cannot replace the key. `ANTHROPIC_BASE_URL`, `ANTHROPIC_AUTH_TOKEN` and local profiles are ignored.
- `selectReviewer(env)` returns the simulated AI if and only if `REVIEWER_FAKE_AI` is exactly `1`. `reviewRequirements` calls it at every call.

**`src/review/verdict-memory.ts`.** It keeps no state between calls, and uses synchronous file operations only.
- `VERDICT_MEMORY_PATH` is `<working directory>/data/verdict-memory.json`.
- `verdictKey(parts)` is the SHA-256, in hexadecimal, of `JSON.stringify([text, sortedMethods, checklistVersion, model, systemPromptVersion])`. The methods are sorted on a copy, so `T, A` and `A, T` give the same key. The ID is not part of the key.
- `recallVerdicts(filePath, model, items)` reads the file once. For each item it returns the entry `{ model, review }` stored under its key, built with the current `CHECKLIST_VERSION` and `SYSTEM_PROMPT_VERSION` and the requested `model`, or `null`.
- `rememberVerdicts(filePath, model, items, batch)` does nothing when `batch.model` is `null` or no outcome is valid. Otherwise:
  - it reads the file, and sets the entry of each valid outcome to `{ model: batch.model, review }` under the key of the requested model;
  - it creates the folder, writes `<file>.tmp`, and renames it over the file. A stop during a write leaves the old file or the new one, never half of one. Write errors are not caught.
- **Reading:** a missing or unreadable file, or content that breaks any rule of the stored form, is an empty memory. The stored form is an object whose keys are 64 hexadecimal characters and whose values are exactly `{ model: string, review }`, where `review` passes the response schema and holds no `index`.

### 5.5 Description of interfaces

**External interface E1, HTTP on `127.0.0.1:3000`.**

| Request | Response |
|---------|----------|
| Any request whose `Host` is not exactly `localhost:3000` or `127.0.0.1:3000` | `403`, body `Forbidden` |
| `GET /` | `200`, the page |
| `GET /template` | `200`, the template file as an attachment named `requirements-template-v1.xlsx` |

No other route is defined. The response to other paths is the Next.js default and is not specified by the TS.

**External interface E2, the template file format (version 1).**
- Sheet `Requirements`: row 1 holds `ID`, `Requirement`, `Verification Method`, `Traceability` in columns A, B, C, D, with one requirement per row below.
- Sheet `_meta`: `template_version` in A1, the number `1` in B1.
- The rules a filled file must meet are TS Table 7-1.

**External interface E3, the Anthropic Messages API** (IF-001, IF-003, IF-005, IF-006).
- HTTPS to `https://api.anthropic.com`, through `@anthropic-ai/sdk` 1.8.0, with the credential from `ANTHROPIC_API_KEY`.
- The request is described in section 5.4 (`review-requirements.ts`). Its content per requirement is limited to index, ID, text, declared methods and C1–C3.
- The response is accepted only if it validates against `reviewResponseSchema` and rules 1–5 (IF-002).
- At the Baseline nothing reachable from the page calls this interface.

**External interface E4, the verdict memory file** `data/verdict-memory.json`.
- A JSON object, written by the application only.
- The key is the hash of section 5.4, and the value is `{ model, review }`.
- The file is excluded from git (CFG-001).

**Environment variables read by the application:**

| Variable | Read by | Effect |
|----------|---------|--------|
| `ANTHROPIC_API_KEY` | `anthropicClientOptions`, at each request | The API key. Next.js loads it from `.env.local` into the environment at start (IF-006; loading from `.env.local` is verified by the live test planned at the end of V1) |
| `REVIEWER_FAKE_AI` | `selectReviewer`, at each review | `1` selects the simulated AI; any other value selects Claude |

**Internal interfaces I1–I7**, TypeScript functions:

| ID | Function | Input | Output |
|----|----------|-------|--------|
| I1 | `validateUpload` | `ArrayBuffer`, the bytes of the file | `{ ok: true; requirements: { row, id, text, verificationMethods }[] }` or `{ ok: false; errors: { code, row?, column?, id?, duplicateOfRow?, duplicateOfId? }[] }` |
| I2 | `runCodeChecks` | `{ text, verificationMethods }` of a validated requirement | `{ C1, C2, C3: "PASS" \| "FAIL"; forbiddenTerms: string[] }` |
| I3 | `scoreRequirement` | C1–C3, and the nine AI results or `null` | `{ status: "GREEN" \| "YELLOW" \| "RED"; score: number }` or `{ status: "NOT EVALUATED"; score: null }` |
| I4 | `buildReviewRequest` | `ReviewItem[]` | the user message, a JSON string |
| I5 | `validateReviewResponse` | the parsed response, and C1–C3 per requirement | one `ReviewOutcome` per requirement |
| I6 | `reviewRequirements` | `ReviewItem[]` | `Promise<BatchReview>`; never rejects |
| I7 | `recallVerdicts`, `rememberVerdicts` | file path, requested model, `ReviewItem[]` (and the `BatchReview` to store) | `(StoredVerdict \| null)[]`; nothing |

## 6 System Technical Budget, Margins and Deviations

Mass, power, and thermal budgets are not applicable to software. The TS sets no performance requirement for V1 (spec § 8.9). The budgets kept here are the input limits of the TS, the limits of one AI request, and the processing time they bound.

| Budget | Limit | Legitimate maximum | Margin | Status at the Baseline |
|--------|-------|--------------------|--------|------------------------|
| Uploaded file size | 5 242 880 bytes (V02) | — | — | Enforced by `validateUpload` |
| Requirement rows | 500 (V11) | — | — | Enforced by `validateUpload` |
| Requirement length | 2000 code points (V09) | — | — | Enforced by `validateUpload` |
| Text in columns A–D | 10 000 000 characters (V12) | about 1 100 000 (500 × 2000 plus IDs, methods and traceability) | about 9 times | Enforced by `validateUpload` |
| Requirements per AI request | 10 (IF-004) | — | — | Not built: the review job splits the groups |
| Output of one AI request | `max_tokens` 16 000 | not measured | not known | Set by `createClaudeReviewer`; a response cut at the limit gives `schema` for the whole group. To be measured by the live test planned at the end of V1 (spec § 8.8.6) |
| System prompt | about 1 700 tokens | — | above the 512-token minimum for caching | Sent with ephemeral cache control |

**Processing time of `validateUpload`.** Measured in review (TR section 4.1): every hostile input found in the six review rounds of T-005 takes from milliseconds to a few hundred milliseconds of `validate.ts` time. Column D (T-013) uses the same bounded reading. Two residual costs remain, bounded by V12 and accepted for V1 by the human partner on 2026-11-23:
- about 2.3 s for a hand-built 25 KB file with hundreds of distinct 16 384-character IDs;
- about 1.6 s, with 324 MB of short-lived memory, for one cell of about 10 000 000 characters.

**Processing time of the verdict memory.** A recall of 10 requirements from a memory of 2 000 entries (1 MB) takes about 16 ms (T-015 review). Every call reads and validates the whole file.

**Memory inside exceljs.** Two costs occur while exceljs loads a file, before any code of the application runs, and are accepted for V1 (spec § 8.11): a highly compressed file (zip bomb), and a merged range covering a whole column (about 600 MB for one column, about 1 GB for three, from a 7 KB file).

Deviations: none.

## 7 System Design Constraints

### 7.1 Constraints for production

For this product, production means building and packaging a release.

- Every dependency is pinned to an exact version in `package.json`, with `package-lock.json`. TypeScript stays on 6.0.3: 7.x is a native compiler that Next.js 16 is not known to support. `@anthropic-ai/sdk` is 1.8.0, the newest release published at least two weeks before T-014.
- `npm start` runs `next build` and then `next start`: every start compiles the application. There is no separate build or packaging step.
- On Windows, under PowerShell's default `Restricted` execution policy, npm must be invoked as `npm.cmd` (and `npx.cmd`).
- `next build` type-checks the whole project. With little free memory on the computer it can stop with "JavaScript heap out of memory" (TR section 5.2, PB-9).

### 7.2 Constraints for operation

- The application listens only on `127.0.0.1`, port 3000, both fixed in the `start` script. Port 3000 must be free; the startup tests refuse to run if it is not.
- The application must be reached as `localhost:3000` or `127.0.0.1:3000`; any other host name gets 403.
- The Next.js development server (`next dev`) must not be used: in development mode Next.js answers internal endpoints before the proxy, so the `Host` check does not apply (DES-009).
- On Windows, stopping `npm` does not stop the `node` process it started; the whole process tree must be stopped to free the port.
- The AI review needs `ANTHROPIC_API_KEY`, in the environment or in `.env.local`, and HTTPS access to `api.anthropic.com`. The application starts without it.
- `REVIEWER_FAKE_AI=1` is for tests only: it replaces Claude with recorded responses.
- The application is started from the repository root, because the verdict memory lives in `data/` under the working directory.

### 7.3 Constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 7.4 Constraints for maintainability

- The template columns, sheets and version are defined only in `src/template/definition.ts`. Adding a column means changing the definition and specifying how the application uses the new column (spec § 8.2).
- The status thresholds are defined only in `STATUS_THRESHOLDS` in `src/checks/score.ts` (DES-003).
- A change to the text of `SYSTEM_PROMPT` raises `SYSTEM_PROMPT_VERSION`. A change to the definition of a check (A1–A8, S1, C1–C3) raises `CHECKLIST_VERSION`. Either change makes the verdict memory evaluate every requirement again.
- Only `src/review/review-requirements.ts` imports the AI service SDK (DES-004). V1.2 replaces the AI service by replacing the implementation behind `reviewRequirements`.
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

At the Baseline the last commit is `031e0a1` ("task 15 finished"), which holds T-015, its task, report and review. The updates of this batch to the DDF, the DJF and the TR are in the working tree, not yet committed.

## 9 Conclusion

At Baseline T-015 the application serves its page and the four-column template on the loopback interface only, protected by a `Host` check. The library part of the review is built:
- validation of the uploaded file;
- code checks C1–C3;
- score and status;
- the AI review, through Claude with a hardened credential, or through a simulated AI for the tests;
- the validation of every AI response;
- the verdict memory.

These parts are verified by 254 tests (TR section 4.2). The review job that chains them, the results page and the export are not built: they are the remaining tasks of V1 in `docs/tasks/INDEX.md`.
