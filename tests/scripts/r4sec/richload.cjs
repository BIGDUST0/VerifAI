// Rich-text shared string (<si><r><t>..</t></r>...</si>) referenced by many rows: does memoization hold?
// argv: content(a|space) L N cols runs hyperlink(0|1)
const { std, patchFiles, run } = require("./lib.cjs");
const [content, L, N, cols, runs, hl] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5], +process.argv[6], process.argv[7] === "1"];
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text"; r.getCell("C2").value = "T";
  const base = await wb.xlsx.writeBuffer();
  const ch = content === "space" ? " " : "a";
  const part = ch.repeat(Math.floor(L / runs));
  const si = "<si>" + Array.from({ length: runs }, () => `<r><t>${part}</t></r>`).join("") + "</si>";
  const rows = [], links = [], rels = [];
  for (let n = 3; n < N + 3; n++) {
    rows.push(`<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>IDX</v></c>`).join("") + `</row>`);
    if (hl) for (const c of cols) links.push(`<hyperlink ref="${c}${n}" r:id="rIdH"/>`);
  }
  const ab = await patchFiles(base, {
    "xl/sharedStrings.xml": (x) => x.replace(/<si><t>text<\/t><\/si>/, si),
    "xl/worksheets/sheet1.xml": (x) => {
      const m = x.match(/<c r="B2"[^>]*><v>(\d+)<\/v>/);
      let y = x.replace(/<dimension[^>]*\/>/, "").replace("</sheetData>", rows.join("").replace(/IDX/g, m[1]) + "</sheetData>");
      if (hl) y = y.replace("</sheetData>", "</sheetData><hyperlinks>" + links.join("") + "</hyperlinks>");
      return y;
    },
    ...(hl ? { "xl/worksheets/_rels/sheet1.xml.rels": () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdH" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="http://example.com/" TargetMode="External"/></Relationships>` } : {}),
  }, "STORE");
  const t0=Date.now(); const w=new (require("./lib.cjs").ExcelJS.Workbook)(); await w.xlsx.load(ab); console.log("xlsx.load only:", Date.now()-t0, "ms"); await run(`rich ${content} L=${L} N=${N} cols=${cols} runs=${runs} hl=${hl}`, ab);
})();
