# T-001 Review

- **Task:** docs/tasks/T-001-serve-app-on-loopback.md (revision 2)
- **Report:** docs/reports/T-001-report.md (revision 2)
- **Verdict:** CHANGES REQUIRED

## Verification

Run by Claude on 2026-11-18, from the repository root, Git Bash, after Codex's revision 2.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node -e "…execSync('npx.cmd tsc --showConfig')…"` | 0 | `true` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  2 passed (2)` | PASS |
| V4 | `node -e "require('net').connect(3000,'127.0.0.1')…"` | 0 | `free` | PASS |

Additional checks by Claude:

| Check | Result |
|-------|--------|
| Scope: `git status` lists only files the task allows | PASS |
| V2 with `.next/` moved aside (fresh checkout state) | PASS: exit 0 |
| Mutation: an application started by Claude with `--hostname 0.0.0.0` on port 3000, then `npm.cmd test` | AC3 test fails with `Application accepted a non-loopback connection`: the test detects a server open to the network. **AC2 test passes against Claude's server, not the one the test started:** the defect below. |

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

**I-1. `tests/server/startup.test.ts:18-31`: the tests can pass against a server they did not start.**

- **What is wrong:** `beforeAll` returns on the first HTTP answer from `127.0.0.1:3000`, whoever gives it. Claude's mutation check proved it: with another server already on port 3000, AC2 passed against that server, while the spawned `npm start` failed with `EADDRINUSE` in the background.
- **Why it matters:** an orphaned `next-server` on port 3000 is the Windows trap the task names. It happens, for example, after a run interrupted with Ctrl+C, where `afterAll` never runs. In that state the next `npm.cmd test` passes against old code. T-002 and every later task that extends this test inherit the false pass.

**I-2. `tests/server/startup.test.ts:50-74`: the AC3 test passes vacuously when the spawned server has died.**

- **What is wrong:** if the spawned server has exited by the time the test runs, nothing listens on port 3000, and the connection fails with `ECONNREFUSED` anyway.
- **Why it matters:** the test is meant to prove that a *running* server refuses non-loopback connections. Without a live server it proves nothing.

## Fix Required

Change only `tests/server/startup.test.ts`.

1. **For I-1:** at the start of `beforeAll`, before spawning `npm.cmd start`, probe `127.0.0.1:3000` with a TCP connection. If the connection succeeds, throw an `Error` whose message contains exactly `Port 3000 is already in use`, and do not spawn the server.
2. **For I-2:** in both tests, as the first assertion, `expect(server.exitCode).toBe(null)`.

### Added verification

| # | Command | Expected |
|---|---------|----------|
| V5 | `node -e "const s=require('net').createServer().listen(3000,'127.0.0.1',()=>{const r=require('child_process').spawnSync('npm.cmd',['test'],{shell:true,encoding:'utf8'});const out=r.stdout+r.stderr;console.log(r.status!==0&&out.includes('Port 3000 is already in use'));s.close()})"` | exit 0; prints `true` |

- **Before the fix:** Claude ran V5 on revision 2. It printed `false`: the suite failed, but the message was absent.
- **After the fix:** V1–V5 must all give their expected results, and V4 must still print `free` after V5.

---

## Revision 3 Review

- **Report:** docs/reports/T-001-report.md (revision 3)
- **Verdict:** APPROVED

### Verification

Run by Claude on 2026-11-18, Git Bash, after Codex's revision 3.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `node -e "…execSync('npx.cmd tsc --showConfig')…"` | 0 | `true` | PASS |
| V2 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V3 | `npm.cmd test` | 0 | `Tests  2 passed (2)` | PASS |
| V4 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |
| V5 | occupied-port wrapper | 0 | `true` | PASS |
| V4 after V5 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude:

| Check | Result |
|-------|--------|
| Scope: the diff since revision 2 touches only `tests/server/startup.test.ts` and the report | PASS |
| I-1: a real Next.js server started by Claude on port 3000 before `npm.cmd test` | PASS: the suite fails, `Error: Port 3000 is already in use`, both tests skipped, exit 1 |
| I-2: `expect(server.exitCode).toBe(null)` is the first assertion in both tests | PASS, by reading the code |

### Issues

None. I-1 and I-2 are closed.

The fix round was not sent back to `code-reviewer`: the change is the two edits the work order specified, and Claude verified each one directly.
