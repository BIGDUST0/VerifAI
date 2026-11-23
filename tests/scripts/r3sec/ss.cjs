// Shared-string amplification: one long shared string referenced by many rows. ZIP stored (no compression).
const { std, patchFiles, run } = require("./lib.cjs");
const L = Number(process.argv[2]), N = Number(process.argv[3]), cols = process.argv[4] || "B";
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text";
  const base = await wb.xlsx.writeBuffer();
  const long = "a".repeat(L);
  let rows = "";
  for (let n = 2; n < N + 2; n++) rows += `<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>4</v></c>`).join("") + `</row>`;
  const ab = await patchFiles(base, {
    "xl/sharedStrings.xml": (x) => x.replace("<t>text</t>", `<t>${long}</t>`),
    "xl/worksheets/sheet1.xml": (x) => x.replace(/<dimension[^>]*\/>/, "").replace(/<row r="2".*?<\/row>/, rows),
  }, "STORE");
  await run(`L=${L} N=${N} cols=${cols}`, ab);
})();
