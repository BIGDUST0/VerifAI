// Review of T-029: renders the real section 3 in headless Edge and measures the space between the upload notice and what
// follows it, with globals.css as it is and without the new rule. Usage: node tests/scripts/t029review/gap.cjs
const fs = require("fs"), path = require("path"), ts = require("typescript"), { spawnSync } = require("child_process"), { pathToFileURL } = require("url");
const repo = path.resolve(__dirname, "../../.."), build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const read = (f) => fs.readFileSync(path.join(repo, f), "utf8").replace(/\r\n/g, "\n");
const esm = (s) => ts.transpileModule(s, { fileName: "x.tsx", compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
fs.writeFileSync(path.join(build, "definition.mjs"), esm(read("src/template/definition.ts")));
fs.writeFileSync(path.join(build, "result-details.mjs"), esm(read("src/app/result-details.tsx")).replace('"./word-diff"', '"./word-diff.mjs"'));
fs.writeFileSync(path.join(build, "s.mjs"), esm(read("src/app/review-sections.tsx")).replace('"../template/definition"', '"./definition.mjs"').replace('"./result-details"', '"./result-details.mjs"'));
const t = read("tests/app/result-details.test.tsx").replace(/describe\("result details"[\s\S]*$/, `
import { writeFileSync } from "node:fs";
const RUN = async () => Response.json({ state: "running", processed: 1, total: 3 });
const NONE = async () => Response.json({ state: "none" });
const REFUSED = async () => new Response(null, { status: 403 });
const bodies = {};
for (const [name, list] of Object.entries({ "errors + done": [FINISHED([SINGLE]), INVALID([{ code: "V02" }], 1)], "refused + done": [FINISHED([SINGLE]), REFUSED], "conflict + running": [NONE, CONFLICT, RUN], "errors + nothing": [NONE, INVALID([{ code: "V02" }], 1)] })) {
  it(name, async () => { vi.useFakeTimers(); answers(...list); const c = await show(); choose(new File(["x"], "r.xlsx")); await send();
    bodies[name] = c.container.innerHTML; writeFileSync(${JSON.stringify(path.join(build, "bodies.json"))}, JSON.stringify(bodies)); });
}`);
fs.writeFileSync(path.join(build, "dump.spike.test.mjs"), "// @vitest-environment jsdom\n" + esm(t).replace('"../../src/app/review-sections"', '"./s.mjs"'));
fs.writeFileSync(path.join(build, "vitest.config.mjs"), 'import { defineConfig } from "vitest/config";\nexport default defineConfig({ test: { include: ["tests/scripts/t029review/build/*.spike.test.mjs"] } });\n');
const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "tests/scripts/t029review/build/vitest.config.mjs"], { cwd: repo, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
console.log((r.stdout + r.stderr).match(/Tests  .*/)[0]);
const css = read("src/app/globals.css"), without = css.replace(/#outcome \.notice \{[^}]*\}\n/, "");
if (css === without) throw new Error("rule not found");
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const script = `const o=document.querySelector("#outcome .notice"),p=document.querySelector("#progress").firstElementChild,s=document.querySelector('[aria-labelledby=s4]');
document.title="GAP "+(p?p.getBoundingClientRect().top-o.getBoundingClientRect().bottom:"none")+" SECTION4 "+(s.getBoundingClientRect().top-(p??o).getBoundingClientRect().bottom);`;
for (const [name, body] of Object.entries(JSON.parse(fs.readFileSync(path.join(build, "bodies.json"), "utf8")))) for (const [label, style] of [["without", without], ["with", css]]) {
  const file = path.join(build, "page.html");
  fs.writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${style}</style><main class="page">${body}</main><script>${script}</script>`);
  const e = spawnSync(edge, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(build, "edge"), "--window-size=1200,900", "--dump-dom", pathToFileURL(file).href], { encoding: "utf8", timeout: 60000 });
  console.log(name.padEnd(20), label.padEnd(8), (e.stdout.match(/GAP [^<]*/) ?? ["no output"])[0]);
}
