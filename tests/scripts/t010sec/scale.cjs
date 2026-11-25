// T-010 security probe: time scaling of schema rejection with many invalid entries.
const path = require("path"); const repo = path.resolve(__dirname, "../../..");
const Module = require("module"); const orig = Module._resolveFilename;
Module._resolveFilename = function (r, ...rest) { if (r === "zod") return orig.call(this, path.join(repo, "node_modules/zod"), ...rest); return orig.call(this, r, ...rest); };
const { validateReviewResponse: v } = require(path.join(__dirname, "build/response.cjs"));
const D = { C1: "PASS", C2: "PASS", C3: "PASS" };
for (const n of [12500, 25000, 50000, 100000]) {
  const json = JSON.stringify({ reviews: Array.from({ length: n }, () => ({ x: 1 })) });
  const t = Date.now(); v(JSON.parse(json), [D]);
  console.log(n, "entries", (json.length / 1024).toFixed(0) + "KB", (Date.now() - t) + "ms", "heapMB", (process.memoryUsage().heapUsed / 1048576).toFixed(0));
}
