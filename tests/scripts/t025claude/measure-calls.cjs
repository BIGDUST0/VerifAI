// T-025 blocker: spread of the validateUpload call time for the two 500 ms cases (T-005 AC27, AC28) and one
// 1000 ms case (AC23), with 0 or more busy processes. Prints every call, and the minimum of each group of 3.
// Usage: node tests/scripts/t025claude/measure-calls.cjs <busyProcesses> [calls, default 9]
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const ts = require("typescript");

const repo = path.resolve(__dirname, "../../..");
const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
for (const name of ["definition", "validate"]) {
  const src = fs.readFileSync(path.join(repo, "src/template", name + ".ts"), "utf8");
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")');
  fs.writeFileSync(path.join(build, name + ".cjs"), js);
}
const ExcelJS = require("exceljs");
const { validateUpload } = require(path.join(build, "validate.cjs"));
const d = require(path.join(build, "definition.cjs"));

function file(fill) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(d.REQUIREMENTS_SHEET);
  d.TEMPLATE_COLUMNS.forEach((c, i) => { sheet.getCell(1, i + 1).value = c.header; });
  const meta = workbook.addWorksheet(d.META_SHEET);
  meta.getCell("A1").value = "template_version";
  meta.getCell("B1").value = d.TEMPLATE_VERSION;
  fill(sheet);
  return workbook.xlsx.writeBuffer();
}
const half = "a".repeat(500000);
const rich = { richText: [{ text: half }, { text: half }] };
const link = { text: rich, hyperlink: "http://example.com" };
const long = "a".repeat(1000000);
const cases = [
  ["AC23 limit 1000", (s) => { for (let r = 3; r <= 5002; r++) [long, "The system shall start.", "T"].forEach((v, i) => { s.getCell(r, i + 1).value = v; }); }],
  ["AC27 limit 500", (s) => { for (let r = 3; r <= 2502; r++) [`REQ-${r}`, rich, "T"].forEach((v, i) => { s.getCell(r, i + 1).value = v; }); }],
  ["AC28 limit 500", (s) => { for (let r = 3; r <= 2502; r++) [`REQ-${r}`, "The system shall start.", link].forEach((v, i) => { s.getCell(r, i + 1).value = v; }); }],
];

(async () => {
  const busy = Number(process.argv[2] || 0);
  const calls = Number(process.argv[3] || 9);
  const files = [];
  for (const [name, fill] of cases) files.push([name, await file(fill)]);
  const burners = Array.from({ length: busy }, () => spawn(process.execPath, ["-e", "for(;;){}"], { stdio: "ignore" }));
  try {
    await new Promise((r) => setTimeout(r, 1000));
    for (const [name, bytes] of files) {
      const times = [];
      for (let i = 0; i < calls; i++) {
        const start = performance.now();
        const result = await validateUpload(bytes);
        times.push(Math.round(performance.now() - start));
        if (JSON.stringify(result) !== '{"ok":false,"errors":[{"code":"V12"}]}') throw new Error(name + " " + JSON.stringify(result).slice(0, 200));
      }
      const mins = [];
      for (let i = 0; i < times.length; i += 3) mins.push(Math.min(...times.slice(i, i + 3)));
      console.log(`busy ${busy} | ${name} | calls ${times.join(" ")} | min of 3: ${mins.join(" ")}`);
    }
  } finally {
    burners.forEach((b) => b.kill());
  }
})();
