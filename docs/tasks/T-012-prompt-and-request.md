# T-012: Define the system prompt and the request message of the AI review

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8 (prompt, clausole incluse, versione, messaggio con i requisiti), § 8.8.4
- **Requirements:** DES-005; IF-003 (the content of the request)
- **Depends on:** T-011
- **Revision:** 2. Revision 1 was BLOCKED: spec § 8.8 said that the AI receives "only ID, text and declared method", which contradicted § 8.4, IF-003 and this task. The spec line now lists the C1–C3 results too. The task itself is unchanged.

## Goal

`src/review/prompt.ts` holds the versioned system prompt of the AI review and builds, for a group of requirements, the user message that carries only the data IF-003 allows.

## Context

- **Why:** the prompt defines how the AI judges A1–A8 and S1 and what it must answer. It is fixed and versioned (DES-005); the version becomes part of the verdict-memory key in a later task. The request carries, for each requirement, only its ID, text, declared methods and C1–C3 results (IF-003). This task builds the text only: no SDK, no call, no `reviewRequirements`.
- **The module** `src/review/prompt.ts` exports exactly:

  ```ts
  import type { ReviewItem } from "./reviewer";

  export const SYSTEM_PROMPT_VERSION = 1;
  export const SYSTEM_PROMPT: string;
  export function buildReviewRequest(items: ReviewItem[]): string;
  ```

- **`SYSTEM_PROMPT`** is a string literal in `src/review/prompt.ts` whose value is exactly the content of `tests/scripts/t012/system-prompt.txt`: lines separated by `\n` (no `\r`), no trailing newline. Claude wrote that file from the text of the ECSS standards the human partner reviewed; do not change it, and do not change a character of the prompt. The module must not read the file at runtime: the prompt is part of the source. The text holds no backtick and no `${`, so a template literal can hold it unchanged; it holds many double quotes. Its SHA-256, computed on the UTF-8 bytes, is `0d1a9dcdc36eea5d3c6484a1f6830d01e1b2bb383a40d79f12ac6c0c34eece48`.
- **`buildReviewRequest(items)`** returns `JSON.stringify` of an array with one object per item, in item order, built with its keys in this order and nothing else:
  - `index`: the 1-based position of the item;
  - `id`, `text`, `verificationMethods`: copied from the item;
  - `codeChecks`: a new object `{ C1, C2, C3 }`, in this key order, with the item's values.

  Any other key, on the item or inside `codeChecks`, is left out. This matters because the job of a later task will pass the full results of `runCodeChecks`, which include `forbiddenTerms`.
- **Tests** go in `tests/review/prompt.test.ts`, in a `describe("prompt", …)` block, with `toEqual` or `toBe` on exact values. To compute the hash they use `createHash("sha256")` from `node:crypto`.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`. Do not run `next dev`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `209 passed` and no failed test |
| P2 | The new files do not exist | `node -e "const f=require('fs');console.log(['src/review/prompt.ts','tests/review/prompt.test.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P3 | The prompt file is the one Claude wrote | `node -e "const t=require('fs').readFileSync('tests/scripts/t012/system-prompt.txt','utf8');console.log(t.includes('\r'), t.endsWith('\n'), require('crypto').createHash('sha256').update(t).digest('hex'))"` | exit 0; prints `false false 0d1a9dcdc36eea5d3c6484a1f6830d01e1b2bb383a40d79f12ac6c0c34eece48` |
| P4 | `ReviewItem` exists | `node -e "console.log(require('fs').readFileSync('src/review/reviewer.ts','utf8').includes('export type ReviewItem = {'))"` | exit 0; prints `true` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `tests/review/prompt.test.ts::prompt > <name>`. Every test fails before the change, because `src/review/prompt.ts` does not exist.

| # | When | Then | Test name |
|---|------|------|-----------|
| AC1 | the SHA-256 of `SYSTEM_PROMPT` is computed on its UTF-8 bytes | it is `0d1a9dcdc36eea5d3c6484a1f6830d01e1b2bb383a40d79f12ac6c0c34eece48` | `holds the reviewed system prompt` |
| AC2 | `SYSTEM_PROMPT_VERSION` is read | it is `1` | `numbers the system prompt` |
| AC3 | `buildReviewRequest` receives `[{ id: "REQ-1", text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } }, { id: "REQ-2", text: "The system shall store 30 days of telemetry data.", verificationMethods: [], codeChecks: { C1: "PASS", C2: "PASS", C3: "FAIL" } }]` | it returns exactly the string S3 below | `numbers the requirements of a group` |
| AC4 | `buildReviewRequest` receives one item `{ id: "REQ-1", text: "T", verificationMethods: ["A", "T"], codeChecks: { C3: "PASS", C2: "FAIL", C1: "FAIL", forbiddenTerms: ["rapid"] }, row: 7 }` (cast to `ReviewItem`) | it returns exactly the string S4 below | `sends only the data the AI may receive` |
| AC5 | `buildReviewRequest` receives one item whose `text` is `He said "stop"` + a line feed + `now ± 1` | `JSON.parse(result)[0].text` equals that text | `keeps the requirement text unchanged` |
| AC6 | the 209 existing tests run | all pass, unchanged | V4 |

S3, one line, no spaces outside the strings:

```text
[{"index":1,"id":"REQ-1","text":"The system shall start within 5 s of power-on.","verificationMethods":["T"],"codeChecks":{"C1":"PASS","C2":"PASS","C3":"PASS"}},{"index":2,"id":"REQ-2","text":"The system shall store 30 days of telemetry data.","verificationMethods":[],"codeChecks":{"C1":"PASS","C2":"PASS","C3":"FAIL"}}]
```

S4, one line:

```text
[{"index":1,"id":"REQ-1","text":"T","verificationMethods":["A","T"],"codeChecks":{"C1":"FAIL","C2":"FAIL","C3":"PASS"}}]
```

In AC5 the line feed is `\n` and `±` is U+00B1.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/review/prompt.test.ts` | exit 0; the Vitest summary reports `5 passed` and no failed test |
| V3 | `node -e "const s=require('fs').readFileSync('src/review/prompt.ts','utf8');console.log(/node:fs|from \"fs\"|require\(|readFile|@anthropic-ai/.test(s))"` | exit 0; prints `false` |
| V4 | `npm.cmd test` | exit 0; the Vitest summary reports `214 passed` and no failed test |
| V5 | the P5 command | exit 0; prints `free` |

V3 checks that the module neither reads the prompt from a file nor imports the SDK.

Test count: AC1–AC5 are 5 tests. The suite grows from 209 to 214.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/review/prompt.ts`, `tests/review/prompt.test.ts`, `docs/reports/T-012-report.md`
- **May change:** nothing else

## Out of Scope

- The Anthropic SDK, the call to the AI service, the structured output format, `reviewRequirements`, `REVIEWER_FAKE_AI` (next task).
- Any change to the prompt text or to `tests/scripts/t012/system-prompt.txt`.
- Any change to `src/review/response.ts`, `src/review/reviewer.ts`, `src/review/fake.ts` or their tests.
