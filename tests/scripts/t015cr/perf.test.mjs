import fs from "node:fs";
import path from "node:path";
import { afterAll, it } from "vitest";
import * as m from "../../../src/review/verdict-memory.ts";
const PASS = { result: "PASS", finding: null };
const REVIEW = { A1: PASS, A2: PASS, A3: PASS, A4: PASS, A5: PASS, A6: PASS, A7: PASS, A8: PASS,
  S1: { result: "PASS", corrections: [] }, suggestedRequirements: [], suggestedVerificationMethods: [], methodRationale: null };
const item = (n) => ({ id: "R" + n, text: "The system shall do task " + n + ".", verificationMethods: ["T"], codeChecks: { C1: "PASS", C2: "PASS", C3: "PASS" } });
const dir = path.join(import.meta.dirname, "tmpperf");
const file = path.join(dir, "vm.json");
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
it("perf", () => {
  fs.mkdirSync(dir, { recursive: true });
  for (let g = 0; g < 200; g++) {
    const items = Array.from({ length: 10 }, (_, i) => item(g * 10 + i));
    m.rememberVerdicts(file, "M", items, { model: "M", outcomes: items.map(() => ({ ok: true, review: REVIEW })) });
  }
  const t0 = performance.now();
  const r = m.recallVerdicts(file, "M", Array.from({ length: 10 }, (_, i) => item(i)));
  const t1 = performance.now();
  console.log("entries", Object.keys(JSON.parse(fs.readFileSync(file, "utf8"))).length, "bytes", fs.statSync(file).size, "one recall ms", (t1 - t0).toFixed(1), "hits", r.filter(Boolean).length);
});
