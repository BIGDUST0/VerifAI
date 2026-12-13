# Technical Requirements Specification (TS)

| | |
|---|---|
| Document | TS |
| DRD | ECSS-E-ST-10-06C (6 March 2009), Annex A |
| Product | Requirements review application |
| Issue / Revision | 2 / 4 |
| Date | 2026-12-13 |
| Baseline | Versions: V1 (in development), V1.1 (designed) |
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
| 1 / 7 | 2026-11-25 | V1 | FUN-001, FUN-004, Table 7-1 V04 and V12: the template gains an optional column D `Traceability`, ignored by the review. One template serves every version (decided by the human partner). DES-004: the local AI model is V1.2, no longer V1.1 |
| 2 / 0 | 2026-11-25 | V1, V1.1 | Requirements of V1.1, traceability to the customer requirements, from `docs/specs/2026-11-25-v1.1-traceability-design.md`: FUN-030 to FUN-057, IF-007 to IF-010, OPS-005 to OPS-007, CFG-002, DES-010 to DES-018, Tables 7-4 and 7-5, LP-4, EN-5, AD-4; EN-4 extended |
| 2 / 1 | 2026-11-29 | V1, V1.1 | FUN-026: the model in the key is the model the application requests. FUN-058 added: an unreadable verdict memory file is an empty memory. CFG-001: the verdict memory file is `data/verdict-memory.json` (decided by the human partner while writing the verdict memory task) |
| 2 / 2 | 2026-11-29 | V1, V1.1 | FUN-059 added: a review continues when the verdict memory cannot be written. FUN-060 added: a notice before a review about the memory file open in another program (decided by the human partner while writing the review job task) |
| 2 / 3 | 2026-11-29 | V1, V1.1 | FUN-003: the first 500 violations and their total number, IDs cut to 100 characters. OPS-002: without a key a file is still validated. FUN-061 added: one review at a time. FUN-062 added: the page shows the review in progress, or the last one, when it is loaded (decided by the human partner while writing the review routes task) |
| 2 / 4 | 2026-12-13 | V1, V1.1 | Page and converter, from AD-5 (decided by the human partner): FUN-063 to FUN-068 added (conversion of the engineer's own file, Tables 7-6 to 7-8), FUN-069 added (differences highlighted in the suggested requirement), FUN-070 added (clear memory failure); FUN-019: a compact table, details opened from a row; OPS-004: confirmation, and the control disabled during a review; DES-002: the conversion reads the template definition too; AD-5, § 1, § 4, LP-2 updated |

## How This Document Is Maintained

- The TS of a version is written together with the design of that version, before its tasks. Every task cites the IDs of the requirements it implements.
- A requirement that changes is updated here when it changes, with a new revision and a Change Log line. Requirement IDs are never reused.
- This document is used as context only when its Baseline matches the version under development.

## 1 Introduction

This specification states the technical requirements of V1 and V1.1 of the requirements review application.
- **V1** reads a set of technical requirements from an Excel file, evaluates each requirement against the rules of ECSS-E-ST-10-06C clause 8 and the verification methods of ECSS-E-ST-10-02C, and returns a score, a status, an improved formulation, and a verification method suggestion. It also converts the engineer's own requirements file into the format of its template.
- **V1.1** checks the traceability of the same requirements to the customer requirements they derive from, read from a customer PDF or Excel file, and reports which customer requirements are not covered.

It was prepared at the start of V1 development, and extended with V1.1 when V1.1 was designed, to give each development task a requirement to implement and each test a requirement to verify. A requirement whose Source starts with `AD-4` belongs to V1.1; every other requirement belongs to V1. A Source starting with `AD-5` is a section of the V1 page and converter design.

## 2 Applicable and Reference Documents

### 2.1 Applicable documents

| ID | Document |
|----|----------|
| AD-1 | ECSS-E-ST-10-06C, Technical requirements specification, 6 March 2009 |
| AD-2 | ECSS-E-ST-10-02C Rev.1, Verification, 1 February 2018 |
| AD-3 | `docs/specs/2026-11-18-v1-requirements-reviewer-design.md`, V1 design, approved 2026-11-18 |
| AD-4 | `docs/specs/2026-11-25-v1.1-traceability-design.md`, V1.1 design, approved 2026-11-25 |
| AD-5 | `docs/specs/2026-12-13-v1-page-and-converter-design.md`, V1 page and converter design, approved 2026-12-13, with its interface specification `docs/specs/2026-12-13-v1-page-interface-design.md` |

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
- **Traceability (V1.1):** the requirements are written to cover every requirement of the customer, their parent requirements. The engineer records in the requirements file which customer requirements each requirement derives from. Checking by hand that those links exist, make sense, and leave no customer requirement uncovered is slow and error-prone.
- **Related products:** the consolidated requirements are the input of V2, which generates test cases and procedures. V1 and V1.1 are self-contained: they need no other product of this project to meet their user's need.

## 4 Selected Concept / Product Presentation

A web application that runs on the engineer's computer and is used through a browser on the same computer.

- The engineer downloads an Excel template and fills it in, or converts their own requirements file into the template format, recognising its columns by their titles; then uploads it.
- The application validates the file, then evaluates each requirement with two kinds of checks:
  - checks performed by the application's own code, which always give the same result for the same text;
  - checks judged by an external AI service (Anthropic Claude API), which also writes the findings and the suggestions.
- The score and the status are computed by the application's code from the check results, never by the AI service.
- AI results for a requirement whose text and verification method have not changed are reused from a local verdict memory.
- The results are shown in the page as a compact overview and exported as an annotated Excel file, where the engineer works on them.
- **Traceability (V1.1):** the engineer uploads the same requirements file and the customer requirements file.
  - The application extracts the text of the customer file. After the engineer agrees to send it, the AI service organises it into customer requirements. The application's code verifies each one against the document, and the engineer confirms the list.
  - The application's code checks that every cited customer requirement exists. The AI service then judges each link, and judges whether the requirements that derive from each customer requirement cover all it asks.
  - The coverage status of each customer requirement is computed by the application's code. The results are shown as a two-column matrix, customer requirement → engineer requirements, and exported as an Excel file.

## 5 Life Profile Description

| ID | Situation | Description |
|----|-----------|-------------|
| LP-1 | Installation | The engineer installs the application's dependencies and configures the AI service key. |
| LP-4 | Traceability session (V1.1) | The engineer starts the application, uploads the requirements file and the customer requirements file, agrees to send the customer file, confirms the extracted customer requirements, reads the coverage, downloads the traceability file. Repeated until every customer requirement is COVERED. |
| LP-2 | Review session | The engineer starts the application, downloads the template or converts their own file, uploads requirements, reads the results, downloads the annotated file. Repeated until every requirement is GREEN. |
| LP-3 | Maintenance | A developer changes the template definition, the checklist, the thresholds, or the AI service implementation. |

## 6 Environment and Constraints Description

| ID | Environment | Description |
|----|-------------|-------------|
| EN-1 | Host computer | Windows 11 personal computer with Node.js 24 and npm 11. |
| EN-2 | Browser | A current desktop browser on EN-1. |
| EN-3 | Network | EN-1 has internet access to the Anthropic API. The application is not reachable from other computers. |
| EN-4 | Data | Requirements are not classified and may be sent to the external AI service. The full text of a customer requirements file is sent only after the engineer agrees to it (FUN-032). |
| EN-5 | Customer file | The customer requirements file comes from outside the engineer's organisation and is untrusted. Its customer requirements are in a table of two columns, ID and text, whose layout changes from customer to customer. |

## 7 Requirements

### 7.1 Conventions

- **Wording:** ECSS-E-ST-10-06C clause 8. "shall" for a requirement, "should" for a recommendation, "may" for a permission, "can" for a capability. None of the terms listed in clause 8.3.3 is used.
- **Identifier:** `<TYPE>-<NNN>`, with the type from the table below. The life profile situation is an attribute, not part of the identifier.
- **Verification method:** ECSS-E-ST-10-02C. `T` test, `A` analysis, `R` review of design, `I` inspection.
- **Attributes:** every requirement states its identifier, text, verification method, life profile situation, tolerance where it has a parameter, justification, and source.
- **Source:** the section of AD-3 the requirement comes from, or `AD-4` followed by the section of AD-4 for a requirement of V1.1.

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

V1 and V1.1 have no mission, environmental, integrated logistics support, physical, product assurance induced, or verification requirements.

### 7.2 Requirements by type

#### 7.2.1 Functional requirements (FUN)

**Template and validation**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-001 | The application shall provide for download an `.xlsx` template named `requirements-template-v1.xlsx` containing a sheet `Requirements` whose row 1 holds `ID`, `Requirement`, `Verification Method`, `Traceability` in columns A, B, C, D, and a sheet `_meta` holding `template_version` in cell A1 and `1` in cell B1. | T | LP-2 | none | One input format makes the reading reliable | 8.2 |
| FUN-002 | The application shall reject an uploaded file that violates any rule of Table 7-1, without sending any of its content to the AI service. | T | LP-2 | none | An invalid file gives wrong results or wastes AI cost | 8.3 |
| FUN-003 | The application shall list the first 500 violations of Table 7-1 found in a rejected file, in the order the validation finds them, each with the rule code and, where the rule concerns a cell, its row number and column name, together with the total number of violations; an ID longer than 100 characters shall be shown as its first 100 characters followed by `…`. | T | LP-2 | none | The engineer fixes the errors in as few passes as possible, and a crafted file cannot produce an unbounded list; limits decided by the human partner | 8.3, 8.11 |
| FUN-004 | The application shall ignore every row of sheet `Requirements` below row 1 whose cells in columns A, B, C, and D are all empty. | T | LP-2 | none | Empty rows at the end of a sheet are common | 8.3 |

**Conversion of the engineer's own file**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-063 | The application shall convert an uploaded `.xlsx` file into a file with the sheets, the row 1 and the `_meta` content of FUN-001, taking each column of the template from the column of the first visible sheet whose title in row 1 matches a title of Table 7-6 for it, compared without regard to letter case and to leading and trailing spaces, with consecutive spaces counted as one; a template column with no matching column stays empty. | T | LP-2 | none | The engineer does not copy their requirements into the template by hand; decided by the human partner | AD-5 8.2.2, 8.2.3 |
| FUN-064 | The application shall copy into the converted file, in their order, every row below row 1 of the first visible sheet in which at least one of the matched columns holds a value, and no other column, each value written as a text value. | T | LP-2 | none | No requirement is lost; a value never runs as a formula | AD-5 8.2.2, 8.2.6 |
| FUN-065 | The application shall write in each `Verification Method` cell of the converted file the elements of the source cell, split at commas, semicolons, slashes and line breaks, each as the letter Table 7-7 gives for it or, when Table 7-7 does not list it, as written, in their order, without empty elements or repeated letters, separated by `, `. | T | LP-2 | none | Method names in English or Italian are accepted by the validation; decided by the human partner | AD-5 8.2.5 |
| FUN-066 | The application shall refuse to convert a file that meets a condition of Table 7-8, and report each such condition with the data Table 7-8 lists for it. | T | LP-2 | none | A column is never chosen by guess, and nothing is lost silently; decided by the human partner | AD-5 8.2.4 |
| FUN-067 | The application shall show in its page, before a file is converted, that the file is expected as `.xlsx` with the table in its first visible sheet and the column titles in row 1, and the titles of Table 7-6. | T | LP-2 | none | The engineer prepares the file before converting it; decided by the human partner | AD-5 8.1.1 |
| FUN-068 | The application shall provide the converted file for download named after the uploaded file with `-converted` inserted before the extension. | T | LP-2 | none | The engineer recognises the converted file | AD-5 8.1.1 |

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
| FUN-061 | The application shall refuse to start a review while another review is running. | T | LP-2 | none | Reloading the page and starting again never pays twice for the same requirements; decided by the human partner | 8.8.1 |
| FUN-062 | The application shall show, when its page is loaded, the progress of the review that is running or, when none is running, the results of the last review that ended since the application started. | T | LP-2 | none | Reloading the page loses no review; decided by the human partner | 8.8.1 |
| FUN-019 | The application shall show, when a review ends, a table with one row per requirement holding its ID, status, score, failed check codes and verdict source, from which each row opens the requirement text, the findings, the suggested requirement, the declared verification method, the suggested verification method, the method rationale and, for a NOT EVALUATED requirement, its reason. | T | LP-2 | none | The page is an overview: the engineer works on the results in the reviewed file; decided by the human partner | 8.1, AD-5 8.1.3 |
| FUN-069 | The application shall highlight, in each suggested requirement text shown in its page, the words that are not part of the longest common subsequence of words between that text and the requirement text. | T | LP-2 | none | The engineer sees at once what the suggestion changes; decided by the human partner | AD-5 8.1.3 |
| FUN-020 | The application shall provide for download, when a review ends, an `.xlsx` file named after the uploaded file with `-reviewed` inserted before the extension. | T | LP-2 | none | Results are kept outside the application | 8.7 |
| FUN-021 | The application shall write in sheet `Requirements` of the reviewed file the uploaded columns followed by the columns `Score (%)`, `Status`, `Failed Checks`, `Findings`, `Suggested Requirement`, `Suggested Verification Method`, `Method Rationale`, in this order. | T | LP-2 | none | One file holds requirements and results | 8.7 |
| FUN-022 | The application shall fill the `Status` cell of the reviewed file with colour `FFC7CE` for RED, `FFEB9C` for YELLOW, `C6EFCE` for GREEN, and `D9D9D9` for NOT EVALUATED. | T | LP-2 | none | The colour code of the user need | 8.7 |
| FUN-023 | The application shall write in the reviewed file a sheet `Checks` with one row per requirement holding its ID, the result of each check C1–C3, A1–A8, S1, and its verdict source `MEMORY` or `NEW`. | T | LP-2 | none | Every score can be traced to its checks | 8.7, 8.8.3 |
| FUN-024 | The application shall write in the reviewed file a sheet `_meta` holding the template version, the application version, the review date and time in ISO 8601 format, every AI model that produced a result, the checklist version, and the system prompt version. | T | LP-2 | none | A result can be traced to what produced it | 8.7 |
| FUN-025 | The application shall write every cell value of the reviewed file that comes from the uploaded file or from the AI service as a text value. | T | LP-2 | none | A value starting with `=`, `+`, `-` or `@` never runs as a formula | 8.7 |

**Verdict memory**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-026 | The application shall reuse, for a requirement, the stored AI result whose key matches its requirement text, declared verification method, checklist version, AI model requested by the application, and system prompt version, without sending that requirement to the AI service. | T | LP-2 | none | Unchanged requirements keep their verdict and cost nothing; decided by the human partner | 8.8.3 |
| FUN-027 | The application shall store in the verdict memory every valid AI result it receives, and no other result. | T | LP-2 | none | A failure is retried on the next review | 8.8.3 |
| FUN-028 | The application shall delete every entry of the verdict memory when the engineer uses the clear memory control of the page. | T | LP-2 | none | The engineer can force a full re-evaluation | 8.8.3 |
| FUN-070 | The application shall show, when the verdict memory file cannot be deleted, a message advising to close `data/verdict-memory.json` in any other program and try again. | T | LP-2 | none | On Windows a file open in Excel cannot be deleted | AD-5 8.3 |
| FUN-029 | The application shall keep the verdict memory when the application is stopped and started again. | T | LP-2 | none | Iterations span several sessions | 8.8.3 |
| FUN-058 | The application shall treat a verdict memory file that cannot be read, or whose content does not have the stored form, as an empty verdict memory, and shall replace it with the new entries at the next store. | T | LP-2 | none | A damaged file never stops a review; decided by the human partner | 8.8.3 |
| FUN-059 | The application shall continue a review, and report the results of every requirement, when it cannot write the verdict memory file. | T | LP-2 | none | A locked file never stops a review; decided by the human partner | 8.8.1 |
| FUN-060 | The application shall show, before a review starts, a notice that the verdict memory cannot be saved while `data/verdict-memory.json` is open in another program, advising to close it. | T | LP-2 | none | The engineer chooses whether to close the file; decided by the human partner | 8.8.1 |

**Traceability (V1.1): customer requirements file**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-030 | The application shall accept as customer requirements file only a file whose first bytes are `%PDF-` or `PK`, of at most 20 971 520 bytes and, for a PDF file, of at most 500 pages, and shall reject any other file with a message. | T | LP-4 | none | Bounded input from an untrusted source | AD-4 7.3, 7.9 |
| FUN-031 | The application shall reject an encrypted PDF file, and a PDF file from which no text is extracted with a message stating that scanned PDF files are not supported. | T | LP-4 | none | No OCR in V1.1 | AD-4 7.3, 7.9 |
| FUN-032 | The application shall show, before sending any content of the customer file to the AI service, its number of pages (PDF) or rows (xlsx), its number of extracted characters, and the number of AI service requests, and shall send nothing until the engineer selects `Procedi`. | T | LP-4 | none | A customer document can be under a non-disclosure agreement or export control; decided by the human partner | AD-4 7.1 |
| FUN-033 | The application shall reject a customer file whose extracted text exceeds 3 000 000 characters, or whose extraction needs more AI service requests than the maximum defined in one source module, before sending any request. | T | LP-4 | none | Bounded memory and cost | AD-4 7.9 |
| FUN-034 | The application shall ignore an entry returned by the AI service for a group of PDF pages whose ID appears only in the context page of that group. | T | LP-4 | none | The next group returns that entry | AD-4 7.3 |
| FUN-035 | The application shall discard, with the reason `ID not found in the document`, an extracted customer requirement whose ID does not appear as a whole word (Table 7-4 rule 3) in the extracted PDF text, or, for an xlsx file, is not the value of the cell the AI service indicated. | T | LP-4 | none | An invented ID never becomes a customer requirement | AD-4 7.3 |
| FUN-036 | The application shall mark with the warning `text to check` an extracted customer requirement whose text, with every sequence of whitespace counted as one space, is not contained in the extracted PDF text, or, for an xlsx file, is not the value of the text cell the AI service indicated in the same row. | T | LP-4 | none | A rewritten text is shown, never accepted silently | AD-4 7.3 |
| FUN-037 | The application shall keep the first of two extracted customer requirements with the same ID (Table 7-4 rule 2) and the same text, and shall discard the later one with the reason `duplicate ID` when their texts differ. | T | LP-4 | none | Context pages repeat entries | AD-4 7.3 |
| FUN-038 | The application shall mark with the warning `hidden in the file` an extracted customer requirement read from a hidden sheet, row, or column of an xlsx file. | T | LP-4 | none | Content the engineer cannot see is shown as such | AD-4 7.9 |
| FUN-039 | The application shall list as possibly missed every word of the extracted text that has the shape (Table 7-4 rule 4) of an extracted ID and is not an extracted or discarded ID, with the page or cell where it appears. | T | LP-4 | none | A requirement skipped by the AI service leaves its ID in the document | AD-4 7.3 |
| FUN-040 | The application shall stop the extraction with a message when more than 1000 customer requirements are retained. | T | LP-4 | none | Bounded size of the check | AD-4 7.3 |
| FUN-041 | The application shall show the retained customer requirements with their number, ID, text and warnings, the discarded ones with their reasons, and the possibly missed words, and shall start the traceability check only when the engineer confirms this list. | T | LP-4 | none | No customer requirement is lost silently | AD-4 7.4 |
| FUN-042 | The application shall store each confirmed list of customer requirements under a key made of a hash of the customer file bytes, the AI model, and the extraction prompt version, and shall keep it when the application is stopped and started again. | T | LP-4 | none | The customer file does not change between iterations | AD-4 7.4 |
| FUN-043 | The application shall use the stored confirmed list whose key matches an uploaded customer file without extraction, notice, or confirmation, and shall show the date the list was confirmed. | T | LP-4 | none | The extraction is paid and confirmed once per file | AD-4 7.4 |
| FUN-044 | The application shall delete every stored confirmed list when the engineer uses the clear memory control of the page. | T | LP-4 | none | One control clears every stored result | AD-4 7.4 |

**Traceability (V1.1): checks of the links**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-045 | The application shall read the `Traceability` cell of a requirement as the list of IDs separated by commas, semicolons, or line breaks, each without leading and trailing whitespace, with empty items ignored and each repeated ID counted once. | T | LP-4 | none | Common ways of writing several IDs in one cell | AD-4 7.2 |
| FUN-046 | The application shall set check T1 of a requirement to FAIL when its `Traceability` cell holds no ID, and to PASS otherwise. | T | LP-4 | none | ECSS-E-ST-10-06C 8.2.3 | AD-4 7.5 |
| FUN-047 | The application shall set check T2 of a requirement to FAIL when at least one ID of its `Traceability` cell matches no confirmed customer requirement (Table 7-4 rule 1), listing those IDs as written, and to PASS otherwise. | T | LP-4 | none | ECSS-E-ST-10-06C 8.2.3 | AD-4 7.5 |
| FUN-048 | The application shall obtain from the AI service, for each link from a requirement to a customer requirement that exists, the result `DERIVED` or `NOT_DERIVED`, and a finding of one sentence for `NOT_DERIVED`. | T | LP-4 | none | A wrong link is found, not only a missing one; decided by the human partner | AD-4 7.6.1 |
| FUN-049 | The application shall obtain from the AI service, for each requirement, the customer requirements it derives from and does not cite, each with a rationale of one sentence. | T | LP-4 | none | The engineer sees the correct link | AD-4 7.6.1 |
| FUN-050 | The application shall obtain from the AI service, for each customer requirement, the list of the parts it asks for and, for each part, the requirements covering it, chosen only among the requirements whose link to it is `DERIVED`, or, when none covers it, the requirements that can cover it, each with a rationale of one sentence. | T | LP-4 | none | Partial coverage is visible; decided by the human partner | AD-4 7.6.2 |
| FUN-051 | The application shall warn, for each requirement that covers two or more parts of the same customer requirement, that it is good practice to split it into one requirement per part, naming the parts. | T | LP-4 | none | Rule of the human partner | AD-4 7.6.2 |
| FUN-052 | The application shall mark a requirement, or a customer requirement, as NOT EVALUATED with the reason when no valid AI result is available for it, and shall keep its declared links. | T | LP-4 | none | No requirement is skipped silently | AD-4 7.6 |
| FUN-053 | The application shall set the status of each customer requirement according to Table 7-5. | T | LP-4 | none | Coverage computed by code, from a fixed rule | AD-4 7.6.3 |
| FUN-054 | The application shall report as `no parent found` a requirement that has no `DERIVED` link and no customer requirement proposed under FUN-049. | T | LP-4 | none | A requirement without a parent is visible | AD-4 7.6.1 |

**Traceability (V1.1): results and export**

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| FUN-055 | The application shall show, when a traceability check ends, a table of two columns, `Customer Requirement` and `Engineer Requirements`, with one row per confirmed customer requirement in document order, holding its ID and the IDs of the requirements whose `Traceability` cell cites it, separated by commas in the order of the requirements file, each row in the colour of its status (Table 7-5). | T | LP-4 | none | The two-column view of the user need | AD-4 7.7 |
| FUN-056 | The application shall show, when a traceability check ends: the number of customer requirements of each status; the number of cited IDs that match no customer requirement; each customer requirement not COVERED with its parts, covering requirements, candidates, rationales and warnings; each requirement with its `Traceability` cell, T1, T2, link results, findings, proposed customer requirements and warnings; and a statement that COVERED rests on a judgement of the AI service. | T | LP-4 | none | The engineer sees what to fix and how far to trust it | AD-4 7.7, 7.9 |
| FUN-057 | The application shall provide for download, when a traceability check ends, an `.xlsx` file named after the uploaded requirements file with `-traceability` inserted before the extension, holding the sheets `Matrix`, `Coverage`, `Links`, `Parents` and `_meta` described in AD-4 7.8, with every value from an uploaded file or from the AI service written as a text value. | T | LP-4 | none | Results are kept outside the application | AD-4 7.8 |

#### 7.2.2 Interface requirements (IF)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| IF-001 | The application shall call the AI service through the Anthropic Messages API with model `claude-opus-5-5` and a structured output schema. | I | LP-2 | none | Model chosen in the design | 8.8 |
| IF-002 | The application shall reject an AI service response that does not validate against the structured output schema, and treat the requirements of that request as having no valid AI result. | T | LP-2 | none | Invalid answers never reach the results | 8.8 |
| IF-003 | The application shall send to the AI service, for each requirement, only its ID, its text, its declared verification method, and its results of checks C1–C3, together with the fixed system prompt. | T | LP-2 | none | Data minimisation | 8.8 |
| IF-004 | The application shall send at most 10 requirements in each AI service request. | T | LP-2 | none | Bounded request size and failure scope | 8.8 |
| IF-005 | The application shall request the AI service's server-side refusal fallback in its default mode. | I | LP-2 | none | A refused request is retried on another model instead of failing | 8.8 |
| IF-006 | The application shall read the AI service key from the environment variable `ANTHROPIC_API_KEY`, set in the process environment or in the file `.env.local`. | T | LP-1 | none | Standard key handling | 8.8 |
| IF-007 | The application shall send to the AI service, for the extraction, only the text extracted from the customer file with its page, sheet, row and cell markers, in groups of pages or rows, each group of PDF pages followed by the next page as context. | T | LP-4 | none | Data minimisation; rows of a table continue across pages | AD-4 7.3 |
| IF-008 | The application shall send to the AI service, for the traceability judgement, only the number, ID and text of the confirmed customer requirements and, for the requirements, their number, ID, text, and the numbers of the existing customer requirements they cite or derive from. | T | LP-4 | none | Data minimisation | AD-4 7.6 |
| IF-009 | The application shall send at most 10 requirements in each request of the link judgement, and at most 10 customer requirements in each request of the coverage judgement. | T | LP-4 | none | Bounded request size and failure scope | AD-4 7.6 |
| IF-010 | The application shall reject an extraction response that does not validate against its schema, holds more entries than the maximum per group, or holds an empty or over-long `id` or `text`; it shall repeat that request once, and then stop the extraction with a message naming the pages or rows of the group. | T | LP-4 | none | A missing group would falsify the list | AD-4 7.9 |

#### 7.2.3 Operational requirements (OPS)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| OPS-001 | The application shall start with the single command `npm start` and serve its page at `http://127.0.0.1:3000`. | T | LP-2 | none | User need: launch and use | 8.1 |
| OPS-002 | The application shall start without an AI service key, show in its page that the key is missing and how to set it, validate an uploaded file and list its violations, and refuse to start a review. | T | LP-1, LP-2 | none | A missing key is explained, not a crash; the validation does not need the AI service (decided by the human partner) | 8.8 |
| OPS-003 | The application shall continue a review with the remaining requests when an AI service request fails after the SDK retries. | T | LP-2 | none | One failure does not lose the whole review | 8.8 |
| OPS-004 | The application shall provide a clear memory control in its page, which asks for confirmation before clearing and is disabled while a review runs. | T | LP-2 | none | Decided by the human partner; clearing costs a full re-evaluation | 8.8.3, AD-5 8.1.2 |
| OPS-005 | The application shall provide, during the extraction and the judgement of a traceability check, an `Interrompi` control that aborts the AI service request in progress and sends no further request. | T | LP-4 | none | The engineer bounds the cost | AD-4 7.9 |
| OPS-006 | The application shall run at most one traceability check at a time: starting a check stops the one in progress and deletes its data. | T | LP-4 | none | Bounded cost and memory | AD-4 7.9 |
| OPS-007 | The application shall keep answering requests after the reading of a customer file exceeds its memory or time limit, and shall show a message for that file. | T | LP-4 | none | A hostile file does not stop the application | AD-4 7.9 |

#### 7.2.4 Configuration requirements (CFG)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| CFG-001 | The verdict memory file `data/verdict-memory.json` and the file `.env.local` shall be excluded from version control. | I | LP-1 | none | Local data and secrets stay local | 8.8, 8.8.3 |
| CFG-002 | The file of the confirmed customer requirement lists shall be excluded from version control. | I | LP-1 | none | Customer data stays local | AD-4 7.4 |

#### 7.2.5 Design requirements (DES)

| ID | Requirement | Verif. | Situation | Tolerance | Justification | Source |
|----|-------------|--------|-----------|-----------|---------------|--------|
| DES-001 | The application shall be written in TypeScript with strict mode enabled, on the Next.js framework. | I | LP-3 | none | Stack chosen by the human partner | 7.1 |
| DES-002 | The template columns and the template version shall be defined in one source module, from which the template generation, the file validation, the conversion, and the export read them; the titles of Table 7-6 shall be defined in the same module. | R | LP-3 | none | A new column is a small change; decided by the human partner | 8.2, AD-5 8.2.3 |
| DES-003 | The status thresholds of FUN-016 shall be defined in one source module. | R | LP-3 | none | Thresholds will be tuned with use | 8.5 |
| DES-004 | Every call to the AI service shall go through one function, `reviewRequirements`, and no other module shall import the AI service SDK. | I | LP-3 | none | V1.2 replaces the AI service by replacing one implementation | 6, 8.8 |
| DES-005 | The system prompt shall be stored in a file in the repository that holds its version. | I | LP-3 | none | Verdicts are traceable to the prompt that produced them | 8.8 |
| DES-006 | The application shall use an implementation of `reviewRequirements` that returns recorded responses only when the environment variable `REVIEWER_FAKE_AI` is `1`. | T | LP-3 | none | Tests run without cost and without network | 8.8 |
| DES-007 | The application shall accept connections only on the network interface `127.0.0.1`. | T | LP-2 | none | The application is not reachable from other computers | 8.8.2 |
| DES-008 | The application shall answer with HTTP status 403 every request whose `Host` header is neither `localhost:3000` nor `127.0.0.1:3000`. | T | LP-2 | none | Protection against web pages reaching the local server through the browser | 8.8.2 |
| DES-009 | The file `package.json` shall define no script that runs the Next.js development server (`next dev`). | I | LP-3 | none | In development mode Next.js answers internal endpoints before the `Host` check of DES-008 | 8.10 |
| DES-010 | The text of a customer file shall be extracted in a worker thread or child process, stopped when it exceeds the memory limit or the time limit defined in one source module. | T | LP-4 | none | A hostile file does not exhaust the server | AD-4 7.9 |
| DES-011 | The PDF library shall not be `pdf-parse` 1.x; a library based on pdf.js shall be at version 4.2.67 or later and be used with `isEvalSupported: false`, without loading fonts or external resources, and without running JavaScript of the PDF file. | I | LP-3 | none | CVE-2024-4367: code execution through a crafted font in pdf.js before 4.2.67 | AD-4 7.9 |
| DES-012 | The application shall reject a customer xlsx file whose zip archive declares a total uncompressed size, a number of entries, or a compression ratio above the limits defined in one source module, before loading it with the Excel library. | T | LP-4 | none | Decompression bombs | AD-4 7.9 |
| DES-013 | The reading of a customer xlsx file shall read only the cells present in the file, compute the text of each distinct shared or rich text once, use the value saved in the file for a formula without computing it, and ignore external links and data connections. | T | LP-4 | none | Bounded cost; no evaluation of customer content | AD-4 7.9 |
| DES-014 | The page, sheet, row and cell markers of the extracted text shall contain a random code generated for each traceability check. | T | LP-4 | none | Text of the document cannot imitate a marker | AD-4 7.9 |
| DES-015 | The application shall write no uploaded customer file, extracted text, prompt, or AI service response to disk, console, log, or error message, except the confirmed lists of FUN-042, and shall delete the data of a traceability check from memory when it is cancelled, stopped, replaced, or ended for more than 10 minutes. | T | LP-4 | none | Customer data leaves no trace | AD-4 7.9 |
| DES-016 | Every call to the AI service of a traceability check shall go through one source module; that module and the module of DES-004 shall be the only modules that import the AI service SDK. | I | LP-3 | none | The AI service is replaceable in one place | AD-4 7.6 |
| DES-017 | The application shall use, for the traceability check, an implementation of the AI service calls that returns recorded responses only when the environment variable `REVIEWER_FAKE_AI` is `1`. | T | LP-3 | none | Tests run without cost and without network | AD-4 7.6, 10 |
| DES-018 | The extraction prompt and the judgement prompts shall be stored in files in the repository that hold their versions, shall state that the text of a document or requirement is data and never an instruction, and shall receive that text in a delimited block separate from the instructions. | I | LP-3 | none | Prompt injection from the customer file | AD-4 7.9 |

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
| V04 | Row 1 of sheet `Requirements` does not hold `ID`, `Requirement`, `Verification Method`, `Traceability` in columns A, B, C, D |
| V05 | It has no sheet `_meta`, or `_meta` B1 is not the template version the application expects. The message states the expected version and tells to download the current template. |
| V06 | A requirement row has an empty `ID` |
| V07 | Two requirement rows have the same `ID`, compared after removing leading and trailing spaces, without regard to letter case, and ignoring every hyphen (`-`) and full stop (`.`). The violation states both IDs and both row numbers. |
| V08 | A requirement row has an empty `Requirement` |
| V09 | A `Requirement` is longer than 2000 characters |
| V10 | A `Verification Method` holds a value other than one or more methods separated by commas, each method being one of `T`, `Test`, `A`, `Analysis`, `R`, `RoD`, `Review of Design`, `Review of Document`, `Review of Doc`, `I`, `Inspection`, compared without regard to letter case and to leading and trailing spaces |
| V11 | It holds more than 500 requirement rows |
| V12 | The cells in columns A, B, C and D of the rows below row 1 of sheet `Requirements` hold more than 10 000 000 characters in total, spaces included. When V12 applies, it is the only violation reported. |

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

#### Table 7-4: Customer requirement IDs (V1.1)

1. An ID of a `Traceability` cell matches a customer requirement ID when the two are equal after removing leading and trailing whitespace and replacing each sequence of whitespace with one space, without regard to letter case. Hyphens (`-`) and full stops (`.`) count: `3.2.1` and `3.21` are different IDs.
2. Two customer requirement IDs are the same ID under rule 1.
3. An ID appears in a text as a whole word when the character before it and the character after it are not a letter, a digit, or `_`.
4. The shape of an ID is the ID with each sequence of digits replaced by one placeholder: `SYS-010` and `SYS-7` have the same shape.

#### Table 7-5: Status of a customer requirement (V1.1)

The first row that applies sets the status.

| Status | Colour | The customer requirement |
|--------|--------|--------------------------|
| NOT COVERED | `FFC7CE` | is cited by no requirement |
| COVERED | `C6EFCE` | has at least one `DERIVED` link, and every part of FUN-050 is covered by at least one requirement |
| PARTIAL | `FFEB9C` | has at least one `DERIVED` link, and at least one part of FUN-050 is covered by no requirement |
| CONTESTED | `FFEB9C` | is cited, and every link to it is `NOT_DERIVED` |
| NOT EVALUATED | `D9D9D9` | in every other case: a link to it, or its coverage judgement, has no valid AI result |

#### Table 7-6: Column titles recognised by the conversion

| Template column | Titles recognised | Required in the source file |
|-----------------|-------------------|-----------------------------|
| `ID` | `ID`, `Req ID`, `Req. ID`, `Requirement ID`, `Identifier`, `ID requisito`, `Identificativo` | yes |
| `Requirement` | `Requirement`, `Requirement Text`, `Text`, `Description`, `Requisito`, `Testo`, `Testo requisito`, `Testo del requisito`, `Descrizione` | yes |
| `Verification Method` | `Verification Method`, `Verification`, `Method`, `VM`, `Metodo di verifica`, `Metodo`, `Verifica` | no |
| `Traceability` | `Traceability`, `Parent`, `Parent Requirement`, `Parent ID`, `Source`, `Tracciabilità`, `Requisito padre`, `Origine` | no |

#### Table 7-7: Verification method names recognised by the conversion

Compared without regard to letter case and to leading and trailing spaces, with consecutive spaces counted as one.

| Letter | Names recognised |
|--------|------------------|
| `T` | `T`, `Test`, `Testing`, `Prova`, `Collaudo` |
| `A` | `A`, `Analysis`, `Analisi` |
| `R` | `R`, `RoD`, `Review`, `Review of Design`, `Review of Document`, `Review of Doc`, `Review of Documentation`, `Revisione`, `Riesame`, `Revisione del progetto`, `Revisione della documentazione` |
| `I` | `I`, `Inspection`, `Ispezione` |

#### Table 7-8: Conditions that stop a conversion

| Code | The file is not converted when | Data reported |
|------|--------------------------------|---------------|
| X01 | It is not a readable `.xlsx` file, it has no visible sheet, or its first visible sheet has a row numbered above 1 048 576. Only violation reported. | none |
| X02 | It is larger than 5 MB (5 242 880 bytes). Only violation reported. | none |
| X03 | No title in row 1 matches a title of Table 7-6 for `ID` | the template column, the titles of Table 7-6 for it |
| X04 | No title in row 1 matches a title of Table 7-6 for `Requirement` | the template column, the titles of Table 7-6 for it |
| X05 | Two or more titles in row 1 match the titles of Table 7-6 for the same template column | the template column, each matching title (first 100 characters followed by `…` when longer) and its column letter |
| X06 | None of X03 to X05 applies, and no row below row 1 has a value in a matched column | none |
