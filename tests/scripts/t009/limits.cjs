// T-009 check: list every test of tests/template/validate.test.ts that passes an explicit time limit to `it`,
// one line per test: <limit> <test name>, in file order.
const fs = require("fs");
const path = require("path");

const file = path.resolve(__dirname, "../../../tests/template/validate.test.ts");
const lines = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split("\n");
let name = null;
for (const line of lines) {
  const open = line.match(/^ {2}it\("(.+)", async \(\) => \{$/);
  if (open) { name = open[1]; continue; }
  const close = line.match(/^ {2}\}(?:, (\d+))?\);$/);
  if (close && name !== null) {
    if (close[1]) console.log(`${close[1]} ${name}`);
    name = null;
  }
}
