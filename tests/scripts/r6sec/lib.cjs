const R = "D:/VSCode/Projects/AI Agents/node_modules/";
const ExcelJS = require(R + "exceljs");
const JSZip = require(R + "jszip");
const { validateUpload } = require(process.env.VARIANT ? "./build/variant.cjs" : "./build/validate.cjs");
function std() {
  const wb = new ExcelJS.Workbook();
  const r = wb.addWorksheet("Requirements");
  r.getCell("A1").value = "ID"; r.getCell("B1").value = "Requirement"; r.getCell("C1").value = "Verification Method";
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  return { wb, r, m };
}
async function patchFiles(buf, map, compression = "DEFLATE") {
  const z = await JSZip.loadAsync(buf);
  for (const [file, fn] of Object.entries(map)) {
    const x = z.file(file) ? await z.file(file).async("string") : "";
    z.file(file, fn(x));
  }
  return z.generateAsync({ type: "arraybuffer", compression });
}
const patch = (buf, file, fn, c) => patchFiles(buf, { [file]: fn }, c);
async function run(label, ab) {
  global.gc && global.gc();
  const h0 = process.memoryUsage().heapUsed, t0 = Date.now();
  let res;
  try { res = await validateUpload(ab); res = JSON.stringify(res, (k, v) => typeof v === "string" && v.length > 60 ? `<str len ${v.length}>` : v).slice(0, 300); }
  catch (e) { res = "THREW " + e.constructor.name + ": " + e.message; }
  const h1 = process.memoryUsage().heapUsed;
  console.log(`${label} | ${ab.byteLength} B | ${Date.now() - t0} ms | heap +${((h1 - h0) / 1048576).toFixed(1)} MB | ${res}`);
}
module.exports = { ExcelJS, JSZip, std, patch, patchFiles, run, validateUpload };
