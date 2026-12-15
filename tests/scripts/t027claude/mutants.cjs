// Review of T-027: runs the timed tests of the real validate.test.ts against slow validators that return correct results.
// Every timed test must fail on its limit. Usage: node tests/scripts/t027claude/mutants.cjs
const fs = require("fs"), path = require("path"), ts = require("typescript");
const { spawnSync } = require("child_process");
const repo = path.resolve(__dirname, "../../.."), build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const read = (f) => fs.readFileSync(path.join(repo, f), "utf8").replace(/\r\n/g, "\n");
const esm = (s) => ts.transpileModule(s, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const sub = (t, from, to, count) => { const n = t.split(from).length - 1; if (n !== count) throw new Error(`${n} != ${count}: ${from}`); return t.split(from).join(to); };
const src = read("src/template/validate.ts"), test = read("tests/template/validate.test.ts");
const V12 = "    if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: \"V12\" }] };\n";
const late = (t) => sub(sub(t, V12, "", 4), "  if (requirementCount > 500)", V12 + "  if (requirementCount > 500)", 1);
const V01 = "  if (sheet && sheet.rowCount > 1048576) return { ok: false, errors: [{ code: \"V01\" }] };\n";
const mutants = {
  control: src,
  lateV12noCache: sub(late(src), "    if (cached !== undefined) return cached;\n", "", 2),
  lateV12noRichCache: sub(late(src), "    richTextByObject.set(key, text);\n", "", 1),
  lateV01: sub(sub(src, V01, "", 1), "  if (requirementCount > 500)", V01 + "  if (requirementCount > 500)", 1),
};
fs.writeFileSync(path.join(build, "definition.mjs"), esm(read("src/template/definition.ts")));
for (const [name, code] of Object.entries(mutants)) {
  fs.writeFileSync(path.join(build, `v.${name}.mjs`), esm(code).replace('"./definition"', '"./definition.mjs"'));
  fs.writeFileSync(path.join(build, `${name}.spike.test.mjs`), sub(esm(test), '"../../src/template/validate"', `"./v.${name}.mjs"`, 1));
}
const names = [...test.matchAll(/it\("([^"]+)", async \(\) => \{((?:(?!\n  it\()[\s\S])*?)\n  \}/g)].filter((m) => m[2].includes("fastestOfThree(bytes)")).map((m) => m[1]);
console.log("timed tests:", names.length);
const mutantFor = (n) => n.includes("V01") ? "lateV01" : n.includes("rich-text") ? "lateV12noRichCache" : "lateV12noCache";
for (const n of names) for (const m of ["control", mutantFor(n)]) {
  const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "tests/scripts/t027claude/vitest.spike.config.mjs", `/${m}.spike`, "-t", n], { cwd: repo, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  const out = r.stdout + r.stderr;
  console.log(`${m} | ${n} | exit ${r.status} | ${[...new Set(out.match(/AssertionError: .*|Test timed out.*|heap out of memory|Tests  .*/g) || [out.slice(0, 300)])].join(" ; ")}`);
}
