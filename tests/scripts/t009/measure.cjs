// Preparation of T-009: for each timed test of tests/template/validate.test.ts, measure separately the time to
// build its fixture (workbook + writeBuffer) and the time of the validateUpload call, idle or under CPU load.
// Usage: node tests/scripts/t009/measure.cjs <idle|cpu> [repeats]
//   cpu: starts one busy-loop process per logical CPU for the whole run.
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const os = require("os");
const ts = require("typescript");

const repo = path.resolve(__dirname, "../../..");
const build = path.join(__dirname, "build");
fs.mkdirSync(build, { recursive: true });
for (const name of ["definition", "validate"]) {
  const src = fs.readFileSync(path.join(repo, "src/template", name + ".ts"), "utf8");
  let js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  js = js.replace(/require\("\.\/definition"\)/g, 'require("./definition.cjs")');
  fs.writeFileSync(path.join(build, name + ".cjs"), js);
}
const ExcelJS = require(path.join(repo, "node_modules/exceljs"));
const { validateUpload } = require(path.join(build, "validate.cjs"));

function standardFile() {
  const workbook = new ExcelJS.Workbook();
  const requirements = workbook.addWorksheet("Requirements");
  requirements.getCell("A1").value = "ID";
  requirements.getCell("B1").value = "Requirement";
  requirements.getCell("C1").value = "Verification Method";
  const meta = workbook.addWorksheet("_meta");
  meta.getCell("A1").value = "template_version";
  meta.getCell("B1").value = 1;
  return { workbook, requirements };
}
const setRow = (s, r, v) => v.forEach((x, i) => { s.getCell(r, i + 1).value = x; });

// name, test timeout (ms), call limit (ms or null when the test bounds only the whole test), fixture builder
const cases = [
  ["row 1048576 (whole test within 2000 ms)", 2000, null, (s) => {
    setRow(s, 2, ["REQ-1", "The system shall start.", "T"]); setRow(s, 1048576, ["REQ-2", "The system shall stop.", "T"]); }],
  ["V01 row 40000000", 15000, 500, (s) => {
    setRow(s, 2, ["REQ-1", "The system shall start.", "T"]); setRow(s, 40000000, ["REQ-2", "The system shall stop.", "T"]); }],
  ["5000 rows 1M ID (AC23)", 15000, 1000, (s) => {
    const l = "a".repeat(1000000); for (let r = 3; r <= 5002; r++) setRow(s, r, [l, "The system shall start.", "T"]); }],
  ["498 rows 1M Requirement (AC24)", 15000, 1000, (s) => {
    const l = "a".repeat(1000000); for (let r = 3; r <= 500; r++) setRow(s, r, [`REQ-${r}`, l, "T"]); }],
  ["5000 rows 1M Method (AC25)", 15000, 1000, (s) => {
    const l = "a".repeat(1000000); for (let r = 3; r <= 5002; r++) setRow(s, r, [`REQ-${r}`, "The system shall start.", l]); }],
  ["5000 rows 1M-space ID (AC26)", 15000, 1000, (s) => {
    const l = " ".repeat(1000000); setRow(s, 2, ["REQ-1", "The system shall start.", "T"]);
    for (let r = 3; r <= 5002; r++) setRow(s, r, [l]); }],
  ["2500 rows rich Requirement (AC27)", 15000, 500, (s) => {
    const h = "a".repeat(500000); const rich = { richText: [{ text: h }, { text: h }] };
    for (let r = 3; r <= 2502; r++) { s.getCell(r, 1).value = `REQ-${r}`; s.getCell(r, 2).value = rich; s.getCell(r, 3).value = "T"; } }],
  ["2500 rows hyperlinked rich Method (AC28)", 15000, 500, (s) => {
    const h = "a".repeat(500000); const rich = { richText: [{ text: h }, { text: h }] };
    const link = { text: rich, hyperlink: "http://example.com" };
    for (let r = 3; r <= 2502; r++) { setRow(s, r, [`REQ-${r}`, "The system shall start."]); s.getCell(r, 3).value = link; } }],
  ["exactly 10000000 chars (AC29, default timeout)", 5000, null, (s) => {
    setRow(s, 2, ["REQ-1", "The system shall start.", "T"]); s.getCell("A3").value = "x".repeat(9999971); }],
];

(async () => {
  const mode = process.argv[2] || "idle";
  const repeats = Number(process.argv[3] || 3);
  const burners = [];
  if (mode === "cpu") {
    const count = Number(process.argv[4] || os.cpus().length);
    for (let i = 0; i < count; i++) {
      burners.push(spawn(process.execPath, ["-e", "for(;;){}"], { stdio: "ignore" }));
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  console.log(`mode ${mode}, ${repeats} repeats, ${burners.length} busy processes`);
  console.log("case | fixture ms | call ms | total ms | test timeout | call limit");
  try {
    for (const [name, timeout, limit, fill] of cases) {
      for (let i = 0; i < repeats; i++) {
        const t0 = performance.now();
        const { workbook, requirements } = standardFile();
        fill(requirements);
        const bytes = await workbook.xlsx.writeBuffer();
        const t1 = performance.now();
        await validateUpload(bytes);
        const t2 = performance.now();
        const f = Math.round(t1 - t0), c = Math.round(t2 - t1), t = Math.round(t2 - t0);
        const flags = [t >= timeout ? "TIMEOUT" : "", limit !== null && c >= limit ? "OVER-LIMIT" : ""].filter(Boolean).join(" ");
        console.log(`${name} | ${f} | ${c} | ${t} | ${timeout} | ${limit ?? "-"} ${flags}`);
      }
    }
  } finally {
    for (const b of burners) b.kill();
  }
})();
