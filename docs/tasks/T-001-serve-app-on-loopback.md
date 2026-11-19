# T-001: Serve the application on 127.0.0.1:3000 with `npm start`

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 6, § 8.1 step 1, § 8.8.2, § 8.10
- **Requirements:** DES-001, OPS-001, DES-007
- **Depends on:** none
- **Revision:** 2. Revision 1 was BLOCKED at P2: `npm --version` fails under PowerShell's `Restricted` policy. Every npm and npx command now uses the `.cmd` launcher.

## Goal

`npm start` serves a Next.js page with the heading "Requirements Reviewer" at `http://127.0.0.1:3000`, and nowhere else.

## Context

This is the first task of V1: the repository has documentation only and no application code. It creates the application skeleton that every later task builds on. The skeleton has no features beyond the page heading.

- **Location:** the application lives at the repository root. Source code goes under `src/`; tests go under `tests/`. Use the Next.js App Router (`src/app/`).
- **Exact versions** (spec § 8.10), installed with exact pins (no `^` or `~`) in `package.json`:
  - dependencies: `next` 16.4.6, `react` 19.3.1, `react-dom` 19.3.1;
  - devDependencies: `typescript` 6.0.3, `vitest` 5.1.1, `@types/node` 26.6.6, `@types/react` 19.3.0.
  - Do not use `typescript` 7.x: it is the native compiler, which Next.js 16 is not known to support.
- **TypeScript:** `compilerOptions.strict` is `true` (DES-001).
- **npm scripts in `package.json`**, exactly:
  - `"start": "next build && next start --hostname 127.0.0.1 --port 3000"`
  - `"dev": "next dev --hostname 127.0.0.1 --port 3000"`
  - `"test": "vitest run"`
- **Package:** `"name": "requirements-reviewer"`, `"version": "0.1.0"`, `"private": true`.
- **Page:** `src/app/page.tsx` renders exactly one `<h1>` with the text `Requirements Reviewer`. Nothing else is required on the page.
- **Commands on this machine:** PowerShell's execution policy is `Restricted`, which blocks `npm.ps1` and `npx.ps1`. Always invoke `npm.cmd` and `npx.cmd`, in your own commands and in code. Do not change the execution policy.
- **The startup test** must start the real application with the `start` script, not a test double: spawn `npm.cmd` with the argument `start` and the option `shell: true`. Node.js 24 refuses to spawn a `.cmd` file without `shell: true` (error `EINVAL`). The test runs the server for the whole test file and stops it when the file ends.
- **Trap, Windows:** this machine runs Windows 11. Killing the `npm` process does not kill the `node` process it started, and the port stays taken. Stop the server by killing the whole process tree (`taskkill /pid <pid> /T /F` on Windows). V4 checks that the port is free after the tests.
- **Trap, startup time:** `npm start` runs `next build` first. Allow the test up to 300 000 ms to see the server answer before failing.
- **`.gitignore`** holds exactly these entries: `node_modules/`, `.next/`, `.env.local`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | Node.js 24 is installed | `node --version` | exit 0; output starts with `v24.` |
| P2 | npm 11 is installed | `npm.cmd --version` | exit 0; output starts with `11.` |
| P3 | No application exists yet | `node -e "console.log(require('fs').existsSync('package.json'))"` | exit 0; prints `false` |
| P4 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |
| P5 | The machine has a non-loopback IPv4 address | `node -e "const o=require('os').networkInterfaces();console.log(Object.values(o).flat().filter(a=>a.family==='IPv4'&&!a.internal).length>0)"` | exit 0; prints `true` |

## Acceptance Criteria

All tests below are in `tests/server/startup.test.ts`, inside a `describe('startup', …)` block.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | the TypeScript configuration is resolved | `compilerOptions.strict` is `true` | V1 | fails |
| AC2 | the `start` script is running (`npm.cmd start`) and `GET http://127.0.0.1:3000/` is sent | status `200`; the body matches the regular expression `<h1[^>]*>Requirements Reviewer</h1>` | `tests/server/startup.test.ts::startup > serves the page on 127.0.0.1:3000` | fails |
| AC3 | the `start` script is running (`npm.cmd start`) and a TCP connection is opened to port 3000 on the first non-loopback IPv4 address of `os.networkInterfaces()` | the connection fails with error code `ECONNREFUSED` within 5000 ms | `tests/server/startup.test.ts::startup > refuses connections on a non-loopback IPv4 address` | fails |
| AC4 | the project is type-checked | no type error | V2 | fails |
| AC5 | `npm.cmd test` has finished | nothing listens on `127.0.0.1:3000` | V4 | passes |

- Before the change there is no `package.json`, so V1, V2, and V3 cannot run. That counts as `fails`.
- AC5 passes before the change because no server exists; it must still pass after the tests have started and stopped the server.

## Verification

Run from the repository root, after `npm.cmd install`.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node -e "const c=require('child_process').execSync('npx.cmd tsc --showConfig').toString();console.log(JSON.parse(c).compilerOptions.strict)"` | exit 0; prints `true` |
| V2 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `2 passed` and no failed test |
| V4 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

The task is done when every command gives its expected result.

## Files

- **May create:**
  - `package.json`, `package-lock.json`
  - `tsconfig.json`, `next-env.d.ts`, `next.config.ts`
  - `vitest.config.ts`
  - `.gitignore`
  - `src/app/layout.tsx`, `src/app/page.tsx`
  - `tests/server/startup.test.ts`
  - `docs/reports/T-001-report.md`
- **May change:** none of the existing files.

## Out of Scope

- The `Host` header check (DES-008): that is T-002.
- Any feature of the page beyond the `<h1>`: template download, upload, results.
- Styling, CSS frameworks, UI component libraries.
- ESLint, Prettier, or any other tool not listed in Context.
- Any dependency not listed in Context.
- `git init` or any other git command that changes state.
