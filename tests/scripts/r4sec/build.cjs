const ts = require("D:/VSCode/Projects/AI Agents/node_modules/typescript");
const fs = require("fs");
const out = __dirname + "/build";
for (const f of ["validate", "definition"]) {
  const src = fs.readFileSync(`D:/VSCode/Projects/AI Agents/src/template/${f}.ts`, "utf8");
  let js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  js = js.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")');
  fs.writeFileSync(`${out}/${f}.cjs`, js);
}
console.log("built");
