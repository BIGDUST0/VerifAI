# Test Report (TR)

| | |
|---|---|
| Document | TR |
| DRD | ECSS-E-ST-10-02C Rev.1 (1 February 2018), Annex C |
| Product | Requirements review application |
| Issue / Revision | 0 / 0 (skeleton) |
| Date | 2026-11-18 |
| Baseline | none (no task approved yet) |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |

## How This Document Is Maintained

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. Each batch adds one subsection to sections 4, 5, and 6. Earlier batches are never edited.
- The results are Claude's own: the verification runs recorded in each task's review, plus one fresh run of the whole test suite at the time of the batch. Codex's task reports are not evidence for this document.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

This report records, batch by batch, the execution and results of the tests that verify the application against its technical requirements. A batch covers the development tasks approved since the previous batch.

Open issues, assumptions and constraints: Pending: first batch.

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

## 4 Test Results

Pending: first batch. One subsection per batch, `4.n Batch n: T-xxx to T-yyy`, containing:

- execution dates;
- as-run results: for each task, each verification command with its exit code, the output line that shows the result, and PASS or FAIL;
- the fresh run of the whole test suite at the time of the batch;
- analysis and assessment of the results;
- synthesis of the batch.

## 5 Anomalies

Pending: first batch. One subsection per batch: deviations from the test procedures, nonconformances (`CHANGES REQUIRED` rounds, `BLOCKED` tasks), and problems found.

## 6 Conclusions

Pending: first batch. One subsection per batch:

| Requirement | Verified by | Result | Close-out |
|-------------|-------------|--------|-----------|

Plus the open issues of the batch, and cross-references to separate test analyses.
