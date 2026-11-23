const ExcelJS = require("exceljs");
const JSZip = require("jszip");
const { validateUpload } = require("./build/validate.cjs");
async function base() {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  r.getCell("A2").value = 12345; r.getCell("B2").value = "The system shall start."; r.getCell("C2").value = "T";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  return wb.xlsx.writeBuffer();
}
const variants = {
  errEmpty: '<c r="A2" t="e"></c>',
  errEmptyV: '<c r="A2" t="e"><v></v></c>',
  boolNoV: '<c r="A2" t="b"></c>',
  numNoV: '<c r="A2"></c>',
  strNoV: '<c r="A2" t="str"></c>',
  inlineNoIs: '<c r="A2" t="inlineStr"></c>',
  inlineEmptyR: '<c r="A2" t="inlineStr"><is><r></r></is></c>',
  formulaErr: '<c r="A2" t="e"><f>1/0</f><v>#DIV/0!</v></c>',
  dateBad: '<c r="A2" t="d"><v>notadate</v></c>',
  ssEmpty: '<c r="A2" t="s"></c>',
  nType: '<c r="A2" t="n"><v>abc</v></c>',
};
(async () => {
  const b = await base();
  for (const [name, cellXml] of Object.entries(variants)) {
    const zip = await JSZip.loadAsync(b);
    let xml = await zip.file("xl/worksheets/sheet1.xml").async("string");
    const re = /<c r="A2"[^>]*?(\/>|>.*?<\/c>)/;
    if (!re.test(xml)) { console.log("no match"); return; }
    xml = xml.replace(re, cellXml);
    zip.file("xl/worksheets/sheet1.xml", xml);
    const bytes = await zip.generateAsync({ type: "arraybuffer" });
    try { console.log(name, JSON.stringify(await validateUpload(bytes))); }
    catch (e) { console.log(name, "REJECTS", e && e.message); }
  }
})();
