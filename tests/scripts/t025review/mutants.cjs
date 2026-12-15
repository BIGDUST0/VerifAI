// Review of T-025: runs tests/app/review-results.test.tsx against mutants of src/app/review-sections.tsx, and dumps the
// rendered table to build/table.html for a screenshot. Usage: node tests/scripts/t025review/mutants.cjs
const fs = require("fs"), path = require("path"), ts = require("typescript");
const { spawnSync } = require("child_process");
const repo = path.resolve(__dirname, "../../.."), build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const read = (f) => fs.readFileSync(path.join(repo, f), "utf8").replace(/\r\n/g, "\n");
const esm = (s) => ts.transpileModule(s, { fileName: "x.tsx", compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const src = read("src/app/review-sections.tsx"), test = read("tests/app/review-results.test.tsx");
const M = {
  control: null,
  orderFromObject: ["reviewCheckOrder.filter((check) => evaluation?.[check].result === \"FAIL\")", "Object.keys(evaluation ?? {}).filter((check) => (evaluation as any)[check]?.result === \"FAIL\")"],
  noS1: [', "A8", "S1"] as const', ', "A8"] as const'],
  naIsFail: ["evaluation?.[check].result === \"FAIL\"", "evaluation?.[check].result !== \"PASS\""],
  noC3: ["[\"C1\", \"C2\", \"C3\"] as const", "[\"C1\", \"C2\"] as const"],
  nullScoreZero: ["{score}</td>", "{score ?? 0}</td>"],
  greyIsRed: ["\"NOT EVALUATED\": \"grey\"", "\"NOT EVALUATED\": \"red\""],
  rawSource: ["{source === \"ai\" ? \"AI\" : source}", "{source}"],
  noNone: ["{failedChecks || <span className=\"muted\">None</span>}", "{failedChecks}"],
  html: ["<span className=\"data result-id\">{id}</span>", "<span className=\"data result-id\" dangerouslySetInnerHTML={{ __html: id }} />"],
  reversedRows: ["{review.results.map(", "{[...review.results].reverse().map("],
  emptyTable: ["{review.state === \"done\" && review.results.length > 0 && (", "{review.state === \"done\" && ("],
  noTabIndex: ["aria-label=\"Results table\" tabIndex={0}>", "aria-label=\"Results table\">"],
  rowHeaderTd: ["<th scope=\"row\">", "<th>"],
};
fs.writeFileSync(path.join(build, "definition.mjs"), esm(read("src/template/definition.ts")));
for (const [name, change] of Object.entries(M)) {
  let code = src;
  if (change) { if (code.split(change[0]).length !== 2) throw new Error(name + " anchor"); code = code.replace(change[0], () => change[1]); }
  fs.writeFileSync(path.join(build, `c.${name}.mjs`), esm(code).replace('"../template/definition"', '"./definition.mjs"'));
  fs.writeFileSync(path.join(build, `${name}.spike.test.mjs`), "// @vitest-environment jsdom\n" + esm(test).replace('"../../src/app/review-sections"', `"./c.${name}.mjs"`));
}
// Dump for the screenshot: real component, long and hostile IDs.
fs.writeFileSync(path.join(build, "dump.spike.test.mjs"), "// @vitest-environment jsdom\n" + esm(test).replace('"../../src/app/review-sections"', '"./c.control.mjs"').replace(/describe\("review results"[\s\S]*$/, `
import { writeFileSync } from "node:fs";
it("dump", async () => {
  vi.useFakeTimers();
  answers(FINISHED([GREEN_AI, YELLOW_AI, RED_MEMORY, NOT_EVALUATED, NOT_EVALUATED_CLEAN,
    { ...RESULT(6), id: "SYS-LONG-" + "ABCDEFGH-".repeat(30) }, { ...RESULT(7), id: "<b>x</b> \\u202eabc" }]));
  const c = await show();
  writeFileSync(${JSON.stringify(path.join(build, "body.html"))}, c.container.innerHTML);
});`));
for (const name of [...Object.keys(M), "dump"]) {
  const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "tests/scripts/t025review/vitest.spike.config.mjs", `/${name}.spike`], { cwd: repo, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  const out = r.stdout + r.stderr;
  console.log(`${name} | exit ${r.status} | ${(out.match(/Tests  .*/) || [out.slice(0, 400)])[0]} | ${[...new Set([...out.matchAll(/FAIL .*> (.*)/g)].map((m) => m[1]))].join("; ")}`);
}
const css = read("src/app/globals.css");
fs.writeFileSync(path.join(build, "table.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}</style><body><main class="page">${fs.readFileSync(path.join(build, "body.html"), "utf8")}</main></body></html>`);
