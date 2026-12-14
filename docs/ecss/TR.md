# Test Report (TR)

| | |
|---|---|
| Document | TR |
| DRD | ECSS-E-ST-10-02C Rev.1 (1 February 2018), Annex C |
| Product | Requirements review application |
| Issue / Revision | 3 / 0 |
| Date | 2026-12-14 |
| Baseline | T-024 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-24 | T-007 | Batch 1, T-001 to T-007: sections 1, 4.1, 5.1, 6.1 |
| 2 / 0 | 2026-11-29 | T-015 | Batch 2, T-009 to T-015: sections 4.2, 5.2, 6.2; section 1 and section 3 extended |
| 3 / 0 | 2026-12-14 | T-024 | Batch 3, T-018 to T-024: sections 4.3, 5.3, 6.3; section 1 and section 3 extended |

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
- Batch 3 verifies the review job, the route `/reviews` and the page with its upload and progress. The routes are tested with the application running; the page is tested in jsdom with a simulated `fetch`. Nothing yet tests a whole review through the running application: that is the end-to-end test planned in V1 (section 6.3).
- No test calls the real AI service (spec § 9, decided by the human partner). The Claude implementation is tested with a simulated request function and with a local `fetch` spy. The startup test runs the application with `ANTHROPIC_API_KEY` set to one space and `REVIEWER_FAKE_AI=0`, so no review starts. The live test on reference requirements is planned at the end of V1.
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
| Red run | The task's new tests run against the code as it was before the change; each must fail or pass as the `Before` column of the task states |
| Prerender check | `node -e` reading `.next/prerender-manifest.json` after a build, to show that a page or route answers at every request and is not served from a file built in advance |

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

### 4.3 Batch 3: T-018 to T-024

**Execution dates:** 2026-11-29 to 2026-12-14.

**Test articles:** the application in the working tree at each review. The test specification and procedure of each task is its task file (AD-2). T-016, the documentation task that closed batch 2, and T-017, the README, are not part of this batch.

#### 4.3.1 As-run results of the approving review of each task

Runs by Claude, in the review that approved the task. The runs of earlier rounds are in the reviews and in section 5.3. The reviews of this batch do not record the shell, except T-024 (PowerShell).

**T-018, Run a review over the validated requirements, with the verdict memory and groups of 10.** Review round 1, 2026-11-29.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port probe, before V1 | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/job.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  11 passed (11)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  11 passed (11)`, `Tests  265 passed (265)` | PASS |
| V4 | data and fixture folder check, after V3 | 0 | `false 0` | PASS |
| V5 | port probe, after V3 | 0 | `free` | PASS |

V4 was run after Claude had moved its own T-017 logs out of `tests/tmp/` (section 5.3, NC-15). Additional check: a mutation run on 6 mutants of `src/review/job.ts`, built as `.mjs` copies without editing `src/`: no `try/catch` around the store, results stored under the answering model, no progress after the memory read, memory ignored, groups of 11, forbidden terms sent. Each made at least one test fail (`tests/scripts/t018claude/mut/`).

**T-019, Upload a requirements file, start one review at a time, and report its state, in request handlers.** Review round 1, 2026-12-01.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/server/reviews.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  26 passed (26)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  12 passed (12)`, `Tests  291 passed (291)` | PASS |
| V4 | data and fixture folder check, after V3 | 0 | `false 0` | PASS |
| V5 | port probe, after V3 | 0 | `free` | PASS |

Additional check: a mutation run on 13 mutants of `src/server/reviews.ts` (`tests/scripts/t019claude/mut/`). 12 were caught, among them the body read before the `Origin` check, the `Content-Length` pre-check removed, the limit off by one, IDs cut on UTF-16 units, the setup read once, the `running` check removed, and a 50 ms wait between that check and the start. One survives: a single `await Promise.resolve()` between the check and the start (section 5.3, PB-14).

**T-020, Serve the review handlers at `/reviews` in the running app.** Review round 1, 2026-12-13. The port was free before the run.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  17 passed (17)` | PASS |
| V3 | `npm.cmd test` | 0 | `Test Files  12 passed (12)`, `Tests  298 passed (298)` | PASS |
| V4 | data and fixture folder check, after V3 | 0 | `false 0` | PASS |
| V5 | port probe, after V3 | 0 | `free` | PASS |
| V6 | prerender check: `/reviews` in the prerender manifest, after V3 | 0 | `false` | PASS |

The red run was not reproduced by Claude (section 5.3, deviations).

**T-021, Lay out the page in four sections, with styles and the missing key notice.** Review round 2 (task revision 2, report revision 3), 2026-12-14. The port was free before the run.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | devDependencies versions | 0 | `29.1.1 16.3.3 10.4.2` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  2 passed (2)`, `Tests  8 passed (8)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  14 passed (14)`, `Tests  307 passed (307)` | PASS |
| V6 | prerender check: `/` in the prerender manifest, after V5 | 0 | `false` | PASS |
| V7 | data and fixture folder check, after V5 | 0 | `false 0` | PASS |
| V8 | port probe, after V5 | 0 | `free` | PASS |

Additional checks: the fixed style test run unchanged on a copy of the real stylesheet (`Tests  2 passed (2)`) and on the round 1 mutant (`Tests  1 failed | 1 passed (2)`, failing at the media check), from `tests/scripts/t021claude/ctlroot` and `mutroot`. In round 1, `code-reviewer` found no API key, `anthropic` or `@anthropic-ai` in the 6 JavaScript chunks and the CSS chunk of `.next/static`.

**T-022, Show the state of the review on load and while it runs.** Review round 1, 2026-12-14.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| P5 | port probe | 0 | `free` | PASS |
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/review-sections.test.tsx` | 0 | `Test Files  1 passed (1)`, `Tests  13 passed (13)` | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  3 passed (3)`, `Tests  22 passed (22)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test` | 0 | `Test Files  15 passed (15)`, `Tests  321 passed (321)` | PASS |
| V6 | prerender check: `/` in the prerender manifest | 0 | `false` | PASS |
| V7 | data and fixture folder check | 0 | `false 0` | PASS |
| V8 | port probe | 0 | `free` | PASS |

Additional check: the ellipsis of `Retrying…` is U+2026 in the code and in the tests, checked byte by byte (`342 200 246`).

**T-023, Upload a file from section 3 and show every answer of the server.** Review round 1 (task revision 2), 2026-12-14.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/app/review-upload.test.tsx` | 0 | `Test Files  1 passed (1)`, `Tests  16 passed (16)` | PASS |
| V3 | `npx.cmd vitest run tests/app` | 0 | `Test Files  4 passed (4)`, `Tests  39 passed (39)` | PASS |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | 0 | `Test Files  1 passed (1)`, `Tests  18 passed (18)` | PASS |
| V5 | `npm.cmd test`, four runs | 1, 0, 1, 0 | runs 1 and 3: `Tests  1 failed \| 337 passed (338)`; runs 2 and 4: `Test Files  16 passed (16)`, `Tests  338 passed (338)` | PASS on rerun (section 5.3, PB-17) |
| V6 | prerender check: `/` in the prerender manifest | 0 | `false` | PASS |
| V7 | data and fixture folder check | 0 | `false 0` | PASS |
| V8 | port probe | 0 | `free` | PASS |

The failing test of run 3 was `tests/review/verdict-memory.test.ts > rememberVerdicts > keeps the stored entries and replaces the entry with the same key`, with `EPERM` on the rename of the memory file; run 1 kept only the summary. No file of T-023 is involved. Additional check: the ellipsis of `Uploading…` is U+2026, checked byte by byte.

**T-024, Retry the rename of the verdict memory file when Windows reports it locked.** Review round 1, 2026-12-14, PowerShell.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npx.cmd vitest run tests/review/verdict-memory-rename.test.ts` | 0 | `Tests  4 passed (4)` | PASS |
| V3 | `npx.cmd vitest run tests/review` | 0 | `Test Files  7 passed (7)`, `Tests  113 passed (113)` | PASS |
| V4 | `npm.cmd test` | 0 | `Test Files  17 passed (17)`, `Tests  342 passed (342)` | PASS |
| V5 | data and fixture folder check, after V4 | 0 | `false 0` | PASS |

Additional check, red run: `npx vitest run --config tests/scripts/t024claude/vitest.red.config.mjs` serves the committed version of `src/review/verdict-memory.ts` to the new test file, without changing `src/`. Exit 1, `Tests  3 failed | 1 passed (4)`: the three retry tests fail and the `ENOENT` test passes, as the task's `Before` column states.

#### 4.3.2 Fresh run of the whole suite

Run by Claude on 2026-12-14 at 22:32, PowerShell, at Baseline T-024, on a computer running no other test or build.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| 1 | port probe | 0 | `free` | PASS |
| 2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| 3 | `npx.cmd vitest run --reporter=default --reporter=json --outputFile.json=tests/scripts/batch3/batch3-fresh.json` | 0 | `Test Files  17 passed (17)`, `Tests  342 passed (342)` | PASS |
| 4 | port probe | 0 | `free` | PASS |
| 5 | `git check-ignore .env.local data/verdict-memory.json` | 0 | `.env.local`, `data/verdict-memory.json` | PASS |
| 6 | data and fixture folder check | 0 | `false 0` | PASS |

| Test file | Tests | Passed |
|-----------|-------|--------|
| `tests/server/startup.test.ts` | 18 | 18 |
| `tests/server/reviews.test.ts` | 26 | 26 |
| `tests/app/page.test.tsx` | 6 | 6 |
| `tests/app/review-sections.test.tsx` | 13 | 13 |
| `tests/app/review-upload.test.tsx` | 16 | 16 |
| `tests/app/styles.test.ts` | 4 | 4 |
| `tests/template/generate.test.ts` | 3 | 3 |
| `tests/template/validate.test.ts` | 66 | 66 |
| `tests/checks/code-checks.test.ts` | 57 | 57 |
| `tests/checks/score.test.ts` | 20 | 20 |
| `tests/review/response.test.ts` | 48 | 48 |
| `tests/review/fake.test.ts` | 12 | 12 |
| `tests/review/prompt.test.ts` | 5 | 5 |
| `tests/review/review-requirements.test.ts` | 18 | 18 |
| `tests/review/verdict-memory.test.ts` | 15 | 15 |
| `tests/review/verdict-memory-rename.test.ts` | 4 | 4 |
| `tests/review/job.test.ts` | 11 | 11 |
| **Total** | **342** | **342** |

#### 4.3.3 Analysis and assessment

- Every verification command of every task gave its expected result in the approving review, except T-023 V5, which passed at the second run for a cause outside the task (PB-17). The fresh run confirms all 342 tests at the Baseline: no test of an earlier batch was broken by a later task.
- The tests assert exact values. For each task Claude checked in review that each named test exists, asserts the values of the task, and failed before the change where the task says so: from the red run in the report, from a mutation run (T-018, T-019), or from Claude's own red run (T-024). For T-020 the check rests on the order of the assertions (section 5.3, deviations).
- Beyond the task's tests, the reviews add independent evidence: mutation runs (T-018, T-019, T-021), a search for secrets in the browser bundle (T-021), byte checks of the texts (T-022, T-023), security reviews of the handlers and of the route (T-019, T-020), and a red run against the previous module (T-024).
- PB-10 of batch 2 is closed: T-018 keeps a review going when the memory cannot be written, and T-024 retries the rename when the lock is transient. After T-024 every whole-suite run that Claude made passed at the first run: V4 of T-024 and the fresh run.
- PB-9 did not recur: no run of this batch stopped with `heap out of memory`.
- Every `npm.cmd test` run still prints Node's DEP0190 warning, caused by `spawn("npm.cmd", ["start"], { shell: true })` in the startup test. The arguments are fixed literals; the warning does not affect any result.

#### 4.3.4 Synthesis

Batch 3 verifies, by test or inspection, the 8 V1 requirements its tasks cite for the first time: IF-004, OPS-002, OPS-003, FUN-018, FUN-059, FUN-060, FUN-061, FUN-062. It also completes the verification of FUN-002, FUN-003, FUN-026 and FUN-027, and extends that of FUN-017, DES-006 and DES-008.
- 9 requirements are closed in this batch: IF-004, OPS-002, OPS-003, FUN-002, FUN-003, FUN-018, FUN-026, FUN-027, FUN-060.
- 4 cited by the batch stay open until the results table or the end-to-end test completes them: FUN-017, FUN-059, FUN-061, FUN-062 (section 6.3).

The 7 tasks took 8 review rounds: 7 approvals and 1 `CHANGES REQUIRED` round, for T-021. 2 task revisions were BLOCKED before implementation, one of T-021 and one of T-023, and one report was BLOCKED after implementation, T-018 (section 5.3).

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

### 5.3 Batch 3: T-018 to T-024

**Nonconformances.**

| ID | Task | Kind | Date | Description | Resolution |
|----|------|------|------|-------------|------------|
| NC-15 | T-018 | BLOCKED (report) | 2026-11-29 | Codex implemented the task, and every check passed except V4, which printed `false 3` instead of `false 0`. The three files in `tests/tmp/` were suite logs of Claude's T-017 review, written to the wrong folder. | Claude moved them to `tests/scripts/t017/`. The task did not change. Claude's V4 after the move passed, and the task was approved at the first review. |
| NC-16 | T-021 | BLOCKED | 2026-12-13 | Revision 1 stopped before implementation: AC4 and AC5 assert an absence (no key notice, no key in the page), and the task said they fail before the change. The page of T-020 already met them. | Task revision 2: their `Before` is `passes`; they guard the condition of the notice together with AC3. Nothing else changed. |
| NC-17 | T-021 | CHANGES REQUIRED, round 1 | 2026-12-13 | The AC8 check of the media query, in `tests/app/styles.test.ts`, took the text from the first `{` after `@media (max-width: 47.99rem)` to the last `}` of the file. A mobile `.page` rule written after the media block passed. Claude reproduced it with a mutant stylesheet (`tests/scripts/t021claude/media-mutant.mjs`). | The test finds the closing brace of the media block by counting braces, and checks `.page` in that body alone. The stylesheet did not change. Approved in round 2. |
| NC-18 | T-023 | BLOCKED | 2026-12-14 | Revision 1 swapped the child counts of section 3: the key notice is there when `missingKey` is `true`, so that case has one child more. | Task revision 2: the picker placement sentence, the order-test bullets and AC17 corrected. Approved at the first review. |

**Problems found that are not nonconformances of a task.**

| ID | Found in | Description | Resolution |
|----|----------|-------------|------------|
| PB-13 | T-019 review (`security-engineer`, checked by Claude in `next@16.4.6`) | Because the application has a proxy, Next.js reads the whole body of every `POST` before the handler runs, keeping at most 10 MiB. The `Origin` check and the reader cancel of the handler hold inside the module, not in the running app. | Decided by the human partner on 2026-12-01 (spec § 8.8.1): accepted. A foreign site still starts no review and no AI call. T-020 AC5 and AC6 prove V02 through the running app, with and without `Content-Length`. |
| PB-14 | T-019 review, mutation run | A mutant with one `await Promise.resolve()` between the `running` check and the start of a review passes AC20, because the two uploads go through `validateUpload`, which takes many event-loop turns. | No change: a limit of AC20 as Claude wrote it. The code has no `await` between the two steps, checked by inspection; a 50 ms wait is caught. |
| PB-15 | T-021 review | `npm audit` reports 8 findings in dependencies of exceljs 4.4.0 that existed before the task: `unzipper` 0.10.14 (high, GHSA-2756-j7rr-9464), `glob` 7.2.3 (moderate) and `archiver`, `archiver-utils`, `zip-stream`, `rimraf`, besides `uuid` (PB-2). | Accepted by the human partner on 2026-12-14 (spec § 8.11): exceljs uses them only in its streaming reader and writer, which the application does not use, and never calls the vulnerable `Extract`. |
| PB-16 | T-022 review | Four cases the code handles but no criterion tests: a status other than 200 whose body has a valid `state`; a body that is not JSON; an unmount while a request is in flight; the warning placed after the progress text when the total is 0. Also out of contract: a `done` answer without `results` would throw. | No change: `GET /reviews` always sends `results` with `done` (T-019, T-020). The four cases become criteria only if a later task changes this behaviour. |
| PB-17 | T-023 review, V5 | `npm.cmd test` failed 2 runs in 4, each time in `tests/review/verdict-memory.test.ts` with `EPERM` on the rename of `verdict-memory.json.tmp`: PB-10 of batch 2, hit by a short-lived handle on a just-written file, most likely a scanner. | Closed by T-024: the rename is retried up to 10 times, 50 ms apart, on `EPERM`, `EACCES` and `EBUSY`. With PB-10's job part closed by T-018 (a failed store is ignored), PB-10 is closed. After a final failure the `.tmp` file still stays until the next save. |
| PB-18 | T-019 review | `.gitignore` changed from `.env.local` to `.env*` outside any task; the change was later committed by the human partner (`b2990d3`, 2026-12-13). | No task change. It widens the exclusion; CFG-001 still holds (section 4.3.2, command 5). |

**Deviations from the test procedures.**
- T-018: Codex's V4 failed for the cause in NC-15. Claude's V4 ran after the move.
- T-020: Claude did not reproduce the red run, because it would mean removing a product file. Each of AC1–AC6 asserts the status first, with an expected 200, 422, 503 or 403, so a 404 from a missing route fails all six; the report's red run shows that. AC7 and AC8 were expected to pass before the change, and did.
- T-023: V5 passed at the second run. The task's rerun rule named only the `heap out of memory` of PB-9 and one failing test of `tests/template/validate.test.ts`. The failure of PB-17 was outside both and outside the task; it was recorded in the review and fixed by T-024.
- T-024: the red run used a Vitest configuration in `tests/scripts/t024claude/` that serves the committed version of the module, so that `src/` was not edited.
- Batch 3 fresh run: the suite was run as `npx.cmd vitest run` with a JSON reporter added, to record the per-file counts. It runs the same tests as `npm.cmd test` (`vitest run`).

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

### 6.3 Batch 3: T-018 to T-024

Test ids are `file > describe > it`, or the acceptance criteria of the task named.

| Requirement | Verified by | Result | Close-out |
|-------------|-------------|--------|-----------|
| IF-004 | `tests/review/job.test.ts`, T-018 AC1 (23 requirements sent as 10, 10, 3, in file order) | PASS | Closed |
| OPS-003 | `tests/review/job.test.ts`, T-018 AC5 | PASS | Closed |
| FUN-026 | `tests/review/job.test.ts`, T-018 AC3, AC7 (requirements found in memory not sent) | PASS | Closed |
| FUN-027 | `tests/review/job.test.ts`, T-018 AC4, AC10; `tests/review/verdict-memory-rename.test.ts`, T-024 AC1–AC4 | PASS | Closed |
| FUN-002 | `tests/server/reviews.test.ts`, T-019 AC8–AC13, AC15; `tests/server/startup.test.ts`, T-020 AC2, AC5, AC6 (V01 and V02 through the running app, no review started) | PASS | Closed |
| FUN-003 | `tests/server/reviews.test.ts`, T-019 AC13, AC14; `tests/app/review-upload.test.tsx`, T-023 AC7–AC10 | PASS | Closed |
| FUN-018 | `tests/review/job.test.ts`, T-018 AC2; `tests/server/reviews.test.ts`, T-019 AC18; `tests/app/review-sections.test.tsx`, T-022 AC4, AC5, AC10 | PASS | Closed |
| OPS-002 | `tests/server/reviews.test.ts`, T-019 AC3, AC15; `tests/server/startup.test.ts`, T-020 AC2, AC3, T-021 AC9; `tests/app/page.test.tsx`, T-021 AC3–AC5; `tests/app/review-upload.test.tsx`, T-023 AC11 | PASS | Closed |
| FUN-060 | `tests/app/page.test.tsx`, T-021 AC6 | PASS | Closed |
| DES-006 | `tests/server/reviews.test.ts`, T-019 AC1–AC3 (selection read at every upload) | PASS | Closed |
| DES-008 | `tests/server/startup.test.ts`, T-020 AC7 (`Host` on `/reviews`) | PASS | Closed |
| FUN-017 | `tests/review/job.test.ts`, T-018 AC8 (C1–C3 and the reason returned with NOT EVALUATED) | PASS | Open: the results table and the export must still report C1–C3 |
| FUN-059 | `tests/review/job.test.ts`, T-018 AC9 | PASS | Open: the results table must show every result |
| FUN-061 | `tests/server/reviews.test.ts`, T-019 AC19–AC21; `tests/app/review-upload.test.tsx`, T-023 AC12 | PASS | Open: the end-to-end test must prove one review at a time through the running app |
| FUN-062 | `tests/server/reviews.test.ts`, T-019 AC4, AC17, AC18; `tests/server/startup.test.ts`, T-020 AC1; `tests/app/review-sections.test.tsx`, T-022 AC1, AC3–AC9 | PASS | Open: the results table must show the last review's results; the end-to-end test must prove the state shared across requests in the running app |

Open issues of the batch:
- PB-9, a constraint of the computer, not seen in this batch;
- PB-11, an input to the export task;
- PB-14 and PB-16, limits of the criteria, with no defect found;
- the residual risks PB-3, PB-4, PB-12, PB-13 and PB-15, accepted for V1.

PB-10 is closed (PB-17). No test failed in the fresh run at the Baseline.

Cross-references to separate test analyses: the review scripts in `tests/scripts/` (`t018claude`, `t019claude`, `t020claude`, `t021claude`, `t022claude`, `t023claude`, `t024claude`, `batch3`), cited in the reviews.
