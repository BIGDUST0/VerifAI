# T-014: Review requirements with Claude, and select the simulated AI with `REVIEWER_FAKE_AI`

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8, § 8.8.5 (Selezione), § 8.8.6, § 8.11 (Chiamata all'AI), § 9
- **Requirements:** IF-001, IF-003, IF-005, DES-004, DES-006
- **Depends on:** T-013
- **Revision:** 4.
  - **Revision 1** built the real client with default options. With no `ANTHROPIC_API_KEY`, SDK 1.8.0 then uses other local credentials and possibly another host.
  - **Revision 2** added `anthropicClientOptions`, changed `claudeReviewRequirements`, and added AC15–AC17. It left one path open: SDK 1.8.0 reads `ANTHROPIC_CUSTOM_HEADERS` and applies those headers after its own `Authorization: Bearer <key>`, so they can replace the key (`docs/reviews/T-014-review.md`, round 2).
  - **Revision 3** put the key in `defaultHeaders`. Codex reported it BLOCKED: the SDK merges `defaultHeaders` into the environment headers with an object spread, so a second spelling of the same name with different capitalisation stays after ours and wins.
  - **Revision 4** drops `defaultHeaders`, so `anthropicClientOptions` and AC15 are as in revision 2. It passes the credential headers as per-request options, which the SDK applies last (`node_modules/@anthropic-ai/sdk/internal/headers.js`, `buildHeaders`), and replaces AC18.
  - Everything else is unchanged.

## Goal

`reviewRequirements` exists. It reviews a group of requirements through the Anthropic Messages API, or through the simulated AI when `REVIEWER_FAKE_AI` is `1`, and it is the only code that imports the Anthropic SDK.

## Context

- Everything else the AI review needs already exists:
  - `src/review/reviewer.ts`: the types `ReviewItem`, `ItemOutcome`, `BatchReview`, `ReviewRequirements`;
  - `src/review/response.ts`: `reviewResponseSchema` (zod), `validateReviewResponse(response, codeChecks)`;
  - `src/review/prompt.ts`: `SYSTEM_PROMPT`, `buildReviewRequest(items)`;
  - `src/review/fake.ts`: `fakeReviewRequirements`, `FAKE_RECORDINGS`, `FAKE_MODEL`.

  This task adds only the real call and the selection between the two.
- **Tests never call the real API** (spec § 9, decided by the human partner). The real call is built around an injected function, `createMessage`, and the tests pass a simulated one. No test may construct an `Anthropic` client or send a network request.
- **Install** `@anthropic-ai/sdk` at exactly `1.8.0`, with `npm.cmd install @anthropic-ai/sdk@1.8.0 --save-exact`. It is the newest release published at least two weeks ago. Its peer dependency `zod` (`^3.25.0 || ^4.0.0`) is satisfied by the pinned `zod` 4.6.7.
- **Module `src/review/review-requirements.ts`**, the only file under `src/` that contains the text `@anthropic-ai/sdk` (DES-004). It exports:

  | Export | Definition |
  |--------|-----------|
  | `REVIEW_MODEL` | `"claude-opus-5-5"` |
  | `REVIEW_MAX_TOKENS` | `16000` |
  | `REVIEW_EFFORT` | `"high"` |
  | `FALLBACK_BETA` | `"server-side-fallback-2026-07-01"` |
  | `CreateMessage` | type: `(params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming) => Promise<Anthropic.Beta.Messages.BetaMessage>` |
  | `createClaudeReviewer(createMessage: CreateMessage): ReviewRequirements` | the review through `createMessage`, below |
  | `anthropicClientOptions(env: NodeJS.ProcessEnv): { apiKey: string; baseURL: string } \| null` | `null` when `env.ANTHROPIC_API_KEY` is missing, or empty after removing leading and trailing whitespace. Otherwise `{ apiKey: <that value without leading and trailing whitespace>, baseURL: "https://api.anthropic.com" }`. No other variable is read: `ANTHROPIC_AUTH_TOKEN` and `ANTHROPIC_BASE_URL` change nothing |
  | `claudeReviewRequirements: ReviewRequirements` | `createClaudeReviewer` with a `createMessage` that does three things. First it computes `options = anthropicClientOptions(process.env)`. If that is `null`, it throws `new Error("ANTHROPIC_API_KEY is not set")`, before any client exists. Otherwise it calls `client.beta.messages.create(params, { headers: { Authorization: "Bearer " + options.apiKey, "X-Api-Key": null } })`, where `client` is one `new Anthropic(options)` created on the first call that has a key, and reused afterwards. The per-request headers are the last source the SDK applies, so they replace any `Authorization` or `X-Api-Key` from `ANTHROPIC_CUSTOM_HEADERS`, in any capitalisation. No client is created when the module loads, and no client is ever created without `apiKey` and `baseURL` |
  | `selectReviewer(env: NodeJS.ProcessEnv): ReviewRequirements` | `fakeReviewRequirements` when `env.REVIEWER_FAKE_AI === "1"`, otherwise `claudeReviewRequirements` |
  | `reviewRequirements: ReviewRequirements` | `(items) => selectReviewer(process.env)(items)`: the environment is read at every call |

- **Request built by `createClaudeReviewer`.** For a non-empty `items`, it calls `createMessage` exactly once with exactly this object, and no other key:

  ```ts
  {
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: buildReviewRequest(items) }],
    output_config: {
      effort: "high",
      format: { type: "json_schema", schema: betaZodOutputFormat(reviewResponseSchema).schema },
    },
  }
  ```

  - `betaZodOutputFormat` is imported from `@anthropic-ai/sdk/helpers/beta/zod`. Only its `type` and `schema` go in the request, never its `parse` function.
  - There is no `thinking`, `temperature`, `stream` or `tools` key. On this model, adaptive thinking is on without being asked for.
- **Result of `createClaudeReviewer`**, for `n` items. "All `X`" means `n` outcomes `{ ok: false, reason: X }`.

  | Case | Result |
  |------|--------|
  | `items` is empty | `{ model: null, outcomes: [] }`, and `createMessage` is not called |
  | `createMessage` throws, or returns a rejected promise | `{ model: null, outcomes: all "error" }` |
  | `stop_reason` is `"refusal"` | `{ model: response.model, outcomes: all "refusal" }` |
  | `stop_reason` is anything other than `"end_turn"` or `"refusal"` | `{ model: response.model, outcomes: all "schema" }`, even if the text is valid JSON |
  | `stop_reason` is `"end_turn"`, and the `text` of every block with `type === "text"`, joined in order with no separator, is not valid JSON | `{ model: response.model, outcomes: all "schema" }` |
  | `stop_reason` is `"end_turn"` and that text is valid JSON | `{ model: response.model, outcomes: validateReviewResponse(JSON.parse(text), items.map((item) => item.codeChecks)) }` |

  Blocks of other types (`thinking`, `fallback`) are ignored. The returned promise always resolves and never rejects (§ 8.8.5).
- **Shared test fixtures** in `tests/review/review-requirements.test.ts`:
  - `ITEM_OK` = `{ id: "REQ-1", text: "The system shall start within 5 s of power-on.", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } }`;
  - `ITEM_NO_METHOD` = `{ id: "REQ-2", text: "The system shall store 30 days of telemetry data.", verificationMethods: [], codeChecks: { C1: "PASS", C2: "PASS", C3: "FAIL" } }`;
  - `ITEMS` = `[ITEM_OK, ITEM_NO_METHOD]`;
  - `REVIEW_OK` and `REVIEW_NO_METHOD`: the `review` of `FAKE_RECORDINGS` for those two texts;
  - `VALID_JSON` = `JSON.stringify({ reviews: [{ index: 1, ...REVIEW_OK }, { index: 2, ...REVIEW_NO_METHOD }] })`;
  - `message(stopReason, content, model = "claude-opus-5-5")` = `{ id: "msg_test", type: "message", role: "assistant", model, content, stop_reason: stopReason, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }`, cast to `BetaMessage`;
  - `text(t)` = `{ type: "text", text: t }`;
  - a recording `createMessage` that stores every `params` it receives and returns a given message.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-013 is approved | `node -e "const l=require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-013-'));console.log(l.includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `221 passed` and no failed test |
| P3 | The SDK is not installed and the new files do not exist | `node -e "const f=require('fs');console.log(f.existsSync('node_modules/@anthropic-ai/sdk'), ['src/review/review-requirements.ts','tests/review/review-requirements.test.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false false` |
| P4 | The modules this task imports export what it uses | `node -e "const r=p=>require('fs').readFileSync(p,'utf8');console.log(['export const fakeReviewRequirements','export const FAKE_RECORDINGS'].every(x=>r('src/review/fake.ts').includes(x)), ['export const SYSTEM_PROMPT','export function buildReviewRequest('].every(x=>r('src/review/prompt.ts').includes(x)), ['export const reviewResponseSchema','export function validateReviewResponse('].every(x=>r('src/review/response.ts').includes(x)), r('src/review/reviewer.ts').includes('export type ReviewRequirements'))"` | exit 0; prints `true true true true` |
| P5 | No file under `src/` mentions the SDK | the V4 command | exit 0; prints `[]` |
| P6 | Version 1.8.0 is available | `npm.cmd view @anthropic-ai/sdk@1.8.0 version` | exit 0; prints `1.8.0` |
| P7 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Test ids are `file > describe > it`, in `tests/review/review-requirements.test.ts`. "All `X`" is as defined in Context. Every result is compared with `toEqual`.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `createClaudeReviewer(recording)(ITEMS)`, recording returns `message("end_turn", [text(VALID_JSON)])` | `recording` received exactly one call, whose `params` equal the request object of Context | `createClaudeReviewer > sends one request with the model, fallback, cached system prompt, request message and output format` | fails |
| AC2 | same, with content `[{ type: "thinking", thinking: "", signature: "sig" }, text(VALID_JSON)]` | `{ model: "claude-opus-5-5", outcomes: [{ ok: true, review: REVIEW_OK }, { ok: true, review: REVIEW_NO_METHOD }] }` | `createClaudeReviewer > returns the validated reviews of a complete response` | fails |
| AC3 | `message("end_turn", [{ type: "fallback", from: { model: "claude-opus-5-5" }, to: { model: "claude-opus-5" } }, text(VALID_JSON)], "claude-opus-5")` | `{ model: "claude-opus-5", outcomes: [{ ok: true, review: REVIEW_OK }, { ok: true, review: REVIEW_NO_METHOD }] }` | `createClaudeReviewer > reports the model that answered after a fallback` | fails |
| AC4 | `message("end_turn", [text(VALID_JSON.slice(0, 20)), text(VALID_JSON.slice(20))])` | the same result as AC2 | `createClaudeReviewer > joins the text blocks in order` | fails |
| AC5 | `message("refusal", [])` | `{ model: "claude-opus-5-5", outcomes: [{ ok: false, reason: "refusal" }, { ok: false, reason: "refusal" }] }` | `createClaudeReviewer > marks every requirement refused when the model refuses` | fails |
| AC6 | `message("max_tokens", [text(VALID_JSON)])` | `{ model: "claude-opus-5-5", outcomes: all "schema" }` | `createClaudeReviewer > rejects a response that did not end with end_turn` | fails |
| AC7 | `message("end_turn", [text("not json")])` | `{ model: "claude-opus-5-5", outcomes: all "schema" }` | `createClaudeReviewer > rejects a response whose text is not JSON` | fails |
| AC8 | end_turn with the text `JSON.stringify({ reviews: [{ index: 1, ...REVIEW_OK }, { index: 2, ...REVIEW_NO_METHOD, methodRationale: null }] })` | `{ model: "claude-opus-5-5", outcomes: [{ ok: true, review: REVIEW_OK }, { ok: false, reason: "rule", rule: 5 }] }` | `createClaudeReviewer > applies the response rules to each requirement` | fails |
| AC9 | `createMessage` returns `Promise.reject(new Error("network down"))` | the call resolves to `{ model: null, outcomes: [{ ok: false, reason: "error" }, { ok: false, reason: "error" }] }` | `createClaudeReviewer > marks every requirement as error when the request fails` | fails |
| AC10 | `createMessage` throws `new Error("no key")` synchronously | the call resolves to the same result as AC9 | `createClaudeReviewer > marks every requirement as error when the request throws` | fails |
| AC11 | `createClaudeReviewer(recording)([])` | `{ model: null, outcomes: [] }`; `recording` received no call | `createClaudeReviewer > sends nothing for an empty group` | fails |
| AC12 | `selectReviewer({ REVIEWER_FAKE_AI: "1" })` | `toBe(fakeReviewRequirements)` | `selectReviewer > selects the simulated AI when REVIEWER_FAKE_AI is 1` | fails |
| AC13 | `selectReviewer` with `{}`, `{ REVIEWER_FAKE_AI: "0" }`, `{ REVIEWER_FAKE_AI: "true" }`, `{ REVIEWER_FAKE_AI: " 1" }` | each `toBe(claudeReviewRequirements)` | `selectReviewer > selects Claude for any other value` | fails |
| AC14 | `vi.stubEnv("REVIEWER_FAKE_AI", "1")`, then `reviewRequirements([ITEM_OK])`; `vi.unstubAllEnvs()` afterwards | `{ model: "fake-model", outcomes: [{ ok: true, review: REVIEW_OK }] }` | `reviewRequirements > uses the simulated AI when REVIEWER_FAKE_AI is 1 at call time` | fails |
| AC15 | `anthropicClientOptions` with `{ ANTHROPIC_API_KEY: " sk-test " }`, and with `{ ANTHROPIC_API_KEY: "sk-test", ANTHROPIC_AUTH_TOKEN: "tok", ANTHROPIC_BASE_URL: "https://other.example" }` | each `{ apiKey: "sk-test", baseURL: "https://api.anthropic.com" }` | `anthropicClientOptions > returns the trimmed key and the Anthropic API host` | fails |
| AC16 | `anthropicClientOptions` with `{}`, `{ ANTHROPIC_API_KEY: "" }`, `{ ANTHROPIC_API_KEY: "   " }`, `{ ANTHROPIC_AUTH_TOKEN: "tok" }` | each `null` | `anthropicClientOptions > returns null without a key` | fails |
| AC17 | `vi.stubEnv` with `REVIEWER_FAKE_AI` `"0"`, `ANTHROPIC_API_KEY` `"   "` and `ANTHROPIC_AUTH_TOKEN` `"tok"`; `vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network disabled in tests"))`; then `reviewRequirements([ITEM_OK])`; `vi.unstubAllEnvs()` and `vi.restoreAllMocks()` afterwards | the call resolves to `{ model: null, outcomes: [{ ok: false, reason: "error" }] }`, and the `fetch` spy was called 0 times | `reviewRequirements > fails without a key and sends nothing` | fails |

| AC18 | `vi.stubEnv` with `REVIEWER_FAKE_AI` `"0"`, `ANTHROPIC_API_KEY` `"sk-test"`, `ANTHROPIC_BASE_URL` `"https://other.example"`, and `ANTHROPIC_CUSTOM_HEADERS` `"X-Api-Key: other1\nx-api-key: other2\nAuthorization: Bearer other3\nauthorization: Bearer other4"`. `vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => …)`: the spy records `String(url)` and `new Headers(init?.headers)`, and returns `new Response(JSON.stringify(message("end_turn", [text(JSON.stringify({ reviews: [{ index: 1, ...REVIEW_OK }] }))])), { status: 200, headers: { "content-type": "application/json" } })`. Then `reviewRequirements([ITEM_OK])`. Finally `vi.unstubAllEnvs()` and `vi.restoreAllMocks()` | the call resolves to `{ model: "claude-opus-5-5", outcomes: [{ ok: true, review: REVIEW_OK }] }`; the spy was called once; the recorded headers give `get("authorization")` = `"Bearer sk-test"` and `get("x-api-key")` = `null`; `new URL(recordedUrl).origin` = `"https://api.anthropic.com"` | `reviewRequirements > sends only the ANTHROPIC_API_KEY credential to the Anthropic API whatever ANTHROPIC_CUSTOM_HEADERS holds` | fails |

AC1–AC16 fail before revision 1 because the module does not exist. Against the revision 1 code:
- AC15 and AC16 fail because `anthropicClientOptions` does not exist.
- AC17 fails because the revision 1 client falls back to `ANTHROPIC_AUTH_TOKEN` and calls `fetch`. The spy makes that call fail without reaching the network.

Against the revision 2 code, which is the code in the repository (revision 3 was not implemented):
- AC15 passes, since its expected value is again that of revision 2.
- AC18 fails, because the recorded headers carry the values from `ANTHROPIC_CUSTOM_HEADERS` (`x-api-key` `"other2"`, `authorization` `"Bearer other4"`). The spy replaces the network, so AC18 never sends a request.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node -e "const p=require('./package.json');console.log(p.dependencies['@anthropic-ai/sdk'], require('./node_modules/@anthropic-ai/sdk/package.json').version)"` | exit 0; prints `1.8.0 1.8.0` |
| V2 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V3 | `npx.cmd vitest run tests/review/review-requirements.test.ts` | exit 0; the Vitest summary reports `18 passed` and no failed test |
| V4 | `node -e "const fs=require('fs'),p=require('path');const out=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())w(f);else if(fs.readFileSync(f,'utf8').includes('@anthropic-ai/sdk'))out.push(f.split(p.sep).join('/'))}})('src');console.log('[' + out.join(',') + ']')"` | exit 0; prints `[src/review/review-requirements.ts]` |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `239 passed` and no failed test |
| V6 | the P7 command | exit 0; prints `free` |

Test count: AC1–AC18 are 18 tests. The suite grows from 221 to 239.

For revisions 2 and 3, the preconditions P2, P3 and P5 describe the state before revision 1, and are not checked again. Instead, before changing the code, run the changed and new tests against the code of the previous revision: they must fail as stated under Acceptance Criteria (revision 4: AC18).

Run V5 when the PC runs no other heavy work: the validation tests have time limits (spec § 8.10).

The task is done when every command gives its expected result.

## Files

- **May change:** `package.json`, `package-lock.json` (only through the install command of Context)
- **May create:** `src/review/review-requirements.ts`, `tests/review/review-requirements.test.ts`, `docs/reports/T-014-report.md` (in revision 2 these three files already exist, and may be changed)

## Out of Scope

- Any change to `src/review/reviewer.ts`, `fake.ts`, `prompt.ts`, `response.ts` or their tests, to `src/checks/`, `src/template/` or `src/app/`.
- Splitting into groups of 10, the review job, progress, the verdict memory, the page, the missing-key message, the export: later tasks.
- Streaming, extra retries, timeouts, logging, reading `.env.local` by hand (Next.js loads it into `process.env`), or any other request option.
- Any test or script that calls the real API, or constructs an `Anthropic` client with a real key. AC17 and AC18 are the only tests that run the real `createMessage`, both with `fetch` replaced by a spy. AC18 is the only test that creates the module's client: with the fake key `sk-test`, after the spy is in place. The SDK takes `fetch` when the client is created.
