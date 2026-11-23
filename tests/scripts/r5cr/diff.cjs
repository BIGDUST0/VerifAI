const ExcelJS = require("exceljs");
const JSZip = require("jszip");
const cur = require("./build/validate.cjs").validateUpload;
const ref = require("./build/reference.cjs").validateUpload;
function std() {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  return { wb, r };
}
async function run(name, bytes) {
  let a, b;
  try { a = JSON.stringify(await cur(bytes)); } catch (e) { a = "REJECT " + e.message; }
  try { b = JSON.stringify(await ref(bytes)); } catch (e) { b = "REJECT " + e.message; }
  console.log(a === b ? "SAME" : "DIFF", name, a.slice(0, 300), a === b ? "" : "\n  ref: " + b.slice(0, 300));
}
async function patch(bytes, fn) {
  const zip = await JSZip.loadAsync(bytes);
  let xml = await zip.file("xl/worksheets/sheet1.xml").async("string");
  xml = fn(xml);
  zip.file("xl/worksheets/sheet1.xml", xml);
  return zip.generateAsync({ type: "arraybuffer" });
}
(async () => {
  // 1. mixed RichText and hyperlink sharing one rich shared string
  {
    const { wb, r } = std();
    const rich = { richText: [{ text: " REQ" }, { text: "-1 " }] };
    r.getCell("A2").value = rich; r.getCell("B2").value = rich; r.getCell("C2").value = { text: rich, hyperlink: "http://x" };
    r.getCell("A3").value = { text: rich, hyperlink: "http://x" }; r.getCell("B3").value = "s"; r.getCell("C3").value = rich;
    r.getCell("A4").value = { richText: [{ text: "T" }] }; r.getCell("B4").value = { richText: [{ text: "  " }] }; r.getCell("C4").value = { text: { richText: [{ text: "t, A" }] }, hyperlink: "http://y" };
    r.getCell("A5").value = { text: "REQ-5", hyperlink: "http://z" }; r.getCell("B5").value = { text: "Text", hyperlink: "http://z" }; r.getCell("C5").value = { text: "i", hyperlink: "http://z" };
    await run("mixed rich", await wb.xlsx.writeBuffer());
  }
  // 2. header row as rich text / hyperlink
  {
    const { wb, r } = std();
    r.getCell("A1").value = { richText: [{ text: "I" }, { text: "D" }] };
    r.getCell("B1").value = { text: { richText: [{ text: "Requirement" }] }, hyperlink: "http://h" };
    r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "x"; r.getCell("C2").value = "T";
    await run("rich header", await wb.xlsx.writeBuffer());
  }
  // 3. hyperlink over date, number, formula error, formula string, bool
  {
    const { wb, r } = std();
    r.getCell("D1").value = new Date(2020, 0, 1);
    for (let n = 2; n <= 7; n++) { r.getCell(n, 1).value = { text: "REQ-" + n, hyperlink: "http://a" }; r.getCell(n, 2).value = { text: "PH" + n, hyperlink: "http://b" }; r.getCell(n, 3).value = "T"; }
    let bytes = await wb.xlsx.writeBuffer();
    const zip0 = await JSZip.loadAsync(bytes);
    const x0 = await zip0.file("xl/worksheets/sheet1.xml").async("string");
    const s = /<c r="D1" s="(\d+)"/.exec(x0)[1];
    bytes = await patch(bytes, (xml) => xml
      .replace(/<c r="B2"[^>]*?>.*?<\/c>/, `<c r="B2" s="${s}"><v>45000</v></c>`)
      .replace(/<c r="B3"[^>]*?>.*?<\/c>/, `<c r="B3"><v>12.5</v></c>`)
      .replace(/<c r="B4"[^>]*?>.*?<\/c>/, `<c r="B4" t="e"><f>NA()</f><v>#N/A</v></c>`)
      .replace(/<c r="B5"[^>]*?>.*?<\/c>/, `<c r="B5" t="str"><f>"a"&amp;"b"</f><v>ab</v></c>`)
      .replace(/<c r="B6"[^>]*?>.*?<\/c>/, `<c r="B6" t="b"><v>1</v></c>`)
      .replace(/<c r="B7"[^>]*?>.*?<\/c>/, `<c r="B7" t="inlineStr"><is><r><t>in</t></r><r><t>line</t></r></is></c>`));
    await run("hyperlink exotic values", bytes);
  }
  // 4. merges over rich-text master, inline rich strings
  {
    const { wb, r } = std();
    r.mergeCells("A2:A3");
    r.getCell("A2").value = { richText: [{ text: "REQ-1" }] };
    r.getCell("B2").value = "a"; r.getCell("B3").value = "b"; r.getCell("C3").value = { text: { richText: [{ text: "T" }] }, hyperlink: "http://m" };
    r.mergeCells("B4:C4"); r.getCell("B4").value = { text: { richText: [{ text: "x" }] }, hyperlink: "http://m" }; r.getCell("A4").value = "REQ-4";
    await run("merges", await wb.xlsx.writeBuffer());
  }
  // 5. rich text with run lacking text
  {
    const { wb, r } = std();
    r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "xx"; r.getCell("C2").value = "T";
    const bytes = await patch(await wb.xlsx.writeBuffer(), (xml) => xml.replace(/<c r="B2"[^>]*?>.*?<\/c>/, `<c r="B2" t="inlineStr"><is><r><rPr><b/></rPr></r><r><t>abc</t></r></is></c>`));
    await run("run without t", bytes);
  }
})();
