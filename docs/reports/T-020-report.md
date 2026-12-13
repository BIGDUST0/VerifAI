# T-020 Report

- **Task:** docs/tasks/T-020-reviews-route.md
- **Status:** DONE
- **Revision:** 1

## Result

`GET /reviews` and `POST /reviews` are served by one instance of the T-019 review handlers in the running app.

## Preconditions

| # | Result | Evidence |
|---|--------|----------|
| P1 | PASS | Exit 0. The T-019 approval check printed `true`. |
| P2 | PASS | Exit 0. `npm.cmd test` printed `Test Files  12 passed (12)` and `Tests  291 passed (291)`. |
| P3 | PASS | Exit 0. The route and handler export check printed `false true true`. |
| P4 | PASS | Exit 0. The startup spawn check printed `1 1`. |
| P5 | PASS | Exit 0. The data directory check printed `false`. |
| P6 | PASS | Exit 0. The loopback port check printed `free`. |

## Acceptance Criteria

| # | Result | Evidence |
|---|--------|----------|
| AC1 | PASS | `startup > reviews route > reports no review` passed in V2 and V3, including the CORS header check. |
| AC2 | PASS | `startup > reviews route > validates an uploaded file` passed in V2 and V3. |
| AC3 | PASS | `startup > reviews route > does not start a review without a key` passed in V2 and V3. |
| AC4 | PASS | `startup > reviews route > rejects a foreign Origin` passed in V2 and V3. |
| AC5 | PASS | `startup > reviews route > rejects a 6 MiB body with Content-Length` passed in V2 and V3. |
| AC6 | PASS | `startup > reviews route > rejects a 6 MiB body without Content-Length` passed in V2 and V3. |
| AC7 | PASS | `startup > host header > rejects Host evil.example:3000 on /reviews` passed in V2 and V3. |
| AC8 | PASS | V6 printed `false` after V3 built the app and exercised the route. |

## Verification

**V1** ran `npx.cmd tsc --noEmit`. Exit 0 with no output.

**V2** ran `npx.cmd vitest run tests/server/startup.test.ts`. Exit 0.

```text
 Test Files  1 passed (1)
      Tests  17 passed (17)
   Duration  38.85s (tests 97%, import 3%)
```

**V3** ran `npm.cmd test`. Exit 0.

```text
 Test Files  12 passed (12)
      Tests  298 passed (298)
   Duration  37.50s (tests 72%, import 27%, transform 1%)
```

**V4** ran the data and fixture-directory check after V3. Exit 0.

```powershell
node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"
```

```text
false 0
```

**V5** ran the loopback port check after V3. Exit 0.

```powershell
node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"
```

```text
free
```

**V6** checked the prerender manifest after V3. Exit 0.

```powershell
node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/reviews'))"
```

```text
false
```

## Red Run

`npx.cmd vitest run tests/server/startup.test.ts --reporter=verbose` exited 1 before the route existed. AC1–AC6 received HTTP 404. The new foreign `Host` case and the ten existing startup tests passed.

```text
 ✓ tests/server/startup.test.ts > startup > host header > rejects Host evil.example:3000 on /revi… 4ms
 × tests/server/startup.test.ts > startup > reviews route > reports no review 45ms
   → expected 404 to deeply equal 200
 × tests/server/startup.test.ts > startup > reviews route > validates an uploaded file 16ms
   → expected 404 to deeply equal 422
 × tests/server/startup.test.ts > startup > reviews route > does not start a review without a key 9ms
   → expected 404 to deeply equal 503
 × tests/server/startup.test.ts > startup > reviews route > rejects a foreign Origin 8ms
   → expected 404 to deeply equal 403
 × tests/server/startup.test.ts > startup > reviews route > rejects a 6 MiB body with Content-Length 28ms
   → expected 404 to deeply equal 422
 × tests/server/startup.test.ts > startup > reviews route > rejects a 6 MiB body without Content-Length 38ms
   → expected 404 to deeply equal 422
 Test Files  1 failed (1)
      Tests  6 failed | 11 passed (17)
```

The V6 command also exited 0 and printed `false` before the route existed, as expected for AC8.

## Iterations

None.

## Files Changed

- `src/app/reviews/route.ts` binds the two HTTP methods to one handler instance that reads `process.env` and uses the specified memory path.
- `tests/server/startup.test.ts` starts the shared test app with the key disabled and adds the seven route cases.
- `docs/reports/T-020-report.md` records the results and verification evidence.

## Notes

The running-app tests exercise validation and state with the reviewer disabled. The T-019 handler tests cover concurrency and sharing the registry.
