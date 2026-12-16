import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens = [
  "--color-text: #1f2328;",
  "--color-text-muted: #59636e;",
  "--color-bg: #ffffff;",
  "--color-surface-subtle: #f6f8fa;",
  "--color-border: #d0d7de;",
  "--color-border-strong: #6e7781;",
  "--color-accent: #0a58ca;",
  "--color-accent-hover: #084298;",
  "--color-on-accent: #ffffff;",
  "--color-focus: #0a58ca;",
  "--red-bg: #ffebe9;",
  "--red-text: #82071e;",
  "--red-line: #cf222e;",
  "--red-line-hover: #a40e26;",
  "--yellow-bg: #fff8c5;",
  "--yellow-text: #6f4a00;",
  "--yellow-line: #bf8700;",
  "--green-bg: #dafbe1;",
  "--green-text: #116329;",
  "--green-line: #1a7f37;",
  "--grey-bg: #eaeef2;",
  "--grey-text: #424a53;",
  "--grey-line: #6e7781;",
  "--diff-bg: #ddf4ff;",
  "--diff-line: #0a58ca;",
  "--font-sans: system-ui, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif;",
  "--font-mono: ui-monospace, \"Cascadia Mono\", Consolas, monospace;",
  "--font-size-base: 1rem;",
  "--font-size-small: 0.875rem;",
  "--font-size-h1: 1.5rem;",
  "--font-size-h2: 1.25rem;",
  "--line-height: 1.5;",
  "--space-1: 0.25rem;",
  "--space-2: 0.5rem;",
  "--space-3: 0.75rem;",
  "--space-4: 1rem;",
  "--space-6: 1.5rem;",
  "--space-8: 2rem;",
  "--radius: 0.25rem;",
  "--control-height: 2.25rem;",
  "--page-max: 72rem;",
  "--text-max: 70ch;",
];

const baseRules: [string, string[]][] = [
  ["html", ["color-scheme: light;"]],
  ["body", ["margin: 0;", "font-family: var(--font-sans);", "font-size: var(--font-size-base);", "line-height: var(--line-height);", "color: var(--color-text);", "background: var(--color-bg);"]],
  [".page", ["max-width: var(--page-max);", "margin: 0 auto;", "padding: 0 var(--space-6);"]],
  ["h1", ["font-size: var(--font-size-h1);", "line-height: 1.25;"]],
  ["h2", ["font-size: var(--font-size-h2);", "line-height: 1.25;"]],
  ["h3", ["font-size: var(--font-size-base);", "font-weight: 600;"]],
  ["section", ["border-top: 1px solid var(--color-border);", "margin-top: var(--space-8);", "padding-top: var(--space-6);"]],
  ["p", ["max-width: var(--text-max);"]],
  ["a", ["color: var(--color-accent);", "text-decoration: underline;"]],
  ["a:hover", ["color: var(--color-accent-hover);"]],
  [":focus-visible", ["outline: 2px solid var(--color-focus);", "outline-offset: 2px;"]],
  ["code", ["font-family: var(--font-mono);"]],
  [".notice", ["border: 1px solid;", "border-radius: var(--radius);", "padding: var(--space-3) var(--space-4);", "color: var(--color-text);"]],
  [".notice > :first-child", ["font-weight: 600;"]],
  [".notice--error", ["background: var(--red-bg);", "border-color: var(--red-line);"]],
  [".notice--warning", ["background: var(--yellow-bg);", "border-color: var(--yellow-line);"]],
  [".notice--success", ["background: var(--green-bg);", "border-color: var(--green-line);"]],
  [".note", ["font-size: var(--font-size-small);", "color: var(--color-text-muted);"]],
  [".visually-hidden", ["position: absolute;", "width: 1px;", "height: 1px;", "overflow: hidden;", "clip-path: inset(50%);", "white-space: nowrap;"]],
  [".data", ["white-space: pre-wrap;", "overflow-wrap: anywhere;", "unicode-bidi: isolate;"]],
];

function ruleBlock(css: string, selector: string): string | undefined {
  const pattern = selector.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
  return new RegExp("(?:^|})\\s*" + pattern + "\\s*\\{([^}]*)\\}", "m").exec(css)?.[1];
}

describe("globals.css", () => {
  it("defines the design tokens", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const root = ruleBlock(css, ":root");
    for (const token of tokens) expect(root).toContain(token);
  });

  it("defines the base rules", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    expect(css.match(/@media/g)).toHaveLength(1);
    const [base, mobile = ""] = css.split("@media (max-width: 47.99rem)");
    for (const [selector, declarations] of baseRules) {
      const block = ruleBlock(base, selector);
      for (const declaration of declarations) expect(block).toContain(declaration);
    }
    const openingBrace = mobile.search(/\S/);
    expect(mobile[openingBrace]).toBe("{");
    let depth = 1;
    let end = openingBrace + 1;
    for (; end < mobile.length && depth > 0; end++) {
      if (mobile[end] === "{") depth++;
      if (mobile[end] === "}") depth--;
    }
    expect(depth).toBe(0);
    const mobileBlock = mobile.slice(openingBrace + 1, end - 1);
    expect(ruleBlock(mobileBlock, ".page")).toContain("padding: 0 var(--space-4);");
  });

  it("defines the progress rule", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const [base] = css.split("@media");
    const progress = ruleBlock(base, "progress");
    expect(progress).toContain("width: 100%;");
    expect(progress).toContain("max-width: 32rem;");
    expect(progress).toContain("accent-color: var(--color-accent);");
  });

  it("defines the upload rules", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const [base] = css.split("@media");
    const rules: [string, string[]][] = [
      [".button", [
        "min-height: var(--control-height);",
        "padding: 0 var(--space-4);",
        "border: 1px solid transparent;",
        "border-radius: var(--radius);",
        "font-family: inherit;",
        "font-size: var(--font-size-base);",
        "font-weight: 600;",
      ]],
      [".button--primary", [
        "background: var(--color-accent);",
        "color: var(--color-on-accent);",
      ]],
      [".button--primary:hover:not(:disabled)", [
        "background: var(--color-accent-hover);",
      ]],
      [".button:disabled", [
        "background: var(--grey-bg);",
        "color: var(--color-text-muted);",
        "border-color: var(--color-border);",
        "cursor: not-allowed;",
      ]],
      [".picker", [
        "display: flex;",
        "flex-wrap: wrap;",
        "align-items: center;",
        "gap: var(--space-2) var(--space-3);",
      ]],
      [".picker label", [
        "flex-basis: 100%;",
      ]],
      [".picker input::file-selector-button", [
        "min-height: var(--control-height);",
        "padding: 0 var(--space-4);",
        "border: 1px solid var(--color-border-strong);",
        "border-radius: var(--radius);",
        "background: var(--color-bg);",
        "color: var(--color-text);",
        "font-family: inherit;",
        "font-size: var(--font-size-base);",
        "font-weight: 600;",
      ]],
      [".picker input:enabled::file-selector-button:hover", [
        "background: var(--color-surface-subtle);",
      ]],
      [".picker input:disabled::file-selector-button", [
        "background: var(--grey-bg);",
        "color: var(--color-text-muted);",
        "border-color: var(--color-border);",
        "cursor: not-allowed;",
      ]],
      [".table-region", [
        "overflow-x: auto;",
      ]],
      [".table", [
        "border-collapse: collapse;",
      ]],
      [".table th, .table td", [
        "padding: var(--space-2) var(--space-3);",
        "border-bottom: 1px solid var(--color-border);",
        "font-size: var(--font-size-small);",
        "text-align: left;",
        "vertical-align: top;",
      ]],
      [".table thead th", [
        "background: var(--color-surface-subtle);",
        "font-weight: 600;",
      ]],
    ];
    for (const [selector, declarations] of rules) {
      const block = ruleBlock(base, selector);
      expect(block, selector).toBeDefined();
      for (const declaration of declarations) expect(block, selector).toContain(declaration);
    }
  });

  it("defines the results rules", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const [base] = css.split("@media");
    const rules: [string, string[]][] = [
      [".badge", [
        "display: inline-block;",
        "padding: 0.125rem var(--space-2);",
        "border: 1px solid;",
        "border-radius: var(--radius);",
        "font-size: var(--font-size-small);",
        "font-weight: 600;",
        "white-space: nowrap;",
      ]],
      [".badge--red", [
        "background: var(--red-bg);",
        "color: var(--red-text);",
        "border-color: var(--red-line);",
      ]],
      [".badge--yellow", [
        "background: var(--yellow-bg);",
        "color: var(--yellow-text);",
        "border-color: var(--yellow-line);",
      ]],
      [".badge--green", [
        "background: var(--green-bg);",
        "color: var(--green-text);",
        "border-color: var(--green-line);",
      ]],
      [".badge--grey", [
        "background: var(--grey-bg);",
        "color: var(--grey-text);",
        "border-color: var(--grey-line);",
      ]],
      [".result-id", [
        "display: -webkit-box;",
        "-webkit-box-orient: vertical;",
        "-webkit-line-clamp: 3;",
        "line-clamp: 3;",
        "overflow: hidden;",
        "min-width: 8rem;",
        "max-width: 24rem;",
      ]],
      [".table .col-status", [
        "width: 10rem;",
        "white-space: nowrap;",
      ]],
      [".table .col-score", [
        "width: 6rem;",
        "text-align: right;",
        "font-variant-numeric: tabular-nums;",
      ]],
      [".table .col-source", [
        "width: 6rem;",
      ]],
      [".muted", [
        "color: var(--color-text-muted);",
      ]],
    ];
    for (const [selector, declarations] of rules) {
      const block = ruleBlock(base, selector);
      expect(block, selector).toBeDefined();
      for (const declaration of declarations) expect(block, selector).toContain(declaration);
    }
  });

  it("defines the details rules", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const [base, mobile] = css.split("@media (max-width: 47.99rem)");
    expect(ruleBlock(base, ".table")).toContain("width: 100%;");
    const rules: [string, string[]][] = [
      [".table .col-details", [
        "width: 2.5rem;",
      ]],
      [".table .row--open", [
        "background: var(--color-surface-subtle);",
      ]],
      [".table .details-cell", [
        "padding: 0;",
      ]],
      [".details-button", [
        "width: 2rem;",
        "height: 2rem;",
        "padding: 0;",
        "border: 1px solid var(--color-border-strong);",
        "border-radius: var(--radius);",
        "background: transparent;",
        "color: var(--color-text);",
        "font-family: inherit;",
        "font-size: var(--font-size-base);",
      ]],
      [".details-button:hover", [
        "background: var(--color-surface-subtle);",
      ]],
      [".details", [
        "display: grid;",
        "grid-template-columns: 14rem minmax(0, 1fr);",
        "gap: var(--space-2) var(--space-4);",
        "margin: 0;",
        "padding: var(--space-3) var(--space-4);",
      ]],
      [".details dt", [
        "font-weight: 600;",
      ]],
      [".details dd", [
        "margin: 0;",
        "max-width: 80ch;",
      ]],
      [".details ul", [
        "margin: 0;",
        "padding: 0;",
        "list-style: none;",
      ]],
    ];
    for (const [selector, declarations] of rules) {
      const block = ruleBlock(base, selector);
      expect(block, selector).toBeDefined();
      for (const declaration of declarations) expect(block, selector).toContain(declaration);
    }

    const openingBrace = mobile.search(/\S/);
    expect(mobile[openingBrace]).toBe("{");
    let depth = 1;
    let end = openingBrace + 1;
    for (; end < mobile.length && depth > 0; end++) {
      if (mobile[end] === "{") depth++;
      if (mobile[end] === "}") depth--;
    }
    expect(depth).toBe(0);
    const mobileBlock = mobile.slice(openingBrace + 1, end - 1);
    expect(ruleBlock(mobileBlock, ".table")).toContain("min-width: 40rem;");
    expect(ruleBlock(mobileBlock, ".details")).toContain("grid-template-columns: minmax(0, 1fr);");
  });

  it("defines the difference rules", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const [base] = css.split("@media");
    const rules: [string, string[]][] = [
      [".details .note", ["margin: 0 0 var(--space-1);"]],
      [".diff", [
        "background: var(--diff-bg);",
        "text-decoration: none;",
        "border-bottom: 2px solid var(--diff-line);",
      ]],
    ];
    for (const [selector, declarations] of rules) {
      const block = ruleBlock(base, selector);
      expect(block, selector).toBeDefined();
      for (const declaration of declarations) expect(block, selector).toContain(declaration);
    }
  });

  it("separates the upload outcome from the progress", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const [base] = css.split("@media");
    const outcomeNotice = ruleBlock(base, "#outcome .notice");
    expect(outcomeNotice).toBeDefined();
    expect(outcomeNotice).toContain("margin-bottom: var(--space-4);");
  });
});
