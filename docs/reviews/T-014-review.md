# T-014 Review

- **Task:** docs/tasks/T-014-claude-reviewer.md (revision 4)
- **Report:** docs/reports/T-014-report.md (revision 4)
- **Verdict:** APPROVED (round 4)

## Round 4 — revision 4

### Verification

Run by Claude on 2026-11-26, PowerShell, from the repository root, one command after the other.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | installed SDK version check | 0 | `1.8.0 1.8.0` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/review/review-requirements.test.ts` | 0 | `Tests  18 passed (18)` | PASS |
| V4 | SDK import check under `src/` | 0 | `[src/review/review-requirements.ts]` | PASS |
| V5 | `npm.cmd test` | 0 | `Tests  239 passed (239)` | PASS |
| V6 | port check | 0 | `free` | PASS |

### Checks

- **Implementation.** `anthropicClientOptions` is again `{ apiKey, baseURL }` or `null`. `claudeReviewRequirements` passes `{ Authorization: "Bearer " + options.apiKey, "X-Api-Key": null }` as per-request headers. Client creation is unchanged.
- **Tests.**
  - AC15 asserts the revision 2 value.
  - AC18 runs `reviewRequirements` end to end and asserts the exact values of the task:
    - an environment that holds both spellings of `X-Api-Key` and `Authorization`, plus another `ANTHROPIC_BASE_URL`;
    - a `fetch` spy that answers 200;
    - the expected outcome, one call, `authorization` `Bearer sk-test`, no `x-api-key`, and host `https://api.anthropic.com`.
  - The report's red run against the revision 2 code shows AC18 failing with `expected 'Bearer other4' to deeply equal 'Bearer sk-test'`, and AC15 passing.
  - The spy is in place before the module's client is created, so AC18 sends nothing.
- **Scope.** Revision 4 changed only the module, its test and the report.
- **Code review** (`code-reviewer`): no Critical or Important issues.
- **Security review** (`security-engineer`): no issues.
  - It checked that nothing in SDK 1.8.0 adds or reorders headers after the per-request ones: retries rebuild the headers in the same order, `prepareRequest` does not run with an explicit key, and there is no middleware.
  - Besides Claude's script, it ran an offline probe with `AUTHORIZATION` ending in CRLF, padded names, comma-joined values, `X-API-KEY` and two retries. Every attempt sent only `Bearer sk-test`, with no `x-api-key`.
- **Issue from round 2: closed.**

### Issues

#### Critical (must fix before approval)

None.

#### Important (must fix before the next task depends on it)

None.

## Round 3: revision 3 BLOCKED

Codex stopped before changing code or tests. The report's Blocker section explains why:
- revision 3 put the credential in `defaultHeaders`;
- SDK 1.8.0 merges `ANTHROPIC_CUSTOM_HEADERS` and `defaultHeaders` with `{ ...parsed, ...defaultHeaders }` (`client.js:178-187`);
- overwriting a key keeps its earlier position in the object, so a second spelling of the same name with different capitalisation stays after ours;
- `buildHeaders` matches names without regard to case, and the later entry wins (`internal/headers.js`).

Codex was right. Revision 3, and the fix the security review suggested in round 2, rested on a wrong premise.

**Resolution (Claude, 2026-11-26).**
- **Spec § 8.8.6 and task revision 4:** the credential headers `{ Authorization: "Bearer <key>", "X-Api-Key": null }` are passed as per-request options.
  - `buildHeaders` applies the per-request headers as the last source.
  - For each name it first removes every earlier value, without regard to case, and `null` removes the header.
- **Offline check by Claude:** `tests/scripts/t014r4/check-headers.mjs`, run with SDK 1.8.0, a fake key and a stubbed `fetch`. `ANTHROPIC_CUSTOM_HEADERS` held both spellings of `X-Api-Key` and `Authorization`, and `ANTHROPIC_BASE_URL` held another host.
  - The revision 2 code sends `authorization: Bearer other4` and `x-api-key: other2`.
  - The revision 4 code sends `authorization: Bearer sk-test` and no `x-api-key`.
  - Both go to `https://api.anthropic.com`.
- **AC15** goes back to its revision 2 value.
- **AC18** now runs `reviewRequirements` end to end with that environment and a `fetch` spy. It fails against the code in the repository, which is still revision 2.

The round 2 issue stayed open until revision 4 was approved (round 4).

## Round 2 — revision 2

### Verification

Run by Claude on 2026-11-25, PowerShell, from the repository root, one command after the other.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | installed SDK version check | 0 | `1.8.0 1.8.0` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npx.cmd vitest run tests/review/review-requirements.test.ts` | 0 | `Tests  17 passed (17)` | PASS |
| V4 | SDK import check under `src/` | 0 | `[src/review/review-requirements.ts]` | PASS |
| V5 | `npm.cmd test` | 0 | `Tests  238 passed (238)` | PASS |
| V6 | port check | 0 | `free` | PASS |

### Checks

- **Round 1 issue closed.** `anthropicClientOptions` returns the trimmed key and the fixed host, or `null`, and reads no other variable. `claudeReviewRequirements` throws before any client exists when the options are `null`, and builds the client once with the options. Claude confirmed in SDK 1.8.0 `client.js:122-134` that an explicit `apiKey` stops the SDK from reading any other credential. An explicit `baseURL` stops a profile or `ANTHROPIC_BASE_URL` from moving the host.
- **Tests.**
  - AC15–AC17 assert the exact values of the task.
  - The report's red run against the revision 1 code shows them failing as stated, AC17 with 3 calls to the rejecting `fetch` spy instead of 0.
  - AC1–AC14 are unchanged.
- **Scope.** Revision 2 changed only the module, its test and the report.
- **Code review** (`code-reviewer`): no Critical or Important issues.
- **Security review** (`security-engineer`): the round 1 issue is closed, and there is one new Important issue, below. It was raised first by Codex in the report's Notes.
  - The other environment variables that SDK 1.8.0 reads need no fix:
    - `ANTHROPIC_LOG` writes only to the local console, with the credentials redacted.
    - The OpenTelemetry options are a no-op, because no OpenTelemetry SDK is installed.
    - Proxies cannot read the TLS traffic without process-level choices such as disabling certificate checks.

### Issues

#### Critical (must fix before approval)

None.

#### Important (must fix before the next task depends on it)

**`src/review/review-requirements.ts:56-58`: `ANTHROPIC_CUSTOM_HEADERS` can replace the `ANTHROPIC_API_KEY` credential.**
- **What is wrong:** SDK 1.8.0 reads `ANTHROPIC_CUSTOM_HEADERS` (`client.js:178-188`) into its default headers. It merges them after its own `Authorization: Bearer <apiKey>` (`client.js:417-454`, `:969-984`), and header names are compared without regard to case. The security engineer reproduced it offline, with a stubbed `fetch`: with that variable set to `authorization: Bearer OTHER` and `x-api-key: OTHER`, the request left with those two values instead of the key.
- **Why it matters:** Claude Code documents that variable for gateway headers, and a process started from its shell inherits it. The requirements would then be sent and billed under a credential other than `ANTHROPIC_API_KEY`, or a gateway secret would be sent to Anthropic. It is the same class of problem as round 1. The host stays fixed, so no data leaves for another server.
- **Fix required:** task revision 3. The spec is updated in § 8.8.6.
  - `anthropicClientOptions` also returns `defaultHeaders: { Authorization: "Bearer " + key, "X-Api-Key": null }`. Headers passed in code win over those from the environment, and `null` removes the header.
  - AC15 expects the new object.
  - AC18 builds a client with a `fetch` stub and that variable set, and checks that `authorization` is `Bearer sk-test`, that there is no `x-api-key`, and that the host is `https://api.anthropic.com`.
  - Other headers from that variable stay. They go only to the Anthropic API and do not change the identity: a residual risk accepted in the spec.

## Round 1 — revision 1

Verification by Claude, 2026-11-25: V1–V6 PASS (`Tests  14 passed (14)`, `Tests  235 passed (235)`). `code-reviewer`: no issues.

One Important issue from `security-engineer`, at `src/review/review-requirements.ts:57-60`:
- **What was wrong:** `new Anthropic()` with default options, as revision 1 of the task asked, falls back to `ANTHROPIC_AUTH_TOKEN`, identity tokens or local profiles when `ANTHROPIC_API_KEY` is missing. A profile, or `ANTHROPIC_BASE_URL`, could also change the host.
- **Fix:** revision 2 added `anthropicClientOptions`, the throw before any client, and AC15–AC17.
- **Status:** closed in round 2.
