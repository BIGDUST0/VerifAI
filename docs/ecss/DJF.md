# Design Justification File (DJF)

| | |
|---|---|
| Document | DJF |
| DRD | ECSS-E-ST-10C Rev.1 (15 February 2017), Annex K |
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

- Updated in the documentation batch that follows every 7th approved development task, and at the close of each version. The Baseline is the last task the update covers.
- Trade-offs come from the Approaches section of each spec in `docs/specs/`.
- Verification evidence comes from `docs/ecss/TR.md` and the reviews in `docs/reviews/`.
- This document is used as context only when its Baseline is the last `APPROVED` task in `docs/tasks/INDEX.md`. Otherwise the sources are the specs, tasks, reviews, and reports.

## 1 Introduction

Pending: first batch.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | `docs/ecss/TS.md` |
| AD-2 | `docs/ecss/DDF.md` |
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

Pending: first batch.

## 4 Design Justification File Synthesis

Pending: first batch.

## 5 Justification of the Functional Architecture

Pending: first batch.

## 6 Justification of the Physical Architecture

Pending: first batch. Reused products (COTS) include the libraries and AI models the application depends on.

## 7 Development Activities and Synthesis of Development Results

Pending: first batch. One entry per development activity of the batch: inputs, results, synthesis.

## 8 Verification Activities and Synthesis of Results

### 8.1 Verification plan

Not applicable as a document: the verification approach is the pipeline in `.claude/CLAUDE.md`. Each task defines its acceptance criteria and verification commands, and Claude verifies each task independently in review.

### 8.2 Qualification verification and synthesis of results

#### 8.2.1 Qualification evidence

Pending: first batch.

#### 8.2.2 Implementation of the qualification plan

Pending: first batch.

#### 8.2.3 Validation of models

Pending: first batch. This covers the AI models the application uses to evaluate requirements: how their output is validated.

#### 8.2.4 Requirements status log

Pending: first batch. One row per TS requirement:

| Requirement | Verification (task, method) | Justification acquired | Justification to acquire | Status |
|-------------|-----------------------------|------------------------|--------------------------|--------|

#### 8.2.5 Manufacturing process status log

Not applicable: the product is software and has no manufacturing processes.

### 8.3 Acceptance verification

Pending: first batch.

## 9 Justification of System Technical Budgets and Margins

Pending: first batch. Only the budgets the TS specifies; see DDF section 6.

## 10 Justification of Constraints Imposed by the System Design

### 10.1 Design constraints on the production

Pending: first batch. For this product, production means building and packaging a release.

### 10.2 System design constraints for operation

Pending: first batch.

### 10.3 System design constraints for transportation and storage

Not applicable: the product is software distributed electronically. It has no physical transportation or storage.

### 10.4 System design constraints for maintainability

Pending: first batch.

## 11 Constituent Documents

### 11.1 Trade-off reports

Pending: first batch. One entry per spec: the alternatives considered, what each traded off, the choice, and who made it.

### 11.2 Requirements traceability matrix

Pending: first batch.

| Requirement | Spec | Tasks | Test report entry | Status |
|-------------|------|-------|-------------------|--------|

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
