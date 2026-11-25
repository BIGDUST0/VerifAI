// T-009 check: run tests/template/validate.test.ts while <busy> processes keep the CPU busy, and count the tests
// that failed because they exceeded their time limit ("Test timed out").
// Usage: node tests/scripts/t009/under-load.cjs [busy]   (default: one busy process per logical CPU)
// Prints: busy <n> | tests <total> | passed <p> | failed <f> | timeouts <t>
// Exit 0 when timeouts is 0, exit 1 otherwise. Failures that are not timeouts are listed but do not change the exit code.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const repo = path.resolve(__dirname, "../../..");
const out = "tests/scripts/t009/out/under-load.json";
fs.mkdirSync(path.join(repo, path.dirname(out)), { recursive: true });
fs.rmSync(path.join(repo, out), { force: true });

const busy = Number(process.argv[2] || os.cpus().length);
const burners = [];
for (let i = 0; i < busy; i++) burners.push(spawn(process.execPath, ["-e", "for(;;){}"], { stdio: "ignore" }));

let code = 1;
try {
  spawnSync("npx.cmd", ["vitest", "run", "tests/template/validate.test.ts", "--reporter=json", `--outputFile=${out}`], {
    cwd: repo, shell: true, stdio: "ignore",
  });
  const report = JSON.parse(fs.readFileSync(path.join(repo, out), "utf8"));
  const results = report.testResults.flatMap((f) => f.assertionResults);
  const failed = results.filter((r) => r.status === "failed");
  const timeouts = failed.filter((r) => r.failureMessages.some((m) => m.includes("Test timed out")));
  console.log(`busy ${busy} | tests ${results.length} | passed ${results.filter((r) => r.status === "passed").length} | failed ${failed.length} | timeouts ${timeouts.length}`);
  for (const r of failed) {
    const kind = timeouts.includes(r) ? "TIMEOUT" : "FAILED";
    console.log(`${kind} ${r.title}: ${r.failureMessages[0].split("\n")[0]}`);
  }
  code = timeouts.length === 0 ? 0 : 1;
} finally {
  for (const b of burners) b.kill();
}
process.exit(code);
