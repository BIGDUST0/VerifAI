# T-014 Report

- **Task:** docs/tasks/T-014-claude-reviewer.md
- **Status:** DONE
- **Revision:** 4

## Result

Each real review request sends the configured `ANTHROPIC_API_KEY` credential to the Anthropic API even when environment authentication headers list duplicate names with different capitalization.

## Preconditions

P1, P4, P6 and P7 were rerun for revision 4. P2, P3 and P5 describe the initial state before revision 1. Revision 4 uses the revision 2 code as the baseline for AC18.

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-013 approval check printed `true`. |
| P2 | PASS in revision 1 | Exit 0. `npm.cmd test` reported `Test Files  8 passed (8)` and `Tests  221 passed (221)`. |
| P3 | PASS in revision 1 | Exit 0. The SDK and new-file existence checks printed `false false`. |
| P4 | PASS | Exit 0. The export check printed `true true true true`. |
| P5 | PASS in revision 1 | Exit 0. The V4 command printed `[]`. |
| P6 | PASS | Exit 0. `npm.cmd view @anthropic-ai/sdk@1.8.0 version` printed `1.8.0`. |
| P7 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > sends one request with the model, fallback, cached system prompt, request message and output format` passed in V3 and V5. |
| AC2 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > returns the validated reviews of a complete response` passed in V3 and V5. |
| AC3 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > reports the model that answered after a fallback` passed in V3 and V5. |
| AC4 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > joins the text blocks in order` passed in V3 and V5. |
| AC5 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > marks every requirement refused when the model refuses` passed in V3 and V5. |
| AC6 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > rejects a response that did not end with end_turn` passed in V3 and V5. |
| AC7 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > rejects a response whose text is not JSON` passed in V3 and V5. |
| AC8 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > applies the response rules to each requirement` passed in V3 and V5. |
| AC9 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > marks every requirement as error when the request fails` passed in V3 and V5. |
| AC10 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > marks every requirement as error when the request throws` passed in V3 and V5. |
| AC11 | PASS | `tests/review/review-requirements.test.ts > createClaudeReviewer > sends nothing for an empty group` passed in V3 and V5. |
| AC12 | PASS | `tests/review/review-requirements.test.ts > selectReviewer > selects the simulated AI when REVIEWER_FAKE_AI is 1` passed in V3 and V5. |
| AC13 | PASS | `tests/review/review-requirements.test.ts > selectReviewer > selects Claude for any other value` passed in V3 and V5. |
| AC14 | PASS | `tests/review/review-requirements.test.ts > reviewRequirements > uses the simulated AI when REVIEWER_FAKE_AI is 1 at call time` passed in V3 and V5. |
| AC15 | PASS | `tests/review/review-requirements.test.ts > anthropicClientOptions > returns the trimmed key and the Anthropic API host` passed in V3 and V5. |
| AC16 | PASS | `tests/review/review-requirements.test.ts > anthropicClientOptions > returns null without a key` passed in V3 and V5. |
| AC17 | PASS | `tests/review/review-requirements.test.ts > reviewRequirements > fails without a key and sends nothing` passed in V3 and V5. |
| AC18 | PASS | `tests/review/review-requirements.test.ts > reviewRequirements > sends only the ANTHROPIC_API_KEY credential to the Anthropic API whatever ANTHROPIC_CUSTOM_HEADERS holds` passed in V3 and V5. |

## Verification

**V1** ran the installed version check. Exit 0.

```powershell
node -e "const p=require('./package.json');console.log(p.dependencies['@anthropic-ai/sdk'], require('./node_modules/@anthropic-ai/sdk/package.json').version)"
```

```text
1.8.0 1.8.0
```

**V2** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V3** ran `npx.cmd vitest run tests/review/review-requirements.test.ts`. Exit 0.

```text
 Test Files  1 passed (1)
      Tests  18 passed (18)
```

**V4** ran the SDK import check. Exit 0.

```powershell
node -e "const fs=require('fs'),p=require('path');const out=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())w(f);else if(fs.readFileSync(f,'utf8').includes('@anthropic-ai/sdk'))out.push(f.split(p.sep).join('/'))}})('src');console.log('[' + out.join(',') + ']')"
```

```text
[src/review/review-requirements.ts]
```

**V5** ran `npm.cmd test` with a pre-run host CPU load sample of 13%. Exit 0.

```text
 Test Files  9 passed (9)
      Tests  239 passed (239)
   Duration  36.46s (tests 73%, import 27%)
```

**V6** ran the P7 loopback check. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

## Red Run

### Revision 4

`npx.cmd vitest run tests/review/review-requirements.test.ts --reporter=verbose` exited 1 against the revision 2 code. AC15 passed with its revision 2 expectation. AC18 failed on the recorded authorization header after receiving the expected successful stub response and observing one fetch call.

```text
 ✓ tests/review/review-requirements.test.ts > anthropicClientOptions > returns the trimmed key and the Anthropic API host 1ms
 FAIL  tests/review/review-requirements.test.ts > reviewRequirements > sends only the ANTHROPIC_API_KEY credential to the Anthropic API whatever ANTHROPIC_CUSTOM_HEADERS holds
AssertionError: expected 'Bearer other4' to deeply equal 'Bearer sk-test'
 Test Files  1 failed (1)
      Tests  1 failed | 17 passed (18)
```

### Revision 3

The SDK mismatch was identified before editing the tests, so the AC15 and AC18 red run did not start.

### Revision 2

`npx.cmd vitest run tests/review/review-requirements.test.ts` exited 1 against revision 1. AC15 and AC16 found the new function missing. AC17 received the expected error outcome, and the SDK invoked the rejecting `fetch` spy three times. The spy prevented network traffic.

```text
 FAIL  tests/review/review-requirements.test.ts > anthropicClientOptions > returns the trimmed key and the Anthropic API host
TypeError: anthropicClientOptions is not a function
 FAIL  tests/review/review-requirements.test.ts > anthropicClientOptions > returns null without a key
TypeError: anthropicClientOptions is not a function
 FAIL  tests/review/review-requirements.test.ts > reviewRequirements > fails without a key and sends nothing
AssertionError: expected 3 to deeply equal +0

 Test Files  1 failed (1)
      Tests  3 failed | 14 passed (17)
```

### Revision 1

`npx.cmd vitest run tests/review/review-requirements.test.ts` exited 1 before the module existed. The red tests loaded the module in each test's setup to record each missing-module failure. The final tests use a static import and retain the same assertions.

```text
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > sends one request with the model, fallback, cached system prompt, request message and output format
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > returns the validated reviews of a complete response
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > reports the model that answered after a fallback
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > joins the text blocks in order
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > marks every requirement refused when the model refuses
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > rejects a response that did not end with end_turn
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > rejects a response whose text is not JSON
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > applies the response rules to each requirement
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > marks every requirement as error when the request fails
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > marks every requirement as error when the request throws
 FAIL  tests/review/review-requirements.test.ts > createClaudeReviewer > sends nothing for an empty group
 FAIL  tests/review/review-requirements.test.ts > selectReviewer > selects the simulated AI when REVIEWER_FAKE_AI is 1
 FAIL  tests/review/review-requirements.test.ts > selectReviewer > selects Claude for any other value
 FAIL  tests/review/review-requirements.test.ts > reviewRequirements > uses the simulated AI when REVIEWER_FAKE_AI is 1 at call time
Error: Cannot find module '/src/review/review-requirements' imported from D:/VSCode/Projects/AI Agents/tests/review/review-requirements.test.ts
 Test Files  1 failed (1)
      Tests  14 failed (14)
```

## Iterations

Revision 4 verification passed on the first run.

### Revision 3

Revision 3 did not reach verification.

### Revision 2

Revision 2 verification passed on the first run.

### Revision 1

| # | Failed check | Expected | Actual | Root cause | Fix |
|---|--------------|----------|--------|------------|-----|
| 1 | V2 | Exit 0 with no output | Exit 1 with two `TS2345` errors in the selection tests | Next.js augments `NodeJS.ProcessEnv` with a required `NODE_ENV`, and the exact task fixtures omit that property. | Added assertions of the test fixtures to `NodeJS.ProcessEnv` to preserve the specified values and production signature. |
| 2 | V2 | Exit 0 with no output | Exit 1 with `TS2352` for the AC12 literal assertion | TypeScript rejected a direct assertion from the literal because it lacks the required `NODE_ENV`. | Typed the AC12 fixture as `Partial<NodeJS.ProcessEnv>` before asserting the interface at the call site. |

## Files Changed

- `src/review/review-requirements.ts` sets the credential headers as options on the SDK request.
- `tests/review/review-requirements.test.ts` adds AC18, which records the outbound headers and URL using a fetch spy.
- `docs/reports/T-014-report.md` records the revision 4 fix and verification evidence.

## Review Fixes

### Revision 4

- Authentication headers are applied as the SDK's final header source. The request uses the configured bearer credential and removes `X-Api-Key` even when the environment supplies multiple capitalizations of either name.

### Revision 2

- The reviewer guards every real request with a trimmed `ANTHROPIC_API_KEY` check and creates the reusable SDK client with the explicit key and Anthropic API host.

## Notes

- Revision 3 stopped before implementation because SDK 1.8.0 merges environment and constructor default headers by case-sensitive property name before processing the resulting object case-insensitively. The previous diagnostic confirmed that a later spelling could survive an earlier override or removal. Revision 4 resolves this through per-request header precedence and tests mixed-case duplicates in AC18.
- The automated tests sent no traffic to Anthropic. AC18 used a fake key and installed the fetch spy before the lazy client was created.
- The spec retains other custom headers as an accepted residual risk.
- The revision 1 SDK install and audit reported two moderate vulnerabilities in the existing `exceljs@4.4.0` and `uuid@8.3.2` dependency chain.
