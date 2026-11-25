# T-011: Simulate the AI review with recorded responses

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.5, § 8.8.4
- **Requirements:** DES-006 (the simulated implementation; the selection by `REVIEWER_FAKE_AI` comes with the Claude implementation)
- **Depends on:** T-010

## Goal

`fakeReviewRequirements(items)` returns, for a group of requirements, the outcomes that the recorded responses give after the same validation as a real response.

## Context

- **Why:** tests and the later end-to-end test must run the review without cost and without network (DES-006). The fake answers from a fixed table of recordings, keyed by the exact requirement text, and sends every recorded review through `validateReviewResponse` (T-010), so it exercises the same path as a real answer. This task builds the types of the interface and the fake only: no SDK, no `reviewRequirements`, no environment variable.
- **The module** `src/review/reviewer.ts` exports exactly these types and nothing else:

  ```ts
  import type { CodeCheckResults } from "../checks/code-checks";
  import type { VerificationMethod } from "../template/validate";
  import type { ReviewOutcome } from "./response";

  export type ReviewItem = {
    id: string;
    text: string;
    verificationMethods: VerificationMethod[];
    codeChecks: Pick<CodeCheckResults, "C1" | "C2" | "C3">;
  };
  export type ItemOutcome = ReviewOutcome | { ok: false; reason: "error" } | { ok: false; reason: "refusal" };
  export type BatchReview = { model: string | null; outcomes: ItemOutcome[] };
  export type ReviewRequirements = (items: ReviewItem[]) => Promise<BatchReview>;
  ```

- **The module** `src/review/fake.ts` exports exactly:

  ```ts
  import type { RequirementReview } from "./response";
  import type { ReviewRequirements } from "./reviewer";

  export const FAKE_MODEL = "fake-model";
  export type FakeRecording =
    | { kind: "review"; review: RequirementReview }
    | { kind: "error" }
    | { kind: "refusal" }
    | { kind: "malformed" };
  export const FAKE_RECORDINGS: Readonly<Record<string, FakeRecording>>;
  export const fakeReviewRequirements: ReviewRequirements;
  ```

- **`FAKE_RECORDINGS`** holds exactly the 9 recordings of Table R, keyed by their text. In Table R, a review is written as the changes to the all-pass review: A1–A8 `{ result: "PASS", finding: null }`, S1 `{ result: "PASS", corrections: [] }`, `suggestedRequirements: []`, `suggestedVerificationMethods: []`, `methodRationale: null`.
- **`fakeReviewRequirements(items)`** never throws. With `rec` the recording of each item's `text` (`undefined` if there is none):
  1. If an item has no recording, or a recording is `error`: `{ model: null, outcomes }` with every outcome `{ ok: false, reason: "error" }`.
  2. Otherwise, if a recording is `refusal`: `{ model: FAKE_MODEL, outcomes }` with every outcome `{ ok: false, reason: "refusal" }`.
  3. Otherwise, if a recording is `malformed`: `{ model: FAKE_MODEL, outcomes: validateReviewResponse({ reviews: "malformed" }, codeChecks) }`.
  4. Otherwise: `{ model: FAKE_MODEL, outcomes: validateReviewResponse({ reviews }, codeChecks) }`, where `reviews[k]` is `{ index: k + 1, ...review }` with `review` the recorded review of `items[k]`.

  In steps 3 and 4, `codeChecks` is `items.map((item) => item.codeChecks)`. Outcomes are in the order of `items`.
- **Tests** go in `tests/review/fake.test.ts`, in a `describe("fakeReviewRequirements", …)` block, with `await` on every call and `toEqual` on the whole result. They define these helpers and constants exactly (add the type annotations `tsc` needs, without changing the values):

  ```ts
  const pass = { result: "PASS", finding: null } as const;
  const allPassReview = () => ({
    A1: pass, A2: pass, A3: pass, A4: pass, A5: pass, A6: pass, A7: pass, A8: pass,
    S1: { result: "PASS", corrections: [] },
    suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null,
  });
  const recorded = (changes: object) => ({ kind: "review", review: { ...allPassReview(), ...changes } });
  const DECLARED = { C1: "PASS", C2: "PASS", C3: "PASS" } as const;
  const NO_METHOD = { C1: "PASS", C2: "PASS", C3: "FAIL" } as const;
  const VAGUE = { C1: "PASS", C2: "FAIL", C3: "PASS" } as const;
  const item = (text: string, codeChecks: { C1: "PASS" | "FAIL"; C2: "PASS" | "FAIL"; C3: "PASS" | "FAIL" }) =>
    ({ id: "REQ", text, verificationMethods: codeChecks.C3 === "PASS" ? ["T"] : [], codeChecks });
  ```

  The tests write the texts and reviews of Table R as literals; they do not read them from `FAKE_RECORDINGS`, except in AC1, which compares the whole table.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

**Table R, recordings.** The last column says which code checks the text gets from `runCodeChecks`, for information.

| # | Text (exact) | Recording | Code checks of the text |
|---|--------------|-----------|-------------------------|
| R1 | `The system shall start within 5 s of power-on.` | review, no changes | `DECLARED` |
| R2 | `The system shall provide a rapid response to user commands.` | review, changes: `A1: { result: "FAIL", finding: "The response time is not quantified." }`, `A2: { result: "FAIL", finding: "\"Rapid\" can be read in more than one way." }`, `A5: { result: "FAIL", finding: "Without a time limit the requirement cannot be verified." }`, `suggestedRequirements: ["The system shall respond to each user command within [TBD: maximum response time]."]` | `VAGUE` |
| R3 | `The system shall log every error and shall send an alert to the operator.` | review, changes: `A3: { result: "FAIL", finding: "It combines two requirements: logging errors and alerting the operator." }`, `suggestedRequirements: ["The system shall log every error.", "The system shall send an alert to the operator for every error."]` | `DECLARED` |
| R4 | `The system shall recieve telemetry at 10 Hz ± 0.5 Hz.` | review, changes: `S1: { result: "FAIL", corrections: [{ wrong: "recieve", correct: "receive" }] }`, `suggestedRequirements: ["The system shall receive telemetry at 10 Hz ± 0.5 Hz."]` | `DECLARED` |
| R5 | `The system shall store 30 days of telemetry data.` | review, changes: `A8: { result: "N/A", finding: null }`, `suggestedRequirements: ["The system shall store 30 days of telemetry data."]`, `suggestedVerificationMethods: ["A", "T"]`, `methodRationale: "Storage capacity is shown by analysis and confirmed by test."` | `NO_METHOD` (when no method is declared) |
| R6 | `Fake AI: the request fails.` | `{ kind: "error" }` | — |
| R7 | `Fake AI: the model refuses.` | `{ kind: "refusal" }` | — |
| R8 | `Fake AI: the response is malformed.` | `{ kind: "malformed" }` | — |
| R9 | `Fake AI: a finding is missing.` | review, changes: `A2: { result: "FAIL", finding: null }`, `suggestedRequirements: ["S"]` | — |

In R4 the character between `Hz` and `0.5` is `±` (U+00B1), in both places. In R2 the finding of A2 starts and ends the word Rapid with a double quote character.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `197 passed` and no failed test |
| P2 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/review/reviewer.ts','src/review/fake.ts','tests/review/fake.test.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P3 | T-010 exports what this task imports | `node -e "const s=require('fs').readFileSync('src/review/response.ts','utf8');console.log(['export type RequirementReview','export type ReviewOutcome','export function validateReviewResponse('].every(x=>s.includes(x)))"` | exit 0; prints `true` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `tests/review/fake.test.ts::fakeReviewRequirements > <name>`. Every test fails before the change, because `src/review/fake.ts` does not exist. Below, `rv(Rn)` is the review of recording Rn: `{ ...allPassReview(), ...changes }`.

| # | When | Then | Test name |
|---|------|------|-----------|
| AC1 | `FAKE_RECORDINGS` is read | it equals the object with the 9 keys and recordings of Table R (`recorded(changes)` for a review) | `holds the recorded responses` |
| AC2 | `[item(R1, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: true, review: rv(R1) }] }` | `returns a recorded review` |
| AC3 | `[item(R1, DECLARED), item(R2, VAGUE), item(R3, DECLARED), item(R4, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: true, review: rv(R1) }, { ok: true, review: rv(R2) }, { ok: true, review: rv(R3) }, { ok: true, review: rv(R4) }] }` | `returns the recorded reviews of a group in its order` |
| AC4 | `[item(R5, NO_METHOD)]` | `{ model: "fake-model", outcomes: [{ ok: true, review: rv(R5) }] }` | `returns a suggested method when none is declared` |
| AC5 | `[item(R5, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: false, reason: "rule", rule: 3 }] }` | `validates a recorded review against the code checks` |
| AC6 | `[item(R1, DECLARED), item(R9, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: true, review: rv(R1) }, { ok: false, reason: "rule", rule: 1 }] }` | `rejects only the requirement whose review breaks a rule` |
| AC7 | `[item(R1, DECLARED), item(R6, DECLARED)]` | `{ model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }] }` | `fails the whole group when the request fails` |
| AC8 | `[item(R1, DECLARED), item(R7, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: false, reason: "refusal" }, { ok: false, reason: "refusal" }] }` | `fails the whole group when the model refuses` |
| AC9 | `[item(R1, DECLARED), item(R8, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: false, reason: "schema" }, { ok: false, reason: "schema" }] }` | `fails the whole group when the response is malformed` |
| AC10 | `[item(R1, DECLARED), item("The system shall stop.", DECLARED)]` | `{ model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }] }` | `fails the whole group when a text has no recording` |
| AC11 | `[item(R8, DECLARED), item(R7, DECLARED)]` | `{ model: "fake-model", outcomes: [{ ok: false, reason: "refusal" }, { ok: false, reason: "refusal" }] }` | `reports a refusal before a malformed response` |
| AC12 | `[item(R7, DECLARED), item(R6, DECLARED)]` | `{ model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }] }` | `reports a failed request before a refusal` |
| AC13 | the 197 existing tests run | all pass, unchanged | V4 |

In AC2–AC12, `item(Rn, …)` means `item` called with the text of Rn.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/review/fake.test.ts` | exit 0; the Vitest summary reports `12 passed` and no failed test |
| V3 | `node -e "const s=require('fs').readFileSync('src/review/fake.ts','utf8');console.log(/@anthropic-ai|process\.env/.test(s))"` | exit 0; prints `false` |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `209 passed` and no failed test |
| V5 | the P4 command | exit 0; prints `free` |

V3 checks that the fake neither imports the SDK nor reads the environment: both belong to the next task.

Test count: AC1–AC12 are 12 tests. The suite grows from 197 to 209.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/review/reviewer.ts`, `src/review/fake.ts`, `tests/review/fake.test.ts`, `docs/reports/T-011-report.md`
- **May change:** nothing else

## Out of Scope

- `reviewRequirements`, the environment variable `REVIEWER_FAKE_AI`, the Anthropic SDK, the system prompt, the request sent to the AI.
- Any change to `src/review/response.ts` or its tests, to `src/checks/`, `src/template/`, `src/app/`, `package.json` or any dependency.
- Recordings beyond Table R.
