# T-002 Review

- **Task:** docs/tasks/T-002-reject-foreign-host-header.md
- **Report:** docs/reports/T-002-report.md (revision 1)
- **Verdict:** APPROVED

## Verification

Run by Claude on 2026-11-18, Git Bash.

| # | Command | Exit | Output | Result |
|---|---------|------|--------|--------|
| V1 | `npx.cmd tsc --noEmit` | 0 | no output | PASS |
| V2 | `npm.cmd test` | 0 | `Tests  8 passed (8)` | PASS |
| V3 | port probe on `127.0.0.1:3000` | 0 | `free` | PASS |

Additional checks by Claude, with raw HTTP requests against `next start`:

| Request | Response |
|---------|----------|
| Static asset `/_next/static/chunks/…js`, `Host: evil.example:3000` | `403 Forbidden` |
| The same asset, `Host: 127.0.0.1:3000` | `200 OK` |
| Header name in upper case, `HOST: evil.example:3000` | `403 Forbidden` |
| Host value in upper case, `LOCALHOST:3000` | `403 Forbidden` |
| HTTP/1.0 request without `Host` | `403 Forbidden` |
| Two `Host` headers, evil first | `403 Forbidden` |
| Two `Host` headers, local first | `200 OK` |
| Absolute-form target `GET http://127.0.0.1:3000/` with `Host: evil.example:3000` | `308`, `location: http://127.0.0.1:3000/`, no application content |
| `Host: localhost:3000` with `X-Forwarded-Host: evil.example:3000` | `200 OK` |

The last four rows are not issues, given the threat of DES-008 (a page in the user's browser, after DNS rebinding):
- **Two `Host` headers:** Node keeps the first one, and a browser cannot send two.
- **Absolute-form target:** the 308 comes from Next.js URL normalization, before the proxy. It carries no application content, and a browser never sends this request form to a server.
- **`X-Forwarded-Host`:** the request still carries the attacker's domain in `Host`, which the check rejects.

Reviews:
- `code-reviewer`: APPROVED, no issues.
- `security-engineer`: APPROVED for `npm start`. One design gap, below.

## Issues

### Critical (must fix before approval)

None.

### Important (must fix before the next task depends on it)

None in the work of this task.

## Design Gap Found in Review

- **The gap:** under `next dev`, Next.js answers its development endpoints before `src/proxy.ts` runs. The `security-engineer` review traced this in `node_modules/next/dist/server/lib/router-server.js`.
- **Live check by Claude** with `npm.cmd run dev` and `Host: evil.example:3000`:
  - `/` → `403 Forbidden`;
  - `/__nextjs_source-map?filename=src/app/page.tsx` → `204`. The proxy did not run.
- **Not a Codex defect:** the `dev` script came from spec § 8.10.
- **Resolution, Claude's call:**
  - the `dev` script is removed;
  - spec § 8.10 is revised;
  - TS revision 1/1 adds DES-009;
  - the removal is task T-003.

Side effect of the live check: `next dev` wrote a managed block into `AGENTS.md` (`node_modules/next/dist/server/lib/generate-agent-files.js`). Claude removed it. `AGENTS.md` matches the committed version again.
