// Runs the node preconditions P1, P3, P4 and P5 of T-025 exactly as the task file writes them.
const { spawnSync } = require("child_process");
const t = require("fs").readFileSync("docs/tasks/T-025-results-table.md", "utf8");
for (const p of ["P1", "P3", "P4", "P5"]) {
  const line = t.split(/\r?\n/).find((l) => l.startsWith(`| ${p} |`));
  const code = line.match(/`node -e "(.*?)"` \| exit/)[1].replace(/\\\|/g, "|");
  const r = spawnSync(process.execPath, ["-e", code], { encoding: "utf8" });
  console.log(p, "exit", r.status, (r.stdout + r.stderr).trim(), "| expected:", line.split("| exit 0; ")[1]);
}
