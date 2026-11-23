// ss2 input against a scratch copy of validate with a length short-circuit before [...text].
const lib = require("./lib.cjs");
const { validateUpload } = require("./build/validate-lenfix.cjs");
const L = Number(process.argv[2]), N = Number(process.argv[3]);
(async () => {
  const { wb, r } = lib.std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text";
  const base = await wb.xlsx.writeBuffer();
  let rows = ""; for (let n = 2; n < N + 2; n++) rows += `<row r="${n}"><c r="B${n}" t="s"><v>4</v></c></row>`;
  const ab = await lib.patchFiles(base, { "xl/sharedStrings.xml": (x) => x.replace("<t>text</t>", `<t>${"a".repeat(L)}</t>`), "xl/worksheets/sheet1.xml": (x) => x.replace(/<dimension[^>]*\/>/, "").replace(/<row r="2".*?<\/row>/, rows) }, "STORE");
  const t0 = Date.now(); const res = await validateUpload(ab);
  console.log(`lenfix L=${L} N=${N} ${ab.byteLength} B: ${Date.now() - t0} ms, errors ${res.errors.length}`);
})();
