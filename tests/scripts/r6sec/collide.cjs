// K distinct shared strings of length L, equal except for the last 6 chars, one per row in the given columns.
// argv: L K cols compression
const { make, measure } = require("./gen.cjs");
const [L, K, cols, comp] = [+process.argv[2], +process.argv[3], process.argv[4] || "A", process.argv[5] || "DEFLATE"];
(async () => {
  const base = "a".repeat(L - 6);
  const sis = [], rows = [];
  for (let i = 0; i < K; i++) sis.push(`<si><t>${base}${String(i).padStart(6, "0")}</t></si>`);
  for (let i = 0; i < K; i++) { const n = i + 3; rows.push(`<row r="${n}">` + [...cols].map((c) => `<c r="${c}${n}" t="s"><v>${3 + i}</v></c>`).join("") + "</row>"); }
  process.env.COMP = comp;
  const ab = await make({ sis, rows: rows.join("") });
  await measure(`collide L=${L} K=${K} cols=${cols} ${comp} total=${L * K * cols.length}`, ab);
})();
