const { std, JSZip } = require("./lib.cjs");
(async () => {
  const { wb, r } = std(); r.getCell("A2").value = "REQ-1"; r.getCell("B2").value = "text";
  const z = await JSZip.loadAsync(await wb.xlsx.writeBuffer());
  console.log(Object.keys(z.files).join(" "));
  console.log(await z.file("xl/sharedStrings.xml")?.async("string"));
  console.log(await z.file("xl/worksheets/sheet1.xml").async("string"));
})();
