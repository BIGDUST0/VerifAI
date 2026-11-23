const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const root = "d:/VSCode/Projects/AI Agents";
const out = path.join(root, "tests/scripts/r3cr/build");
for (const name of ["validate", "definition"]) {
  const src = fs.readFileSync(path.join(root, "src/template", name + ".ts"), "utf8");
  let js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  js = js.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")');
  fs.writeFileSync(path.join(out, name + ".cjs"), js);
}
console.log("built");
