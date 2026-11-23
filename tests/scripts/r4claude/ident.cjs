const ExcelJS = require("exceljs"); const JSZip = require("jszip");
(async () => {
  const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements"); r.getCell("A1").value = "x";
  const z = await JSZip.loadAsync(await wb.xlsx.writeBuffer());
  let ss = z.file("xl/sharedStrings.xml") ? await z.file("xl/sharedStrings.xml").async("string") : null;
  console.log("has sharedStrings:", !!ss);
  const idx = (ss.match(/<si>/g) || []).length;
  ss = ss.replace("</sst>", `<si><r><t>${"a".repeat(10)}</t></r><r><rPr><b/></rPr><t>b</t></r></si></sst>`); z.file("xl/sharedStrings.xml", ss);
  const f = "xl/worksheets/sheet1.xml"; let x = await z.file(f).async("string");
  x = x.replace("</sheetData>", `<row r="3"><c r="B3" t="s"><v>${idx}</v></c></row><row r="4"><c r="B4" t="s"><v>${idx}</v></c></row></sheetData>`); z.file(f, x);
  const w2 = new ExcelJS.Workbook(); await w2.xlsx.load(await z.generateAsync({ type: "arraybuffer" }));
  const s = w2.getWorksheet(1), b3 = s.getCell("B3"), b4 = s.getCell("B4");
  console.log("type", b3.type, "value same object:", b3.value === b4.value, "| model.value same:", b3.model.value === b4.model.value, "| richText arrays same:", b3.value.richText === b4.value.richText, "| text same string obj (===):", b3.text === b4.text);
})();
