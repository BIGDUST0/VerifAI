# Test Report (TR)

| | |
|---|---|
| Document | TR |
| DRD | ECSS-E-ST-10-02C Rev.1 (1 February 2018), Annex C |
| Product | Requirements review application |
| Issue / Revision | 1 / 0 |
| Date | 2026-11-24 |
| Baseline | T-007 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Batch 1, T-001 to T-007: sections 1, 4.1, 5.1, 6.1 |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. Each batch adds one subsection to sections 4, 5, and 6. Earlier batches are never edited.
- The results are Claude's own: the verification runs recorded in each task's review, plus one fresh run of the whole test suite at the time of the batch. Codex's task reports are not evidence for this document.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This report records, batch by batch, the execution and results of the tests that verify the application against its technical requirements. A batch covers the development tasks approved since the previous batch.

Open issues, assumptions and constraints:
- All tests run on the development computer: Windows 11, Node.js 24.14.1, npm 11.11.0. Commands use `npm.cmd` and `npx.cmd` (DDF section 7.1).
- `tests/server/startup.test.ts` starts the real application with `npm start` on `127.0.0.1:3000`. The port must be free before the suite runs; each review checks that it is free afterwards.
- Batch 1 verifies library functions (validation, code checks, score) at unit level. Requirements that also need the upload route, the page, the AI service or the export are only partly verified; section 6.1 says which.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | `docs/ecss/TS.md` |
| AD-2 | Test specifications and test procedures: the task files in `docs/tasks/`. Each task's Acceptance Criteria are its test specification (ECSS-E-ST-10-03C Rev.1, Annex B); its Preconditions and Verification sections are its test procedure (Annex C). |

### 2.2 Reference documents

| ID | Document |
|----|----------|
| RD-1 | Reviews in `docs/reviews/`, which hold Claude's verification runs |
| RD-2 | `docs/ecss/DJF.md`, section 8.2.4, the requirements status log |

## 3 Definitions and Abbreviations

| Term | Meaning |
|------|---------|
| Batch | The set of development tasks approved since the previous documentation update |
| As-run | The commands as actually executed, with their exit code and output |
| PASS / FAIL | The verification command gave / did not give its expected result |
| Port probe | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"`, which prints `free` when nothing listens on `127.0.0.1:3000` |
| Round | One review of a task. A task approved at its first review has one round |

## 4 Test Results

### 4.1 Batch 1: T-001 to T-007

**Execution dates:** 2026-11-18 to 2026-11-24.

**Test articles:** the application in the working tree at each review. The test specification and procedure of each task is its task file (AD-2).

#### 4.1.1 As-run results of the approving review of each task

Runs by Claude, in the review that approved the task. The runs of earlier rounds are in the reviews and in section 5.1.

**T-001, Serve the application on 127.0.0.1:3000 with `npm start`.** Review round 2 (revision 3), 2026-11-18, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node -e "…execSync('npx.cmd tsc --showConfig')…"` (strict option) | 0 | `true` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  2 passed (2)` | PASS |
| V4 | port probe | 0 | `free` | PASS |
| V5 | `npm.cmd test` with port 3000 already taken | 0 | `true` (suite fails with `Port 3000 is already in use`) | PASS |
| V4 after V5 | port probe | 0 | `free` | PASS |

Additional checks: a real Next.js server started by Claude on port 3000 before the suite makes it fail with `Port 3000 is already in use`; earlier, an application started with `--hostname 0.0.0.0` made the non-loopback test fail, proving that test detects a server open to the network.

**T-002, Reject requests with a foreign `Host` header.** Review round 1, 2026-11-18, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npm.cmd test` | 0 | `Tests  8 passed (8)` | PASS |
| V3 | port probe | 0 | `free` | PASS |

Additional checks, raw HTTP requests against `next start`: a static asset with `Host: evil.example:3000` → 403, with `Host: 127.0.0.1:3000` → 200; `HOST:` header name in upper case → 403; `LOCALHOST:3000` → 403; HTTP/1.0 without `Host` → 403.

**T-003, Remove the development server script.** Review round 1, 2026-11-19, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | scripts contain `next dev` | 0 | `false` | PASS |
| V2 | `package.json` scripts | 0 | `{"start":"next build && next start --hostname 127.0.0.1 --port 3000","test":"vitest run"}` | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  8 passed (8)` | PASS |
| V4 | `git diff --name-only -- AGENTS.md` | 0 | no output | PASS |
| V5 | SHA-256 of `package-lock.json` | 0 | `84755d880a980b61d5614f86ad37327f5c616bd4b54a04ef0826599d8d4cb27f` | PASS |

**T-004, Serve the requirements template for download.** Review round 1, 2026-11-19, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | exceljs version in `package.json` | 0 | `4.4.0` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/template/generate.test.ts` | 0 | `Tests  3 passed (3)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  13 passed (13)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | `package.json` scripts | 0 | `{"start":"next build && next start --hostname 127.0.0.1 --port 3000","test":"vitest run"}` | PASS |
| V7 | port probe | 0 | `free` | PASS |

**T-005, Validate an uploaded requirements file.** Review round 6 (task revision 7), 2026-11-22, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P4 | port probe | 0 | `free` | PASS |
| P5 | `node -e "console.log(require('exceljs').ValueType.Merge)"` | 0 | `1` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template/validate.test.ts` | 0 | `Tests  59 passed (59)` | PASS |
| V3 | `npx.cmd vitest run tests/template` | 0 | `Tests  62 passed (62)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  72 passed (72)` | PASS |
| V5 | single-definition check | 0 | four lines, each ending in `src/template/definition.ts` | PASS |
| V6 | literal check on `src/template/validate.ts` | 0 | `0` | PASS |
| V7 | port probe | 0 | `free` | PASS |

Additional checks: every hostile input of rounds 3–5 runs in 5–14 ms of `validate.ts` time (`security-engineer`); 23 edge inputs re-run, none throws; the round-5 file returns V12 in 168 ms.

**T-006, Run code checks C1–C3 on a requirement.** Review round 1, 2026-11-23, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/checks` | 0 | `Tests  57 passed (57)` | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  129 passed (129)` | PASS |
| V4 | port probe | 0 | `free` | PASS |

Additional check: the implementation compared with an independent prototype on 35 edge inputs (digits and accented letters next to terms, tabs, em space, case folding of `ſ` and `K`, combining marks): no difference (`tests/scripts/t006/diff.cjs`).

**T-007, Compute the score and status of a requirement.** Review round 1, 2026-11-24, PowerShell.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/checks/score.test.ts` | 0 | `Tests  20 passed (20)` | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V4 | threshold literal count in `src/checks/score.ts` | 0 | `1 1` | PASS |
| V5 | port probe | 0 | `free` | PASS |

Additional check: the implementation compared with an independent reference using exact rational rounding, over every combination of check outcomes (157 464, plus the 8 cases without AI results), and `statusFor` over scores 0–100 with and without S1 failed: no difference (`tests/scripts/t007/diff.cjs`).

#### 4.1.2 Fresh run of the whole suite

Run by Claude on 2026-11-24 at 20:51, PowerShell, at Baseline T-007.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| 1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| 2 | `npx.cmd vitest run` (`npm.cmd test` with a JSON reporter added) | 0 | `Test Files  5 passed (5)`, `Tests  149 passed (149)` | PASS |
| 3 | port probe | 0 | `free` | PASS |

| Test file | Tests | Passed |
|-----------|-------|--------|
| `tests/server/startup.test.ts` | 10 | 10 |
| `tests/template/generate.test.ts` | 3 | 3 |
| `tests/template/validate.test.ts` | 59 | 59 |
| `tests/checks/code-checks.test.ts` | 57 | 57 |
| `tests/checks/score.test.ts` | 20 | 20 |
| **Total** | **149** | **149** |

#### 4.1.3 Analysis and assessment

- Every verification command of every task gave its expected result in the approving review, and the fresh run confirms all 149 tests at the Baseline: no test added by an earlier task was broken by a later one.
- The tests assert exact values. For each task Claude checked in review that each named test exists, asserts the values of the task, and failed before the change (red run in the report, or reproduced by Claude).
- Beyond the task's tests, the reviews add independent evidence: mutation of the server (T-001), raw HTTP requests (T-002), measured timings of hostile files (T-005), differential comparison with an independent prototype (T-006, T-007).
- After the fresh run, further whole-suite runs showed one unstable test, T-005 AC27, which can exceed its 15 000 ms time limit while building its fixture (section 5.1, PB-5). It is a defect of the test, not of the product.
- Every `npm.cmd test` run prints Node's DEP0190 warning, caused by `spawn("npm.cmd", ["start"], { shell: true })` in the startup test. The arguments are fixed literals; the warning does not affect any result.

#### 4.1.4 Synthesis

Batch 1 verifies, by test or inspection, the 18 requirements its tasks implement. 13 are closed; 5 are verified at unit level and stay open until the route, page, AI service or export that completes them is built (section 6.1). The 7 tasks took 13 review rounds: 7 approvals and 6 `CHANGES REQUIRED` rounds (1 for T-001, 5 for T-005). 2 tasks were BLOCKED once each before implementation (section 5.1).

## 5 Anomalies

### 5.1 Batch 1: T-001 to T-007

**Nonconformances.**

| ID | Task | Kind | Date | Description | Resolution |
|----|------|------|------|-------------|------------|
| NC-1 | T-001 | BLOCKED | 2026-11-18 | Revision 1 stopped at precondition P2: `npm --version` fails under PowerShell's `Restricted` execution policy, which blocks `npm.ps1`. | Task revision 2 and spec § 8.10: every npm and npx command uses `npm.cmd` and `npx.cmd`. The execution policy is not changed. |
| NC-2 | T-001 | CHANGES REQUIRED, round 1 | 2026-11-18 | I-1: the startup tests could pass against a server they did not start, if port 3000 was already taken. I-2: the non-loopback test passed vacuously if the spawned server had died. | The test probes the port and fails with `Port 3000 is already in use`; both tests first assert that the server has not exited. New V5 proves it. Approved in round 2. |
| NC-3 | T-005 | BLOCKED | 2026-11-19 | Revision 1 of the task stated wrong test counts (43, 46 and 56 instead of 37, 40 and 50): an arithmetic error by Claude. | Task revision 2 corrected the counts. |
| NC-4 | T-005 | CHANGES REQUIRED, round 1 | 2026-11-19 | Reading rows with `getCell` up to `rowCount`: a 7 KB file cost about 1 GB of memory and 7 s. A hyperlinked rich-text cell made `validateUpload` throw `TypeError`. Both came from the task as written. | Task revision 3: rows read with `findRow`, cells through `cellText`. |
| NC-5 | T-005 | CHANGES REQUIRED, round 2 | 2026-11-22 | A merged range with an empty top-left cell made `validateUpload` throw `TypeError`. A row numbered above 1 048 576 kept the row loop running for minutes (458 s for row 4 294 967 295). | Task revision 4 and TS revision 1/4: merged cells other than the top-left one are empty; a row above 1 048 576 gives V01. |
| NC-6 | T-005 | CHANGES REQUIRED, round 3 | 2026-11-22 | `row.getCell` created cells for rows without cells (about 1 GB for 1 048 000 empty rows). A long shared string repeated over many rows cost seconds to minutes. | Task revision 5: `findCell`; derived values computed once per distinct text. |
| NC-7 | T-005 | CHANGES REQUIRED, round 4 | 2026-11-22 | The same cost with rich-text shared strings, which exceljs rebuilds on every read (up to 43 s for a 2 MB file). | Task revision 6: rich text computed once per rich-text object. |
| NC-8 | T-005 | CHANGES REQUIRED, round 5 | 2026-11-22 | Two equal copies of a long text still cost time on every row: no cache keyed by strings can avoid comparing them in full. | Decided by the human partner: rule V12, a limit of 10 000 000 characters (TS revision 1/5, task revision 7). Approved in round 6. |

**Problems found that are not nonconformances of a task.**

| ID | Found in | Description | Resolution |
|----|----------|-------------|------------|
| PB-1 | T-002 review | Under `next dev`, Next.js answers internal endpoints before the proxy: `/__nextjs_source-map` answered 204 to `Host: evil.example:3000`. The `dev` script came from the spec. `next dev` also wrote a block into `AGENTS.md`, which Claude removed. | DES-009 added (TS revision 1/1); the script removed by T-003. |
| PB-2 | T-004 review | `npm audit`: 2 moderate findings, `uuid` < 11.1.1 (GHSA-w5hq-g745-h8pq) through exceljs. exceljs 4.4.0 calls only `uuidv4()` without a buffer, so the application is not exposed. | No change: the proposed fix downgrades exceljs to 3.4.0. |
| PB-3 | T-005 round 6 | Two residual costs bounded by V12: about 2.3 s for hundreds of distinct 16 384-character IDs; about 1.6 s and 324 MB for one cell near the V12 limit. | Accepted for V1 by the human partner on 2026-11-23 (spec § 8.11). |
| PB-4 | T-005 round 2 | A merged range covering a whole column costs about 600 MB inside exceljs while loading, before validation. | Accepted for V1 by the human partner on 2026-11-22 (spec § 8.11). |
| PB-5 | Batch 1, runs after the fresh run | Unstable test: `tests/template/validate.test.ts::validateUpload > checks 2500 rows sharing a two-run rich-text Requirement within 500 ms` (T-005 AC27) failed 2 of 6 whole-suite runs on 2026-11-24 with `Test timed out in 15000ms`. The time limit of 15 000 ms covers building the 2500-row fixture with exceljs, which took 13 493 ms of the test's time in the fresh run, while the measured `validateUpload` call takes about 100 ms (T-005 round 5). The product is not at fault: the 500 ms assertion on the call was never reached. The same test passed 59 of 59 when its file was run alone. In the T-008 review, with a disk-heavy command of Claude running in parallel, it failed 3 of 3 runs, and in one of them `validateUpload > checks 5000 rows sharing a 1000000-character ID within 1000 ms` (T-005 AC23) failed too; the next run, on an idle machine, passed (`docs/reviews/T-008-review.md`). | Open: a task for Codex will give the test a time limit that covers the fixture, after batch 1 closes. The cause of the AC23 failure is to be established in that task. |

**Deviations from the test procedures.**
- T-005 round 3: the report did not record precondition P5. Claude ran it in review (`1`, PASS).
- Batch 1 fresh run: the suite was run as `npx.cmd vitest run` with a JSON reporter added, to record the per-file counts. It runs the same tests as `npm.cmd test` (`vitest run`).

## 6 Conclusions

### 6.1 Batch 1: T-001 to T-007

| Requirement | Verified by | Result | Close-out |
|-------------|-------------|--------|-----------|
| DES-001 | T-001 V1 (`strict` is `true`), V2 and every later `tsc --noEmit` | PASS | Closed |
| OPS-001 | `tests/server/startup.test.ts::startup > serves the page on 127.0.0.1:3000` | PASS | Closed |
| DES-007 | `tests/server/startup.test.ts::startup > refuses connections on a non-loopback IPv4 address` | PASS | Closed |
| DES-008 | `tests/server/startup.test.ts::startup > host header > *` (6 tests) | PASS | Closed |
| DES-009 | T-003 V1, V2 (inspection of `package.json`) | PASS | Closed |
| FUN-001 | `tests/template/generate.test.ts` (3 tests); `startup > template download > *` (2 tests) | PASS | Closed |
| DES-002 | T-004 V5, T-005 V5, V6 (single-definition checks) | PASS | Open: the export (planned) must also read the definition |
| FUN-002 | `tests/template/validate.test.ts`, T-005 AC1–AC12, AC14–AC31 | PASS | Open: the upload route must prove that a rejected file never reaches the AI service |
| FUN-003 | `tests/template/validate.test.ts`, T-005 AC5–AC12 | PASS | Open: the page must list the violations |
| FUN-004 | `tests/template/validate.test.ts`, T-005 AC1, AC12, AC17, AC22 | PASS | Closed |
| FUN-005 | `tests/checks/code-checks.test.ts`, T-006 AC1, AC2, AC6 | PASS | Closed |
| FUN-006 | `tests/checks/code-checks.test.ts`, T-006 AC1, AC3, AC4, AC6 | PASS | Closed |
| FUN-007 | `tests/checks/code-checks.test.ts`, T-006 AC3, AC4, AC6 | PASS | Open: the page and the export must report the terms |
| FUN-008 | `tests/checks/code-checks.test.ts`, T-006 AC1, AC5, AC6 | PASS | Closed |
| FUN-015 | `tests/checks/score.test.ts`, T-007 AC1–AC3 | PASS | Closed |
| FUN-016 | `tests/checks/score.test.ts`, T-007 AC2, AC3, AC5 | PASS | Closed |
| FUN-017 | `tests/checks/score.test.ts`, T-007 AC4 | PASS | Open: the page and the export must still report C1–C3 of a NOT EVALUATED requirement |
| DES-003 | T-007 V4 (threshold literals), `score.test.ts > defines the status thresholds` | PASS | Closed |

Open issues of the batch: the residual risks PB-3 and PB-4, accepted for V1; the unstable test PB-5, to be fixed by a task. No test failed in the fresh run at the Baseline.

Cross-references to separate test analyses: the review scripts in `tests/scripts/` (T-005 rounds 3–6, T-006, T-007), cited in the reviews.
