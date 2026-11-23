const ExcelJS = require("exceljs"); const mod = require(process.argv[2]);
function std() { const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; }); return { wb, r }; }
(async () => {
  const half = "a".repeat(500000); const rich = { richText: [{ text: half }, { text: half }] };
  const cases = {
    "rich B rows 3..5002": (r, n) => { r.getCell(n,1).value = `REQ-${n}`; r.getCell(n,2).value = rich; r.getCell(n,3).value = "T"; },
    "hyperlink-rich C rows 3..5002": (r, n) => { r.getCell(n,1).value = `REQ-${n}`; r.getCell(n,2).value = "The system shall start."; r.getCell(n,3).value = { text: rich, hyperlink: "http://example.com" }; },
  };
  for (const [label, fill] of Object.entries(cases)) {
    const { wb, r } = std(); for (let n = 3; n <= 2502; n++) fill(r, n);
    let t0 = performance.now(); const bytes = await wb.xlsx.writeBuffer(); const tb = performance.now() - t0;
    const back = new ExcelJS.Workbook(); await back.xlsx.load(bytes); const s = back.getWorksheet("Requirements");
    const col = label.startsWith("rich B") ? "B" : "C";
    const same = label.startsWith("rich B") ? s.getCell(col + "3").value === s.getCell(col + "4").value : s.getCell(col + "3").text === s.getCell(col + "4").text;
    t0 = performance.now(); const res = await mod.validateUpload(bytes); const el = performance.now() - t0;
    console.log(`${label} | build ${tb.toFixed(0)} ms | ${bytes.byteLength} B | shared object ${same} | type ${s.getCell(col+"3").type} | validate ${el.toFixed(0)} ms | errors ${res.errors?.length} first ${JSON.stringify(res.errors?.[0])} last ${JSON.stringify(res.errors?.at(-1))}`);
  }
})();
