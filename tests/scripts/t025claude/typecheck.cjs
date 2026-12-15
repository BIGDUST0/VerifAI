// Type check of the dry run: compiles the project with the patched text in place of validate.test.ts, in memory.
const fs = require("fs"), path = require("path"), ts = require("typescript");
const repo = path.resolve(__dirname, "../../..");
const cfg = ts.getParsedCommandLineOfConfigFile(path.join(repo, "tsconfig.json"), { noEmit: true, incremental: false }, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw d; } });
const host = ts.createCompilerHost(cfg.options), read = host.getSourceFile;
let used = 0;
host.getSourceFile = (f, v, ...r) => f.replace(/\\/g, "/").endsWith("tests/template/validate.test.ts") ? (used++, ts.createSourceFile(f, fs.readFileSync(path.join(__dirname, "build/patched.txt"), "utf8"), v)) : read(f, v, ...r);
const d = ts.getPreEmitDiagnostics(ts.createProgram(cfg.fileNames, cfg.options, host));
console.log("patched file used", used, "errors", d.length);
d.slice(0, 5).forEach((x) => console.log(x.file?.fileName, ts.flattenDiagnosticMessageText(x.messageText, "\n")));
