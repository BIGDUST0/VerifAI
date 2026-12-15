// T-027: counts, in tests/template/validate.test.ts, the texts that show how the call limits are measured.
// Usage: node tests/scripts/t027/check-timing.cjs [file]
const fs = require("fs");
const path = require("path");
const file = process.argv[2] || path.resolve(__dirname, "../../template/validate.test.ts");
const text = fs.readFileSync(file, "utf8");
for (const part of [
  "performance.now()",
  "await fastestOfThree(bytes);",
  "expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: \"V01\" }] }));",
  "expect(results).toEqual(Array(3).fill({ ok: false, errors: [{ code: \"V12\" }] }));",
  "expect(elapsed).toBeLessThan(500);",
  "expect(elapsed).toBeLessThan(1000);",
]) console.log(`${text.split(part).length - 1} ${part}`);
