// Builds mutants of src/review/job.ts as .mjs files next to this script.
// Run from the repository root: node tests/scripts/t018claude/mut/make-mutants.cjs
const fs = require("fs");
const path = require("path");
const ts = require(path.resolve("node_modules/typescript"));

const src = fs.readFileSync("src/review/job.ts", "utf8");
const srcDir = path.resolve("src/review").replace(/\\/g, "/");

const mutants = {
  "m0-control": [],
  "m1-no-try-catch": [
    ["try {\n      rememberVerdicts(options.memoryPath, options.requestedModel, groupItems, batch);\n    } catch {\n      // A memory write failure must not interrupt the review.\n    }",
     "rememberVerdicts(options.memoryPath, options.requestedModel, groupItems, batch);"],
  ],
  "m2-store-under-answering-model": [
    ["rememberVerdicts(options.memoryPath, options.requestedModel, groupItems, batch)",
     "rememberVerdicts(options.memoryPath, batch.model ?? options.requestedModel, groupItems, batch)"],
  ],
  "m3-no-initial-progress": [
    ["let processed = total - pending.length;\n  options.onProgress({ processed, total });",
     "let processed = total - pending.length;"],
  ],
  "m4-ignore-memory": [
    ["if (stored) {", "if (false) {"],
  ],
  "m5-group-size-11": [
    ["export const REVIEW_GROUP_SIZE = 10;", "export const REVIEW_GROUP_SIZE = 11;"],
  ],
  "m6-items-with-forbidden-terms": [
    ["codeChecks: { C1, C2, C3 } };", "codeChecks: { C1, C2, C3, forbiddenTerms: codeChecks[index].forbiddenTerms } };"],
  ],
};

for (const [name, edits] of Object.entries(mutants)) {
  let code = src;
  for (const [from, to] of edits) {
    if (!code.includes(from)) throw new Error(name + ": pattern not found: " + from);
    code = code.replace(from, to);
  }
  let js = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  js = js.replace(/from "(\.\.?\/[^"]+)"/g, (_, rel) => `from "${path.posix.join(srcDir, rel)}"`);
  fs.writeFileSync(path.join(__dirname, name + ".mjs"), js);
  console.log("wrote", name);
}
