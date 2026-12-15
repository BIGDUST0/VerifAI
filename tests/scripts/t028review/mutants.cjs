// Review of T-028: runs tests/app/result-details.test.tsx against wrong versions of the two components, and writes
// build/open.html (real components, globals.css) for screenshots. Usage: node tests/scripts/t028review/mutants.cjs
const fs = require("fs"), path = require("path"), ts = require("typescript"), { spawnSync } = require("child_process");
const repo = path.resolve(__dirname, "../../.."), build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const read = (f) => fs.readFileSync(path.join(repo, f), "utf8").replace(/\r\n/g, "\n");
const esm = (s) => ts.transpileModule(s, { fileName: "x.tsx", compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const S = read("src/app/review-sections.tsx"), D = read("src/app/result-details.tsx"), test = read("tests/app/result-details.test.tsx");
const M = { // [file, from, to]
  control: null,
  staysOpenOnDone: ["S", "          setOpenRows(new Set());\n", ""],
  onlyOneOpen: ["S", "const next = new Set(current);", "const next = new Set([...current].filter((r) => r === row));"],
  closesOnReject: ["S", "    setFile(null);\n", "    setFile(null);\n    setOpenRows(new Set());\n"],
  noExpanded: ["S", "aria-expanded={isOpen}", "aria-expanded={false}"],
  rowNotMarked: ["S", "<tr className={isOpen ? \"row--open\" : undefined}>", "<tr>"],
  remountedButton: ["S", "<button\n", "<button key={String(isOpen)}\n"],
  suggestionForGreen: ["D", " && (status === \"RED\" || status === \"YELLOW\")", ""],
  noYellow: ["D", "(status === \"RED\" || status === \"YELLOW\")", "status === \"RED\""],
  prefixAlways: ["D", "review.A3.result === \"FAIL\" && (", "true && ("],
  prefixFromZero: ["D", "\".\" + (index + 1)", "\".\" + index"],
  swappedReasons: ["D", "notEvaluatedReasons[notEvaluatedReason]", "notEvaluatedReasons[notEvaluatedReason === \"rule\" ? \"schema\" : notEvaluatedReason]"],
  noClosingSentence: ["D", "{\" \"}It is not stored in the verdict memory: the next review sends it to the AI again.", ""],
  correctionsSwapped: ["D", "<bdi className=\"data\">{wrong}</bdi>", "<bdi className=\"data\">{correct}</bdi>"],
  noSeparator: ["D", "{index > 0 && \"; \"}", ""],
  findingAsHtml: ["D", "<bdi className=\"data\">{review?.[code].finding}</bdi>", "<bdi className=\"data\" dangerouslySetInnerHTML={{ __html: review?.[code].finding ?? \"\" }} />"],
  findingNotIsolated: ["D", "<bdi className=\"data\">{review?.[code].finding}</bdi>", "<>{review?.[code].finding}</>"],
  prefixNotIsolated: ["D", "<bdi className=\"data\">{id}</bdi>", "<>{id}</>"],
  noRationale: ["D", "review.methodRationale !== null", "false"],
  noSuggestedMethod: ["D", "review.suggestedVerificationMethods.length > 0", "false"],
  emptyDeclared: ["D", "{verificationMethods.join(\", \") || <span className=\"muted\">None</span>}", "{verificationMethods.join(\", \")}"],
};
fs.writeFileSync(path.join(build, "definition.mjs"), esm(read("src/template/definition.ts")));
fs.writeFileSync(path.join(build, "vitest.config.mjs"), 'import { defineConfig } from "vitest/config";\nexport default defineConfig({ test: { environment: "node", include: ["tests/scripts/t028review/build/*.spike.test.mjs"] } });\n');
const asTest = (code, name) => "// @vitest-environment jsdom\n" + esm(code).replace('"../../src/app/review-sections"', `"./s.${name}.mjs"`);
for (const [name, m] of Object.entries(M)) {
  let s = S, d = D;
  if (m) {
    const t = m[0] === "S" ? S : D;
    if (t.split(m[1]).length !== 2) throw new Error(name + ": anchor found " + (t.split(m[1]).length - 1));
    const changed = t.replace(m[1], () => m[2]);
    if (m[0] === "S") s = changed; else d = changed;
  }
  fs.writeFileSync(path.join(build, `s.${name}.mjs`), esm(s).replace('"../template/definition"', '"./definition.mjs"').replace('"./result-details"', `"./d.${name}.mjs"`));
  fs.writeFileSync(path.join(build, `d.${name}.mjs`), esm(d));
  fs.writeFileSync(path.join(build, `${name}.spike.test.mjs`), asTest(test, name));
}
const dump = test.replace(/describe\("result details"[\s\S]*$/, `
import { writeFileSync } from "node:fs";
it("dump", async () => {
  vi.useFakeTimers();
  const LONG = { ...SPLIT, row: 20, id: "LONG-" + "ABCDEFGH".repeat(40), text: "The system shall " + "respond to every command of the operator ".repeat(8), review: { ...SPLIT.review, A1: FAIL("\\u202ereversed <b>finding</b> " + "x".repeat(300)) } };
  answers(FINISHED([RESULT(1), SINGLE, { ...SPLIT, row: 9 }, UNREVIEWED(4, "error"), LONG]), INVALID([{ code: "V02" }, { code: "V07", row: 4, column: "ID", id: "REQ-1", duplicateOfRow: 2, duplicateOfId: "req1" }], 2));
  const c = await show();
  for (const i of [2, 3, 4]) fireEvent.click(buttons()[i]);
  choose(new File(["x"], "requirements.xlsx")); await send();
  writeFileSync(${JSON.stringify(path.join(build, "body.html"))}, c.container.innerHTML);
});`);
fs.writeFileSync(path.join(build, "dump.spike.test.mjs"), asTest(dump, "control"));
const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "tests/scripts/t028review/build/vitest.config.mjs"], { cwd: repo, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
const out = r.stdout + r.stderr, failed = {};
for (const [, f, n] of out.matchAll(/FAIL .*build\/(\w+)\.spike\.test\.mjs > (?:result details > )?(.*)/g)) (failed[f] ??= new Set()).add(n);
for (const n of [...Object.keys(M), "dump"]) console.log(n.padEnd(20), failed[n] ? "CAUGHT by " + [...failed[n]].join("; ") : "all pass");
console.log(out.match(/Test Files .*/)[0], out.match(/Tests  .*/)[0]);
fs.writeFileSync(path.join(build, "open.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${read("src/app/globals.css")}</style><main class="page">${fs.readFileSync(path.join(build, "body.html"), "utf8")}</main></html>`);
