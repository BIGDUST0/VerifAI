// Attribute the dup-plain cost: time spent in Map.prototype.get with long string keys, and the caller line.
// argv: scenario N  (scenarios from s2.cjs via child build) -- builds dup-plain or single-plain inline
const { make } = require("./gen.cjs");
const { validateUpload } = require("./build/validate.cjs");
const ExcelJS = require("D:/VSCode/Projects/AI Agents/node_modules/exceljs");
const [sc, N] = [process.argv[2], +process.argv[3]];
const X = "a".repeat(1000000);
const si = `<si><t xml:space="preserve">${X}</t></si>`;
(async () => {
  const rows = [];
  for (let n = 3; n < N + 3; n++) rows.push(`<row r="${n}">` + ["A", "B", "C"].map((c) => `<c r="${c}${n}" t="s"><v>${sc === "dup" && n > 3 ? 5 : 4}</v></c>`).join("") + "</row>");
  const ab = await make({ sis: [si, si], rows: rows.join("") });
  const t0 = Date.now(); await new ExcelJS.Workbook().xlsx.load(ab); const tl = Date.now() - t0;
  const orig = Map.prototype.get; let spent = 0n, calls = 0; const sites = new Map();
  Map.prototype.get = function (k) {
    if (typeof k !== "string" || k.length < 100000) return orig.call(this, k);
    const s = process.hrtime.bigint(); const r = orig.call(this, k); const d = process.hrtime.bigint() - s;
    spent += d; calls++;
    if (d > 10000n) { const line = new Error().stack.split("\n")[2].trim(); sites.set(line, (orig.call(sites, line) || 0) + 1); }
    return r;
  };
  const t1 = Date.now(); const res = await validateUpload(ab); const tv = Date.now() - t1;
  Map.prototype.get = orig;
  console.log(`${sc} N=${N} bytes=${ab.byteLength} load-alone=${tl} ms validateUpload=${tv} ms; long-key Map.get calls=${calls} total=${Number(spent / 1000000n)} ms; errors=${res.errors.length}`);
  for (const [l, c] of sites) console.log("  slow get (>10us) x" + c + " at " + l);
})();
