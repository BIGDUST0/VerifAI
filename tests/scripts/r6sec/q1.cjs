// Round 3-5 inputs against the current build (or VARIANT=1). Prints load-alone and validateUpload time.
const { make, measure } = require("./gen.cjs");
const { std } = require("./lib.cjs");
const { validateUpload } = require(process.env.VARIANT ? "./build/variant.cjs" : "./build/validate.cjs");
const X = "a".repeat(1000000);
const rowsOf = (N, cols, idx) => { const r = []; for (let n = 3; n < N + 3; n++) r.push(`<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>${idx(n)}</v></c>`).join("") + "</row>"); return r.join(""); };
(async () => {
  // shared strings: 0..3 are the std ones (ID, Requirement, Verification Method, template_version); ours start at 4
  process.env.COMP = "DEFLATE";
  await measure("R5 dup DEFLATE N=100000 ABC", await make({ sis: [`<si><t>${X}</t></si>`, `<si><t>${X}</t></si>`], rows: rowsOf(100000, "ABC", (n) => (n === 3 ? 4 : 5)) }));
  process.env.COMP = "STORE";
  await measure("R5 dup STORE N=13000 ABC", await make({ sis: [`<si><t>${X}</t></si>`, `<si><t>${X}</t></si>`], rows: rowsOf(13000, "ABC", (n) => (n === 3 ? 4 : 5)) }));
  await measure("R3 1M in B x8000 STORE", await make({ sis: [`<si><t>${X}</t></si>`], rows: rowsOf(8000, "B", () => 4) }));
  const half = "a".repeat(500000);
  await measure("R4 two-run rich ABC x12000 STORE", await make({ sis: [`<si><r><t>${half}</t></r><r><t>${half}</t></r></si>`], rows: rowsOf(12000, "ABC", () => 4) }));
  await measure("R4 100000 one-char runs B x5000 STORE", await make({ sis: ["<si>" + "<r><t>a</t></r>".repeat(100000) + "</si>"], rows: rowsOf(5000, "B", () => 4) }));
  // round-5 Claude shape, exceljs-built
  const plainLong = "a".repeat(1000000), rich = { richText: [{ text: half }, { text: half }] };
  const { wb, r } = std(); r.getCell("B3").value = plainLong;
  for (let n = 4; n <= 5003; n++) for (let c = 1; c <= 3; c++) r.getCell(n, c).value = rich;
  const b = await wb.xlsx.writeBuffer(); const s = performance.now(); const res = await validateUpload(b);
  console.log(`R5 plain B3 + rich rows 4..5003 ABC (exceljs) | ${b.byteLength} B | ${(performance.now() - s).toFixed(0)} ms | ${JSON.stringify(res)}`);
})();
