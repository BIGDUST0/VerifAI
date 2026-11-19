# T-002: Reject requests with a foreign `Host` header

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.8.2
- **Requirements:** DES-008
- **Depends on:** T-001

## Goal

The application answers with HTTP 403 and the body `Forbidden` every request whose `Host` header is neither `localhost:3000` nor `127.0.0.1:3000`.

## Context

- **Why:** a web page open in the user's browser can try to reach a server on `127.0.0.1` by making its own domain name resolve to `127.0.0.1` (DNS rebinding). Such a request carries the attacker's domain in the `Host` header. Accepting only the two local hosts blocks it.
- **Where:** in Next.js 16 the file convention formerly called `middleware` is named `proxy`. Create `src/proxy.ts`, at the same level as `src/app/`. It exports a function named `proxy`. The bundled documentation is at `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`.
- **No `matcher`:** do not export a `config.matcher`. Without one, the proxy runs on every request, including `/_next/static/…` and paths with no route, and that is what DES-008 requires.
- **The comparison:** read the raw header with `request.headers.get('host')`. Compare it with the exact strings `localhost:3000` and `127.0.0.1:3000`. The comparison is case-sensitive, with no trimming and no parsing. A missing header is rejected.
- **The rejection:** status `403`, body exactly `Forbidden`.
- **Tests:** add them to `tests/server/startup.test.ts`, inside the existing `describe('startup', …)` block, in a nested `describe('host header', …)`. They use the server the file already starts. Do not start a second server: a second test file starting one would race the first for port 3000.
- **Trap: `fetch` cannot set `Host`.** Node's `fetch` drops a `Host` header set by the caller. Send these requests with `node:http` `request()` to host `127.0.0.1`, port `3000`, and set the `Host` header explicitly.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`, as in T-001.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-001's suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `2 passed` and no failed test |
| P2 | No proxy or middleware file exists | `node -e "const f=require('fs');console.log(['src/proxy.ts','src/middleware.ts','proxy.ts','middleware.ts'].some(p=>f.existsSync(p)))"` | exit 0; prints `false` |
| P3 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Every request is sent to `127.0.0.1:3000` with `node:http` `request()`, method `GET`, and the `Host` header shown. Test ids are `tests/server/startup.test.ts::startup > host header > <name>`.

| # | When | Then | Test name | Before |
|---|------|------|-----------|--------|
| AC1 | path `/`, `Host: localhost:3000` | status `200`; the body matches `<h1[^>]*>Requirements Reviewer</h1>` | `accepts Host localhost:3000` | passes |
| AC2 | path `/`, `Host: 127.0.0.1:3000` | status `200`; the body matches `<h1[^>]*>Requirements Reviewer</h1>` | `accepts Host 127.0.0.1:3000` | passes |
| AC3 | path `/`, `Host: evil.example:3000` | status `403`; body exactly `Forbidden` | `rejects Host evil.example:3000` | fails |
| AC4 | path `/`, `Host: localhost` | status `403`; body exactly `Forbidden` | `rejects Host localhost without port` | fails |
| AC5 | path `/`, `Host: 127.0.0.1:3000.evil.example` | status `403`; body exactly `Forbidden` | `rejects Host with a local prefix` | fails |
| AC6 | path `/does-not-exist`, `Host: evil.example:3000` | status `403`; body exactly `Forbidden` | `rejects Host evil.example:3000 on a path with no route` | fails |
| AC7 | the two T-001 tests run | both pass | V2 | passes |

AC6 fails before the change because the path has no route: the status is `404`, not `403`.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npm.cmd test` | exit 0; the Vitest summary reports `8 passed` and no failed test |
| V3 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

The task is done when every command gives its expected result.

## Files

- **May create:** `src/proxy.ts`, `docs/reports/T-002-report.md`
- **May change:** `tests/server/startup.test.ts`, only by adding the `describe('host header', …)` block and the imports it needs

## Out of Scope

- A `config.matcher` in `src/proxy.ts`.
- Any check other than the `Host` header: origin, referer, authentication, rate limiting.
- Changes to the two existing T-001 tests or to their `beforeAll` and `afterAll`.
- A port other than 3000, or making the port configurable.
- Any other file, including `package.json` and `next.config.ts`.
