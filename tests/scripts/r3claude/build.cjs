const ts = require("typescript"); const fs = require("fs"); const path = require("path");
const root = path.resolve(__dirname, "../../..");
for (const f of ["validate", "definition"]) {
  const src = fs.readFileSync(path.join(root, "src/template", f + ".ts"), "utf8");
  let js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  js = js.replace('require("./definition")', 'require("./definition.cjs")');
  fs.writeFileSync(path.join(__dirname, "build", f + ".cjs"), js);
}
