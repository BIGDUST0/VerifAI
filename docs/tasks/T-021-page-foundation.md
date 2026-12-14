# T-021: Lay out the page in four sections, with styles and the missing key notice

- **Spec:** `docs/specs/2026-12-13-v1-page-and-converter-design.md` § 2 (objective 1), § 8.1 ("Resa per richiesta"), § 8.1.2 ("Chiave mancante", "Avviso sulla memoria"), § 8.4 ("Pagina", "Versioni", "Resa per richiesta", "Stili"), § 8.5 (task 1a); `docs/specs/2026-12-13-v1-page-interface-design.md` § 2.1, § 3.1, § 3.2, § 3.5, § 3.6, § 3.13, § 5.4, § 6, § 7 (T 2, T 3.1, T 3.2), § 8.2 (A 2, A 3)
- **Requirements:** OPS-002 (the page shows that the key is missing and how to set it), FUN-060
- **Depends on:** T-020

## Goal

The page `/` is rendered on every request in four titled sections, with the stylesheet of the interface specification, the memory notice, and the missing key notice when no reviewer is available.

## Context

- **What exists.** `src/app/page.tsx` renders `<main>` with `<h1>Requirements Reviewer</h1>` and `<a href="/template">Download template</a>`. `src/app/layout.tsx` renders `<html lang="en"><body>{children}</body></html>`, with no metadata and no CSS. `reviewSetup(env)` in `src/server/reviews.ts` returns `null` when no reviewer is available: no `REVIEWER_FAKE_AI=1` and no non-blank `ANTHROPIC_API_KEY`.
- **Test tools.** Add exactly `jsdom` `29.1.1`, `@testing-library/react` `16.3.3` and `@testing-library/dom` `10.4.2` to `devDependencies`, with exact versions, using `npm.cmd install --save-dev --save-exact jsdom@29.1.1 @testing-library/react@16.3.3 @testing-library/dom@10.4.2`. `jsdom` 30 and later need Node.js 24.15; this PC has 24.14.1. Claude ran this combination with Vitest 5.1.1, React 19.3.1, `"jsx": "react-jsx"` and TypeScript 6.0.3: a component test passed and `tsc --noEmit` reported no error.
  - `vitest.config.ts`: `include` becomes `["tests/**/*.test.ts", "tests/**/*.test.tsx"]`. `environment` stays `"node"`.
  - Each component test file starts with the line `// @vitest-environment jsdom`.
  - Vitest globals are off, so React Testing Library does not clean up by itself: the test file calls `cleanup()` in an `afterEach`, and `vi.unstubAllEnvs()` in the same `afterEach`.
- **The page module** `src/app/page.tsx`:
  - exports `const dynamic = "force-dynamic"`, so `/` is not prerendered;
  - its default export is a synchronous function component that computes `reviewSetup(process.env) === null` when it renders. That boolean decides the notice; nothing else from `reviewSetup` is used, and the key is never rendered;
  - it renders exactly this structure, in this order (classes and attributes as written; texts exact):

    ```html
    <main class="page">
      <h1>Requirements Reviewer</h1>
      <section aria-labelledby="s1">
        <h2 id="s1">1. Template</h2>
        <p>An empty workbook with the columns ID, Requirement, Verification Method and Traceability. Write one requirement per row.</p>
        <p><a href="/template">Download template</a></p>
      </section>
      <section aria-labelledby="s2">
        <h2 id="s2">2. Convert your file</h2>
      </section>
      <section aria-labelledby="s3">
        <h2 id="s3">3. Upload and review</h2>
        <!-- KEY NOTICE: only when reviewSetup(process.env) === null -->
        <p class="note">Before you start a review, close <code>data/verdict-memory.json</code> if another program has it open. While it is open, the verdicts of the review cannot be saved, and the next review sends those requirements to the AI again.</p>
      </section>
      <section aria-labelledby="s4">
        <h2 id="s4">4. Results</h2>
      </section>
    </main>
    ```

  - the KEY NOTICE is this element, placed right after the `h2` of section 3:

    ```html
    <div class="notice notice--warning">
      <p>The API key is missing: reviews cannot start.</p>
      <p>You can still upload a file to check it for errors. To enable reviews, create a file named <code>.env.local</code> in the application folder (the folder that holds <code>package.json</code>) with this line:</p>
      <p><code>ANTHROPIC_API_KEY=&lt;your key&gt;</code></p>
      <p>Then stop the application (Ctrl+C in its terminal) and start it again with <code>npm start</code> (<code>npm.cmd start</code> in PowerShell).</p>
    </div>
    ```

  Sections 2 and 4 hold only their heading in this task: their content comes in later tasks.
- **The layout** `src/app/layout.tsx` imports `./globals.css` once, exports `metadata` equal to `{ title: "Requirements Reviewer" }`, and keeps `<html lang="en">` and `<body>{children}</body>`.
- **The stylesheet** `src/app/globals.css` is the only CSS file of the app.
  - A `:root` rule declares the 42 tokens of the table below, each written exactly as `<name>: <value>;`.
  - It holds the base rules of the second table. Each rule has at least the declarations listed, each written exactly as listed; a rule may hold other declarations (for example margins).
  - It holds exactly one `@media` rule, `@media (max-width: 47.99rem)`, which holds a `.page` rule with `padding: 0 var(--space-4);`.

  | Token | Value |
  |-------|-------|
  | `--color-text` | `#1f2328` |
  | `--color-text-muted` | `#59636e` |
  | `--color-bg` | `#ffffff` |
  | `--color-surface-subtle` | `#f6f8fa` |
  | `--color-border` | `#d0d7de` |
  | `--color-border-strong` | `#6e7781` |
  | `--color-accent` | `#0a58ca` |
  | `--color-accent-hover` | `#084298` |
  | `--color-on-accent` | `#ffffff` |
  | `--color-focus` | `#0a58ca` |
  | `--red-bg` | `#ffebe9` |
  | `--red-text` | `#82071e` |
  | `--red-line` | `#cf222e` |
  | `--red-line-hover` | `#a40e26` |
  | `--yellow-bg` | `#fff8c5` |
  | `--yellow-text` | `#6f4a00` |
  | `--yellow-line` | `#bf8700` |
  | `--green-bg` | `#dafbe1` |
  | `--green-text` | `#116329` |
  | `--green-line` | `#1a7f37` |
  | `--grey-bg` | `#eaeef2` |
  | `--grey-text` | `#424a53` |
  | `--grey-line` | `#6e7781` |
  | `--diff-bg` | `#ddf4ff` |
  | `--diff-line` | `#0a58ca` |
  | `--font-sans` | `system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
  | `--font-mono` | `ui-monospace, "Cascadia Mono", Consolas, monospace` |
  | `--font-size-base` | `1rem` |
  | `--font-size-small` | `0.875rem` |
  | `--font-size-h1` | `1.5rem` |
  | `--font-size-h2` | `1.25rem` |
  | `--line-height` | `1.5` |
  | `--space-1` | `0.25rem` |
  | `--space-2` | `0.5rem` |
  | `--space-3` | `0.75rem` |
  | `--space-4` | `1rem` |
  | `--space-6` | `1.5rem` |
  | `--space-8` | `2rem` |
  | `--radius` | `0.25rem` |
  | `--control-height` | `2.25rem` |
  | `--page-max` | `72rem` |
  | `--text-max` | `70ch` |

  | Selector | Declarations |
  |----------|--------------|
  | `html` | `color-scheme: light;` |
  | `body` | `margin: 0;` `font-family: var(--font-sans);` `font-size: var(--font-size-base);` `line-height: var(--line-height);` `color: var(--color-text);` `background: var(--color-bg);` |
  | `.page` | `max-width: var(--page-max);` `margin: 0 auto;` `padding: 0 var(--space-6);` |
  | `h1` | `font-size: var(--font-size-h1);` `line-height: 1.25;` |
  | `h2` | `font-size: var(--font-size-h2);` `line-height: 1.25;` |
  | `h3` | `font-size: var(--font-size-base);` `font-weight: 600;` |
  | `section` | `border-top: 1px solid var(--color-border);` `margin-top: var(--space-8);` `padding-top: var(--space-6);` |
  | `p` | `max-width: var(--text-max);` |
  | `a` | `color: var(--color-accent);` `text-decoration: underline;` |
  | `a:hover` | `color: var(--color-accent-hover);` |
  | `:focus-visible` | `outline: 2px solid var(--color-focus);` `outline-offset: 2px;` |
  | `code` | `font-family: var(--font-mono);` |
  | `.notice` | `border: 1px solid;` `border-radius: var(--radius);` `padding: var(--space-3) var(--space-4);` `color: var(--color-text);` |
  | `.notice > :first-child` | `font-weight: 600;` |
  | `.notice--error` | `background: var(--red-bg);` `border-color: var(--red-line);` |
  | `.notice--warning` | `background: var(--yellow-bg);` `border-color: var(--yellow-line);` |
  | `.notice--success` | `background: var(--green-bg);` `border-color: var(--green-line);` |
  | `.note` | `font-size: var(--font-size-small);` `color: var(--color-text-muted);` |
  | `.visually-hidden` | `position: absolute;` `width: 1px;` `height: 1px;` `overflow: hidden;` `clip-path: inset(50%);` `white-space: nowrap;` |
  | `.data` | `white-space: pre-wrap;` `overflow-wrap: anywhere;` `unicode-bidi: isolate;` |

  Rules of later components (buttons, picker, tables, badge, progress, details) come with their tasks.
- **The style test** reads `src/app/globals.css` as text. It finds a rule by its selector written exactly as in the tables, and checks that the rule's block contains each declaration string. The `.page` rule outside the media query and the one inside it are told apart by position: the one inside `@media (max-width: 47.99rem) { … }`.
- **Fixtures** of `tests/app/page.test.tsx`: `renderPage(key, fake)` calls `vi.stubEnv("ANTHROPIC_API_KEY", key)`, `vi.stubEnv("REVIEWER_FAKE_AI", fake)`, then `render(<Home />)` where `Home` is the default export of `src/app/page.tsx`. `section3` is `screen.getByRole("region", { name: "3. Upload and review" })`. "Text of X" is `X.textContent`.
- **Drive C:** temporary files go only in `tests/tmp/`.
- **Revision 2** (2026-12-13, after the `BLOCKED` report of revision 1). AC4 and AC5 assert an absence: no notice and no key in the page. The page of T-020 already meets them, so their `Before` is `passes`. They guard the condition of the notice: together with AC3, they fail if the notice is shown whatever the environment. Nothing else changed.

## Preconditions

| # | Fact | Check | Expected |
|---|------|-------|----------|
| P1 | T-020 is approved | `node -e "console.log(require('fs').readFileSync('docs/tasks/INDEX.md','utf8').split('\n').find(x=>x.includes('(T-020-')).includes('APPROVED'))"` | exit 0; prints `true` |
| P2 | The suite passes | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  12 passed (12)` and `Tests  298 passed (298)` |
| P3 | After P2 built the app, `/` is prerendered | `node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/'))"` | exit 0; prints `true` |
| P4 | Node.js is 24.14.1 | `node -v` | exit 0; prints `v24.14.1` |
| P5 | The page and the Vitest configuration are as described | `node -e "const f=require('fs');const q=String.fromCharCode(34);console.log(f.readFileSync('src/app/page.tsx','utf8').includes('<a href=' + q + '/template' + q + '>Download template</a>'), f.readFileSync('vitest.config.ts','utf8').includes('include: [' + q + 'tests/**/*.test.ts' + q + ']'), f.existsSync('src/app/globals.css'), f.existsSync('tests/app'))"` | exit 0; prints `true true false false` |
| P6 | Port 3000 is free on 127.0.0.1 | `node -e "require('net').connect(3000,'127.0.0.1').on('connect',()=>{console.log('busy');process.exit(1)}).on('error',()=>console.log('free'))"` | exit 0; prints `free` |

## Acceptance Criteria

Page tests are `tests/app/page.test.tsx > page > <name>`; style tests are `tests/app/styles.test.ts > globals.css > <name>`.

| # | When | Then | Proven by | Before |
|---|------|------|-----------|--------|
| AC1 | `renderPage("sk-ant-test", "0")` | `screen.getAllByRole("region").map((r) => r.querySelector("h2")?.textContent)` equals `["1. Template", "2. Convert your file", "3. Upload and review", "4. Results"]`; `screen.getByRole("heading", { level: 1 }).textContent` equals `"Requirements Reviewer"` | `shows four sections in order` | fails |
| AC2 | `renderPage("sk-ant-test", "0")` | in the region `1. Template`: the text of its first `p` equals `"An empty workbook with the columns ID, Requirement, Verification Method and Traceability. Write one requirement per row."`; `getByRole("link", { name: "Download template" })` has `href` attribute `"/template"` | `shows the template section` | fails |
| AC3 | `renderPage(" ", "0")` | `section3.querySelectorAll(".notice")` has length 1; that element has classes `notice` and `notice--warning`, is the `nextElementSibling` of the `h2` of `section3`, and the texts of its four `p` elements, in order, equal `"The API key is missing: reviews cannot start."`, `"You can still upload a file to check it for errors. To enable reviews, create a file named .env.local in the application folder (the folder that holds package.json) with this line:"`, `"ANTHROPIC_API_KEY=<your key>"`, `"Then stop the application (Ctrl+C in its terminal) and start it again with npm start (npm.cmd start in PowerShell)."`; it holds 5 `code` elements | `shows the missing key notice without a key` | fails |
| AC4 | `renderPage("sk-ant-test", "0")` | `document.querySelectorAll(".notice")` has length 0, and `document.body.textContent` does not contain `sk-ant-test` | `shows no key notice with a key` | passes |
| AC5 | `renderPage(" ", "1")` | `document.querySelectorAll(".notice")` has length 0 | `shows no key notice with the simulated AI` | passes |
| AC6 | `renderPage("sk-ant-test", "0")` | `section3.querySelectorAll("p.note")` has length 1; its text equals `"Before you start a review, close data/verdict-memory.json if another program has it open. While it is open, the verdicts of the review cannot be saved, and the next review sends those requirements to the AI again."`; it holds one `code` element whose text is `"data/verdict-memory.json"` | `shows the memory notice` | fails |
| AC7 | `src/app/globals.css` is read | its `:root` rule contains each of the 42 `<name>: <value>;` strings of the token table | `defines the design tokens` | fails |
| AC8 | `src/app/globals.css` is read | each selector of the base rules table has a rule containing each listed declaration; the file contains `@media` exactly once, as `@media (max-width: 47.99rem)`, and its block holds a `.page` rule containing `padding: 0 var(--space-4);` | `defines the base rules` | fails |
| AC9 | the running app (`tests/server/startup.test.ts`, started without a key) gets `fetch("http://127.0.0.1:3000/", { signal: AbortSignal.timeout(5000) })` | status 200; the body contains `<html lang="en"`, `<title>Requirements Reviewer</title>` and `The API key is missing: reviews cannot start.`, and holds a `<link` tag whose attributes, in any order, include `rel="stylesheet"` and an `href` that starts with `/_next/static/` and ends with `.css` | `tests/server/startup.test.ts > startup > page > serves the styled page with the missing key notice`, in a new `describe("page")` placed after `describe("template download")` and before `describe("reviews route")`, timeout `6000`, starting with `expect(server.exitCode).toBe(null)` | fails |
| AC10 | after V5 has built and run the app | `/` is not a prerendered route | V6 prints `false` | fails |
| AC11 | the existing startup tests run | they pass unchanged, including `links the template from the page` | V4 | passes |

## Verification

Run from the repository root.

| # | Command | Expected |
|---|---------|----------|
| V1 | `node -e "const p=require('./package.json').devDependencies;console.log(p.jsdom, p['@testing-library/react'], p['@testing-library/dom'])"` | exit 0; prints `29.1.1 16.3.3 10.4.2` |
| V2 | `npx.cmd tsc --noEmit` | exit 0; no output |
| V3 | `npx.cmd vitest run tests/app` | exit 0; the Vitest summary reports `Test Files  2 passed (2)` and `Tests  8 passed (8)` |
| V4 | `npx.cmd vitest run tests/server/startup.test.ts` | exit 0; the Vitest summary reports `Tests  18 passed (18)` |
| V5 | `npm.cmd test` | exit 0; the Vitest summary reports `Test Files  14 passed (14)` and `Tests  307 passed (307)` |
| V6 | `node -e "console.log(Object.keys(require('./.next/prerender-manifest.json').routes).includes('/'))"`, after V5 | exit 0; prints `false` |
| V7 | `node -e "const f=require('fs');console.log(f.existsSync('data'), f.existsSync('tests/tmp') ? f.readdirSync('tests/tmp').length : 0)"`, after V5 | exit 0; prints `false 0` |
| V8 | the P6 command, after V5 | exit 0; prints `free` |

Test count: 6 page tests and 2 style tests in 2 new files; 1 new startup test (17 → 18). The suite grows from 298 to 307, and from 12 to 14 test files.

Run P2, V4 and V5 when the computer runs no other heavy work (spec V1 § 8.10). If the only failure of one of them is `tests/server/startup.test.ts` with `JavaScript heap out of memory` during `next build` (`docs/ecss/TR.md` § 5.2, PB-9), close other programs and run it once more, recording both runs in the report. The same applies when the only failure of P2 or V5 is one test of `tests/template/validate.test.ts` and `npx.cmd vitest run tests/template/validate.test.ts` then passes (`Tests  66 passed (66)`): Claude saw this once on 2026-12-13 (first P2 run: `1 failed | 297 passed`; the file alone and the next full run passed). Record the failing test name and both runs in the report.

The task is done when every command gives its expected result.

## Files

- **May change:** `package.json` (the three `devDependencies` only), `package-lock.json` (as `npm.cmd install` writes it), `vitest.config.ts` (`include` only), `src/app/page.tsx`, `src/app/layout.tsx`, `tests/server/startup.test.ts` (only the new `describe("page")` and its test)
- **May create:** `src/app/globals.css`, `tests/app/page.test.tsx`, `tests/app/styles.test.ts`, `docs/reports/T-021-report.md`

## Out of Scope

- Any client component, `"use client"`, `fetch` from the page, or state: the picker, the upload, the progress and the polling come in the next tasks.
- Content of sections 2 and 4 beyond their headings; the `Verdict memory` heading and the clear memory control.
- CSS for buttons, picker, tables, badges, progress, details.
- Any change to `src/server/`, `src/proxy.ts`, the routes, `next.config.*`, or any other dependency.
- Changing or removing any existing test.
