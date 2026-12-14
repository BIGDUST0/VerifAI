# Design Justification File (DJF)

| | |
|---|---|
| Document | DJF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex K |
| Product | Requirements review application |
| Issue / Revision | 3 / 0 |
| Date | 2026-12-14 |
| Baseline | T-024 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: justification of T-001 to T-007, trade-offs of the two specs, requirements status log and traceability matrix |
| 2 / 0 | 2026-11-29 | T-015 | Documentation batch 2: justification of T-009 to T-015 (AI review library, verdict memory, `Traceability` column), trade-offs of the V1.1 design, status log and traceability matrix at T-015 |
| 3 / 0 | 2026-12-14 | T-024 | Documentation batch 3: justification of T-018 to T-024 (review job, `/reviews` route, page with upload and progress, retried rename of the memory file), trade-offs of the page and converter design and of the README design, status log and traceability matrix at T-024 |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- Trade-offs come from the Approaches section of each spec in `docs/specs/`.
- Verification evidence comes from `docs/ecss/TR.md` and the reviews in `docs/reviews/`.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This file justifies the design of the requirements review application at Baseline T-024, and shows how far it meets the TS. It covers:
- the 21 development tasks of V1 approved so far: T-001 to T-007 (batch 1), T-009 to T-015 (batch 2) and T-018 to T-024 (batch 3);
- the six specs approved so far: the V1 design and the ECSS documentation process (2026-11-18), the V1.1 traceability design (2026-11-25), the README design (2026-11-29), and the page and converter design with its interface spec (2026-12-13).

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | `docs/ecss/TS.md`, issue 2 / revision 4 |
| AD-2 | `docs/ecss/DDF.md`, issue 3 / revision 0, Baseline T-024 |
| AD-3 | System engineering plan: Not applicable as a document; the engineering process is defined in `.claude/CLAUDE.md` and `AGENTS.md`. |

### 2.2 Reference documents

| DRD item (K.2.1 <2>c) | Document in this project |
|-----------------------|--------------------------|
| 1 Trade-off reports | Section 11.1 of this document, from the specs in `docs/specs/` |
| 2 Analysis reports | Not applicable as separate documents: analyses are recorded in the specs and in section 7 of this document. |
| 3 Requirements traceability matrix | Section 11.2 of this document |
| 4 Verification control document | Section 8.2.4 of this document, the requirements status log |
| 5(a) Analysis reports for qualification | Not applicable as separate documents: see item 2. |
| 5(b) Test reports | `docs/ecss/TR.md` |
| 5(c) Review-of-design reports | `docs/reviews/` |
| 5(d) Inspection reports | `docs/reviews/` |
| 5(e) Verification reports | `docs/reviews/` |

## 3 Design Description

The design at the Baseline is defined in the DDF (AD-2). In short:
- one Next.js process on `127.0.0.1:3000`, with a `Host` filter on every path;
- the template route, with four columns;
- the route `/reviews`: `POST` validates an uploaded file and, with a key, starts a review in the background, one at a time; `GET` serves the state of the last review;
- the review job, which chains the library built in batches 1 and 2: code checks, verdict memory, AI review in groups of 10 through Claude or a simulated AI, score and status;
- a page in four sections, rendered at every request, from which the engineer downloads the template, uploads a file, sees its violations or follows the review.

The results table and its details, the clear memory control, the converter and the export are still to be built.

## 4 Design Justification File Synthesis

| Item | State at Baseline T-024 |
|------|-------------------------|
| Requirements in the TS | 107: 62 of V1, 45 of V1.1 |
| V1 requirements implemented by an approved task | 44 |
| Closed: fully verified | 32 |
| Verified in part, open until a later task completes them | 12: FUN-007, FUN-009 to FUN-014, FUN-017, FUN-059, FUN-061, FUN-062, DES-002 |
| V1 requirements not implemented by a task | 18, IF-006 among them, partly met: section 8.2.4 |
| V1.1 requirements | 45, designed; their tasks follow the close of V1 |
| Tests in the suite | 342, all passing in the fresh run of 2026-12-14 (TR section 4.3.2) |
| Accepted residual risks | 7: four from the reading of `.xlsx` files, one from the environment headers of the SDK, one from the body buffered by Next.js, one from the dependencies of exceljs (section 9) |
| Open deviations | none |

The design choices hold under verification: no task of batch 3 needed a change of architecture. The changes of design during batch 3 came from two sources.

Decisions of the human partner:
- how the progress is counted, and what happens when the memory cannot be written: the review goes on, and a notice before the upload advises closing the file (FUN-059, FUN-060, TS revision 2/2);
- one review at a time, and a page that finds the running review again when reloaded (FUN-061, FUN-062); the first 500 violations with their total and IDs cut at 100 characters (FUN-003); validation without a key (OPS-002) (TS revision 2/3);
- Next.js reading the body before the handler, accepted as it is (spec § 8.8.1, 2026-12-01, from the T-019 review);
- the page and converter design: four sections in the order of the engineer's path, the converter on the server, a stop when a title is not recognised, inside V1; the texts of the page (TS revision 2/4);
- the vulnerabilities reported by `npm audit` in the dependencies of exceljs, accepted (spec § 8.11, 2026-12-14, from the T-021 review);
- the retried rename of the memory file (spec § 8.8.3, 2026-12-14, from the T-023 review).

Corrections found in review or by Codex:
- Next.js 16 buffers the body of every `POST` before the handler when a proxy is present, so the 5 MB limit of the handler had to be proven through the running app (T-019 security review; T-020 AC5, AC6);
- the media query check of the stylesheet test accepted a rule outside the media block (T-021, one `CHANGES REQUIRED` round);
- two task revisions BLOCKED on errors of Claude's tasks: the `Before` column of two criteria of T-021, and two child counts swapped in T-023;
- the Windows rename lock recorded in batch 2 as PB-10 made the suite fail 2 runs in 4 during the T-023 review; T-024 fixed it.

## 5 Justification of the Functional Architecture

| Choice | Justification | Source |
|--------|---------------|--------|
| The score and the status are computed by code (F5), separate from the AI review (F6) | Anti-goal of the design: a score invented by the AI. The score comes from single checks, each visible and tied to a clause. F5 receives the AI results as data and never calls the AI. | Spec § 5, § 8.5; FUN-015 |
| The code checks (F4) are deterministic and separate from the AI checks | The same text always gives the same C1–C3. C1 does not check singularity, which only A3 judges, so a defect is not counted twice. | Spec § 8.4 |
| The file is validated (F3) before any check, as a function independent of the page | An invalid file gives wrong results or wastes AI cost (FUN-002). A pure function on bytes can be tested exhaustively, including hostile files, without a server. | Spec § 8.3, § 8.10 |
| The template is generated from one definition (F2.1) shared with the validation and the page | One input format; adding a column is one change (DES-002). Column D was added by changing the definition only (T-013); the page reads the column headers and the version from it (T-023). | Spec § 8.2 |
| Column D `Traceability` is read, checked for V12 and the empty-row rule, and never returned or sent to the AI | One template for V1 and V1.1, decided by the human partner. V1 does not use the column, so sending it would only add cost and expose data (IF-003). | Spec § 8.2; V1.1 design § 7.2 |
| The `Host` filter (F1.3) runs before every route | A web page can reach a local server through the browser after DNS rebinding; the loopback interface alone does not stop it. With no matcher, the proxy covers every path, `/reviews` included (T-020 AC7). | Spec § 8.8.2; DES-008 |
| A requirement without AI results is NOT EVALUATED, never GREEN | Anti-goal: a requirement skipped silently. "All green" means every requirement is GREEN. | Spec § 8.5; FUN-017 |
| Every AI call goes through one function, `reviewRequirements`, that never throws and returns one outcome per requirement | V1.2 replaces the AI service by replacing one implementation (DES-004). The review job never has to tell a thrown error from a result: every failure is an outcome. | Spec § 8.8, § 8.8.5 |
| The AI answers by `index`, not by ID, and the code validates every answer against a strict schema and five rules | An ID can be long and mistyped by the model. A schema alone cannot express "a finding exactly when FAIL"; the rules can, and an answer that breaks them never reaches the score (IF-002). | Spec § 8.8.4 |
| A rule broken by one requirement rejects that requirement only; a schema failure or a wrong set of indexes rejects the group | Decided by the human partner: one bad entry should not cost the other nine results. | Spec § 8.8.4 |
| The AI writes the corrections of S1 as pairs, and the suggested requirements as a list; the app composes `wrong → correct` and the `<ID>.<n>` prefixes | The model writes data, the code writes presentation (FUN-011, FUN-013). | Spec § 8.8.4 |
| A simulated AI with recorded responses, selected only by `REVIEWER_FAKE_AI=1`, goes through the same validation as real answers | Tests run without cost and without network (DES-006). | Spec § 8.8.5 |
| The verdict memory key holds the text, the sorted methods, the checklist version, the requested model and the prompt version, not the ID | Unchanged requirements keep their verdict at no cost (FUN-026). A change of prompt, checklist or model changes every key. The requested model is in the key so that a verdict from the fallback model is reused, as decided by the human partner. | Spec § 8.8.3 |
| Only valid AI results enter the memory; an unreadable memory file is an empty memory | A failure is retried at the next review (FUN-027). A damaged file costs a re-evaluation, never a stopped review (FUN-058). | Spec § 8.8.3 |
| The review job (F8) is a library function, separate from the routes and the page | It can be tested with a controlled reviewer and a temporary memory folder, without a server. The routes and the page come in later tasks and only call it. | Spec § 8.8.1, "Divisione del lavoro" |
| The job reads the memory once, then sends the remaining requirements in groups of 10, in file order, one group after the other, and stores each group's verdicts as soon as it ends | A requirement found in memory never reaches the AI (FUN-026). Groups of 10 bound the size of a request and what a failure costs (IF-004, OPS-003). Storing after each group means that stopping the application mid-review keeps the groups already paid for. | Spec § 8.8.1, "Ordine" |
| A failed store of the memory is ignored by the job | Decided by the human partner: a locked file never stops a review (FUN-059). The notice before the upload lets the engineer close the file (FUN-060). | Spec § 8.8.1, "Memoria non scrivibile" |
| The rename of the memory file is retried up to 10 times, 50 ms apart, on `EPERM`, `EACCES` and `EBUSY`, with a synchronous wait | On Windows another process, most likely the antivirus, can hold a just-written file for an instant: the suite failed 2 runs in 4 on this (TR PB-17). The save is synchronous by design, so the wait is too. It blocks the server at most about 0.5 s per group, below the 2 s of FUN-018. Any other error is thrown at once. | Spec § 8.8.3, "Rinomina ripetuta" |
| The state of the review lives in the server's memory, not on disk; the server keeps only the last review | Simplest state that lets a reloaded page find the review again (FUN-062). Stopping the application loses the review, but the verdicts already stored are not paid for again. | Spec § 8.8.1 |
| One address, `/reviews`: `POST` with the raw file as the body, `GET` for the state | No `multipart` parsing. The page needs only two requests. | Spec § 8.8.1, "Un solo indirizzo" |
| `POST /reviews` checks `Origin` first, the size next, then validates, then the key, and checks for a running review last, with no `await` between that check and the start | A foreign site cannot start a review and spend the engineer's key (CSRF). The body of a foreign request is never read by the handler. A rejected file never reaches the AI (FUN-002). Two simultaneous uploads cannot start two reviews (FUN-061). | Spec § 8.8.1, § 8.11 |
| `GET /reviews` does not check `Origin` and sends no CORS header | A read starts nothing, and without CORS headers the browser does not let another site read the answer. The `Host` filter still blocks DNS rebinding (T-020 security review). | Spec § 8.8.1 |
| A review that throws is marked `failed` | `runReview` should never throw; if it did, a review stuck at `running` would block every later review until a restart (FUN-061). | Spec § 8.8.1, "Stato failed" |
| The reviewer and the key are read from the environment at every upload and every page request | The page and the server always agree on whether the key is missing (OPS-002); the tests can change the setup between requests. | Spec § 8.8.1; page design § 8.1 |
| The logic of the route lives in `src/server/reviews.ts`; the route file only connects it | A Next.js route file can export only the HTTP methods. The module is tested with a temporary memory and a controlled reviewer; the route is tested with the app running. | Spec § 8.8.1, "Moduli" |
| The page is rendered at every request, and passes only a boolean to the browser | It must know at once whether the key is missing (OPS-002), and the key must never reach the browser (no secret in the bundle, checked in the T-021 review). | Page design § 8.1 |
| The page asks for the state on load and every second while a review runs, one request at a time | FUN-018 asks for a refresh at least every 2 s. Asking on load lets a reloaded page find the review again (FUN-062). One request in flight keeps a slow server from piling up requests. | Page design § 8.1.2 |
| Values from the file and from the AI are rendered as text, never as HTML; IDs are isolated with `<bdi>` | An ID can hold markup or bidirectional control characters (T-019 security review, note 3). | Spec § 8.11; interface spec § 5.4 |

## 6 Justification of the Physical Architecture

The stack (TypeScript, Next.js, exceljs) was chosen by the human partner among three approaches (section 11.1, TO-1).

**Reused products (COTS).**

| Product | Version | Justification | Known issues |
|---------|---------|---------------|--------------|
| Next.js | 16.4.6 | Chosen stack; App Router and the proxy give one place for the `Host` check | The development server bypasses the proxy for internal endpoints (TR PB-1): not used, DES-009. `next build` can run out of memory on a computer with little free memory (TR PB-9). With a proxy, it buffers up to 10 MiB of every `POST` body before the handler (TR PB-13, accepted) |
| React | 19.3.1 | Required by Next.js 16; runs the interactive sections 3 and 4 | none |
| exceljs | 4.4.0 | Latest published version; reads and writes `.xlsx` without native code | Rebuilds rich text on every read, does not cap row numbers, creates cells on `getCell`: handled in `validate.ts` (TR NC-4 to NC-8). Merged whole-column ranges and compressed files cost memory while loading (accepted, section 9). Depends on `uuid`, `unzipper`, `archiver` and `glob` versions with advisories, in code the application does not reach (TR PB-2, PB-15) |
| zod | 4.6.7 | Expresses the response schema once, for the validation and for the structured output format sent to the API | none |
| @anthropic-ai/sdk | 1.8.0 | Newest release published at least two weeks before T-014; has the refusal fallback, effort, and the zod schema conversion | Falls back to other local credentials and hosts without explicit options (TR NC-12); applies `ANTHROPIC_CUSTOM_HEADERS` after its own credential (TR NC-13). Both closed by explicit options and per-request headers (spec § 8.8.6) |
| TypeScript | 6.0.3 | Strict mode (DES-001). Version 7.x is a native compiler that Next.js 16 is not known to support | none |
| Vitest | 5.1.1 | Test runner for TypeScript without a build step | none |
| jsdom | 29.1.1 | Browser environment for the page tests; versions 30 and 31 require Node.js 24.15, above EN-1 | none |
| @testing-library/react, @testing-library/dom | 16.3.3, 10.4.2 | Render the page and query it as a user would; the latest published at least two weeks before T-021. Claude tried the combination with Vitest, React and TypeScript before the task | none |
| Node.js, npm | 24, 11 | Environment EN-1 of the TS | Under PowerShell's `Restricted` policy only `npm.cmd` and `npx.cmd` run (TR NC-1) |
| Anthropic Messages API, `claude-opus-5-5` | beta `server-side-fallback-2026-07-01` | Model chosen in the design (IF-001); structured outputs give a parseable answer; the server-side fallback retries a refusal on another model (IF-005) | A response cut at `max_tokens` is unusable; the limit is checked by the live test planned at the end of V1 |

All versions are pinned exactly, so that a review result stays valid for the code it reviewed.

**Placement of modules.**
- `src/template/` holds what depends on the template format: definition, generation, validation.
- `src/checks/` holds the deterministic evaluation: code checks, score. `score.ts` also defines the type of the AI results, so that the AI review produces the type the score consumes, and not the reverse.
- `src/review/` holds everything about the AI review: the interface types, the prompt, the response validation, the simulated AI, the Claude implementation, the verdict memory and the review job.
- `src/server/` holds the logic of the HTTP routes, testable without Next.js. `src/app/` holds only what Next.js needs: the routes, which connect that logic to the environment and the data path, and the page.
- The page is split in two: `page.tsx`, rendered on the server, which reads the environment; and `review-sections.tsx`, which runs in the browser and imports nothing from `src/server/` or `src/review/`, so no server code and no secret enters the browser bundle.

**Credential and host of the AI service.** The Claude client always receives the key from `ANTHROPIC_API_KEY` and the host `https://api.anthropic.com`, and every request carries the credential as per-request headers.
- Without these options, SDK 1.8.0 would use other local credentials, or another host from a profile (T-014 rounds 1–3).
- Per-request headers are the last source the SDK applies, so they replace a credential from `ANTHROPIC_CUSTOM_HEADERS` whatever its letter case (T-014, BLOCKED revision 3).

## 7 Development Activities and Synthesis of Development Results

| Task | Inputs | Results | Synthesis |
|------|--------|---------|-----------|
| T-001 | Spec § 6, § 8.1, § 8.8.2, § 8.10; DES-001, OPS-001, DES-007 | Next.js skeleton, page with the heading, `start` and `test` scripts, startup tests against the real `npm start` | BLOCKED once on PowerShell's execution policy, then one `CHANGES REQUIRED` round: the tests could pass against a server they had not started. Fixed and approved. |
| T-002 | Spec § 8.8.2; DES-008 | `src/proxy.ts`; 6 tests | Approved at the first review. The security review found that `next dev` bypasses the proxy: spec revised, DES-009 added. |
| T-003 | Spec § 8.10 (revised); DES-009 | `dev` script removed from `package.json` | Approved at the first review. |
| T-004 | Spec § 8.2, § 8.10; FUN-001, DES-002 | `definition.ts`, `generate.ts`, `/template` route, link in the page; exceljs 4.4.0 added | Approved at the first review. |
| T-005 | Spec § 8.3, § 8.10, § 8.11; FUN-002, FUN-003, FUN-004 | `validate.ts`, rules V01–V12; 59 tests | BLOCKED once on a wrong test count in the task, then five `CHANGES REQUIRED` rounds, all on hostile files that cost memory or time, or made the function throw. The last added rule V12, decided by the human partner. Approved at the sixth review. |
| T-006 | Spec § 8.4; FUN-005 to FUN-008 | `code-checks.ts`; 57 tests | Approved at the first review. |
| T-007 | Spec § 8.5, § 8.10; FUN-015, FUN-016, FUN-017, DES-003 | `score.ts`; 20 tests | Approved at the first review. |
| T-009 | TR batch 1 PB-5; spec § 8.10; FUN-002 | Time limits of three validation tests raised to 60 000 and 120 000 ms | BLOCKED twice on preconditions on timing results narrower than the defect. Approved at the first review of revision 3. Closes PB-5. |
| T-010 | Spec § 8.8.4; IF-002, rules of FUN-009 to FUN-014 | `response.ts`; zod 4.6.7 added; 48 tests | Approved at the first review. Differential check on 60 000 random responses: no difference. |
| T-011 | Spec § 8.8.5; DES-006 | `reviewer.ts`, `fake.ts`; 12 tests | Approved at the first review. Differential check on 40 000 random groups: no difference. |
| T-012 | Spec § 8.8; DES-005, IF-003 | `prompt.ts`: the system prompt reviewed by the human partner, its version, the request message; 5 tests | BLOCKED once on a line of the spec that contradicted IF-003. Approved at the first review of revision 2. |
| T-013 | Spec § 8.2, § 8.3; V1.1 design § 7.2; FUN-001, FUN-002, FUN-004, IF-003 | Column D `Traceability` in the definition, the generator and the validation; 7 new tests, 2 updated | Approved at the first review. |
| T-014 | Spec § 8.8, § 8.8.5, § 8.8.6; IF-001, IF-003, IF-005, DES-004, DES-006 | `review-requirements.ts`; SDK 1.8.0 added; 18 tests | Two `CHANGES REQUIRED` rounds from the security review on the credential the SDK would send, then one BLOCKED revision where Codex corrected the premise of the fix. Approved at the fourth round. |
| T-015 | Spec § 8.8.3; FUN-026, FUN-027, FUN-029, FUN-058, CFG-001 | `verdict-memory.ts`, `CHECKLIST_VERSION`, `.gitignore` entries; 15 tests | Approved at the first review. Mutation run on 9 mutants: each caught. |
| T-018 | Spec § 8.8, § 8.8.1, § 8.8.3, § 8.5; IF-004, OPS-003, FUN-017, FUN-018, FUN-026, FUN-027, FUN-059 | `job.ts` with `runReview`; 11 tests | Codex reported BLOCKED on V4 alone: three suite logs of Claude's T-017 review had been left in `tests/tmp/`. Claude moved them; the task did not change. Approved at the first review. Mutation run on 6 mutants: each caught. |
| T-019 | Spec § 8.8.1, § 8.8, § 8.11; FUN-002, FUN-003, FUN-061, FUN-062, OPS-002, FUN-018 | `src/server/reviews.ts` with `reviewSetup` and `createReviewHandlers`; 26 tests | Approved at the first review. Mutation run on 13 mutants: 12 caught; the one that survives adds a single microtask before the start, which AC20 cannot detect while the code has no `await` there. The security review found that Next.js reads the body before the handler, which led to the decision of 2026-12-01 and to the route tests of T-020. |
| T-020 | Spec § 8.8.1, § 8.11; FUN-002, OPS-002 | `src/app/reviews/route.ts`; 7 startup tests, one `Host` case | Approved at the first review. The security review confirmed CSRF protection by `Origin`, no CORS headers, and the `Host` check on `/reviews`. |
| T-021 | Page design § 8.1, § 8.1.2, § 8.4; interface spec § 2, § 3, § 6; OPS-002, FUN-060 | `page.tsx` in four sections rendered per request, `globals.css` with 42 tokens and 20 base rules, `layout.tsx`; jsdom and Testing Library added; 8 page and style tests, 1 startup test | Revision 1 BLOCKED: two criteria that assert an absence were marked as failing before the change, but the page of T-020 already met them. One `CHANGES REQUIRED` round: the media query check of the style test accepted a rule outside the media block. Approved at the second review. |
| T-022 | Page design § 8.1.2; interface spec § 3.14, § 4.1, § 4.3; FUN-018, FUN-062 | `review-sections.tsx` with the state polling and the texts of each state; the `progress` rule; 13 tests, 1 style test | Approved at the first review. The review listed four cases the code handles but no criterion tests. |
| T-023 | Page design § 8.1.2, § 8.1.5; interface spec § 3.3–§ 3.8, § 4.2, § 4.6; FUN-003, OPS-002, FUN-061 | The picker, the upload with every answer, the error table; 13 CSS rules; 16 tests, 1 style test, the section order test updated | Revision 1 BLOCKED: two child counts of section 3 were swapped in the task. Approved at the first review of revision 2. During that review the suite failed 2 runs in 4 on the Windows rename lock of the memory (PB-10), which led to T-024. |
| T-024 | Spec § 8.8.3, "Rinomina ripetuta"; FUN-027 | The retried rename in `verdict-memory.ts`; 4 tests in a separate file | Approved at the first review. Claude's red run against the previous module: the 3 retry tests fail, the `ENOENT` test passes, as the task stated. |

Two documentation tasks were approved between batches 2 and 3: T-016, the SUM update that closed batch 2, and T-017, the README (one `CHANGES REQUIRED` round). Neither counts in the batches.

Batch 1 showed that the costly rounds came from untrusted `.xlsx` files read through exceljs; batch 2, from the behaviour of a third-party SDK on the local environment and from preconditions on timing results. Batch 3 was the least costly: 8 review rounds for 7 tasks. Its gaps came from three sources:
- the behaviour of Next.js around the handlers, found by the security review of T-019 and turned into tests of the running app in T-020;
- the environment of the development computer: Claude's leftover logs (T-018) and the Windows rename lock (T-023, fixed by T-024);
- errors in Claude's task files, caught by Codex before any code was written (T-021, T-023).

## 8 Verification Activities and Synthesis of Results

### 8.1 Verification plan

Not applicable as a document: the verification approach is the pipeline in `.claude/CLAUDE.md`. Each task defines its acceptance criteria and verification commands, and Claude verifies each task independently in review.

### 8.2 Qualification verification and synthesis of results

#### 8.2.1 Qualification evidence

The evidence is in the TR:
- section 4.1, batch 1: the runs of the seven approving reviews, and the fresh run of 2026-11-24 (149 tests);
- section 4.2, batch 2: the runs of the seven approving reviews, and the fresh run of 2026-11-29 (254 tests);
- section 4.3, batch 3: the runs of the seven approving reviews, and the fresh run of 2026-12-14 (342 tests).

The reviews in `docs/reviews/` add independent checks: mutation runs (T-001, T-015, T-018, T-019, T-021), raw HTTP requests (T-002), timings of hostile files (T-005), differential comparisons with prototypes (T-006, T-007, T-010, T-011), offline probes of the SDK's headers (T-014), probes of `__proto__` keys (T-010, T-015), a search for secrets in the browser bundle (T-021), and a red run against the previous version of a module (T-024).

#### 8.2.2 Implementation of the qualification plan

Every requirement cited by a task was given at least one acceptance criterion with a named test or command. Every test was seen failing before the change, except where the task stated it passes before (for example T-021 AC4, AC5, T-024 AC4).
- Requirements with verification method T are proven by tests in `tests/`. Since T-021, the page is tested in jsdom with a simulated `fetch`, and the routes with the app running.
- Those with method I or R are proven by commands that inspect the code or the configuration: T-001 V1, T-003 V1–V2, T-004 V5, T-005 V5–V6, T-007 V4, T-011 V3, T-012 V3, T-014 V4, T-015 V3; and, for the pages and routes not prerendered, T-020 V6, T-021 V6, T-022 V6, T-023 V6.
- IF-001 and IF-005 (method I) are also asserted by a test of the exact request object (T-014 AC1).
- No verification was waived.

#### 8.2.3 Validation of models

The AI model is an external service: the application cannot validate the model itself, only what it accepts from it. At the Baseline:
- **Every answer is validated** before use (IF-002, T-010): a strict schema, one entry per index, and five rules that tie each answer to the code checks. Answers that fail are `schema` or `rule`, and the requirement is NOT EVALUATED.
- **The request is fixed**: the system prompt the human partner reviewed, under a version number, and only the data IF-003 allows, at most 10 requirements per request (T-012, T-014, T-018).
- **The behaviour around the model** (refusal, cut response, failed call, invalid JSON) is tested with a simulated client (T-014), with recorded responses (T-011), and through the job with failing groups (T-018).
- **Not yet done:** the live test on reference requirements, which checks the quality of the verdicts and the limits `REVIEW_EFFORT` and `REVIEW_MAX_TOKENS` (spec § 8.8.6). It is the last development task of V1 and needs the explicit approval of the human partner (spec § 9).

#### 8.2.4 Requirements status log

Status: **Closed**, fully verified; **Open (partial)**, verified in part, completed by a later task; **Open**, not implemented.

| Requirement | Verification (task, method) | Justification acquired | Justification to acquire | Status |
|-------------|-----------------------------|------------------------|--------------------------|--------|
| FUN-001 | T-004, T-013, T | Template with columns A–D: generator and download tests (TR 6.1, 6.2) | none | Closed |
| FUN-002 | T-005, T-009, T-013, T-019, T-020, T | `validateUpload` rejects every rule of Table 7-1; `POST /reviews` answers a rejected file with 422 and starts no review, in the module and in the running app, V02 included with and without `Content-Length` | none | Closed |
| FUN-003 | T-005, T-019, T-023, T | First 500 violations and their total, IDs cut at 100 code points; the page lists them with code, row and column | none | Closed |
| FUN-004 | T-005, T-013, T | Rows empty in A–D ignored, merged empty rows ignored | none | Closed |
| FUN-005 | T-006, T | C1 tests | none | Closed |
| FUN-006 | T-006, T | C2 tests, 27 terms | none | Closed |
| FUN-007 | T-006, T-018, T | `forbiddenTerms` in order of first occurrence, returned in each result of the job | Page details and export: the terms are reported | Open (partial) |
| FUN-008 | T-006, T | C3 tests | none | Closed |
| FUN-009 | T-010, T | Only `PASS`, `FAIL`, and `N/A` where Table 7-3 allows it, are accepted | Live test: results obtained from the service | Open (partial) |
| FUN-010 | T-010, T | A finding is required exactly for each FAIL (rule 1) | Live test; page and export show it | Open (partial) |
| FUN-011 | T-010, T | Corrections of S1 required as pairs when S1 is FAIL (rule 2) | Page and export compose `<wrong> → <correct>` | Open (partial) |
| FUN-012 | T-010, T | A suggested text is required for every requirement with a FAIL (rule 4) | Page and export show it for RED and YELLOW only | Open (partial) |
| FUN-013 | T-010, T | At least two suggested texts when A3 is FAIL (rule 4) | Page and export add the `<ID>.<n> ` prefixes | Open (partial) |
| FUN-014 | T-010, T | Methods and rationale required when A8 or C3 is FAIL (rules 3, 5) | Live test; page and export show them | Open (partial) |
| FUN-015 | T-007, T | Score tests, rounding of halves | none | Closed |
| FUN-016 | T-007, T | Status tests at 59, 60, 84, 85, S1 | none | Closed |
| FUN-017 | T-007, T-018, T | NOT EVALUATED with no score; the job returns C1–C3 and the reason with it | Results table and export: C1–C3 still reported | Open (partial) |
| FUN-018 | T-018, T-019, T-022, T | Processed count from the job, served by `GET /reviews`, shown by the page, which asks every 1000 ms | none | Closed |
| FUN-019 | planned, T | none | Results table and details (T-025 and the next two tasks) | Open |
| FUN-020 | planned, T | none | Export | Open |
| FUN-021 | planned, T | none | Export | Open |
| FUN-022 | planned, T | none | Export | Open |
| FUN-023 | planned, T | none | Export | Open |
| FUN-024 | planned, T | The model that answered is kept with each stored verdict and each result (T-015, T-018) | Export | Open |
| FUN-025 | planned, T | none | Export | Open |
| FUN-026 | T-015, T-018, T | Key and lookup; the job sends no requirement found in memory to the AI service | none | Closed |
| FUN-027 | T-015, T-018, T-024, T | Only valid results stored; the job stores every valid result it receives, under the requested model; a transient Windows lock no longer loses them | none | Closed |
| FUN-028 | planned, T | none | Clear memory task | Open |
| FUN-029 | T-015, T | The memory survives a reload of the module, in a fixed file | none | Closed |
| FUN-058 | T-015, T | An unreadable file, or one entry of another form, reads as empty, and the next store replaces it | none | Closed |
| FUN-059 | T-018, T | The job continues and returns every result when the memory cannot be written | Results table: every result shown | Open (partial) |
| FUN-060 | T-021, T | The memory notice in section 3, before the picker's outcome | none | Closed |
| FUN-061 | T-019, T-023, T | A second upload during a review gets 409, also for two simultaneous uploads; the page shows the running review | End-to-end test: one review at a time through the running app | Open (partial) |
| FUN-062 | T-019, T-022, T | `GET /reviews` serves the running or last review; the page asks on load and shows progress or the end | Results table: the results of the last review shown; end-to-end test: the state shared across requests in the running app | Open (partial) |
| FUN-063 to FUN-068 | planned, T | none | Converter tasks | Open |
| FUN-069 | planned, T | none | Differences highlighted in the suggested requirement | Open |
| FUN-070 | planned, T | none | Clear memory task | Open |
| IF-001 | T-014, I | Exact request object: model `claude-opus-5-5`, `json_schema` output; only one module imports the SDK | none | Closed |
| IF-002 | T-010, T-014, T | Schema failures, wrong indexes, non-JSON and incomplete answers give no valid result | none | Closed |
| IF-003 | T-012, T-013, T-014, T | The request holds only index, ID, text, methods and C1–C3; column D never reaches it | none | Closed |
| IF-004 | T-018, T | 23 requirements sent as groups of 10, 10 and 3, in file order | none | Closed |
| IF-005 | T-014, I | Request carries the fallback beta and `fallbacks: "default"` | none | Closed |
| IF-006 | planned, T | `ANTHROPIC_API_KEY` read and trimmed from the environment (T-014 AC15–AC17) | Live test: the key is loaded from `.env.local` | Open (partial) |
| OPS-001 | T-001, T | Startup test against `npm start` | none | Closed |
| OPS-002 | T-019, T-020, T-021, T-023, T | Without a key: the app starts, the page shows the notice and how to set the key, a file is validated and its violations listed, a valid file gets 503 and no review starts, in the module and in the running app | none | Closed |
| OPS-003 | T-018, T | A failed group is NOT EVALUATED with reason `error`, and the next groups are sent | none | Closed |
| OPS-004 | planned, T | none | Clear memory task | Open |
| CFG-001 | T-015, I | `git check-ignore` lists `.env.local` and `data/verdict-memory.json` | none | Closed |
| DES-001 | T-001, I | `strict: true`; `tsc --noEmit` clean at every review | none | Closed |
| DES-002 | T-004, T-005, T-013, R | Generation and validation read `definition.ts`; the page reads its headers and version | Export and converter read it too | Open (partial) |
| DES-003 | T-007, R | Thresholds written once (V4) | none | Closed |
| DES-004 | T-014, I | Only `src/review/review-requirements.ts` mentions the SDK | none | Closed |
| DES-005 | T-012, I | System prompt in `src/review/prompt.ts` with `SYSTEM_PROMPT_VERSION` | none | Closed |
| DES-006 | T-011, T-014, T-019, T | Simulated AI tests; selection only when `REVIEWER_FAKE_AI` is exactly `1`, read at every call and every upload | none | Closed |
| DES-007 | T-001, T | Non-loopback connection refused | none | Closed |
| DES-008 | T-002, T-020, T | 7 `Host` tests, `/reviews` included | none | Closed |
| DES-009 | T-003, I | No script runs `next dev` | none | Closed |
| V1.1: FUN-030 to FUN-057, IF-007 to IF-010, OPS-005 to OPS-007, CFG-002, DES-010 to DES-018 | planned | none | V1.1 tasks, after V1 closes | Open |

IF-006 is partly met by T-014, which reads the key from the environment. No task cites it, so it counts among the 18 V1 requirements not yet implemented by a task in section 4. FUN-024 likewise is not implemented: T-015 and T-018 only keep the data it will need.

#### 8.2.5 Manufacturing process status log

Not applicable: the product is software and has no manufacturing processes.

### 8.3 Acceptance verification

Not applicable at this Baseline: acceptance of V1 is the end-to-end test with the simulated AI and the live test on reference requirements, the last tasks of the V1 plan in `docs/tasks/INDEX.md`.

## 9 Justification of System Technical Budgets and Margins

| Budget | Value | Justification |
|--------|-------|---------------|
| File size, V02 | 5 242 880 bytes | From the design: far above a file of 500 requirements, and checked before the file is read. The handler stops reading past it. |
| Body buffered by Next.js | 10 485 760 bytes, the default | Accepted by the human partner on 2026-12-01. Lowering it to 5 MB would cut an oversized body sent without `Content-Length`, which would then get V01 instead of V02. Removing `/reviews` from the proxy would mean repeating the `Host` check in the handlers. |
| Rows, V11 | 500 | From the design: bounds the cost and the time of one review. |
| Requirement length, V09 | 2000 code points | From the design: a requirement is one sentence or a few. |
| Total text, V12 | 10 000 000 characters in columns A–D | Decided by the human partner on 2026-11-22 after round 5 of the T-005 review. A legitimate file holds at most about 1 100 000 characters (margin about 9 times). |
| Violations reported, IDs | 500; 100 code points | Decided by the human partner (FUN-003): the engineer fixes the errors in few passes, and a crafted file cannot produce an unbounded answer. Code points, so the cut never splits a character. |
| Status thresholds | 60 and 85 | From the design, as a starting point to tune with use; defined once (DES-003). |
| Requirements per AI request | 10 | From the design (IF-004): bounds the size of a request and the number of requirements a failure affects. Built by T-018. |
| `max_tokens` of one AI request | 16 000 | Below the limit above which SDK 1.8.0 requires streaming (spec § 8.8.6). Whether 10 requirements at effort `high` fit is to be measured by the live test; if not, that group is NOT EVALUATED, never wrong. |
| Progress refresh | every 1000 ms after an answer | FUN-018 requires at most 2 s; one request in flight at a time. |
| Rename retries of the memory file | 10 retries, 50 ms apart | Decided by the human partner on 2026-12-14. Enough for a transient lock by a scanner; at most about 0.5 s of blocked server per group when the file stays locked, below the 2 s of FUN-018. |
| Test time limits of three validation tests | 60 000 and 120 000 ms | They cover building the fixture with exceljs; the limits on the measured call (500 and 1000 ms) are unchanged (spec § 8.10, T-009). |

**Residual risks, accepted for V1** (spec § 8.11, § 8.8.1, § 8.8.6). The application is local, and the engineer chooses the file and the environment, so these risks can only harm the engineer's own session.

| Risk | Measured cost | Recorded in the spec |
|------|---------------|---------|
| Highly compressed `.xlsx` (zip bomb) | not measured | 2026-11-19 |
| Merged range over a whole column | about 600 MB per column while loading, 7 KB file | 2026-11-22 |
| Hundreds of distinct IDs longer than 16 383 characters | about 2.3 s, 25 KB file | 2026-11-23 |
| One cell near the V12 limit | about 1.6 s and 324 MB short-lived, 36 KB file | 2026-11-23 |
| Headers from `ANTHROPIC_CUSTOM_HEADERS` other than the credential are still sent | They go only to `https://api.anthropic.com` and do not change the identity | 2026-11-26 |
| A foreign page makes the server buffer an upload before the `Origin` check | At most 10 MiB of memory per request; no AI call, no review | 2026-12-01 |
| Advisories in `unzipper`, `glob`, `archiver` and their users, dependencies of exceljs 4.4.0 | None reachable: the application does not use the streaming reader and writer of exceljs, where they are used | 2026-12-14 |

## 10 Justification of Constraints Imposed by the System Design

### 10.1 Design constraints on the production

For this product, production means building and packaging a release.

- Exact version pins: a review approves code against known library behaviour. The behaviour of exceljs on unusual files drove five review rounds of T-005, the behaviour of the Anthropic SDK three rounds of T-014, and the body handling of Next.js the route tests of T-020.
- `npm start` builds before serving: one command for the user (OPS-001), at the price of a build at every start.
- `npm.cmd` and `npx.cmd` on Windows: they run under any PowerShell execution policy, and the policy is not ours to change (TR NC-1).

### 10.2 System design constraints for operation

- Loopback only, fixed port 3000: the application must not be reachable from other computers (DES-007), and the `Host` and `Origin` checks need a known port (DES-008).
- No development server: it answers internal endpoints before the `Host` check (DES-009, TR PB-1).
- The key only from `ANTHROPIC_API_KEY`, and the host fixed: requirements are sent only to Anthropic, under the engineer's own key (spec § 8.8.6).
- The verdict memory in `data/` under the repository, excluded from git: it is the engineer's local data (CFG-001), easy to find and delete. The page advises closing it in other programs before a review (FUN-060).
- One review at a time, with its state in the server's memory: reloading the page never pays twice for the same requirements (FUN-061, FUN-062); stopping the application loses only what is not yet stored.

### 10.3 System design constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 10.4 System design constraints for maintainability

- One definition of the template (DES-002), of the thresholds (DES-003) and of the design tokens: the values most likely to change are changed in one place.
- One module imports the AI SDK (DES-004), behind one function: the AI service of V1.2 replaces one implementation.
- Versions of the prompt and of the checklist: a change to either is visible in the verdict memory key, so old verdicts are never mixed with new rules.
- Route logic in `src/server/`, separate from the route files: it is tested without a server, and the route tests with the app running stay few.
- Strict TypeScript (DES-001) and exact-value tests: a change that alters a result fails the suite.

## 11 Constituent Documents

### 11.1 Trade-off reports

| ID | Spec | Question | Alternatives | Traded off | Choice | Made by |
|----|------|----------|--------------|------------|--------|---------|
| TO-1 | V1 design § 7.1 | Stack | A: Python, FastAPI, server pages, openpyxl. B: TypeScript, Next.js, exceljs, Anthropic SDK. C: Python, Streamlit. | A is strong on Excel and Word but its interface must be redone for the shared web version. B is one language and the natural base for the shared version, with more initial structure. C is very fast to build but hard to evolve and to test. | B | Human partner |
| TO-2 | V1 design § 7.2 | Role of the AI | 1: a sequence driven by code, structured-output calls, one per group of requirements. 2: an agent that decides its own steps. | 1 is repeatable, verifiable, with predictable cost. 2 is flexible but costlier, less repeatable and harder to verify. | 1 | Claude, no objection from the human partner |
| TO-3 | V1 design § 7.3 | Input | A single template, or mapping the columns of any Excel file. | The template makes reading reliable and testable; mapping is more convenient for the user but adds ambiguity. Revised on 2026-12-13: the template stays the only format the review accepts, and the converter (TO-9) produces it from the engineer's file. | Single template | Human partner |
| TO-4 | ECSS documentation design | When the ECSS documents are updated | A: at every approved task. B: at the end of the version. C: at every task, all written by Codex. | A keeps documents aligned at a high cost per review. B costs nothing during development but gives no context while developing. C makes reviews lighter but the Test Report becomes self-certified. | Between A and B: every 7 approved development tasks and at the close of each version, with the owners of A | Human partner |
| TO-5 | V1.1 design § 6.1 | What "checking" traceability means | A: a formal check only. B: the formal check by code, then an AI judgment on each link, with proposals of right or missing parents. | A is deterministic and free, but cannot see a link to the wrong parent. B also finds wrong links and proposes corrections, at the cost of AI calls. | B | Human partner |
| TO-6 | V1.1 design § 6.1.1 | When a customer requirement is covered | A: one engineer requirement judged `DERIVED` is enough. B: in addition, the AI splits each parent into what it asks for and says which child covers each part. | A costs no extra call, but a parent asking for three things and covered for one shows as covered. B shows partial coverage, at about one call more per 10 parents. | B, with the rule that each thing a parent asks for is best covered by a separate child | Human partner |
| TO-7 | V1.1 design § 6.2 | How to read the customer's table | A: code only. B: AI only. C: hybrid, code extracts the text, the AI organises it, code checks every ID and text against the document. | A is free but fragile across layouts. B handles any layout but can skip or rewrite a requirement unnoticed. C lets no invented or rewritten text through, with more parts to build. | C | Human partner |
| TO-8 | V1.1 design § 6.3 | Version numbering | The local AI model as V1.1, or traceability as V1.1 and the local model as V1.2. | Point 1.1 of `project_goal` makes traceability the next version. | Traceability is V1.1, the local model V1.2 | Claude, no objection from the human partner |
| TO-9 | Page and converter design § 6.1 | Where the conversion runs | A: on the server, the page sends the file to `POST /convert` and the browser downloads the result. B: in the browser, without the server. Discarded: section 3 accepting the original file and converting it itself. | A reuses the checks of `/reviews` (`Origin`, 5 MB, `Host`) and the cell reading of the validation, keeps Excel reading in one place and is tested like the rest, at the cost of one more address to protect. B needs no new address, but puts exceljs (about 1 MB) in the page, needs a simulated browser for its tests, and reads files in two places that can behave differently. The discarded option mixes two steps the human partner wants separate. | A | Human partner |
| TO-10 | Page and converter design § 6.2 | What happens when a column title is not recognised | A: the converter stops, says which column is missing and lists the accepted titles. B: the page asks which column to use, with a menu. | A keeps the section simple; renaming a header costs seconds. B is more convenient, but is one more interface to design, build and test for a rare case. | A | Human partner |
| TO-11 | Page and converter design § 6.3 | When to build the converter | Inside V1, right after the page, or in a version of its own. | Inside V1, so the engineer can use V1 on the requirements files that exist. | Inside V1 | Human partner |
| TO-12 | README design § 6 | Form of the README | A: one README with Mermaid diagrams and collapsible sections. B: a README with hand-drawn SVG diagrams. C: a README plus an interactive demo on GitHub Pages. | A adapts to the dark theme and is updated as text, with the look limited to what GitHub draws. B has a free look but renders badly in the dark theme and is updated by hand. C has the most impact but is a new product feature, while V1 is not finished. | A | Claude, accepted by the human partner |

### 11.2 Requirements traceability matrix

TR entries refer to `docs/ecss/TR.md`: sections 4.1.1, 4.2.1 and 4.3.1 for the as-run results of each task, sections 6.1, 6.2 and 6.3 for the close-out of batches 1, 2 and 3.

| Requirement | Spec | Tasks | Test report entry | Status |
|-------------|------|-------|-------------------|--------|
| FUN-001 | V1 § 8.2 | T-004, T-013 | 4.1.1 T-004; 4.2.1 T-013; 6.2 | Closed |
| FUN-002 | V1 § 8.3, § 8.10, § 8.8.1 | T-005, T-009, T-013, T-019, T-020 | 4.1.1 T-005; 4.2.1 T-009, T-013; 4.3.1 T-019, T-020; 6.3 | Closed |
| FUN-003 | V1 § 8.3, § 8.8.1; page § 8.1.5 | T-005, T-019, T-023 | 4.1.1 T-005; 4.3.1 T-019, T-023; 6.3 | Closed |
| FUN-004 | V1 § 8.3 | T-005, T-013 | 4.1.1 T-005; 4.2.1 T-013; 6.2 | Closed |
| FUN-005 | V1 § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-006 | V1 § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-007 | V1 § 8.4 | T-006, T-018 | 4.1.1 T-006; 4.3.1 T-018; 6.3 | Open (partial) |
| FUN-008 | V1 § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-009 to FUN-014 | V1 § 8.4, § 8.6, § 8.8.4 | T-010 | 4.2.1 T-010; 6.2 | Open (partial) |
| FUN-015 | V1 § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| FUN-016 | V1 § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| FUN-017 | V1 § 8.5, § 8.8 | T-007, T-018 | 4.1.1 T-007; 4.3.1 T-018; 6.3 | Open (partial) |
| FUN-018 | V1 § 8.1, § 8.8.1; page § 8.1.2 | T-018, T-019, T-022 | 4.3.1 T-018, T-019, T-022; 6.3 | Closed |
| FUN-019 | V1 § 8.1; page § 8.1.3 | none yet (T-025 written) | none | Open |
| FUN-020 to FUN-025 | V1 § 8.7 | none yet | none | Open |
| FUN-026 | V1 § 8.8.3, § 8.8.1 | T-015, T-018 | 4.2.1 T-015; 4.3.1 T-018; 6.3 | Closed |
| FUN-027 | V1 § 8.8.3, § 8.8.1 | T-015, T-018, T-024 | 4.2.1 T-015; 4.3.1 T-018, T-024; 6.3 | Closed |
| FUN-028 | V1 § 8.8.3; page § 8.3 | none yet | none | Open |
| FUN-029 | V1 § 8.8.3 | T-015 | 4.2.1 T-015; 6.2 | Closed |
| FUN-058 | V1 § 8.8.3 | T-015 | 4.2.1 T-015; 6.2 | Closed |
| FUN-059 | V1 § 8.8.1 | T-018 | 4.3.1 T-018; 6.3 | Open (partial) |
| FUN-060 | V1 § 8.8.1; page § 8.1.2 | T-021 | 4.3.1 T-021; 6.3 | Closed |
| FUN-061 | V1 § 8.8.1; page § 8.1.2 | T-019, T-023 | 4.3.1 T-019, T-023; 6.3 | Open (partial) |
| FUN-062 | V1 § 8.8.1; page § 8.1.2 | T-019, T-022 | 4.3.1 T-019, T-022; 6.3 | Open (partial) |
| FUN-063 to FUN-070 | page § 8.1.3, § 8.2, § 8.3 | none yet | none | Open |
| IF-001 | V1 § 8.8, § 8.8.6 | T-014 | 4.2.1 T-014; 6.2 | Closed |
| IF-002 | V1 § 8.8, § 8.8.4 | T-010, T-014 | 4.2.1 T-010, T-014; 6.2 | Closed |
| IF-003 | V1 § 8.8 | T-012, T-013, T-014 | 4.2.1 T-012, T-013, T-014; 6.2 | Closed |
| IF-004 | V1 § 8.8 | T-018 | 4.3.1 T-018; 6.3 | Closed |
| IF-005 | V1 § 8.8, § 8.8.6 | T-014 | 4.2.1 T-014; 6.2 | Closed |
| IF-006 | V1 § 8.8 | none yet (partly met by T-014) | 6.2 | Open (partial) |
| OPS-001 | V1 § 8.1 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| OPS-002 | V1 § 8.8, § 8.8.1; page § 8.1.2 | T-019, T-020, T-021, T-023 | 4.3.1 T-019, T-020, T-021, T-023; 6.3 | Closed |
| OPS-003 | V1 § 8.8 | T-018 | 4.3.1 T-018; 6.3 | Closed |
| OPS-004 | V1 § 8.8.3; page § 8.3 | none yet | none | Open |
| CFG-001 | V1 § 8.8, § 8.8.3 | T-015 | 4.2.1 T-015; 4.2.2; 4.3.2; 6.2 | Closed |
| DES-001 | V1 § 7.1 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| DES-002 | V1 § 8.2 | T-004, T-005, T-013 | 4.1.1 T-004, T-005; 4.2.1 T-013; 6.2 | Open (partial) |
| DES-003 | V1 § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| DES-004 | V1 § 6, § 8.8, § 8.8.6 | T-014 | 4.2.1 T-014; 6.2 | Closed |
| DES-005 | V1 § 8.8 | T-012 | 4.2.1 T-012; 6.2 | Closed |
| DES-006 | V1 § 8.8, § 8.8.5, § 8.8.1 | T-011, T-014, T-019 | 4.2.1 T-011, T-014; 4.3.1 T-019; 6.3 | Closed |
| DES-007 | V1 § 8.8.2 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| DES-008 | V1 § 8.8.2 | T-002, T-020 | 4.1.1 T-002; 4.3.1 T-020; 6.3 | Closed |
| DES-009 | V1 § 8.10 | T-003 | 4.1.1 T-003; 6.1 | Closed |
| V1.1 requirements (45) | V1.1 design § 7 | none yet | none | Open |

"V1" is `docs/specs/2026-11-18-v1-requirements-reviewer-design.md`; "page" is `docs/specs/2026-12-13-v1-page-and-converter-design.md`.

### 11.3 Other constituent documents

| DRD item (K.2.1 <11>a) | Document in this project |
|------------------------|--------------------------|
| 3 Requirement justification file | The Justification column of `docs/ecss/TS.md` section 7 |
| 5 Verification control document | Section 8.2.4 |
| 6 Test report | `docs/ecss/TR.md` |
| 7 Review-of-design report | `docs/reviews/` |
| 8 Inspection report | `docs/reviews/` |
| 9 Verification report | `docs/reviews/` |

Lower-level DJFs (K.2.1 <11>b): Not applicable, the application has no lower-level products with their own DJF.
