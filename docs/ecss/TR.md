# Test Report (TR)

| | |
|---|---|
| Document | TR |
| DRD | ECSS-E-ST-10-02C Rev.1 (1 February 2018), Annex C |
| Product | Requirements review application |
| Issue / Revision | 2 / 0 |
| Date | 2026-11-29 |
| Baseline | T-015 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Batch 1, T-001 to T-007: sections 1, 4.1, 5.1, 6.1 |
| 2 / 0 | 2026-11-29 | T-015 | Batch 2, T-009 to T-015: sections 4.2, 5.2, 6.2; section 1 and section 3 extended |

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
- Batch 2 verifies the AI review library and the verdict memory at unit level, still without the review job, the page or the export; section 6.2 says which requirements stay open.
- No test calls the real AI service (spec § 9, decided by the human partner). The Claude implementation is tested with a simulated request function and with a local `fetch` spy. The live test on reference requirements is planned at the end of V1.
- The suite is required to pass when the computer runs no other heavy work (spec § 8.10). Under heavy CPU load, timing tests of the validation can fail; with little free memory, `next build` inside the startup test can run out of memory (section 5.2, PB-8 and PB-9).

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
| Differential check | A comparison of the implementation with an independent prototype written by Claude before hand-off, on many generated inputs |
| Mutation run | The task's tests run against copies of the module, each with one required behaviour removed; each copy must make at least one test fail |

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

### 4.2 Batch 2: T-009 to T-015

**Execution dates:** 2026-11-24 to 2026-11-29.

**Test articles:** the application in the working tree at each review. The test specification and procedure of each task is its task file (AD-2). T-008, the documentation task that closed batch 1, is not part of this batch.

#### 4.2.1 As-run results of the approving review of each task

Runs by Claude, in the review that approved the task. The runs of earlier rounds are in the reviews and in section 5.2.

**T-009, Give the slow-fixture validation tests a time limit that covers their fixture.** Review round 1 (task revision 3), 2026-11-24, PowerShell. V4, V5 and V6 ran one after the other, with no other heavy work on the computer.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `node tests/scripts/t009/limits.cjs` | 0 | the 8 lines of Table A, column After | PASS |
| V3 | `git diff --numstat -- tests/template/validate.test.ts` | 0 | `3	3	tests/template/validate.test.ts` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V5 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V6 | `npm.cmd test` | 0 | `Tests  149 passed (149)` | PASS |
| V7 | port probe | 0 | `free` | PASS |

**T-010, Validate the response of the AI service.** Review round 1, 2026-11-24, PowerShell.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | zod version in `package.json` | 0 | `4.6.7` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/review/response.test.ts` | 0 | `Tests  48 passed (48)` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  197 passed (197)` | PASS |
| V5 | port probe | 0 | `free` | PASS |

Additional check: differential check against `tests/scripts/t010/proto.cjs` on 60 000 random responses, two seeds, reaching every outcome (valid, schema, rules 1–5): no difference (`tests/scripts/t010/diff.cjs`). The security review checked that the function never throws on any value `JSON.parse` can produce, including `__proto__` keys, 5000-level nesting and 50 MB strings (`tests/scripts/t010sec/`).

**T-011, Simulate the AI review with recorded responses.** Review round 1, 2026-11-24, PowerShell.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/fake.test.ts` | 0 | `Tests  12 passed (12)` | PASS |
| V3 | SDK and environment check on `src/review/fake.ts` | 0 | `false` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  209 passed (209)` | PASS |
| V5 | port probe | 0 | `free` | PASS |

Additional check: differential check against `tests/scripts/t011/proto.cjs` on 40 000 random groups of 1–10 requirements, two seeds, including the texts `__proto__`, `constructor` and `toString`: no difference, after a defect of the prototype itself was fixed (`tests/scripts/t011/diff.cjs`).

**T-012, Define the system prompt and the request message of the AI review.** Review round 1 (task revision 2), 2026-11-25, PowerShell.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/prompt.test.ts` | 0 | `Tests  5 passed (5)` | PASS |
| V3 | file-read and SDK check on `src/review/prompt.ts` | 0 | `false` | PASS |
| V4 | `npm.cmd test` | 0 | `Tests  214 passed (214)` | PASS |
| V5 | port probe | 0 | `free` | PASS |

Additional check: `SYSTEM_PROMPT`, transpiled, is identical to the text reviewed by the human partner, `tests/scripts/t012/system-prompt.txt` (7273 characters each).

**T-013, Add the `Traceability` column to the requirements template.** Review round 1, 2026-11-25, shell not recorded in the review. Commands run one after the other on an otherwise idle computer.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/template` | 0 | `Test Files  2 passed (2)`, `Tests  69 passed (69)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  8 passed (8)`, `Tests  221 passed (221)` | PASS |
| V4 | definition check | 0 | `true true` | PASS |
| V5 | port probe | 0 | `free` | PASS |

**T-014, Review requirements with Claude, and select the simulated AI with `REVIEWER_FAKE_AI`.** Review round 4 (task revision 4), 2026-11-26, PowerShell.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | installed SDK version check | 0 | `1.8.0 1.8.0` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/review/review-requirements.test.ts` | 0 | `Tests  18 passed (18)` | PASS |
| V4 | SDK import check under `src/` | 0 | `[src/review/review-requirements.ts]` | PASS |
| V5 | `npm.cmd test` | 0 | `Tests  239 passed (239)` | PASS |
| V6 | port probe | 0 | `free` | PASS |

Additional checks: an offline run of SDK 1.8.0 with a fake key and a stubbed `fetch`, with `ANTHROPIC_CUSTOM_HEADERS` holding two spellings of `X-Api-Key` and `Authorization` and `ANTHROPIC_BASE_URL` holding another host. Revision 2 sent `authorization: Bearer other4` and `x-api-key: other2`; revision 4 sends `authorization: Bearer sk-test`, no `x-api-key`, to `https://api.anthropic.com` (`tests/scripts/t014r4/check-headers.mjs`). The security review repeated it with CRLF, padded names, comma-joined values and two retries: every attempt sent only the key.

**T-015, Store and recall AI verdicts in the verdict memory file.** Review round 1, 2026-11-29, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P6 | port probe, before V4 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/verdict-memory.test.ts tests/review/prompt.test.ts` | 0 | `Tests  20 passed (20)` | PASS |
| V3 | `git check-ignore data/verdict-memory.json tests/tmp/x` | 0 | `data/verdict-memory.json`, `tests/tmp/x` | PASS |
| V4 | `npm.cmd test` (third run) | 0 | `Test Files  10 passed (10)`, `Tests  254 passed (254)` | PASS |
| V5 | data and fixture folder check | 0 | `false 0` | PASS |
| V6 | port probe | 0 | `free` | PASS |

The first two V4 runs failed in `tests/server/startup.test.ts` because `next build` ran out of memory (section 5.2, PB-9). Additional checks: a mutation run on 9 mutants of `src/review/verdict-memory.ts`, each caught by the expected test (`tests/scripts/t015claude/mutate.cjs`); the expected keys of AC2 and AC3 computed independently (`tests/scripts/t015claude/key.cjs`); `__proto__` and `constructor` keys at every level of the file rejected (`tests/scripts/t015cr/probe.test.mjs`).

#### 4.2.2 Fresh run of the whole suite

Run by Claude on 2026-11-29 at 21:30, Git Bash, at Baseline T-015, on a computer running no other test or build.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| 1 | port probe | 0 | `free` | PASS |
| 2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| 3 | `npx.cmd vitest run --reporter=default --reporter=json --outputFile.json=tests/scripts/t015claude/batch2-fresh.json` | 0 | `Test Files  10 passed (10)`, `Tests  254 passed (254)` | PASS |
| 4 | port probe | 0 | `free` | PASS |
| 5 | `git check-ignore .env.local data/verdict-memory.json` | 0 | `.env.local`, `data/verdict-memory.json` | PASS |

| Test file | Tests | Passed |
|-----------|-------|--------|
| `tests/server/startup.test.ts` | 10 | 10 |
| `tests/template/generate.test.ts` | 3 | 3 |
| `tests/template/validate.test.ts` | 66 | 66 |
| `tests/checks/code-checks.test.ts` | 57 | 57 |
| `tests/checks/score.test.ts` | 20 | 20 |
| `tests/review/response.test.ts` | 48 | 48 |
| `tests/review/fake.test.ts` | 12 | 12 |
| `tests/review/prompt.test.ts` | 5 | 5 |
| `tests/review/review-requirements.test.ts` | 18 | 18 |
| `tests/review/verdict-memory.test.ts` | 15 | 15 |
| **Total** | **254** | **254** |

#### 4.2.3 Analysis and assessment

- Every verification command of every task gave its expected result in the approving review. The fresh run confirms all 254 tests at the Baseline: no test of batch 1 or batch 2 was broken by a later task.
- The tests assert exact values. For each task Claude checked in review that each named test exists, asserts the values of the task, and failed before the change: from the red run in the report, reproduced by Claude, or, for T-015, proven by the mutation run.
- Beyond the task's tests, the reviews add independent evidence: differential checks (T-010, T-011), a byte comparison of the system prompt (T-012), offline probes of the SDK's headers (T-014), a mutation run (T-015), and security probes of `__proto__` keys and oversized inputs (T-010, T-015).
- PB-5 of batch 1 is closed by T-009. After T-009, every whole-suite run that Claude made in the approving reviews passed, except the first two V4 runs of T-015, which failed for a different cause: the memory of the computer, not the time limits (PB-9).
- Every `npm.cmd test` run still prints Node's DEP0190 warning, caused by `spawn("npm.cmd", ["start"], { shell: true })` in the startup test. The arguments are fixed literals; the warning does not affect any result.

#### 4.2.4 Synthesis

Batch 2 verifies, by test or inspection, the 18 V1 requirements its tasks cite for the first time. It also extends the verification of FUN-001, FUN-002 and FUN-004 to the new column D.
- 10 of the 18 are closed: IF-001, IF-002, IF-003, IF-005, DES-004, DES-005, DES-006, FUN-029, FUN-058, CFG-001.
- 8 are verified at unit level and stay open until the review job, the page, the export or the live test completes them: FUN-009 to FUN-014, FUN-026, FUN-027 (section 6.2).

The 7 tasks took 9 review rounds: 7 approvals and 2 `CHANGES REQUIRED` rounds, both for T-014. 4 task revisions were BLOCKED before implementation: two of T-009, one of T-012, one of T-014 (section 5.2).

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

### 5.2 Batch 2: T-009 to T-015

**Nonconformances.**

| ID | Task | Kind | Date | Description | Resolution |
|----|------|------|------|-------------|------------|
| NC-9 | T-009 | BLOCKED | 2026-11-24 | Revision 1 stopped at precondition P3, a suite run with 8 busy processes that expected exactly 2 timeouts. Codex's run had 4 timeouts (AC14, AC27, AC28, AC29) and 2 call limits exceeded (AC23, AC25, about 3 s against 1000 ms). Under that load the result is not reproducible. | Spec § 8.10 revised: the suite must pass when the computer runs no other heavy work. The load checks were removed (task revision 2). |
| NC-10 | T-009 | BLOCKED | 2026-11-24 | Revision 2 stopped at P3, which accepted a timeout of AC27 or of AC28, but not both; Codex's run had both. | Task revision 3: P3 accepts one or both, since both are the defect the task fixes. Approved at the first review. |
| NC-11 | T-012 | BLOCKED | 2026-11-25 | Revision 1 stopped before implementation: one line of spec § 8.8 still said the AI receives only ID, text and declared method, against § 8.4, IF-003 and the task, which send the C1–C3 results too. Claude had not updated the line when C1–C3 were added. | Spec line corrected, with a cross-reference for a second line that could be read the same way. The task changed only by its revision line (revision 2). Approved at the first review. |
| NC-12 | T-014 | CHANGES REQUIRED, round 1 | 2026-11-25 | Security review: `new Anthropic()` with default options, as revision 1 of the task asked, uses `ANTHROPIC_AUTH_TOKEN`, identity tokens or local profiles when `ANTHROPIC_API_KEY` is missing, and a profile or `ANTHROPIC_BASE_URL` can change the host. | Task revision 2: `anthropicClientOptions` gives the client the key and the host explicitly, and the call fails before any client exists without a key. AC15–AC17 added. |
| NC-13 | T-014 | CHANGES REQUIRED, round 2 | 2026-11-25 | Security review, first raised by Codex in the report: SDK 1.8.0 reads `ANTHROPIC_CUSTOM_HEADERS` and applies those headers after its own `Authorization: Bearer <key>`. Reproduced offline: a request left with the credential from that variable instead of the key. | Task revision 3: the credential in `defaultHeaders` (superseded by NC-14). |
| NC-14 | T-014 | BLOCKED | 2026-11-26 | Revision 3 stopped before changing code: Codex showed that the SDK merges the environment headers and `defaultHeaders` into one object, where a second spelling of the same name stays after ours and wins. The fix proposed in round 2 rested on a wrong premise. | Spec § 8.8.6 and task revision 4: the credential headers are passed as per-request options, which the SDK applies last, removing every earlier value of the same name in any letter case. Checked offline by Claude before hand-off. AC18 replaced. Approved in round 4. |

**Problems found that are not nonconformances of a task.**

| ID | Found in | Description | Resolution |
|----|----------|-------------|------------|
| PB-6 | Batch 1, PB-5 | The unstable time limits of T-005 AC27 and AC28, and the AC23 failure of the T-008 review. | Closed by T-009: limits of 120 000 ms for AC27 and AC28, and 60 000 ms for AC21. The AC23 failure is explained by load: with every core busy, the measured calls of AC23 and AC25 took about 3 s (NC-9), so the 1000 ms limit fails by design under heavy load and is kept to detect regressions (spec § 8.10). |
| PB-7 | T-010 review | No row of the task's tables uses a C2 `FAIL`, so a version that ignored C2 in rule 4 would pass the 48 tests. | No change: the code counts C2 (`src/review/response.ts:81`), and the differential check, which draws C2 at random, found no difference. A test row can be added when a task next changes `tests/review/response.test.ts`. |
| PB-8 | T-013 report | Codex's first V3 run, at 100 % CPU load, failed three V12 timing tests (1316 ms and 1092 ms against 1000 ms, 704 ms against 500 ms). | Not a defect: Claude's run, on an idle computer, passed with the same code. Load sensitivity accepted by spec § 8.10. |
| PB-9 | T-015 review | The first two V4 runs failed in `tests/server/startup.test.ts`: `next build` stopped during the type check with `FATAL ERROR: NewSpace::EnsureCurrentCapacity Allocation failed - JavaScript heap out of memory`, at about 327 MB of heap. The computer had 1 300 MB of free virtual memory out of 15 296 MB, with VS Code, two Claude sessions and Chrome open. | Not a defect of the product: the startup test alone passed (`Tests  10 passed (10)`), and the third run of the suite passed with no change. Open as a constraint of the environment (DDF section 7.1). |
| PB-10 | T-015 review (`code-reviewer`) | On Windows, `renameSync` fails with `EPERM` when another program holds `data/verdict-memory.json` open: the old file stays whole, the new entries are lost, and a stale `.tmp` remains until the next save overwrites it. | Open for the review job task: the contract of T-015 leaves write errors uncaught, and spec § 8.8.3 gives this case to the job. |
| PB-11 | T-010 review (`security-engineer`) | Risks for later tasks: values from the AI remain untrusted text; characters that XML does not allow must be removed in the export; an Excel cell holds at most 32 767 characters. | Recorded in spec § 8.11. The cell limit is to be decided with the human partner in the export task. |
| PB-12 | T-014 round 2 | Headers from `ANTHROPIC_CUSTOM_HEADERS` other than the credential are still sent. | Accepted residual risk (spec § 8.8.6): they go only to `https://api.anthropic.com` and do not change the identity. |

**Deviations from the test procedures.**
- T-009: Codex ran V4–V6 as `npm.cmd test -- --reporter=default`, because the default output of Vitest in that shell does not print the duration lines the task asked to copy. The flag changes only the output. Claude's own V4–V6 used the command as written.
- T-015: V4 passed at the third run, for the reason in PB-9.
- Batch 2 fresh run: the suite was run as `npx.cmd vitest run` with a JSON reporter added, to record the per-file counts. It runs the same tests as `npm.cmd test` (`vitest run`).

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

### 6.2 Batch 2: T-009 to T-015

Test ids are `file > describe > it`, or the acceptance criteria of the task named.

| Requirement | Verified by | Result | Close-out |
|-------------|-------------|--------|-----------|
| FUN-001 | `tests/template/generate.test.ts`, T-013 AC1; `tests/server/startup.test.ts`, T-013 AC2 (column D in the template and in the download) | PASS | Closed |
| FUN-002 | T-009 V2–V6 (time limits); `tests/template/validate.test.ts`, T-013 AC4, AC5, AC7–AC9 | PASS | Open: the upload route must prove that a rejected file never reaches the AI service |
| FUN-004 | `tests/template/validate.test.ts`, T-013 AC5, AC6 | PASS | Closed |
| FUN-009 to FUN-014 | `tests/review/response.test.ts`, T-010 AC1–AC5 (rules 1–5); `tests/review/fake.test.ts`, T-011 AC5, AC6; `tests/review/review-requirements.test.ts`, T-014 AC8 | PASS | Open: the live test must obtain the results from the service; the page and the export must present them (FUN-011 arrows, FUN-012 for RED and YELLOW only, FUN-013 prefixes) |
| IF-001 | `tests/review/review-requirements.test.ts`, T-014 AC1 (exact request); T-014 V4 | PASS | Closed |
| IF-002 | `tests/review/response.test.ts`, T-010 AC3 (Table C); `tests/review/review-requirements.test.ts`, T-014 AC6, AC7 | PASS | Closed |
| IF-003 | `tests/review/prompt.test.ts`, T-012 AC3–AC5; `tests/template/validate.test.ts`, T-013 AC3; `tests/review/review-requirements.test.ts`, T-014 AC1 | PASS | Closed |
| IF-005 | `tests/review/review-requirements.test.ts`, T-014 AC1, AC3 | PASS | Closed |
| DES-004 | T-014 V4 (only `src/review/review-requirements.ts` mentions the SDK) | PASS | Closed |
| DES-005 | `tests/review/prompt.test.ts`, T-012 AC1, AC2; T-012 V3 | PASS | Closed |
| DES-006 | `tests/review/fake.test.ts`, T-011 AC1–AC12; `tests/review/review-requirements.test.ts`, T-014 AC12–AC14 | PASS | Closed |
| FUN-026 | `tests/review/verdict-memory.test.ts`, T-015 AC2–AC8 | PASS | Open: the review job must send no requirement found in memory to the AI service |
| FUN-027 | `tests/review/verdict-memory.test.ts`, T-015 AC6, AC9–AC11 | PASS | Open: the review job must store every valid result it receives |
| FUN-029 | `tests/review/verdict-memory.test.ts`, T-015 AC1, AC12 | PASS | Closed |
| FUN-058 | `tests/review/verdict-memory.test.ts`, T-015 AC13, AC14 | PASS | Closed |
| CFG-001 | T-015 V3; fresh run command 5 (section 4.2.2) | PASS | Closed |
| IF-006 (not cited by a task) | `tests/review/review-requirements.test.ts`, T-014 AC15–AC17 (key read and trimmed from the environment) | PASS | Open: the live test must prove the key is loaded from `.env.local` |

Open issues of the batch:
- PB-9, a constraint of the computer;
- PB-10 and PB-11, inputs to the review job and export tasks;
- the residual risks PB-3, PB-4 and PB-12, accepted for V1.

No test failed in the fresh run at the Baseline.

Cross-references to separate test analyses: the review scripts in `tests/scripts/` (`t010`, `t010sec`, `t011`, `t012`, `t014r4`, `t015claude`, `t015cr`), cited in the reviews.
