# T-003: Remove the development server script

- **Spec:** `docs/specs/2026-11-18-v1-requirements-reviewer-design.md` § 8.10
- **Requirements:** DES-009
- **Depends on:** T-002

## Goal

`package.json` defines no script that runs `next dev`.

## Context

- **Why:** in development mode, Next.js answers some internal endpoints (`/__nextjs_source-map`, `/__nextjs_launch-editor`) before the `Host` check in `src/proxy.ts` runs. A request with `Host: evil.example:3000` gets an answer there instead of `403`. `npm start` is the only supported way to run the application, and the tests already use it. The review that found this is `docs/reviews/T-002-review.md`.
- **The change:** delete the `"dev"` entry from `scripts` in `package.json`. The `start` and `test` scripts stay exactly as they are.
- **Do not run `next dev`** while doing this task. It rewrites `AGENTS.md`, which you never change.
- **`package-lock.json`** does not hold the scripts and must not change.
- **Commands on this machine:** use `npm.cmd` and `npx.cmd`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | The `dev` script exists with its T-001 value | `node -e "console.log(require('./package.json').scripts.dev)"` | exit 0; prints `next dev --hostname 127.0.0.1 --port 3000` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `8 passed` and no failed test |
| P3 | The lock file is unchanged since T-001 | `node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync('package-lock.json')).digest('hex'))"` | exit 0; prints `84755d880a980b61d5614f86ad37327f5c616bd4b54a04ef0826599d8d4cb27f` |

## Acceptance Criteria

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | the scripts of `package.json` are read | no script value contains `next dev` | V1 | fails |
| AC2 | the scripts of `package.json` are read | their names are exactly `start`, `test`, in this order, with the values of T-001 | V2 | fails |
| AC3 | the suite runs | all 8 tests pass | V3 | passes |

AC2 fails before the change because `dev` is still listed.

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node -e "const s=require('./package.json').scripts;console.log(Object.values(s).some(v=>v.includes('next dev')))"` | exit 0; prints `false` |
| V2 | `node -e "console.log(JSON.stringify(require('./package.json').scripts))"` | exit 0; prints exactly `{"start":"next build && next start --hostname 127.0.0.1 --port 3000","test":"vitest run"}` |
| V3 | `npm.cmd test` | exit 0; the Vitest summary reports `8 passed` and no failed test |
| V4 | `git diff --name-only -- AGENTS.md` | exit 0; no output |
| V5 | the P3 command | exit 0; prints `84755d880a980b61d5614f86ad37327f5c616bd4b54a04ef0826599d8d4cb27f` |

The task is done when every command gives its expected result.

## Files

- **May change:** `package.json`, only by deleting the `"dev"` line in `scripts`
- **May create:** `docs/reports/T-003-report.md`

## Out of Scope

- Any other change to `package.json`: name, version, `type`, dependencies.
- A replacement script, or a Host check for development mode.
- Any change to `src/proxy.ts` or to the tests.
