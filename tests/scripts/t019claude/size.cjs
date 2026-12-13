// Size of legitimate requirement files at the limits of Table 7-1 (500 requirements, 2000 characters each).
const path = require("path");
const ExcelJS = require(path.resolve("node_modules/exceljs"));
const words = "the system shall provide data within seconds after power on of each unit with a maximum error of percent under nominal conditions and report status to ground station".split(" ");
let seed = 1;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const englishText = (n) => { let s = "The system shall"; while (s.length < n) s += " " + words[Math.floor(rnd() * words.length)]; return s.slice(0, n); };
const randomText = (n) => Array.from(require("crypto").randomBytes(n), (b) => String.fromCharCode(33 + (b % 94))).join("");
async function size(label, rows, makeText) {
  const wb = new ExcelJS.Workbook();
  const s = wb.addWorksheet("Requirements");
  s.addRow(["ID", "Requirement", "Verification Method", "Traceability"]);
  for (let i = 1; i <= rows; i++) s.addRow(["REQ-" + String(i).padStart(4, "0"), makeText(), "T, A", "SYS-" + i + ", SYS-" + (i + 1)]);
  const m = wb.addWorksheet("_meta"); m.getCell("A1").value = "template_version"; m.getCell("B1").value = 1;
  const bytes = (await wb.xlsx.writeBuffer()).byteLength;
  console.log(label.padEnd(58), (bytes / 1024).toFixed(0).padStart(6), "KB");
}
(async () => {
  await size("500 requirements, 200 English characters (typical)", 500, () => englishText(200));
  await size("500 requirements, 2000 English characters (maximum)", 500, () => englishText(2000));
  await size("500 requirements, 2000 random characters (worst case)", 500, () => randomText(2000));
})();
