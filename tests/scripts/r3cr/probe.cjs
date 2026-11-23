const ExcelJS = require("exceljs");
const JSZip = require("jszip");
const { validateUpload, cellText } = require("./build/validate.cjs");

function std() {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta");
  m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  return { wb, r, m };
}
async function patch(buf, file, fn) {
  const zip = await JSZip.loadAsync(buf);
  const xml = await zip.file(file).async("string");
  zip.file(file, fn(xml));
  return zip.generateAsync({ type: "nodebuffer" });
}
async function run(name, bytes) {
  const t = performance.now();
  try {
    const res = await validateUpload(bytes);
    console.log(name, "=>", JSON.stringify(res).slice(0, 300), `${Math.round(performance.now() - t)}ms`);
  } catch (e) {
    console.log(name, "=> REJECT", e && e.stack ? e.stack.split("\n").slice(0, 3).join(" | ") : e);
  }
}
(async () => {
  // A merged header
  { const { wb, r } = std(); r.unMergeCells; r.getCell("B1").value = null; r.getCell("C1").value = null; r.mergeCells("A1:C1");
    await run("A merged header A1:C1", await wb.xlsx.writeBuffer()); }
  // B hyperlink on empty A2
  { const { wb, r } = std(); r.getCell("B2").value = "The system shall start."; r.getCell("C2").value = "T"; r.getCell("A2").value = "REQ-1"; r.getCell("A2").value = { text: "REQ-1", hyperlink: "http://x" };
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace(/<c r="A2"[^>]*?(\/>|>.*?<\/c>)/, '<c r="A2"/>'));
    await run("B hyperlink on value-less A2", buf); }
  // C hyperlink on error cell
  { const { wb, r } = std(); r.getCell("A2").value = { text: "REQ-1", hyperlink: "http://x" }; r.getCell("B2").value = "The system shall start.";
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace(/<c r="A2"[^>]*?(\/>|>.*?<\/c>)/, '<c r="A2" t="e"><v>#N/A</v></c>'));
    await run("C hyperlink on error A2", buf); }
  // C2 hyperlink on boolean / formula
  { const { wb, r } = std(); r.getCell("A2").value = { text: "REQ-1", hyperlink: "http://x" }; r.getCell("B2").value = "The system shall start.";
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace(/<c r="A2"[^>]*?(\/>|>.*?<\/c>)/, '<c r="A2"><f>1+1</f></c>'));
    await run("C2 hyperlink on formula without result", buf); }
  // E hyperlinked top-left of merge B2:C2 with empty value
  { const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = { text: "x", hyperlink: "http://x" }; r.mergeCells("B2:C2");
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace(/<c r="B2"[^>]*?(\/>|>.*?<\/c>)/, '<c r="B2"/>'));
    await run("E hyperlinked empty top-left of merge B2:C2", buf); }
  // F empty row 1048577
  { const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "s"; 
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace("</sheetData>", '<row r="1048577"/></sheetData>'));
    await run("F empty row 1048577", buf); }
  // G _meta B1 merged with empty master
  { const { wb, m } = std(); m.getCell("B1").value = null; m.getCell("A1").value = null; m.mergeCells("A1:B1");
    await run("G _meta A1:B1 merged empty", await wb.xlsx.writeBuffer()); }
  // H merge whose top-left is A1 header, child A2
  { const { wb, r } = std(); r.mergeCells("A1:A2"); r.getCell("B2").value = "s";
    await run("H A1:A2 merged", await wb.xlsx.writeBuffer()); }
  // I merged child type check via direct cellText with master empty
  { const { r } = std(); r.mergeCells("B5:C5"); console.log("I cellText C5:", JSON.stringify(cellText(r.getCell("C5")))); }
  // J inline rich text in A2 with hyperlink, richText element without text
  { const { wb, r } = std(); r.getCell("A2").value = { text: "REQ-1", hyperlink: "http://x" }; r.getCell("B2").value = "s";
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace(/<c r="A2"[^>]*?(\/>|>.*?<\/c>)/, '<c r="A2" t="inlineStr"><is><r><rPr/></r><r><t>REQ</t></r></is></c>'));
    await run("J hyperlinked inline richText with textless run", buf); }
  // K rowCount exactly 1048576 empty row only
  { const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "s";
    let buf = await wb.xlsx.writeBuffer();
    buf = await patch(buf, "xl/worksheets/sheet1.xml", x => x.replace("</sheetData>", '<row r="1048576"/></sheetData>'));
    await run("K empty row 1048576", buf); }
})();
