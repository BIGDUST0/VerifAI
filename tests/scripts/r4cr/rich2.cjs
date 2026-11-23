const ExcelJS = require("exceljs");
const { validateUpload } = require("./build/validate.cjs");
async function run(label, col, n, runLen) {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  const half = "a".repeat(runLen);
  const rt = { richText: [{ text: half }, { text: half }] };
  for (let row = 2; row < 2 + n; row++) {
    r.getCell(row, 1).value = col === 1 ? rt : `REQ-${row}`;
    r.getCell(row, 2).value = col === 2 ? rt : "The system shall start.";
    r.getCell(row, 3).value = col === 3 ? rt : "T";
  }
  const bytes = await wb.xlsx.writeBuffer();
  const t = performance.now();
  const res = await validateUpload(bytes);
  const el = performance.now() - t;
  console.log(label, "bytes", bytes.byteLength, "ms", el.toFixed(0), "ok", res.ok, res.ok ? res.requirements.length : res.errors.length);
  // breakdown: cost of exceljs cell.text alone on the loaded sheet
  const wb2 = new ExcelJS.Workbook(); await wb2.xlsx.load(bytes);
  const s = wb2.getWorksheet("Requirements");
  let t2 = performance.now(); let len = 0;
  for (let row = 2; row < 2 + n; row++) len += s.findRow(row).findCell(col).text.length;
  const textOnly = performance.now() - t2;
  const mp = new Map(); t2 = performance.now();
  for (let row = 2; row < 2 + n; row++) { const v = s.findRow(row).findCell(col).text; mp.get(v) ?? mp.set(v, v.trim()); }
  console.log("  cell.text only ms", textOnly.toFixed(0), "cell.text + Map lookup ms", (performance.now() - t2).toFixed(0));
}
(async () => {
  await run("richA 20000 rows x 1M", 1, 20000, 500000);
  await run("richB 498 rows x 4M", 2, 498, 2000000);
})();
