const ExcelJS = require("exceljs");
const { validateUpload } = require("./build/validate.cjs");
async function std() {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  return { wb, r };
}
async function run(label, col, n, mk) {
  const { wb, r } = await std();
  r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "The system shall start."; r.getCell("C2").value = "T";
  const half = "a".repeat(500000);
  const rt = { richText: [{ text: half }, { text: half }] };
  for (let row = 3; row < 3 + n; row++) {
    r.getCell(row, 1).value = col === 1 ? rt : `REQ-${row}`;
    r.getCell(row, 2).value = col === 2 ? rt : "The system shall start.";
    r.getCell(row, 3).value = col === 3 ? rt : "T";
  }
  const bytes = await wb.xlsx.writeBuffer();
  const t = performance.now();
  const res = await validateUpload(bytes);
  const el = performance.now() - t;
  console.log(label, "bytes", bytes.byteLength, "ms", el.toFixed(0), "ok", res.ok, res.ok ? res.requirements.length : res.errors.length, JSON.stringify(res.ok ? "" : res.errors[0]).slice(0,120));
}
(async () => {
  await run("richA x5000", 1, 5000);
  await run("richB x498", 2, 498);
  await run("richC x5000", 3, 5000);
})();
