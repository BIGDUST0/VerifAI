# Task Index

| ID | Task | Kind | Spec | Requirements | Depends on | Status |
|----|------|------|------|--------------|------------|--------|
| T-001 | [Serve the application on 127.0.0.1:3000 with `npm start`](T-001-serve-app-on-loopback.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-001, OPS-001, DES-007 | none | APPROVED |
| T-002 | [Reject requests with a foreign `Host` header](T-002-reject-foreign-host-header.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-008 | T-001 | APPROVED |
| T-003 | [Remove the development server script](T-003-remove-dev-script.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-009 | T-002 | APPROVED |
| T-004 | [Serve the requirements template for download](T-004-download-template.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-001, DES-002 | T-003 | APPROVED |
| T-005 | [Validate an uploaded requirements file](T-005-validate-uploaded-file.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | FUN-002, FUN-003, FUN-004 | T-004 | IN PROGRESS |

## V1 plan

The next tasks of V1, in order. Each task file is written only after the task before it is `APPROVED`, so that it cites code that exists.

| # | Task | Requirements |
|---|------|--------------|
| 6 | Code checks C1–C3 | FUN-005, FUN-006, FUN-007, FUN-008 |
| 7 | Score and status | FUN-015, FUN-016, FUN-017, DES-003 |
| — | Documentation batch 1 | — |
| 8 | `reviewRequirements` interface, response schema, fake implementation | DES-004, DES-006, IF-002 |
| 9 | Claude implementation of `reviewRequirements` and system prompt | FUN-009 to FUN-014, IF-001, IF-003, IF-005, IF-006, DES-005 |
| 10 | Verdict memory | FUN-026, FUN-027, FUN-029, CFG-001 |
| 11 | Review job: batching, progress, failure handling | FUN-018, IF-004, OPS-003 |
| 12 | Results page: table, clear memory control, missing key message | FUN-019, FUN-028, OPS-002, OPS-004 |
| 13 | Export of the reviewed file | FUN-020 to FUN-025 |
| 14 | End-to-end test with the fake AI | all FUN, through the page |
| — | Documentation batch 2 | — |
| 15 | Live test against the AI service on reference requirements | FUN-009 to FUN-014 |
| — | Documentation batch 3, closing V1 | — |
