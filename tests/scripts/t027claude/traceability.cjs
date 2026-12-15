// Why the Traceability test passes against lateV12noCache: times single calls on its fixture, for that mutant and for one
// that also processes the Traceability text of every row without a cache. Run after mutants.cjs (uses its build/).
const fs = require("fs"), path = require("path"), { pathToFileURL } = require("url");
const { spawnSync } = require("child_process");
const ExcelJS = require("exceljs");
const repo = path.resolve(__dirname, "../../.."), build = path.join(__dirname, "build");
const from = 'const id = trimText(rawId);';
const code = fs.readFileSync(path.join(build, "v.lateV12noCache.mjs"), "utf8");
if (code.split(from).length !== 2) throw new Error("anchor");
fs.writeFileSync(path.join(build, "v.traceWork.mjs"), code.replace(from, "codePointCount(rawTraceability);\n" + from));
fs.writeFileSync(path.join(build, "traceWork.spike.test.mjs"), fs.readFileSync(path.join(build, "control.spike.test.mjs"), "utf8").replace("./v.control.mjs", "./v.traceWork.mjs"));
(async () => {
  const wb = new ExcelJS.Workbook(), s = wb.addWorksheet("Requirements"), m = wb.addWorksheet("_meta");
  ["ID", "Requirement", "Verification Method", "Traceability"].forEach((h, i) => { s.getCell(1, i + 1).value = h; });
  m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  const long = "a".repeat(1000000);
  for (let r = 3; r <= 5002; r++) [`REQ-${r}`, "The system shall start.", "T", long].forEach((v, i) => { s.getCell(r, i + 1).value = v; });
  const bytes = await wb.xlsx.writeBuffer();
  for (const v of ["control", "lateV12noCache"]) {
    const { validateUpload } = await import(pathToFileURL(path.join(build, `v.${v}.mjs`)));
    const t = [];
    for (let i = 0; i < 4; i++) { const a = performance.now(); await validateUpload(bytes); t.push(Math.round(performance.now() - a)); }
    console.log(v, "single calls ms:", t.join(" "));
  }
  const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--config", "tests/scripts/t027claude/vitest.spike.config.mjs", "/traceWork.spike", "-t", "character Traceability within"], { cwd: repo, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  console.log("traceWork exit", r.status, [...new Set((r.stdout + r.stderr).match(/AssertionError: .*|Test timed out.*|heap out of memory|Tests  .*/g))].join(" ; "));
})();
