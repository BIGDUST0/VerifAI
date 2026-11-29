const r = require("./batch2-fresh.json");
console.log("total", r.numTotalTests, "passed", r.numPassedTests, "failed", r.numFailedTests);
for (const f of r.testResults) {
  const rel = f.name.split("AI Agents")[1].split("\\").join("/");
  const p = f.assertionResults.filter((a) => a.status === "passed").length;
  console.log(rel, f.assertionResults.length, p);
}
