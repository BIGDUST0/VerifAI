// Round-3 regressions: empty rows, plain long shared string, shared spaces.
const { std, patch, patchFiles, run } = require("./lib.cjs");
const which = process.argv[2];
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  if (which === "empty") {
    const N = 1048000;
    const ab = await patch(base, "xl/worksheets/sheet1.xml", (x) => { const a = []; for (let n = 3; n < N + 3; n++) a.push(`<row r="${n}"/>`); return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", a.join("") + "</sheetData>"); }, "DEFLATE");
    await run(`empty rows N=${N} DEFLATE`, ab);
  } else {
    const L = 1000000, N = Number(process.argv[3] || 3000), cols = process.argv[4] || "ABC";
    const long = which === "spaces" ? " ".repeat(L) : "a".repeat(L);
    const a = [];
    for (let n = 3; n < N + 3; n++) a.push(`<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>IDX</v></c>`).join("") + `</row>`);
    // find index of "text" shared string
    const ab = await patchFiles(base, {
      "xl/sharedStrings.xml": (x) => x.replace("<t>text</t>", `<t xml:space="preserve">${long}</t>`),
      "xl/worksheets/sheet1.xml": (x) => { const m = x.match(/<c r="B2"[^>]*><v>(\d+)<\/v>/); return x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", a.join("").replace(/IDX/g, m[1]) + "</sheetData>"); },
    }, "STORE");
    await run(`${which} L=${L} N=${N} cols=${cols}`, ab);
  }
})();
