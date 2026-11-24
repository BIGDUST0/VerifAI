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
| T-008 | [Update the Software User Manual to Baseline T-007](T-008-sum-baseline-t007.md) | DOC | 2026-11-18-ecss-documentation-design.md | none | T-007 | IN PROGRESS |

## V1 plan

The next tasks of V1, in order. Each task file is written only after the task before it is `APPROVED`, so that it cites code that exists. Task IDs are given when the file is written. A documentation batch follows every 7th approved `DEV` task (`.claude/CLAUDE.md`): batch 2 follows the 14th, whichever task it is.

| Order | Task | Kind | Requirements |
|-------|------|------|--------------|
| 1 | Documentation batch 1: DDF, DJF, TR updated by Claude; SUM by T-008 | DOC | — |
| 2 | Give the unstable test T-005 AC27 a time limit that covers its fixture (`docs/ecss/TR.md` § 5.1, PB-5) | DEV | FUN-002 |
| 3 | `reviewRequirements` interface, response schema, fake implementation | DEV | DES-004, DES-006, IF-002 |
| 4 | Claude implementation of `reviewRequirements` and system prompt | DEV | FUN-009 to FUN-014, IF-001, IF-003, IF-005, IF-006, DES-005 |
| 5 | Verdict memory | DEV | FUN-026, FUN-027, FUN-029, CFG-001 |
| 6 | Review job: batching, progress, failure handling | DEV | FUN-018, IF-004, OPS-003 |
| 7 | Results page: table, clear memory control, missing key message | DEV | FUN-019, FUN-028, OPS-002, OPS-004 |
| 8 | Export of the reviewed file | DEV | FUN-020 to FUN-025 |
| 9 | End-to-end test with the fake AI | DEV | all FUN, through the page |
| 10 | Live test against the AI service on reference requirements | DEV | FUN-009 to FUN-014 |
| — | Documentation batch 3, closing V1 | DOC | — |
