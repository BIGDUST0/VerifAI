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
| T-019 | [Upload a requirements file, start one review at a time, and report its state, in request handlers](T-019-review-handlers.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002 (no AI call for a rejected file), FUN-003, FUN-061, FUN-062 (state served), OPS-002 (validation without a key, no review); state served for FUN-018 | T-018 | APPROVED |
| T-020 | [Serve the review handlers at `/reviews` in the running app](T-020-reviews-route.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002 (V01, V02 through the running app), OPS-002 (through the running app) | T-019 | APPROVED |
| T-021 | [Lay out the page in four sections, with styles and the missing key notice](T-021-page-foundation.md) | DEV | 2026-12-13-v1-page-and-converter-design.md | OPS-002 (the page shows the missing key and how to set it), FUN-060 | T-020 | APPROVED |
| T-022 | [Show the state of the review on load and while it runs](T-022-review-progress.md) | DEV | 2026-12-13-v1-page-and-converter-design.md | FUN-018, FUN-062 | T-021 | APPROVED |
| T-023 | [Upload a file from section 3 and show every answer of the server](T-023-review-upload.md) | DEV | 2026-12-13-v1-page-and-converter-design.md | FUN-003, OPS-002 (validation without a key), FUN-061 (the refusal shown) | T-022 | APPROVED |
| T-024 | [Retry the rename of the verdict memory file when Windows reports it locked](T-024-memory-rename-retry.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-027 | T-023 | APPROVED |
| T-025 | [Show the results of the last review in a table in section 4](T-025-results-table.md) | DEV | 2026-12-13-v1-page-and-converter-design.md | FUN-019 (the table), FUN-017 (NOT EVALUATED shown with no score and with C1–C3) | T-027 | APPROVED |
| T-026 | [Update the Software User Manual to Baseline T-024](T-026-sum-baseline-t024.md) | DOC | 2026-11-18-ecss-documentation-design.md | none | T-024 | APPROVED |
| T-027 | [Measure the call limits of the validation tests on the fastest of three calls](T-027-fastest-of-three.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002 | T-026 | APPROVED |
| T-028 | [Open the details of a requirement from its row in the results table](T-028-details-panel.md) | DEV | 2026-12-13-v1-page-and-converter-design.md | FUN-019 (the details), FUN-012, FUN-013 | T-025 | APPROVED |
| T-029 | [Separate the upload outcome from the review progress in section 3](T-029-notice-spacing.md) | DEV | 2026-12-13-v1-page-interface-design.md | FUN-003 | T-028 | APPROVED |
| T-030 | [Highlight the new words of a suggested requirement](T-030-highlight-changes.md) | DEV | 2026-12-13-v1-page-interface-design.md | FUN-069 | T-029 | APPROVED |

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
| 6b | T-020: route `src/app/reviews/route.ts` serving the T-019 handlers at `/reviews` with `process.env` and `data/verdict-memory.json`, proven with the app running and no key. FUN-061 and FUN-062 through the running app move to order 9 (spec § 8.8.1, "Test della route") | DEV | FUN-002, OPS-002, through the running app |
| 7 | Page and converter, `docs/specs/2026-12-13-v1-page-and-converter-design.md` (approved 2026-12-13) with its interface specification `docs/specs/2026-12-13-v1-page-interface-design.md`, in seven tasks: | — | — |
| 7a | T-021: page foundation: test tooling (jsdom, React Testing Library), tokens and base styles, the four sections, section 1, the missing key notice (page rendered per request), the memory notice | DEV | OPS-002 (notice), FUN-060 |
| 7a2 | T-022: page, progress and reconnection: `GET /reviews` on load and every second while a review runs, state texts, empty states of section 4 | DEV | FUN-018, FUN-062 |
| 7a3 | T-023: page, upload: picker of section 3, `POST /reviews` and every response, error list | DEV | FUN-003, OPS-002 (validation without a key) |
| 7a4 | T-024: retry the rename of `data/verdict-memory.json` on `EPERM`, `EACCES`, `EBUSY` (defect found in the T-023 review, decided by the human partner on 2026-12-14). It is the 21st `DEV` task: documentation batch 3 follows its approval, before T-025 | DEV | FUN-027 |
| 7a5 | Documentation batch 3: DDF, DJF, TR updated by Claude on 2026-12-14 to Baseline T-024; SUM by T-026. Closed 2026-12-14 | DOC | — |
| 7a6 | T-027: the eight call limits of `tests/template/validate.test.ts` apply to the fastest of three calls (T-025 BLOCKED on 2026-12-15 by a timing test, spec V1 § 8.10). It comes before T-025. Approved 2026-12-15 | DEV | FUN-002 |
| 7b | Page, section 4, split on 2026-12-14 in three (page spec § 8.1.3): | — | — |
| 7b1 | T-025: results table without the `Details` column | DEV | FUN-019 (the table), FUN-017 |
| 7b2 | T-028: `Details` column and details panel, with the table width of interface § 2.2 | DEV | FUN-019 (the details), FUN-012, FUN-013 |
| 7b2a | T-029: space between the two notices of section 3 (decided by the human partner on 2026-12-15) | DEV | FUN-003 |
| 7b3 | T-030 (written on 2026-12-15 together with T-029, at the human partner's request): differences highlighted in the suggested requirement | DEV | FUN-069 |
| 7c | Clear memory: `DELETE /memory` and the control of section 3 | DEV | FUN-028, FUN-070, OPS-004 |
| 7d | Converter: module, `POST /convert`, shared `Origin` and size checks moved out of `src/server/reviews.ts` | DEV | FUN-063 to FUN-066, FUN-068 |
| 7e | Page, section 2: convert your file | DEV | FUN-067, FUN-068 |
| 8 | Export of the reviewed file | DEV | FUN-020 to FUN-025 |
| 9 | End-to-end test with the fake AI, the converter included. It also proves, through the running app, one review at a time and the shared state across requests, and decides how the test keeps the user's `data/verdict-memory.json` untouched | DEV | all FUN, through the page; FUN-061, FUN-062 |
| 10 | Live test against the AI service on reference requirements; also checks `REVIEW_EFFORT` and `REVIEW_MAX_TOKENS` (spec § 8.8.6) | DEV | FUN-009 to FUN-014, IF-006 |
| — | Documentation batch closing V1 (batch 4, since batch 3 follows T-024) | DOC | — |

## V1.1 plan

Traceability to the customer requirements, `docs/specs/2026-11-25-v1.1-traceability-design.md`, requirements FUN-030 to FUN-057, IF-007 to IF-010, OPS-005 to OPS-007, CFG-002, DES-010 to DES-018 in `docs/ecss/TS.md`. Its tasks are written after the documentation batch that closes V1. Only the template column is part of V1 (T-013).
