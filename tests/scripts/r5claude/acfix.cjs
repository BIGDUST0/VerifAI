const fs = require("fs");
const f = process.argv[2];
const L = fs.readFileSync(f, "utf8").split("\n");
const BS = String.fromCharCode(92);
const lim = { AC23: 1000, AC24: 1000, AC25: 1000, AC26: 1000, AC27: 500, AC28: 500 };
let n = 0;
for (let i = 0; i < L.length; i++) {
  const m = L[i].match(/^\| (AC2[3-8]) \|/);
  if (!m) continue;
  const cells = L[i].split(BS + "|").join("\u0000").split("|");
  if (cells.length !== 6) throw new Error("bad split " + m[1] + " " + cells.length);
  cells[3] = " `result` equals `{ ok: false, errors: [{ code: \"V12\" }] }`; `elapsed` is below `" + lim[m[1]] + "` ";
  if (m[1] === "AC26") cells[4] = " `reports V12 for 5000 rows sharing a 1000000-space ID within 1000 ms` ";
  L[i] = cells.join("|").split("\u0000").join(BS + "|");
  n++;
}
if (n !== 6) throw new Error("rows " + n);
fs.writeFileSync(f, L.join("\n"));
