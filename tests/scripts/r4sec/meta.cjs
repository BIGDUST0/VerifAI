// _meta B1 written as a bare <c r="B1"/> (no value, no style): exceljs types it as Merge with no master.
const { std, patch, run, ExcelJS } = require("./lib.cjs");
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "The system shall start."; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  await run("baseline", base);
  const ab = await patch(base, "xl/worksheets/sheet2.xml", (x) => x.replace(/<c r="B1"[^>]*>.*?<\/c>/, '<c r="B1"/>'));
  const w = new ExcelJS.Workbook(); await w.xlsx.load(ab); const c = w.getWorksheet("_meta").findCell(1, 2);
  console.log("B1 after load: type", c && c.type, "master", c && c._value._master);
  await run('_meta B1 = <c r="B1"/>', ab);
  const ab2 = await patch(base, "xl/worksheets/sheet1.xml", (x) => x.replace(/<c r="B1"[^>]*>.*?<\/c>/, '<c r="B1"/>'));
  await run('Requirements B1 = <c r="B1"/>', ab2);
})();
