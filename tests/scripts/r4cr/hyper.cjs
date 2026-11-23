const ExcelJS = require("exceljs");
const { validateUpload } = require("./build/validate.cjs");
(async () => {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  const half = "a".repeat(500000);
  const rt = { richText: [{ text: half }, { text: half }] };
  for (let row = 2; row < 5002; row++) {
    r.getCell(row, 1).value = `REQ-${row}`;
    r.getCell(row, 2).value = "The system shall start.";
    r.getCell(row, 3).value = { text: rt, hyperlink: "http://x" };
  }
  const bytes = await wb.xlsx.writeBuffer();
  const t = performance.now();
  const res = await validateUpload(bytes);
  console.log("hyperlinked rich C x5000 bytes", bytes.byteLength, "ms", (performance.now() - t).toFixed(0), res.ok, res.ok ? 0 : res.errors.length, JSON.stringify(res.ok ? null : res.errors[0]));
})();
