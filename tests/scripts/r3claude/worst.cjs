const ExcelJS = require("exceljs"); const JSZip = require("jszip");
const { validateUpload } = require("./build/validate.cjs");
function std() {
  const wb = new ExcelJS.Workbook(); const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; });
  return wb;
}
async function patch(fn) {
  const z = await JSZip.loadAsync(await std().xlsx.writeBuffer());
  const f = "xl/worksheets/sheet1.xml"; z.file(f, fn(await z.file(f).async("string")));
  return z.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
}
async function run(label, ab) {
  global.gc && global.gc(); const h0 = process.memoryUsage().heapUsed, t0 = performance.now();
  let out; try { const r = await validateUpload(ab); out = r.ok ? `ok, ${r.requirements.length} req, rows ${r.requirements.map(x => x.row)}` : `errors ${r.errors.length}: ${JSON.stringify(r.errors.slice(0, 3))}`; } catch (e) { out = "REJECTED " + e; }
  console.log(`${label} | ${ab.byteLength} B | ${(performance.now() - t0).toFixed(0)} ms | heap +${((process.memoryUsage().heapUsed - h0) / 1048576).toFixed(0)} MB | ${out}`);
}
(async () => {
  const big = 4294967295;
  await run(`row r=${big}`, await patch(x => x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", `<row r="${big}"><c r="A${big}" t="inlineStr"><is><t>REQ-2</t></is></c></row></sheetData>`)));
  await run("merge A3:A1048576", await patch(x => x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", `</sheetData><mergeCells count="1"><mergeCell ref="A3:A1048576"/></mergeCells>`)));
  await run("merge A3:C3 empty", await patch(x => x.replace("</sheetData>", `</sheetData><mergeCells count="1"><mergeCell ref="A3:C3"/></mergeCells>`)));
})();
