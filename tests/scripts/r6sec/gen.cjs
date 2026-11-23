// Builds a standard file and replaces its shared strings / sheet data with raw XML. STORE (no compression).
const { std, patchFiles, run, validateUpload } = require("./lib.cjs");
const REL = (id, target) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${target}" TargetMode="External"/>`;
async function make({ sis = [], rows = "", after = "", rels = "", styles }) {
  const { wb } = std();
  const base = await wb.xlsx.writeBuffer();
  const files = {
    "xl/sharedStrings.xml": (x) => {
      // keep original header strings (indices 0..2), append ours at 3..
      const m = x.match(/<sst[^>]*>([\s\S]*)<\/sst>/);
      const orig = m[1].match(/<si>[\s\S]*?<\/si>/g);
      const all = orig.concat(sis);
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${all.length}" uniqueCount="${all.length}">${all.join("")}</sst>`;
    },
    "xl/worksheets/sheet1.xml": (x) => {
      let y = x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", rows + "</sheetData>");
      if (after) y = y.replace("</sheetData>", "</sheetData>" + after);
      return y;
    },
  };
  if (rels) files["xl/worksheets/_rels/sheet1.xml.rels"] = () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`;
  if (styles) files["xl/styles.xml"] = styles;
  return patchFiles(base, files, process.env.COMP || "STORE");
}
// time load alone and validateUpload, so the cost of validate.ts's own code is visible
const ExcelJS = require("D:/VSCode/Projects/AI Agents/node_modules/exceljs");
async function measure(label, ab) {
  const t0 = Date.now(); await new ExcelJS.Workbook().xlsx.load(ab); const tl = Date.now() - t0;
  process.stdout.write(`[load alone ${tl} ms] `);
  await run(label, ab);
}
module.exports = { make, measure, REL, run };
// r6sec: time exceljs load inside validateUpload, so own = total - load is printed by measure2
const XLSX = require("D:/VSCode/Projects/AI Agents/node_modules/exceljs/lib/xlsx/xlsx.js");
const origLoad = XLSX.prototype.load; let lastLoad = 0;
XLSX.prototype.load = async function (...a) { const t = performance.now(); try { return await origLoad.apply(this, a); } finally { lastLoad = performance.now() - t; } };
module.exports.measure = async function measure2(label, ab) {
  const t0 = performance.now(); let res;
  try { res = JSON.stringify(await validateUpload(ab)).slice(0, 120); } catch (e) { res = "THREW " + e.message; }
  const total = performance.now() - t0;
  console.log(`${label} | ${ab.byteLength} B | total ${total.toFixed(0)} ms | load ${lastLoad.toFixed(0)} ms | own ${(total - lastLoad).toFixed(0)} ms | ${res}`);
};
