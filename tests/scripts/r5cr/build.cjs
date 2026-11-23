const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const root = "d:/VSCode/Projects/AI Agents";
const out = path.join(root, "tests/scripts/r5cr/build");
const opts = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } };
for (const name of ["validate", "definition"]) {
  const src = fs.readFileSync(path.join(root, "src/template", name + ".ts"), "utf8");
  let js = ts.transpileModule(src, opts).outputText.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")');
  fs.writeFileSync(path.join(out, name + ".cjs"), js);
  if (name === "validate") {
    const marker = 'if (typeof key !== "object" || key === null) return cellText(cell);';
    if (!src.includes(marker)) throw new Error("marker");
    const ref = src.replace(marker, "return cellText(cell);");
    fs.writeFileSync(path.join(out, "reference.cjs"), ts.transpileModule(ref, opts).outputText.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")'));
  }
}
console.log("built");
