// Builds mutants of src/server/reviews.ts as .mjs files next to this script.
// Run from the repository root: node tests/scripts/t019claude/mut/make-mutants.cjs
const fs = require("fs");
const path = require("path");
const ts = require(path.resolve("node_modules/typescript"));

const src = fs.readFileSync("src/server/reviews.ts", "utf8");
const srcDir = path.resolve("src/server").replace(/\\/g, "/");

const mutants = {
  "m0-control": [],
  "m1-read-body-before-origin": [
    ["const origin = request.headers.get(\"origin\");",
     "const early = await readUpload(request);\n      const origin = request.headers.get(\"origin\");"],
  ],
  "m2-ignore-content-length": [
    ["if (contentLength !== null && Number(contentLength) > MAX_UPLOAD_BYTES) return null;", ""],
  ],
  "m3-limit-inclusive": [
    ["if (size > MAX_UPLOAD_BYTES) {", "if (size >= MAX_UPLOAD_BYTES) {"],
  ],
  "m4-check-size-after-full-read": [
    ["if (size > MAX_UPLOAD_BYTES) {", "if (false) {"],
    ["const bytes = new Uint8Array(size);", "if (size > MAX_UPLOAD_BYTES) return null;\n  const bytes = new Uint8Array(size);"],
  ],
  "m5-all-errors": [
    ["errors.slice(0, MAX_REPORTED_ERRORS)", "errors"],
  ],
  "m6-cut-utf16-units": [
    ["function shortenId(id: string): string {",
     "function shortenId(id: string): string {\n  return id.length > MAX_REPORTED_ID_LENGTH ? id.slice(0, MAX_REPORTED_ID_LENGTH) + \"…\" : id;"],
  ],
  "m7-setup-read-once": [
    ["let lastReview: ReviewState | null = null;", "let lastReview: ReviewState | null = null;\n  const cached = options.getSetup();"],
    ["const setup = options.getSetup();", "const setup = cached;"],
  ],
  "m8-await-between-check-and-start": [
    ["const review: ReviewState = {", "await Promise.resolve();\n      const review: ReviewState = {"],
  ],
  "m9-no-running-check": [
    ["if (lastReview?.state === \"running\") {", "if (false) {"],
  ],
  "m10-failure-reported-done": [
    ["review.state = \"failed\";", "review.state = \"done\";"],
  ],
  "m11-validation-error-leaks-message": [
    ["} catch {\n        return Response.json({ result: \"internal_error\" }, { status: 500 });",
     "} catch (error) {\n        return Response.json({ result: \"internal_error\", message: String(error) }, { status: 500 });"],
  ],
  "m12-no-id-cut": [
    ["if (result.id !== undefined) result.id = shortenId(result.id);", ""],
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
