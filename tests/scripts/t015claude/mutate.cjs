// Runs the T-015 tests against mutants of src/review/verdict-memory.ts. Never edits src/.
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const root = path.resolve(__dirname, "../../..");
const mutDir = path.join(__dirname, "mut");
const src = fs.readFileSync(path.join(root, "src/review/verdict-memory.ts"), "utf8")
  .replace('"../template/validate"', '"../../../../src/template/validate"')
  .replace('"./prompt"', '"../../../../src/review/prompt"')
  .replace('"./response"', '"../../../../src/review/response"')
  .replace('"./reviewer"', '"../../../../src/review/reviewer"');
const test = fs.readFileSync(path.join(root, "tests/review/verdict-memory.test.ts"), "utf8")
  .replace('"../../src/review/prompt"', '"../../../../src/review/prompt"')
  .replace('"../../src/review/response"', '"../../../../src/review/response"')
  .replace('"../../src/review/reviewer"', '"../../../../src/review/reviewer"')
  .split('"../../src/review/verdict-memory"').join('"./verdict-memory.mts"');
fs.writeFileSync(path.join(mutDir, "vm.test.mts"), test);
const mutants = {
  M0_none: [],
  M1_no_index_check: [['Object.hasOwn(review, "index") ||', ""]],
  M2_no_key_count: [["Object.keys(entry).length !== 2 ||", ""]],
  M3_sort_in_place: [["[...parts.verificationMethods].sort()", "parts.verificationMethods.sort()"]],
  M4_no_sort: [["[...parts.verificationMethods].sort()", "[...parts.verificationMethods]"]],
  M5_key_answering_model: [["memory[itemKey(model, items[index])]", "memory[itemKey(answeringModel, items[index])]"]],
  M6_store_null_model: [["answeringModel === null || ", ""]],
  M7_no_validation: [["if (!isRecord(memory)) return {};", "return memory as VerdictMemory;"]],
  M8_no_merge: [["const memory = readMemory(filePath);\n  for", "const memory: VerdictMemory = {};\n  for"]],
  M9_no_hex_check: [["!/^[0-9a-f]{64}$/.test(key) || ", ""]],
};
for (const [name, edits] of Object.entries(mutants)) {
  let code = src;
  for (const [a, b] of edits) {
    if (!code.includes(a)) { console.log(name, "PATTERN NOT FOUND", a); process.exit(2); }
    code = code.replace(a, b);
  }
  fs.writeFileSync(path.join(mutDir, "verdict-memory.mts"), code);
  const r = spawnSync("npx.cmd", ["vitest", "run", "--root", "tests/scripts/t015claude/mut"], { cwd: root, encoding: "utf8", shell: true });
  const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, "");
  const summary = (out.match(/Tests\s+.*$/m) || ["?"])[0];
  const failed = [...out.matchAll(/FAIL\s+vm\.test\.mts > (.*)$/gm)].map((m) => m[1].trim());
  console.log(name.padEnd(24), summary, failed.length ? "\n   " + [...new Set(failed)].join("\n   ") : "");
}
fs.rmSync(mutDir, { recursive: true, force: true });
