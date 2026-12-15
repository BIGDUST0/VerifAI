// Dry run of T-027 on a copy: applies the change to the text of tests/template/validate.test.ts and writes, in build/,
// the patched text, a runnable copy against the real validator (fast) and one against a slow validator (slow).
// The slow validator has no caches and reports V12 only after reading every row: the cost the limits exist to detect.
const fs = require("fs");
const path = require("path");
const ts = require("typescript");
const repo = path.resolve(__dirname, "../../..");
const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
const replaceAll = (text, from, to, count) => {
  const n = text.split(from).length - 1;
  if (n !== count) throw new Error(`${n} instead of ${count}: ${from}`);
  return text.split(from).join(to);
};
let t = fs.readFileSync(path.join(repo, "tests/template/validate.test.ts"), "utf8").replace(/\r\n/g, "\n");
fs.writeFileSync(path.join(build, "original.txt"), t);
t = replaceAll(t, 'import { cellText, validateUpload } from', 'import { cellText, validateUpload, type ValidationResult } from', 1);
const setRowEnd = "    values.forEach((value, index) => { sheet.getCell(row, index + 1).value = value; });\n  }\n";
t = replaceAll(t, setRowEnd, setRowEnd + `
  async function fastestOfThree(bytes: ArrayBuffer) {
    const results: ValidationResult[] = [];
    const times: number[] = [];
    for (let call = 0; call < 3; call++) {
      const start = performance.now();
      results.push(await validateUpload(bytes));
      times.push(performance.now() - start);
    }
    return { results, elapsed: Math.min(...times) };
  }
`, 1);
const measure = "    const start = performance.now();\n    const result = await validateUpload(bytes);\n    const elapsed = performance.now() - start;\n";
for (const [code, count] of [["V01", 1], ["V12", 7]]) {
  t = replaceAll(t, measure + `    expect(result).toEqual({ ok: false, errors: [{ code: "${code}" }] });\n`,
    "    const { results, elapsed } = await fastestOfThree(bytes);\n" +
    `    expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: "${code}" }] }));\n`, count);
}
fs.writeFileSync(path.join(build, "patched.txt"), t);

const esm = (s) => ts.transpileModule(s, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const src = (n) => fs.readFileSync(path.join(repo, "src/template", n + ".ts"), "utf8").replace(/\r\n/g, "\n");
fs.writeFileSync(path.join(build, "definition.mjs"), esm(src("definition")));
const fast = src("validate");
let slow = replaceAll(fast, "    if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: \"V12\" }] };\n", "", 4);
slow = replaceAll(slow, "  if (requirementCount > 500)", "  if (totalTextLength > maxTextLength) return { ok: false, errors: [{ code: \"V12\" }] };\n  if (requirementCount > 500)", 1);
slow = replaceAll(slow, "    if (cached !== undefined) return cached;\n", "", 2);
for (const [name, code] of [["fast", fast], ["slow", slow]]) {
  fs.writeFileSync(path.join(build, `validate.${name}.mjs`), esm(code).replace('"./definition"', '"./definition.mjs"'));
  fs.writeFileSync(path.join(build, `${name}.spike.test.mjs`), esm(t).replace('"../../src/template/validate"', `"./validate.${name}.mjs"`));
}
