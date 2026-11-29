# Design Justification File (DJF)

| | |
|---|---|
| Document | DJF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex K |
| Product | Requirements review application |
| Issue / Revision | 2 / 0 |
| Date | 2026-11-29 |
| Baseline | T-015 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: justification of T-001 to T-007, trade-offs of the two specs, requirements status log and traceability matrix |
| 2 / 0 | 2026-11-29 | T-015 | Documentation batch 2: justification of T-009 to T-015 (AI review library, verdict memory, `Traceability` column), trade-offs of the V1.1 design, status log and traceability matrix at T-015 |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- Trade-offs come from the Approaches section of each spec in `docs/specs/`.
- Verification evidence comes from `docs/ecss/TR.md` and the reviews in `docs/reviews/`.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This file justifies the design of the requirements review application at Baseline T-015, and shows how far it meets the TS. It covers:
- the fourteen development tasks of V1 approved so far: T-001 to T-007 (batch 1) and T-009 to T-015 (batch 2);
- the three specs approved so far: the V1 design and the ECSS documentation process (2026-11-18), and the V1.1 traceability design (2026-11-25).

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | `docs/ecss/TS.md`, issue 2 / revision 1 |
| AD-2 | `docs/ecss/DDF.md`, issue 2 / revision 0, Baseline T-015 |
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
- one Next.js process on `127.0.0.1:3000`, with a `Host` filter;
- a page with the template link, and the template route, now with four columns;
- library modules that the page cannot reach yet: `validateUpload` (TS Table 7-1), `runCodeChecks` (C1–C3), `scoreRequirement` (score and status), the AI review behind `reviewRequirements` (Claude, or a simulated AI for the tests), the validation of the AI response, and the verdict memory.

The review job that chains them, the results page and the export are still to be built.

## 4 Design Justification File Synthesis

| Item | State at Baseline T-015 |
|------|-------------------------|
| Requirements in the TS | 95: 50 of V1, 45 of V1.1 |
| V1 requirements implemented by an approved task | 36 |
| Closed: fully verified | 23 |
| Verified at unit level, open until a later task completes them | 13: FUN-002, FUN-003, FUN-007, FUN-009 to FUN-014, FUN-017, FUN-026, FUN-027, DES-002 |
| V1 requirements not implemented by a task | 14, IF-006 among them, partly met: section 8.2.4 |
| V1.1 requirements | 45, designed; their tasks follow the close of V1 |
| Tests in the suite | 254, all passing in the fresh run of 2026-11-29 (TR section 4.2.2) |
| Accepted residual risks | 5: four from the reading of `.xlsx` files, one from the environment headers of the SDK (section 9) |
| Open deviations | none |

The design choices hold under verification: no task of batch 2 needed a change of architecture. The changes of design during batch 2 came from two sources.

Decisions of the human partner:
- one template serves every version, so column D `Traceability` joined V1 (TS revision 1/7);
- a requirement whose AI answer breaks a rule is NOT EVALUATED alone, while the rest of its group keeps its results (spec § 8.8.4);
- the ECSS clauses included in the system prompt, and the prompt text itself (spec § 8.8);
- automatic tests never call the real AI service (spec § 9);
- the three decisions on the verdict memory: folder `data/`, an unreadable file read as empty (FUN-058), the requested model in the key (TS revision 2/1).

Corrections found in review or by Codex:
- the suite must pass when the computer runs no other heavy work (spec § 8.10, after the two BLOCKED revisions of T-009);
- the C1–C3 results are part of what the AI receives (spec § 8.8, after the BLOCKED revision of T-012);
- the hardening of the credential sent to the AI service (spec § 8.8.6, two `CHANGES REQUIRED` rounds and one BLOCKED revision of T-014).

## 5 Justification of the Functional Architecture

| Choice | Justification | Source |
|--------|---------------|--------|
| The score and the status are computed by code (F5), separate from the AI review (F6) | Anti-goal of the design: a score invented by the AI. The score comes from single checks, each visible and tied to a clause. F5 receives the AI results as data and never calls the AI. | Spec § 5, § 8.5; FUN-015 |
| The code checks (F4) are deterministic and separate from the AI checks | The same text always gives the same C1–C3. C1 does not check singularity, which only A3 judges, so a defect is not counted twice. | Spec § 8.4 |
| The file is validated (F3) before any check, as a function independent of the page | An invalid file gives wrong results or wastes AI cost (FUN-002). A pure function on bytes can be tested exhaustively, including hostile files, without a server. | Spec § 8.3, § 8.10 |
| The template is generated from one definition (F2.1) shared with the validation | One input format; adding a column is one change (DES-002). Column D was added by changing the definition only, and the validation followed (T-013). | Spec § 8.2 |
| Column D `Traceability` is read, checked for V12 and the empty-row rule, and never returned or sent to the AI | One template for V1 and V1.1, decided by the human partner. V1 does not use the column, so sending it would only add cost and expose data (IF-003). | Spec § 8.2; V1.1 design § 7.2 |
| The `Host` filter (F1.3) runs before every route | A web page can reach a local server through the browser after DNS rebinding; the loopback interface alone does not stop it. With no matcher, the proxy covers every path, static assets included (checked in the T-002 review). | Spec § 8.8.2; DES-008 |
| A requirement without AI results is NOT EVALUATED, never GREEN | Anti-goal: a requirement skipped silently. "All green" means every requirement is GREEN. | Spec § 8.5; FUN-017 |
| Every AI call goes through one function, `reviewRequirements`, that never throws and returns one outcome per requirement | V1.2 replaces the AI service by replacing one implementation (DES-004). The review job never has to tell a thrown error from a result: every failure is an outcome (`error`, `refusal`, `schema`, `rule`). | Spec § 8.8, § 8.8.5 |
| The AI answers by `index`, not by ID, and the code validates every answer against a strict schema and five rules | An ID can be long and mistyped by the model. A schema alone cannot express "a finding exactly when FAIL" or "A8 is N/A exactly when C3 is FAIL"; the rules can, and an answer that breaks them never reaches the score (IF-002). | Spec § 8.8.4 |
| A rule broken by one requirement rejects that requirement only; a schema failure or a wrong set of indexes rejects the group | Decided by the human partner: one bad entry should not cost the other nine results. A broken schema or a missing entry means the answer cannot be matched to the requirements at all. | Spec § 8.8.4 |
| The AI writes the corrections of S1 as pairs, and the suggested requirements as a list; the app composes `wrong → correct` and the `<ID>.<n>` prefixes | The model writes data, the code writes presentation. Prefixes and arrows are then always well formed (FUN-011, FUN-013). | Spec § 8.8.4 |
| A simulated AI with recorded responses, selected only by `REVIEWER_FAKE_AI=1`, goes through the same validation as real answers | Tests run without cost and without network (DES-006). Recordings that do not fit the code checks fail exactly as a real answer would. | Spec § 8.8.5 |
| The verdict memory key holds the text, the sorted methods, the checklist version, the requested model and the prompt version, not the ID | Unchanged requirements keep their verdict at no cost (FUN-026). Renaming a requirement does not re-evaluate it. A change of prompt, checklist or model changes every key, which clears the memory without a special step. The requested model is in the key so that a verdict from the fallback model is reused, as decided by the human partner. | Spec § 8.8.3 |
| Only valid AI results enter the memory; an unreadable memory file is an empty memory | A failure is retried at the next review (FUN-027). A damaged file costs a re-evaluation, never a stopped review (FUN-058, decided by the human partner). | Spec § 8.8.3 |

## 6 Justification of the Physical Architecture

The stack (TypeScript, Next.js, exceljs) was chosen by the human partner among three approaches (section 11.1, TO-1).

**Reused products (COTS).**

| Product | Version | Justification | Known issues |
|---------|---------|---------------|--------------|
| Next.js | 16.4.6 | Chosen stack; App Router and the proxy give one place for the `Host` check | The development server bypasses the proxy for internal endpoints (TR PB-1): not used, DES-009. `next build` can run out of memory on a computer with little free memory (TR PB-9) |
| React | 19.3.1 | Required by Next.js 16 | none |
| exceljs | 4.4.0 | Latest published version; reads and writes `.xlsx` without native code | Rebuilds rich text on every read, does not cap row numbers, creates cells on `getCell`: handled in `validate.ts` (TR NC-4 to NC-8). Merged whole-column ranges and compressed files cost memory while loading (accepted, section 9). Depends on `uuid` < 11.1.1 (moderate advisory), not reachable (TR PB-2) |
| zod | 4.6.7 | Expresses the response schema once, for the validation and for the structured output format sent to the API; the Anthropic SDK accepts it | none |
| @anthropic-ai/sdk | 1.8.0 | Newest release published at least two weeks before T-014; has the refusal fallback, effort, and the zod schema conversion | Falls back to other local credentials and hosts without explicit options (TR NC-12); applies `ANTHROPIC_CUSTOM_HEADERS` after its own credential (TR NC-13). Both closed by explicit options and per-request headers (spec § 8.8.6) |
| TypeScript | 6.0.3 | Strict mode (DES-001). Version 7.x is a native compiler that Next.js 16 is not known to support | none |
| Vitest | 5.1.1 | Test runner for TypeScript without a build step | none |
| Node.js, npm | 24, 11 | Environment EN-1 of the TS | Under PowerShell's `Restricted` policy only `npm.cmd` and `npx.cmd` run (TR NC-1) |
| Anthropic Messages API, `claude-opus-5-5` | beta `server-side-fallback-2026-07-01` | Model chosen in the design (IF-001); structured outputs give a parseable answer; the server-side fallback retries a refusal on another model (IF-005) | A response cut at `max_tokens` is unusable; the limit is checked by the live test planned at the end of V1 |

All versions are pinned exactly, so that a review result stays valid for the code it reviewed.

**Placement of modules.**
- `src/template/` holds what depends on the template format: definition, generation, validation.
- `src/checks/` holds the deterministic evaluation: code checks, score. `score.ts` also defines the type of the AI results, so that the AI review produces the type the score consumes, and not the reverse.
- `src/review/` holds everything about the AI review: the interface types, the prompt, the response validation, the simulated AI, the Claude implementation and the verdict memory.

**Credential and host of the AI service.** The Claude client always receives the key from `ANTHROPIC_API_KEY` and the host `https://api.anthropic.com`, and every request carries the credential as per-request headers.
- Without these options, SDK 1.8.0 would use other local credentials, or another host from a profile. Requirements would then leave under another identity, or for another server (T-014 rounds 1–3).
- Per-request headers are the last source the SDK applies, so they replace a credential from `ANTHROPIC_CUSTOM_HEADERS` whatever its letter case. `defaultHeaders` would not: the SDK merges them with the environment headers, and a second spelling of the same name can stay after ours (T-014, BLOCKED revision 3).

## 7 Development Activities and Synthesis of Development Results

| Task | Inputs | Results | Synthesis |
|------|--------|---------|-----------|
| T-001 | Spec § 6, § 8.1, § 8.8.2, § 8.10; DES-001, OPS-001, DES-007 | Next.js skeleton, page with the heading, `start` and `test` scripts, startup tests against the real `npm start` | BLOCKED once on PowerShell's execution policy, then one `CHANGES REQUIRED` round: the tests could pass against a server they had not started. Fixed and approved. |
| T-002 | Spec § 8.8.2; DES-008 | `src/proxy.ts`; 6 tests | Approved at the first review. The security review found that `next dev` bypasses the proxy: spec revised, DES-009 added. |
| T-003 | Spec § 8.10 (revised); DES-009 | `dev` script removed from `package.json` | Approved at the first review. |
| T-004 | Spec § 8.2, § 8.10; FUN-001, DES-002 | `definition.ts`, `generate.ts`, `/template` route, link in the page; exceljs 4.4.0 added | Approved at the first review. |
| T-005 | Spec § 8.3, § 8.10, § 8.11; FUN-002, FUN-003, FUN-004 | `validate.ts`, rules V01–V12; 59 tests | BLOCKED once on a wrong test count in the task, then five `CHANGES REQUIRED` rounds, all on hostile files that cost memory or time, or made the function throw. Each round revised the task; the last added rule V12, decided by the human partner. Approved at the sixth review. |
| T-006 | Spec § 8.4; FUN-005 to FUN-008 | `code-checks.ts`; 57 tests | Approved at the first review. After the review the human partner confirmed that British spellings (`optimise`) are not forbidden terms; the code already behaves so. |
| T-007 | Spec § 8.5, § 8.10; FUN-015, FUN-016, FUN-017, DES-003 | `score.ts`; 20 tests | Approved at the first review. |
| T-009 | TR batch 1 PB-5; spec § 8.10; FUN-002 | Time limits of three validation tests raised to 60 000 and 120 000 ms; no fixture or assertion changed | BLOCKED twice: in each revision a precondition on a timing result was narrower than the defect it described. The spec now requires the suite to pass on an otherwise idle computer. Approved at the first review of revision 3. Closes PB-5. |
| T-010 | Spec § 8.8.4; IF-002, rules of FUN-009 to FUN-014 | `response.ts`; zod 4.6.7 added; 48 tests | Approved at the first review. A differential check against an independent prototype on 60 000 random responses found no difference. |
| T-011 | Spec § 8.8.5; DES-006 | `reviewer.ts`, `fake.ts`; 12 tests | Approved at the first review. Differential check on 40 000 random groups: no difference. |
| T-012 | Spec § 8.8; DES-005, IF-003 | `prompt.ts`: the system prompt reviewed by the human partner, its version, the request message; 5 tests | BLOCKED once: one line of the spec still said that the AI receives only ID, text and method, against IF-003. Claude corrected the spec; the task was unchanged. Approved at the first review of revision 2. |
| T-013 | Spec § 8.2, § 8.3; V1.1 design § 7.2; FUN-001, FUN-002, FUN-004, IF-003 | Column D `Traceability` in the definition, the generator and the validation; 7 new tests, 2 updated | Approved at the first review. |
| T-014 | Spec § 8.8, § 8.8.5, § 8.8.6; IF-001, IF-003, IF-005, DES-004, DES-006 | `review-requirements.ts`; SDK 1.8.0 added; 18 tests | Two `CHANGES REQUIRED` rounds, both from the security review, on the credential the SDK would send. Then one BLOCKED revision, where Codex showed that the fix proposed in review rested on a wrong premise. Approved at the fourth round, revision 4. |
| T-015 | Spec § 8.8.3; FUN-026, FUN-027, FUN-029, FUN-058, CFG-001 | `verdict-memory.ts`, `CHECKLIST_VERSION`, `.gitignore` entries; 15 tests | Approved at the first review. A mutation run on 9 mutants of the module: each was caught by the expected test. |

Batch 1 showed one pattern: the costly rounds came from untrusted `.xlsx` files read through exceljs. Batch 2 shows another: the costly rounds came from the behaviour of a third-party SDK on the local environment (T-014), and from preconditions on timing results (T-009). In both cases the gap was in the task or in the spec, not in the implementation. In T-014 revision 3 the implementation, through Codex's BLOCKED report, corrected the spec.

## 8 Verification Activities and Synthesis of Results

### 8.1 Verification plan

Not applicable as a document: the verification approach is the pipeline in `.claude/CLAUDE.md`. Each task defines its acceptance criteria and verification commands, and Claude verifies each task independently in review.

### 8.2 Qualification verification and synthesis of results

#### 8.2.1 Qualification evidence

The evidence is in the TR:
- section 4.1, batch 1: the runs of the seven approving reviews, and the fresh run of 2026-11-24 (149 tests);
- section 4.2, batch 2: the runs of the seven approving reviews, and the fresh run of 2026-11-29 (254 tests).

The reviews in `docs/reviews/` add independent checks: mutation runs (T-001, T-015), raw HTTP requests (T-002), timings of hostile files (T-005), differential comparisons with prototypes (T-006, T-007, T-010, T-011), offline probes of the SDK's headers with a stubbed `fetch` (T-014), and probes of `__proto__` keys (T-010, T-015).

#### 8.2.2 Implementation of the qualification plan

Every requirement cited by a task was given at least one acceptance criterion with a named test or command, and every test was seen failing before the change.
- Requirements with verification method T are proven by tests in `tests/`.
- Those with method I or R are proven by commands that inspect the code or the configuration: T-001 V1, T-003 V1–V2, T-004 V5, T-005 V5–V6, T-007 V4, T-011 V3, T-012 V3, T-014 V4, T-015 V3.
- IF-001 and IF-005 (method I) are also asserted by a test of the exact request object (T-014 AC1).
- No verification was waived.

#### 8.2.3 Validation of models

The AI model is an external service: the application cannot validate the model itself, only what it accepts from it. At the Baseline:
- **Every answer is validated** before use (IF-002, T-010): a strict schema, one entry per index, and five rules that tie each answer to the code checks. Answers that fail are `schema` or `rule`, and the requirement is NOT EVALUATED.
- **The request is fixed**: the system prompt the human partner reviewed, under a version number, and only the data IF-003 allows (T-012, T-014).
- **The behaviour around the model** (refusal, cut response, failed call, invalid JSON) is tested with a simulated client (T-014) and with recorded responses (T-011).
- **Not yet done:** the live test on reference requirements, which checks the quality of the verdicts and the limits `REVIEW_EFFORT` and `REVIEW_MAX_TOKENS` (spec § 8.8.6). It is the last development task of V1 and needs the explicit approval of the human partner (spec § 9).

#### 8.2.4 Requirements status log

Status: **Closed**, fully verified; **Open (partial)**, verified at unit level, completed by a later task; **Open**, not implemented.

| Requirement | Verification (task, method) | Justification acquired | Justification to acquire | Status |
|-------------|-----------------------------|------------------------|--------------------------|--------|
| FUN-001 | T-004, T-013, T | Template with columns A–D: generator and download tests (TR 6.1, 6.2) | none | Closed |
| FUN-002 | T-005, T-009, T-013, T | `validateUpload` rejects every rule of Table 7-1, column D included | Upload route: a rejected file never reaches the AI service | Open (partial) |
| FUN-003 | T-005, T | `validateUpload` returns every violation with code, row, column | Page: the list is shown | Open (partial) |
| FUN-004 | T-005, T-013, T | Rows empty in A–D ignored, merged empty rows ignored | none | Closed |
| FUN-005 | T-006, T | C1 tests | none | Closed |
| FUN-006 | T-006, T | C2 tests, 27 terms | none | Closed |
| FUN-007 | T-006, T | `forbiddenTerms` in order of first occurrence | Page and export: the terms are reported | Open (partial) |
| FUN-008 | T-006, T | C3 tests | none | Closed |
| FUN-009 | T-010, T | Only `PASS`, `FAIL`, and `N/A` where Table 7-3 allows it, are accepted | Live test: results obtained from the service | Open (partial) |
| FUN-010 | T-010, T | A finding is required exactly for each FAIL (rule 1) | Live test; page and export show it | Open (partial) |
| FUN-011 | T-010, T | Corrections of S1 required as pairs when S1 is FAIL (rule 2) | Page and export compose `<wrong> → <correct>` | Open (partial) |
| FUN-012 | T-010, T | A suggested text is required for every requirement with a FAIL (rule 4) | Page and export show it for RED and YELLOW only | Open (partial) |
| FUN-013 | T-010, T | At least two suggested texts when A3 is FAIL (rule 4) | Page and export add the `<ID>.<n> ` prefixes | Open (partial) |
| FUN-014 | T-010, T | Methods and rationale required when A8 or C3 is FAIL (rules 3, 5) | Live test; page and export show them | Open (partial) |
| FUN-015 | T-007, T | Score tests, rounding of halves | none | Closed |
| FUN-016 | T-007, T | Status tests at 59, 60, 84, 85, S1 | none | Closed |
| FUN-017 | T-007, T | NOT EVALUATED with no score | Page and export: C1–C3 still reported | Open (partial) |
| FUN-018 | planned, T | none | Review job | Open |
| FUN-019 | planned, T | none | Results page | Open |
| FUN-020 | planned, T | none | Export | Open |
| FUN-021 | planned, T | none | Export | Open |
| FUN-022 | planned, T | none | Export | Open |
| FUN-023 | planned, T | none | Export | Open |
| FUN-024 | planned, T | The model that answered is kept with each stored verdict (T-015) | Export | Open |
| FUN-025 | planned, T | none | Export | Open |
| FUN-026 | T-015, T | Key and lookup: same key → stored result; ID, versions and model handled as the TS states | Review job: a requirement found in memory is not sent to the AI service | Open (partial) |
| FUN-027 | T-015, T | Only valid results are stored | Review job: every valid result received is stored | Open (partial) |
| FUN-028 | planned, T | none | Results page | Open |
| FUN-029 | T-015, T | The memory survives a reload of the module, in a fixed file | none | Closed |
| FUN-058 | T-015, T | An unreadable file, or one entry of another form, reads as empty, and the next store replaces it | none | Closed |
| IF-001 | T-014, I | Exact request object: model `claude-opus-5-5`, `json_schema` output; only one module imports the SDK | none | Closed |
| IF-002 | T-010, T-014, T | Schema failures, wrong indexes, non-JSON and incomplete answers give no valid result | none | Closed |
| IF-003 | T-012, T-013, T-014, T | The request holds only index, ID, text, methods and C1–C3; column D never reaches it | none | Closed |
| IF-004 | planned, T | none | Review job | Open |
| IF-005 | T-014, I | Request carries the fallback beta and `fallbacks: "default"` | none | Closed |
| IF-006 | planned, T | `ANTHROPIC_API_KEY` read and trimmed from the environment (T-014 AC15–AC17) | Live test: the key is loaded from `.env.local` | Open (partial) |
| OPS-001 | T-001, T | Startup test against `npm start` | none | Closed |
| OPS-002 | planned, T | none | Results page | Open |
| OPS-003 | planned, T | none | Review job | Open |
| OPS-004 | planned, T | none | Results page | Open |
| CFG-001 | T-015, I | `git check-ignore` lists `.env.local` and `data/verdict-memory.json` | none | Closed |
| DES-001 | T-001, I | `strict: true`; `tsc --noEmit` clean at every review | none | Closed |
| DES-002 | T-004, T-005, T-013, R | Generation and validation read `definition.ts` | Export reads it too | Open (partial) |
| DES-003 | T-007, R | Thresholds written once (V4) | none | Closed |
| DES-004 | T-014, I | Only `src/review/review-requirements.ts` mentions the SDK | none | Closed |
| DES-005 | T-012, I | System prompt in `src/review/prompt.ts` with `SYSTEM_PROMPT_VERSION` | none | Closed |
| DES-006 | T-011, T-014, T | Simulated AI tests; selection only when `REVIEWER_FAKE_AI` is exactly `1`, read at every call | none | Closed |
| DES-007 | T-001, T | Non-loopback connection refused | none | Closed |
| DES-008 | T-002, T | 6 `Host` tests | none | Closed |
| DES-009 | T-003, I | No script runs `next dev` | none | Closed |
| V1.1: FUN-030 to FUN-057, IF-007 to IF-010, OPS-005 to OPS-007, CFG-002, DES-010 to DES-018 | planned | none | V1.1 tasks, after V1 closes | Open |

IF-006 is partly met by T-014, which reads the key from the environment. T-014 does not cite it, so it counts among the 14 V1 requirements not yet implemented by a task in section 4. FUN-024 likewise is not implemented: T-015 only keeps the data it will need.

#### 8.2.5 Manufacturing process status log

Not applicable: the product is software and has no manufacturing processes.

### 8.3 Acceptance verification

Not applicable at this Baseline: acceptance of V1 is the end-to-end test with the simulated AI and the live test on reference requirements, the last tasks of the V1 plan in `docs/tasks/INDEX.md`.

## 9 Justification of System Technical Budgets and Margins

| Budget | Value | Justification |
|--------|-------|---------------|
| File size, V02 | 5 242 880 bytes | From the design: far above a file of 500 requirements, and checked before the file is read. |
| Rows, V11 | 500 | From the design: bounds the cost and the time of one review. |
| Requirement length, V09 | 2000 code points | From the design: a requirement is one sentence or a few. |
| Total text, V12 | 10 000 000 characters in columns A–D | Decided by the human partner on 2026-11-22 after round 5 of the T-005 review, extended to column D with the template change. A legitimate file holds at most about 1 100 000 characters (margin about 9 times). The limit bounds every operation of the validation whose cost grows with the length of a text, whatever form the file stores it in (TR NC-8). |
| Status thresholds | 60 and 85 | From the design, as a starting point to tune with use; defined once (DES-003). |
| Requirements per AI request | 10 | From the design (IF-004): bounds the size of a request and the number of requirements a failure affects. Not built yet. |
| `max_tokens` of one AI request | 16 000 | Below the limit above which SDK 1.8.0 requires streaming (spec § 8.8.6). Whether 10 requirements at effort `high` fit is to be measured by the live test; if not, that group is NOT EVALUATED, never wrong. |
| Test time limits of three validation tests | 60 000 and 120 000 ms | They cover building the fixture with exceljs, which grows with the load of the computer; the limits on the measured call (500 and 1000 ms) are unchanged and still detect the costs found in T-005 (spec § 8.10, T-009). |

**Residual risks, accepted for V1** (spec § 8.11, § 8.8.6). The application is local, and the engineer chooses the file and the environment, so these risks can only harm the engineer's own session.

| Risk | Measured cost | Recorded in the spec |
|------|---------------|---------|
| Highly compressed `.xlsx` (zip bomb) | not measured | 2026-11-19 |
| Merged range over a whole column | about 600 MB per column while loading, 7 KB file | 2026-11-22 |
| Hundreds of distinct IDs longer than 16 383 characters | about 2.3 s, 25 KB file | 2026-11-23 |
| One cell near the V12 limit | about 1.6 s and 324 MB short-lived, 36 KB file | 2026-11-23 |
| Headers from `ANTHROPIC_CUSTOM_HEADERS` other than the credential are still sent | They go only to `https://api.anthropic.com` and do not change the identity | 2026-11-26 |

## 10 Justification of Constraints Imposed by the System Design

### 10.1 Design constraints on the production

For this product, production means building and packaging a release.

- Exact version pins: a review approves code against known library behaviour. The behaviour of exceljs on unusual files drove five review rounds of T-005, and the behaviour of the Anthropic SDK on the environment drove three rounds of T-014.
- `npm start` builds before serving: one command for the user (OPS-001), at the price of a build at every start.
- `npm.cmd` and `npx.cmd` on Windows: they run under any PowerShell execution policy, and the policy is not ours to change (TR NC-1).

### 10.2 System design constraints for operation

- Loopback only, fixed port 3000: the application must not be reachable from other computers (DES-007), and the `Host` check needs a known port (DES-008).
- No development server: it answers internal endpoints before the `Host` check (DES-009, TR PB-1).
- The key only from `ANTHROPIC_API_KEY`, and the host fixed: requirements are sent only to Anthropic, under the engineer's own key (spec § 8.8.6).
- The verdict memory in `data/` under the repository, excluded from git: it is the engineer's local data (CFG-001), easy to find and delete.

### 10.3 System design constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 10.4 System design constraints for maintainability

- One definition of the template (DES-002) and of the thresholds (DES-003): the values most likely to change are changed in one place.
- One module imports the AI SDK (DES-004), behind one function: the AI service of V1.2 replaces one implementation.
- Versions of the prompt and of the checklist: a change to either is visible in the verdict memory key, so old verdicts are never mixed with new rules.
- Strict TypeScript (DES-001) and exact-value tests: a change that alters a result fails the suite.

## 11 Constituent Documents

### 11.1 Trade-off reports

| ID | Spec | Question | Alternatives | Traded off | Choice | Made by |
|----|------|----------|--------------|------------|--------|---------|
| TO-1 | V1 design § 7.1 | Stack | A: Python, FastAPI, server pages, openpyxl. B: TypeScript, Next.js, exceljs, Anthropic SDK. C: Python, Streamlit. | A is strong on Excel and Word but its interface must be redone for the shared web version. B is one language and the natural base for the shared version, with more initial structure. C is very fast to build but hard to evolve and to test. | B | Human partner |
| TO-2 | V1 design § 7.2 | Role of the AI | 1: a sequence driven by code, structured-output calls, one per group of requirements. 2: an agent that decides its own steps. | 1 is repeatable, verifiable, with predictable cost. 2 is flexible but costlier, less repeatable and harder to verify. | 1 | Claude, no objection from the human partner |
| TO-3 | V1 design § 7.3 | Input | A single template, or mapping the columns of any Excel file. | The template makes reading reliable and testable; mapping is more convenient for the user but adds ambiguity. | Single template | Human partner |
| TO-4 | ECSS documentation design | When the ECSS documents are updated | A: at every approved task. B: at the end of the version. C: at every task, all written by Codex. | A keeps documents aligned at a high cost per review. B costs nothing during development but rebuilds the documents afterwards and gives no context while developing. C makes reviews lighter but the Test Report becomes self-certified and Codex would describe design decisions it did not make. | Between A and B: every 7 approved development tasks and at the close of each version, with the owners of A | Human partner |
| TO-5 | V1.1 design § 6.1 | What "checking" traceability means | A: a formal check only (cited parent IDs exist, coverage from the column). B: the formal check by code, then an AI judgment on each link, with proposals of right or missing parents. | A is deterministic and free, but cannot see a link to the wrong parent. B also finds wrong links and proposes corrections, at the cost of AI calls. | B | Human partner |
| TO-6 | V1.1 design § 6.1.1 | When a customer requirement is covered | A: one engineer requirement judged `DERIVED` is enough. B: in addition, the AI splits each parent into what it asks for and says which child covers each part. | A costs no extra call, but a parent asking for three things and covered for one shows as covered. B shows partial coverage and draws the candidates for uncovered parents from a judgment on the parent, at about one call more per 10 parents. | B, with the rule that each thing a parent asks for is best covered by a separate child | Human partner |
| TO-7 | V1.1 design § 6.2 | How to read the customer's table | A: code only (text extraction, rows starting with an ID). B: AI only (the document goes to the AI, which returns ID and text). C: hybrid (code extracts the text, the AI organises it into ID and text, code checks every ID and text against the document). | A is free and repeatable but fragile across customer layouts. B handles any layout but can skip or rewrite a requirement unnoticed. C handles different layouts and lets no invented or rewritten text through, with more parts to build; a skipped requirement is seen only by the user, in the list to confirm. | C | Human partner |
| TO-8 | V1.1 design § 6.3 | Version numbering | The local AI model as V1.1 (V1 design), or traceability as V1.1 and the local model as V1.2. | Point 1.1 of `project_goal` makes traceability the next version. | Traceability is V1.1, the local model V1.2 | Claude, no objection from the human partner |

### 11.2 Requirements traceability matrix

TR entries refer to `docs/ecss/TR.md`: sections 4.1.1 and 4.2.1 for the as-run results of each task, sections 6.1 and 6.2 for the close-out of batches 1 and 2.

| Requirement | Spec (V1 design) | Tasks | Test report entry | Status |
|-------------|------------------|-------|-------------------|--------|
| FUN-001 | § 8.2 | T-004, T-013 | 4.1.1 T-004; 4.2.1 T-013; 6.2 | Closed |
| FUN-002 | § 8.3, § 8.10 | T-005, T-009, T-013 | 4.1.1 T-005; 4.2.1 T-009, T-013; 6.2 | Open (partial) |
| FUN-003 | § 8.3 | T-005 | 4.1.1 T-005; 6.1 | Open (partial) |
| FUN-004 | § 8.3 | T-005, T-013 | 4.1.1 T-005; 4.2.1 T-013; 6.2 | Closed |
| FUN-005 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-006 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-007 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Open (partial) |
| FUN-008 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-009 to FUN-014 | § 8.4, § 8.6, § 8.8.4 | T-010 | 4.2.1 T-010; 6.2 | Open (partial) |
| FUN-015 | § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| FUN-016 | § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| FUN-017 | § 8.5, § 8.8 | T-007 | 4.1.1 T-007; 6.1 | Open (partial) |
| FUN-018 to FUN-025 | § 8.1, § 8.7, § 8.8.1 | none yet | none | Open |
| FUN-026 | § 8.8.3 | T-015 | 4.2.1 T-015; 6.2 | Open (partial) |
| FUN-027 | § 8.8.3 | T-015 | 4.2.1 T-015; 6.2 | Open (partial) |
| FUN-028 | § 8.8.3 | none yet | none | Open |
| FUN-029 | § 8.8.3 | T-015 | 4.2.1 T-015; 6.2 | Closed |
| FUN-058 | § 8.8.3 | T-015 | 4.2.1 T-015; 6.2 | Closed |
| IF-001 | § 8.8, § 8.8.6 | T-014 | 4.2.1 T-014; 6.2 | Closed |
| IF-002 | § 8.8, § 8.8.4 | T-010, T-014 | 4.2.1 T-010, T-014; 6.2 | Closed |
| IF-003 | § 8.8 | T-012, T-013, T-014 | 4.2.1 T-012, T-013, T-014; 6.2 | Closed |
| IF-004 | § 8.8 | none yet | none | Open |
| IF-005 | § 8.8, § 8.8.6 | T-014 | 4.2.1 T-014; 6.2 | Closed |
| IF-006 | § 8.8 | none yet (partly met by T-014) | 6.2 | Open (partial) |
| OPS-001 | § 8.1 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| OPS-002 to OPS-004 | § 8.8, § 8.8.1, § 8.8.3 | none yet | none | Open |
| CFG-001 | § 8.8, § 8.8.3 | T-015 | 4.2.1 T-015; 4.2.2; 6.2 | Closed |
| DES-001 | § 7.1 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| DES-002 | § 8.2 | T-004, T-005, T-013 | 4.1.1 T-004, T-005; 4.2.1 T-013; 6.2 | Open (partial) |
| DES-003 | § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| DES-004 | § 6, § 8.8, § 8.8.6 | T-014 | 4.2.1 T-014; 6.2 | Closed |
| DES-005 | § 8.8 | T-012 | 4.2.1 T-012; 6.2 | Closed |
| DES-006 | § 8.8, § 8.8.5 | T-011, T-014 | 4.2.1 T-011, T-014; 6.2 | Closed |
| DES-007 | § 8.8.2 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| DES-008 | § 8.8.2 | T-002 | 4.1.1 T-002; 6.1 | Closed |
| DES-009 | § 8.10 | T-003 | 4.1.1 T-003; 6.1 | Closed |
| V1.1 requirements (45) | V1.1 design § 7 | none yet | none | Open |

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
