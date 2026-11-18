# Task Index

| ID | Task | Kind | Spec | Requirements | Depends on | Status |
|----|------|------|------|--------------|------------|--------|
| T-001 | [Serve the application on 127.0.0.1:3000 with `npm start`](T-001-serve-app-on-loopback.md) | DEV | 2026-11-18-v1-requirements-reviewer-design.md | DES-001, OPS-001, DES-007 | none | IN PROGRESS |

## V1 plan

The next tasks of V1, in order. Each task file is written only after the task before it is `APPROVED`, so that it cites code that exists.

| # | Task | Requirements |
|---|------|--------------|
| 2 | Reject requests with a foreign `Host` header | DES-008 |
| 3 | Template definition and template download | FUN-001, DES-002 |
| 4 | Validation of the uploaded file | FUN-002, FUN-003, FUN-004 |
| 5 | Code checks C1–C3 | FUN-005, FUN-006, FUN-007, FUN-008 |
| 6 | Score and status | FUN-015, FUN-016, FUN-017, DES-003 |
| 7 | `reviewRequirements` interface, response schema, fake implementation | DES-004, DES-006, IF-002 |
| — | Documentation batch 1 | — |
| 8 | Claude implementation of `reviewRequirements` and system prompt | FUN-009 to FUN-014, IF-001, IF-003, IF-005, IF-006, DES-005 |
| 9 | Verdict memory | FUN-026, FUN-027, FUN-029, CFG-001 |
| 10 | Review job: batching, progress, failure handling | FUN-018, IF-004, OPS-003 |
| 11 | Results page: table, clear memory control, missing key message | FUN-019, FUN-028, OPS-002, OPS-004 |
| 12 | Export of the reviewed file | FUN-020 to FUN-025 |
| 13 | End-to-end test with the fake AI | all FUN, through the page |
| 14 | Live test against the AI service on reference requirements | FUN-009 to FUN-014 |
| — | Documentation batch 2, closing V1 | — |
