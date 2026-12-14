# T-022: Show the state of the review on load and while it runs

- **Spec:** `docs/specs/2026-12-13-v1-page-and-converter-design.md` § 8.1.2 ("Avanzamento", "Ricollegamento", "Revisione fallita", and Claude's choices of 2026-12-14), § 8.5 (task 1b); `docs/specs/2026-12-13-v1-page-interface-design.md` § 2.1, § 3.5, § 3.6, § 3.14, § 4.1, § 4.3, § 4.6 (last point), § 7 (T 4.6), § 8.1 (decision 14), § 8.2 (A 8a–A 8d, A 9a, A 12, A 13a–A 13d)
- **Requirements:** FUN-018, FUN-062
- **Depends on:** T-021

## Goal

The page asks `GET /reviews` when it opens and, while a review runs, one second after each answer, and shows the state of the last review in sections 3 and 4.

## Context

- **What exists.** `src/app/page.tsx` (T-021) is a server component. It exports `dynamic = "force-dynamic"`, computes `missingKey = reviewSetup(process.env) === null`, and renders `<main className="page">` with the h1 and four sections; section 3 holds the h2, the key notice when `missingKey`, and `<p className="note">` (the memory notice); section 4 holds its h2. `GET /reviews` (T-019, T-020) always answers 200 with `{ state: "none" }`, `{ state: "running", processed, total }`, `{ state: "done", processed, total, results }` or `{ state: "failed", processed, total }`.
- **The new client component** `src/app/review-sections.tsx` starts with `"use client";` and exports `function ReviewSections({ missingKey }: { missingKey: boolean })`. It renders sections 3 and 4, both `<section aria-labelledby>` exactly as T-021 renders them. `page.tsx` replaces its sections 3 and 4 with `<ReviewSections missingKey={missingKey} />` and changes nothing else. The key notice and the memory notice move into the component unchanged: same elements, classes and texts.
- **Section 3**, element children in this order:
  1. `<h2 id="s3">3. Upload and review</h2>`;
  2. the key notice of T-021, only when `missingKey`;
  3. the memory notice `<p className="note">…</p>` of T-021;
  4. `<div id="outcome">`: empty, except after a failed first request (below);
  5. `<div role="status" id="progress">`: the state of the review (below).
- **Requests.** On mount, one `fetch("/reviews", { cache: "no-store" })`. An answer is **bad** when the request rejects, the status is not 200, the body is not JSON, or `state` is not one of `none`, `running`, `done`, `failed`. While the shown state is `running`, the next request starts 1000 ms after the previous answer or bad answer arrives, with `setTimeout`, never `setInterval`; there is never more than one request in flight. After the component is removed, no request starts.
- **What is shown.** A notice is `<div className="notice notice--{kind}"><p>{text}</p></div>`. "Notes of section 4" are the texts of the `p.note` elements of section 4, in order.

  | Answer | `#progress` holds | `#outcome` | Notes of section 4 | Next request |
  |--------|-------------------|------------|--------------------|--------------|
  | none yet (first request in flight) | nothing | empty | none (section 4 holds only its h2) | — |
  | first answer `none` | nothing | empty | `No results yet. Upload a file in section 3.` | none |
  | `running` | `<p>Reviewing: {processed} of {total} requirements processed.</p>`, then, when `total > 0`, `<progress max={total} value={processed} aria-label="Review progress">` | unchanged | `The results appear here when the review ends.` | 1000 ms after this answer |
  | `done` | notice `success`: `Last review complete: {total} requirements. The results are in section 4.`; with `total` 1: `Last review complete: 1 requirement. The results are in section 4.` | unchanged | `results.length` 0: `The last review had no requirements.`; otherwise `Results of the last review since the application started.` | none |
  | `failed` | notice `error`: `The review stopped because of an internal error. Upload the file again to restart it: the verdicts already saved in the verdict memory are reused, not paid for again.` | unchanged | `No results: the last review stopped (see section 3).` | none |
  | `none` after a `running` answer (the app restarted) | notice `warning`: `The review in progress was lost because the application stopped. Upload the file again: the verdicts already saved are not paid for again.` | unchanged | `No results yet. Upload a file in section 3.` | none |
  | bad, while the shown state is `running` | the `running` content of the last good answer, then, after the `progress` element (or after the `p` when there is none), notice `warning`: `The application is not responding. Retrying…` | unchanged | unchanged | 1000 ms after the bad answer |
  | bad, as first answer | nothing | notice `error`: `The application did not respond. Check that it is still running, then try again.` | `No results yet. Upload a file in section 3.` | none |

  A good answer removes the `Retrying…` notice. `…` is the single character U+2026. The results table comes in a later task: with results, section 4 shows only its note. No focus moves in this task.
- **CSS.** `src/app/globals.css` gains, before the `@media` block, the rule `progress` with `width: 100%;`, `max-width: 32rem;` and `accent-color: var(--color-accent);`.
- **Fixtures** of `tests/app/review-sections.test.tsx` (`// @vitest-environment jsdom`; `afterEach`: `cleanup()`, `vi.useRealTimers()`, `vi.unstubAllGlobals()`). Each test calls `vi.useFakeTimers()` first.
  - `answers(...list)`: `vi.stubGlobal("fetch", fetchMock)`, where `fetchMock` is a `vi.fn()` that returns, call after call, the items of `list`: `NONE` = `Response.json({ state: "none" })`; `RUN(p, t)` = `Response.json({ state: "running", processed: p, total: t })`; `DONE(n)` = `Response.json({ state: "done", processed: n, total: n, results: Array.from({ length: n }, () => ({})) })`; `FAILED(p, t)` = `Response.json({ state: "failed", processed: p, total: t })`; `STATUS500` = `Response.json({}, { status: 500 })`; `UNKNOWN` = `Response.json({ state: "paused" })`; `REFUSE` = a rejection with `new TypeError("fetch failed")`; `PENDING` = a promise that never settles. Each `Response` is created when its call happens.
  - `show(missingKey = false)`: `render(<ReviewSections missingKey={missingKey} />)`, then `step(0)`.
  - `step(ms)`: `await act(() => vi.advanceTimersByTimeAsync(ms))`. Do not use `waitFor` or `findBy*`: they do not advance Vitest's fake timers. Claude ran this pattern with Vitest 5.1.1, React Testing Library 16.3.3 and a polling component: requests at 0, 1000, 2000, 3000 ms, a rejection, a 500 and the stop all behaved as expected (`tests/scripts/t022claude/poll.spike.test.mjs`).
  - `section3`, `section4`: `screen.getByRole("region", { name: "3. Upload and review" })` and `… "4. Results"`; `status`: `screen.getByRole("status")`; `notes4`: the texts of `section4.querySelectorAll("p.note")`; `calls`: `fetchMock.mock.calls.length`.
- **Existing page tests.** `tests/app/page.test.tsx` renders `Home`, which now mounts the component and calls `fetch`. Add to that file a `beforeEach` that stubs `fetch` with `vi.fn(async () => Response.json({ state: "none" }))`, and `vi.unstubAllGlobals()` to its `afterEach`. Change nothing else in it.
- **Drive C:** temporary files go only in `tests/tmp/`.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-021 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-021-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  14 passed (14)` and `Tests  307 passed (307)` |
| P3 | The page is the server component of T-021, and the client component does not exist | `node -e "const f=require('fs');const p=f.readFileSync('src/app/page.tsx','utf8');console.log(p.includes('reviewSetup(process.env) === null'), p.includes('force-dynamic'), p.includes('use client'), f.existsSync('src/app/review-sections.tsx'))"` | exit 0; prints `true true false false` |
| P4 | The page tests stub nothing yet | `node -e "console.log(require('fs').readFileSync('tests/app/page.test.tsx','utf8').includes('stubGlobal'))"` | exit 0; prints `false` |
| P5 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Tests are `tests/app/review-sections.test.tsx > review sections > <name>` unless the row says otherwise. Texts are those of the Context table.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `answers(PENDING)`; `show()` | `calls` is 1; `fetchMock.mock.calls[0]` equals `["/reviews", { cache: "no-store" }]`; `status.textContent` is `""`; `section4.children.length` is 1 | `asks for the state once on load` | fails |
| AC2 | `answers(NONE)`; `show(true)`; then, after `cleanup()`, `answers(NONE)`; `show(false)` | with `true`: `section3.children` has 5 elements: an `H2`; an element with classes `notice` and `notice--warning`; a `P` with class `note`; a `DIV` with id `outcome`; a `DIV` with id `progress` and attribute `role` `status`. With `false`: 4 elements, the same without the notice | `keeps the order of section 3` | fails |
| AC3 | `answers(NONE)`; `show()`; `step(5000)` | `status.textContent` is `""`; `notes4` equals `["No results yet. Upload a file in section 3."]`; `calls` is 1 | `shows no review` | fails |
| AC4 | `answers(RUN(0, 120), RUN(40, 120))`; `show()` | `status.querySelector("p").textContent` is `"Reviewing: 0 of 120 requirements processed."`; `status.querySelector("progress")` has the attributes `max` `"120"`, `value` `"0"` and `aria-label` `"Review progress"`; `notes4` equals `["The results appear here when the review ends."]`. After `step(999)`: `calls` is 1. After `step(1)`: `calls` is 2, the `p` text is `"Reviewing: 40 of 120 requirements processed."`, the `progress` attribute `value` is `"40"` | `shows a running review and asks again every second` | fails |
| AC5 | `answers(RUN(10, 12), DONE(12))`; `show()`; `step(1000)` | `status.querySelector("progress")` is `null`; `status.querySelectorAll(".notice.notice--success")` has length 1 and its `p` text is `"Last review complete: 12 requirements. The results are in section 4."`; `notes4` equals `["Results of the last review since the application started."]`. After `step(5000)`: `calls` is 2 | `shows the end of a review` | fails |
| AC6 | `answers(DONE(1))`; `show()`; `step(5000)` | the success notice text is `"Last review complete: 1 requirement. The results are in section 4."`; `calls` is 1 | `uses the singular for one requirement` | fails |
| AC7 | `answers(DONE(0))`; `show()` | the success notice text is `"Last review complete: 0 requirements. The results are in section 4."`; `notes4` equals `["The last review had no requirements."]` | `shows a review without requirements` | fails |
| AC8 | `answers(RUN(3, 12), FAILED(3, 12))`; `show()`; `step(1000)`; `step(5000)` | `status` holds one `.notice.notice--error` whose `p` text is the `failed` text of the Context table, and no `progress`; `notes4` equals `["No results: the last review stopped (see section 3)."]`; `calls` is 2 | `shows a failed review` | fails |
| AC9 | `answers(RUN(3, 12), NONE)`; `show()`; `step(1000)`; `step(5000)` | `status` holds one `.notice.notice--warning` whose `p` text is `"The review in progress was lost because the application stopped. Upload the file again: the verdicts already saved are not paid for again."`, and no `progress`; `notes4` equals `["No results yet. Upload a file in section 3."]`; `calls` is 2 | `shows a lost review` | fails |
| AC10 | `answers(RUN(0, 12), REFUSE, STATUS500, RUN(5, 12))`; `show()`; then `step(1000)` three times | after the first `step(1000)`: `calls` 2; the `p` text is `"Reviewing: 0 of 12 requirements processed."`; the `progress` attribute `value` is `"0"`; one `.notice.notice--warning` in `status`, whose `p` text is `"The application is not responding. Retrying…"` and which is the `nextElementSibling` of the `progress` element. After the second: `calls` 3; the warning is still there, once. After the third: `calls` 4; `status.querySelectorAll(".notice")` has length 0; the `p` text is `"Reviewing: 5 of 12 requirements processed."` | `keeps asking when a request fails during a review` | fails |
| AC11 | `answers(REFUSE)`; `show()`; `step(5000)` | `section3.querySelector("#outcome")` holds one `.notice.notice--error` whose `p` text is `"The application did not respond. Check that it is still running, then try again."`; `status.textContent` is `""`; `notes4` equals `["No results yet. Upload a file in section 3."]`; `calls` is 1 | `reports a failed first request` | fails |
| AC12 | `answers(UNKNOWN)`; `show()`; `step(5000)` | the same results as AC11 | `treats an unknown state as a failed first request` | fails |
| AC13 | `answers(RUN(0, 12))`; `show()`; `unmount()` (from the `render` result); `step(5000)` | `calls` is 1 | `stops asking when it is removed` | fails |
| AC14 | `src/app/globals.css` is read | the part before `@media` has a `progress` rule containing `width: 100%;`, `max-width: 32rem;` and `accent-color: var(--color-accent);`, found with the existing `ruleBlock` | `tests/app/styles.test.ts > globals.css > defines the progress rule` | fails |
| AC15 | the 6 tests of `tests/app/page.test.tsx` and the 2 existing style tests run | they pass, with only the `fetch` stub added to the page tests | V3 | passes |
| AC16 | the startup tests run, and V6 after V5 | 18 passed, including `serves the styled page with the missing key notice`; `/` is not prerendered | V4, V6 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V2 | `npx.cmd vitest run tests/app/review-sections.test.tsx` | exit 0; the Vitest summary reports `Tests  13 passed (13)` |
| V3 | `npx.cmd vitest run tests/app` | exit 0; the Vitest summary reports `Test Files  3 passed (3)` and `Tests  22 passed (22)` |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `Tests  18 passed (18)` |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  15 passed (15)` and `Tests  321 passed (321)` |
| V6 | `node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/'))"`, after V5 | exit 0; prints `false` |
| V7 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V5 | exit 0; prints `false 0` |
| V8 | the P5 command, after V5 | exit 0; prints `free` |

Test count: 13 tests in the new file and 1 new style test. `tests/app` goes from 8 to 22 tests in 3 files; the suite from 307 to 321 tests and from 14 to 15 files.

Run P2, V4 and V5 when the computer runs no other heavy work (spec V1 § 8.10). If the only failure of one of them is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report. The same applies when the only failure of P2 or V5 is one test of `tests/template/validate.test.ts` and `npx.cmd vitest run tests/template/validate.test.ts` then passes (`Tests  66 passed (66)`). Record the failing test name and both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May create:** `src/app/review-sections.tsx`, `tests/app/review-sections.test.tsx`, `docs/reports/T-022-report.md`
- **May change:** `src/app/page.tsx` (sections 3 and 4 replaced by `<ReviewSections missingKey={missingKey} />`, and its import), `src/app/globals.css` (the `progress` rule only), `tests/app/page.test.tsx` (the `fetch` stub in `beforeEach` and `vi.unstubAllGlobals()` in `afterEach` only), `tests/app/styles.test.ts` (the new test only)

## Out of Scope

- The file picker, `POST /reviews`, any content of `#outcome` other than the failed-first-request notice, focus moves, and blocking controls: they come with the upload task.
- The `Verdict memory` heading and the clear memory control; the results table and its details; section 2.
- Any change to `src/server/`, the routes, `src/proxy.ts`, `layout.tsx`, the dependencies, or the existing assertions of any test.
