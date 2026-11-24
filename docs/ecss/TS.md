# Technical Requirements Specification (TS)

| | |
|---|---|
| Document | TS |
| DRD | ECSS-E-ST-10-06C (6 March 2009), Annex A |
| Product | Requirements review application |
| Issue / Revision | 1 / 6 |
| Date | 2026-11-23 |
| Baseline | Version: V1 |
| Owner | Claude |

## Change Log

| Issue / Rev. | Date | Baseline | Change |
|--------------|------|----------|--------|
| 0 / 0 | 2026-11-18 | none | Skeleton created from the DRD |
| 1 / 0 | 2026-11-18 | V1 | Requirements of V1, from `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` |
| 1 / 1 | 2026-11-18 | V1 | DES-009 added: no script starts the development server (security review of T-002) |
| 1 / 2 | 2026-11-19 | V1 | FUN-001: the downloaded template is named `requirements-template-v1.xlsx` (decided by the human partner while writing T-004) |
| 1 / 3 | 2026-11-19 | V1 | Table 7-1: V07 ignores letter case, hyphens and full stops; V10 accepts method names and aliases in any letter case (decided by the human partner while writing T-005) |
| 1 / 4 | 2026-11-22 | V1 | Table 7-1: V01 covers a row numbered above 1 048 576; the cells of a merged range other than the top-left one are empty (decided by the human partner after round 2 of the T-005 review) |
| 1 / 5 | 2026-11-22 | V1 | Table 7-1: V12 added, a limit of 10 000 000 characters on the text of columns A, B and C (decided by the human partner after round 5 of the T-005 review) |
| 1 / 6 | 2026-11-23 | V1 | Table 7-2 rule 4: any whitespace separates the words of a term; FUN-007: terms reported once each, in order of first occurrence (decided by the human partner while writing T-006) |

## How This Document Is Maintained

- The TS of a version is written together with the design of that version, before its tasks. Every task cites the IDs of the requirements it implements.
- A requirement that changes is updated here when it changes, with a new revision and a Change Log line. Requirement IDs are never reused.
- This document is used as context only when its Baseline matches the version under development.

## 1 Introduction

This specification states the technical requirements of V1 of the requirements review application. V1 reads a set of technical requirements from an Excel file, evaluates each requirement against the rules of ECSS-E-ST-10-06C clause 8 and the verification methods of ECSS-E-ST-10-02C, and returns a score, a status, an improved formulation, and a verification method suggestion.

It is prepared at the start of V1 development, to give each development task a requirement to implement and each test a requirement to verify.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | ECSS-E-ST-10-06C, Technical requirements specification, 6 March 2009 |
| AD-2 | ECSS-E-ST-10-02C Rev.1, Verification, 1 February 2018 |
| AD-3 | `docs/specs/2026-11-18-v1-requirements-reviewer-design.md`, V1 design, approved 2026-11-18 |

### 2.2 Reference documents

| ID | Document |
|----|----------|
| RD-1 | ECSS-E-ST-10C Rev.1, System engineering general requirements, 15 February 2017 |
| RD-2 | ECSS-E-ST-10-03C Rev.1, Testing, 31 May 2022 |
| RD-3 | ECSS-E-ST-40C Rev.1, Software, 30 April 2025 |

## 3 User's Need Presentation

Engineers write technical requirements that are later used to design, build and verify a product. A requirement that is ambiguous, compound, unverifiable or without a verification method causes rework downstream. Checking a set of requirements against ECSS-E-ST-10-06C by hand is slow and inconsistent between reviewers.

- **What the product does:** it reviews a set of requirements written in English, scores each one against a fixed checklist derived from AD-1 and AD-2, and suggests a better formulation and verification method where the requirement falls short.
- **Who uses it:** one engineer at a time, on their own computer. The engineer corrects the requirements outside the product and submits them again until every requirement is GREEN.
- **Related products:** the consolidated requirements are the input of V2, which generates test cases and procedures. V1 is self-contained: it needs no other product of this project to meet its user's need.

## 4 Selected Concept / Product Presentation

A web application that runs on the engineer's computer and is used through a browser on the same computer.

- The engineer downloads an Excel template, fills it in, and uploads it.
- The application validates the file, then evaluates each requirement with two kinds of checks:
  - checks performed by the application's own code, which always give the same result for the same text;
  - checks judged by an external AI service (Anthropic Claude API), which also writes the findings and the suggestions.
- The score and the status are computed by the application's code from the check results, never by the AI service.
- AI results for a requirement whose text and verification method have not changed are reused from a local verdict memory.
- The results are shown in the page and exported as an annotated Excel file.

## 5 Life Profile Description

| ID | Situation | Description |
|----|-----------|-------------|
| LP-1 | Installation | The engineer installs the application's dependencies and configures the AI service key. |
| LP-2 | Review session | The engineer starts the application, downloads the template, uploads requirements, reads the results, downloads the annotated file. Repeated until every requirement is GREEN. |
| LP-3 | Maintenance | A developer changes the template definition, the checklist, the thresholds, or the AI service implementation. |

## 6 Environment and Constraints Description

| ID | Environment | Description |
|----|-------------|-------------|
| EN-1 | Host computer | Windows 11 personal computer with Node.js 24 and npm 11. |
| EN-2 | Browser | A current desktop browser on EN-1. |
| EN-3 | Network | EN-1 has internet access to the Anthropic API. The application is not reachable from other computers. |
| EN-4 | Data | Requirements are not classified and may be sent to the external AI service. |

## 7 Requirements

### 7.1 Conventions

- **Wording:** ECSS-E-ST-10-06C clause 8. "shall" for a requirement, "should" for a recommendation, "may" for a permission, "can" for a capability. None of the terms listed in clause 8.3.3 is used.
- **Identifier:** `<TYPE>-<NNN>`, with the type from the table below. The life profile situation is an attribute, not part of the identifier.
- **Verification method:** ECSS-E-ST-10-02C. `T` test, `A` analysis, `R` review of design, `I` inspection.
- **Attributes:** every requirement states its identifier, text, verification method, life profile situation, tolerance where it has a parameter, justification, and source.
- **Source:** the section of AD-3 the requirement comes from.

| Type | Code | ECSS-E-ST-10-06C clause |
|------|------|-------------------------|
| Functional | FUN | 6.2.2 |
| Mission | MIS | 6.2.3 |
| Interface | IF | 6.2.4 |
| Environmental | ENV | 6.2.5 |
| Operational | OPS | 6.2.6 |
| Human factor | HF | 6.2.7 |
| Integrated logistics support | ILS | 6.2.8 |
| Physical | PHY | 6.2.9 |
| Product assurance induced | PA | 6.2.10 |
| Configuration | CFG | 6.2.11 |
| Design | DES | 6.2.12 |
| Verification | VER | 6.2.13 |

V1 has no mission, environmental, integrated logistics support, physical, product assurance induced, or verification requirements.

### 7.2 Requirements by type

#### 7.2.1 Functional requirements (FUN)

**Template and validation**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-001 | The application shall provide for download an `.xlsx` template named `requirements-template-v1.xlsx` containing a sheet `Requirements` whose row 1 holds `ID`, `Requirement`, `Verification Method` in columns A, B, C, and a sheet `_meta` holding `template_version` in cell A1 and `1` in cell B1. | T | LP-2 | none | One input format makes the reading reliable | 8.2 |
| FUN-002 | The application shall reject an uploaded file that violates any rule of Table 7-1, without sending any of its content to the AI service. | T | LP-2 | none | An invalid file gives wrong results or wastes AI cost | 8.3 |
| FUN-003 | The application shall list every violation of Table 7-1 found in a rejected file, each with the rule code and, where the rule concerns a cell, its row number and column name. | T | LP-2 | none | The engineer fixes every error in one pass | 8.3 |
| FUN-004 | The application shall ignore every row of sheet `Requirements` below row 1 whose cells in columns A, B, and C are all empty. | T | LP-2 | none | Empty rows at the end of a sheet are common | 8.3 |

**Code checks**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-005 | The application shall set check C1 to PASS when the requirement text contains the word `shall` at least once, compared without regard to letter case, and to FAIL otherwise. | T | LP-2 | none | ECSS-E-ST-10-06C 8.3.2a | 8.4 |
| FUN-006 | The application shall set check C2 to FAIL when the requirement text contains at least one term of Table 7-2 under the matching rules of Table 7-2, and to PASS otherwise. | T | LP-2 | none | ECSS-E-ST-10-06C 8.3.3 | 8.4 |
| FUN-007 | The application shall report, for each requirement where C2 is FAIL, every term of Table 7-2 found in its text, each once, in the order of its first occurrence in the text. | T | LP-2 | none | The engineer sees what to remove | 8.4 |
| FUN-008 | The application shall set check C3 to PASS when the Verification Method cell holds at least one method, and to FAIL when it is empty. | T | LP-2 | none | ECSS-E-ST-10-06C 8.2.9a | 8.4 |

**AI checks and suggestions**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-009 | The application shall obtain from the AI service, for each requirement, a result PASS, FAIL, or N/A for each check of Table 7-3, where N/A is accepted only for the checks Table 7-3 marks as able to be N/A. | T | LP-2 | none | The score is built from single, visible checks | 8.4 |
| FUN-010 | The application shall obtain from the AI service a finding of one sentence for each AI check whose result is FAIL. | T | LP-2 | none | The engineer sees why a check failed | 8.4 |
| FUN-011 | The application shall obtain from the AI service, when check S1 is FAIL, a finding that lists each spelling correction in the form `<wrong> → <correct>`. | T | LP-2 | none | Decided by the human partner | 8.4 |
| FUN-012 | The application shall obtain from the AI service a suggested requirement text for each requirement whose status is RED or YELLOW. | T | LP-2 | none | User need: an improved formulation | 8.6 |
| FUN-013 | The application shall present a suggested requirement text for a requirement whose check A3 is FAIL as one requirement per line, each line starting with the original ID followed by `.<n> ` where `<n>` counts from 1. | T | LP-2 | none | A compound requirement becomes several requirements; decided by the human partner | 8.6 |
| FUN-014 | The application shall obtain from the AI service, when check A8 or check C3 is FAIL, a suggested verification method made of one or more of `T`, `A`, `R`, `I`, and a rationale of one sentence. | T | LP-2 | none | User need: a verification method check | 8.6 |

**Score and status**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-015 | The application shall compute the score of an evaluated requirement as 100 × (number of PASS) / (number of PASS + number of FAIL) over checks C1–C3 and the checks of Table 7-3, rounded to the nearest integer with halves rounded up. | T | LP-2 | 0 | Fixed, inspectable rule; computed by code | 8.5 |
| FUN-016 | The application shall set the status of an evaluated requirement to RED when check S1 is FAIL or the score is below 60, to YELLOW when check S1 is not FAIL and the score is from 60 to 84, and to GREEN when check S1 is not FAIL and the score is 85 or above. | T | LP-2 | 0 | Thresholds from the design | 8.5 |
| FUN-017 | The application shall set the status of a requirement to NOT EVALUATED, with no score, when no valid AI result is available for it, and shall still report its checks C1–C3. | T | LP-2 | none | No requirement is skipped silently | 8.5, 8.8 |

**Results and export**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-018 | The application shall show, while a review runs, the number of requirements processed and the total number, refreshed at intervals of at most 2 s. | T | LP-2 | +0 s | A review of hundreds of requirements takes minutes | 8.1, 8.8.1 |
| FUN-019 | The application shall show, when a review ends, a table with one row per requirement holding: ID, requirement text, score, status, failed check codes, findings, suggested requirement, declared verification method, suggested verification method, method rationale, verdict source. | T | LP-2 | none | The engineer reads the results in the page | 8.1 |
| FUN-020 | The application shall provide for download, when a review ends, an `.xlsx` file named after the uploaded file with `-reviewed` inserted before the extension. | T | LP-2 | none | Results are kept outside the application | 8.7 |
| FUN-021 | The application shall write in sheet `Requirements` of the reviewed file the uploaded columns followed by the columns `Score (%)`, `Status`, `Failed Checks`, `Findings`, `Suggested Requirement`, `Suggested Verification Method`, `Method Rationale`, in this order. | T | LP-2 | none | One file holds requirements and results | 8.7 |
| FUN-022 | The application shall fill the `Status` cell of the reviewed file with colour `FFC7CE` for RED, `FFEB9C` for YELLOW, `C6EFCE` for GREEN, and `D9D9D9` for NOT EVALUATED. | T | LP-2 | none | The colour code of the user need | 8.7 |
| FUN-023 | The application shall write in the reviewed file a sheet `Checks` with one row per requirement holding its ID, the result of each check C1–C3, A1–A8, S1, and its verdict source `MEMORY` or `NEW`. | T | LP-2 | none | Every score can be traced to its checks | 8.7, 8.8.3 |
| FUN-024 | The application shall write in the reviewed file a sheet `_meta` holding the template version, the application version, the review date and time in ISO 8601 format, every AI model that produced a result, the checklist version, and the system prompt version. | T | LP-2 | none | A result can be traced to what produced it | 8.7 |
| FUN-025 | The application shall write every cell value of the reviewed file that comes from the uploaded file or from the AI service as a text value. | T | LP-2 | none | A value starting with `=`, `+`, `-` or `@` never runs as a formula | 8.7 |

**Verdict memory**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-026 | The application shall reuse, for a requirement, the stored AI result whose key matches its requirement text, declared verification method, checklist version, AI model, and system prompt version, without sending that requirement to the AI service. | T | LP-2 | none | Unchanged requirements keep their verdict and cost nothing; decided by the human partner | 8.8.3 |
| FUN-027 | The application shall store in the verdict memory every valid AI result it receives, and no other result. | T | LP-2 | none | A failure is retried on the next review | 8.8.3 |
| FUN-028 | The application shall delete every entry of the verdict memory when the engineer uses the clear memory control of the page. | T | LP-2 | none | The engineer can force a full re-evaluation | 8.8.3 |
| FUN-029 | The application shall keep the verdict memory when the application is stopped and started again. | T | LP-2 | none | Iterations span several sessions | 8.8.3 |

#### 7.2.2 Interface requirements (IF)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| IF-001 | The application shall call the AI service through the Anthropic Messages API with model `claude-opus-5-5` and a structured output schema. | I | LP-2 | none | Model chosen in the design | 8.8 |
| IF-002 | The application shall reject an AI service response that does not validate against the structured output schema, and treat the requirements of that request as having no valid AI result. | T | LP-2 | none | Invalid answers never reach the results | 8.8 |
| IF-003 | The application shall send to the AI service, for each requirement, only its ID, its text, its declared verification method, and its results of checks C1–C3, together with the fixed system prompt. | T | LP-2 | none | Data minimisation | 8.8 |
| IF-004 | The application shall send at most 10 requirements in each AI service request. | T | LP-2 | none | Bounded request size and failure scope | 8.8 |
| IF-005 | The application shall request the AI service's server-side refusal fallback in its default mode. | I | LP-2 | none | A refused request is retried on another model instead of failing | 8.8 |
| IF-006 | The application shall read the AI service key from the environment variable `ANTHROPIC_API_KEY`, set in the process environment or in the file `.env.local`. | T | LP-1 | none | Standard key handling | 8.8 |

#### 7.2.3 Operational requirements (OPS)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| OPS-001 | The application shall start with the single command `npm start` and serve its page at `http://127.0.0.1:3000`. | T | LP-2 | none | User need: launch and use | 8.1 |
| OPS-002 | The application shall start without an AI service key, show in its page that the key is missing and how to set it, and refuse to start a review. | T | LP-1, LP-2 | none | A missing key is explained, not a crash | 8.8 |
| OPS-003 | The application shall continue a review with the remaining requests when an AI service request fails after the SDK retries. | T | LP-2 | none | One failure does not lose the whole review | 8.8 |
| OPS-004 | The application shall provide a clear memory control in its page. | T | LP-2 | none | Decided by the human partner | 8.8.3 |

#### 7.2.4 Configuration requirements (CFG)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| CFG-001 | The verdict memory file and the file `.env.local` shall be excluded from version control. | I | LP-1 | none | Local data and secrets stay local | 8.8, 8.8.3 |

#### 7.2.5 Design requirements (DES)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| DES-001 | The application shall be written in TypeScript with strict mode enabled, on the Next.js framework. | I | LP-3 | none | Stack chosen by the human partner | 7.1 |
| DES-002 | The template columns and the template version shall be defined in one source module, from which the template generation, the file validation, and the export read them. | R | LP-3 | none | A new column is a small change; decided by the human partner | 8.2 |
| DES-003 | The status thresholds of FUN-016 shall be defined in one source module. | R | LP-3 | none | Thresholds will be tuned with use | 8.5 |
| DES-004 | Every call to the AI service shall go through one function, `reviewRequirements`, and no other module shall import the AI service SDK. | I | LP-3 | none | V1.1 replaces the AI service by replacing one implementation | 6, 8.8 |
| DES-005 | The system prompt shall be stored in a file in the repository that holds its version. | I | LP-3 | none | Verdicts are traceable to the prompt that produced them | 8.8 |
| DES-006 | The application shall use an implementation of `reviewRequirements` that returns recorded responses only when the environment variable `REVIEWER_FAKE_AI` is `1`. | T | LP-3 | none | Tests run without cost and without network | 8.8 |
| DES-007 | The application shall accept connections only on the network interface `127.0.0.1`. | T | LP-2 | none | The application is not reachable from other computers | 8.8.2 |
| DES-008 | The application shall answer with HTTP status 403 every request whose `Host` header is neither `localhost:3000` nor `127.0.0.1:3000`. | T | LP-2 | none | Protection against web pages reaching the local server through the browser | 8.8.2 |
| DES-009 | The file `package.json` shall define no script that runs the Next.js development server (`next dev`). | I | LP-3 | none | In development mode Next.js answers internal endpoints before the `Host` check of DES-008 | 8.10 |

### 7.3 Abbreviated terms used in requirements

| Term | Meaning |
|------|---------|
| AI | Artificial intelligence; here, the external large language model service |
| API | Application programming interface |
| ISO 8601 | International standard for date and time representation |
| N/A | Not applicable |
| SDK | Software development kit |
| TBD | To be defined |

### 7.4 Reference tables

#### Table 7-1: Validation rules for an uploaded file

| Code | The file is rejected when |
|------|---------------------------|
| V01 | It is not a readable `.xlsx` file. A file whose sheet `Requirements` has a row numbered above 1 048 576, the last row of Excel, is not a readable `.xlsx` file. |
| V02 | It is larger than 5 MB (5 242 880 bytes) |
| V03 | It has no sheet named `Requirements` |
| V04 | Row 1 of sheet `Requirements` does not hold `ID`, `Requirement`, `Verification Method` in columns A, B, C |
| V05 | It has no sheet `_meta`, or `_meta` B1 is not the template version the application expects. The message states the expected version and tells to download the current template. |
| V06 | A requirement row has an empty `ID` |
| V07 | Two requirement rows have the same `ID`, compared after removing leading and trailing spaces, without regard to letter case, and ignoring every hyphen (`-`) and full stop (`.`). The violation states both IDs and both row numbers. |
| V08 | A requirement row has an empty `Requirement` |
| V09 | A `Requirement` is longer than 2000 characters |
| V10 | A `Verification Method` holds a value other than one or more methods separated by commas, each method being one of `T`, `Test`, `A`, `Analysis`, `R`, `RoD`, `Review of Design`, `Review of Document`, `Review of Doc`, `I`, `Inspection`, compared without regard to letter case and to leading and trailing spaces |
| V11 | It holds more than 500 requirement rows |
| V12 | The cells in columns A, B and C of the rows below row 1 of sheet `Requirements` hold more than 10 000 000 characters in total, spaces included. When V12 applies, it is the only violation reported. |

A requirement row is a row below row 1 not ignored under FUN-004.

In a range of merged cells, only the top-left cell holds a value. Every other cell of the range is empty, for FUN-004 and for every rule of this table.

#### Table 7-2: Terms not allowed in a requirement (ECSS-E-ST-10-06C 8.3.3a)

`and/or`, `etc.`, `goal`, `shall be included but not limited to`, `relevant`, `necessary`, `appropriate`, `as far as possible`, `optimize`, `minimize`, `maximize`, `typical`, `rapid`, `user-friendly`, `easy`, `sufficient`, `enough`, `suitable`, `satisfactory`, `adequate`, `quick`, `first rate`, `best possible`, `great`, `small`, `large`, `state of the art`.

Matching rules:
1. Letter case is ignored.
2. Only the exact form matches: `adequately` does not match `adequate`.
3. A term matches only as whole words: `goal` does not match inside `goalkeeper`.
4. A term of several words matches the same words in sequence, separated by one or more whitespace characters: spaces, tabs, line breaks or non-breaking spaces.
5. `and/or` matches with its slash; `etc.` matches with its full stop.

#### Table 7-3: Checks judged by the AI service

| Code | The check passes when the requirement | Source | Can be N/A |
|------|---------------------------------------|--------|------------|
| A1 | is described in quantifiable terms | ECSS-E-ST-10-06C 8.2.1a | yes, when it states no performance |
| A2 | is unambiguous | ECSS-E-ST-10-06C 8.2.4 | no |
| A3 | is a single requirement, not a combination of several | ECSS-E-ST-10-06C 8.2.7 | no |
| A4 | is self-contained | ECSS-E-ST-10-06C 8.2.8 | no |
| A5 | is verifiable | ECSS-E-ST-10-06C 8.2.9a | no |
| A6 | states a tolerance for each parameter | ECSS-E-ST-10-06C 8.2.10 | yes, when it has no parameter |
| A7 | is a complete sentence in positive form stating what is needed, not how | ECSS-E-ST-10-06C 8.3.1 | no |
| A8 | has a declared verification method suited to it, judged on the declared methods as a whole | ECSS-E-ST-10-02C | yes, when C3 is FAIL |
| S1 | has no spelling error; British and American spellings, acronyms and technical terms are correct | Project rule | no |
