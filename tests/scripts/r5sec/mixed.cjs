// exceljs-built file: B3 = plain "a"x1e6; B4..B(N+3) = one rich object whose joined text is equal. argv: N cols
const { std } = require("./lib.cjs");
const { validateUpload } = require("./build/validate.cjs");
const N = +process.argv[2], cols = process.argv[3] || "B";
(async () => {
  const half = "a".repeat(500000), plain = "a".repeat(1000000), rich = { richText: [{ text: half }, { text: half }] };
  const { wb, r } = std();
  for (const c of cols) r.getCell(`${c}3`).value = plain;
  for (let n = 4; n < N + 4; n++) for (const c of cols) r.getCell(`${c}${n}`).value = rich;
  const bytes = await wb.xlsx.writeBuffer();
  const ctrl = std(); for (let n = 3; n < N + 4; n++) for (const c of cols) ctrl.r.getCell(`${c}${n}`).value = rich;
  const cbytes = await ctrl.wb.xlsx.writeBuffer();
  for (const [label, b] of [["control (rich only)", cbytes], ["plain first, then rich", bytes]]) {
    const s = performance.now(); const res = await validateUpload(b); const el = performance.now() - s;
    console.log(`${label} N=${N} cols=${cols} bytes=${b.byteLength} elapsed=${el.toFixed(0)} ms errors=${res.errors.length} first=${JSON.stringify(res.errors[0])}`);
  }
})();
