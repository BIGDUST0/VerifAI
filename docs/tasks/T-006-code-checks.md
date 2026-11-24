# T-006: Run code checks C1–C3 on a requirement

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.4, § 8.10
- **Requirements:** FUN-005, FUN-006, FUN-007, FUN-008
- **Depends on:** T-005

## Goal

`runCodeChecks(requirement)` returns the results of checks C1, C2 and C3 and every forbidden term found in the requirement's text.

## Context

- **Why:** C1–C3 are the deterministic part of the checklist. They are computed by code, without the AI service, and later feed the score (FUN-015) and the AI request. This task builds the function only: no page, no score, no AI call.
- **The module** `src/checks/code-checks.ts` exports exactly:

  ```ts
  import type { UploadedRequirement } from "../template/validate";

  export type CodeCheckOutcome = "PASS" | "FAIL";
  export type CodeCheckResults = {
    C1: CodeCheckOutcome;
    C2: CodeCheckOutcome;
    C3: CodeCheckOutcome;
    forbiddenTerms: string[];
  };
  export function runCodeChecks(
    requirement: Pick<UploadedRequirement, "text" | "verificationMethods">,
  ): CodeCheckResults;
  ```

  `text` is already trimmed and non-empty, and `verificationMethods` is already parsed: both come from `validateUpload` (T-005). `runCodeChecks` does not trim, parse or validate them again.
- **Word character:** a Unicode letter, a Unicode digit, or `_` (in a regular expression with the `u` flag: `[\p{L}\p{N}_]`). A match is a *whole-word* match when the character before it is not a word character (or there is none), and, if the matched text ends with a word character, the character after it is not a word character (or there is none).
- **C1** (FUN-005): `PASS` when the text contains `shall` as a whole word, ignoring letter case; `FAIL` otherwise. `marshalling`, `shallow` and `shall_flag` do not contain it; `shall.` does. C1 does not count how many times `shall` appears.
- **C2** (FUN-006, FUN-007) uses the 27 terms of `docs/ecss/TS.md` Table 7-2, written in the module in this order:

  `and/or`, `etc.`, `goal`, `shall be included but not limited to`, `relevant`, `necessary`, `appropriate`, `as far as possible`, `optimize`, `minimize`, `maximize`, `typical`, `rapid`, `user-friendly`, `easy`, `sufficient`, `enough`, `suitable`, `satisfactory`, `adequate`, `quick`, `first rate`, `best possible`, `great`, `small`, `large`, `state of the art`.

  A term is found in the text when there is a whole-word match of it, ignoring letter case, where:
  - every character of the term matches itself literally (`/` in `and/or`, `.` in `etc.` and `-` in `user-friendly` are literal characters, not separators or wildcards);
  - every single space inside a term matches one or more whitespace characters of the text (`\s+`: spaces, tabs, line breaks, non-breaking spaces).

  `forbiddenTerms` lists each term found exactly once, written as in the list above, sorted by the position in the text of its first match (the lowest index first; two terms whose first matches start at the same index keep the order of the list above). It is `[]` when no term is found. C2 is `FAIL` when `forbiddenTerms` is not empty, `PASS` otherwise.
- **C3** (FUN-008): `PASS` when `verificationMethods` has at least one element, `FAIL` when it is empty.
- **Regular expressions** are built once, when the module is loaded, not on every call.
- **Tests** go in `tests/checks/code-checks.test.ts`, in a `describe("runCodeChecks", …)` block. They call `runCodeChecks` with literal objects `{ text, verificationMethods }` and assert with `toEqual` against the literal values below. They hold their own literal copy of the 27 terms for AC4 and do not import any list from `src/`. Every `it.each` test uses the title `"$name"`, as in `tests/template/validate.test.ts`.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `72 passed` and no failed test |
| P2 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/checks/code-checks.ts','tests/checks/code-checks.test.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P3 | `validate.ts` exports the requirement type this task uses | `node -e "const s=require('fs').readFileSync('src/template/validate.ts','utf8');console.log(['export type UploadedRequirement = {','  text: string;','  verificationMethods: VerificationMethod[];','export type VerificationMethod = '].every(x=>s.includes(x)))"` | exit 0; prints `true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `tests/checks/code-checks.test.ts::runCodeChecks > <name>`. Every test fails before the change, because `src/checks/code-checks.ts` does not exist.

| # | When `runCodeChecks` receives | Then it returns | Test name |
|---|-------------------------------|-----------------|-----------|
| AC1 | `{ text: "The system shall start within 5 s.", verificationMethods: ["T"] }` | `{ C1: "PASS", C2: "PASS", C3: "PASS", forbiddenTerms: [] }` | `returns every check of a compliant requirement` |
| AC2 | `{ text: <text>, verificationMethods: ["T"] }` for each row of Table A | `result.C1` equals the value given | one test per row, built with `it.each` from rows `{ name, text, expected }` |
| AC3 | `{ text: <text>, verificationMethods: ["T"] }` for each row of Table B | `{ C2: result.C2, forbiddenTerms: result.forbiddenTerms }` equals `{ C2: <C2>, forbiddenTerms: <terms> }` | one test per row, built with `it.each` from rows `{ name, text, c2, terms }` |
| AC4 | `{ text: "The value is " + term + " here.", verificationMethods: ["T"] }` for each of the 27 terms | `result.forbiddenTerms` equals `[term]` | one test per term, built with `it.each` from rows `{ name, term }` where `name` is `"C2 finds " + term` (for example `C2 finds and/or`) |
| AC5 | `{ text: "The system shall start.", verificationMethods: <methods> }` for each row of Table C | `result.C3` equals the value given | one test per row, built with `it.each` from rows `{ name, methods, expected }` |
| AC6 | `{ text: "The system is easy and quick.", verificationMethods: [] }` | `{ C1: "FAIL", C2: "FAIL", C3: "FAIL", forbiddenTerms: ["easy", "quick"] }` | `returns every check of a non-compliant requirement` |
| AC7 | the 72 existing tests run | all pass, unchanged | V3 |

**Reading the tables:** each text is given as a JavaScript string literal, and the test uses it exactly. `\n` is a line feed and ` ` a non-breaking space.

**Table A, C1 (AC2):**

| name | text | expected |
|------|------|----------|
| `C1 passes on shall` | `"The system shall start."` | `"PASS"` |
| `C1 ignores letter case` | `"The system SHALL start."` | `"PASS"` |
| `C1 passes on shall followed by punctuation` | `"The system shall."` | `"PASS"` |
| `C1 fails without shall` | `"The system will start."` | `"FAIL"` |
| `C1 fails on shall inside a word` | `"The marshalling system starts."` | `"FAIL"` |
| `C1 fails on a word starting with shall` | `"The shallow tank holds water."` | `"FAIL"` |
| `C1 fails on shall joined by an underscore` | `"The shall_flag is set."` | `"FAIL"` |

**Table B, C2 (AC3):**

| name | text | c2 | terms |
|------|------|----|-------|
| `C2 finds a term` | `"The system shall be easy to use."` | `"FAIL"` | `["easy"]` |
| `C2 ignores letter case` | `"The system shall be EASY to use."` | `"FAIL"` | `["easy"]` |
| `C2 ignores another form of a term` | `"The tank shall be adequately sized."` | `"PASS"` | `[]` |
| `C2 ignores a term inside a word` | `"The goalkeeper shall stand."` | `"PASS"` | `[]` |
| `C2 finds a term followed by punctuation` | `"The system shall reach the goal."` | `"FAIL"` | `["goal"]` |
| `C2 finds a term at the start` | `"Typical loads shall be supported."` | `"FAIL"` | `["typical"]` |
| `C2 finds a term of several words` | `"The system shall be silent as far as possible."` | `"FAIL"` | `["as far as possible"]` |
| `C2 accepts repeated spaces and a line break between words` | `"The system shall be silent as  far\nas possible."` | `"FAIL"` | `["as far as possible"]` |
| `C2 accepts a non-breaking space between words` | `"The system shall be silent as far as possible."` | `"FAIL"` | `["as far as possible"]` |
| `C2 finds etc. with its full stop` | `"The system shall log errors, warnings etc."` | `"FAIL"` | `["etc."]` |
| `C2 ignores etc without its full stop` | `"The system shall log errors, warnings etc"` | `"PASS"` | `[]` |
| `C2 finds and/or with its slash` | `"The system shall start and/or stop."` | `"FAIL"` | `["and/or"]` |
| `C2 ignores and without or` | `"The system shall start and stop."` | `"PASS"` | `[]` |
| `C2 ignores a hyphenated variant` | `"The design shall be state-of-the-art."` | `"PASS"` | `[]` |
| `C2 ignores user friendly without the hyphen` | `"The design shall be user friendly."` | `"PASS"` | `[]` |
| `C2 ignores a term joined by an underscore` | `"The system shall set easy_mode."` | `"PASS"` | `[]` |
| `C2 lists terms in text order` | `"The system shall be quick, small and user-friendly."` | `"FAIL"` | `["quick", "small", "user-friendly"]` |
| `C2 lists a repeated term once, at its first occurrence` | `"The small system shall be large and small."` | `"FAIL"` | `["small", "large"]` |

**Table C, C3 (AC5):**

| name | methods | expected |
|------|---------|----------|
| `C3 fails without a method` | `[]` | `"FAIL"` |
| `C3 passes with one method` | `["R"]` | `"PASS"` |
| `C3 passes with several methods` | `["T", "A"]` | `"PASS"` |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/checks` | exit 0; the Vitest summary reports `57 passed` and no failed test |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `129 passed` and no failed test |
| V4 | the P4 command | exit 0; prints `free` |

Test count: AC1 and AC6 are 2 tests; AC2 adds 7, AC3 18, AC4 27 and AC5 3, for 57 in `tests/checks/code-checks.test.ts`. The suite grows from 72 to 129.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/checks/code-checks.ts`, `tests/checks/code-checks.test.ts`, `docs/reports/T-006-report.md`
- **May change:** nothing else

## Out of Scope

- The score, the status, the explanation sentences shown in the page, and the AI checks A1–A8 and S1.
- Counting how many times `shall` appears (singularity is judged by A3).
- Variants of a term: other forms (`adequately`), hyphenated or unhyphenated spellings other than the listed one, misspellings.
- Any change to `src/template/`, `src/app/`, `package.json` or any dependency.
