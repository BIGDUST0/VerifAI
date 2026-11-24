# Design Justification File (DJF)

| | |
|---|---|
| Document | DJF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex K |
| Product | Requirements review application |
| Issue / Revision | 1 / 0 |
| Date | 2026-11-24 |
| Baseline | T-007 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Documentation batch 1: justification of T-001 to T-007, trade-offs of the two specs, requirements status log and traceability matrix |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- Trade-offs come from the Approaches section of each spec in `docs/specs/`.
- Verification evidence comes from `docs/ecss/TR.md` and the reviews in `docs/reviews/`.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This file justifies the design of the requirements review application at Baseline T-007, and shows how far it meets the TS. It covers the seven development tasks T-001 to T-007 of V1 and the two specs approved on 2026-11-18: the V1 design and the ECSS documentation process.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | `docs/ecss/TS.md`, issue 1 / revision 6 |
| AD-2 | `docs/ecss/DDF.md`, issue 1 / revision 0, Baseline T-007 |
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

The design at the Baseline is defined in the DDF (AD-2). In short: one Next.js process on `127.0.0.1:3000` with a `Host` filter, a page with the template link, the template route, and three library modules not yet reachable from the page: `validateUpload` (TS Table 7-1), `runCodeChecks` (C1–C3) and `scoreRequirement` (score and status). Everything that involves the AI service, the verdict memory, the page workflow and the export is still to be built.

## 4 Design Justification File Synthesis

| Item | State at Baseline T-007 |
|------|-------------------------|
| Requirements in the TS | 49 |
| Requirements implemented by an approved task | 18 |
| Closed: fully verified | 13 |
| Verified at unit level, open until a later task completes them | 5: FUN-002, FUN-003, FUN-007, FUN-017, DES-002 |
| Not implemented by a task | 31 (CFG-001 among them, partly met: section 8.2.4) |
| Tests in the suite | 149, all passing in the fresh run of 2026-11-24 (TR section 4.1.2); one of them unstable on its time limit, a defect of the test (TR PB-5) |
| Accepted residual risks | 4, all from the reading of `.xlsx` files (section 9) |
| Open deviations | none |

The design choices made so far hold under verification: no task needed a change of architecture. The changes of design during the batch were corrections of the spec found in review, all approved by the human partner: the removal of the development server script (DES-009), and the rules for merged cells, rows beyond Excel's last row, and the total text limit V12 of the file validation.

## 5 Justification of the Functional Architecture

| Choice | Justification | Source |
|--------|---------------|--------|
| The score and the status are computed by code (F5), separate from the AI review (F6, planned) | Anti-goal of the design: a score invented by the AI. The score comes from single checks, each visible and tied to a clause. F5 receives the AI results as data and never calls the AI. | Spec § 5, § 8.5; FUN-015 |
| The code checks (F4) are deterministic and separate from the AI checks | The same text always gives the same C1–C3. C1 does not check singularity, which only A3 judges, so a defect is not counted twice. | Spec § 8.4 |
| The file is validated (F3) before any check, as a function independent of the page | An invalid file gives wrong results or wastes AI cost (FUN-002). A pure function on bytes can be tested exhaustively, including hostile files, without a server. | Spec § 8.3, § 8.10 |
| The template is generated from one definition (F2.1) shared with the validation | One input format; adding a column is one change (DES-002). Proven by the single-definition checks of T-004 and T-005. | Spec § 8.2 |
| The `Host` filter (F1.3) runs before every route | A web page can reach a local server through the browser after DNS rebinding; the loopback interface alone does not stop it. With no matcher, the proxy covers every path, static assets included (checked in the T-002 review). | Spec § 8.8.2; DES-008 |
| A requirement without AI results is NOT EVALUATED, never GREEN | Anti-goal: a requirement skipped silently. "All green" means every requirement is GREEN. | Spec § 8.5; FUN-017 |

## 6 Justification of the Physical Architecture

The stack (TypeScript, Next.js, exceljs) was chosen by the human partner among three approaches (section 11.1, TO-1).

**Reused products (COTS).**

| Product | Version | Justification | Known issues |
|---------|---------|---------------|--------------|
| Next.js | 16.4.6 | Chosen stack; App Router and the proxy give one place for the `Host` check | The development server bypasses the proxy for internal endpoints (TR PB-1): not used, DES-009 |
| React | 19.3.1 | Required by Next.js 16 | none |
| exceljs | 4.4.0 | Latest published version; reads and writes `.xlsx` without native code | Rebuilds rich text on every read, does not cap row numbers, creates cells on `getCell`: handled in `validate.ts` (TR NC-4 to NC-8). Merged whole-column ranges and compressed files cost memory while loading (accepted, section 9). Depends on `uuid` < 11.1.1 (moderate advisory), not reachable (TR PB-2) |
| TypeScript | 6.0.3 | Strict mode (DES-001). Version 7.x is a native compiler that Next.js 16 is not known to support | none |
| Vitest | 5.1.1 | Test runner for TypeScript without a build step | none |
| Node.js, npm | 24, 11 | Environment EN-1 of the TS | Under PowerShell's `Restricted` policy only `npm.cmd` and `npx.cmd` run (TR NC-1) |

All versions are pinned exactly, so that a review result stays valid for the code it reviewed.

**Placement of modules.** `src/template/` holds what depends on the template format (definition, generation, validation); `src/checks/` holds the evaluation (code checks, score). `score.ts` also defines the type of the AI results, so that the AI review (planned) produces the type the score consumes, and not the reverse.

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

The batch shows one pattern: the costly rounds came from the reading of untrusted `.xlsx` files through exceljs, whose behaviour on unusual files was not known when the task was written. Every round was a gap in the task, not a deviation by the implementation.

## 8 Verification Activities and Synthesis of Results

### 8.1 Verification plan

Not applicable as a document: the verification approach is the pipeline in `.claude/CLAUDE.md`. Each task defines its acceptance criteria and verification commands, and Claude verifies each task independently in review.

### 8.2 Qualification verification and synthesis of results

#### 8.2.1 Qualification evidence

The evidence for batch 1 is in TR section 4.1: the verification runs of the seven approving reviews, and the fresh run of 2026-11-24 with 149 tests passing. The reviews in `docs/reviews/` add independent checks (mutation, raw HTTP requests, timings of hostile files, differential comparison with a prototype).

#### 8.2.2 Implementation of the qualification plan

Every requirement cited by a task was given at least one acceptance criterion with a named test or command, and every test was seen failing before the change. Requirements with verification method T are proven by tests in `tests/`; those with method I or R by commands that inspect the code or the configuration (T-001 V1, T-003 V1–V2, T-004 V5, T-005 V5–V6, T-007 V4). No verification was waived.

#### 8.2.3 Validation of models

Not applicable at this Baseline: no AI model is called yet. This section will cover how the output of the AI model is validated (schema validation, IF-002; live test on reference requirements) once those tasks are approved.

#### 8.2.4 Requirements status log

Status: **Closed**, fully verified; **Open (partial)**, verified at unit level, completed by a later task; **Open**, not implemented.

| Requirement | Verification (task, method) | Justification acquired | Justification to acquire | Status |
|-------------|-----------------------------|------------------------|--------------------------|--------|
| FUN-001 | T-004, T | 5 tests (TR 6.1) | none | Closed |
| FUN-002 | T-005, T | `validateUpload` rejects every rule of Table 7-1 | Upload route: a rejected file never reaches the AI service | Open (partial) |
| FUN-003 | T-005, T | `validateUpload` returns every violation with code, row, column | Page: the list is shown | Open (partial) |
| FUN-004 | T-005, T | Empty and merged empty rows ignored | none | Closed |
| FUN-005 | T-006, T | C1 tests | none | Closed |
| FUN-006 | T-006, T | C2 tests, 27 terms | none | Closed |
| FUN-007 | T-006, T | `forbiddenTerms` in order of first occurrence | Page and export: the terms are reported | Open (partial) |
| FUN-008 | T-006, T | C3 tests | none | Closed |
| FUN-009 | planned, T | none | AI review | Open |
| FUN-010 | planned, T | none | AI review | Open |
| FUN-011 | planned, T | none | AI review | Open |
| FUN-012 | planned, T | none | AI review | Open |
| FUN-013 | planned, T | none | AI review | Open |
| FUN-014 | planned, T | none | AI review | Open |
| FUN-015 | T-007, T | Score tests, rounding of halves | none | Closed |
| FUN-016 | T-007, T | Status tests at 59, 60, 84, 85, S1 | none | Closed |
| FUN-017 | T-007, T | NOT EVALUATED with no score | Page and export: C1–C3 still reported | Open (partial) |
| FUN-018 | planned, T | none | Review job | Open |
| FUN-019 | planned, T | none | Results page | Open |
| FUN-020 | planned, T | none | Export | Open |
| FUN-021 | planned, T | none | Export | Open |
| FUN-022 | planned, T | none | Export | Open |
| FUN-023 | planned, T | none | Export | Open |
| FUN-024 | planned, T | none | Export | Open |
| FUN-025 | planned, T | none | Export | Open |
| FUN-026 | planned, T | none | Verdict memory | Open |
| FUN-027 | planned, T | none | Verdict memory | Open |
| FUN-028 | planned, T | none | Results page | Open |
| FUN-029 | planned, T | none | Verdict memory | Open |
| IF-001 | planned, I | none | AI review | Open |
| IF-002 | planned, T | none | AI interface and schema | Open |
| IF-003 | planned, T | none | AI review | Open |
| IF-004 | planned, T | none | Review job | Open |
| IF-005 | planned, I | none | AI review | Open |
| IF-006 | planned, T | none | AI review | Open |
| OPS-001 | T-001, T | Startup test against `npm start` | none | Closed |
| OPS-002 | planned, T | none | Results page | Open |
| OPS-003 | planned, T | none | Review job | Open |
| OPS-004 | planned, T | none | Results page | Open |
| CFG-001 | planned, I | `.env.local` is in `.gitignore` (T-001) | Verdict memory file excluded | Open (partial) |
| DES-001 | T-001, I | `strict: true`; `tsc --noEmit` clean at every review | none | Closed |
| DES-002 | T-004, T-005, R | Generation and validation read `definition.ts` | Export reads it too | Open (partial) |
| DES-003 | T-007, R | Thresholds written once (V4) | none | Closed |
| DES-004 | planned, I | none | AI interface | Open |
| DES-005 | planned, I | none | AI review | Open |
| DES-006 | planned, T | none | AI interface and fake | Open |
| DES-007 | T-001, T | Non-loopback connection refused | none | Closed |
| DES-008 | T-002, T | 6 `Host` tests | none | Closed |
| DES-009 | T-003, I | No script runs `next dev` | none | Closed |

CFG-001 is partly met by T-001, which created `.gitignore` with `.env.local`; it is not cited by T-001 and counts among the 31 requirements not yet implemented by a task in section 4.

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
| Total text, V12 | 10 000 000 characters | Decided by the human partner on 2026-11-22 after round 5 of the T-005 review. A legitimate file holds at most about 1 100 000 characters (margin about 9 times). The limit bounds every operation of the validation whose cost grows with the length of a text, whatever form the file stores it in, which caches alone could not do (TR NC-8). |
| Status thresholds | 60 and 85 | From the design, as a starting point to tune with use; defined once (DES-003). |

**Residual risks, accepted for V1** (spec § 8.11). The application is local and the engineer chooses the file, so a hostile file can only harm the engineer's own session.

| Risk | Measured cost | Recorded in the spec |
|------|---------------|---------|
| Highly compressed `.xlsx` (zip bomb) | not measured | 2026-11-19 |
| Merged range over a whole column | about 600 MB per column while loading, 7 KB file | 2026-11-22 |
| Hundreds of distinct IDs longer than 16 383 characters | about 2.3 s, 25 KB file | 2026-11-23 |
| One cell near the V12 limit | about 1.6 s and 324 MB short-lived, 36 KB file | 2026-11-23 |

## 10 Justification of Constraints Imposed by the System Design

### 10.1 Design constraints on the production

For this product, production means building and packaging a release.

- Exact version pins: a review approves code against known library behaviour; exceljs behaviour on unusual files drove five review rounds of T-005.
- `npm start` builds before serving: one command for the user (OPS-001), at the price of a build at every start.
- `npm.cmd` and `npx.cmd` on Windows: they run under any PowerShell execution policy, and the policy is not ours to change (TR NC-1).

### 10.2 System design constraints for operation

- Loopback only, fixed port 3000: the application must not be reachable from other computers (DES-007), and the `Host` check needs a known port (DES-008).
- No development server: it answers internal endpoints before the `Host` check (DES-009, TR PB-1).

### 10.3 System design constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 10.4 System design constraints for maintainability

- One definition of the template (DES-002) and of the thresholds (DES-003): the values most likely to change are changed in one place.
- Strict TypeScript (DES-001) and exact-value tests: a change that alters a result fails the suite.

## 11 Constituent Documents

### 11.1 Trade-off reports

| ID | Spec | Question | Alternatives | Traded off | Choice | Made by |
|----|------|----------|--------------|------------|--------|---------|
| TO-1 | V1 design § 7.1 | Stack | A: Python, FastAPI, server pages, openpyxl. B: TypeScript, Next.js, exceljs, Anthropic SDK. C: Python, Streamlit. | A is strong on Excel and Word but its interface must be redone for the shared web version. B is one language and the natural base for the shared version, with more initial structure. C is very fast to build but hard to evolve and to test. | B | Human partner |
| TO-2 | V1 design § 7.2 | Role of the AI | 1: a sequence driven by code, structured-output calls, one per group of requirements. 2: an agent that decides its own steps. | 1 is repeatable, verifiable, with predictable cost. 2 is flexible but costlier, less repeatable and harder to verify. | 1 | Claude, no objection from the human partner |
| TO-3 | V1 design § 7.3 | Input | A single template, or mapping the columns of any Excel file. | The template makes reading reliable and testable; mapping is more convenient for the user but adds ambiguity. | Single template | Human partner |
| TO-4 | ECSS documentation design | When the ECSS documents are updated | A: at every approved task. B: at the end of the version. C: at every task, all written by Codex. | A keeps documents aligned at a high cost per review. B costs nothing during development but rebuilds the documents afterwards and gives no context while developing. C makes reviews lighter but the Test Report becomes self-certified and Codex would describe design decisions it did not make. | Between A and B: every 7 approved development tasks and at the close of each version, with the owners of A | Human partner |

### 11.2 Requirements traceability matrix

TR entries refer to `docs/ecss/TR.md`: section 4.1.1 for the as-run results of the task, section 6.1 for the close-out.

| Requirement | Spec (V1 design) | Tasks | Test report entry | Status |
|-------------|------------------|-------|-------------------|--------|
| FUN-001 | § 8.2 | T-004 | 4.1.1 T-004; 6.1 | Closed |
| FUN-002 | § 8.3 | T-005 | 4.1.1 T-005; 6.1 | Open (partial) |
| FUN-003 | § 8.3 | T-005 | 4.1.1 T-005; 6.1 | Open (partial) |
| FUN-004 | § 8.3 | T-005 | 4.1.1 T-005; 6.1 | Closed |
| FUN-005 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-006 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-007 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Open (partial) |
| FUN-008 | § 8.4 | T-006 | 4.1.1 T-006; 6.1 | Closed |
| FUN-009 to FUN-014 | § 8.4, § 8.6 | none yet | none | Open |
| FUN-015 | § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| FUN-016 | § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| FUN-017 | § 8.5, § 8.8 | T-007 | 4.1.1 T-007; 6.1 | Open (partial) |
| FUN-018 to FUN-029 | § 8.1, § 8.7, § 8.8.1, § 8.8.3 | none yet | none | Open |
| IF-001 to IF-006 | § 8.8 | none yet | none | Open |
| OPS-001 | § 8.1 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| OPS-002 to OPS-004 | § 8.8, § 8.8.3 | none yet | none | Open |
| CFG-001 | § 8.8, § 8.8.3 | none yet | none | Open (partial) |
| DES-001 | § 7.1 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| DES-002 | § 8.2 | T-004, T-005 | 4.1.1 T-004, T-005; 6.1 | Open (partial) |
| DES-003 | § 8.5 | T-007 | 4.1.1 T-007; 6.1 | Closed |
| DES-004 to DES-006 | § 6, § 8.8 | none yet | none | Open |
| DES-007 | § 8.8.2 | T-001 | 4.1.1 T-001; 6.1 | Closed |
| DES-008 | § 8.8.2 | T-002 | 4.1.1 T-002; 6.1 | Closed |
| DES-009 | § 8.10 | T-003 | 4.1.1 T-003; 6.1 | Closed |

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
