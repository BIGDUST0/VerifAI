// V09 code-point count and V10 split on the largest text V12 allows: time and memory of the operation alone, then through validateUpload.
const { make, measure } = require("./gen.cjs");
const which = process.argv[2];
(async () => {
  if (which === "iso") {
    for (const [name, s] of [["ascii", "a".repeat(9999970)], ["cjk", "中".repeat(9999970)], ["astral", "\u{1F600}".repeat(4999985)]]) {
      global.gc(); const h0 = process.memoryUsage().heapUsed; const t0 = performance.now();
      const a = [...s]; const h1 = process.memoryUsage().heapUsed; const el = performance.now() - t0;
      console.log(`[...${name}] len=${s.length} cp=${a.length} ${el.toFixed(0)} ms heap held +${((h1 - h0) / 1048576).toFixed(0)} MB`);
    }
    return;
  }
  process.env.COMP = "DEFLATE";
  const ch = which === "cjk" ? "中" : "a";
  await measure(`B2 = ${ch} x 9999950`, await make({ sis: [`<si><t>${ch.repeat(9999950)}</t></si>`], rows: `<row r="2"><c r="A2" t="inlineStr"><is><t>R</t></is></c><c r="B2" t="s"><v>4</v></c></row>` }));
})();
