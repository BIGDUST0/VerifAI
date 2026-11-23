// exceljs-built file (as the task's tests build them): A3..A612 = 610 distinct IDs of length L, equal except for the last 6 chars.
const { std } = require("./lib.cjs");
const { validateUpload } = require(process.env.VARIANT ? "./build/variant.cjs" : "./build/validate.cjs");
(async () => {
  for (const L of [16383, 16384]) {
    const { wb, r } = std(); ["REQ-1", "The system shall start.", "T"].forEach((v, i) => { r.getCell(2, i + 1).value = v; });
    const base = "a".repeat(L - 6);
    for (let i = 0; i < 610; i++) r.getCell(`A${i + 3}`).value = base + String(i).padStart(6, "0");
    const bytes = await wb.xlsx.writeBuffer();
    const s = performance.now(); const res = await validateUpload(bytes); const el = performance.now() - s;
    console.log(`L=${L} | ${bytes.byteLength} B | call ${el.toFixed(0)} ms | errors ${res.errors.length} first ${JSON.stringify(res.errors[0])}`);
  }
})();
