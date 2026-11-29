# Task Index

| ID | Task | Kind | Spec | Requirements | Depends on | Status |
|----|------|------|------|--------------|------------|--------|
| T-001 | [Serve the application on 127.0.0.1:3000 with `npm start`](T-001-serve-app-on-loopback.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-001, OPS-001, DES-007 | none | APPROVED |
| T-002 | [Reject requests with a foreign `Host` header](T-002-reject-foreign-host-header.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-008 | T-001 | APPROVED |
| T-003 | [Remove the development server script](T-003-remove-dev-script.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-009 | T-002 | APPROVED |
| T-004 | [Serve the requirements template for download](T-004-download-template.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-001, DES-002 | T-003 | APPROVED |
| T-005 | [Validate an uploaded requirements file](T-005-validate-uploaded-file.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002, FUN-003, FUN-004 | T-004 | APPROVED |
| T-006 | [Run code checks C1–C3 on a requirement](T-006-code-checks.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-005, FUN-006, FUN-007, FUN-008 | T-005 | APPROVED |
| T-007 | [Compute the score and status of a requirement](T-007-score-and-status.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-015, FUN-016, FUN-017, DES-003 | T-006 | APPROVED |
| T-008 | [Update the Software User Manual to Baseline T-007](T-008-sum-baseline-t007.md) | DOC | 2026-11-18-ecss-documentation-design.md | none | T-007 | APPROVED |
| T-009 | [Give the slow-fixture validation tests a time limit that covers their fixture](T-009-test-time-limits.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002 | T-008 | APPROVED |
| T-010 | [Validate the response of the AI service](T-010-validate-ai-response.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | IF-002; rules of FUN-009 to FUN-014 | T-009 | APPROVED |
| T-011 | [Simulate the AI review with recorded responses](T-011-fake-reviewer.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-006 (fake only) | T-010 | APPROVED |
| T-012 | [Define the system prompt and the request message of the AI review](T-012-prompt-and-request.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-005; IF-003 (request content) | T-011 | APPROVED |
| T-013 | [Add the `Traceability` column to the requirements template](T-013-traceability-column.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-001, FUN-002 (V04, V12), FUN-004, IF-003 | T-012 | APPROVED |
| T-014 | [Review requirements with Claude, and select the simulated AI with `REVIEWER_FAKE_AI`](T-014-claude-reviewer.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | IF-001, IF-003, IF-005, DES-004, DES-006 | T-013 | APPROVED |
| T-015 | [Store and recall AI verdicts in the verdict memory file](T-015-verdict-memory.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-026 (key and lookup), FUN-027 (what is stored), FUN-029, FUN-058, CFG-001 | T-014 | APPROVED |
| T-016 | [Update the Software User Manual to Baseline T-015](T-016-sum-baseline-t015.md) | DOC | 2026-11-18-ecss-documentation-design.md | none | T-015 | APPROVED |
| T-017 | [Present the project in a README](T-017-readme.md) | DOC | 2026-11-29-readme-design.md | none | T-016 | APPROVED |
| T-018 | [Run a review over the validated requirements, with the verdict memory and groups of 10](T-018-review-job.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | IF-004, OPS-003, FUN-026 (no AI call for a stored result), FUN-027 (every valid result stored), FUN-059, FUN-017 (C1–C3 reported); progress count of FUN-018 | T-015 | APPROVED |
| T-019 | [Upload a requirements file, start one review at a time, and report its state, in request handlers](T-019-review-handlers.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002 (no AI call for a rejected file), FUN-003, FUN-061, FUN-062 (state served), OPS-002 (validation without a key, no review); state served for FUN-018 | T-018 | IN PROGRESS |

## V1 plan

The next tasks of V1, in order. Each task file is written only after the task before it is `APPROVED`, so that it cites code that exists. Task IDs are given when the file is written. A documentation batch follows every 7th approved `DEV` task (`.claude/CLAUDE.md`): batch 2 follows the 14th, whichever task it is.

| Order | Task | Kind | Requirements |
|-------|------|------|--------------|
| 1 | Documentation batch 1: DDF, DJF, TR updated by Claude; SUM by T-008. Closed 2026-11-24 | DOC | — |
| 2 | T-009: time limits of the slow-fixture validation tests (`docs/ecss/TR.md` § 5.1, PB-5) | DEV | FUN-002 |
| 3 | T-010: response schema and its validation | DEV | IF-002; rules of FUN-009 to FUN-014 |
| 3b | T-011: interface types and simulated AI with recorded responses | DEV | DES-006 (fake only) |
| 4 | T-012: system prompt and request message | DEV | DES-005; IF-003 (request content) |
| 4a | T-013: `Traceability` column in the template, ignored by the review (added 2026-11-25 with the V1.1 design: one template for every version) | DEV | FUN-001, FUN-002 (V04, V12), FUN-004, IF-003 |
| 4b | T-014: Claude implementation of `reviewRequirements` and selection by `REVIEWER_FAKE_AI`. IF-006 (key from `.env.local`) is proven by the live test of order 10, which is the first to use the real key | DEV | IF-001, IF-003, IF-005, DES-004, DES-006 |
| 5 | T-015: verdict memory file, key, store and recall. It is the 14th `DEV` task: documentation batch 2 follows its approval | DEV | FUN-026 (key and lookup), FUN-027 (what is stored), FUN-029, FUN-058, CFG-001 |
| 5a | Documentation batch 2: DDF, DJF, TR updated by Claude on 2026-11-29 to Baseline T-015; SUM by T-016. Closed 2026-11-29 | DOC | — |
| 6 | T-018: `runReview`, the review job as a library function: groups of 10, progress count, failure handling, skipping the AI for requirements found in the verdict memory, storing every valid result, continuing when the memory cannot be written | DEV | IF-004, OPS-003, FUN-026, FUN-027, FUN-059, FUN-017 (C1–C3); progress count of FUN-018 |
| 6a | T-019: request handlers in `src/server/reviews.ts` (split on 2026-11-29 from the routes task): `Origin` check, 5 MB limit before reading the body, validation with the first 500 errors and IDs cut at 100 characters, one review at a time, state of the last review, selection of the reviewer and of the requested model | DEV | FUN-002 (no AI call for a rejected file), FUN-003, FUN-061, FUN-062 (state served), OPS-002 (validation without a key, no review); state served for FUN-018 |
| 6b | Route `src/app/reviews/route.ts` serving the T-019 handlers at `/reviews` with `process.env` and `data/verdict-memory.json`, proven with the app running | DEV | FUN-002, FUN-003, FUN-061, OPS-002, through the running app |
| 7 | Page: upload, error list, notice about the memory file, progress refreshed every second, results table, clear memory control, missing key notice with instructions (validation still available), reconnection to the running or last review on load | DEV | FUN-003, FUN-018, FUN-019, FUN-028, FUN-060, FUN-062, OPS-002, OPS-004 |
| 8 | Export of the reviewed file | DEV | FUN-020 to FUN-025 |
| 9 | End-to-end test with the fake AI | DEV | all FUN, through the page |
| 10 | Live test against the AI service on reference requirements; also checks `REVIEW_EFFORT` and `REVIEW_MAX_TOKENS` (spec § 8.8.6) | DEV | FUN-009 to FUN-014, IF-006 |
| — | Documentation batch 3, closing V1 | DOC | — |

## V1.1 plan

Traceability to the customer requirements, `docs/specs/2026-11-25-v1.1-traceability-design.md`, requirements FUN-030 to FUN-057, IF-007 to IF-010, OPS-005 to OPS-007, CFG-002, DES-010 to DES-018 in `docs/ecss/TS.md`. Its tasks are written after documentation batch 3 closes V1. Only the template column is part of V1 (T-013).
